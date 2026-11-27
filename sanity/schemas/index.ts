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
import { blockSchemas, buttonSchema } from './blocks'
import { homepageSchema, pageSchema } from './sitePage'

// Documents that exist exactly once. The studio structure edits these directly
// and they are hidden from the "create new document" menu.
export const singletonTypes = ['homepage', ...pageTypes, 'contactSettings']

export const schemaTypes = [
  localeStringSchema,
  localeTextSchema,
  localeStringListSchema,
  linkSchema,
  buttonSchema,
  ...blockSchemas,
  homepageSchema,
  pageSchema,
  caseSchema,
  pricingPlanSchema,
  contactSettingsSchema,
  ...pageSchemas,
]
