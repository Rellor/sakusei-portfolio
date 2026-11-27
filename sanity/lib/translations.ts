import { client } from './client'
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
  type LinkValue,
} from '../../lib/i18n/translations'
import { defaultLocale, type Locale } from '../../lib/i18n/config'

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

export const readLocalized = (value: unknown, locale: Locale): string => {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return ''
  const v = value as Record<string, unknown>
  const preferred = typeof v[locale] === 'string' ? (v[locale] as string).trim() : ''
  if (preferred) return v[locale] as string
  return typeof v[defaultLocale] === 'string' ? (v[defaultLocale] as string) : ''
}

/** Validates a stored link; anything incomplete falls back to the code default. */
export function readLink(value: unknown): LinkValue | undefined {
  if (!value || typeof value !== 'object') return undefined
  const v = value as Record<string, unknown>
  switch (v.kind) {
    case 'page':
      return typeof v.page === 'string' && v.page ? { kind: 'page', page: v.page } : undefined
    case 'booking':
    case 'email':
      return { kind: v.kind }
    case 'url':
      return typeof v.url === 'string' && /^https?:\/\//i.test(v.url)
        ? { kind: 'url', url: v.url }
        : undefined
    default:
      return undefined
  }
}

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
    const docs: Record<string, unknown>[] = await client.fetch(`*[_id in $ids]`, {
      ids: PAGE_DOC_IDS,
    })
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
      const link = readLink(fields[fieldNameForKey(key, 'link')])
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
