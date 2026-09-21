/**
 * Migrates existing content to the localized field shape introduced with the
 * NL/EN switcher.
 *
 *   "Opdracht"        ->  { nl: "Opdracht" }
 *   ["a", "b"]        ->  { nl: ["a", "b"] }
 *
 * The English side is intentionally left empty: queries fall back to Dutch
 * until a translation is filled in, so nothing breaks mid-way.
 *
 * Idempotent — values already in the localized shape are left untouched.
 *
 * Usage: SANITY_API_WRITE_TOKEN=xxx node scripts/migrate-i18n-content.mjs [--dry-run]
 */
import { createClient } from '@sanity/client'

const DRY_RUN = process.argv.includes('--dry-run')
const SOURCE_LOCALE = 'nl'

const token = process.env.SANITY_API_WRITE_TOKEN
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'uqk11vy9'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

if (!token) {
  console.error('Error: SANITY_API_WRITE_TOKEN is required.')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2024-03-01', useCdn: false })

// Which plain fields become localized, per document type.
const SCALAR_FIELDS = {
  case: [
    'category',
    'duration',
    'briefTitle',
    'briefDescription',
    'whatWeDidTitle',
    'whatWeDidDescription',
  ],
  pricingPlan: ['plan', 'summary', 'period', 'badge'],
  siteSettings: ['footerTagline'],
  contactSettings: ['responseTime'],
}

const LIST_FIELDS = {
  pricingPlan: ['features'],
}

/** Wraps a plain value, or returns null when nothing needs to change. */
function localize(value) {
  if (value === undefined || value === null) return null
  // Already localized.
  if (typeof value === 'object' && !Array.isArray(value)) return null
  if (typeof value === 'string' && value.trim() === '') return null
  return { [SOURCE_LOCALE]: value }
}

function localizeList(value) {
  if (!Array.isArray(value)) return null
  return { [SOURCE_LOCALE]: value }
}

async function migrateType(type) {
  const docs = await client.fetch(`*[_type == $type]`, { type })
  if (docs.length === 0) {
    console.log(`\n${type}: no documents found.`)
    return
  }

  console.log(`\n${type}: ${docs.length} document(s)`)
  let patched = 0

  for (const doc of docs) {
    const set = {}

    for (const field of SCALAR_FIELDS[type] ?? []) {
      const next = localize(doc[field])
      if (next) set[field] = next
    }

    for (const field of LIST_FIELDS[type] ?? []) {
      const next = localizeList(doc[field])
      if (next) set[field] = next
    }

    // Nested objects inside the case arrays.
    if (type === 'case') {
      if (Array.isArray(doc.process)) {
        const next = doc.process.map((step) => ({
          ...step,
          ...(localize(step.title) ? { title: localize(step.title) } : {}),
          ...(localize(step.description)
            ? { description: localize(step.description) }
            : {}),
        }))
        if (JSON.stringify(next) !== JSON.stringify(doc.process)) set.process = next
      }
      if (Array.isArray(doc.effect)) {
        const next = doc.effect.map((item) => ({
          ...item,
          ...(localize(item.title) ? { title: localize(item.title) } : {}),
          ...(localize(item.data) ? { data: localize(item.data) } : {}),
        }))
        if (JSON.stringify(next) !== JSON.stringify(doc.effect)) set.effect = next
      }
    }

    const changed = Object.keys(set)
    if (changed.length === 0) {
      console.log(`  - ${doc._id}: already migrated`)
      continue
    }

    console.log(`  - ${doc._id}: ${changed.join(', ')}`)
    if (!DRY_RUN) await client.patch(doc._id).set(set).commit()
    patched++
  }

  console.log(`  ${patched} document(s) ${DRY_RUN ? 'would be' : ''} patched.`)
}

async function migrate() {
  console.log(
    `Migrating content to localized fields on ${projectId}/${dataset}${DRY_RUN ? ' (dry run)' : ''}`
  )

  for (const type of ['case', 'pricingPlan', 'siteSettings', 'contactSettings']) {
    await migrateType(type)
  }

  console.log(`\nMigration ${DRY_RUN ? 'preview' : 'complete'}.`)
  console.log('English values start empty and fall back to Dutch until filled in.')
}

migrate().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
