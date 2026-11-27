/**
 * Syncs the page text defined in lib/i18n/translations.ts into the Sanity page
 * documents (Homepage, About us, …, Menu & footer), so every field in the
 * studio shows the text that is currently on the site.
 *
 * Re-runnable and non-destructive: anything already filled in in a page
 * document is kept. Empty fields are filled from, in order:
 *   1. the old single "Translations" document (and the old footer tagline in
 *      Site Settings), so earlier edits carry over;
 *   2. the defaults in the code.
 *
 * It also:
 *   - fills button destinations and switches every section on;
 *   - uploads the current logos/icons from public/ into empty image fields, so
 *     the editor sees the artwork that is on the site;
 *   - moves case photos from the old fixed slots into the single "Photos" list;
 *   - gives cases and pricing plans a drag-and-drop order (orderRank), based on
 *     their old "Display order" numbers.
 *
 * Usage:
 *   node --env-file=.env.local scripts/sync-page-content.mjs --dry-run
 *   node --env-file=.env.local scripts/sync-page-content.mjs
 *   node --env-file=.env.local scripts/sync-page-content.mjs --delete-old   (also removes the old Translations document)
 */
import { randomUUID } from 'node:crypto'
import { createReadStream, existsSync } from 'node:fs'
import { basename, join } from 'node:path'
import { createClient } from '@sanity/client'
import { LexoRank } from 'lexorank'
import { pageGroups, fieldNameForEntry, visibilityFieldName } from '../lib/i18n/translations.ts'

const DRY_RUN = process.argv.includes('--dry-run')
const DELETE_OLD = process.argv.includes('--delete-old')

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

/**
 * How the old "Translations" document stored each list: one field per item.
 * Maps a list key to a function returning the old field names for item n
 * (1-based) per list field.
 */
const LEGACY_LISTS = {
  'home.marquee': { count: 7, fields: (n) => ({ text: `home_marquee_${n}` }) },
  'home.stats': {
    count: 4,
    fields: (n) => ({ value: `home_stats_${n}_value`, description: `home_stats_${n}_description` }),
  },
  'home.process.steps': {
    count: 4,
    fields: (n) => ({
      title: `home_process_step${n}_title`,
      description: `home_process_step${n}_description`,
    }),
  },
  'about.values': {
    count: 4,
    fields: (n) => ({ title: `about_values_${n}_title`, description: `about_values_${n}_description` }),
  },
  'about.lens.tags': { count: 3, fields: (n) => ({ text: `about_lens_tag${n}` }) },
  'about.enso.tags': { count: 3, fields: (n) => ({ text: `about_enso_tag${n}` }) },
  'pricing.steps': {
    count: 5,
    fields: (n) => ({ title: `pricing_steps_${n}_title`, description: `pricing_steps_${n}_description` }),
  },
  'footer.services': { count: 4, fields: (n) => ({ text: `footer_service_${n}` }) },
}

/** Text that used to live outside the Translations document. */
const legacyText = (key, oldSiteSettings) =>
  key === 'footer.tagline' ? oldSiteSettings?.footerTagline : undefined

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

const uploadedAssets = new Map()

/** Uploads a file from public/ once and returns an image value for it. */
async function publicImage(src, alt) {
  const file = join(process.cwd(), 'public', src)
  if (!existsSync(file)) return undefined
  if (!uploadedAssets.has(src)) {
    if (DRY_RUN) uploadedAssets.set(src, 'dry-run-asset')
    else {
      const asset = await client.assets.upload('image', createReadStream(file), { filename: basename(file) })
      uploadedAssets.set(src, asset._id)
    }
  }
  return {
    _type: 'image',
    asset: { _type: 'reference', _ref: uploadedAssets.get(src) },
    alt: { _type: 'localeString', ...alt },
  }
}

async function syncPages(existingById, legacyDoc, oldSiteSettings) {
  const tx = client.transaction()
  let filledCount = 0
  let keptCount = 0

  for (const group of pageGroups) {
    const current = existingById[group.docType] ?? {}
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
            set[field] = { _type: 'link', ...entry.link }
            filledCount++
          }
          continue
        }

        if (entry.kind === 'image') {
          if (current[field]?.asset || !entry.src) {
            keptCount++
            continue
          }
          const image = await publicImage(entry.src, entry.alt)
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

    tx.createIfNotExists({ _id: group.docType, _type: group.docType })
    if (Object.keys(set).length) tx.patch(group.docType, (p) => p.set(set))
    console.log(`  ${group.title.padEnd(32)} ${Object.keys(set).length} field(s) filled`)
  }

  // Old site settings fields that moved elsewhere.
  if (oldSiteSettings && ('title' in oldSiteSettings || 'footerTagline' in oldSiteSettings)) {
    tx.patch('siteSettings', (p) => p.unset(['title', 'footerTagline']))
    console.log('  Site settings: removing old "title" and "footerTagline" fields (moved to Menu & footer)')
  }

  return { tx, filledCount, keptCount }
}

async function addOrderRanks(tx, type) {
  const docs = await client.fetch(
    `*[_type == $type && !(_id in path("drafts.**"))] | order(coalesce(order, 9999) asc, title asc, _createdAt asc){_id, orderRank, title, "name": coalesce(title, plan.nl)}`,
    { type }
  )
  if (docs.every((d) => d.orderRank)) {
    console.log(`  ${type}: already ordered`)
    return
  }
  // Re-rank everything so the existing order is kept exactly.
  let rank = LexoRank.min()
  for (const doc of docs) {
    rank = rank.genNext().genNext()
    tx.patch(doc._id, (p) => p.set({ orderRank: rank.toString() }))
    console.log(`  ${type}: ${doc.name ?? doc._id} → position ${docs.indexOf(doc) + 1}`)
  }
}

/** Moves photos from the old fixed slots (main / sub / bottom) into "Photos". */
async function migrateCaseGalleries(tx) {
  const cases = await client.fetch(
    `*[_type == "case" && (defined(mainPhoto) || defined(subPhotos) || defined(bottomPhotos))]{_id, title, gallery, mainPhoto, subPhotos, bottomPhotos}`
  )
  for (const c of cases) {
    const legacy = [c.mainPhoto, ...(c.subPhotos ?? []), ...(c.bottomPhotos ?? [])].filter((img) => img?.asset)
    const patch = { unset: ['mainPhoto', 'subPhotos', 'bottomPhotos'] }
    if (!c.gallery?.length && legacy.length) {
      patch.set = { gallery: legacy.map(({ _key, ...img }) => ({ ...img, _type: 'image', _key: _key ?? key() })) }
    }
    tx.patch(c._id, (p) => (patch.set ? p.set(patch.set) : p).unset(patch.unset))
    console.log(`  ${c.title}: ${patch.set ? `${legacy.length} photo(s) moved to "Photos"` : 'old photo fields cleared'}`)
  }
  if (!cases.length) console.log('  nothing to move')
}

async function run() {
  console.log(`Syncing page content to ${projectId}/${dataset}${DRY_RUN ? ' (dry run — nothing is written)' : ''}\n`)

  const ids = [...pageGroups.map((g) => g.docType), 'translations']
  const docs = await client.fetch(`*[_id in $ids]`, { ids })
  const byId = Object.fromEntries(docs.map((d) => [d._id, d]))

  const drafts = await client.fetch(`*[_id in $ids]._id`, { ids: ids.map((id) => `drafts.${id}`) })
  if (drafts.length) {
    console.warn(
      `Warning: unpublished changes exist for ${drafts.join(', ')}. Publish or discard them in the studio first, then re-run.\n`
    )
  }

  const legacyDoc = byId.translations
  const oldSiteSettings = byId.siteSettings
  console.log(legacyDoc ? 'Found the old Translations document — its text is carried over.\n' : '')

  console.log('Pages:')
  const { tx, filledCount, keptCount } = await syncPages(byId, legacyDoc, oldSiteSettings)

  console.log('\nCase photos:')
  await migrateCaseGalleries(tx)

  console.log('\nOrdering:')
  await addOrderRanks(tx, 'case')
  await addOrderRanks(tx, 'pricingPlan')

  if (DELETE_OLD && legacyDoc) {
    tx.delete('translations')
    console.log('\nThe old Translations document will be deleted.')
  }

  console.log(`\n${filledCount} field(s) filled, ${keptCount} already filled in and kept.`)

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
