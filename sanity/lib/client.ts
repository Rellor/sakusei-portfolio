import { createClient } from 'next-sanity'
import { apiVersion, dataset, projectId, useCdn } from '../env'

export const client = createClient({
  apiVersion,
  dataset,
  projectId,
  useCdn,
  // Singleton queries use [0]; without this an unpublished draft could win over
  // the published document. The public site should only ever read published content.
  perspective: 'published',
})
