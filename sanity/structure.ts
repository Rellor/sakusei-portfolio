import type {
  DefaultDocumentNodeResolver,
  StructureResolver,
  StructureBuilder,
} from 'sanity/structure'
import { orderableDocumentListDeskItem } from '@sanity/orderable-document-list'
// This version of @sanity/icons only exposes icons via per-icon subpaths;
// the package root exports just `Icon` and the `icons` map.
import { CogIcon } from '@sanity/icons/Cog'
import { DocumentsIcon } from '@sanity/icons/Documents'
import { DocumentIcon } from '@sanity/icons/Document'
import { HomeIcon } from '@sanity/icons/Home'
import { CaseIcon } from '@sanity/icons/Case'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { EyeOpenIcon } from '@sanity/icons/EyeOpen'
import { EditIcon } from '@sanity/icons/Edit'
import { HelpCircleIcon } from '@sanity/icons/HelpCircle'
import { MenuIcon } from '@sanity/icons/Menu'
import { EnvelopeIcon } from '@sanity/icons/Envelope'
import { SearchIcon } from '@sanity/icons/Search'
import { SitePreview } from './components/SitePreview'
import { HelpPane } from './components/HelpPane'
import { pageGroups } from '../lib/i18n/translations'

const previewPathByType: Record<string, string> = {
  homepage: '/',
  ...Object.fromEntries(
    pageGroups.filter((g) => g.previewPath).map((g) => [g.docType, g.previewPath as string])
  ),
}

/** Document types whose preview follows their own web address. */
const SELF_PREVIEW_TYPES = new Set(['case', 'page'])

/** Edit form plus a live preview of the matching page. */
const editorViews = (S: StructureBuilder, schemaType: string) => {
  const previewPath = previewPathByType[schemaType]
  if (!SELF_PREVIEW_TYPES.has(schemaType) && !previewPath) {
    return [S.view.form().title('Edit').icon(EditIcon)]
  }

  return [
    S.view.form().title('Edit').icon(EditIcon),
    S.view
      .component(SitePreview)
      .options({ path: previewPath })
      .title('Preview')
      .icon(EyeOpenIcon),
  ]
}

/** A document that exists exactly once; its id is pinned to the schema name. */
const singleton = (S: StructureBuilder, schemaType: string, title: string) =>
  S.listItem()
    .title(title)
    .id(schemaType)
    .child(
      S.document()
        .schemaType(schemaType)
        .documentId(schemaType)
        .title(title)
        .views(editorViews(S, schemaType))
    )

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title('Website')
    .items([
      S.listItem()
        .title('Start here')
        .id('help')
        .icon(HelpCircleIcon)
        .child(S.component(HelpPane).title('Start here')),

      S.divider(),

      singleton(S, 'homepage', 'Homepage').icon(HomeIcon),
      S.documentTypeListItem('page')
        .title('Pages')
        .icon(DocumentsIcon)
        .child(
          S.documentTypeList('page')
            .title('Pages')
            .defaultOrdering([{ field: 'slug.current', direction: 'asc' }])
        ),
      orderableDocumentListDeskItem({
        type: 'case',
        title: 'Cases',
        icon: CaseIcon,
        S,
        context,
      }),
      orderableDocumentListDeskItem({
        type: 'pricingPlan',
        title: 'Pricing plans',
        icon: CreditCardIcon,
        S,
        context,
      }),

      S.divider(),

      singleton(S, 'menuAndFooter', 'Menu & footer').icon(MenuIcon),
      S.listItem()
        .title('Shared text')
        .icon(DocumentIcon)
        .child(
          S.list()
            .title('Shared text')
            .items([
              singleton(S, 'caseDetailPage', 'Case pages'),
              singleton(S, 'notFoundPage', 'Page not found (404)'),
            ])
        ),

      S.divider(),

      S.listItem()
        .title('Settings')
        .icon(CogIcon)
        .child(
          S.list()
            .title('Settings')
            .items([
              singleton(S, 'contactSettings', 'Contact details & links').icon(EnvelopeIcon),
              singleton(S, 'siteSettings', 'Google & sharing').icon(SearchIcon),
            ])
        ),
    ])

/** Documents opened from a list (cases, pricing plans) get the same views. */
export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, { schemaType }) =>
  S.document().views(editorViews(S, schemaType))
