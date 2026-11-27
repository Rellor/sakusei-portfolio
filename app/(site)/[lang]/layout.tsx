import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Montserrat, Unica_One } from "next/font/google";
import "@/app/src/styles/theme.css";
import "@/app/src/styles/globals.css";
import Navigation from "@/app/src/components/UI/navigation/Navigation";
import MobileNavigation from "@/app/src/components/UI/navigation/mobileNavigation";
import Footer from "@/app/src/components/UI/footer";
import { locales, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { siteUrl } from "@/lib/i18n/metadata";
import { plainCopy } from "@/lib/i18n/copy";
import { getContactSettings, getShareImageUrl } from "@/sanity/lib/queries";
import { getHomepage, getMenu } from "@/sanity/lib/pages";
import { resolveLink, type NavLink } from "@/lib/links";

const montserrat = Montserrat({
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const unica = Unica_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-unica",
});

// Re-render pages at most once a minute so CMS edits go live without a deploy.
// Applies to every page nested under this layout.
export const revalidate = 60;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const [t, shareImage, homepage] = await Promise.all([
    getDictionary(lang),
    getShareImageUrl(),
    getHomepage(lang),
  ]);
  const siteTitle = plainCopy(t("site.title"));

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteTitle,
      template: `%s | ${plainCopy(t("site.titleSuffix"))}`,
    },
    // Pages without their own description use the homepage's.
    description: homepage.seoDescription ? plainCopy(homepage.seoDescription) : undefined,
    openGraph: {
      siteName: plainCopy(t("site.titleSuffix")),
      title: siteTitle,
      locale: lang === "nl" ? "nl_NL" : "en_GB",
      type: "website",
      ...(shareImage ? { images: [{ url: shareImage, width: 1200, height: 630 }] } : {}),
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const [t, menu, contact] = await Promise.all([
    getDictionary(lang),
    getMenu(lang),
    getContactSettings(lang),
  ]);

  const toNavLink = (item: { label: string; link: Parameters<typeof resolveLink>[0] }): NavLink => ({
    label: item.label,
    href: resolveLink(item.link, lang, contact),
  });
  const menuLinks = menu.items.map(toNavLink);
  const menuButton = menu.button ? toNavLink(menu.button) : undefined;

  const navLabels = {
    openMenu: t("nav.openMenu"),
    closeMenu: t("nav.closeMenu"),
    languageLabel: t("nav.languageLabel"),
    languageShortNames: { nl: t("nav.lang.nl"), en: t("nav.lang.en") },
  };
  const logo = t.image("nav.logo");

  return (
    <html
      lang={lang}
      className={`${montserrat.variable} ${unica.variable} h-full antialiased`}
    >
      <body className="min-h-full max-w-screen overflow-x-hidden flex flex-col bg-cream">
        <header>
          <Navigation locale={lang} labels={navLabels} logo={logo} links={menuLinks} button={menuButton} />
          <MobileNavigation locale={lang} labels={navLabels} logo={logo} links={menuLinks} button={menuButton} />
        </header>
        <main>
          <div>{children}</div>
        </main>
        <footer>
          <Footer locale={lang} pageLinks={menuButton ? [...menuLinks, menuButton] : menuLinks} />
        </footer>
      </body>
    </html>
  );
}
