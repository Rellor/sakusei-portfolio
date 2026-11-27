import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageBlocks from "@/app/src/components/blocks";
import { getHomepage } from "@/sanity/lib/pages";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale } from "@/lib/i18n/config";
import { plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const [page, t] = await Promise.all([getHomepage(lang), getDictionary(lang)]);
  // The page-title suffix only applies to pages below the layout, so the
  // homepage builds its full title itself.
  const title = page.seoTitle
    ? `${plainCopy(page.seoTitle)} | ${plainCopy(t("site.titleSuffix"))}`
    : plainCopy(t("site.title"));
  return {
    title: { absolute: title },
    description: page.seoDescription ? plainCopy(page.seoDescription) : undefined,
    alternates: alternatesFor("/", lang),
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const page = await getHomepage(lang);
  return <PageBlocks blocks={page.sections} locale={lang} />;
}
