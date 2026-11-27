import Image from "next/image";
import Button from "@/app/src/components/UI/button";
import WordSlider from "@/app/src/components/UI/wordSlider";
import Header from "@/app/src/components/UI/header";
import Section from "@/app/src/components/UI/section";
import ItemGrid from "@/app/src/components/UI/itemGrid";
import CaseItem from "@/app/src/components/UI/caseItem";
import StepItem from "@/app/src/components/UI/stepItem";
import ProcessSteps from "@/app/src/components/UI/processSteps";
import PriceItem from "@/app/src/components/UI/priceItem";
import Icon from "@/app/src/components/UI/icon";
import RichText from "@/app/src/components/UI/richText";
import { getAllCases, getContactSettings, getPricingPlans } from "@/sanity/lib/queries";
import { toImage, toLinkValue, type Block } from "@/sanity/lib/pages";
import { getDictionary } from "@/lib/i18n/dictionary";
import { renderCopy } from "@/lib/i18n/copy";
import { resolveLink } from "@/lib/links";
import type { Locale } from "@/lib/i18n/config";

/**
 * Renders a page's blocks in order. Each block mirrors one of the original
 * hand-built sections, so built-in pages look exactly as before.
 */

type Contact = Awaited<ReturnType<typeof getContactSettings>>;
type Background = "light" | "dark" | "red";

type Ctx = {
  locale: Locale;
  contact: Contact;
  /** True when the block above has the same background (no double padding). */
  joinsPrevious: boolean;
  /** The first block of a page carries the page's h1. */
  isFirst: boolean;
};

type ButtonValue = { label?: string; link?: unknown };
type Item = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? v : "");
const list = (v: unknown): Item[] => (Array.isArray(v) ? (v as Item[]) : []);

/** href for a button, or undefined when it has no text or no destination. */
function buttonHref(button: unknown, ctx: Ctx) {
  const b = button as ButtonValue | undefined;
  const link = toLinkValue(b?.link);
  if (!b?.label || !link) return undefined;
  return { text: b.label, href: resolveLink(link, ctx.locale, ctx.contact) };
}

function backgroundOf(block: Block): Background {
  switch (block._type) {
    case "wordSliderBlock":
    case "ctaBlock":
      return "red";
    case "introBlock":
    case "cardsBlock":
    case "textBlock":
    case "imageBlock":
      return block.background === "light" ? "light" : "dark";
    default:
      return "dark";
  }
}

function BlockHeader({
  block,
  style,
  noLine,
  link,
}: {
  block: Block;
  style: "light" | "dark";
  noLine?: boolean;
  link?: { text: string; href: string };
}) {
  const label = str(block.label);
  const heading = str(block.heading);
  if (!label && !heading) return null;
  return link ? (
    <Header title={heading} subtitle={label} style={style} noLine={noLine} link={link.href} linkText={link.text} />
  ) : (
    <Header title={heading} subtitle={label} style={style} noLine={noLine} />
  );
}

// ---------------------------------------------------------------------------

function HeroBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const primary = buttonHref(block.primaryButton, ctx);
  const secondary = buttonHref(block.secondaryButton, ctx);
  const HeadingTag = ctx.isFirst ? "h1" : "h2";
  const heading = renderCopy(str(block.heading));
  const text = str(block.text);

  const buttons = (primary || secondary) && (
    <div className="flex max-sm:flex-col lg:gap-8 gap-2 md:items-center">
      {primary && (
        <Button text={primary.text} type="button" href={primary.href} className="max-md:w-full max-md:justify-center" />
      )}
      {secondary && <Button text={secondary.text} type="link" href={secondary.href} hasLine={true} />}
    </div>
  );

  if (block.size === "large") {
    const watermark = toImage(block.backgroundImage);
    return (
      <div
        className="overflow-hidden w-screen lg:h-screen h-[calc(100vh-5rem)] xl:px-20 lg:px-12 px-4 relative bg-gradient-hero bg-black flex flex-col gap-8 justify-center"
        id="hero"
      >
        {str(block.label) && (
          <p className="text-red uppercase font-semibold text-[11px] tracking-[2px] w-fit -mb-4">{str(block.label)}</p>
        )}
        <HeadingTag className="max-w-4xl text-white">{heading}</HeadingTag>
        {text && <p className="text-white/55 max-w-xl">{renderCopy(text)}</p>}
        {buttons}
        {watermark && (
          <Image
            src={watermark.src}
            className="absolute right-[-5%] top-[30%] -translate-y-1/2 opacity-5 w-2xl pointer-events-none"
            alt={watermark.alt}
            aria-hidden={watermark.alt ? undefined : true}
            width={150}
            height={150}
          />
        )}
      </div>
    );
  }

  return (
    <div className="md:px-18 px-4 md:py-40 py-28 pt-40 relative bg-gradient-hero-small bg-black" id="hero">
      <div className="max-w-6xl mx-auto w-full flex flex-col">
        {str(block.label) && (
          <p className="text-red uppercase font-semibold text-[11px] tracking-[2px] w-fit">{str(block.label)}</p>
        )}
        <HeadingTag className="max-w-4xl text-white flex flex-col">{heading}</HeadingTag>
        {text && <p className="text-white/55 max-w-xl">{renderCopy(text)}</p>}
        {buttons && <div className="mt-8">{buttons}</div>}
      </div>
    </div>
  );
}

function WordSliderBlock({ block }: { block: Block }) {
  const words = list(block.words).map((w) => str(w.text)).filter(Boolean);
  return words.length ? <WordSlider items={words} /> : null;
}

function IntroBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const light = block.background === "light";
  const figures = list(block.figures);
  const button = buttonHref(block.button, ctx);
  return (
    <Section
      background={light ? "light" : "dark"}
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
      className={`flex flex-col gap-10 ${light ? "" : "text-white"}`}
    >
      <BlockHeader block={block} style={light ? "dark" : "light"} />
      <div className="flex max-lg:flex-col gap-12 justify-between">
        {str(block.text) && (
          <RichText
            text={str(block.text)}
            className="max-w-lg"
            paragraphClassName={light ? "" : "text-white/55"}
          />
        )}
        {figures.length > 0 && (
          <div className="grid sm:grid-cols-2 grid-cols-1 gap-10 w-fit">
            {figures.map((figure, index) => (
              <div key={index} className="flex flex-col border-l-2 border-red pl-4">
                <h3 className="text-6xl!">{str(figure.value)}</h3>
                <p className={light ? "text-black/55" : "text-white/55"}>{str(figure.caption)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      {button && (
        <Button
          text={button.text}
          type="button"
          href={button.href}
          color="red"
          className="max-md:w-full max-md:justify-center"
        />
      )}
    </Section>
  );
}

async function CasesBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const allCases = await getAllCases(ctx.locale);
  const picked = list(block.cases)
    .map((ref) => allCases.find((c: { id?: string }) => c.id === (ref as { _ref?: string })._ref))
    .filter(Boolean);
  const cases = picked.length ? picked : allCases;
  const tall = block.layout === "tall";
  const link = buttonHref(block.link, ctx);
  const hasHeader = Boolean(str(block.label) || str(block.heading));

  return (
    <Section
      background="dark"
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
      className="flex flex-col gap-10"
    >
      {hasHeader && <BlockHeader block={block} style="light" link={link} />}
      <ItemGrid cols={tall ? 3 : 2} aspectRatio={tall ? "long" : undefined}>
        {cases.map((c: CaseCard) => (
          <CaseItem
            key={c.button.slug}
            locale={ctx.locale}
            slug={c.button.slug}
            title={c.button.title}
            category={c.project.type}
            description={c.brief.description}
            src={c.button.src}
            focalPoint={c.button.focalPoint}
          />
        ))}
      </ItemGrid>
    </Section>
  );
}

type CaseCard = {
  id?: string;
  button: { slug: string; title: string; src: string; focalPoint?: { x: number; y: number } };
  project: { type: string };
  brief: { description: string };
};

function CardsBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const light = block.background === "light";
  const columns = [2, 3, 4].includes(Number(block.columns)) ? (Number(block.columns) as 2 | 3 | 4) : 2;
  const button = buttonHref(block.button, ctx);
  return (
    <Section
      background={light ? "light" : "dark"}
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
      className="flex flex-col gap-10"
    >
      <BlockHeader block={block} style={light ? "dark" : "light"} noLine={!block.numbered} />
      <ItemGrid cols={columns}>
        {list(block.items).map((item, index) => (
          <StepItem
            key={index}
            style={light ? "light" : "dark"}
            icon={<Icon name={str(item.icon)} className="stroke-white" />}
            amount={block.numbered ? index + 1 : null}
            title={str(item.title)}
            description={str(item.text)}
          />
        ))}
      </ItemGrid>
      {button && (
        <Button
          text={button.text}
          type="button"
          href={button.href}
          color={light ? "dark" : "red"}
          className="max-md:w-full max-md:justify-center"
        />
      )}
    </Section>
  );
}

function FeatureCardsBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const cards = list(block.cards);
  return (
    <Section
      background="dark"
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
      className="flex flex-col md:gap-24 gap-8"
    >
      <div className="flex max-md:flex-col gap-4">
        <BlockHeader block={block} style="light" />
        {str(block.text) && (
          <div className="flex gap-12 justify-between text-white/55">
            <RichText text={str(block.text)} className="max-w-lg" />
          </div>
        )}
      </div>
      {cards.length > 0 && (
        <ItemGrid cols={cards.length === 1 ? 1 : 2}>
          {cards.map((card, index) => {
            const image = toImage(card.image);
            const keywords = list(card.keywords).map((k) => str(k.text)).filter(Boolean);
            return (
              <div
                key={index}
                className={`${card.color === "red" ? "bg-red" : "bg-gray"} flex flex-col md:p-16 p-8 items-center`}
              >
                {image && (
                  <Image src={image.src} alt={image.alt} width={100} height={100} className="pb-4" />
                )}
                <h4 className="text-white">{str(card.title)}</h4>
                {keywords.length > 0 && (
                  <ul className="flex flex-wrap justify-center gap-1 text-white/65">
                    {keywords.flatMap((keyword, i) => [
                      ...(i > 0
                        ? [
                            <li key={`dot-${i}`} className="mx-1" aria-hidden="true">
                              &bull;
                            </li>,
                          ]
                        : []),
                      <li key={i}>{keyword}</li>,
                    ])}
                  </ul>
                )}
              </div>
            );
          })}
        </ItemGrid>
      )}
    </Section>
  );
}

function TimelineBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const stepLabel = str(block.stepLabel) || "{n}";
  const steps = list(block.steps).map((step, index) => ({
    step: stepLabel.replace("{n}", String(index + 1).padStart(2, "0")),
    title: str(step.title),
    description: str(step.text),
  }));
  return (
    <Section
      className="text-white flex-col flex gap-8"
      background="dark"
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
    >
      <BlockHeader block={block} style="light" />
      <ProcessSteps steps={steps} />
    </Section>
  );
}

async function PricingBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const plans = await getPricingPlans(ctx.locale);
  const button = buttonHref(block.button, ctx);
  return (
    <Section
      className="text-white flex-col flex gap-8"
      background="dark"
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
    >
      <div className="flex flex-col gap-4">
        <BlockHeader block={block} style="light" />
        {str(block.text) && <p className="text-white/55 max-w-xl">{renderCopy(str(block.text))}</p>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan: Parameters<typeof PriceItem>[0] & { _id?: string }, index: number) => (
          <PriceItem
            key={plan._id ?? index}
            {...plan}
            ctaText={button?.text ?? ""}
            ctaHref={button?.href ?? ""}
          />
        ))}
      </div>
    </Section>
  );
}

async function ContactBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const t = await getDictionary(ctx.locale);
  const { contact } = ctx;
  const button = buttonHref(block.button, ctx);
  const row = "flex flex-col gap-1 border-b border-white/15 pb-4";
  const label = "text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit";
  const linkClass = "hover:text-red transition-all duration-300 w-fit";

  return (
    <Section
      className="text-white flex-col flex gap-8"
      background="dark"
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
    >
      {(str(block.heading) || str(block.text)) && (
        <div className="max-w-3xl flex flex-col gap-2">
          {str(block.heading) && <h3>{str(block.heading)}</h3>}
          {str(block.text) && <p className="text-white/55 max-w-xl">{renderCopy(str(block.text))}</p>}
        </div>
      )}

      <ul className="flex flex-col gap-6 max-w-xl">
        <li className={row}>
          <span className={label}>{str(block.emailLabel)}</span>
          <a className={linkClass} href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </li>
        <li className={row}>
          <span className={label}>{str(block.locationLabel)}</span>
          <a className={linkClass} href={contact.locationUrl} target="_blank" rel="noopener noreferrer">
            {contact.location}
          </a>
        </li>
        <li className={row}>
          <span className={label}>{str(block.responseTimeLabel)}</span>
          <p>{contact.responseTime}</p>
        </li>
        <li className={row}>
          <span className={label}>{str(block.socialLabel)}</span>
          <div>
            <a className={linkClass} href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer">
              {t("social.linkedin")}
            </a>
            <span className="mx-2">|</span>
            <a className={linkClass} href={contact.instagramUrl} target="_blank" rel="noopener noreferrer">
              {t("social.instagram")}
            </a>
          </div>
        </li>
      </ul>
      {button && (
        <Button
          text={button.text}
          type="button"
          href={button.href}
          color="light"
          className="max-md:w-full max-md:justify-center"
        />
      )}
    </Section>
  );
}

function CtaBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const button = buttonHref(block.button, ctx);
  return (
    <Section
      className={`text-white flex-col flex gap-8 ${block.align === "left" ? "" : "md:items-center"}`}
      background="red"
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
    >
      {str(block.heading) && <h2>{renderCopy(str(block.heading))}</h2>}
      {str(block.text) && <p>{renderCopy(str(block.text))}</p>}
      {button && (
        <Button
          text={button.text}
          type="button"
          href={button.href}
          color="light"
          className="max-md:w-full max-md:justify-center"
        />
      )}
    </Section>
  );
}

function TextBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const light = block.background === "light";
  const button = buttonHref(block.button, ctx);
  return (
    <Section
      background={light ? "light" : "dark"}
      fullWidth={false}
      noTopPadding={ctx.joinsPrevious}
      className={`flex flex-col gap-8 ${light ? "" : "text-white"}`}
    >
      <BlockHeader block={block} style={light ? "dark" : "light"} />
      {str(block.text) && (
        <RichText
          text={str(block.text)}
          className="max-w-2xl"
          paragraphClassName={light ? "text-black/70" : "text-white/55"}
        />
      )}
      {button && (
        <Button
          text={button.text}
          type="button"
          href={button.href}
          color={light ? "dark" : "red"}
          className="max-md:w-full max-md:justify-center"
        />
      )}
    </Section>
  );
}

function ImageBlock({ block, ctx }: { block: Block; ctx: Ctx }) {
  const image = toImage(block.image);
  if (!image) return null;
  const light = block.background === "light";
  return (
    <Section background={light ? "light" : "dark"} fullWidth={false} noTopPadding={ctx.joinsPrevious}>
      <figure className="flex flex-col gap-3">
        <Image
          src={image.src}
          alt={image.alt}
          width={1600}
          height={900}
          sizes="(max-width: 1200px) 100vw, 1152px"
          quality={90}
          className="w-full h-auto bg-gray"
          style={{
            objectPosition: image.focalPoint
              ? `${image.focalPoint.x * 100}% ${image.focalPoint.y * 100}%`
              : "center",
          }}
        />
        {str(block.caption) && (
          <figcaption className={`text-sm ${light ? "text-black/55" : "text-white/55"}`}>
            {str(block.caption)}
          </figcaption>
        )}
      </figure>
    </Section>
  );
}

const BLOCKS: Record<string, (props: { block: Block; ctx: Ctx }) => React.ReactNode> = {
  heroBlock: HeroBlock,
  wordSliderBlock: WordSliderBlock,
  introBlock: IntroBlock,
  casesBlock: CasesBlock,
  cardsBlock: CardsBlock,
  featureCardsBlock: FeatureCardsBlock,
  timelineBlock: TimelineBlock,
  pricingBlock: PricingBlock,
  contactBlock: ContactBlock,
  ctaBlock: CtaBlock,
  textBlock: TextBlock,
  imageBlock: ImageBlock,
};

export default async function PageBlocks({ blocks, locale }: { blocks: Block[]; locale: Locale }) {
  const contact = await getContactSettings(locale);
  const known = blocks.filter((block) => block._type in BLOCKS);

  return (
    <div>
      {known.map((block, index) => {
        const Component = BLOCKS[block._type];
        const ctx: Ctx = {
          locale,
          contact,
          isFirst: index === 0,
          joinsPrevious: index > 0 && backgroundOf(known[index - 1]) === backgroundOf(block) && block._type !== "heroBlock",
        };
        return <Component key={block._key ?? index} block={block} ctx={ctx} />;
      })}
    </div>
  );
}
