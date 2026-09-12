import { defineField, defineType } from 'sanity'

export const caseSchema = defineType({
  name: 'case',
  title: 'Cases',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category / Project Type',
      type: 'string',
      description: 'e.g. Instagram reels, Ads, Brand Film',
    }),
    defineField({
      name: 'clientName',
      title: 'Client Name',
      type: 'string',
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
    }),
    defineField({
      name: 'duration',
      title: 'Duration',
      type: 'string',
    }),
    defineField({
      name: 'platforms',
      title: 'Platforms',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'cardImage',
      title: 'Card Image (Overview Grid)',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'briefTitle',
      title: 'Brief Section Title',
      type: 'string',
      initialValue: 'Opdracht',
    }),
    defineField({
      name: 'briefDescription',
      title: 'Brief Description',
      type: 'text',
      description: 'Use ## to separate paragraphs or -- for bullet points.',
    }),
    defineField({
      name: 'whatWeDidTitle',
      title: 'What We Did Section Title',
      type: 'string',
      initialValue: 'Aanpak',
    }),
    defineField({
      name: 'whatWeDidDescription',
      title: 'What We Did Description',
      type: 'text',
      description: 'Use ## to separate paragraphs or -- for bullet points.',
    }),
    defineField({
      name: 'mainPhoto',
      title: 'Main Photo',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'subPhotos',
      title: 'Sub Photos (Below Brief)',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
    defineField({
      name: 'bottomPhotos',
      title: 'Bottom Photos',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
    defineField({
      name: 'videoUrl',
      title: 'Video URL (Embed URL or MP4 link)',
      type: 'url',
    }),
    defineField({
      name: 'process',
      title: 'Process Steps',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Step Title', type: 'string' },
            { name: 'description', title: 'Step Description', type: 'text' },
          ],
        },
      ],
    }),
    defineField({
      name: 'effect',
      title: 'Effect / Results',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Title', type: 'string' },
            { name: 'data', title: 'Value / Data', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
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
})
