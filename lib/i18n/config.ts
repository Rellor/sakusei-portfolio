export const locales = ['nl', 'en'] as const

export type Locale = (typeof locales)[number]

/** Dutch is served from the root path; English is prefixed with /en. */
export const defaultLocale: Locale = 'nl'

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

/**
 * Builds an href for a locale. The default locale keeps clean, unprefixed URLs
 * (`/cases`), other locales are prefixed (`/en/cases`).
 */
export function localizedPath(path: string, locale: Locale): string {
  const clean = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`
  if (locale === defaultLocale) return clean || '/'
  return `/${locale}${clean}`
}

/** Strips a locale prefix from a pathname, returning the shared route. */
export function stripLocale(pathname: string): string {
  for (const locale of locales) {
    if (pathname === `/${locale}`) return '/'
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1)
  }
  return pathname
}

export const localeNames: Record<Locale, string> = {
  nl: 'Nederlands',
  en: 'English',
}

export const localeShortNames: Record<Locale, string> = {
  nl: 'NL',
  en: 'EN',
}
