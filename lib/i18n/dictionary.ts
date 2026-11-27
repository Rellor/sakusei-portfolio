import { cache } from 'react'
import type { Locale } from './config'
import { defaultLocale } from './config'
import { translationEntries, listEntries } from './translations'
import { getSanityTranslations, type ResolvedListItem } from '@/sanity/lib/translations'

/**
 * Looks up a piece of page text. Values may contain `{placeholders}` that are
 * filled from `vars`. Unknown keys fall back to the key itself so a missing
 * string is obvious in development rather than rendering as blank.
 *
 * `t.list(key)` returns an editable list (steps, keywords, …) with every field
 * resolved to the requested language.
 */
export type Translator = ((key: string, vars?: Record<string, string | number>) => string) & {
  list: (key: string) => ResolvedListItem[]
}

function interpolate(value: string, vars?: Record<string, string | number>): string {
  if (!vars) return value
  return value.replace(/\{(\w+)\}/g, (match, name) =>
    name in vars ? String(vars[name]) : match
  )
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

  const t = ((key, vars) => {
    const override = overrides.text[key]
    if (override) return interpolate(override, vars)

    const entry = translationEntries[key]
    if (!entry) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[i18n] Missing translation key: ${key}`)
      }
      return key
    }

    return interpolate(entry[locale] || entry[defaultLocale], vars)
  }) as Translator

  t.list = (key) => {
    const override = overrides.lists[key]
    if (override) return override

    const entry = listEntries[key]
    if (!entry) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[i18n] Missing list key: ${key}`)
      }
      return []
    }

    return entry.items.map((item) =>
      Object.fromEntries(
        Object.entries(item).map(([name, value]) => [
          name,
          typeof value === 'string' ? value : value[locale] || value[defaultLocale],
        ])
      )
    )
  }

  return t
})
