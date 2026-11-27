import {
  localeStringSchema,
  localeTextSchema,
  localeStringListSchema,
} from './locale'
import { caseSchema } from './case'
import { contactSettingsSchema } from './contactSettings'
import { pricingPlanSchema } from './pricingPlan'
import { pageSchemas, pageTypes } from './pages'
import { linkSchema } from './link'

// Documents that exist exactly once. The studio structure edits these directly
// and they are hidden from the "create new document" menu.
export const singletonTypes = [...pageTypes, 'contactSettings']

export const schemaTypes = [
  localeStringSchema,
  localeTextSchema,
  localeStringListSchema,
  linkSchema,
  caseSchema,
  pricingPlanSchema,
  contactSettingsSchema,
  ...pageSchemas,
]
