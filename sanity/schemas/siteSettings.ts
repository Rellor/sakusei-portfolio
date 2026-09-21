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
      type: 'text',
      description: 'The short brand line under the logo in the footer.',
      initialValue:
        'Wanneer passie strategie ontmoet, vallen mensen op. Wij zorgen voor beide — van concept tot scherm.',
    }),
  ],
  preview: {
    select: { subtitle: 'footerTagline' },
    prepare: ({ subtitle }) => ({ title: 'Site Settings', subtitle }),
  },
})
