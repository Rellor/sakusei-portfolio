import { defineField, defineType } from 'sanity'

export const siteSettingsSchema = defineType({
  name: 'siteSettings',
  title: 'Site & Contact Settings',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Settings Title',
      type: 'string',
      initialValue: 'Global Site Settings',
    }),
    defineField({
      name: 'email',
      title: 'Email Address',
      type: 'string',
      initialValue: 'julian@sakusei-studio.com',
    }),
    defineField({
      name: 'location',
      title: 'Location Text',
      type: 'string',
      initialValue: 'Purmerend, Noord-Holland',
    }),
    defineField({
      name: 'locationUrl',
      title: 'Location Maps URL',
      type: 'url',
      initialValue: 'https://www.google.com/maps/place/Purmerend,+Noord-Holland',
    }),
    defineField({
      name: 'responseTime',
      title: 'Response Time',
      type: 'string',
      initialValue: 'Binnen 24 uur',
    }),
    defineField({
      name: 'instagramUrl',
      title: 'Instagram URL',
      type: 'url',
      initialValue: 'https://www.instagram.com/sakusei_studio',
    }),
    defineField({
      name: 'linkedinUrl',
      title: 'LinkedIn URL',
      type: 'url',
      initialValue: 'https://www.linkedin.com/company/128554168/',
    }),
    defineField({
      name: 'bookingUrl',
      title: 'Booking / Calendar URL (Koalendar)',
      type: 'url',
      initialValue: 'https://koalendar.com/e/sakusei',
    }),
    defineField({
      name: 'footerTagline',
      title: 'Footer Brand Tagline',
      type: 'text',
      initialValue: 'Wanneer passie strategie ontmoet, vallen mensen op. Wij zorgen voor beide — van concept tot scherm.',
    }),
    defineField({
      name: 'selectedCases',
      title: 'Homepage Selected Cases',
      description: 'Select and order the cases to feature on the homepage. If empty, all cases are shown.',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{ type: 'case' }],
        },
      ],
    }),
  ],
})
