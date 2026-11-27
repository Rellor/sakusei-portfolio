import type { MetadataRoute } from 'next'
import { getAllCases } from '@/sanity/lib/queries'
import { getAllPageSlugs } from '@/sanity/lib/pages'
import { locales, defaultLocale, localizedPath } from '@/lib/i18n/config'
import { siteUrl } from '@/lib/i18n/metadata'

// Keep the sitemap fresh as cases are added in the CMS.
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Slugs are shared across locales, so one fetch covers both languages.
  const [cases, pageSlugs] = await Promise.all([getAllCases(defaultLocale), getAllPageSlugs()])
  const paths = [
    '/',
    ...pageSlugs.map((slug) => `/${slug}`),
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
