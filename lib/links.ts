import { localizedPath, type Locale } from './i18n/config'
import type { LinkValue } from './i18n/translations'

type ContactLinks = { email: string; bookingUrl: string }

export type NavLink = { label: string; href: string }

/** Turns an editor-chosen button destination into an href for the given language. */
export function resolveLink(link: LinkValue, locale: Locale, contact: ContactLinks): string {
  switch (link.kind) {
    case 'page':
      return localizedPath(link.page, locale)
    case 'booking':
      return contact.bookingUrl
    case 'email':
      return `mailto:${contact.email}`
    case 'url':
      return link.url
  }
}
