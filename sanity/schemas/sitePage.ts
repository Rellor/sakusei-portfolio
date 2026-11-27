import { defineArrayMember, defineField, defineType, type SlugValidationContext } from 'sanity'
import { DocumentIcon } from '@sanity/icons/Document'
import { HomeIcon } from '@sanity/icons/Home'
import { blockTypes } from './blocks'

/** Web addresses already used by the site itself. */
const RESERVED_SLUGS = ['studio', 'api', 'en', 'nl', 'cases-detail']

/** Built-in pages other parts of the site link to by address. */
const LOCKED_PAGE_IDS = ['page-cases']

const sectionsField = defineField({
  name: 'sections',
  title: 'Page sections',
  description:
    'The blocks of this page, top to bottom. Click "Add item" to add a block, drag the handle (⋮⋮) to move one, and use the ⋯ menu to duplicate or remove it.',
  type: 'array',
  group: 'content',
  of: blockTypes.map((type) => defineArrayMember({ type })),
  options: {
    insertMenu: {
      showIcons: true,
      views: [{ name: 'list' }],
    },
  },
})

const seoFields = [
  defineField({
    name: 'seoTitle',
    title: 'Browser tab title',
    description: 'Also the title in Google. Leave empty to use the page name.',
    type: 'localeString',
    group: 'seo',
  }),
  defineField({
    name: 'seoDescription',
    title: 'Google description',
    description: 'One or two sentences, about 150 characters.',
    type: 'localeText',
    group: 'seo',
  }),
]

const groups = [
  { name: 'content', title: 'Content', default: true },
  { name: 'seo', title: 'Google & sharing' },
]

export const homepageSchema = defineType({
  name: 'homepage',
  title: 'Homepage',
  type: 'document',
  icon: HomeIcon,
  groups,
  fields: [
    sectionsField,
    {
      ...seoFields[0],
      description:
        'Leave empty to use the site name from Settings → Google & sharing. If filled in, " | Sakusei Studio" is added after it.',
    },
    seoFields[1],
  ],
  preview: { prepare: () => ({ title: 'Homepage', subtitle: '/' }) },
})

async function isUniqueSlug(slug: string, context: SlugValidationContext) {
  const { document, getClient } = context
  const id = document?._id.replace(/^drafts\./, '')
  const count = await getClient({ apiVersion: '2024-03-01' }).fetch(
    `count(*[_type == "page" && slug.current == $slug && !(_id in [$id, $draft])])`,
    { slug, id, draft: `drafts.${id}` }
  )
  return count === 0
}

export const pageSchema = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentIcon,
  groups,
  fields: [
    defineField({
      name: 'title',
      title: 'Page name',
      description: 'Used in the studio, and as the browser tab title when that is left empty.',
      type: 'localeString',
      group: 'content',
      validation: (Rule) =>
        Rule.custom((v: { nl?: string } | undefined) =>
          v?.nl?.trim() ? true : 'Give the page a Dutch name.'
        ),
    }),
    defineField({
      name: 'slug',
      title: 'Web address',
      description:
        'The last part of the link, e.g. "over-ons" gives sakusei-studio.com/over-ons. Click "Generate" to create it from the name. Changing it later breaks links that were already shared.',
      type: 'slug',
      group: 'content',
      readOnly: ({ document }) =>
        LOCKED_PAGE_IDS.includes((document?._id ?? '').replace(/^drafts\./, '')),
      options: { source: 'title.nl', maxLength: 64, isUnique: isUniqueSlug },
      validation: (Rule) =>
        Rule.required()
          .error('Click "Generate" to create a web address.')
          .custom((value) =>
            value?.current && RESERVED_SLUGS.includes(value.current)
              ? 'This address is used by the website itself. Pick another one.'
              : value?.current && !/^[a-z0-9-]+$/.test(value.current)
                ? 'Use only lowercase letters, numbers and dashes.'
                : true
          ),
    }),
    sectionsField,
    ...seoFields,
  ],
  preview: {
    select: { title: 'title.nl', slug: 'slug.current' },
    prepare: ({ title, slug }: { title?: string; slug?: string }) => ({
      title: title || '(no name yet)',
      subtitle: slug ? `/${slug}` : 'No web address yet',
    }),
  },
})
