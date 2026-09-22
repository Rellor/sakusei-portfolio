import type { MetadataRoute } from 'next'
import { getAllCases } from '@/sanity/lib/queries'
import { locales, defaultLocale, localizedPath } from '@/lib/i18n/config'
import { siteUrl } from '@/lib/i18n/metadata'

// Keep the sitemap fresh as cases are added in the CMS.
export const revalidate = 3600

const STATIC_PATHS = ['/', '/cases', '/about', '/contact', '/process-and-pricing']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Slugs are shared across locales, so one fetch covers both languages.
  const cases = await getAllCases(defaultLocale)
  const paths = [
    ...STATIC_PATHS,
    ...cases.map((c: any) => `/cases/${c.button.slug}`),
  ]

  const lastModified = new Date()

  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${siteUrl}${localizedPath(path, locale)}`,
      lastModified,
      alternates: {
        languages: Object.fromEntries(
          locales.map((code) => [code, `${siteUrl}${localizedPath(path, code)}`])
        ),
      },
    }))
  )
}
