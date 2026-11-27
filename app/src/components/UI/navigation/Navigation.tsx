"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Button from "../button";
import LanguageSwitcher from "../languageSwitcher";
import { localizedPath, type Locale } from "@/lib/i18n/config";
import type { NavLink } from "@/lib/links";

export type NavLabels = {
  openMenu: string;
  closeMenu: string;
  languageLabel: string;
  languageShortNames: Record<Locale, string>;
};

export type NavLogo = { src: string; alt: string };

type NavigationProps = {
  locale: Locale;
  labels: NavLabels;
  logo: NavLogo;
  links: NavLink[];
  button?: NavLink;
};

export default function Navigation({ locale, labels, logo, links, button }: NavigationProps) {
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
        <Image
          src={logo.src}
          alt={logo.alt}
          width={150}
          height={40}
          className="h-auto w-[150px] max-h-12 object-contain object-left"
        />
      </a>

      <ul className="flex gap-6 text-white items-center">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <Button text={link.label} type="link" href={link.href} />
          </li>
        ))}
        {button && (
          <li>
            <Button text={button.label} type="button" href={button.href} />
          </li>
        )}
        <li>
          <LanguageSwitcher
            locale={locale}
            label={labels.languageLabel}
            shortNames={labels.languageShortNames}
          />
        </li>
      </ul>
    </nav>
  );
}
