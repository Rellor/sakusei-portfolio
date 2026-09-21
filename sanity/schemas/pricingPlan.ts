import { defineField, defineType } from 'sanity'

export const pricingPlanSchema = defineType({
  name: 'pricingPlan',
  title: 'Pricing Plan',
  type: 'document',
  fields: [
    defineField({
      name: 'plan',
      title: 'Plan Name',
      type: 'localeString',
    }),
    defineField({
      name: 'summary',
      title: 'Summary / Tagline',
      type: 'localeText',
    }),
    defineField({
      name: 'price',
      title: 'Price Display',
      type: 'string',
      description: 'e.g. €1950 or Vanaf € 1.450 p.m.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'period',
      title: 'Period / BTW label',
      type: 'localeString',
      description: 'e.g. Eenmalig, ex. BTW or Ex. BTW',
    }),
    defineField({
      name: 'featured',
      title: 'Featured / Highlighted Plan',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'badge',
      title: 'Badge Text (Optional)',
      type: 'localeString',
      description: 'e.g. Meest gekozen',
    }),
    defineField({
      name: 'features',
      title: 'Features List',
      type: 'localeStringList',
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
    }),
  ],
  preview: {
    select: { title: 'plan.nl', subtitle: 'price' },
  },
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
})
