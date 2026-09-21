import {
  localeStringSchema,
  localeTextSchema,
  localeStringListSchema,
} from './locale'
import { caseSchema } from './case'
import { homepageSchema } from './homepage'
import { siteSettingsSchema } from './siteSettings'
import { contactSettingsSchema } from './contactSettings'
import { pricingPlanSchema } from './pricingPlan'
import { translationsSchema, translationRowSchema } from './translations'

// Documents that exist exactly once. The studio structure edits these directly
// and they are hidden from the "create new document" menu.
export const singletonTypes = ['homepage', 'siteSettings', 'contactSettings', 'translations'] as const

export const schemaTypes = [
  localeStringSchema,
  localeTextSchema,
  localeStringListSchema,
  caseSchema,
  homepageSchema,
  siteSettingsSchema,
  contactSettingsSchema,
  pricingPlanSchema,
  translationsSchema,
  translationRowSchema,
]
