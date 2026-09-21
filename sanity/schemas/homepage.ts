import { defineField, defineType } from 'sanity'

export const homepageSchema = defineType({
  name: 'homepage',
  title: 'Homepage',
  type: 'document',
  description:
    'Content for the homepage. Currently only the case selection is managed here; further homepage sections can be added to this document later.',
  groups: [{ name: 'cases', title: 'Selected Cases', default: true }],
  fields: [
    defineField({
      name: 'selectedCases',
      title: 'Selected Cases',
      description:
        'Pick and drag to order the cases shown on the homepage. If left empty, all cases are shown in their own display order.',
      type: 'array',
      group: 'cases',
      of: [
        {
          type: 'reference',
          to: [{ type: 'case' }],
        },
      ],
    }),
  ],
  preview: {
    select: { cases: 'selectedCases' },
    prepare: ({ cases }) => ({
      title: 'Homepage',
      subtitle: cases?.length
        ? `${cases.length} selected case${cases.length === 1 ? '' : 's'}`
        : 'Showing all cases',
    }),
  },
})
