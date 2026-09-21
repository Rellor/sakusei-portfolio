import type { ReactNode } from 'react'

// Matches the two markers editors can use inside any translated string.
const MARKER_PATTERN = /(\[[^\]]+\]|\*\*[^*]+\*\*)/g

/**
 * Renders the lightweight formatting editors can use in the CMS:
 *   [text]   -> brand red
 *   **text** -> bold
 * Everything else is rendered as plain text.
 */
export function renderCopy(value: string): ReactNode {
  if (!value.includes('[') && !value.includes('**')) return value

  return value
    .split(MARKER_PATTERN)
    .filter((part) => part !== '')
    .map((part, index) => {
      if (part.startsWith('[') && part.endsWith(']')) {
        return (
          <span key={index} className="text-red">
            {part.slice(1, -1)}
          </span>
        )
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return <b key={index}>{part.slice(2, -2)}</b>
      }
      return part
    })
}

/** Strips the markers, for places that need plain text such as page metadata. */
export function plainCopy(value: string): string {
  return value.replace(/\[([^\]]+)\]/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1')
}
