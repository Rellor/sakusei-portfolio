import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/lib/i18n/config";

/**
 * Locale routing.
 *
 * Dutch is the default and is served from clean, unprefixed URLs (`/cases`),
 * which are rewritten internally to the `[lang]` segment (`/nl/cases`).
 * Other locales keep their prefix (`/en/cases`) and pass straight through.
 *
 * `lib/i18n/config` is imported for the locale list only — it has no imports of
 * its own, so nothing render-related is pulled into the proxy bundle.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /nl/... is an internal path, not a public URL. Redirect to the clean
  // equivalent so the same page is never reachable at two addresses.
  if (
    pathname === `/${defaultLocale}` ||
    pathname.startsWith(`/${defaultLocale}/`)
  ) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/";
    return NextResponse.redirect(url);
  }

  // Prefixed locales already line up with the [lang] segment.
  const hasLocalePrefix = locales.some(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)
  );
  if (hasLocalePrefix) return NextResponse.next();

  // Everything else is the default locale.
  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Skip Next internals, the Sanity studio, and anything with a file extension.
  matcher: ["/((?!_next|studio|api|.*\\..*).*)"],
};
