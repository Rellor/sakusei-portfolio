import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { dataset, projectId } from './sanity/env'
import { schemaTypes, singletonTypes } from './sanity/schemas'
import { structure } from './sanity/structure'

const singletons = new Set<string>(singletonTypes)

export default defineConfig({
  basePath: '/studio',
  name: 'Sakusei_Studio',
  title: 'Sakusei Studio Content Manager',
  projectId,
  dataset,
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
  },
  document: {
    // Singletons are reachable only through the structure above, so keep them
    // out of the global "create new" menu.
    newDocumentOptions: (prev) =>
      prev.filter((item) => !singletons.has(item.templateId)),
  },
})
