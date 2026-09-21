import type { Locale } from './config'
import { defaultLocale } from './config'
import { translationEntries } from './translations'
import { getSanityTranslations } from '@/sanity/lib/translations'

/**
 * Looks up a piece of UI copy. Values may contain `{placeholders}` that are
 * filled from `vars`. Unknown keys fall back to the key itself so a missing
 * string is obvious in development rather than rendering as blank.
 */
export type Translator = (key: string, vars?: Record<string, string | number>) => string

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
 */
export async function getDictionary(locale: Locale): Promise<Translator> {
  const overrides = await getSanityTranslations(locale)

  return (key, vars) => {
    const override = overrides[key]
    if (override) return interpolate(override, vars)

    const entry = translationEntries[key]
    if (!entry) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[i18n] Missing translation key: ${key}`)
      }
      return key
    }

    return interpolate(entry[locale] || entry[defaultLocale], vars)
  }
}
