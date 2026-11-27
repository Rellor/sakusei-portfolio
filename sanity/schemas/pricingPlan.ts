import { defineField, defineType } from 'sanity'
import { orderRankField, orderRankOrdering } from '@sanity/orderable-document-list'

export const pricingPlanSchema = defineType({
  name: 'pricingPlan',
  title: 'Pricing plan',
  type: 'document',
  fields: [
    defineField({
      name: 'plan',
      title: 'Package name',
      type: 'localeString',
      description: 'e.g. Essential',
      validation: (Rule) =>
        Rule.custom((v: { nl?: string } | undefined) =>
          v?.nl?.trim() ? true : 'Give the package a Dutch name.'
        ),
    }),
    defineField({
      name: 'price',
      title: 'Price',
      type: 'string',
      description: 'Shown exactly as typed, e.g. €1950 or Vanaf € 1.450 p.m.',
      validation: (Rule) => Rule.required().error('Fill in a price.'),
    }),
    defineField({
      name: 'period',
      title: 'Text under the price',
      type: 'localeString',
      description: 'e.g. Eenmalig, ex. BTW',
    }),
    defineField({
      name: 'summary',
      title: 'Short description',
      type: 'localeText',
    }),
    defineField({
      name: 'features',
      title: "What's included",
      type: 'localeStringList',
      description: 'One line per item. Drag to change the order.',
    }),
    defineField({
      name: 'featured',
      title: 'Highlight this package',
      type: 'boolean',
      description: 'Shows the card in red. Use this for one package at most.',
      initialValue: false,
    }),
    defineField({
      name: 'badge',
      title: 'Label in the corner',
      type: 'localeString',
      description: 'Optional, e.g. Meest gekozen. Leave empty for no label.',
    }),
    orderRankField({ type: 'pricingPlan' }),
    // Legacy number ordering, replaced by drag-and-drop (orderRank).
    defineField({ name: 'order', type: 'number', hidden: true }),
  ],
  preview: {
    select: { title: 'plan.nl', subtitle: 'price', featured: 'featured' },
    prepare: ({ title, subtitle, featured }) => ({
      title: title || '(no name yet)',
      subtitle: featured ? `${subtitle ?? ''} · highlighted` : subtitle,
    }),
  },
  orderings: [orderRankOrdering],
})
