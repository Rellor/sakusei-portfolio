import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Button from "@/app/src/components/UI/button";
import Section from "@/app/src/components/UI/section";
import { getContactSettings } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale } from "@/lib/i18n/config";
import { renderCopy, plainCopy } from "@/lib/i18n/copy";
import { alternatesFor } from "@/lib/i18n/metadata";
import { resolveLink } from "@/lib/links";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t("contact.meta.title"),
    description: plainCopy(t("contact.meta.description")),
    alternates: alternatesFor("/contact", lang),
  };
}

export default async function Contact({
  params,
}: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const settings = await getContactSettings(lang);

  return (
    <div>
      <div>
        <div
          className="md:px-18 px-4 md:py-40 py-28 pt-40 relative bg-gradient-hero-small bg-black"
          id="hero"
        >
          <div className="max-w-6xl mx-auto w-full">
            <p className="text-red uppercase text-[11px] font-semibold tracking-[2px] w-fit">
              {t("contact.hero.subtitle")}
            </p>

            <h1 className="max-w-4xl text-white flex flex-col">
              {renderCopy(t("contact.hero.title"))}
            </h1>
          </div>
        </div>

        <Section
          className="text-white flex-col flex gap-8"
          background="dark"
          fullWidth={false}
          noTopPadding={true}
        >
          <div className="max-w-3xl flex flex-col gap-2">
            <h3>{t("contact.intro.title")}</h3>
            <p className="text-white/55 max-w-xl">
              {renderCopy(t("contact.intro.description"))}
            </p>
          </div>

          <ul className="flex flex-col gap-6 max-w-xl">
            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                {t("contact.label.email")}
              </span>
              <a
                className="hover:text-red transition-all duration-300 w-fit"
                href={`mailto:${settings.email}`}
              >
                {settings.email}
              </a>
            </li>

            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                {t("contact.label.location")}
              </span>
              <a
                className="hover:text-red transition-all duration-300 w-fit"
                href={settings.locationUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {settings.location}
              </a>
            </li>

            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                {t("contact.label.responseTime")}
              </span>
              <p>{settings.responseTime}</p>
            </li>

            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                {t("contact.label.social")}
              </span>
              <div>
                <a
                  className="hover:text-red transition-all duration-300 w-fit"
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("social.linkedin")}
                </a>
                <span className="mx-2">|</span>
                <a
                  className="hover:text-red transition-all duration-300 w-fit"
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("social.instagram")}
                </a>
              </div>
            </li>
          </ul>
          <Button
            text={t("contact.cta.button")}
            type="button"
            href={resolveLink(t.link("contact.cta.link"), lang, settings)}
            color="light"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
      </div>
    </div>
  );
}
