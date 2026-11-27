import { cache } from 'react'
import type { Locale } from './config'
import { defaultLocale } from './config'
import {
  translationEntries,
  listEntries,
  linkEntries,
  imageEntries,
  type LinkValue,
} from './translations'
import {
  getSanityTranslations,
  type ResolvedImage,
  type ResolvedListItem,
} from '@/sanity/lib/translations'

/**
 * Looks up page content. Values may contain `{placeholders}` that are filled
 * from `vars`. Unknown keys fall back to the key itself so a missing string is
 * obvious in development rather than rendering as blank.
 *
 * - `t.list(key)`    an editable list (steps, keywords, …), resolved per language
 * - `t.link(key)`    an editable button destination
 * - `t.image(key)`   an uploadable image; `src` is '' for "use built-in artwork"
 * - `t.visible(doc, section)`  false when the editor switched a section off
 */
export type Translator = ((key: string, vars?: Record<string, string | number>) => string) & {
  list: (key: string) => ResolvedListItem[]
  link: (key: string) => LinkValue
  image: (key: string) => ResolvedImage
  visible: (docType: string, section: string) => boolean
}

function interpolate(value: string, vars?: Record<string, string | number>): string {
  if (!vars) return value
  return value.replace(/\{(\w+)\}/g, (match, name) =>
    name in vars ? String(vars[name]) : match
  )
}

const warnMissing = (kind: string, key: string) => {
  if (process.env.NODE_ENV !== 'production') {
    console.warn(`[i18n] Missing ${kind} key: ${key}`)
  }
}

/**
 * Builds the translator for a locale. Sanity values win where present; the
 * dictionary in `translations.ts` supplies the default for everything else, so
 * the site renders correctly even when the CMS is empty or unreachable.
 *
 * Cached per request: the layout, page, footer and metadata all share one fetch.
 */
export const getDictionary = cache(async (locale: Locale): Promise<Translator> => {
  const overrides = await getSanityTranslations(locale)
  const pick = (value: { nl: string; en: string }) => value[locale] || value[defaultLocale]

  const t = ((key, vars) => {
    const override = overrides.text[key]
    if (override) return interpolate(override, vars)

    const entry = translationEntries[key]
    if (!entry) {
      warnMissing('text', key)
      return key
    }
    return interpolate(pick(entry), vars)
  }) as Translator

  t.list = (key) => {
    const override = overrides.lists[key]
    if (override) return override

    const entry = listEntries[key]
    if (!entry) {
      warnMissing('list', key)
      return []
    }
    return entry.items.map((item) =>
      Object.fromEntries(
        Object.entries(item).map(([name, value]) => [
          name,
          typeof value === 'string' ? value : pick(value),
        ])
      )
    )
  }

  t.link = (key) => {
    const override = overrides.links[key]
    if (override) return override

    const entry = linkEntries[key]
    if (!entry) {
      warnMissing('link', key)
      return { kind: 'page', page: '/' }
    }
    return entry.link
  }

  t.image = (key) => {
    const entry = imageEntries[key]
    const override = overrides.images[key]
    if (override) {
      // Keep the default alt text when the editor didn't write one.
      return { ...override, alt: override.alt || (entry ? pick(entry.alt) : '') }
    }
    if (!entry) {
      warnMissing('image', key)
      return { src: '', alt: '' }
    }
    return { src: entry.src, alt: pick(entry.alt) }
  }

  t.visible = (docType, section) => !overrides.hidden.has(`${docType}.${section}`)

  return t
})
