import { client } from './client'
import { translationEntries, fieldNameForKey } from '../../lib/i18n/translations'
import type { Locale } from '../../lib/i18n/config'

/**
 * Reads editor overrides for the given locale and maps them back to dictionary
 * keys. Empty values are skipped so the code default stays in effect. Never
 * throws: an unreachable CMS simply means no overrides.
 */
export async function getSanityTranslations(locale: Locale): Promise<Record<string, string>> {
  try {
    const doc = await client.fetch(`*[_type == "translations"][0]`)
    if (!doc) return {}

    const overrides: Record<string, string> = {}
    for (const key of Object.keys(translationEntries)) {
      const value = doc[fieldNameForKey(key)]?.[locale]
      if (typeof value === 'string' && value.trim()) {
        overrides[key] = value
      }
    }
    return overrides
  } catch (error) {
    console.warn('Error fetching translations from Sanity, using defaults:', error)
    return {}
  }
}
