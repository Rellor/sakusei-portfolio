"use client";

import { useParams } from "next/navigation";
import Button from "@/app/src/components/UI/button";
import {
  defaultLocale,
  isLocale,
  localizedPath,
  type Locale,
} from "@/lib/i18n/config";
import { renderCopy } from "@/lib/i18n/copy";

export type NotFoundCopy = {
  subtitle: string;
  title: string;
  description: string;
  ctaHome: string;
  ctaCases: string;
};

type NotFoundViewProps = {
  copy: Record<Locale, NotFoundCopy>;
};

export default function NotFoundView({ copy }: NotFoundViewProps) {
  const { lang } = useParams<{ lang?: string }>();
  const locale = lang && isLocale(lang) ? lang : defaultLocale;
  const t = copy[locale];

  const href = (path: string) => localizedPath(path, locale);

  return (
    <div
      className="overflow-hidden w-screen lg:h-screen min-h-[calc(100vh-5rem)] xl:px-20 lg:px-12 px-4 relative bg-gradient-hero bg-black flex flex-col gap-8 justify-center max-lg:py-28"
      id="hero"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute right-0 lg:-right-8 bottom-0 translate-y-[18%] font-(family-name:--font-unica) leading-none text-[45vw] lg:text-[32vw] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.08)]"
      >
        404
      </span>

      <p className="text-red uppercase text-[11px] font-semibold tracking-[2px] w-fit relative">
        {t.subtitle}
      </p>
      <h1 className="max-w-4xl text-white relative -mt-4">
        {renderCopy(t.title)}
      </h1>
      <p className="text-white/55 max-w-xl relative">
        {renderCopy(t.description)}
      </p>
      <div className="flex max-sm:flex-col lg:gap-8 gap-2 md:items-center relative">
        <Button
          text={t.ctaHome}
          type="button"
          href={href("/")}
          className="max-md:w-full max-md:justify-center"
        />
        <Button
          text={t.ctaCases}
          type="link"
          href={href("/cases")}
          hasLine={true}
          className="max-md:w-full max-md:justify-center"
        />
      </div>
    </div>
  );
}
