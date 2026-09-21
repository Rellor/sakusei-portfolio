"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Button from "../button";
import LanguageSwitcher from "../languageSwitcher";
import { localizedPath, type Locale } from "@/lib/i18n/config";

export type NavLabels = {
  home: string;
  cases: string;
  processPricing: string;
  about: string;
  contact: string;
  openMenu: string;
  closeMenu: string;
  languageLabel: string;
};

type NavigationProps = {
  locale: Locale;
  labels: NavLabels;
};

export default function Navigation({ locale, labels }: NavigationProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const href = (path: string) => localizedPath(path, locale);

  return (
    <nav
      className={`${
        isScrolled ? "backdrop-blur-sm bg-black/90" : "pt-10 bg-black/05"
      } fixed top-0 left-0 right-0 z-50  transition-padding duration-300 px-18 py-5 flex items-center justify-between max-lg:hidden`}
    >
      <a href={href("/")} className="flex items-center gap-2">
        <Image src="/fullLogoLight.svg" alt="Logo" width={150} height={150} />
      </a>

      <ul className="flex gap-6 text-white items-center">
        <li>
          <Button text={labels.home} type="link" href={href("/")} />
        </li>
        <li>
          <Button text={labels.cases} type="link" href={href("/cases")} />
        </li>
        <li>
          <Button
            text={labels.processPricing}
            type="link"
            href={href("/process-and-pricing")}
          />
        </li>
        <li>
          <Button text={labels.about} type="link" href={href("/about")} />
        </li>
        <li>
          <Button text={labels.contact} type="button" href={href("/contact")} />
        </li>
        <li>
          <LanguageSwitcher locale={locale} label={labels.languageLabel} />
        </li>
      </ul>
    </nav>
  );
}
