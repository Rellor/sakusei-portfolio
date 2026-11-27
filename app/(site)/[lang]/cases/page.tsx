import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Button from "@/app/src/components/UI/button";
import Section from "@/app/src/components/UI/section";
import ItemGrid from "@/app/src/components/UI/itemGrid";
import CaseItem from "@/app/src/components/UI/caseItem";
import { getAllCases, getContactSettings } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale } from "@/lib/i18n/config";
import { renderCopy, plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";
import { resolveLink } from "@/lib/links";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t("cases.meta.title"),
    description: plainCopy(t("cases.meta.description")),
    alternates: alternatesFor("/cases", lang),
  };
}

export default async function Cases({ params }: PageProps<"/[lang]/cases">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const [casesList, contact] = await Promise.all([
    getAllCases(lang),
    getContactSettings(lang),
  ]);

  return (
    <div>
      <div>
        <div
          className="md:px-18 px-4 md:py-40 py-28 pt-40 relative bg-gradient-hero-small bg-black"
          id="hero"
        >
          <div className="max-w-6xl mx-auto w-full">
            <p className="text-red uppercase font-semibold text-[11px] tracking-[2px] w-fit">
              {t("cases.hero.subtitle")}
            </p>
            <h1 className="max-w-4xl text-white flex flex-col">
              {renderCopy(t("cases.hero.title"))}
            </h1>
            <p className="text-white/55 max-w-xl">
              {renderCopy(t("cases.hero.description"))}
            </p>
          </div>
        </div>
        <Section
          background="dark"
          fullWidth={false}
          className="flex flex-col gap-10"
          noTopPadding={true}
        >
          <ItemGrid aspectRatio="long" cols={3}>
            {casesList.map((c: any) => (
              <CaseItem
                key={c.button.slug}
                locale={lang}
                slug={c.button.slug}
                title={c.button.title}
                category={c.project.type}
                description={c.brief.description}
                src={c.button.src}
                focalPoint={c.button.focalPoint}
              />
            ))}
          </ItemGrid>
        </Section>
        {t.visible("casesPage", "cta") && (
        <Section
          className="text-white flex-col flex gap-8 md:items-center"
          background="red"
          fullWidth={false}
        >
          <h2>{t("cases.cta.title")}</h2>
          <p>{renderCopy(t("cases.cta.description"))}</p>
          <Button
            text={t("cases.cta.button")}
            type="button"
            href={resolveLink(t.link("cases.cta.link"), lang, contact)}
            color="light"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
        )}
      </div>
    </div>
  );
}
