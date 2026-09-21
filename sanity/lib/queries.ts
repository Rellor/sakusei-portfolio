import { client } from './client'
import { urlForImage, getHotspot } from './image'
import { detailedCases } from '../../data/cases'
import { defaultLocale, type Locale } from '../../lib/i18n/config'

/**
 * Projects a localized field ({ nl, en }) down to a single string for the
 * requested locale, falling back to the default locale when a translation is
 * still empty.
 */
const loc = (field: string, alias = field) =>
  `"${alias}": coalesce(${field}[$lang], ${field}.${defaultLocale})`

const CASE_PROJECTION = `
  _id,
  title,
  "slug": slug.current,
  ${loc('category')},
  clientName,
  year,
  ${loc('duration')},
  platforms,
  cardImage,
  ${loc('briefTitle')},
  ${loc('briefDescription')},
  ${loc('whatWeDidTitle')},
  ${loc('whatWeDidDescription')},
  mainPhoto,
  subPhotos,
  bottomPhotos,
  videoUrl,
  "process": process[]{
    ${loc('title')},
    ${loc('description')}
  },
  "effect": effect[]{
    ${loc('title')},
    ${loc('data')}
  }
`

export async function getSanityCases(locale: Locale) {
  try {
    const cases = await client.fetch(
      `*[_type == "case"] | order(order asc) { ${CASE_PROJECTION} }`,
      { lang: locale }
    )

    if (!cases || cases.length === 0) {
      return null
    }

    return cases.map((c: any) => transformSanityCase(c))
  } catch (error) {
    console.warn('Error fetching from Sanity, falling back to static cases:', error)
    return null
  }
}

export async function getSanityCaseBySlug(slug: string, locale: Locale) {
  try {
    const c = await client.fetch(
      `*[_type == "case" && slug.current == $slug][0] { ${CASE_PROJECTION} }`,
      { slug, lang: locale }
    )

    if (!c) return null
    return transformSanityCase(c)
  } catch (error) {
    console.warn(`Error fetching case '${slug}' from Sanity:`, error)
    return null
  }
}

export async function getAllCases(locale: Locale) {
  const sanityCases = await getSanityCases(locale)
  if (sanityCases && sanityCases.length > 0) {
    return sanityCases
  }
  return Object.values(detailedCases).map(normalizeStaticCase)
}

export async function getHomepageCases(locale: Locale) {
  try {
    const homepage = await client.fetch(
      `*[_type == "homepage"][0] {
        selectedCases[]-> { ${CASE_PROJECTION} }
      }`,
      { lang: locale }
    )

    if (homepage?.selectedCases && homepage.selectedCases.length > 0) {
      return homepage.selectedCases.map((c: any) => transformSanityCase(c))
    }
  } catch (error) {
    console.warn('Error fetching selected cases from Sanity:', error)
  }

  return getAllCases(locale)
}

export async function getCaseBySlug(slug: string, locale: Locale) {
  const sanityCase = await getSanityCaseBySlug(slug, locale)
  if (sanityCase) {
    return sanityCase
  }
  const staticCase = Object.values(detailedCases).find((c) => c.button.slug === slug)
  return staticCase ? normalizeStaticCase(staticCase) : null
}

// Static fallback cases store photos as plain path strings; wrap them so they
// match the {src, focalPoint} shape produced from Sanity's hotspot data.
function normalizeStaticCase(c: any) {
  const toImage = (src: unknown): ImageWithFocalPoint =>
    typeof src === 'string' ? { src, focalPoint: undefined } : (src as ImageWithFocalPoint)
  return {
    ...c,
    photos: {
      main: toImage(c.photos?.main),
      subs: (c.photos?.subs || []).map(toImage),
      bottom: (c.photos?.bottom || []).map(toImage),
    },
  }
}

export const defaultSiteSettings: Record<Locale, { footerTagline: string }> = {
  nl: {
    footerTagline:
      'Wanneer passie strategie ontmoet, vallen mensen op. Wij zorgen voor beide — van concept tot scherm.',
  },
  en: {
    footerTagline:
      'When passion meets strategy, people take notice. We deliver both — from concept to screen.',
  },
}

/** Site-wide branding. Contact details live in `getContactSettings`. */
export async function getSiteSettings(locale: Locale) {
  const fallback = defaultSiteSettings[locale] ?? defaultSiteSettings[defaultLocale]

  try {
    const settings = await client.fetch(
      `*[_type == "siteSettings"][0] {
        ${loc('footerTagline')}
      }`,
      { lang: locale }
    )

    if (settings) {
      return {
        footerTagline: settings.footerTagline || fallback.footerTagline,
      }
    }
  } catch (error) {
    console.warn('Error fetching site settings from Sanity:', error)
  }

  return fallback
}

export const defaultContactSettings = {
  email: 'julian@sakusei-studio.com',
  location: 'Purmerend, Noord-Holland',
  locationUrl: 'https://www.google.com/maps/place/Purmerend,+Noord-Holland',
  instagramUrl: 'https://www.instagram.com/sakusei_studio?igsh=MWV6ejV4cDF1bGZnbA==',
  linkedinUrl: 'https://www.linkedin.com/company/128554168/admin/inbox/',
  bookingUrl: 'https://koalendar.com/e/sakusei',
}

const defaultResponseTime: Record<Locale, string> = {
  nl: 'Binnen 24 uur',
  en: 'Within 24 hours',
}

/** Contact details and social links, used by the contact page and footer. */
export async function getContactSettings(locale: Locale = defaultLocale) {
  const responseTimeFallback =
    defaultResponseTime[locale] ?? defaultResponseTime[defaultLocale]

  try {
    const contact = await client.fetch(
      `*[_type == "contactSettings"][0] {
        email,
        location,
        locationUrl,
        ${loc('responseTime')},
        instagramUrl,
        linkedinUrl,
        bookingUrl
      }`,
      { lang: locale }
    )

    if (contact) {
      return {
        email: contact.email || defaultContactSettings.email,
        location: contact.location || defaultContactSettings.location,
        locationUrl: contact.locationUrl || defaultContactSettings.locationUrl,
        responseTime: contact.responseTime || responseTimeFallback,
        instagramUrl: contact.instagramUrl || defaultContactSettings.instagramUrl,
        linkedinUrl: contact.linkedinUrl || defaultContactSettings.linkedinUrl,
        bookingUrl: contact.bookingUrl || defaultContactSettings.bookingUrl,
      }
    }
  } catch (error) {
    console.warn('Error fetching contact settings from Sanity:', error)
  }

  return { ...defaultContactSettings, responseTime: responseTimeFallback }
}

// Last-resort fallback only, used when Sanity is unreachable. Kept in Dutch:
// the real plans (including their English text) live in the CMS.
export const defaultPricingPlans = [
  {
    plan: 'Essential',
    summary: 'Perfect voor een sterke bedrijfsvideo of campagnevideo',
    price: '€1950',
    period: 'Eenmalig, ex. BTW',
    features: [
      'Strategische intake & conceptbespreking',
      'Halve filmdag op locatie',
      '1 professionele hoofdvideo',
      'Professionele montage & kleurcorrectie',
      'Rechtenvrije muziek inbegrepen',
      '2 revisierondes',
      'Oplevering in meerdere formaten',
      'Geschikt voor website, LinkedIn en presentaties',
      'Ideaal voor bedrijven die hun merk professioneel willen presenteren met een krachtige video.',
    ],
  },
  {
    plan: 'Growth',
    summary: 'Voor bedrijven die structureel content willen creeren uit een productiedag',
    price: '€3350',
    period: 'Eenmalig, ex. BTW',
    features: [
      'Strategische intake & contentplan',
      'Volledige filmdag op locatie',
      '1 hero-video (campagne of bedrijfsfilm)',
      "3 uitgewerkte video's voor verschillende doeleinden",
      'Meerdere social media snippets uit dezelfde shoot',
      'Professionele montage & kleurcorrectie',
      'Motion graphics & ondertiteling',
      'Rechtenvrije muziek inbegrepen',
      '3 revisierondes',
      'Oplevering in alle relevante formaten',
      'Content voor LinkedIn, Instagram, website en advertenties',
      'Ideaal voor bedrijven die meerdere kanalen tegelijk willen vullen met professionele content.',
    ],
    featured: true,
    badge: 'Meest gekozen',
  },
  {
    plan: 'Content partner',
    summary:
      'Voor bedrijven die structureel zichtbaar willen zijn en elke maand nieuwe content nodig hebben voor social media, marketing en recruitment.',
    price: 'Vanaf € 1.450 p.m.',
    period: 'Ex. BTW',
    features: [
      'Maandelijkse contentstrategie sessie',
      '1 of meerdere filmdagen per maand',
      'Doorlopende contentplanning',
      'Contentkalender inbegrepen',
      "Social video's voor meerdere platformen",
      'Campagne- en merkcontent',
      'Prioriteit in planning & productie',
      'Snelle doorlooptijden',
      'Vast aanspreekpunt',
      'Doorlopende optimalisatie op basis van resultaten',
      'Contentpartner in plaats van losse leverancier',
      'Ideaal voor bedrijven die continu zichtbaar willen zijn zonder zelf content te hoeven organiseren.',
    ],
  },
]

export async function getPricingPlans(locale: Locale) {
  try {
    const plans = await client.fetch(
      `*[_type == "pricingPlan"] | order(order asc) {
        _id,
        ${loc('plan')},
        ${loc('summary')},
        price,
        ${loc('period')},
        featured,
        ${loc('badge')},
        ${loc('features')}
      }`,
      { lang: locale }
    )

    if (plans && plans.length > 0) {
      return plans.map((p: any) => ({
        plan: p.plan,
        summary: p.summary,
        price: p.price,
        period: p.period,
        featured: Boolean(p.featured),
        badge: p.badge || undefined,
        features: p.features || [],
      }))
    }
  } catch (error) {
    console.warn('Error fetching pricing plans from Sanity:', error)
  }

  return defaultPricingPlans
}

function resolveImg(img: any): string {
  if (!img) return ''
  if (typeof img === 'string') return img
  return urlForImage(img)?.url() || ''
}

type ImageWithFocalPoint = { src: string; focalPoint?: { x: number; y: number } }

function resolveImgWithFocalPoint(img: any): ImageWithFocalPoint {
  return { src: resolveImg(img), focalPoint: getHotspot(img) }
}

function transformSanityCase(c: any) {
  const cardImg =
    resolveImg(c.cardImage) ||
    resolveImg(c.mainPhoto) ||
    (c.subPhotos?.[0] ? resolveImg(c.subPhotos[0]) : '')
  const cardFocalPoint =
    getHotspot(c.cardImage) || getHotspot(c.mainPhoto) || getHotspot(c.subPhotos?.[0])

  return {
    button: {
      slug: c.slug,
      title: c.title,
      src: cardImg,
      focalPoint: cardFocalPoint,
    },
    client: {
      name: c.clientName || c.title,
    },
    project: {
      type: c.category || '',
      year: c.year || new Date().getFullYear(),
      duration: c.duration,
      platforms: c.platforms || [],
    },
    brief: {
      title: c.briefTitle || '',
      description: c.briefDescription || '',
    },
    whatWeDid: {
      title: c.whatWeDidTitle || '',
      description: c.whatWeDidDescription || '',
    },
    photos: {
      main: resolveImgWithFocalPoint(c.mainPhoto),
      subs: (c.subPhotos || [])
        .map((img: any) => resolveImgWithFocalPoint(img))
        .filter((p: ImageWithFocalPoint) => p.src),
      bottom: (c.bottomPhotos || [])
        .map((img: any) => resolveImgWithFocalPoint(img))
        .filter((p: ImageWithFocalPoint) => p.src),
    },
    video: c.videoUrl ? { url: c.videoUrl } : undefined,
    process: c.process || [],
    effect: c.effect || [],
  }
}
