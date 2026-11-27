import { client } from './client'
import {
  pageGroups,
  translationEntries,
  listEntries,
  fieldNameForKey,
} from '../../lib/i18n/translations'
import { defaultLocale, type Locale } from '../../lib/i18n/config'

export type ResolvedListItem = Record<string, string>

export type PageContentOverrides = {
  text: Record<string, string>
  lists: Record<string, ResolvedListItem[]>
}

const PAGE_DOC_IDS = pageGroups.map((g) => g.docType)

const readLocalized = (value: unknown, locale: Locale): string => {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return ''
  const v = value as Record<string, unknown>
  const preferred = typeof v[locale] === 'string' ? (v[locale] as string).trim() : ''
  if (preferred) return v[locale] as string
  return typeof v[defaultLocale] === 'string' ? (v[defaultLocale] as string) : ''
}

/**
 * Reads the editor's text for the given locale from every page document and
 * maps it back to dictionary keys. Empty values are skipped so the code default
 * stays in effect; an English field left empty falls back to the Dutch one.
 * Never throws: an unreachable CMS simply means no overrides.
 */
export async function getSanityTranslations(locale: Locale): Promise<PageContentOverrides> {
  const result: PageContentOverrides = { text: {}, lists: {} }

  try {
    const docs: Record<string, unknown>[] = await client.fetch(`*[_id in $ids]`, {
      ids: PAGE_DOC_IDS,
    })
    if (!docs?.length) return result

    // Field names are unique across page documents, so they can be merged.
    const fields: Record<string, unknown> = Object.assign({}, ...docs)

    for (const key of Object.keys(translationEntries)) {
      const value = readLocalized(fields[fieldNameForKey(key)], locale)
      if (value.trim()) result.text[key] = value
    }

    for (const [key, entry] of Object.entries(listEntries)) {
      const raw = fields[fieldNameForKey(key, true)]
      if (!Array.isArray(raw) || raw.length === 0) continue

      const items = raw
        .map((item: Record<string, unknown>) =>
          Object.fromEntries(entry.fields.map((f) => [f.name, readLocalized(item?.[f.name], locale)]))
        )
        // Drop rows the editor added but never filled in.
        .filter((item) => Object.entries(item).some(([name, v]) => name !== 'icon' && v.trim()))

      if (items.length) result.lists[key] = items
    }
  } catch (error) {
    console.warn('Error fetching page content from Sanity, using defaults:', error)
  }

  return result
}
