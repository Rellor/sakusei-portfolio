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
import { Check, Handshake, Lightbulb, SwitchCamera } from "lucide-react";
import { getHomepageCases, getContactSettings } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale, localizedPath } from "@/lib/i18n/config";
import { renderCopy, plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";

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

  const carouselWords = [1, 2, 3, 4, 5, 6, 7].map((n) =>
    t(`home.marquee.${n}`)
  );

  const overItems = [1, 2, 3, 4].map((n) => ({
    highlight: t(`home.stats.${n}.value`),
    description: t(`home.stats.${n}.description`),
  }));

  const processIcons = [
    <Handshake key="1" className="stroke-white" />,
    <Lightbulb key="2" className="stroke-white" />,
    <SwitchCamera key="3" className="stroke-white" />,
    <Check key="4" className="stroke-white" />,
  ];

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
          <p className="text-white/55 max-w-xl">{t("home.hero.description")}</p>
          <div className="flex max-sm:flex-col lg:gap-8 gap-2 md:items-center">
            <Button
              text={t("home.hero.ctaPrimary")}
              type="button"
              href={href("/contact")}
              className="max-md:w-full max-md:justify-center"
            />
            <Button
              text={t("home.hero.ctaSecondary")}
              type="link"
              href={href("/cases")}
              hasLine={true}
            />
          </div>

          <Image
            src="/visual.svg"
            className="absolute right-[-5%] top-[30%] -translate-y-1/2 opacity-5 w-2xl"
            alt="Logo"
            width={150}
            height={150}
          />
        </div>
        <WordSlider items={carouselWords} />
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
              {overItems.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col border-l-2 border-red pl-4"
                >
                  <h3 className="text-6xl!">{item.highlight}</h3>
                  <p className="text-black/55">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
          <Button
            text={t("home.about.cta")}
            type="button"
            href={href("/about")}
            className="max-md:w-full max-md:justify-center"
          />
        </Section>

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
            link={href("/cases")}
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
            {[1, 2, 3, 4].map((n) => (
              <StepItem
                key={n}
                icon={processIcons[n - 1]}
                amount={n}
                title={t(`home.process.step${n}.title`)}
                description={t(`home.process.step${n}.description`)}
              />
            ))}
          </ItemGrid>
          <Button
            text={t("home.process.cta")}
            type="button"
            href={href("/process-and-pricing")}
            color="dark"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
        <Section
          className="text-white flex-col flex gap-8 items-center"
          background="red"
          fullWidth={false}
        >
          <h2>{t("home.cta.title")}</h2>
          <p>{t("home.cta.description")}</p>
          <Button
            text={t("home.cta.button")}
            type="button"
            href={contact.bookingUrl}
            color="light"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
      </div>
    </div>
  );
}
