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
      category: caseData.project?.type || '',
      clientName: caseData.client?.name || '',
      year: caseData.project?.year ? Number(caseData.project.year) : undefined,
      duration: caseData.project?.duration || undefined,
      platforms: caseData.project?.platforms || [],
      cardImage,
      briefTitle: caseData.brief?.title || 'Opdracht',
      briefDescription: caseData.brief?.description || '',
      whatWeDidTitle: caseData.whatWeDid?.title || 'Aanpak',
      whatWeDidDescription: caseData.whatWeDid?.description || '',
      mainPhoto,
      subPhotos,
      bottomPhotos,
      videoUrl: caseData.video?.url || undefined,
      process: caseData.process || [],
      effect: caseData.effect || [],
      order: order++,
    }

    const res = await client.createOrReplace(doc)
    console.log(`Created document ${res._id}`)
  }

  console.log('\nSeed completed successfully!')
}

seed().catch(console.error)
