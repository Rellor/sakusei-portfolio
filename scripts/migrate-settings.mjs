/**
 * One-off migration: splits the old combined `siteSettings` document into
 *   siteSettings     -> site-wide branding (footerTagline)
 *   contactSettings  -> contact details and social links
 *   homepage         -> the homepage case selection
 *
 * Safe to re-run: new documents are only created if missing, and the old
 * fields are unset only after the new documents exist.
 *
 * Usage: SANITY_API_WRITE_TOKEN=xxx node scripts/migrate-settings.mjs [--dry-run]
 */
import { createClient } from '@sanity/client'

const DRY_RUN = process.argv.includes('--dry-run')

const token = process.env.SANITY_API_WRITE_TOKEN
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'uqk11vy9'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

if (!token) {
  console.error('Error: SANITY_API_WRITE_TOKEN is required.')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2024-03-01', useCdn: false })

const CONTACT_FIELDS = [
  'email',
  'location',
  'locationUrl',
  'responseTime',
  'instagramUrl',
  'linkedinUrl',
  'bookingUrl',
]

async function migrate() {
  console.log(`Migrating settings on ${projectId}/${dataset}${DRY_RUN ? ' (dry run)' : ''}...\n`)

  const old = await client.fetch(`*[_type == "siteSettings"][0]`)
  if (!old) {
    console.log('No existing siteSettings document found — nothing to migrate.')
    return
  }
  console.log(`Found siteSettings document: ${old._id}`)

  const [existingContact, existingHomepage] = await Promise.all([
    client.fetch(`*[_type == "contactSettings"][0]._id`),
    client.fetch(`*[_type == "homepage"][0]._id`),
  ])

  // 1. Contact settings
  if (existingContact) {
    console.log(`- contactSettings already exists (${existingContact}), leaving it untouched.`)
  } else {
    const contactDoc = { _id: 'contactSettings', _type: 'contactSettings' }
    for (const field of CONTACT_FIELDS) {
      if (old[field] !== undefined) contactDoc[field] = old[field]
    }
    console.log('- Creating contactSettings with:', Object.keys(contactDoc).filter((k) => !k.startsWith('_')).join(', ') || '(no values)')
    if (!DRY_RUN) await client.createOrReplace(contactDoc)
  }

  // 2. Homepage
  if (existingHomepage) {
    console.log(`- homepage already exists (${existingHomepage}), leaving it untouched.`)
  } else {
    const homepageDoc = {
      _id: 'homepage',
      _type: 'homepage',
      ...(old.selectedCases?.length ? { selectedCases: old.selectedCases } : {}),
    }
    console.log(`- Creating homepage with ${old.selectedCases?.length || 0} selected case(s)`)
    if (!DRY_RUN) await client.createOrReplace(homepageDoc)
  }

  // 3. Strip the moved fields off siteSettings
  const toUnset = [...CONTACT_FIELDS, 'selectedCases'].filter((f) => old[f] !== undefined)
  if (toUnset.length === 0) {
    console.log('- siteSettings already clean, nothing to unset.')
  } else {
    console.log(`- Unsetting from siteSettings: ${toUnset.join(', ')}`)
    if (!DRY_RUN) await client.patch(old._id).unset(toUnset).commit()
  }

  console.log(`\nMigration ${DRY_RUN ? 'preview' : 'complete'}.`)
}

migrate().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
