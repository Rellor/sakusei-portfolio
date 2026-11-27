"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import LanguageSwitcher from "../languageSwitcher";
import { localizedPath, stripLocale, type Locale } from "@/lib/i18n/config";
import type { NavLabels, NavLogo } from "./Navigation";

type MobileNavigationProps = {
  locale: Locale;
  labels: NavLabels;
  logo: NavLogo;
};

export default function MobileNavigation({
  locale,
  labels,
  logo,
}: MobileNavigationProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navLinks = [
    { path: "/", label: labels.home },
    { path: "/cases", label: labels.cases },
    { path: "/process-and-pricing", label: labels.processPricing },
    { path: "/about", label: labels.about },
    { path: "/contact", label: labels.contact },
  ];

  // Compare against the locale-stripped path so the active state works the
  // same on the rewritten default locale and on prefixed ones.
  const currentPath = stripLocale(pathname);

  return (
    <nav
      className={`${
        isScrolled || isOpen ? "backdrop-blur-sm bg-black/90" : "bg-black/05"
      } fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-5 lg:hidden`}
    >
      <div className="flex items-center justify-between">
        <a href={localizedPath("/", locale)} className="flex items-center gap-2">
          <Image
            src={logo.src}
            alt={logo.alt}
            width={120}
            height={32}
            className="h-auto w-[120px] max-h-10 object-contain object-left"
          />
        </a>

        <div className="flex items-center gap-4">
          <LanguageSwitcher
            locale={locale}
            label={labels.languageLabel}
            shortNames={labels.languageShortNames}
          />
          <button
            type="button"
            aria-label={isOpen ? labels.closeMenu : labels.openMenu}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            className={`flex h-11 w-11 items-center justify-center bg-red text-white transition-transform duration-300 ${
              isOpen ? "rotate-90" : "rotate-0"
            }`}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "mt-5 max-h-80 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-1 pb-2">
          {navLinks.map((link, index) => (
            <li
              key={link.path}
              className={`transition-all duration-300 ${
                isOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
              style={{ transitionDelay: isOpen ? `${index * 45}ms` : "0ms" }}
            >
              <Link
                href={localizedPath(link.path, locale)}
                className={`block py-3 text-[12px] font-semibold tracking-[2.5px] uppercase transition-colors duration-300 ${
                  currentPath === link.path
                    ? "text-white"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
