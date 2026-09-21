import type { Metadata } from 'next'
import { locales, defaultLocale, localizedPath, type Locale } from './config'

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://sakusei-studio.com'

/**
 * hreflang + canonical for a shared route path (e.g. "/cases"), so search
 * engines treat the Dutch and English pages as translations of each other
 * rather than duplicates.
 */
export function alternatesFor(path: string, locale: Locale): Metadata['alternates'] {
  const languages: Record<string, string> = {}
  for (const code of locales) {
    languages[code] = localizedPath(path, code)
  }
  languages['x-default'] = localizedPath(path, defaultLocale)

  return {
    canonical: localizedPath(path, locale),
    languages,
  }
}
