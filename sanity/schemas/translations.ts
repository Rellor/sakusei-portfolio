import { defineField, defineType } from 'sanity'
import { translationGroups, fieldNameForKey } from '../../lib/i18n/translations'

/**
 * All site text, as one field per string so an editor sees every text laid out
 * with its label and both languages visible — no rows to expand.
 *
 * Tabs and fields are generated from the code dictionary, so adding an entry
 * there (and re-running scripts/seed-translations.mjs) surfaces it here.
 */
export const translationsSchema = defineType({
  name: 'translations',
  title: 'Translations',
  type: 'document',
  description:
    'All site text in Dutch and English. Use [square brackets] to colour part of a heading red, and **double asterisks** for bold.',
  groups: translationGroups.map((group, index) => ({
    name: group.name,
    title: group.title,
    default: index === 0,
  })),
  fields: translationGroups.flatMap((group) =>
    group.entries.map((entry) =>
      defineField({
        name: fieldNameForKey(entry.key),
        title: entry.label,
        type: entry.multiline ? 'localeText' : 'localeString',
        group: group.name,
      })
    )
  ),
  preview: {
    prepare: () => ({ title: 'Translations' }),
  },
})
