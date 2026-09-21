import { defineField, defineType } from 'sanity'

export const siteSettingsSchema = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  description: 'Site-wide branding and text that is not tied to a single page.',
  fields: [
    defineField({
      name: 'title',
      title: 'Settings Title',
      type: 'string',
      description: 'Internal label only — not shown on the website.',
      initialValue: 'Global Site Settings',
    }),
    defineField({
      name: 'footerTagline',
      title: 'Footer Brand Tagline',
      type: 'localeText',
      description: 'The short brand line under the logo in the footer.',
    }),
  ],
  preview: {
    select: { subtitle: 'footerTagline.nl' },
    prepare: ({ subtitle }) => ({ title: 'Site Settings', subtitle }),
  },
})
