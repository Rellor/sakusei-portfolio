import { client } from './client'
import { urlForImage } from './image'
import { detailedCases } from '../../data/cases'

export async function getSanityCases() {
  try {
    const cases = await client.fetch(`
      *[_type == "case"] | order(order asc) {
        _id,
        title,
        "slug": slug.current,
        category,
        clientName,
        year,
        duration,
        platforms,
        cardImage,
        briefTitle,
        briefDescription,
        whatWeDidTitle,
        whatWeDidDescription,
        mainPhoto,
        subPhotos,
        bottomPhotos,
        videoUrl,
        process,
        effect
      }
    `)

    if (!cases || cases.length === 0) {
      return null
    }

    return cases.map((c: any) => transformSanityCase(c))
  } catch (error) {
    console.warn('Error fetching from Sanity, falling back to static cases:', error)
    return null
  }
}

export async function getSanityCaseBySlug(slug: string) {
  try {
    const c = await client.fetch(
      `*[_type == "case" && slug.current == $slug][0] {
        _id,
        title,
        "slug": slug.current,
        category,
        clientName,
        year,
        duration,
        platforms,
        cardImage,
        briefTitle,
        briefDescription,
        whatWeDidTitle,
        whatWeDidDescription,
        mainPhoto,
        subPhotos,
        bottomPhotos,
        videoUrl,
        process,
        effect
      }`,
      { slug }
    )

    if (!c) return null
    return transformSanityCase(c)
  } catch (error) {
    console.warn(`Error fetching case '${slug}' from Sanity:`, error)
    return null
  }
}

export async function getAllCases() {
  const sanityCases = await getSanityCases()
  if (sanityCases && sanityCases.length > 0) {
    return sanityCases
  }
  return Object.values(detailedCases)
}

export async function getCaseBySlug(slug: string) {
  const sanityCase = await getSanityCaseBySlug(slug)
  if (sanityCase) {
    return sanityCase
  }
  return Object.values(detailedCases).find((c) => c.button.slug === slug) ?? null
}

function resolveImg(img: any): string {
  if (!img) return ''
  if (typeof img === 'string') return img
  return urlForImage(img)?.url() || ''
}

function transformSanityCase(c: any) {
  const cardImg = resolveImg(c.cardImage) || resolveImg(c.mainPhoto) || (c.subPhotos?.[0] ? resolveImg(c.subPhotos[0]) : '')

  return {
    button: {
      slug: c.slug,
      title: c.title,
      src: cardImg,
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
      title: c.briefTitle || 'Opdracht',
      description: c.briefDescription || '',
    },
    whatWeDid: {
      title: c.whatWeDidTitle || 'Aanpak',
      description: c.whatWeDidDescription || '',
    },
    photos: {
      main: resolveImg(c.mainPhoto),
      subs: (c.subPhotos || []).map((img: any) => resolveImg(img)).filter(Boolean),
      bottom: (c.bottomPhotos || []).map((img: any) => resolveImg(img)).filter(Boolean),
    },
    video: c.videoUrl ? { url: c.videoUrl } : undefined,
    process: c.process || [],
    effect: c.effect || [],
  }
}
