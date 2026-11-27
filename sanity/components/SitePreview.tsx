import { useEffect, useRef, useState } from 'react'
import { useClient } from 'sanity'
import { Box, Button, Card, Flex, Select, Text } from '@sanity/ui'

/**
 * Live preview of the public site, shown beside the editing form so an editor
 * can see where a piece of text actually appears without leaving the studio.
 *
 * The studio is served from the same Next.js app, so the site lives on the same
 * origin in both local development and production. The preview shows the
 * *published* site: it reloads by itself after the editor presses Publish.
 */

type PreviewOptions = {
  /** Fixed page path, or "firstCase" to show any case page. */
  path?: string
}

type PreviewProps = {
  document: {
    displayed?: { _type?: string; slug?: { current?: string } }
    published?: { _rev?: string } | null
  }
  options?: PreviewOptions
}

const LANGUAGES = [
  { title: 'Nederlands', prefix: '' },
  { title: 'English', prefix: '/en' },
]

// Published content reaches the site within a few seconds when the webhook is
// set up, and within about a minute otherwise. Reload for both cases.
const RELOAD_AFTER_PUBLISH_MS = [4_000, 65_000]

function useFirstCaseSlug(enabled: boolean) {
  const client = useClient({ apiVersion: '2024-03-01' })
  const [slug, setSlug] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    client
      .fetch<string | null>(
        `*[_type == "case" && defined(slug.current) && !(_id in path("drafts.**"))] | order(orderRank asc)[0].slug.current`
      )
      .then(setSlug)
      .catch(() => setSlug(null))
  }, [client, enabled])

  return slug
}

export function SitePreview({ document, options }: PreviewProps) {
  const [prefix, setPrefix] = useState(LANGUAGES[0].prefix)
  const [reloadCount, setReloadCount] = useState(0)
  const [justPublished, setJustPublished] = useState(false)

  const type = document.displayed?._type
  const ownSlug = document.displayed?.slug?.current
  const firstCaseSlug = useFirstCaseSlug(options?.path === 'firstCase')

  const path =
    type === 'case' || type === 'page'
      ? ownSlug
        ? `${type === 'case' ? '/cases' : ''}/${ownSlug}`
        : null
      : options?.path === 'firstCase'
      ? firstCaseSlug
        ? `/cases/${firstCaseSlug}`
        : '/cases'
      : options?.path ?? '/'

  // Reload when a new version is published.
  const publishedRev = document.published?._rev
  const firstRev = useRef(publishedRev)
  useEffect(() => {
    if (!publishedRev || publishedRev === firstRev.current) return
    firstRev.current = publishedRev
    setJustPublished(true)
    const timers = RELOAD_AFTER_PUBLISH_MS.map((ms, i) =>
      setTimeout(() => {
        setReloadCount((n) => n + 1)
        if (i === RELOAD_AFTER_PUBLISH_MS.length - 1) setJustPublished(false)
      }, ms)
    )
    return () => timers.forEach(clearTimeout)
  }, [publishedRev])

  const origin = typeof window === 'undefined' ? '' : window.location.origin
  const target = path ? `${prefix}${path === '/' ? '' : path}` || '/' : null
  const src = target ? `${origin}${target}` : null

  return (
    <Flex direction="column" style={{ height: '100%' }}>
      <Card padding={2} borderBottom tone="transparent">
        <Flex gap={2} align="center">
          <Box flex={1}>
            <Select
              value={prefix}
              onChange={(event) => setPrefix(event.currentTarget.value)}
              fontSize={1}
            >
              {LANGUAGES.map((language) => (
                <option key={language.title} value={language.prefix}>
                  {language.title}
                </option>
              ))}
            </Select>
          </Box>
          <Button
            text="Reload"
            mode="ghost"
            fontSize={1}
            onClick={() => setReloadCount((n) => n + 1)}
          />
          {src && (
            <Button
              text="Open in new tab"
              mode="ghost"
              fontSize={1}
              as="a"
              href={src}
              target="_blank"
              rel="noopener noreferrer"
            />
          )}
        </Flex>
      </Card>

      <Box flex={1} style={{ position: 'relative' }}>
        {src ? (
          <iframe
            key={`${src}#${reloadCount}`}
            src={src}
            title="Site preview"
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          />
        ) : (
          <Box padding={4}>
            <Text muted>
              This has no web address yet. Fill in “Web address” (click Generate) and publish
              to see a preview.
            </Text>
          </Box>
        )}
      </Box>

      <Card padding={2} borderTop tone={justPublished ? 'positive' : 'transparent'}>
        <Text size={1} muted={!justPublished}>
          {justPublished
            ? 'Published! The preview refreshes by itself — this can take up to a minute.'
            : 'This shows the live website. Changes appear here after you press Publish.'}
        </Text>
      </Card>
    </Flex>
  )
}
