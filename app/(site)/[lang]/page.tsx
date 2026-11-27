import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Button from "@/app/src/components/UI/button";
import WordSlider from "@/app/src/components/UI/wordSlider";
import Header from "@/app/src/components/UI/header";
import Section from "@/app/src/components/UI/section";
import ItemGrid from "@/app/src/components/UI/itemGrid";
import CaseItem from "@/app/src/components/UI/caseItem";
import StepItem from "@/app/src/components/UI/stepItem";
import Icon from "@/app/src/components/UI/icon";
import { getHomepageCases, getContactSettings } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import { renderCopy, plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";
import { resolveLink } from "@/lib/links";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t("home.meta.title"),
    description: plainCopy(t("home.meta.description")),
    alternates: alternatesFor("/", lang),
  };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const [casesList, contact] = await Promise.all([
    getHomepageCases(lang),
    getContactSettings(lang),
  ]);

  const href = (path: string) => localizedPath(path, lang);
  const go = (key: string) => resolveLink(t.link(key), lang, contact);
  const show = (section: string) => t.visible("homepage", section);
  const watermark = t.image("home.hero.watermark");

  const carouselWords = t.list("home.marquee").map((item) => item.text);
  const stats = t.list("home.stats");
  const processSteps = t.list("home.process.steps");

  return (
    <div>
      <div>
        <div
          className="overflow-hidden w-screen lg:h-screen h-[calc(100vh-5rem)] xl:px-20 lg:px-12 px-4 relative bg-gradient-hero bg-black flex flex-col gap-8 justify-center"
          id="hero"
        >
          <h1 className="max-w-4xl text-white">
            {renderCopy(t("home.hero.title"))}
          </h1>
          <p className="text-white/55 max-w-xl">
            {renderCopy(t("home.hero.description"))}
          </p>
          <div className="flex max-sm:flex-col lg:gap-8 gap-2 md:items-center">
            <Button
              text={t("home.hero.ctaPrimary")}
              type="button"
              href={go("home.hero.ctaPrimaryLink")}
              className="max-md:w-full max-md:justify-center"
            />
            <Button
              text={t("home.hero.ctaSecondary")}
              type="link"
              href={go("home.hero.ctaSecondaryLink")}
              hasLine={true}
            />
          </div>

          {watermark.src && (
            <Image
              src={watermark.src}
              className="absolute right-[-5%] top-[30%] -translate-y-1/2 opacity-5 w-2xl pointer-events-none"
              alt={watermark.alt}
              aria-hidden={watermark.alt ? undefined : true}
              width={150}
              height={150}
            />
          )}
        </div>
        {show("marquee") && <WordSlider items={carouselWords} />}
        {show("about") && (
        <Section
          background="light"
          fullWidth={false}
          className="flex flex-col gap-10"
        >
          <Header
            title={t("home.about.title")}
            subtitle={t("home.about.subtitle")}
            style="dark"
          />
          <div className="flex max-lg:flex-col gap-12 justify-between">
            <div className="flex flex-col gap-6 max-w-lg">
              <p>{renderCopy(t("home.about.paragraph1"))}</p>
              <p>{renderCopy(t("home.about.paragraph2"))}</p>
            </div>
            <div className="grid sm:grid-cols-2 grid-cols-1 gap-10 w-fit">
              {stats.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col border-l-2 border-red pl-4"
                >
                  <h3 className="text-6xl!">{item.value}</h3>
                  <p className="text-black/55">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
          <Button
            text={t("home.about.cta")}
            type="button"
            href={go("home.about.link")}
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
        )}

        {show("cases") && (
        <Section
          background="dark"
          fullWidth={false}
          className="flex flex-col gap-10"
        >
          <Header
            title={t("home.cases.title")}
            subtitle={t("home.cases.subtitle")}
            style="light"
            linkText={t("home.cases.link")}
            link={go("home.cases.linkTarget")}
          />
          <ItemGrid cols={2}>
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
                rowSpan={c.button.rowspan}
              />
            ))}
          </ItemGrid>
        </Section>
        )}
        {show("process") && (
        <Section
          background="light"
          fullWidth={false}
          className="flex flex-col gap-10"
        >
          <Header
            title={t("home.process.title")}
            subtitle={t("home.process.subtitle")}
            style="dark"
          />
          <ItemGrid cols={4}>
            {processSteps.map((step, index) => (
              <StepItem
                key={index}
                icon={<Icon name={step.icon} className="stroke-white" />}
                amount={index + 1}
                title={step.title}
                description={step.description}
              />
            ))}
          </ItemGrid>
          <Button
            text={t("home.process.cta")}
            type="button"
            href={go("home.process.link")}
            color="dark"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
        )}
        {show("cta") && (
        <Section
          className="text-white flex-col flex gap-8 items-center"
          background="red"
          fullWidth={false}
        >
          <h2>{t("home.cta.title")}</h2>
          <p>{renderCopy(t("home.cta.description"))}</p>
          <Button
            text={t("home.cta.button")}
            type="button"
            href={go("home.cta.link")}
            color="light"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
        )}
      </div>
    </div>
  );
}
