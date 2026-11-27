import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Button from "@/app/src/components/UI/button";
import Section from "@/app/src/components/UI/section";
import Header from "@/app/src/components/UI/header";
import ProcessSteps from "@/app/src/components/UI/processSteps";
import PriceItem from "@/app/src/components/UI/priceItem";
import { getPricingPlans, getContactSettings } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale } from "@/lib/i18n/config";
import { renderCopy, plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";
import { resolveLink } from "@/lib/links";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/process-and-pricing">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t("pricing.meta.title"),
    description: plainCopy(t("pricing.meta.description")),
    alternates: alternatesFor("/process-and-pricing", lang),
  };
}

export default async function ProcessAndPricing({
  params,
}: PageProps<"/[lang]/process-and-pricing">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const [pricingPlans, contact] = await Promise.all([
    getPricingPlans(lang),
    getContactSettings(lang),
  ]);

  const go = (key: string) => resolveLink(t.link(key), lang, contact);
  const show = (section: string) => t.visible("pricingPage", section);

  const steps = t.list("pricing.steps").map((step, index) => ({
    step: t("pricing.steps.label", { n: String(index + 1).padStart(2, "0") }),
    title: step.title,
    description: step.description,
  }));

  return (
    <div>
      <div>
        <div
          className="md:px-18 px-4 md:py-40 py-28 pt-40 relative bg-gradient-hero-small bg-black"
          id="hero"
        >
          <div className="max-w-6xl mx-auto w-full">
            <p className="text-red uppercase font-semibold text-[11px] tracking-[2px] w-fit">
              {t("pricing.hero.subtitle")}
            </p>

            <h1 className="max-w-4xl text-white flex flex-col">
              {renderCopy(t("pricing.hero.title"))}
            </h1>
            <p className="text-white/55 max-w-xl">
              {renderCopy(t("pricing.hero.description"))}
            </p>
          </div>
        </div>

        {show("process") && (
        <Section
          className="text-white flex-col flex gap-8"
          background="dark"
          fullWidth={false}
          noTopPadding={true}
        >
          <Header
            title={t("pricing.process.title")}
            subtitle={t("pricing.process.subtitle")}
            style="light"
            type="h2"
            noLine={false}
          />
          <ProcessSteps steps={steps} />
        </Section>
        )}

        {show("plans") && (
        <Section
          className="text-white flex-col flex gap-8"
          background="dark"
          fullWidth={false}
          noTopPadding={true}
        >
          <div className="flex flex-col gap-4">
            <Header
              title={t("pricing.plans.title")}
              subtitle={t("pricing.plans.subtitle")}
              style="light"
              type="h2"
              noLine={false}
            />
            <p className="text-white/55 max-w-xl">
              {renderCopy(t("pricing.plans.description"))}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {pricingPlans.map((plan: any, index: number) => (
              <PriceItem
                key={plan._id ?? index}
                {...plan}
                ctaText={t("pricing.card.button")}
                ctaHref={go("pricing.card.link")}
              />
            ))}
          </div>
        </Section>
        )}

        {show("cta") && (
        <Section
          className="text-white flex-col flex gap-8"
          background="red"
          fullWidth={false}
        >
          <h2>{t("pricing.cta.title")}</h2>
          <p>{renderCopy(t("pricing.cta.description"))}</p>
          <Button
            text={t("pricing.cta.button")}
            type="button"
            href={go("pricing.cta.link")}
            color="light"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
        )}
      </div>
    </div>
  );
}
