import { createImageUrlBuilder } from '@sanity/image-url'
import { dataset, projectId } from '../env'

const imageBuilder = createImageUrlBuilder({
  projectId: projectId || '',
  dataset: dataset || '',
})

export const urlForImage = (source: any) => {
  return imageBuilder?.image(source)
}

// Reads the editor-picked focal point (hotspot) so crops can stay centered on it
export const getHotspot = (source: any): { x: number; y: number } | undefined => {
  const hotspot = source?.hotspot
  if (!hotspot || typeof hotspot.x !== 'number' || typeof hotspot.y !== 'number') return undefined
  return { x: hotspot.x, y: hotspot.y }
}
