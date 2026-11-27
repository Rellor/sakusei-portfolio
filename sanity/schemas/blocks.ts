import { defineArrayMember, defineField, defineType, type FieldDefinition } from 'sanity'
import { BlockContentIcon } from '@sanity/icons/BlockContent'
import { CaseIcon } from '@sanity/icons/Case'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { EnvelopeIcon } from '@sanity/icons/Envelope'
import { ImageIcon } from '@sanity/icons/Image'
import { ArrowRightIcon } from '@sanity/icons/ArrowRight'
import { BulbOutlineIcon } from '@sanity/icons/BulbOutline'
import { ThLargeIcon } from '@sanity/icons/ThLarge'
import { TextIcon } from '@sanity/icons/Text'
import { TrendUpwardIcon } from '@sanity/icons/TrendUpward'
import { StarIcon } from '@sanity/icons/Star'
import { ActivityIcon } from '@sanity/icons/Activity'
import { iconOptions } from '../../lib/icons'

/**
 * The building blocks of a page. Every block has a "Hide this section" switch
 * and shows its heading in the list, so the page reads top to bottom in the
 * studio the same way it does on the site.
 */

const TEXT_HELP =
  'Press Enter twice to start a new paragraph. Put a word between [square brackets] to make it red, or between **double asterisks** to make it bold.'

const hiddenField = defineField({
  name: 'hidden',
  title: 'Hide this section',
  description: 'Hides the section on the website without deleting it.',
  type: 'boolean',
  initialValue: false,
})

const labelField = defineField({
  name: 'label',
  title: 'Small red label',
  description: 'Optional. The small capitals above the heading.',
  type: 'localeString',
})

const headingField = (title = 'Heading') =>
  defineField({ name: 'heading', title, type: 'localeString' })

const textField = (title = 'Text') =>
  defineField({ name: 'text', title, description: TEXT_HELP, type: 'localeText' })

const buttonField = (name: string, title: string, description?: string) =>
  defineField({ name, title, description, type: 'button' })

const backgroundField = (options: ('light' | 'dark')[] = ['light', 'dark'], initial = options[0]) =>
  defineField({
    name: 'background',
    title: 'Background',
    type: 'string',
    initialValue: initial,
    options: {
      list: options.map((value) => ({
        title: value === 'light' ? 'Light (cream)' : 'Dark (black)',
        value,
      })),
      layout: 'radio',
      direction: 'horizontal',
    },
  })

const imageWithAlt = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Description for screen readers and Google',
        description: 'Describe what is in the image in a few words.',
        type: 'localeString',
      }),
    ],
  })

type BlockConfig = {
  name: string
  title: string
  description: string
  icon: typeof TextIcon
  fields: FieldDefinition[]
  /** Field shown as the block's title in the list. */
  previewField?: string
}

const block = ({ name, title, description, icon, fields, previewField = 'heading' }: BlockConfig) =>
  defineType({
    name,
    title,
    description,
    type: 'object',
    icon,
    fields: [...fields, hiddenField],
    preview: {
      select: { heading: `${previewField}.nl`, hidden: 'hidden' },
      prepare: ({ heading, hidden }: { heading?: string; hidden?: boolean }) => ({
        title: (heading || title).replace(/[[\]*]/g, ''),
        subtitle: hidden ? `${title} · hidden` : title,
        media: icon,
      }),
    },
  })

// ---------------------------------------------------------------------------
// Shared building parts
// ---------------------------------------------------------------------------

export const buttonSchema = defineType({
  name: 'button',
  title: 'Button',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Button text',
      description: 'Leave empty to hide the button.',
      type: 'localeString',
    }),
    defineField({ name: 'link', title: 'Goes to', type: 'link' }),
  ],
  options: { collapsible: true, collapsed: false },
})

const wordItem = defineArrayMember({
  type: 'object',
  name: 'wordItem',
  title: 'Word',
  fields: [defineField({ name: 'text', title: 'Word', type: 'localeString' })],
  preview: { select: { title: 'text.nl' } },
})

// ---------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------

export const heroBlock = block({
  name: 'heroBlock',
  title: 'Top of page (hero)',
  description: 'The big black block at the top of a page with the main heading.',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'size',
      title: 'Size',
      type: 'string',
      initialValue: 'compact',
      options: {
        list: [
          { title: 'Full screen (like the homepage)', value: 'large' },
          { title: 'Compact (like the other pages)', value: 'compact' },
        ],
        layout: 'radio',
      },
    }),
    labelField,
    defineField({
      name: 'heading',
      title: 'Big heading',
      description: 'Put a word between [square brackets] to make it red.',
      type: 'localeText',
    }),
    textField('Text under the heading'),
    buttonField('primaryButton', 'Red button'),
    buttonField('secondaryButton', 'Text link next to the button'),
    imageWithAlt(
      'backgroundImage',
      'Faint background artwork',
      'Only shown on the full-screen size. A transparent PNG or SVG works best.'
    ),
  ],
})

export const wordSliderBlock = block({
  name: 'wordSliderBlock',
  title: 'Scrolling words',
  description: 'A red band with words sliding past.',
  icon: ArrowRightIcon,
  previewField: 'words.0.text',
  fields: [
    defineField({
      name: 'words',
      title: 'Words',
      description: 'Drag to change the order.',
      type: 'array',
      of: [wordItem],
      validation: (Rule) => Rule.min(1).error('Add at least one word.'),
    }),
  ],
})

export const introBlock = block({
  name: 'introBlock',
  title: 'Text with key figures',
  description: 'A heading and text, with big figures (like "4K") next to it.',
  icon: TrendUpwardIcon,
  fields: [
    backgroundField(),
    labelField,
    headingField(),
    textField(),
    defineField({
      name: 'figures',
      title: 'Key figures',
      description: 'Optional. Four fit best.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'figureItem',
          title: 'Figure',
          fields: [
            defineField({ name: 'value', title: 'Big figure (e.g. 4K)', type: 'localeString' }),
            defineField({ name: 'caption', title: 'Caption', type: 'localeString' }),
          ],
          preview: { select: { title: 'value.nl', subtitle: 'caption.nl' } },
        }),
      ],
    }),
    buttonField('button', 'Button'),
  ],
})

export const casesBlock = block({
  name: 'casesBlock',
  title: 'Cases',
  description: 'A grid of case photos that link to the case pages.',
  icon: CaseIcon,
  fields: [
    labelField,
    headingField('Heading (optional)'),
    buttonField('link', 'Link next to the heading', 'Optional, e.g. "All cases".'),
    defineField({
      name: 'cases',
      title: 'Which cases',
      description:
        'Pick cases and drag them into order. Leave empty to show all cases, in the order of the Cases list.',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'case' }] })],
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      initialValue: 'wide',
      options: {
        list: [
          { title: 'Two per row, landscape', value: 'wide' },
          { title: 'Three per row, portrait', value: 'tall' },
        ],
        layout: 'radio',
      },
    }),
  ],
})

export const cardsBlock = block({
  name: 'cardsBlock',
  title: 'Cards with icons',
  description: 'Cards with an icon, title and text — for steps, values or services.',
  icon: ThLargeIcon,
  fields: [
    backgroundField(),
    labelField,
    headingField(),
    defineField({
      name: 'items',
      title: 'Cards',
      description: 'Drag to change the order.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'cardItem',
          title: 'Card',
          fields: [
            defineField({
              name: 'icon',
              title: 'Icon',
              type: 'string',
              options: { list: iconOptions.map((o) => ({ ...o })), layout: 'dropdown' },
            }),
            defineField({ name: 'title', title: 'Title', type: 'localeString' }),
            defineField({ name: 'text', title: 'Text', type: 'localeText' }),
          ],
          preview: { select: { title: 'title.nl', subtitle: 'text.nl' } },
        }),
      ],
    }),
    defineField({
      name: 'numbered',
      title: 'Show numbers (01, 02 …)',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'columns',
      title: 'Cards per row',
      type: 'number',
      initialValue: 2,
      options: { list: [2, 3, 4], layout: 'radio', direction: 'horizontal' },
    }),
    buttonField('button', 'Button'),
  ],
})

export const featureCardsBlock = block({
  name: 'featureCardsBlock',
  title: 'Story with two big cards',
  description: 'Text on a black background with large cards below (like the Enso section).',
  icon: BulbOutlineIcon,
  fields: [
    labelField,
    headingField(),
    textField(),
    defineField({
      name: 'cards',
      title: 'Cards',
      description: 'Two fit side by side.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'featureCard',
          title: 'Card',
          fields: [
            defineField({
              name: 'color',
              title: 'Colour',
              type: 'string',
              initialValue: 'gray',
              options: {
                list: [
                  { title: 'Grey', value: 'gray' },
                  { title: 'Red', value: 'red' },
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
            }),
            imageWithAlt('image', 'Icon', 'A white icon on a transparent background works best.'),
            defineField({ name: 'title', title: 'Title', type: 'localeString' }),
            defineField({
              name: 'keywords',
              title: 'Keywords',
              description: 'Shown in one line, separated by dots.',
              type: 'array',
              of: [wordItem],
            }),
          ],
          preview: { select: { title: 'title.nl', media: 'image' } },
        }),
      ],
    }),
  ],
})

export const timelineBlock = block({
  name: 'timelineBlock',
  title: 'Steps timeline',
  description: 'Numbered steps on a vertical red line, on a black background.',
  icon: ActivityIcon,
  fields: [
    labelField,
    headingField(),
    defineField({
      name: 'stepLabel',
      title: 'Step number label',
      description: '{n} is replaced with the step number (01, 02 …) — leave it in.',
      type: 'localeString',
    }),
    defineField({
      name: 'steps',
      title: 'Steps',
      description: 'Numbered automatically in this order.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'timelineStep',
          title: 'Step',
          fields: [
            defineField({ name: 'title', title: 'Title', type: 'localeString' }),
            defineField({ name: 'text', title: 'Text', type: 'localeText' }),
          ],
          preview: { select: { title: 'title.nl', subtitle: 'text.nl' } },
        }),
      ],
    }),
  ],
})

export const pricingBlock = block({
  name: 'pricingBlock',
  title: 'Price cards',
  description: 'All pricing plans side by side. The plans are edited under "Pricing plans".',
  icon: CreditCardIcon,
  fields: [
    labelField,
    headingField(),
    textField('Text under the heading'),
    buttonField('button', 'Button on each card'),
  ],
})

export const contactBlock = block({
  name: 'contactBlock',
  title: 'Contact details',
  description:
    'Email, location, response time and social links. The details themselves are under Settings → Contact details & links.',
  icon: EnvelopeIcon,
  fields: [
    headingField(),
    textField(),
    defineField({ name: 'emailLabel', title: 'Label above email', type: 'localeString' }),
    defineField({ name: 'locationLabel', title: 'Label above location', type: 'localeString' }),
    defineField({ name: 'responseTimeLabel', title: 'Label above response time', type: 'localeString' }),
    defineField({ name: 'socialLabel', title: 'Label above social links', type: 'localeString' }),
    buttonField('button', 'Button'),
  ],
})

export const ctaBlock = block({
  name: 'ctaBlock',
  title: 'Red banner',
  description: 'A red block with a heading, short text and a white button.',
  icon: BlockContentIcon,
  fields: [
    headingField(),
    textField(),
    buttonField('button', 'Button'),
    defineField({
      name: 'align',
      title: 'Alignment',
      type: 'string',
      initialValue: 'center',
      options: {
        list: [
          { title: 'Centred', value: 'center' },
          { title: 'Left', value: 'left' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
  ],
})

export const textBlock = block({
  name: 'textBlock',
  title: 'Text',
  description: 'A heading with paragraphs and bullet points — e.g. for a privacy page.',
  icon: TextIcon,
  fields: [
    backgroundField(['dark', 'light'], 'dark'),
    labelField,
    headingField(),
    defineField({
      name: 'text',
      title: 'Text',
      description: `${TEXT_HELP} Start a line with "- " to make it a bullet point.`,
      type: 'localeText',
    }),
    buttonField('button', 'Button'),
  ],
})

export const imageBlock = block({
  name: 'imageBlock',
  title: 'Image',
  description: 'One large image with an optional caption.',
  icon: ImageIcon,
  previewField: 'caption',
  fields: [
    backgroundField(['dark', 'light'], 'dark'),
    imageWithAlt('image', 'Image'),
    defineField({ name: 'caption', title: 'Caption (optional)', type: 'localeString' }),
  ],
})

export const blockSchemas = [
  heroBlock,
  wordSliderBlock,
  introBlock,
  casesBlock,
  cardsBlock,
  featureCardsBlock,
  timelineBlock,
  pricingBlock,
  contactBlock,
  ctaBlock,
  textBlock,
  imageBlock,
]

export const blockTypes = blockSchemas.map((b) => b.name)
