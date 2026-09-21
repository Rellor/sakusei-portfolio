import { caseSchema } from './case'
import { homepageSchema } from './homepage'
import { siteSettingsSchema } from './siteSettings'
import { contactSettingsSchema } from './contactSettings'
import { pricingPlanSchema } from './pricingPlan'

// Documents that exist exactly once. The studio structure edits these directly
// and they are hidden from the "create new document" menu.
export const singletonTypes = ['homepage', 'siteSettings', 'contactSettings'] as const

export const schemaTypes = [
  caseSchema,
  homepageSchema,
  siteSettingsSchema,
  contactSettingsSchema,
  pricingPlanSchema,
]
