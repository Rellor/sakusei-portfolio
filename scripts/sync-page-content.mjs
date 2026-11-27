/**
 * Brings the Sanity content in line with the site, so the studio shows the
 * text and images that are currently on the website.
 *
 * Re-runnable and non-destructive: anything already filled in is kept.
 *
 *  - Pages: creates the homepage blocks and the built-in pages (About us,
 *    Cases, Process & pricing, Contact) from lib/pageDefaults.ts. The cases
 *    picked for the homepage are carried over into its cases block.
 *  - Menu: fills the menu links and button.
 *  - Shared text (case pages, 404, menu & footer, SEO): fills empty fields from
 *    the old "Translations" document, or else the defaults in the code.
 *  - Images: uploads the built-in logos/icons from public/ into empty fields.
 *  - Cases: moves photos from the old fixed slots into the "Photos" list.
 *  - Order: gives cases and pricing plans a drag-and-drop order.
 *
 * Usage:
 *   node --env-file=.env.local scripts/sync-page-content.mjs --dry-run
 *   node --env-file=.env.local scripts/sync-page-content.mjs --dry-run --out=changes.json   (save the changes it would make)
 *   node --env-file=.env.local scripts/sync-page-content.mjs
 *   node --env-file=.env.local scripts/sync-page-content.mjs --delete-old   (also removes the old Translations document)
 */
import { randomUUID } from 'node:crypto'
import { createReadStream, existsSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { createClient } from '@sanity/client'
import { LexoRank } from 'lexorank'
import { pageGroups, fieldNameForEntry, visibilityFieldName } from '../lib/i18n/translations.ts'
import {
  homepageDefault,
  pageDefaults,
  menuDefault,
  defaultPageIdByPath,
} from '../lib/pageDefaults.ts'

const DRY_RUN = process.argv.includes('--dry-run')
const DELETE_OLD = process.argv.includes('--delete-old')
const OUT = process.argv.find((a) => a.startsWith('--out='))?.slice('--out='.length)

const token = process.env.SANITY_API_WRITE_TOKEN
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'uqk11vy9'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

if (!token) {
  console.error('Error: SANITY_API_WRITE_TOKEN is required.')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2024-03-01', useCdn: false })

const key = () => randomUUID().replace(/-/g, '').slice(0, 12)
const filled = (v) => typeof v === 'string' && v.trim() !== ''
const hasText = (v) => v && typeof v === 'object' && (filled(v.nl) || filled(v.en))

// ---------------------------------------------------------------------------
// Turning code defaults into stored content
// ---------------------------------------------------------------------------

const uploadedAssets = new Map()

/** Uploads a file from public/ once and returns its asset id. */
async function uploadPublicFile(src) {
  const file = join(process.cwd(), 'public', src)
  if (!existsSync(file)) return undefined
  if (!uploadedAssets.has(src)) {
    if (DRY_RUN) uploadedAssets.set(src, `dry-run:${src}`)
    else {
      const asset = await client.assets.upload('image', createReadStream(file), { filename: basename(file) })
      uploadedAssets.set(src, asset._id)
    }
  }
  return uploadedAssets.get(src)
}

/**
 * Prepares default content for Sanity: adds `_key`s to list items, turns page
 * links ('/contact') into references, and uploads built-in images.
 */
async function prepare(value) {
  if (Array.isArray(value)) {
    const items = []
    for (const item of value) {
      const prepared = await prepare(item)
      items.push(prepared && typeof prepared === 'object' && !prepared._key ? { _key: key(), ...prepared } : prepared)
    }
    return items
  }
  if (!value || typeof value !== 'object') return value

  if (value._type === 'link' && value.kind === 'page' && typeof value.page === 'string') {
    const ref = defaultPageIdByPath[value.page]
    if (!ref) throw new Error(`No built-in page for link to ${value.page}`)
    return { _type: 'link', kind: 'page', page: { _type: 'reference', _ref: ref } }
  }
  if (value._type === 'image' && typeof value.src === 'string') {
    const assetId = await uploadPublicFile(value.src)
    if (!assetId) return undefined
    const rest = { ...value }
    delete rest.src
    return { ...rest, asset: { _type: 'reference', _ref: assetId } }
  }

  const out = {}
  for (const [k, v] of Object.entries(value)) {
    const prepared = await prepare(v)
    if (prepared !== undefined) out[k] = prepared
  }
  return out
}

// ---------------------------------------------------------------------------
// Pages built from blocks
// ---------------------------------------------------------------------------

async function syncBuilderPages(tx, byId) {
  // Built-in pages first: the homepage's buttons link to them.
  for (const page of pageDefaults) {
    if (byId[page.id]) {
      console.log(`  ${page.title.padEnd(32)} already exists, kept`)
      continue
    }
    tx.createIfNotExists({
      _id: page.id,
      _type: 'page',
      title: page.seoTitle,
      slug: { _type: 'slug', current: page.path.slice(1) },
      sections: await prepare(page.sections),
      seoTitle: page.seoTitle,
      seoDescription: page.seoDescription,
    })
    console.log(`  ${page.title.padEnd(32)} created with ${page.sections.length} sections`)
  }

  const home = byId.homepage ?? {}
  if (Array.isArray(home.sections)) {
    console.log(`  ${'Homepage'.padEnd(32)} already has sections, kept`)
    return
  }

  const sections = await prepare(homepageDefault.sections)
  // Carry over the cases that were picked for the homepage.
  const selected = (home.selectedCases ?? []).filter((ref) => ref?._ref)
  const casesBlock = sections.find((b) => b._type === 'casesBlock')
  if (casesBlock && selected.length) {
    casesBlock.cases = selected.map((ref) => ({ _key: ref._key ?? key(), _type: 'reference', _ref: ref._ref }))
  }

  // Fields of the old fixed homepage, now replaced by the blocks.
  const keep = new Set(['sections', 'seoTitle', 'seoDescription'])
  const stale = Object.keys(home).filter((k) => !k.startsWith('_') && !keep.has(k))

  tx.createIfNotExists({ _id: 'homepage', _type: 'homepage' })
  tx.patch('homepage', (p) =>
    p
      .set({
        sections,
        ...(hasText(home.seoTitle) ? {} : { seoTitle: homepageDefault.seoTitle }),
        ...(hasText(home.seoDescription) ? {} : { seoDescription: homepageDefault.seoDescription }),
      })
      .unset(stale)
  )
  console.log(
    `  ${'Homepage'.padEnd(32)} ${sections.length} sections${selected.length ? `, ${selected.length} selected case(s) carried over` : ''}`
  )
}

// ---------------------------------------------------------------------------
// Shared text documents (generated from lib/i18n/translations.ts)
// ---------------------------------------------------------------------------

/** How the old "Translations" document stored lists: one field per item. */
const LEGACY_LISTS = {
  'footer.services': { count: 4, fields: (n) => ({ text: `footer_service_${n}` }) },
}

/** Text that used to live outside the Translations document. */
const legacyText = (entryKey, oldSiteSettings) =>
  entryKey === 'footer.tagline' ? oldSiteSettings?.footerTagline : undefined

const localized = (type, ...sources) => {
  const pick = (locale) => sources.map((s) => s?.[locale]).find(filled) ?? ''
  return { _type: type, nl: pick('nl'), en: pick('en') }
}

function buildList(entry, legacyDoc) {
  const legacy = LEGACY_LISTS[entry.key]
  const fieldType = (f) => (f.type === 'icon' ? 'icon' : f.type === 'longText' ? 'localeText' : 'localeString')

  return entry.items.map((defaults, index) => {
    const oldFields = legacy && index < legacy.count ? legacy.fields(index + 1) : {}
    const item = { _key: key(), _type: `${fieldNameForEntry(entry)}_item` }
    for (const f of entry.fields) {
      const type = fieldType(f)
      if (type === 'icon') item[f.name] = defaults[f.name]
      else item[f.name] = localized(type, legacyDoc?.[oldFields[f.name]], defaults[f.name])
    }
    return item
  })
}

async function syncSharedText(tx, byId, legacyDoc, oldSiteSettings) {
  let filledCount = 0
  let keptCount = 0

  for (const group of pageGroups) {
    const current = byId[group.docType] ?? {}
    const set = {}

    for (const section of group.sections) {
      if (section.hideable) {
        const field = visibilityFieldName(group.docType, section.name)
        if (typeof current[field] !== 'boolean') set[field] = true
      }

      for (const entry of section.entries) {
        const field = fieldNameForEntry(entry)

        if (entry.kind === 'link') {
          if (current[field]?.kind) keptCount++
          else {
            set[field] = await prepare({ _type: 'link', ...entry.link })
            filledCount++
          }
          continue
        }

        if (entry.kind === 'image') {
          if (current[field]?.asset || !entry.src) {
            keptCount++
            continue
          }
          const image = await prepare({ _type: 'image', src: entry.src, alt: { _type: 'localeString', ...entry.alt } })
          if (image) {
            set[field] = image
            filledCount++
          }
          continue
        }

        if (entry.kind === 'list') {
          if (Array.isArray(current[field]) && current[field].length) {
            keptCount++
            continue
          }
          set[field] = buildList(entry, legacyDoc)
          filledCount++
          continue
        }

        // Never touch a field the editor has filled in (an empty English half
        // is deliberate: it shows the Dutch text).
        if (hasText(current[field])) {
          keptCount++
          continue
        }
        const type = entry.multiline ? 'localeText' : 'localeString'
        set[field] = localized(type, legacyDoc?.[field], legacyText(entry.key, oldSiteSettings), entry)
        filledCount++
      }
    }

    // The menu itself.
    if (group.docType === 'menuAndFooter' && !Array.isArray(current.menuItems)) {
      set.menuItems = await prepare(menuDefault.menuItems)
      set.menuButton = await prepare(menuDefault.menuButton)
      filledCount += 2
    }

    tx.createIfNotExists({ _id: group.docType, _type: group.docType })
    if (Object.keys(set).length) tx.patch(group.docType, (p) => p.set(set))
    console.log(`  ${group.title.padEnd(32)} ${Object.keys(set).length} field(s) filled`)
  }

  // Old site settings fields that moved elsewhere.
  if (oldSiteSettings && ('title' in oldSiteSettings || 'footerTagline' in oldSiteSettings)) {
    tx.patch('siteSettings', (p) => p.unset(['title', 'footerTagline']))
    console.log('  Site settings: removing old "title" and "footerTagline" fields (moved to Menu & footer)')
  }

  return { filledCount, keptCount }
}

// ---------------------------------------------------------------------------
// Cases and pricing plans
// ---------------------------------------------------------------------------

/** Moves photos from the old fixed slots (main / sub / bottom) into "Photos". */
async function migrateCaseGalleries(tx) {
  const cases = await client.fetch(
    `*[_type == "case" && (defined(mainPhoto) || defined(subPhotos) || defined(bottomPhotos))]{_id, title, gallery, mainPhoto, subPhotos, bottomPhotos}`
  )
  for (const c of cases) {
    const legacy = [c.mainPhoto, ...(c.subPhotos ?? []), ...(c.bottomPhotos ?? [])].filter((img) => img?.asset)
    const gallery =
      !c.gallery?.length && legacy.length
        ? legacy.map(({ _key, ...img }) => ({ ...img, _type: 'image', _key: _key ?? key() }))
        : undefined
    tx.patch(c._id, (p) =>
      (gallery ? p.set({ gallery }) : p).unset(['mainPhoto', 'subPhotos', 'bottomPhotos'])
    )
    console.log(`  ${c.title}: ${gallery ? `${legacy.length} photo(s) moved to "Photos"` : 'old photo fields cleared'}`)
  }
  if (!cases.length) console.log('  nothing to move')
}

async function addOrderRanks(tx, type) {
  const docs = await client.fetch(
    `*[_type == $type && !(_id in path("drafts.**"))] | order(coalesce(order, 9999) asc, title asc, _createdAt asc){_id, orderRank, "name": coalesce(title, plan.nl)}`,
    { type }
  )
  if (docs.every((d) => d.orderRank)) {
    console.log(`  ${type}: already ordered`)
    return
  }
  // Re-rank everything so the existing order is kept exactly.
  let rank = LexoRank.min()
  docs.forEach((doc, index) => {
    rank = rank.genNext().genNext()
    const value = rank.toString()
    tx.patch(doc._id, (p) => p.set({ orderRank: value }))
    console.log(`  ${type}: ${doc.name ?? doc._id} → position ${index + 1}`)
  })
}

// ---------------------------------------------------------------------------

async function run() {
  console.log(`Syncing content to ${projectId}/${dataset}${DRY_RUN ? ' (dry run — nothing is written)' : ''}\n`)

  const ids = [
    'homepage',
    ...pageDefaults.map((p) => p.id),
    ...pageGroups.map((g) => g.docType),
    'translations',
  ]
  const docs = await client.fetch(`*[_id in $ids]`, { ids })
  const byId = Object.fromEntries(docs.map((d) => [d._id, d]))

  const drafts = await client.fetch(`*[_id in $ids]._id`, { ids: ids.map((id) => `drafts.${id}`) })
  if (drafts.length) {
    console.warn(
      `Warning: unpublished changes exist for ${drafts.join(', ')}. Publish or discard them in the studio first, then re-run.\n`
    )
  }

  const legacyDoc = byId.translations
  if (legacyDoc) console.log('Found the old Translations document — its shared text is carried over.\n')

  const tx = client.transaction()

  console.log('Pages:')
  await syncBuilderPages(tx, byId)

  console.log('\nShared text:')
  const { filledCount, keptCount } = await syncSharedText(tx, byId, legacyDoc, byId.siteSettings)

  console.log('\nCase photos:')
  await migrateCaseGalleries(tx)

  console.log('\nOrdering:')
  await addOrderRanks(tx, 'case')
  await addOrderRanks(tx, 'pricingPlan')

  if (DELETE_OLD && legacyDoc) {
    tx.delete('translations')
    console.log('\nThe old Translations document will be deleted.')
  }

  console.log(`\nShared text: ${filledCount} field(s) filled, ${keptCount} already filled in and kept.`)
  console.log(`Images to upload: ${uploadedAssets.size}`)

  if (OUT) {
    writeFileSync(OUT, JSON.stringify(tx.serialize(), null, 2))
    console.log(`Changes saved to ${OUT}`)
  }
  if (DRY_RUN) {
    console.log('Dry run: no changes written.')
    return
  }
  await tx.commit()
  console.log('Done.')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
