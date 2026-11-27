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
import { getShareImageUrl } from "@/sanity/lib/queries";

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
  const [t, shareImage] = await Promise.all([
    getDictionary(lang),
    getShareImageUrl(),
  ]);
  const siteTitle = plainCopy(t("site.title"));

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: siteTitle,
      template: `%s | ${plainCopy(t("site.titleSuffix"))}`,
    },
    description: plainCopy(t("home.meta.description")),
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

  const t = await getDictionary(lang);

  const navLabels = {
    home: t("nav.home"),
    cases: t("nav.cases"),
    processPricing: t("nav.processPricing"),
    about: t("nav.about"),
    contact: t("nav.contact"),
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
          <Navigation locale={lang} labels={navLabels} logo={logo} />
          <MobileNavigation locale={lang} labels={navLabels} logo={logo} />
        </header>
        <main>
          <div>{children}</div>
        </main>
        <footer>
          <Footer locale={lang} />
        </footer>
      </body>
    </html>
  );
}
