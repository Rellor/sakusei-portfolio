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
  const t = await getDictionary(lang);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: "Sakusei Studio — Videoproductie & Marketing Purmerend",
      template: "%s | Sakusei Studio",
    },
    description: t("home.meta.description"),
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
  };

  return (
    <html
      lang={lang}
      className={`${montserrat.variable} ${unica.variable} h-full antialiased`}
    >
      <body className="min-h-full max-w-screen overflow-x-hidden flex flex-col bg-cream">
        <header>
          <Navigation locale={lang} labels={navLabels} />
          <MobileNavigation locale={lang} labels={navLabels} />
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
