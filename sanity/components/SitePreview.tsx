import { useState } from 'react'
import { Box, Card, Flex, Select, Text } from '@sanity/ui'

/**
 * Live preview of the public site, shown beside the editing form so an editor
 * can see where a piece of text actually appears without leaving the studio.
 *
 * The studio is served from the same Next.js app, so the site lives on the same
 * origin in both local development and production.
 */

const PAGES = [
  { title: 'Homepage', path: '/' },
  { title: 'Cases', path: '/cases' },
  { title: 'About', path: '/about' },
  { title: 'Process & pricing', path: '/process-and-pricing' },
  { title: 'Contact', path: '/contact' },
]

const LANGUAGES = [
  { title: 'Nederlands', prefix: '' },
  { title: 'English', prefix: '/en' },
]

export function SitePreview() {
  const [path, setPath] = useState(PAGES[0].path)
  const [prefix, setPrefix] = useState(LANGUAGES[0].prefix)

  const origin = typeof window === 'undefined' ? '' : window.location.origin
  const target = `${prefix}${path === '/' ? '' : path}` || '/'
  const src = `${origin}${target}`

  return (
    <Flex direction="column" style={{ height: '100%' }}>
      <Card padding={2} borderBottom tone="transparent">
        <Flex gap={2} align="center">
          <Box flex={1}>
            <Select
              value={path}
              onChange={(event) => setPath(event.currentTarget.value)}
              fontSize={1}
            >
              {PAGES.map((page) => (
                <option key={page.path} value={page.path}>
                  {page.title}
                </option>
              ))}
            </Select>
          </Box>
          <Box>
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
        </Flex>
      </Card>

      <Box flex={1} style={{ position: 'relative' }}>
        <iframe
          key={src}
          src={src}
          title="Site preview"
          style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
        />
      </Box>

      <Card padding={2} borderTop tone="transparent">
        <Text size={0} muted>
          Published changes appear here within a minute. {target}
        </Text>
      </Card>
    </Flex>
  )
}
