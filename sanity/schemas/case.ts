import { defineField, defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'

const TEXT_HELP =
  'Press Enter twice to start a new paragraph. Start a line with "- " to make it a bullet point.'

export const caseSchema = defineType({
  name: 'case',
  title: 'Case',
  type: 'document',
  groups: [
    { name: 'content', title: 'Story', default: true },
    { name: 'media', title: 'Photos & video' },
    { name: 'details', title: 'Facts & results' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Project name',
      type: 'string',
      group: 'content',
      description: 'Shown on the case card and at the top of the case page. Same in both languages.',
      validation: (Rule) => Rule.required().error('Give the case a name.'),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'content',
      description:
        'The last part of the link, e.g. "linden-it" gives sakusei-studio.com/cases/linden-it. Click "Generate" to create it from the name. Changing it later breaks links that were already shared.',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required().error('Click "Generate" to create a web address.'),
    }),
    defineField({
      name: 'clientName',
      title: 'Client name',
      type: 'string',
      group: 'content',
      description: 'The big heading on the case page. Leave empty to use the project name.',
    }),
    defineField({
      name: 'category',
      title: 'Type of project',
      type: 'localeString',
      group: 'content',
      description: 'Small red label on the case card, e.g. Instagram reels, Ads, Brand film.',
    }),
    defineField({
      name: 'briefDescription',
      title: 'The brief — what the client wanted',
      type: 'localeText',
      group: 'content',
      description: `Also shown at the top of the case page and in Google. ${TEXT_HELP}`,
    }),
    defineField({
      name: 'whatWeDidDescription',
      title: 'What we did',
      type: 'localeText',
      group: 'content',
      description: TEXT_HELP,
    }),
    // Kept for existing content; the section headings come from
    // "Case page (shared text)" and these are not shown on the site.
    defineField({ name: 'briefTitle', type: 'localeString', hidden: true }),
    defineField({ name: 'whatWeDidTitle', type: 'localeString', hidden: true }),

    defineField({
      name: 'cardImage',
      title: 'Card photo',
      type: 'image',
      group: 'media',
      description:
        'The photo on the case card in the overview. Leave empty to use the first photo. Click the crop icon to choose which part must always stay visible.',
      options: { hotspot: true },
    }),
    defineField({
      name: 'gallery',
      title: 'Photos',
      type: 'array',
      group: 'media',
      description:
        'Shown three per row on the case page. Drag photos in, drag to change the order. Click a photo, then the crop icon, to mark the part that must always stay visible.',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Description for screen readers and Google',
              type: 'localeString',
            }),
          ],
        },
      ],
      options: { layout: 'grid' },
    }),
    // Old fixed photo slots. Still read by the site until
    // scripts/sync-page-content.mjs moves them into "Photos".
    defineField({ name: 'mainPhoto', type: 'image', hidden: true }),
    defineField({ name: 'subPhotos', type: 'array', of: [{ type: 'image' }], hidden: true }),
    defineField({ name: 'bottomPhotos', type: 'array', of: [{ type: 'image' }], hidden: true }),
    defineField({
      name: 'videoUrl',
      title: 'Video link',
      type: 'url',
      group: 'media',
      description:
        'Paste the normal link of a YouTube or Vimeo video (e.g. https://www.youtube.com/watch?v=…), or a direct link to an .mp4 file.',
    }),

    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      group: 'details',
      validation: (Rule) => Rule.integer().min(2000).max(2100),
    }),
    defineField({
      name: 'duration',
      title: 'Duration',
      type: 'localeString',
      group: 'details',
      description: 'e.g. 3 weeks',
    }),
    defineField({
      name: 'platforms',
      title: 'Platforms',
      type: 'array',
      group: 'details',
      description: 'e.g. Instagram, LinkedIn. Type one and press Enter. Same in both languages.',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'process',
      title: 'Process steps',
      type: 'array',
      group: 'details',
      description: 'Numbered automatically. Drag to change the order.',
      of: [
        {
          type: 'object',
          title: 'Step',
          fields: [
            { name: 'title', title: 'Title', type: 'localeString' },
            { name: 'description', title: 'Text', type: 'localeText' },
          ],
          preview: { select: { title: 'title.nl', subtitle: 'description.nl' } },
        },
      ],
    }),
    defineField({
      name: 'effect',
      title: 'Results',
      type: 'array',
      group: 'details',
      description: 'e.g. "+250%" with "Reach on Instagram". Three fit on one row.',
      of: [
        {
          type: 'object',
          title: 'Result',
          fields: [
            { name: 'data', title: 'Big figure', type: 'localeString' },
            { name: 'title', title: 'What it means', type: 'localeString' },
          ],
          preview: { select: { title: 'data.nl', subtitle: 'title.nl' } },
        },
      ],
    }),

    orderRankField({ type: 'case' }),
    // Legacy number ordering, replaced by drag-and-drop (orderRank).
    defineField({ name: 'order', type: 'number', hidden: true }),
  ],
  orderings: [orderRankOrdering],
  preview: {
    select: { title: 'title', subtitle: 'category.nl', media: 'cardImage', fallbackMedia: 'gallery.0' },
    prepare: ({ title, subtitle, media, fallbackMedia }) => ({
      title,
      subtitle,
      media: media ?? fallbackMedia,
    }),
  },
})
