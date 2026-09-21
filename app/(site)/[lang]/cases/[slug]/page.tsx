import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Section from "@/app/src/components/UI/section";
import { getAllCases, getCaseBySlug } from "@/sanity/lib/queries";
import { getDictionary } from "@/lib/i18n/dictionary";
import { isLocale, localizedPath, locales, defaultLocale } from "@/lib/i18n/config";
import { alternatesFor } from "@/lib/i18n/metadata";
import Header from "@/app/src/components/UI/header";
import ItemGrid from "@/app/src/components/UI/itemGrid";
import StepItem from "@/app/src/components/UI/stepItem";
import Button from "@/app/src/components/UI/button";
import Link from "next/link";
import Image from "next/image";

export async function generateStaticParams() {
  // Slugs are shared across locales, so every case is prerendered per language.
  const cases = await getAllCases(defaultLocale);
  return locales.flatMap((lang) =>
    cases.map((c: any) => ({ lang, slug: c.button.slug }))
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/cases/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const caseData = await getCaseBySlug(slug, lang);
  if (!caseData) return {};
  return {
    title: caseData.button.title,
    description: caseData.brief?.description?.slice(0, 160),
    alternates: alternatesFor(`/cases/${slug}`, lang),
  };
}

type ProcessStep = { title?: string; description?: string };
type EffectItem = { title?: string; data?: string };

export default async function CasePage({
  params,
}: PageProps<"/[lang]/cases/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const caseData = await getCaseBySlug(slug, lang);

  if (!caseData) {
    notFound();
  }

  // Find next case for navigation
  const casesArr = await getAllCases(lang);
  const currentIdx = casesArr.findIndex((c: any) => c.button.slug === slug);
  const nextIdx = (currentIdx + 1) % casesArr.length;
  const nextCase = casesArr[nextIdx];

  const hasValue = (value: unknown) => {
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  };

  const briefDescription = caseData.brief?.description ?? "";
  const whatWeDidDescription = caseData.whatWeDid?.description ?? "";

  const renderRichText = (text: string, className = "text-white/55") => {
    const parts = text
      .split("##")
      .map((p) => p.trim())
      .filter(Boolean);
    const nodes: React.ReactNode[] = [];
    let listItems: string[] = [];

    const flushList = (key: string) => {
      if (listItems.length > 0) {
        nodes.push(
          <ul key={key} className="list-disc list-inside flex flex-col gap-1">
            {listItems.map((item, i) => (
              <li key={i} className={className}>
                {item}
              </li>
            ))}
          </ul>,
        );
        listItems = [];
      }
    };

    parts.forEach((part, idx) => {
      if (part.startsWith("--")) {
        listItems.push(part.slice(2).trim());
      } else {
        flushList(`list-${idx}`);
        nodes.push(
          <p key={idx} className={`${className} max-w-2xl`}>
            {part}
          </p>,
        );
      }
    });
    flushList("list-end");
    return <div className="flex flex-col gap-2 max-w-2xl">{nodes}</div>;
  };

  const projectItems = [
    { label: t("caseDetail.meta.type"), value: caseData.project?.type },
    { label: t("caseDetail.meta.year"), value: caseData.project?.year },
    {
      label: t("caseDetail.meta.duration"),
      value:
        "duration" in caseData.project ? caseData.project.duration : undefined,
    },
    {
      label: t("caseDetail.meta.platforms"),
      value: caseData.project?.platforms?.length
        ? caseData.project.platforms.join(", ")
        : undefined,
    },
  ].filter((item) => hasValue(item.value));

  const processItems: ProcessStep[] = (
    "process" in caseData && Array.isArray(caseData.process)
      ? (caseData.process as ProcessStep[])
      : []
  ).filter((step) => hasValue(step.title) || hasValue(step.description));

  const effectItems: EffectItem[] = (
    "effect" in caseData && Array.isArray(caseData.effect)
      ? (caseData.effect as EffectItem[])
      : []
  ).filter((item) => hasValue(item.title) || hasValue(item.data));

  const hasBrief = hasValue(briefDescription);
  const hasWhatWeDid = hasValue(whatWeDidDescription);
  const hasProcess = processItems.length > 0;
  const hasEffect = effectItems.length > 0;
  const video =
    "video" in caseData && caseData.video && typeof caseData.video === "object"
      ? caseData.video
      : undefined;
  const videoUrl =
    video && "url" in video && typeof video.url === "string"
      ? video.url
      : undefined;
  const hasVideo = hasValue(videoUrl);
  const photos = "photos" in caseData ? caseData.photos : undefined;
  const hasPhotos =
    hasValue(photos?.main?.src) ||
    hasValue(photos?.subs) ||
    hasValue(photos?.bottom);

  const toImageSrc = (src: string) => {
    if (!src) return "";
    if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) {
      return src;
    }
    return `/${src}`;
  };

  const toObjectPosition = (focalPoint?: { x: number; y: number }) =>
    focalPoint ? `${focalPoint.x * 100}% ${focalPoint.y * 100}%` : "center";

  return (
    <div>
      <Section
        background="gradient"
        fullWidth={false}
        className="flex flex-col gap-2"
      >
        <Link
          href={localizedPath("/cases", lang)}
          className="text-white/55 hover:text-white transition-all duration-300 text-sm flex items-center gap-1 uppercase tracking-[2px] text-[12px] md:mb-40 mb-12 w-fit p-2 pl-0"
        >
          <span className="pr-1">←</span> {t("caseDetail.back")}
        </Link>
        <p className="text-red uppercase text-[11px] font-semibold tracking-[2px]">
          {caseData.button.title}
        </p>
        <h1 className="text-white">{caseData.client.name}</h1>
        {hasBrief && <p className="text-white/55">{briefDescription}</p>}
      </Section>
      {projectItems.length > 0 && (
        <Section
          background="gray"
          fullWidth={false}
          noPadding={true}
          parentClassName="border-y border-white/10 max-md:px-0!"
          className="text-white grid grid-cols-2 md:grid-cols-4"
        >
          {projectItems.map((item, index) => (
            <div
              key={item.label}
              className={`${index > 0 ? "border-l" : ""} ${index >= 2 ? "max-md:border-t max-md:border-l-0" : ""} border-white/10 p-10 max-md:p-6 ${index === 0 ? "md:py-10 md:pr-10" : "md:pl-10"}`}
            >
              <p className="tracking-[2.5px] text-white/25 text text-[12px]">
                {item.label}
              </p>
              <h5>{String(item.value)}</h5>
            </div>
          ))}
        </Section>
      )}
      {hasBrief && (
        <Section
          background="dark"
          fullWidth={false}
          noPadding={false}
          className="flex gap-8 justify-between max-md:flex-col"
        >
          <Header
            title={t("caseDetail.brief.title")}
            subtitle={t("caseDetail.brief.subtitle")}
            style="light"
            type="h3"
            isSubHeading={true}
          />

          {renderRichText(briefDescription)}
        </Section>
      )}
      {hasPhotos && (
        <Section
          background="dark"
          fullWidth={false}
          noPadding={true}
          className="flex flex-col gap-8 justify-between"
        >
          <p className="text-red flex gap-2 uppercase tracking-[2px] text-[10px] font-semibold items-center">
            <span className="w-4 h-px bg-red" />
            {t("caseDetail.gallery.label")}
          </p>
          <div className="space-y-1 w-full">
            {/* <div className="grid grid-cols-3 grid-rows-2 gap-1">
              <Image
                src={toImageSrc(photos?.main || "cases/placeholder-main.jpg")}
                alt="Main photo"
                width={800}
                height={600}
                sizes="(max-width: 768px) 100vw, 66vw"
                quality={95}
                className="bg-gray col-span-2 row-span-2 w-full h-full object-cover"
              />

              <Image
                src={toImageSrc(
                  photos?.subs?.[0] || "cases/placeholder-sub1.jpg",
                )}
                alt="Sub photo 1"
                width={400}
                height={400}
                sizes="(max-width: 768px) 50vw, 22vw"
                quality={92}
                className="bg-gray aspect-square w-full object-cover"
              />

              <Image
                src={toImageSrc(
                  photos?.subs?.[1] || "cases/placeholder-sub2.jpg",
                )}
                alt="Sub photo 2"
                width={400}
                height={400}
                sizes="(max-width: 768px) 50vw, 22vw"
                quality={92}
                className="bg-gray aspect-square w-full object-cover"
              />
            </div> */}

            <div className="grid grid-cols-3 gap-1">
              <Image
                src={toImageSrc(photos?.main?.src || "cases/placeholder-main.jpg")}
                alt="Bottom photo 1"
                width={400}
                height={300}
                sizes="(max-width: 768px) 33vw, 22vw"
                quality={90}
                className="bg-gray aspect-4/3 w-full object-cover"
                style={{ objectPosition: toObjectPosition(photos?.main?.focalPoint) }}
              />
              <Image
                src={toImageSrc(
                  photos?.subs?.[0]?.src || "cases/placeholder-sub1.jpg",
                )}
                alt="Bottom photo 2"
                width={400}
                height={300}
                sizes="(max-width: 768px) 33vw, 22vw"
                quality={90}
                className="bg-gray aspect-4/3 w-full object-cover"
                style={{ objectPosition: toObjectPosition(photos?.subs?.[0]?.focalPoint) }}
              />
              <Image
                src={toImageSrc(
                  photos?.subs?.[1]?.src || "cases/placeholder-sub2.jpg",
                )}
                alt="Bottom photo 3"
                width={400}
                height={300}
                sizes="(max-width: 768px) 33vw, 22vw"
                quality={90}
                className="bg-gray aspect-4/3 w-full object-cover"
                style={{ objectPosition: toObjectPosition(photos?.subs?.[1]?.focalPoint) }}
              />
              <Image
                src={toImageSrc(
                  photos?.bottom?.[0]?.src || "cases/placeholder-bottom1.jpg",
                )}
                alt="Bottom photo 1"
                width={400}
                height={300}
                sizes="(max-width: 768px) 33vw, 22vw"
                quality={90}
                className="bg-gray aspect-4/3 w-full object-cover"
                style={{ objectPosition: toObjectPosition(photos?.bottom?.[0]?.focalPoint) }}
              />
              <Image
                src={toImageSrc(
                  photos?.bottom?.[1]?.src || "cases/placeholder-bottom2.jpg",
                )}
                alt="Bottom photo 2"
                width={400}
                height={300}
                sizes="(max-width: 768px) 33vw, 22vw"
                quality={90}
                className="bg-gray aspect-4/3 w-full object-cover"
                style={{ objectPosition: toObjectPosition(photos?.bottom?.[1]?.focalPoint) }}
              />
              <Image
                src={toImageSrc(
                  photos?.bottom?.[2]?.src || "cases/placeholder-bottom3.jpg",
                )}
                alt="Bottom photo 3"
                width={400}
                height={300}
                sizes="(max-width: 768px) 33vw, 22vw"
                quality={90}
                className="bg-gray aspect-4/3 w-full object-cover"
                style={{ objectPosition: toObjectPosition(photos?.bottom?.[2]?.focalPoint) }}
              />
            </div>
          </div>
        </Section>
      )}

      {hasProcess && (
        <Section
          background="dark"
          fullWidth={false}
          noPadding={!hasPhotos}
          className="flex flex-col gap-8 justify-between"
        >
          <Header
            title={t("caseDetail.process.title")}
            subtitle={t("caseDetail.process.subtitle")}
            style="light"
            type="h3"
            isSubHeading={true}
          />
          <ItemGrid cols={3}>
            {processItems.map((step, index) => (
              <StepItem
                key={index}
                style="dark"
                amount={index + 1}
                title={step.title ?? ""}
                description={step.description}
              />
            ))}
          </ItemGrid>
        </Section>
      )}

      {hasWhatWeDid && (
        <Section
          background="dark"
          fullWidth={false}
          noPadding={false}
          className="flex gap-8 justify-between max-md:flex-col md:pt-32 pt-16"
          noTopPadding={hasPhotos ? true : hasProcess ? false : true}
        >
          <Header
            title={t("caseDetail.approach.title")}
            subtitle={t("caseDetail.approach.subtitle")}
            style="light"
            type="h3"
            isSubHeading={true}
          />
          {renderRichText(whatWeDidDescription)}
        </Section>
      )}

      {hasEffect && (
        <Section
          background="dark"
          fullWidth={false}
          noPadding={false}
          className="flex flex-col gap-8 justify-between"
          noTopPadding={true}
        >
          <Header
            title={t("caseDetail.effect.title")}
            subtitle={t("caseDetail.effect.subtitle")}
            style="light"
            type="h3"
            isSubHeading={true}
          />
          <ItemGrid cols={3}>
            {effectItems.map((step, index) => (
              <StepItem
                key={index}
                style="dark"
                amount={null}
                title={step.title ?? ""}
                data={step.data}
              />
            ))}
          </ItemGrid>
        </Section>
      )}

      {hasVideo && (
        <Section
          background="dark"
          fullWidth={false}
          noPadding={true}
          className="flex flex-col gap-8 justify-between pb-32"
        >
          <p className="text-red flex gap-2 uppercase tracking-[2px] text-[10px] font-semibold items-center">
            <span className="w-4 h-px bg-red" />
            {t("caseDetail.video.label")}
          </p>
          <div className="w-full aspect-video rounded-lg overflow-hidden border border-white/10">
            <iframe
              width="100%"
              height="100%"
              src={videoUrl}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            ></iframe>
          </div>
        </Section>
      )}

      <Section
        background="light"
        fullWidth={false}
        noPadding={true}
        className="flex flex-col gap-8 justify-between py-12"
      >
        <Header
          title={nextCase.client.name}
          subtitle={t("caseDetail.next.subtitle")}
          style="dark"
          type="h2"
          isSubHeading={true}
          noLine={true}
        />
        <Button
          text={t("caseDetail.next.button", { name: nextCase.button.title })}
          href={localizedPath(`/cases/${nextCase.button.slug}`, lang)}
          color="dark"
        ></Button>
      </Section>
    </div>
  );
}
