import type { StructureResolver, StructureBuilder } from 'sanity/structure'
// This version of @sanity/icons only exposes icons via per-icon subpaths;
// the package root exports just `Icon` and the `icons` map.
import { CogIcon } from '@sanity/icons/Cog'
import { DocumentsIcon } from '@sanity/icons/Documents'
import { HomeIcon } from '@sanity/icons/Home'
import { CaseIcon } from '@sanity/icons/Case'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { TranslateIcon } from '@sanity/icons/Translate'
import { EyeOpenIcon } from '@sanity/icons/EyeOpen'
import { SitePreview } from './components/SitePreview'

/**
 * Singletons are edited as a single fixed document rather than a list, so the
 * document id is pinned to the schema name. `withPreview` adds a live view of
 * the public site next to the form.
 */
const singleton = (
  S: StructureBuilder,
  schemaType: string,
  title: string,
  withPreview = false
) => {
  const document = S.document().schemaType(schemaType).documentId(schemaType).title(title)

  return S.listItem()
    .title(title)
    .id(schemaType)
    .child(
      withPreview
        ? document.views([
            S.view.form().title('Edit'),
            S.view.component(SitePreview).title('Preview').icon(EyeOpenIcon),
          ])
        : document
    )
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Pages')
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title('Pages')
            .items([singleton(S, 'homepage', 'Homepage', true).icon(HomeIcon)])
        ),

      singleton(S, 'translations', 'Translations', true).icon(TranslateIcon),

      S.divider(),

      S.documentTypeListItem('case').title('Cases').icon(CaseIcon),
      S.documentTypeListItem('pricingPlan').title('Pricing Plans').icon(CreditCardIcon),

      S.divider(),

      S.listItem()
        .title('Settings')
        .icon(CogIcon)
        .child(
          S.list()
            .title('Settings')
            .items([
              singleton(S, 'siteSettings', 'Site Settings'),
              singleton(S, 'contactSettings', 'Contact Settings'),
            ])
        ),
    ])
