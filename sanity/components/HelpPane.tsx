import { Box, Card, Heading, Stack, Text } from '@sanity/ui'

/**
 * Short "how does this work" guide, shown as the first item in the studio menu.
 * Written for someone who has never used a CMS.
 */

const TIPS: { title: string; body: string }[] = [
  {
    title: 'Change a page',
    body: 'Open "Homepage" or "Pages" and pick a page. A page is a stack of blocks, in the same order as on the website — click a block to edit it. The Preview tab shows the page next to the form.',
  },
  {
    title: 'Add, move or remove a block',
    body: 'Click "Add item" under the blocks and pick a type (hero, text, cards, red banner …). Drag the handle (⋮⋮) to move a block. Use the ⋯ menu to duplicate or remove one, or switch on "Hide this section" to hide it without deleting it.',
  },
  {
    title: 'Make a new page',
    body: 'Go to "Pages" and click the pencil icon at the top. Give it a name, click "Generate" for its web address, add blocks and press Publish. To show it in the menu, add it under "Menu & footer" → Menu links.',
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
    title: 'Where a button goes',
    body: 'Under each button you choose where it goes: a page or case on the site, the booking calendar, an email to you, or another website. Leave the button text empty to hide the button.',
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
