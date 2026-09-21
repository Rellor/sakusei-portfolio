import { defineField, defineType } from 'sanity'
import { translationGroups } from '../../lib/i18n/translations'

/**
 * A single editable string. `key` and `label` are filled by the seed script and
 * locked, so the mapping to the code dictionary cannot be broken from the studio.
 */
export const translationRowSchema = defineType({
  name: 'translationRow',
  title: 'Text',
  type: 'object',
  fields: [
    defineField({ name: 'key', title: 'Key', type: 'string', readOnly: true, hidden: true }),
    defineField({ name: 'label', title: 'Text', type: 'string', readOnly: true }),
    defineField({ name: 'nl', title: 'Nederlands', type: 'text', rows: 2 }),
    defineField({ name: 'en', title: 'English', type: 'text', rows: 2 }),
  ],
  preview: {
    select: { title: 'label', subtitle: 'nl' },
    prepare: ({ title, subtitle }) => ({
      title: title || 'Untitled text',
      subtitle: subtitle || '(empty)',
    }),
  },
})

// Tabs and fields are generated from the code dictionary, so adding a group
// there automatically adds a tab here.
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
  fields: translationGroups.map((group) =>
    defineField({
      name: group.name,
      title: group.title,
      type: 'array',
      group: group.name,
      of: [{ type: 'translationRow' }],
    })
  ),
  preview: {
    prepare: () => ({ title: 'Translations' }),
  },
})
