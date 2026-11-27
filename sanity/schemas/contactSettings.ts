import { defineField, defineType } from 'sanity'

export const contactSettingsSchema = defineType({
  name: 'contactSettings',
  title: 'Contact details & links',
  type: 'document',
  description: 'Contact details and social links used on the contact page and in the footer.',
  groups: [
    { name: 'details', title: 'Contact Details', default: true },
    { name: 'social', title: 'Social & Booking' },
  ],
  fields: [
    defineField({
      name: 'email',
      title: 'Email Address',
      type: 'string',
      group: 'details',
      initialValue: 'julian@sakusei-studio.com',
      validation: (Rule) => Rule.required().email().error('Fill in a valid email address.'),
    }),
    defineField({
      name: 'location',
      title: 'Location Text',
      type: 'string',
      group: 'details',
      description: 'Shown as the location label, e.g. Purmerend, Noord-Holland.',
      initialValue: 'Purmerend, Noord-Holland',
    }),
    defineField({
      name: 'locationUrl',
      title: 'Location Maps URL',
      type: 'url',
      group: 'details',
      description: 'Where the location text links to.',
      initialValue: 'https://www.google.com/maps/place/Purmerend,+Noord-Holland',
    }),
    defineField({
      name: 'responseTime',
      title: 'Response Time',
      type: 'localeString',
      group: 'details',
      description: 'Shown on the contact page, e.g. Binnen 24 uur.',
    }),
    defineField({
      name: 'instagramUrl',
      title: 'Instagram URL',
      type: 'url',
      group: 'social',
      initialValue: 'https://www.instagram.com/sakusei_studio',
    }),
    defineField({
      name: 'linkedinUrl',
      title: 'LinkedIn URL',
      type: 'url',
      group: 'social',
      initialValue: 'https://www.linkedin.com/company/128554168/',
    }),
    defineField({
      name: 'bookingUrl',
      title: 'Booking calendar link (Koalendar)',
      type: 'url',
      group: 'social',
      description: 'Where every "Plan een gesprek" / red banner button on the site goes.',
      initialValue: 'https://koalendar.com/e/sakusei',
    }),
  ],
  preview: {
    select: { subtitle: 'email' },
    prepare: ({ subtitle }) => ({ title: 'Contact details & links', subtitle }),
  },
})
