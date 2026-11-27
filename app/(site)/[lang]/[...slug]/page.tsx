import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageBlocks from "@/app/src/components/blocks";
import { getAllPageSlugs, getPageBySlug } from "@/sanity/lib/pages";
import { isLocale, locales } from "@/lib/i18n/config";
import { plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";

/**
 * Every page built in the studio (about, contact, …, and any new page).
 * Unknown addresses render the localized 404 inside the site layout.
 */

export async function generateStaticParams() {
  const slugs = await getAllPageSlugs();
  return locales.flatMap((lang) => slugs.map((slug) => ({ lang, slug: [slug] })));
}

/** Pages have a single-part address (/about); anything deeper is a 404. */
const toSlug = (parts: string[]) => (parts.length === 1 ? decodeURIComponent(parts[0]) : null);

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/[...slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const pageSlug = toSlug(slug);
  if (!isLocale(lang) || !pageSlug) return {};
  const page = await getPageBySlug(pageSlug, lang);
  if (!page) return {};
  const title = page.seoTitle || page.title;
  return {
    title: title ? plainCopy(title) : undefined,
    description: page.seoDescription ? plainCopy(page.seoDescription) : undefined,
    alternates: alternatesFor(page.path, lang),
  };
}

export default async function SitePage({ params }: PageProps<"/[lang]/[...slug]">) {
  const { lang, slug } = await params;
  const pageSlug = toSlug(slug);
  if (!isLocale(lang) || !pageSlug) notFound();

  const page = await getPageBySlug(pageSlug, lang);
  if (!page) notFound();

  return <PageBlocks blocks={page.sections} locale={lang} />;
}
