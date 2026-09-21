import Image from "next/image";
import Link from "next/link";
import { getSiteSettings, getContactSettings } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { localizedPath, type Locale } from "@/lib/i18n/config";

type FooterProps = {
  locale: Locale;
  className?: string;
};

export default async function Footer({ locale, className }: FooterProps) {
  const [settings, contact, t] = await Promise.all([
    getSiteSettings(locale),
    getContactSettings(locale),
    getDictionary(locale),
  ]);

  const href = (path: string) => localizedPath(path, locale);

  const pageLinks = [
    { label: t("nav.home"), href: href("/") },
    { label: t("nav.about"), href: href("/about") },
    { label: t("nav.cases"), href: href("/cases") },
    { label: t("nav.processPricing"), href: href("/process-and-pricing") },
    { label: t("nav.contact"), href: href("/contact") },
  ];

  const serviceLinks = [
    t("footer.service.1"),
    t("footer.service.2"),
    t("footer.service.3"),
    t("footer.service.4"),
  ];

  const contactLinks = [
    { label: contact.email, href: `mailto:${contact.email}` },
    { label: contact.location, href: contact.locationUrl },
    { label: "Instagram", href: contact.instagramUrl },
    { label: "LinkedIn", href: contact.linkedinUrl },
  ];

  return (
    <footer className={`bg-black border-t border-white/10 ${className ?? ""}`}>
      <div className="max-w-6xl mx-auto px-4 pt-16 pb-0 relative">
        <a
          href="#"
          aria-label={t("footer.backToTop")}
          className="absolute right-4 top-4 md:right-6 md:top-6 w-9 h-9 md:w-10 md:h-10 border border-white/10 text-white/55 hover:text-white hover:border-white/30 transition-colors duration-300 flex items-center justify-center"
        >
          ↑
        </a>
        {/* Top section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1 flex flex-col gap-4">
            <Link
              href={href("/")}
              className="flex items-center gap-2 text-white font-semibold tracking-wide"
            >
              <svg viewBox="0 0 40 40" fill="none" width="28" height="28">
                <circle
                  cx="20"
                  cy="20"
                  r="17"
                  stroke="white"
                  strokeWidth="1.2"
                  fill="none"
                  opacity=".7"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="11"
                  stroke="white"
                  strokeWidth="1"
                  fill="none"
                  opacity=".5"
                />
                <circle cx="23" cy="16" r="2.5" fill="#98141A" />
              </svg>
              sakusei
            </Link>
            <p className="text-white/50 text-sm leading-relaxed">
              {settings.footerTagline}
            </p>
          </div>

          {/* Pages */}
          <div className="flex flex-col gap-4">
            <h4 className="text-white font-semibold text-sm tracking-wide">
              {t("footer.pages")}
            </h4>
            <ul className="flex flex-col gap-2">
              {pageLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/50 text-sm hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="flex flex-col gap-4">
            <h4 className="text-white font-semibold text-sm tracking-wide">
              {t("footer.services")}
            </h4>
            <ul className="flex flex-col gap-2">
              {serviceLinks.length > 0 ? (
                serviceLinks.map((label) => (
                  <li key={label} className="text-white/50 text-sm">
                    {label}
                  </li>
                ))
              ) : (
                <li className="text-white/20 text-sm">
                  {t("footer.comingSoon")}
                </li>
              )}
            </ul>
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-4">
            <h4 className="text-white font-semibold text-sm tracking-wide">
              {t("footer.contact")}
            </h4>
            <ul className="flex flex-col gap-2">
              {contactLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={
                      link.href.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="text-white/50 text-sm hover:text-white transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-white/10 py-5">
          <span className="text-white/40 text-[11px]">
            {t("footer.copyright", { year: new Date().getFullYear() })}
          </span>
          <Image
            className="opacity-20"
            src="/textLogoLight.svg"
            alt="Sakusei"
            width={70}
            height={20}
          />
        </div>
      </div>
    </footer>
  );
}
