import { client } from './client'
import { readLocalized, resolvePageRefs, toLinkValue } from './pages'
import { urlForImage, getHotspot } from './image'
import {
  pageGroups,
  translationEntries,
  listEntries,
  linkEntries,
  imageEntries,
  hideableSections,
  fieldNameForKey,
  visibilityFieldName,
} from '../../lib/i18n/translations'
import type { Locale } from '../../lib/i18n/config'
import type { LinkValue } from '../../lib/i18n/translations'

export type ResolvedListItem = Record<string, string>
export type ResolvedImage = { src: string; alt: string; focalPoint?: { x: number; y: number } }

export type PageContentOverrides = {
  text: Record<string, string>
  lists: Record<string, ResolvedListItem[]>
  links: Record<string, LinkValue>
  images: Record<string, ResolvedImage>
  /** `docType.section` → false when the editor switched the section off. */
  hidden: Set<string>
}

const PAGE_DOC_IDS = pageGroups.map((g) => g.docType)

/** An uploaded image with its alt text, or undefined when nothing is uploaded. */
export function readImage(value: unknown, locale: Locale): ResolvedImage | undefined {
  const v = value as { asset?: unknown; alt?: unknown } | undefined
  if (!v?.asset) return undefined
  const src = urlForImage(v)?.url()
  if (!src) return undefined
  return { src, alt: readLocalized(v.alt, locale), focalPoint: getHotspot(v) }
}

const emptyOverrides = (): PageContentOverrides => ({
  text: {},
  lists: {},
  links: {},
  images: {},
  hidden: new Set(),
})

/**
 * Reads the editor's content for the given locale from every page document and
 * maps it back to dictionary keys. Empty values are skipped so the code default
 * stays in effect; an English field left empty falls back to the Dutch one.
 * Never throws: an unreachable CMS simply means no overrides.
 */
export async function getSanityTranslations(locale: Locale): Promise<PageContentOverrides> {
  const result = emptyOverrides()

  try {
    const docs: Record<string, unknown>[] = await resolvePageRefs(
      await client.fetch(`*[_id in $ids]`, { ids: PAGE_DOC_IDS })
    )
    if (!docs?.length) return result

    for (const { docType, section } of hideableSections) {
      const doc = docs.find((d) => d._id === docType)
      if (doc?.[visibilityFieldName(docType, section)] === false) {
        result.hidden.add(`${docType}.${section}`)
      }
    }

    // Field names are unique across page documents, so they can be merged.
    const fields: Record<string, unknown> = Object.assign({}, ...docs)

    for (const key of Object.keys(translationEntries)) {
      const value = readLocalized(fields[fieldNameForKey(key)], locale)
      if (value.trim()) result.text[key] = value
    }

    for (const key of Object.keys(linkEntries)) {
      const link = toLinkValue(fields[fieldNameForKey(key, 'link')])
      if (link) result.links[key] = link
    }

    for (const key of Object.keys(imageEntries)) {
      const image = readImage(fields[fieldNameForKey(key, 'image')], locale)
      if (image) result.images[key] = image
    }

    for (const [key, entry] of Object.entries(listEntries)) {
      const raw = fields[fieldNameForKey(key, 'list')]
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
