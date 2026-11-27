/**
 * Text shared across the site that is not part of a page's own blocks: the
 * case page template, the 404 page, the menu & footer and SEO settings. One
 * Sanity document per group, split into sections in on-screen order.
 *
 * The pages themselves (homepage, about, …) are built from blocks; their
 * built-in content lives in `lib/pageDefaults.ts`.
 *
 * These values are the DEFAULTS. Whatever is filled in in Sanity wins, so the
 * site still renders correctly with an empty or unreachable CMS. To add new
 * text: add an entry here, use it in the page, then run
 * `node --env-file=.env.local scripts/sync-page-content.mjs` so it shows up
 * (pre-filled) in the studio.
 *
 * Formatting available inside any text:
 *   [text]   -> rendered in the brand red
 *   **text** -> rendered bold
 *   {name}   -> replaced with a value passed at render time
 */

import type { IconName } from '../icons'

export type LocalizedValue = { nl: string; en: string }

export type TextEntry = {
  kind?: 'text'
  key: string
  /** Human readable label shown to the editor in Sanity. */
  label: string
  /** Extra hint shown under the label in Sanity. */
  help?: string
  nl: string
  en: string
  /** Renders as a multi-line textarea in the studio. */
  multiline?: boolean
}

export type ListField = {
  name: string
  label: string
  /** `icon` renders as a dropdown of icons instead of a text input. */
  type?: 'text' | 'longText' | 'icon'
}

export type ListItem = Record<string, LocalizedValue | IconName>

/** A list the editor can add to, remove from and drag to reorder. */
export type ListEntry = {
  kind: 'list'
  key: string
  label: string
  help?: string
  /** What one item is called, e.g. "Step". Used for "Add step"-style labels. */
  itemLabel: string
  fields: ListField[]
  items: ListItem[]
}

/** Where a button goes. Pages are site paths without the language prefix. */
export type LinkValue =
  | { kind: 'page'; page: string }
  | { kind: 'booking' }
  | { kind: 'email' }
  | { kind: 'url'; url: string }

/** A button destination the editor can change. */
export type LinkEntry = {
  kind: 'link'
  key: string
  label: string
  help?: string
  link: LinkValue
}

/** An uploadable image. An empty `src` default means "use the built-in artwork". */
export type ImageEntry = {
  kind: 'image'
  key: string
  label: string
  help?: string
  src: string
  alt: LocalizedValue
}

export type Entry = TextEntry | ListEntry | LinkEntry | ImageEntry

export type PageSection = {
  name: string
  title: string
  help?: string
  /** Adds a "Show this section" switch for the editor. */
  hideable?: boolean
  entries: Entry[]
}

export type PageGroup = {
  /** Sanity document type and id of the singleton holding this text. */
  docType: string
  title: string
  help?: string
  /** Page shown in the studio preview. `null` = no preview. */
  previewPath: string | null
  sections: PageSection[]
}

const isList = (entry: Entry): entry is ListEntry => entry.kind === 'list'
const isLink = (entry: Entry): entry is LinkEntry => entry.kind === 'link'
const isImage = (entry: Entry): entry is ImageEntry => entry.kind === 'image'
const isText = (entry: Entry): entry is TextEntry => !entry.kind || entry.kind === 'text'

const page = (path: string): LinkValue => ({ kind: 'page', page: path })

const buttonLink = (key: string, link: LinkValue, label = 'Button goes to'): LinkEntry => ({
  kind: 'link',
  key,
  label,
  link,
})

const words = (pairs: [string, string][]): ListItem[] =>
  pairs.map(([nl, en]) => ({ text: { nl, en } }))

export const pageGroups: PageGroup[] = [
  {
    docType: 'caseDetailPage',
    title: 'Case page (shared text)',
    help: 'Headings and labels that appear on every case page. The story, photos and video of each case are edited under "Cases".',
    previewPath: 'firstCase',
    sections: [
      {
        name: 'top',
        title: 'Top of the page',
        entries: [
          { key: 'caseDetail.back', label: 'Back link', nl: 'Terug naar cases', en: 'Back to cases' },
          { key: 'caseDetail.meta.type', label: 'Fact label: type', nl: 'Type', en: 'Type' },
          { key: 'caseDetail.meta.year', label: 'Fact label: year', nl: 'Jaar', en: 'Year' },
          { key: 'caseDetail.meta.duration', label: 'Fact label: duration', nl: 'Duur', en: 'Duration' },
          { key: 'caseDetail.meta.platforms', label: 'Fact label: platforms', nl: 'Platformen', en: 'Platforms' },
        ],
      },
      {
        name: 'sections',
        title: 'Section headings',
        entries: [
          { key: 'caseDetail.brief.subtitle', label: 'Brief: small red label', nl: 'De opdracht', en: 'The brief' },
          { key: 'caseDetail.brief.title', label: 'Brief: heading', nl: 'Wat de klant wilde.', en: 'What the client wanted.' },
          { key: 'caseDetail.gallery.label', label: 'Photos: label', nl: 'Sfeerimpressie', en: 'Impression' },
          {
            key: 'caseDetail.process.subtitle',
            label: 'Process: small red label',
            nl: 'Hoe we dit hebben aangepakt',
            en: 'How we approached this',
          },
          { key: 'caseDetail.process.title', label: 'Process: heading', nl: 'Het proces.', en: 'The process.' },
          { key: 'caseDetail.approach.subtitle', label: 'What we did: small red label', nl: 'Onze aanpak', en: 'Our approach' },
          { key: 'caseDetail.approach.title', label: 'What we did: heading', nl: 'Wat we hebben gedaan.', en: 'What we did.' },
          { key: 'caseDetail.effect.subtitle', label: 'Results: small red label', nl: 'resultaten', en: 'results' },
          { key: 'caseDetail.effect.title', label: 'Results: heading', nl: 'Het effect.', en: 'The impact.' },
          { key: 'caseDetail.video.label', label: 'Video: label', nl: 'Bekijk het eindresultaat.', en: 'Watch the final result.' },
        ],
      },
      {
        name: 'next',
        title: 'Next case (bottom of the page)',
        entries: [
          { key: 'caseDetail.next.subtitle', label: 'Small red label', nl: 'Volgende case', en: 'Next case' },
          {
            key: 'caseDetail.next.button',
            label: 'Button text',
            help: '{name} is replaced with the name of the next case — leave it in.',
            nl: 'Bekijk {name}',
            en: 'View {name}',
          },
        ],
      },
    ],
  },

  {
    docType: 'notFoundPage',
    title: 'Page not found (404)',
    help: 'Shown when someone opens a link that does not exist.',
    previewPath: '/deze-pagina-bestaat-niet',
    sections: [
      {
        name: 'hero',
        title: 'Page content',
        entries: [
          { key: 'notFound.hero.subtitle', label: 'Small red label', nl: 'Error 404', en: 'Error 404' },
          {
            key: 'notFound.hero.title',
            label: 'Big heading',
            help: 'Put a word between [square brackets] to make it red.',
            nl: 'Deze scène is [geknipt.]',
            en: 'This scene got [cut.]',
          },
          {
            key: 'notFound.hero.description',
            label: 'Text under the heading',
            multiline: true,
            nl: 'De pagina die u zoekt bestaat niet (meer) of is verplaatst. Geen zorgen, de rest van de film staat nog gewoon klaar.',
            en: "The page you're looking for doesn't exist or has moved. No worries, the rest of the film is still ready to roll.",
          },
          { key: 'notFound.cta.home', label: 'Red button text', nl: 'Terug naar home', en: 'Back to home' },
          buttonLink('notFound.cta.homeLink', page('/'), 'Red button goes to'),
          { key: 'notFound.cta.cases', label: 'Text link text', nl: 'Bekijk cases', en: 'View cases' },
          buttonLink('notFound.cta.casesLink', page('/cases'), 'Text link goes to'),
          {
            key: 'notFound.bigNumber',
            label: 'Large outlined number in the background',
            nl: '404',
            en: '404',
          },
        ],
      },
    ],
  },

  {
    docType: 'menuAndFooter',
    title: 'Menu & footer',
    help: 'The menu at the top and the footer at the bottom of every page.',
    previewPath: '/',
    sections: [
      {
        name: 'menu',
        title: 'Menu',
        entries: [
          {
            kind: 'image',
            key: 'nav.logo',
            label: 'Logo',
            help: 'Shown on a dark background, so use a light logo. SVG or transparent PNG.',
            src: '/fullLogoLight.svg',
            alt: { nl: 'Sakusei Studio', en: 'Sakusei Studio' },
          },
          { key: 'nav.lang.nl', label: 'Language switcher: Dutch', nl: 'NL', en: 'NL' },
          { key: 'nav.lang.en', label: 'Language switcher: English', nl: 'EN', en: 'EN' },
        ],
      },
      {
        name: 'footer',
        title: 'Footer',
        entries: [
          {
            kind: 'image',
            key: 'footer.brandLogo',
            label: 'Logo above the short line',
            help: 'Leave empty to show the built-in Enso mark with "sakusei". Use a light logo.',
            src: '',
            alt: { nl: 'Sakusei', en: 'Sakusei' },
          },
          {
            key: 'footer.tagline',
            label: 'Short line under the logo',
            multiline: true,
            nl: 'Wanneer passie strategie ontmoet, vallen mensen op. Wij zorgen voor beide — van concept tot scherm.',
            en: 'When passion meets strategy, people take notice. We deliver both — from concept to screen.',
          },
          { key: 'footer.pages', label: 'Column heading: pages', nl: "Pagina's", en: 'Pages' },
          { key: 'footer.services', label: 'Column heading: services', nl: 'Diensten', en: 'Services' },
          {
            kind: 'list',
            key: 'footer.services',
            label: 'Services',
            itemLabel: 'Service',
            fields: [{ name: 'text', label: 'Service' }],
            items: words([
              ['Brand Films', 'Brand films'],
              ['Social Content', 'Social content'],
              ['Marketing Strategie', 'Marketing strategy'],
              ['Videoproductie', 'Video production'],
            ]),
          },
          { key: 'footer.contact', label: 'Column heading: contact', nl: 'Contact', en: 'Contact' },
          { key: 'social.instagram', label: 'Instagram link text', nl: 'Instagram', en: 'Instagram' },
          { key: 'social.linkedin', label: 'LinkedIn link text', nl: 'LinkedIn', en: 'LinkedIn' },
          {
            key: 'footer.copyright',
            label: 'Copyright line',
            help: '{year} is replaced with the current year — leave it in.',
            nl: '© {year} Sakusei Studio. Alle rechten voorbehouden.',
            en: '© {year} Sakusei Studio. All rights reserved.',
          },
          {
            kind: 'image',
            key: 'footer.bottomLogo',
            label: 'Small logo in the bottom corner',
            src: '/textLogoLight.svg',
            alt: { nl: 'Sakusei', en: 'Sakusei' },
          },
        ],
      },
      {
        name: 'accessibility',
        title: 'Screen reader labels',
        help: 'Read out loud to visitors using a screen reader. Not visible on the page.',
        entries: [
          { key: 'nav.openMenu', label: 'Open menu button', nl: 'Open menu', en: 'Open menu' },
          { key: 'nav.closeMenu', label: 'Close menu button', nl: 'Sluit menu', en: 'Close menu' },
          { key: 'nav.languageLabel', label: 'Language switcher', nl: 'Taal wijzigen', en: 'Change language' },
          { key: 'footer.backToTop', label: 'Back to top button', nl: 'Terug naar boven', en: 'Back to top' },
        ],
      },
    ],
  },

  {
    docType: 'siteSettings',
    title: 'Google & sharing (whole site)',
    help: 'How the site appears in Google and when a link is shared on WhatsApp, LinkedIn, etc.',
    previewPath: null,
    sections: [
      {
        name: 'seo',
        title: 'Search engines',
        entries: [
          {
            key: 'site.title',
            label: 'Site name in Google',
            help: 'Used for the homepage and as the fallback for every page.',
            nl: 'Sakusei Studio — Videoproductie & Marketing Purmerend',
            en: 'Sakusei Studio — Video Production & Marketing Purmerend',
          },
          {
            key: 'site.titleSuffix',
            label: 'Name after each page title',
            help: 'Added after every page title in the browser tab and Google, e.g. "Cases | Sakusei Studio".',
            nl: 'Sakusei Studio',
            en: 'Sakusei Studio',
          },
        ],
      },
    ],
  },
]

const entriesOf = <T extends Entry>(guard: (e: Entry) => e is T): Record<string, T> =>
  Object.fromEntries(
    pageGroups.flatMap((g) => g.sections.flatMap((s) => s.entries.filter(guard).map((e) => [e.key, e])))
  )

/** Every entry by key, per kind. */
export const translationEntries = entriesOf(isText)
export const listEntries = entriesOf(isList)
export const linkEntries = entriesOf(isLink)
export const imageEntries = entriesOf(isImage)

/** Every section with a "Show this section" switch, as `docType.section`. */
export const hideableSections = pageGroups.flatMap((g) =>
  g.sections.filter((s) => s.hideable).map((s) => ({ docType: g.docType, section: s.name }))
)

export { isList, isLink, isImage, isText }

/** Field holding the "Show this section" switch. */
export function visibilityFieldName(docType: string, section: string): string {
  return `show_${docType}_${section}`
}

/**
 * Sanity field names cannot contain dots, so `home.hero.title` is stored as
 * `home_hero_title`. List entries get a `_list` suffix so a list and a text can
 * share a key prefix (`footer.services` heading vs. `footer.services` list).
 */
export function fieldNameForKey(key: string, kind: Entry['kind'] = 'text'): string {
  const suffix = kind === 'list' ? '_list' : kind === 'link' ? '_link' : kind === 'image' ? '_image' : ''
  return key.replace(/\./g, '_') + suffix
}

export function fieldNameForEntry(entry: Entry): string {
  return fieldNameForKey(entry.key, entry.kind)
}
