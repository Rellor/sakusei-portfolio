import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageBlocks from "@/app/src/components/blocks";
import { getHomepage } from "@/sanity/lib/pages";
import { isLocale } from "@/lib/i18n/config";
import { plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const page = await getHomepage(lang);
  return {
    title: page.seoTitle ? plainCopy(page.seoTitle) : undefined,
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
