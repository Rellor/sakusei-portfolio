import { defineField, defineType } from 'sanity'

/** Where a button goes, chosen from plain-language options. */
export const linkSchema = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({
      name: 'kind',
      title: 'Goes to',
      type: 'string',
      initialValue: 'page',
      options: {
        list: [
          { title: 'A page on this website', value: 'page' },
          { title: 'The booking calendar', value: 'booking' },
          { title: 'Send us an email', value: 'email' },
          { title: 'Another website', value: 'url' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({
      name: 'page',
      title: 'Page',
      description: 'Pick a page or a case. Start typing to search.',
      type: 'reference',
      to: [{ type: 'homepage' }, { type: 'page' }, { type: 'case' }],
      options: { disableNew: true },
      hidden: ({ parent }) => parent?.kind !== 'page',
      validation: (Rule) =>
        Rule.custom((value, { parent }) =>
          (parent as { kind?: string })?.kind === 'page' && !value ? 'Choose a page.' : true
        ),
    }),
    defineField({
      name: 'url',
      title: 'Web address',
      type: 'url',
      description: 'The full address, starting with https://',
      hidden: ({ parent }) => parent?.kind !== 'url',
      validation: (Rule) =>
        Rule.uri({ scheme: ['http', 'https'] }).custom((value, { parent }) =>
          (parent as { kind?: string })?.kind === 'url' && !value ? 'Fill in a web address.' : true
        ),
    }),
  ],
  description:
    'The booking calendar and email address are set once under Settings → Contact details & links.',
})
