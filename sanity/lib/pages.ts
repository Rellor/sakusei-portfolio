import { cache } from 'react'
import { client } from './client'
import { urlForImage, getHotspot } from './image'
import {
  homepageDefault,
  menuDefault,
  pageDefaults,
  type DefaultPage,
} from '../../lib/pageDefaults'
import { defaultLocale, locales, type Locale } from '../../lib/i18n/config'
import type { LinkValue } from '../../lib/i18n/translations'

/**
 * Pages are stored as a list of blocks with every text in both languages and
 * "page" links as references. This module turns that into what the site
 * renders: plain strings for one language and links as paths.
 */

type Json = unknown

/** The text for `locale`, falling back to the default language when empty. */
export const readLocalized = (value: unknown, locale: Locale): string => {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return ''
  const v = value as Record<string, unknown>
  const preferred = typeof v[locale] === 'string' ? (v[locale] as string).trim() : ''
  if (preferred) return v[locale] as string
  return typeof v[defaultLocale] === 'string' ? (v[defaultLocale] as string) : ''
}


const LOCALIZED_TYPES = new Set(['localeString', 'localeText'])

const isLocaleObject = (v: Record<string, unknown>) =>
  LOCALIZED_TYPES.has(v._type as string) ||
  (v._type === undefined &&
    Object.keys(v).length > 0 &&
    Object.keys(v).every((k) => (locales as readonly string[]).includes(k)))

/** Replaces every { nl, en } value in a tree by the string for `locale`. */
export function localize<T = Json>(value: Json, locale: Locale): T {
  if (Array.isArray(value)) return value.map((v) => localize(v, locale)) as T
  if (!value || typeof value !== 'object') return value as T

  const obj = value as Record<string, unknown>
  if (isLocaleObject(obj)) return readLocalized(obj, locale) as T
  if (obj._type === 'localeStringList') {
    const list = obj[locale]
    return (Array.isArray(list) && list.length ? list : obj.nl ?? []) as T
  }
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, localize(v, locale)])) as T
}

/** Path of a document a link points to. */
function pathOf(doc: { _type: string; slug?: string }): string | undefined {
  if (doc._type === 'homepage') return '/'
  if (!doc.slug) return undefined
  if (doc._type === 'page') return `/${doc.slug}`
  if (doc._type === 'case') return `/cases/${doc.slug}`
  return undefined
}

function collectRefs(value: Json, refs: Set<string>) {
  if (Array.isArray(value)) value.forEach((v) => collectRefs(v, refs))
  else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    const page = obj.page as { _ref?: string } | undefined
    if (obj._type === 'link' && page?._ref) refs.add(page._ref)
    Object.values(obj).forEach((v) => collectRefs(v, refs))
  }
}

function replaceRefs(value: Json, paths: Map<string, string>): Json {
  if (Array.isArray(value)) return value.map((v) => replaceRefs(v, paths))
  if (!value || typeof value !== 'object') return value
  const obj = value as Record<string, unknown>
  if (obj._type === 'link' && (obj.page as { _ref?: string })?._ref) {
    const path = paths.get((obj.page as { _ref: string })._ref)
    // A link to a page that no longer exists falls back to the homepage.
    return { ...obj, page: path ?? '/' }
  }
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, replaceRefs(v, paths)]))
}

/** Turns every "page" link reference in a tree into the page's path. */
export async function resolvePageRefs<T = Json>(value: T): Promise<T> {
  const refs = new Set<string>()
  collectRefs(value, refs)
  if (!refs.size) return value

  const docs: { _id: string; _type: string; slug?: string }[] = await client.fetch(
    `*[_id in $ids]{_id, _type, "slug": slug.current}`,
    { ids: [...refs] }
  )
  const paths = new Map<string, string>()
  for (const doc of docs) {
    const path = pathOf(doc)
    if (path) paths.set(doc._id, path)
  }
  return replaceRefs(value, paths) as T
}

/** Reads a resolved link; incomplete links return undefined. */
export function toLinkValue(value: unknown): LinkValue | undefined {
  const v = value as Record<string, unknown> | undefined
  switch (v?.kind) {
    case 'page':
      return typeof v.page === 'string' ? { kind: 'page', page: v.page } : undefined
    case 'booking':
    case 'email':
      return { kind: v.kind }
    case 'url':
      return typeof v.url === 'string' && /^https?:\/\//i.test(v.url) ? { kind: 'url', url: v.url } : undefined
    default:
      return undefined
  }
}

export type CmsImage = { src: string; alt: string; focalPoint?: { x: number; y: number } }

/** An image from a block: an uploaded asset, or a built-in file from /public. */
export function toImage(value: unknown): CmsImage | undefined {
  const v = value as { src?: unknown; asset?: unknown; alt?: unknown } | undefined
  if (!v) return undefined
  const alt = typeof v.alt === 'string' ? v.alt : ''
  if (typeof v.src === 'string' && v.src) return { src: v.src, alt }
  if (v.asset) {
    const src = urlForImage(v)?.url()
    return src ? { src, alt, focalPoint: getHotspot(v) } : undefined
  }
  return undefined
}

// ---------------------------------------------------------------------------

export type Block = { _type: string; _key?: string; hidden?: boolean; [field: string]: unknown }

export type ResolvedPage = {
  path: string
  title: string
  seoTitle?: string
  seoDescription?: string
  sections: Block[]
}

const PAGE_PROJECTION = `{_id, _type, title, "slug": slug.current, sections, seoTitle, seoDescription}`

async function resolvePage(
  raw: { title?: unknown; sections?: unknown; seoTitle?: unknown; seoDescription?: unknown },
  path: string,
  locale: Locale
): Promise<ResolvedPage> {
  const withPaths = await resolvePageRefs(raw)
  const page = localize<{
    title?: string
    sections?: Block[]
    seoTitle?: string
    seoDescription?: string
  }>(withPaths, locale)

  return {
    path,
    title: page.title || '',
    seoTitle: page.seoTitle || undefined,
    seoDescription: page.seoDescription || undefined,
    sections: (page.sections ?? []).filter((b) => b && !b.hidden),
  }
}

const fromDefault = (page: DefaultPage, locale: Locale) =>
  resolvePage({ ...page, title: page.seoTitle }, page.path, locale)

/** The homepage. Falls back to the built-in one until it has sections in Sanity. */
export const getHomepage = cache(async (locale: Locale): Promise<ResolvedPage> => {
  try {
    const doc = await client.fetch(`*[_id == "homepage"][0]${PAGE_PROJECTION}`)
    if (Array.isArray(doc?.sections)) return resolvePage(doc, '/', locale)
  } catch (error) {
    console.warn('Error fetching the homepage from Sanity, using the built-in one:', error)
  }
  return fromDefault(homepageDefault, locale)
})

/**
 * Whether Sanity holds the pages yet. Until the content is synced (or when
 * Sanity is unreachable) the built-in pages are served.
 */
const sanityHasPages = cache(async (): Promise<boolean> => {
  try {
    return (await client.fetch(`count(*[_type == "page"])`)) > 0
  } catch (error) {
    console.warn('Error checking pages in Sanity, using the built-in ones:', error)
    return false
  }
})

/** A page by its web address (without language prefix), or null for a 404. */
export const getPageBySlug = cache(
  async (slug: string, locale: Locale): Promise<ResolvedPage | null> => {
    if (await sanityHasPages()) {
      try {
        const doc = await client.fetch(
          `*[_type == "page" && slug.current == $slug][0]${PAGE_PROJECTION}`,
          { slug }
        )
        return doc ? resolvePage(doc, `/${slug}`, locale) : null
      } catch (error) {
        console.warn(`Error fetching page '${slug}' from Sanity:`, error)
      }
    }
    const fallback = pageDefaults.find((p) => p.path === `/${slug}`)
    return fallback ? fromDefault(fallback, locale) : null
  }
)

/** Every page address (without language prefix), for static generation and the sitemap. */
export async function getAllPageSlugs(): Promise<string[]> {
  if (await sanityHasPages()) {
    try {
      const slugs: string[] = await client.fetch(`*[_type == "page" && defined(slug.current)].slug.current`)
      return slugs
    } catch (error) {
      console.warn('Error fetching page addresses from Sanity:', error)
    }
  }
  return pageDefaults.map((p) => p.path.slice(1))
}

export type MenuLink = { label: string; link: LinkValue }

/** The menu links and the red menu button. */
export const getMenu = cache(
  async (locale: Locale): Promise<{ items: MenuLink[]; button?: MenuLink }> => {
    let raw: { menuItems?: unknown; menuButton?: unknown } = menuDefault
    try {
      const doc = await client.fetch(`*[_id == "menuAndFooter"][0]{menuItems, menuButton}`)
      if (Array.isArray(doc?.menuItems)) raw = doc
    } catch (error) {
      console.warn('Error fetching the menu from Sanity, using the built-in one:', error)
    }

    const menu = localize<{
      menuItems?: { label?: string; link?: unknown }[]
      menuButton?: { label?: string; link?: unknown }
    }>(await resolvePageRefs(raw), locale)

    const toMenuLink = (item?: { label?: string; link?: unknown }): MenuLink | undefined => {
      const link = toLinkValue(item?.link)
      return item?.label && link ? { label: item.label, link } : undefined
    }

    return {
      items: (menu.menuItems ?? []).map(toMenuLink).filter((i): i is MenuLink => Boolean(i)),
      button: toMenuLink(menu.menuButton),
    }
  }
)
