import type { StructureResolver } from 'sanity/structure'
// This version of @sanity/icons only exposes icons via per-icon subpaths;
// the package root exports just `Icon` and the `icons` map.
import { CogIcon } from '@sanity/icons/Cog'
import { DocumentsIcon } from '@sanity/icons/Documents'
import { HomeIcon } from '@sanity/icons/Home'
import { CaseIcon } from '@sanity/icons/Case'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { TranslateIcon } from '@sanity/icons/Translate'

// Singletons are edited as a single fixed document rather than a list, so the
// document id is pinned to the schema name.
const singleton = (S: Parameters<StructureResolver>[0], schemaType: string, title: string) =>
  S.listItem()
    .title(title)
    .id(schemaType)
    .child(S.document().schemaType(schemaType).documentId(schemaType).title(title))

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
            .items([singleton(S, 'homepage', 'Homepage').icon(HomeIcon)])
        ),

      singleton(S, 'translations', 'Translations').icon(TranslateIcon),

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
