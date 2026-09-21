import { defineField, defineType } from 'sanity'

export const caseSchema = defineType({
  name: 'case',
  title: 'Cases',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'media', title: 'Media' },
    { name: 'details', title: 'Project details' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'content',
      description: 'Project or brand name. Not translated.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      description: 'Shared by both languages, e.g. /cases/linden-it and /en/cases/linden-it.',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category / Project Type',
      type: 'localeString',
      group: 'content',
      description: 'e.g. Instagram reels, Ads, Brand Film',
    }),
    defineField({
      name: 'clientName',
      title: 'Client Name',
      type: 'string',
      group: 'content',
      description: 'Not translated.',
    }),
    defineField({
      name: 'briefTitle',
      title: 'Brief Section Title',
      type: 'localeString',
      group: 'content',
    }),
    defineField({
      name: 'briefDescription',
      title: 'Brief Description',
      type: 'localeText',
      group: 'content',
      description: 'Use ## to separate paragraphs or -- for bullet points.',
    }),
    defineField({
      name: 'whatWeDidTitle',
      title: 'What We Did Section Title',
      type: 'localeString',
      group: 'content',
    }),
    defineField({
      name: 'whatWeDidDescription',
      title: 'What We Did Description',
      type: 'localeText',
      group: 'content',
      description: 'Use ## to separate paragraphs or -- for bullet points.',
    }),

    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      group: 'details',
    }),
    defineField({
      name: 'duration',
      title: 'Duration',
      type: 'localeString',
      group: 'details',
    }),
    defineField({
      name: 'platforms',
      title: 'Platforms',
      type: 'array',
      group: 'details',
      description: 'Platform names are shown as-is in both languages.',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'process',
      title: 'Process Steps',
      type: 'array',
      group: 'details',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Step Title', type: 'localeString' },
            { name: 'description', title: 'Step Description', type: 'localeText' },
          ],
          preview: { select: { title: 'title.nl' } },
        },
      ],
    }),
    defineField({
      name: 'effect',
      title: 'Effect / Results',
      type: 'array',
      group: 'details',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Title', type: 'localeString' },
            { name: 'data', title: 'Value / Data', type: 'localeString' },
          ],
          preview: { select: { title: 'title.nl', subtitle: 'data.nl' } },
        },
      ],
    }),

    defineField({
      name: 'cardImage',
      title: 'Card Image (Overview Grid)',
      type: 'image',
      group: 'media',
      options: { hotspot: true },
    }),
    defineField({
      name: 'mainPhoto',
      title: 'Main Photo',
      type: 'image',
      group: 'media',
      options: { hotspot: true },
    }),
    defineField({
      name: 'subPhotos',
      title: 'Sub Photos (Below Brief)',
      type: 'array',
      group: 'media',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
    defineField({
      name: 'bottomPhotos',
      title: 'Bottom Photos',
      type: 'array',
      group: 'media',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
    defineField({
      name: 'videoUrl',
      title: 'Video URL (Embed URL or MP4 link)',
      type: 'url',
      group: 'media',
    }),

    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      group: 'details',
      description: 'Lower numbers display first (e.g., 1, 2, 3...)',
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'category.nl', media: 'cardImage' },
  },
})
