import fs from 'fs'
import path from 'path'
import { createClient } from '@sanity/client'

// Import detailed cases directly
import { bailaDembowCase } from '../data/cases/baila-dembow-detailed.ts'
import { carlaFrigoCase } from '../data/cases/carla-frigo-detailed.ts'
import { lindenItCase } from '../data/cases/linden-it-detailed.ts'
import { paperstraightCase } from '../data/cases/paperstraight-detailed.ts'
import { santaniCase } from '../data/cases/santani-detailed.ts'
import { thimoDerksCase } from '../data/cases/thimo-derks-detailed.ts'

const cases = [
  bailaDembowCase,
  carlaFrigoCase,
  lindenItCase,
  paperstraightCase,
  santaniCase,
  thimoDerksCase,
]

// We will read environment variables or token
const token = process.env.SANITY_API_WRITE_TOKEN
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'uqk11vy9'
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

if (!token) {
  console.error('Error: SANITY_API_WRITE_TOKEN is required to run the seed script.')
  process.exit(1)
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: '2024-03-01',
  useCdn: false,
})

// Seed data is Dutch; wrap it in the localized field shape. English is left
// empty so queries fall back to Dutch until a translation is entered.
const nl = (value) =>
  value === undefined || value === null || value === '' ? undefined : { nl: value }

async function uploadImage(relPath) {
  if (!relPath) return null
  const cleanPath = relPath.startsWith('/') ? relPath.slice(1) : relPath
  const fullPath = path.join(process.cwd(), 'public', cleanPath)

  if (!fs.existsSync(fullPath)) {
    console.warn(`File not found: ${fullPath}`)
    return null
  }

  try {
    console.log(`Uploading asset: ${cleanPath}...`)
    const asset = await client.assets.upload('image', fs.createReadStream(fullPath), {
      filename: path.basename(fullPath),
    })
    return {
      _type: 'image',
      asset: {
        _type: 'reference',
        _ref: asset._id,
      },
    }
  } catch (err) {
    console.error(`Failed to upload ${cleanPath}:`, err)
    return null
  }
}

async function seed() {
  console.log('Starting Sanity seed...')

  let order = 1
  for (const caseData of cases) {
    const slug = caseData.button.slug
    console.log(`\nProcessing case: ${caseData.button.title} (${slug})...`)

    // Upload images
    const cardImage = await uploadImage(caseData.button.src)
    const mainPhoto = await uploadImage(caseData.photos?.main)

    const subPhotos = []
    if (caseData.photos?.subs) {
      for (const sub of caseData.photos.subs) {
        const uploaded = await uploadImage(sub)
        if (uploaded) subPhotos.push(uploaded)
      }
    }

    const bottomPhotos = []
    if (caseData.photos?.bottom) {
      for (const b of caseData.photos.bottom) {
        const uploaded = await uploadImage(b)
        if (uploaded) bottomPhotos.push(uploaded)
      }
    }

    const doc = {
      _id: `case-${slug}`,
      _type: 'case',
      title: caseData.button.title,
      slug: {
        _type: 'slug',
        current: slug,
      },
      category: nl(caseData.project?.type),
      clientName: caseData.client?.name || '',
      year: caseData.project?.year ? Number(caseData.project.year) : undefined,
      duration: nl(caseData.project?.duration),
      platforms: caseData.project?.platforms || [],
      cardImage,
      briefTitle: nl(caseData.brief?.title || 'Opdracht'),
      briefDescription: nl(caseData.brief?.description),
      whatWeDidTitle: nl(caseData.whatWeDid?.title || 'Aanpak'),
      whatWeDidDescription: nl(caseData.whatWeDid?.description),
      mainPhoto,
      subPhotos,
      bottomPhotos,
      videoUrl: caseData.video?.url || undefined,
      process: (caseData.process || []).map((step) => ({
        ...step,
        title: nl(step.title),
        description: nl(step.description),
      })),
      effect: (caseData.effect || []).map((item) => ({
        ...item,
        title: nl(item.title),
        data: nl(item.data),
      })),
      order: order++,
    }

    const res = await client.createOrReplace(doc)
    console.log(`Created document ${res._id}`)
  }

  // Seed Pricing Plans
  console.log('\nProcessing Pricing Plans...')
  const pricingPlans = [
    {
      _id: 'plan-essential',
      _type: 'pricingPlan',
      plan: 'Essential',
      summary: 'Perfect voor een sterke bedrijfsvideo of campagnevideo',
      price: '€1950',
      period: 'Eenmalig, ex. BTW',
      featured: false,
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
      order: 1,
    },
    {
      _id: 'plan-growth',
      _type: 'pricingPlan',
      plan: 'Growth',
      summary: 'Voor bedrijven die structureel content willen creeren uit een productiedag',
      price: '€3350',
      period: 'Eenmalig, ex. BTW',
      featured: true,
      badge: 'Meest gekozen',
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
      order: 2,
    },
    {
      _id: 'plan-content-partner',
      _type: 'pricingPlan',
      plan: 'Content partner',
      summary:
        'Voor bedrijven die structureel zichtbaar willen zijn en elke maand nieuwe content nodig hebben voor social media, marketing en recruitment.',
      price: 'Vanaf € 1.450 p.m.',
      period: 'Ex. BTW',
      featured: false,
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
      order: 3,
    },
  ]

  for (const planDoc of pricingPlans) {
    const localizedPlan = {
      ...planDoc,
      plan: nl(planDoc.plan),
      summary: nl(planDoc.summary),
      period: nl(planDoc.period),
      badge: nl(planDoc.badge),
      features: nl(planDoc.features),
    }
    const res = await client.createOrReplace(localizedPlan)
    console.log(`Created pricing plan ${res._id}`)
  }

  // Seed Site Settings (site-wide branding only)
  console.log('\nProcessing Site Settings...')
  const siteSettingsDoc = {
    _id: 'siteSettings',
    _type: 'siteSettings',
    title: 'Global Site Settings',
    footerTagline: nl(
      'Wanneer passie strategie ontmoet, vallen mensen op. Wij zorgen voor beide — van concept tot scherm.'
    ),
  }
  const settingsRes = await client.createOrReplace(siteSettingsDoc)
  console.log(`Created site settings ${settingsRes._id}`)

  // Seed Contact Settings
  console.log('\nProcessing Contact Settings...')
  const contactSettingsDoc = {
    _id: 'contactSettings',
    _type: 'contactSettings',
    email: 'julian@sakusei-studio.com',
    location: 'Purmerend, Noord-Holland',
    locationUrl: 'https://www.google.com/maps/place/Purmerend,+Noord-Holland',
    responseTime: nl('Binnen 24 uur'),
    instagramUrl: 'https://www.instagram.com/sakusei_studio?igsh=MWV6ejV4cDF1bGZnbA==',
    linkedinUrl: 'https://www.linkedin.com/company/128554168/admin/inbox/',
    bookingUrl: 'https://koalendar.com/e/sakusei',
  }
  const contactRes = await client.createOrReplace(contactSettingsDoc)
  console.log(`Created contact settings ${contactRes._id}`)

  // Seed Homepage (case selection)
  console.log('\nProcessing Homepage...')
  const homepageDoc = {
    _id: 'homepage',
    _type: 'homepage',
    selectedCases: cases.map((c) => ({
      _type: 'reference',
      _ref: `case-${c.button.slug}`,
      _key: `ref-${c.button.slug}`,
    })),
  }
  const homepageRes = await client.createOrReplace(homepageDoc)
  console.log(`Created homepage ${homepageRes._id}`)

  console.log('\nSeed completed successfully!')
}

seed().catch(console.error)
