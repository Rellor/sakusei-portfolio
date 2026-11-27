import { Box, Card, Heading, Stack, Text } from '@sanity/ui'

/**
 * Short "how does this work" guide, shown as the first item in the studio menu.
 * Written for someone who has never used a CMS.
 */

const TIPS: { title: string; body: string }[] = [
  {
    title: 'Find the text you want to change',
    body: 'Open "Pages" and pick the page. Every page is split into blocks in the same order as on the website — click a block to open it. The Preview tab shows the page next to the form.',
  },
  {
    title: 'Dutch and English',
    body: 'Every text has a Nederlands and an English box side by side. If you leave English empty, the Dutch text is shown on the English site.',
  },
  {
    title: 'Save and publish',
    body: 'Your changes are saved automatically as a draft, but visitors only see them after you press the green "Publish" button at the bottom. The website updates within a minute.',
  },
  {
    title: 'Made a mistake?',
    body: 'Click the clock icon at the top right of a document to see earlier versions and restore one. Unpublished changes can be thrown away with the arrow next to Publish → "Discard changes".',
  },
  {
    title: 'Red and bold words',
    body: 'Put a word between [square brackets] to make it red, or between **double asterisks** to make it bold.',
  },
  {
    title: 'Lists (steps, keywords, services …)',
    body: 'Click "Add item" to add one, drag the handle (⋮⋮) on the left to change the order, and use the ⋯ menu to remove one.',
  },
  {
    title: 'Hide a section',
    body: 'Most blocks on a page have a "Show this section on the website" switch at the top. Switch it off to hide the block; its text is kept for later.',
  },
  {
    title: 'Where a button goes',
    body: 'Under each button text you choose where it goes: a page on the site, the booking calendar, an email to you, or another website.',
  },
  {
    title: 'Cases and pricing plans',
    body: 'Add a new one with the pencil icon at the top of the list. Drag cases and plans up or down in the list to change their order on the website.',
  },
  {
    title: 'Photos',
    body: 'Drag a photo onto the photo box, or click Upload. Then click the crop icon to mark the part of the photo that must always stay visible.',
  },
]

export function HelpPane() {
  return (
    <Box padding={4} style={{ maxWidth: 720 }}>
      <Stack gap={5}>
        <Stack gap={3}>
          <Heading size={3}>Welcome 👋</Heading>
          <Text muted>A few tips for editing the Sakusei website.</Text>
        </Stack>
        {TIPS.map((tip) => (
          <Card key={tip.title} padding={4} radius={2} shadow={1}>
            <Stack gap={3}>
              <Heading size={1}>{tip.title}</Heading>
              <Text size={2} muted>
                {tip.body}
              </Text>
            </Stack>
          </Card>
        ))}
      </Stack>
    </Box>
  )
}
