"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  locales,
  localeNames,
  localizedPath,
  stripLocale,
  type Locale,
} from "@/lib/i18n/config";

type LanguageSwitcherProps = {
  locale: Locale;
  label: string;
  /** Short labels such as "NL" / "EN", editable in the CMS. */
  shortNames: Record<Locale, string>;
  className?: string;
};

export default function LanguageSwitcher({
  locale,
  label,
  shortNames,
  className,
}: LanguageSwitcherProps) {
  // On the server this is the internal path (/nl/cases); in the browser it is
  // the public one (/cases). Stripping the locale makes both resolve to the
  // same base path, so the rendered links match and hydration stays clean.
  const basePath = stripLocale(usePathname());

  return (
    <div
      aria-label={label}
      className={`flex items-center gap-1 text-[12px] font-semibold tracking-[1.5px] ${className ?? ""}`}
    >
      {locales.map((code, index) => (
        <span key={code} className="flex items-center gap-1">
          {index > 0 && <span className="text-white/25">/</span>}
          <Link
            href={localizedPath(basePath, code)}
            hrefLang={code}
            aria-label={localeNames[code]}
            aria-current={code === locale ? "true" : undefined}
            className={`transition-colors duration-300 ${
              code === locale ? "text-white" : "text-white/40 hover:text-white"
            }`}
          >
            {shortNames[code]}
          </Link>
        </span>
      ))}
    </div>
  );
}
