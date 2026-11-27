import { defineField, defineType } from 'sanity'
import { locales, localeNames, defaultLocale } from '../../lib/i18n/config'

/**
 * Reusable localized field types. Fields are generated from the locale config,
 * so adding a language there adds the input everywhere it is used. Languages
 * sit side by side so the editor can translate line by line.
 *
 * Stored shape: { nl: '...', en: '...' }
 */

const localeTitle = (locale: string) => localeNames[locale as keyof typeof localeNames]

const localeDescription = (locale: string) =>
  locale === defaultLocale ? undefined : `Leave empty to show the ${localeTitle(defaultLocale)} text.`

const localeField = (locale: string, type: 'string' | 'text', rows?: number) =>
  defineField({
    name: locale,
    title: localeTitle(locale),
    description: localeDescription(locale),
    type,
    ...(rows ? { rows } : {}),
  })

export const localeStringSchema = defineType({
  name: 'localeString',
  title: 'Localized text',
  type: 'object',
  options: { columns: locales.length },
  fields: locales.map((locale) => localeField(locale, 'string')),
  preview: {
    select: { title: defaultLocale },
  },
})

export const localeTextSchema = defineType({
  name: 'localeText',
  title: 'Localized text (long)',
  type: 'object',
  options: { columns: locales.length },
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
      title: localeTitle(locale),
      description: localeDescription(locale),
      type: 'array',
      of: [{ type: 'string' }],
    })
  ),
})
