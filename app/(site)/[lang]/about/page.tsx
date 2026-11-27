import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Button from "@/app/src/components/UI/button";
import Section from "@/app/src/components/UI/section";
import ItemGrid from "@/app/src/components/UI/itemGrid";
import Header from "@/app/src/components/UI/header";
import StepItem from "@/app/src/components/UI/stepItem";
import Icon from "@/app/src/components/UI/icon";
import { getContactSettings } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale } from "@/lib/i18n/config";
import { renderCopy, plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";
import { resolveLink } from "@/lib/links";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t("about.meta.title"),
    description: plainCopy(t("about.meta.description")),
    alternates: alternatesFor("/about", lang),
  };
}

export default async function About({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const contact = await getContactSettings(lang);

  const show = (section: string) => t.visible("aboutPage", section);
  const lensImage = t.image("about.lens.image");
  const ensoImage = t.image("about.enso.image");
  const values = t.list("about.values");
  const lensTags = t.list("about.lens.tags").map((item) => item.text);
  const ensoTags = t.list("about.enso.tags").map((item) => item.text);

  // Keywords are shown in one line, separated by dots.
  const tagList = (tags: string[]) =>
    tags.flatMap((tag, index) => [
      ...(index > 0
        ? [
            <li key={`dot-${index}`} className="mx-1" aria-hidden="true">
              &bull;
            </li>,
          ]
        : []),
      <li key={index}>{tag}</li>,
    ]);

  return (
    <div>
      <div>
        <div
          className="md:px-18 px-4 md:py-40 py-28 pt-40 relative bg-gradient-hero-small bg-black"
          id="hero"
        >
          <div className="max-w-6xl mx-auto w-full">
            <p className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
              {t("about.hero.subtitle")}
            </p>
            <h1 className="max-w-4xl text-white flex flex-col">
              {renderCopy(t("about.hero.title"))}
            </h1>
            <p className="text-white/55 max-w-xl">
              {renderCopy(t("about.hero.description"))}
            </p>
          </div>
        </div>
        {show("values") && (
        <Section
          background="light"
          fullWidth={false}
          className="flex flex-col gap-10"
        >
          <Header
            title={t("about.values.title")}
            subtitle={t("about.values.subtitle")}
            style="dark"
            type="h2"
            noLine={true}
          />
          <ItemGrid cols={2}>
            {values.map((value, index) => (
              <StepItem
                key={index}
                icon={<Icon name={value.icon} className="stroke-white" />}
                amount={null}
                title={value.title}
                description={value.description}
              />
            ))}
          </ItemGrid>
        </Section>
        )}

        {show("enso") && (
        <Section
          background="dark"
          fullWidth={false}
          className="flex flex-col md:gap-24 gap-8"
        >
          <div className="flex max-md:flex-col gap-4">
            <Header
              title={t("about.enso.title")}
              subtitle={t("about.enso.subtitle")}
              style="light"
              type="h2"
              noLine={false}
            />
            <div className="flex gap-12 justify-between text-white/55">
              <div className="flex flex-col gap-6 max-w-lg">
                <p>{renderCopy(t("about.enso.paragraph1"))}</p>
                <p>{renderCopy(t("about.enso.paragraph2"))}</p>
              </div>
            </div>
          </div>
          <ItemGrid cols={2}>
            <div className="bg-gray flex flex-col md:p-16 p-8 items-center">
              <Image
                src={lensImage.src}
                alt={lensImage.alt}
                width={100}
                height={100}
                className="pb-4"
              />
              <h4 className="text-white">{t("about.lens.title")}</h4>
              <ul className="flex flex-wrap justify-center gap-1 text-white/65">
                {tagList(lensTags)}
              </ul>
            </div>
            <div className="bg-red flex flex-col md:p-16 p-8 items-center">
              <Image
                src={ensoImage.src}
                alt={ensoImage.alt}
                width={100}
                height={100}
                className="pb-4"
              />
              <h4 className="text-white">{t("about.enso.cardTitle")}</h4>
              <ul className="flex flex-wrap justify-center gap-1 text-white/65">
                {tagList(ensoTags)}
              </ul>
            </div>
          </ItemGrid>
        </Section>
        )}
        {show("cta") && (
        <Section
          className="text-white flex-col flex gap-8 md:items-center"
          background="red"
          fullWidth={false}
        >
          <h2>{t("about.cta.title")}</h2>
          <p>{renderCopy(t("about.cta.description"))}</p>
          <Button
            text={t("about.cta.button")}
            type="button"
            href={resolveLink(t.link("about.cta.link"), lang, contact)}
            color="light"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
        )}
      </div>
    </div>
  );
}
