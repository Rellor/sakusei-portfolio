import { client } from './client'
import { translationGroups } from '../../lib/i18n/translations'
import type { Locale } from '../../lib/i18n/config'

/**
 * Reads editor overrides for the given locale and flattens them to `key -> text`.
 * Rows without a key, or with an empty value, are skipped so the code default
 * stays in effect. Never throws: an unreachable CMS just means no overrides.
 */
export async function getSanityTranslations(locale: Locale): Promise<Record<string, string>> {
  try {
    const projection = translationGroups.map((group) => group.name).join(',\n        ')
    const doc = await client.fetch(`
      *[_type == "translations"][0] {
        ${projection}
      }
    `)

    if (!doc) return {}

    const overrides: Record<string, string> = {}
    for (const group of translationGroups) {
      const rows = doc[group.name]
      if (!Array.isArray(rows)) continue
      for (const row of rows) {
        const value = row?.[locale]
        if (row?.key && typeof value === 'string' && value.trim()) {
          overrides[row.key] = value
        }
      }
    }
    return overrides
  } catch (error) {
    console.warn('Error fetching translations from Sanity, using defaults:', error)
    return {}
  }
}
