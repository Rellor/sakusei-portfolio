/**
 * Syncs the code dictionary (lib/i18n/translations.ts) into the Sanity
 * "Translations" document.
 *
 * Re-runnable and non-destructive: text the customer has already edited in the
 * studio is preserved. New keys are added with their defaults, labels are
 * refreshed, and keys removed from the code are dropped.
 *
 * Usage: SANITY_API_WRITE_TOKEN=xxx node scripts/seed-translations.mjs [--dry-run]
 */
import { createClient } from '@sanity/client'
import { translationGroups } from '../lib/i18n/translations.ts'

const DRY_RUN = process.argv.includes('--dry-run')

const token = process.env.SANITY_API_WRITE_TOKEN
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'uqk11vy9'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

if (!token) {
  console.error('Error: SANITY_API_WRITE_TOKEN is required.')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2024-03-01', useCdn: false })

async function seed() {
  console.log(`Syncing translations to ${projectId}/${dataset}${DRY_RUN ? ' (dry run)' : ''}...\n`)

  const existing = await client.fetch(`*[_type == "translations"][0]`)

  // Index what the editor has already changed, so we never overwrite it.
  const edited = new Map()
  if (existing) {
    for (const group of translationGroups) {
      for (const row of existing[group.name] ?? []) {
        if (row?.key) edited.set(row.key, row)
      }
    }
  }

  const doc = { _id: 'translations', _type: 'translations' }
  let added = 0
  let kept = 0

  for (const group of translationGroups) {
    doc[group.name] = group.entries.map((entry) => {
      const previous = edited.get(entry.key)
      if (previous) kept++
      else added++
      return {
        _type: 'translationRow',
        _key: entry.key.replace(/\./g, '_'),
        key: entry.key,
        label: entry.label,
        nl: previous?.nl ?? entry.nl,
        en: previous?.en ?? entry.en,
      }
    })
  }

  const removed = [...edited.keys()].filter(
    (key) => !translationGroups.some((g) => g.entries.some((e) => e.key === key))
  )

  console.log(`Groups:   ${translationGroups.length}`)
  console.log(`New keys: ${added}`)
  console.log(`Existing: ${kept} (edits preserved)`)
  if (removed.length) console.log(`Removed:  ${removed.length} -> ${removed.join(', ')}`)

  if (!DRY_RUN) {
    const res = await client.createOrReplace(doc)
    console.log(`\nWrote ${res._id}`)
  }

  console.log(`\nSync ${DRY_RUN ? 'preview' : 'complete'}.`)
}

seed().catch((err) => {
  console.error('Sync failed:', err)
  process.exit(1)
})
