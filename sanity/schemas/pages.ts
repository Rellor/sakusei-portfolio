import { defineArrayMember, defineField, defineType, type FieldDefinition } from 'sanity'
import {
  pageGroups,
  fieldNameForEntry,
  visibilityFieldName,
  type Entry,
  type ImageEntry,
  type LinkEntry,
  type ListEntry,
  type ListField,
  type PageGroup,
  type TextEntry,
} from '../../lib/i18n/translations'
import { iconOptions } from '../../lib/icons'

/**
 * One document per page, generated from `lib/i18n/translations.ts`. Each page
 * section becomes a collapsible block in the form, in the order it appears on
 * screen, so the editor can find a text by looking at the page.
 */

const KEEP_FILLED =
  'This is empty, so the original text is shown on the site. Fill it in to change it.'

const textField = (entry: TextEntry, fieldset: string) =>
  defineField({
    name: fieldNameForEntry(entry),
    title: entry.label,
    description: entry.help,
    type: entry.multiline ? 'localeText' : 'localeString',
    fieldset,
    validation: (Rule) =>
      Rule.custom((value: { nl?: string } | undefined) =>
        value?.nl?.trim() ? true : KEEP_FILLED
      ).warning(),
  })

const listItemField = (field: ListField) =>
  field.type === 'icon'
    ? defineField({
        name: field.name,
        title: field.label,
        type: 'string',
        options: { list: iconOptions.map((o) => ({ ...o })), layout: 'dropdown' },
      })
    : defineField({
        name: field.name,
        title: field.label,
        type: field.type === 'longText' ? 'localeText' : 'localeString',
      })

const listField = (entry: ListEntry, fieldset: string) => {
  const textFields = entry.fields.filter((f) => f.type !== 'icon')
  const [titleField, subtitleField] = textFields

  return defineField({
    name: fieldNameForEntry(entry),
    title: entry.label,
    description: [entry.help, 'Drag the handle on the left to change the order.']
      .filter(Boolean)
      .join(' '),
    type: 'array',
    fieldset,
    of: [
      defineArrayMember({
        type: 'object',
        name: `${fieldNameForEntry(entry)}_item`,
        title: entry.itemLabel,
        fields: entry.fields.map(listItemField),
        preview: {
          select: {
            title: `${titleField.name}.nl`,
            ...(subtitleField ? { subtitle: `${subtitleField.name}.nl` } : {}),
          },
          prepare: ({ title, subtitle }: { title?: string; subtitle?: string }) => ({
            title: title || `(empty ${entry.itemLabel.toLowerCase()})`,
            subtitle,
          }),
        },
      }),
    ],
    validation: (Rule) =>
      Rule.min(1).warning('This list is empty, so the original items are shown on the site.'),
  })
}

const linkField = (entry: LinkEntry, fieldset: string) =>
  defineField({
    name: fieldNameForEntry(entry),
    title: entry.label,
    description: entry.help,
    type: 'link',
    fieldset,
    options: { collapsible: false },
  })

const imageField = (entry: ImageEntry, fieldset: string) =>
  defineField({
    name: fieldNameForEntry(entry),
    title: entry.label,
    description: [entry.help, entry.src ? 'Leave empty to keep the current artwork.' : '']
      .filter(Boolean)
      .join(' '),
    type: 'image',
    fieldset,
    options: { hotspot: true, accept: 'image/*' },
    fields: [
      defineField({
        name: 'alt',
        title: 'Description for screen readers and Google',
        description: 'Describe what is in the image in a few words.',
        type: 'localeString',
      }),
    ],
  })

const entryField = (entry: Entry, fieldset: string) => {
  switch (entry.kind) {
    case 'list':
      return listField(entry, fieldset)
    case 'link':
      return linkField(entry, fieldset)
    case 'image':
      return imageField(entry, fieldset)
    default:
      return textField(entry, fieldset)
  }
}

const visibilityField = (docType: string, section: string) =>
  defineField({
    name: visibilityFieldName(docType, section),
    title: 'Show this section on the website',
    description: 'Switch off to hide this whole section. Its content is kept.',
    type: 'boolean',
    initialValue: true,
    fieldset: section,
  })

/** Extra, non-text fields placed inside a section of a page document. */
type ExtraFields = Record<string, FieldDefinition[]>

const pageExtras: Record<string, ExtraFields> = {
  menuAndFooter: {
    menu: [
      defineField({
        name: 'menuItems',
        title: 'Menu links',
        description:
          'The links in the menu and in the footer "Pages" column. Drag to change the order.',
        type: 'array',
        of: [
          defineArrayMember({
            type: 'object',
            name: 'menuItem',
            title: 'Menu link',
            fields: [
              defineField({ name: 'label', title: 'Text', type: 'localeString' }),
              defineField({ name: 'link', title: 'Goes to', type: 'link' }),
            ],
            preview: {
              select: { title: 'label.nl', page: 'link.page.slug.current', kind: 'link.kind' },
              prepare: ({ title, page, kind }: { title?: string; page?: string; kind?: string }) => ({
                title: title || '(no text yet)',
                subtitle: kind === 'page' ? (page ? `/${page}` : 'Homepage') : kind,
              }),
            },
          }),
        ],
      }),
      defineField({
        name: 'menuButton',
        title: 'Red button at the end of the menu',
        description: 'Leave the text empty to hide the button.',
        type: 'button',
      }),
    ],
  },
  siteSettings: {
    seo: [
      defineField({
        name: 'shareImage',
        title: 'Share image',
        description:
          'Shown when a link to the site is shared on WhatsApp, LinkedIn, etc. Landscape works best (1200 × 630 pixels).',
        type: 'image',
        options: { hotspot: true },
      }),
    ],
  },
}

const pageSchema = (group: PageGroup) => {
  const extras = pageExtras[group.docType] ?? {}

  const fields = group.sections.flatMap((section) => [
    ...(section.hideable ? [visibilityField(group.docType, section.name)] : []),
    ...section.entries.map((entry) => entryField(entry, section.name)),
    ...(extras[section.name] ?? []).map((f) => ({ ...f, fieldset: section.name })),
  ])

  return defineType({
    name: group.docType,
    title: group.title,
    type: 'document',
    description: group.help,
    fieldsets: group.sections.map((section, index) => ({
      name: section.name,
      title: section.title,
      description: section.help,
      // Long pages open as a tidy list of sections; short ones open fully.
      options: { collapsible: true, collapsed: group.sections.length > 3 && index > 0 },
    })),
    fields,
    preview: {
      prepare: () => ({ title: group.title }),
    },
  })
}

export const pageSchemas = pageGroups.map(pageSchema)
export const pageTypes = pageGroups.map((g) => g.docType)
