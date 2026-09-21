import { defineField, defineType } from 'sanity'
import { locales, localeNames, defaultLocale } from '../../lib/i18n/config'

/**
 * Reusable localized field types. Fields are generated from the locale config,
 * so adding a language there adds the input everywhere it is used.
 *
 * Stored shape: { nl: '...', en: '...' }
 */

const localeField = (
  locale: string,
  type: 'string' | 'text',
  rows?: number
) =>
  defineField({
    name: locale,
    title: localeNames[locale as keyof typeof localeNames],
    type,
    ...(rows ? { rows } : {}),
  })

export const localeStringSchema = defineType({
  name: 'localeString',
  title: 'Localized text',
  type: 'object',
  fields: locales.map((locale) => localeField(locale, 'string')),
  preview: {
    select: { title: defaultLocale },
  },
})

export const localeTextSchema = defineType({
  name: 'localeText',
  title: 'Localized text (long)',
  type: 'object',
  fields: locales.map((locale) => localeField(locale, 'text', 4)),
  preview: {
    select: { title: defaultLocale },
  },
})

export const localeStringListSchema = defineType({
  name: 'localeStringList',
  title: 'Localized list',
  type: 'object',
  fields: locales.map((locale) =>
    defineField({
      name: locale,
      title: localeNames[locale as keyof typeof localeNames],
      type: 'array',
      of: [{ type: 'string' }],
    })
  ),
})
