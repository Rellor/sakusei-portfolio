/**
 * Syncs the code dictionary (lib/i18n/translations.ts) into the Sanity
 * "Translations" document.
 *
 * Re-runnable and non-destructive: text the customer has already edited in the
 * studio is preserved. New keys are added with their defaults, and keys removed
 * from the code are dropped.
 *
 * Usage: node --env-file=.env.local scripts/seed-translations.mjs [--dry-run]
 */
import { createClient } from '@sanity/client'
import { translationGroups, fieldNameForKey } from '../lib/i18n/translations.ts'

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

  const existing = (await client.fetch(`*[_id == "translations"][0]`)) ?? {}

  const doc = { _id: 'translations', _type: 'translations' }
  let added = 0
  let kept = 0

  for (const group of translationGroups) {
    for (const entry of group.entries) {
      const field = fieldNameForKey(entry.key)
      const previous = existing[field]
      const hasEdit =
        previous && typeof previous === 'object' && (previous.nl?.trim() || previous.en?.trim())

      if (hasEdit) kept++
      else added++

      doc[field] = {
        _type: entry.multiline ? 'localeText' : 'localeString',
        nl: previous?.nl ?? entry.nl,
        en: previous?.en ?? entry.en,
      }
    }
  }

  // Fields still stored but no longer in the dictionary (including the old
  // array-shaped groups) are dropped by createOrReplace.
  const currentFields = new Set(
    translationGroups.flatMap((g) => g.entries.map((e) => fieldNameForKey(e.key)))
  )
  const stale = Object.keys(existing).filter(
    (k) => !k.startsWith('_') && !currentFields.has(k)
  )

  console.log(`Groups:   ${translationGroups.length}`)
  console.log(`Fields:   ${currentFields.size}`)
  console.log(`Seeded:   ${added} (default text)`)
  console.log(`Existing: ${kept} (edits preserved)`)
  if (stale.length) console.log(`Dropped:  ${stale.length} stale field(s) -> ${stale.join(', ')}`)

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
