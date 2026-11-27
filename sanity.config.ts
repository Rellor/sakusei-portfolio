import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { dataset, projectId } from './sanity/env'
import { schemaTypes, singletonTypes } from './sanity/schemas'
import { structure, defaultDocumentNode } from './sanity/structure'

const singletons = new Set<string>(singletonTypes)

export default defineConfig({
  basePath: '/studio',
  name: 'Sakusei_Studio',
  title: 'Sakusei website',
  projectId,
  dataset,
  plugins: [structureTool({ title: 'Website', structure, defaultDocumentNode })],
  schema: {
    types: schemaTypes,
    // Singletons are reachable only through the structure, so keep them out of
    // the global "create new" menu.
    templates: (prev) => prev.filter((template) => !singletons.has(template.schemaType)),
  },
  document: {
    // A page can't be duplicated or deleted, only edited and published.
    actions: (prev, { schemaType }) =>
      singletons.has(schemaType)
        ? prev.filter(({ action }) => action && !['duplicate', 'delete', 'unpublish'].includes(action))
        : prev,
  },
})
