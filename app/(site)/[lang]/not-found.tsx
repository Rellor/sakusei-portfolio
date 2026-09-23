import NotFoundView, {
  type NotFoundCopy,
} from "@/app/src/components/UI/notFound";
import { locales, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";

/**
 * `not-found.tsx` receives no params, so the locale is not known here. Copy for
 * every locale is resolved on the server (keeping Sanity overrides) and the
 * client view picks the right one from the URL.
 */
export default async function NotFound() {
  const entries = await Promise.all(
    locales.map(async (locale) => {
      const t = await getDictionary(locale);
      const copy: NotFoundCopy = {
        subtitle: t("notFound.hero.subtitle"),
        title: t("notFound.hero.title"),
        description: t("notFound.hero.description"),
        ctaHome: t("notFound.cta.home"),
        ctaCases: t("notFound.cta.cases"),
      };
      return [locale, copy] as const;
    })
  );

  return (
    <NotFoundView copy={Object.fromEntries(entries) as Record<Locale, NotFoundCopy>} />
  );
}
