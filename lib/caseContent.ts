/**
 * Helpers for the free text and video link an editor enters on a case.
 */

export type TextBlock = { type: 'paragraph'; text: string } | { type: 'list'; items: string[] }

const BULLET = /^\s*(?:--|[-•*])\s+/

/**
 * Splits case text into paragraphs and bullet lists, the way an editor would
 * expect from a plain text box: an empty line starts a new paragraph, and lines
 * starting with "- " become bullet points.
 *
 * Older content used "##" between paragraphs and "--" for bullets, which is
 * still understood.
 */
export function parseCaseText(text: string): TextBlock[] {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\s*##\s*/g, '\n\n')
  const blocks: TextBlock[] = []

  for (const chunk of normalized.split(/\n\s*\n/)) {
    let paragraph: string[] = []
    const flushParagraph = () => {
      if (paragraph.length) blocks.push({ type: 'paragraph', text: paragraph.join(' ') })
      paragraph = []
    }

    for (const rawLine of chunk.split('\n')) {
      const line = rawLine.trim()
      if (!line) continue

      if (BULLET.test(line) || line.startsWith('--')) {
        flushParagraph()
        const item = line.replace(BULLET, '').replace(/^--/, '').trim()
        const last = blocks[blocks.length - 1]
        if (last?.type === 'list') last.items.push(item)
        else blocks.push({ type: 'list', items: [item] })
      } else {
        paragraph.push(line)
      }
    }
    flushParagraph()
  }

  return blocks
}

/** Case text as one plain line, for meta descriptions and card captions. */
export function plainCaseText(text: string, maxLength?: number): string {
  const plain = parseCaseText(text)
    .map((block) => (block.type === 'paragraph' ? block.text : block.items.join(', ')))
    .join(' ')
  if (!maxLength || plain.length <= maxLength) return plain
  return `${plain.slice(0, maxLength - 1).replace(/\s+\S*$/, '')}…`
}

export type CaseVideo = { kind: 'embed'; src: string } | { kind: 'file'; src: string }

/**
 * Turns whatever link the editor pasted into something the page can show:
 * YouTube and Vimeo page links become embed links, .mp4/.webm/.mov files play
 * in a video player. Anything else that is not http(s) is rejected.
 */
export function resolveVideo(url: string | undefined): CaseVideo | undefined {
  if (!url) return undefined

  let parsed: URL
  try {
    parsed = new URL(url.trim())
  } catch {
    return undefined
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return undefined

  const host = parsed.hostname.replace(/^www\.|^m\./, '')

  if (host === 'youtu.be') {
    const id = parsed.pathname.slice(1).split('/')[0]
    return id ? { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}` } : undefined
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const id =
      parsed.searchParams.get('v') ??
      parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1]
    return id ? { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${id}` } : undefined
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parsed.pathname.match(/(\d{6,})/)?.[1]
    return id ? { kind: 'embed', src: `https://player.vimeo.com/video/${id}` } : undefined
  }
  if (/\.(mp4|webm|mov)$/i.test(parsed.pathname)) {
    return { kind: 'file', src: parsed.toString() }
  }

  // Unknown provider: embed as-is (already restricted to http/https above).
  return { kind: 'embed', src: parsed.toString() }
}
