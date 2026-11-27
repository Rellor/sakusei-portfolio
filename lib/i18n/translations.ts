/**
 * Every piece of page text on the site, organised the way an editor sees it in
 * Sanity: one document per page, split into sections in the order they appear
 * on screen.
 *
 * These values are the DEFAULTS. Whatever is filled in in Sanity wins, so the
 * site still renders correctly with an empty or unreachable CMS. To add new
 * text: add an entry here, use it in the page, then run
 * `node --env-file=.env.local scripts/sync-page-content.mjs` so it shows up
 * (pre-filled) in the studio.
 *
 * Formatting available inside any text:
 *   [text]   -> rendered in the brand red
 *   **text** -> rendered bold
 *   {name}   -> replaced with a value passed at render time
 */

import type { IconName } from '../icons'

export type LocalizedValue = { nl: string; en: string }

export type TextEntry = {
  kind?: 'text'
  key: string
  /** Human readable label shown to the editor in Sanity. */
  label: string
  /** Extra hint shown under the label in Sanity. */
  help?: string
  nl: string
  en: string
  /** Renders as a multi-line textarea in the studio. */
  multiline?: boolean
}

export type ListField = {
  name: string
  label: string
  /** `icon` renders as a dropdown of icons instead of a text input. */
  type?: 'text' | 'longText' | 'icon'
}

export type ListItem = Record<string, LocalizedValue | IconName>

/** A list the editor can add to, remove from and drag to reorder. */
export type ListEntry = {
  kind: 'list'
  key: string
  label: string
  help?: string
  /** What one item is called, e.g. "Step". Used for "Add step"-style labels. */
  itemLabel: string
  fields: ListField[]
  items: ListItem[]
}

/** Where a button goes. Pages are site paths without the language prefix. */
export type LinkValue =
  | { kind: 'page'; page: string }
  | { kind: 'booking' }
  | { kind: 'email' }
  | { kind: 'url'; url: string }

/** A button destination the editor can change. */
export type LinkEntry = {
  kind: 'link'
  key: string
  label: string
  help?: string
  link: LinkValue
}

/** An uploadable image. An empty `src` default means "use the built-in artwork". */
export type ImageEntry = {
  kind: 'image'
  key: string
  label: string
  help?: string
  src: string
  alt: LocalizedValue
}

export type Entry = TextEntry | ListEntry | LinkEntry | ImageEntry

export type PageSection = {
  name: string
  title: string
  help?: string
  /** Adds a "Show this section" switch for the editor. */
  hideable?: boolean
  entries: Entry[]
}

export type PageGroup = {
  /** Sanity document type and id of the singleton holding this text. */
  docType: string
  title: string
  help?: string
  /** Page shown in the studio preview. `null` = no preview. */
  previewPath: string | null
  sections: PageSection[]
}

const isList = (entry: Entry): entry is ListEntry => entry.kind === 'list'
const isLink = (entry: Entry): entry is LinkEntry => entry.kind === 'link'
const isImage = (entry: Entry): entry is ImageEntry => entry.kind === 'image'
const isText = (entry: Entry): entry is TextEntry => !entry.kind || entry.kind === 'text'

/** The pages a button can link to. */
export const sitePages = [
  { title: 'Homepage', value: '/' },
  { title: 'Cases', value: '/cases' },
  { title: 'Process & pricing', value: '/process-and-pricing' },
  { title: 'About us', value: '/about' },
  { title: 'Contact', value: '/contact' },
]

const page = (path: string): LinkValue => ({ kind: 'page', page: path })
const BOOKING: LinkValue = { kind: 'booking' }

const buttonLink = (key: string, link: LinkValue, label = 'Button goes to'): LinkEntry => ({
  kind: 'link',
  key,
  label,
  link,
})

const meta = (prefix: string, nl: LocalizedValue, description: LocalizedValue): PageSection => ({
  name: 'seo',
  title: 'Google & sharing',
  help: 'How this page shows up in Google and when the link is shared. Not visible on the page itself.',
  entries: [
    { key: `${prefix}.meta.title`, label: 'Browser tab title', ...nl },
    {
      key: `${prefix}.meta.description`,
      label: 'Google description',
      help: 'One or two sentences, about 150 characters.',
      multiline: true,
      ...description,
    },
  ],
})

const closingBanner = (
  prefix: string,
  title: LocalizedValue,
  description: LocalizedValue,
  button: LocalizedValue
): PageSection => ({
  name: 'cta',
  title: 'Red banner at the bottom',
  help: 'The red block at the end of the page.',
  hideable: true,
  entries: [
    { key: `${prefix}.cta.title`, label: 'Heading', ...title },
    { key: `${prefix}.cta.description`, label: 'Text', multiline: true, ...description },
    { key: `${prefix}.cta.button`, label: 'Button text', ...button },
    buttonLink(`${prefix}.cta.link`, BOOKING),
  ],
})

const words = (pairs: [string, string][]): ListItem[] =>
  pairs.map(([nl, en]) => ({ text: { nl, en } }))

export const pageGroups: PageGroup[] = [
  {
    docType: 'homepage',
    title: 'Homepage',
    previewPath: '/',
    sections: [
      {
        name: 'hero',
        title: 'Top of the page',
        help: 'The large black block visitors see first.',
        entries: [
          {
            key: 'home.hero.title',
            label: 'Big heading',
            help: 'Put a word between [square brackets] to make it red.',
            multiline: true,
            nl: 'Wanneer passie strategie ontmoet valt [niemand] meer onopgemerkt.',
            en: 'When passion meets strategy, [no one] goes unnoticed.',
          },
          {
            key: 'home.hero.description',
            label: 'Text under the heading',
            multiline: true,
            nl: 'Sakusei vertaalt de identiteit en het verhaal van uw bedrijf naar cinematische videocontent die raakt, blijft hangen en vertrouwen opbouwt.',
            en: 'Sakusei turns your company identity and story into cinematic video content that resonates, sticks and builds trust.',
          },
          { key: 'home.hero.ctaPrimary', label: 'Red button text', nl: 'Plan een gesprek', en: 'Book a call' },
          buttonLink('home.hero.ctaPrimaryLink', page('/contact'), 'Red button goes to'),
          { key: 'home.hero.ctaSecondary', label: 'Text link text', nl: 'Bekijk cases', en: 'View cases' },
          buttonLink('home.hero.ctaSecondaryLink', page('/cases'), 'Text link goes to'),
          {
            kind: 'image',
            key: 'home.hero.watermark',
            label: 'Faint background artwork',
            help: 'The large, almost transparent logo on the right. A transparent PNG or SVG works best.',
            src: '/visual.svg',
            alt: { nl: '', en: '' },
          },
        ],
      },
      {
        name: 'marquee',
        title: 'Scrolling red banner',
        help: 'The words that slide past under the top block.',
        hideable: true,
        entries: [
          {
            kind: 'list',
            key: 'home.marquee',
            label: 'Words',
            itemLabel: 'Word',
            fields: [{ name: 'text', label: 'Word' }],
            items: words([
              ['Videoproductie', 'Video production'],
              ['Brand Films', 'Brand films'],
              ['Marketing Strategie', 'Marketing strategy'],
              ['Cinematisch', 'Cinematic'],
              ['Storytelling', 'Storytelling'],
              ['Social Content', 'Social content'],
              ['Vakmanschap', 'Craftsmanship'],
            ]),
          },
        ],
      },
      {
        name: 'about',
        title: 'About Sakusei',
        hideable: true,
        entries: [
          { key: 'home.about.subtitle', label: 'Small red label', nl: 'Over Sakusei', en: 'About Sakusei' },
          {
            key: 'home.about.title',
            label: 'Heading',
            nl: 'Moderne visuals. Japanse precisie.',
            en: 'Modern visuals. Japanese precision.',
          },
          {
            key: 'home.about.paragraph1',
            label: 'Paragraph 1',
            help: 'Put words between **double asterisks** to make them bold.',
            multiline: true,
            nl: 'Wij zijn Sakusei, een videoproductiebedrijf gebaseerd in Purmerend, **gedreven** door vakmanschap en het streven naar de pure creatieve energie van het hier-en-nu.',
            en: 'We are Sakusei, a video production company based in Purmerend, **driven** by craftsmanship and the pursuit of the pure creative energy of the here and now.',
          },
          {
            key: 'home.about.paragraph2',
            label: 'Paragraph 2',
            multiline: true,
            nl: 'Van concept tot montage regelen wij alles. U hoeft zich geen zorgen te maken over script of techniek. Wij zorgen voor het topresultaat.',
            en: 'From concept to edit, we handle everything. No need to worry about scripts or technical details. We deliver the result.',
          },
          {
            kind: 'list',
            key: 'home.stats',
            label: 'Key figures',
            help: 'The big numbers next to the text. Four fit best.',
            itemLabel: 'Figure',
            fields: [
              { name: 'value', label: 'Big figure (e.g. 4K)' },
              { name: 'description', label: 'Caption' },
            ],
            items: [
              { value: { nl: '100%', en: '100%' }, description: { nl: 'Van A tot Z geregeld', en: 'Handled from A to Z' } },
              { value: { nl: '∞', en: '∞' }, description: { nl: 'Enso — oneindige creativiteit', en: 'Enso — infinite creativity' } },
              { value: { nl: '4K', en: '4K' }, description: { nl: 'Cinematische kwaliteit', en: 'Cinematic quality' } },
              { value: { nl: '↑3×', en: '↑3×' }, description: { nl: 'Gemiddelde conversie groei', en: 'Average conversion growth' } },
            ],
          },
          { key: 'home.about.cta', label: 'Button text', nl: 'Leer ons kennen', en: 'Get to know us' },
          buttonLink('home.about.link', page('/about')),
        ],
      },
      {
        name: 'cases',
        title: 'Selected cases',
        help: 'The black block with case photos.',
        hideable: true,
        entries: [
          { key: 'home.cases.subtitle', label: 'Small red label', nl: 'Ons werk', en: 'Our work' },
          { key: 'home.cases.title', label: 'Heading', nl: 'Geselecteerde cases', en: 'Selected cases' },
          { key: 'home.cases.link', label: 'Link text', nl: 'Alle cases', en: 'All cases' },
          buttonLink('home.cases.linkTarget', page('/cases'), 'Link goes to'),
        ],
      },
      {
        name: 'process',
        title: 'How it works',
        hideable: true,
        entries: [
          { key: 'home.process.subtitle', label: 'Small red label', nl: 'Hoe het werkt', en: 'How it works' },
          { key: 'home.process.title', label: 'Heading', nl: 'Van idee tot impact.', en: 'From idea to impact.' },
          {
            kind: 'list',
            key: 'home.process.steps',
            label: 'Steps',
            help: 'Numbered automatically in this order. Four fit best on one row.',
            itemLabel: 'Step',
            fields: [
              { name: 'icon', label: 'Icon', type: 'icon' },
              { name: 'title', label: 'Title' },
              { name: 'description', label: 'Text', type: 'longText' },
            ],
            items: [
              {
                icon: 'handshake',
                title: { nl: 'Kennismaking', en: 'Introduction' },
                description: {
                  nl: 'We leren uw merk, doelen en doelgroep kennen. Geen standaard aanpak — elk project begint uniek.',
                  en: 'We get to know your brand, goals and audience. No template approach — every project starts unique.',
                },
              },
              {
                icon: 'lightbulb',
                title: { nl: 'Concept', en: 'Concept' },
                description: {
                  nl: 'Script, storyboard en strategie — wij regelen alles zodat u zich kunt focussen op uw bedrijf.',
                  en: 'Script, storyboard and strategy — we handle it all so you can focus on your business.',
                },
              },
              {
                icon: 'switchCamera',
                title: { nl: 'Productie', en: 'Production' },
                description: {
                  nl: 'Professionele opname met cinematische apparatuur. Van locatie tot licht — wij zorgen voor de perfecte shot.',
                  en: 'Professional filming with cinematic equipment. From location to lighting — we get the perfect shot.',
                },
              },
              {
                icon: 'check',
                title: { nl: 'Oplevering', en: 'Delivery' },
                description: {
                  nl: 'Professionele montage, grading en muziek. Klaar voor publicatie op alle platforms die voor u relevant zijn.',
                  en: 'Professional editing, grading and music. Ready to publish on every platform that matters to you.',
                },
              },
            ],
          },
          {
            key: 'home.process.cta',
            label: 'Button text',
            nl: 'Bekijk volledig proces & prijzen',
            en: 'See the full process & pricing',
          },
          buttonLink('home.process.link', page('/process-and-pricing')),
        ],
      },
      closingBanner(
        'home',
        { nl: 'Klaar om op te vallen?', en: 'Ready to stand out?' },
        {
          nl: 'Plan vrijblijvend een kennismakingsgesprek. Wij luisteren, denken mee en maken het zichtbaar.',
          en: 'Book a no-obligation intro call. We listen, we think along, and we make it visible.',
        },
        { nl: 'Neem contact op', en: 'Get in touch' }
      ),
      meta(
        'home',
        { nl: 'Home', en: 'Home' },
        {
          nl: 'Sakusei vertaalt de identiteit en het verhaal van uw bedrijf naar cinematische videocontent die raakt, blijft hangen en vertrouwen opbouwt.',
          en: 'Sakusei turns your company identity and story into cinematic video content that resonates, sticks and builds trust.',
        }
      ),
    ],
  },

  {
    docType: 'aboutPage',
    title: 'About us',
    previewPath: '/about',
    sections: [
      {
        name: 'hero',
        title: 'Top of the page',
        entries: [
          { key: 'about.hero.subtitle', label: 'Small red label', nl: 'Over Sakusei', en: 'About Sakusei' },
          {
            key: 'about.hero.title',
            label: 'Big heading',
            help: 'Put a word between [square brackets] to make it red.',
            nl: 'Passie. Precisie. [Perfectie.]',
            en: 'Passion. Precision. [Perfection.]',
          },
          {
            key: 'about.hero.description',
            label: 'Text under the heading',
            multiline: true,
            nl: 'Sakusei is een videoproductiestudio gebaseerd in Purmerend. Wij geloven dat elk bedrijf een verhaal heeft dat het verdient om verteld te worden — cinematisch, authentiek en memorabel.',
            en: 'Sakusei is a video production studio based in Purmerend. We believe every company has a story worth telling — cinematic, authentic and memorable.',
          },
        ],
      },
      {
        name: 'values',
        title: 'Our values',
        hideable: true,
        entries: [
          { key: 'about.values.subtitle', label: 'Small red label', nl: 'Onze waarden', en: 'Our values' },
          { key: 'about.values.title', label: 'Heading', nl: 'Wat ons drijft.', en: 'What drives us.' },
          {
            kind: 'list',
            key: 'about.values',
            label: 'Values',
            help: 'Shown two per row.',
            itemLabel: 'Value',
            fields: [
              { name: 'icon', label: 'Icon', type: 'icon' },
              { name: 'title', label: 'Title' },
              { name: 'description', label: 'Text', type: 'longText' },
            ],
            items: [
              {
                icon: 'handshake',
                title: { nl: 'Kennismaking', en: 'Introduction' },
                description: {
                  nl: 'We leren uw merk, doelen en doelgroep kennen.',
                  en: 'We get to know your brand, goals and audience.',
                },
              },
              {
                icon: 'lightbulb',
                title: { nl: 'Concept', en: 'Concept' },
                description: {
                  nl: 'Script, storyboard en strategie — wij regelen alles zodat u zich kunt focussen op uw bedrijf.',
                  en: 'Script, storyboard and strategy — we handle it all so you can focus on your business.',
                },
              },
              {
                icon: 'switchCamera',
                title: { nl: 'Productie', en: 'Production' },
                description: {
                  nl: 'Professionele opname met cinematische apparatuur. Van locatie tot licht — wij zorgen voor de perfecte shot.',
                  en: 'Professional filming with cinematic equipment. From location to lighting — we get the perfect shot.',
                },
              },
              {
                icon: 'check',
                title: { nl: 'Oplevering', en: 'Delivery' },
                description: {
                  nl: 'Professionele montage, grading en muziek. Klaar voor publicatie op alle platforms die voor u relevant zijn.',
                  en: 'Professional editing, grading and music. Ready to publish on every platform that matters to you.',
                },
              },
            ],
          },
        ],
      },
      {
        name: 'enso',
        title: 'The Enso story',
        help: 'The black block with the camera lens and Enso cards.',
        hideable: true,
        entries: [
          { key: 'about.enso.subtitle', label: 'Small red label', nl: 'Japanse filosofie', en: 'Japanese philosophy' },
          { key: 'about.enso.title', label: 'Heading', nl: 'De Enso achter Sakusei', en: 'The Enso behind Sakusei' },
          {
            key: 'about.enso.paragraph1',
            label: 'Paragraph 1',
            multiline: true,
            nl: 'Het Enso-symbool — de Japanse cirkel — staat centraal in onze identiteit. Het symboliseert oneindigheid, onvolmaaktheid (wabi-sabi) en de pure creatieve energie van het hier-en-nu.',
            en: 'The Enso symbol — the Japanese circle — sits at the heart of our identity. It stands for infinity, imperfection (wabi-sabi) and the pure creative energy of the here and now.',
          },
          {
            key: 'about.enso.paragraph2',
            label: 'Paragraph 2',
            multiline: true,
            nl: 'Onze cameralens vormt de andere helft van wie wij zijn: vakmanschap, kerndienstverlening en passie voor het vak. Samen vertellen ze het verhaal van Sakusei Studio.',
            en: 'Our camera lens forms the other half of who we are: craftsmanship, core service and a passion for the craft. Together they tell the story of Sakusei Studio.',
          },
          {
            kind: 'image',
            key: 'about.lens.image',
            label: 'Grey card: icon',
            help: 'A white icon on a transparent background works best (SVG or PNG).',
            src: '/cameraLens.svg',
            alt: { nl: 'Cameralens', en: 'Camera lens' },
          },
          { key: 'about.lens.title', label: 'Grey card: title', nl: 'Cameralens', en: 'Camera lens' },
          {
            kind: 'list',
            key: 'about.lens.tags',
            label: 'Grey card: keywords',
            help: 'Shown in one line, separated by dots. Three fit best.',
            itemLabel: 'Keyword',
            fields: [{ name: 'text', label: 'Keyword' }],
            items: words([
              ['Video', 'Video'],
              ['Vakmanschap', 'Craftsmanship'],
              ['Passie', 'Passion'],
            ]),
          },
          {
            kind: 'image',
            key: 'about.enso.image',
            label: 'Red card: icon',
            help: 'A white icon on a transparent background works best (SVG or PNG).',
            src: '/ensoIcon.svg',
            alt: { nl: 'Enso', en: 'Enso' },
          },
          { key: 'about.enso.cardTitle', label: 'Red card: title', nl: 'Enso (円相)', en: 'Enso (円相)' },
          {
            kind: 'list',
            key: 'about.enso.tags',
            label: 'Red card: keywords',
            help: 'Shown in one line, separated by dots. Three fit best.',
            itemLabel: 'Keyword',
            fields: [{ name: 'text', label: 'Keyword' }],
            items: words([
              ['Perfectie', 'Perfection'],
              ['Oneindigheid', 'Infinity'],
              ['Wabi-sabi', 'Wabi-sabi'],
            ]),
          },
        ],
      },
      closingBanner(
        'about',
        { nl: 'Laten we kennismaken.', en: "Let's get acquainted." },
        {
          nl: 'Plan een vrijblijvend gesprek en ontdek wat Sakusei voor uw merk kan betekenen.',
          en: 'Book a no-obligation call and discover what Sakusei can do for your brand.',
        },
        { nl: 'Contact opnemen', en: 'Get in touch' }
      ),
      meta(
        'about',
        { nl: 'Over Ons', en: 'About Us' },
        {
          nl: 'Leer Sakusei Studio kennen. Wij combineren Japanse filosofie met cinematisch vakmanschap om merken te laten opvallen.',
          en: 'Get to know Sakusei Studio. We combine Japanese philosophy with cinematic craftsmanship to make brands stand out.',
        }
      ),
    ],
  },

  {
    docType: 'casesPage',
    title: 'Cases overview',
    help: 'The text around the case grid. The cases themselves are edited under "Cases" in the main menu.',
    previewPath: '/cases',
    sections: [
      {
        name: 'hero',
        title: 'Top of the page',
        entries: [
          { key: 'cases.hero.subtitle', label: 'Small red label', nl: 'Ons werk', en: 'Our work' },
          {
            key: 'cases.hero.title',
            label: 'Big heading',
            help: 'Put a word between [square brackets] to make it red.',
            nl: 'Geselecteerde [Cases.]',
            en: 'Selected [Cases.]',
          },
          {
            key: 'cases.hero.description',
            label: 'Text under the heading',
            multiline: true,
            nl: 'Elk project is een verhaal. Hieronder ziet u hoe wij de passie achter uiteenlopende merken vertalen naar visuals die blijven hangen.',
            en: 'Every project is a story. Below you can see how we translate the passion behind a range of brands into visuals that stick.',
          },
        ],
      },
      closingBanner(
        'cases',
        { nl: 'Uw project hier?', en: 'Your project here?' },
        { nl: 'Laten we samen iets maken waar u trots op bent.', en: "Let's make something you'll be proud of." },
        { nl: 'Start een project', en: 'Start a project' }
      ),
      meta(
        'cases',
        { nl: 'Cases', en: 'Cases' },
        {
          nl: 'Bekijk geselecteerde videoproductie-cases van Sakusei Studio. Van brand films tot social content — elk project is een verhaal.',
          en: 'Browse selected video production cases by Sakusei Studio. From brand films to social content — every project is a story.',
        }
      ),
    ],
  },

  {
    docType: 'caseDetailPage',
    title: 'Case page (shared text)',
    help: 'Headings and labels that appear on every case page. The story, photos and video of each case are edited under "Cases".',
    previewPath: 'firstCase',
    sections: [
      {
        name: 'top',
        title: 'Top of the page',
        entries: [
          { key: 'caseDetail.back', label: 'Back link', nl: 'Terug naar cases', en: 'Back to cases' },
          { key: 'caseDetail.meta.type', label: 'Fact label: type', nl: 'Type', en: 'Type' },
          { key: 'caseDetail.meta.year', label: 'Fact label: year', nl: 'Jaar', en: 'Year' },
          { key: 'caseDetail.meta.duration', label: 'Fact label: duration', nl: 'Duur', en: 'Duration' },
          { key: 'caseDetail.meta.platforms', label: 'Fact label: platforms', nl: 'Platformen', en: 'Platforms' },
        ],
      },
      {
        name: 'sections',
        title: 'Section headings',
        entries: [
          { key: 'caseDetail.brief.subtitle', label: 'Brief: small red label', nl: 'De opdracht', en: 'The brief' },
          { key: 'caseDetail.brief.title', label: 'Brief: heading', nl: 'Wat de klant wilde.', en: 'What the client wanted.' },
          { key: 'caseDetail.gallery.label', label: 'Photos: label', nl: 'Sfeerimpressie', en: 'Impression' },
          {
            key: 'caseDetail.process.subtitle',
            label: 'Process: small red label',
            nl: 'Hoe we dit hebben aangepakt',
            en: 'How we approached this',
          },
          { key: 'caseDetail.process.title', label: 'Process: heading', nl: 'Het proces.', en: 'The process.' },
          { key: 'caseDetail.approach.subtitle', label: 'What we did: small red label', nl: 'Onze aanpak', en: 'Our approach' },
          { key: 'caseDetail.approach.title', label: 'What we did: heading', nl: 'Wat we hebben gedaan.', en: 'What we did.' },
          { key: 'caseDetail.effect.subtitle', label: 'Results: small red label', nl: 'resultaten', en: 'results' },
          { key: 'caseDetail.effect.title', label: 'Results: heading', nl: 'Het effect.', en: 'The impact.' },
          { key: 'caseDetail.video.label', label: 'Video: label', nl: 'Bekijk het eindresultaat.', en: 'Watch the final result.' },
        ],
      },
      {
        name: 'next',
        title: 'Next case (bottom of the page)',
        entries: [
          { key: 'caseDetail.next.subtitle', label: 'Small red label', nl: 'Volgende case', en: 'Next case' },
          {
            key: 'caseDetail.next.button',
            label: 'Button text',
            help: '{name} is replaced with the name of the next case — leave it in.',
            nl: 'Bekijk {name}',
            en: 'View {name}',
          },
        ],
      },
    ],
  },

  {
    docType: 'pricingPage',
    title: 'Process & pricing',
    help: 'The text on the pricing page. The packages themselves are edited under "Pricing plans" in the main menu.',
    previewPath: '/process-and-pricing',
    sections: [
      {
        name: 'hero',
        title: 'Top of the page',
        entries: [
          { key: 'pricing.hero.subtitle', label: 'Small red label', nl: 'Hoe we werken', en: 'How we work' },
          {
            key: 'pricing.hero.title',
            label: 'Big heading',
            help: 'Put a word between [square brackets] to make it red.',
            nl: 'Proces & [Prijzen.]',
            en: 'Process & [Pricing.]',
          },
          {
            key: 'pricing.hero.description',
            label: 'Text under the heading',
            multiline: true,
            nl: 'Transparant, persoonlijk en altijd op maat. Wij geloven in heldere communicatie en eerlijke prijzen voor uitzonderlijke kwaliteit.',
            en: 'Transparent, personal and always tailored. We believe in clear communication and fair pricing for exceptional quality.',
          },
        ],
      },
      {
        name: 'process',
        title: 'Our process (timeline)',
        hideable: true,
        entries: [
          { key: 'pricing.process.subtitle', label: 'Small red label', nl: 'Ons werkproces', en: 'Our process' },
          { key: 'pricing.process.title', label: 'Heading', nl: 'Van gesprek tot scherm.', en: 'From conversation to screen.' },
          {
            key: 'pricing.steps.label',
            label: 'Step number label',
            help: '{n} is replaced with the step number (01, 02 …) — leave it in.',
            nl: 'Stap {n}',
            en: 'Step {n}',
          },
          {
            kind: 'list',
            key: 'pricing.steps',
            label: 'Steps',
            help: 'Numbered automatically in this order.',
            itemLabel: 'Step',
            fields: [
              { name: 'title', label: 'Title' },
              { name: 'description', label: 'Text', type: 'longText' },
            ],
            items: [
              {
                title: { nl: 'Kennismaking & intake', en: 'Introduction & intake' },
                description: {
                  nl: 'We plannen een vrijblijvend gesprek - telefonisch of op locatie. We leren uw merk, uw doelen en doelgroep kennen. Geen standaard intake maar een echt gesprek die de basis legt voor onze samenwerking.',
                  en: 'We schedule a no-obligation conversation — by phone or on location. We get to know your brand, your goals and your audience. Not a standard intake, but a real conversation that lays the groundwork for working together.',
                },
              },
              {
                title: { nl: 'Concept & Strategie', en: 'Concept & strategy' },
                description: {
                  nl: 'Wij ontwikkelen een creatief concept op basis van uw verhaal. Script, storyboard, locatiescouting, styling — alles wordt in detail uitgewerkt. U krijgt een helder plan voorgelegd vóórdat we één shot doen.',
                  en: 'We develop a creative concept based on your story. Script, storyboard, location scouting, styling — everything worked out in detail. You get a clear plan before we shoot a single frame.',
                },
              },
              {
                title: { nl: 'Productie', en: 'Production' },
                description: {
                  nl: 'Filmdagen met professionele camera-apparatuur, waarbij wij het volledige technische traject uit handen nemen. Van belichting en camera tot geluid. Alles wordt zorgvuldig verzorgd met de juiste gear en expertise. Zo kunt u zich volledig richten op uw rol, terwijl wij zorgen voor een soepel draaiende productie en het eindresultaat.',
                  en: 'Filming days with professional camera equipment, with the entire technical side taken off your hands. From lighting and camera to sound. Everything is handled carefully with the right gear and expertise, so you can focus entirely on your role while we take care of a smooth production and the final result.',
                },
              },
              {
                title: { nl: 'Post - productie', en: 'Post-production' },
                description: {
                  nl: 'Professionele montage, kleurcorrectie, muziek en motion graphics. U ontvangt een concept-edit voor feedback. Twee rondes revisie zijn altijd inbegrepen.',
                  en: 'Professional editing, colour grading, music and motion graphics. You receive a draft edit for feedback. Two rounds of revisions are always included.',
                },
              },
              {
                title: { nl: 'Oplevering & Distributie', en: 'Delivery & distribution' },
                description: {
                  nl: "U ontvangt de video's in alle benodigde formaten — klaar voor YouTube, Instagram, LinkedIn of uw website. Op aanvraag adviseren wij ook over distributiestrategie en advertentie-inzet.",
                  en: 'You receive the videos in every format you need — ready for YouTube, Instagram, LinkedIn or your website. On request we also advise on distribution strategy and paid advertising.',
                },
              },
            ],
          },
        ],
      },
      {
        name: 'plans',
        title: 'Packages',
        help: 'The heading above the price cards. The cards themselves are under "Pricing plans" in the main menu.',
        hideable: true,
        entries: [
          { key: 'pricing.plans.subtitle', label: 'Small red label', nl: 'Transparante prijzen', en: 'Transparent pricing' },
          { key: 'pricing.plans.title', label: 'Heading', nl: 'KIES UW PAKKET', en: 'CHOOSE YOUR PACKAGE' },
          {
            key: 'pricing.plans.description',
            label: 'Text under the heading',
            multiline: true,
            nl: 'Alle pakketten inclusief concept, productie en post-productie. Prijzen exclusief BTW. Maatwerk is altijd mogelijk.',
            en: 'All packages include concept, production and post-production. Prices exclude VAT. Custom work is always possible.',
          },
          {
            key: 'pricing.card.button',
            label: 'Button text on each price card',
            nl: 'Plan een kennismaking',
            en: 'Book an intro call',
          },
          buttonLink('pricing.card.link', page('/contact'), 'Price card buttons go to'),
        ],
      },
      closingBanner(
        'pricing',
        { nl: 'Twijfelt u nog?', en: 'Still unsure?' },
        {
          nl: 'Een uniek verhaal vraagt soms om een unieke aanpak. Niet ieder merk past in een standaard pakket. Daarom ontwikkelen wij ook maatwerkconcepten voor campagnes, employer branding, events, documentaires en doorlopende contentproducties.',
          en: 'A unique story sometimes calls for a unique approach. Not every brand fits a standard package. That is why we also develop custom concepts for campaigns, employer branding, events, documentaries and ongoing content production.',
        },
        { nl: 'Bespreek uw project', en: 'Discuss your project' }
      ),
      meta(
        'pricing',
        { nl: 'Proces & Prijzen', en: 'Process & Pricing' },
        {
          nl: 'Transparante prijzen en een helder werkproces. Ontdek onze pakketten en hoe wij van concept tot scherm werken.',
          en: 'Transparent pricing and a clear process. Discover our packages and how we work from concept to screen.',
        }
      ),
    ],
  },

  {
    docType: 'contactPage',
    title: 'Contact',
    help: 'The text on the contact page. The email address, location and social links are under Settings → Contact details.',
    previewPath: '/contact',
    sections: [
      {
        name: 'hero',
        title: 'Top of the page',
        entries: [
          { key: 'contact.hero.subtitle', label: 'Small red label', nl: 'Neem contact op', en: 'Get in touch' },
          {
            key: 'contact.hero.title',
            label: 'Big heading',
            help: 'Put a word between [square brackets] to make it red.',
            nl: 'Laten we [praten.]',
            en: "Let's [talk.]",
          },
        ],
      },
      {
        name: 'details',
        title: 'Contact details block',
        entries: [
          { key: 'contact.intro.title', label: 'Heading', nl: 'Een verhaal te vertellen?', en: 'Got a story to tell?' },
          {
            key: 'contact.intro.description',
            label: 'Text',
            multiline: true,
            nl: 'Wij luisteren graag. Of u nu een idee heeft of nog niet weet waar te beginnen — een gesprek kost niets en brengt altijd iets op.',
            en: "We're happy to listen. Whether you have an idea or have no idea where to start — a conversation costs nothing and always brings something.",
          },
          { key: 'contact.label.email', label: 'Label above email', nl: 'E-mail', en: 'Email' },
          { key: 'contact.label.location', label: 'Label above location', nl: 'Locatie', en: 'Location' },
          { key: 'contact.label.responseTime', label: 'Label above response time', nl: 'Responstijd', en: 'Response time' },
          { key: 'contact.label.social', label: 'Label above social links', nl: 'Sociale media', en: 'Social media' },
          { key: 'contact.cta.button', label: 'Button text', nl: 'Plan een gesprek', en: 'Book a call' },
          buttonLink('contact.cta.link', BOOKING),
        ],
      },
      meta(
        'contact',
        { nl: 'Contact', en: 'Contact' },
        {
          nl: 'Neem contact op met Sakusei Studio. Plan een vrijblijvend gesprek en ontdek wat wij voor uw merk kunnen betekenen.',
          en: 'Get in touch with Sakusei Studio. Book a no-obligation call and discover what we can do for your brand.',
        }
      ),
    ],
  },

  {
    docType: 'notFoundPage',
    title: 'Page not found (404)',
    help: 'Shown when someone opens a link that does not exist.',
    previewPath: '/deze-pagina-bestaat-niet',
    sections: [
      {
        name: 'hero',
        title: 'Page content',
        entries: [
          { key: 'notFound.hero.subtitle', label: 'Small red label', nl: 'Error 404', en: 'Error 404' },
          {
            key: 'notFound.hero.title',
            label: 'Big heading',
            help: 'Put a word between [square brackets] to make it red.',
            nl: 'Deze scène is [geknipt.]',
            en: 'This scene got [cut.]',
          },
          {
            key: 'notFound.hero.description',
            label: 'Text under the heading',
            multiline: true,
            nl: 'De pagina die u zoekt bestaat niet (meer) of is verplaatst. Geen zorgen, de rest van de film staat nog gewoon klaar.',
            en: "The page you're looking for doesn't exist or has moved. No worries, the rest of the film is still ready to roll.",
          },
          { key: 'notFound.cta.home', label: 'Red button text', nl: 'Terug naar home', en: 'Back to home' },
          buttonLink('notFound.cta.homeLink', page('/'), 'Red button goes to'),
          { key: 'notFound.cta.cases', label: 'Text link text', nl: 'Bekijk cases', en: 'View cases' },
          buttonLink('notFound.cta.casesLink', page('/cases'), 'Text link goes to'),
          {
            key: 'notFound.bigNumber',
            label: 'Large outlined number in the background',
            nl: '404',
            en: '404',
          },
        ],
      },
    ],
  },

  {
    docType: 'menuAndFooter',
    title: 'Menu & footer',
    help: 'The menu at the top and the footer at the bottom of every page.',
    previewPath: '/',
    sections: [
      {
        name: 'menu',
        title: 'Menu',
        entries: [
          {
            kind: 'image',
            key: 'nav.logo',
            label: 'Logo',
            help: 'Shown on a dark background, so use a light logo. SVG or transparent PNG.',
            src: '/fullLogoLight.svg',
            alt: { nl: 'Sakusei Studio', en: 'Sakusei Studio' },
          },
          { key: 'nav.home', label: 'Home link', nl: 'Home', en: 'Home' },
          { key: 'nav.cases', label: 'Cases link', nl: 'Cases', en: 'Cases' },
          { key: 'nav.processPricing', label: 'Process & pricing link', nl: 'Proces & prijzen', en: 'Process & pricing' },
          { key: 'nav.about', label: 'About link', nl: 'Over ons', en: 'About us' },
          { key: 'nav.contact', label: 'Contact button', nl: 'Contact', en: 'Contact' },
          { key: 'nav.lang.nl', label: 'Language switcher: Dutch', nl: 'NL', en: 'NL' },
          { key: 'nav.lang.en', label: 'Language switcher: English', nl: 'EN', en: 'EN' },
        ],
      },
      {
        name: 'footer',
        title: 'Footer',
        entries: [
          {
            kind: 'image',
            key: 'footer.brandLogo',
            label: 'Logo above the short line',
            help: 'Leave empty to show the built-in Enso mark with "sakusei". Use a light logo.',
            src: '',
            alt: { nl: 'Sakusei', en: 'Sakusei' },
          },
          {
            key: 'footer.tagline',
            label: 'Short line under the logo',
            multiline: true,
            nl: 'Wanneer passie strategie ontmoet, vallen mensen op. Wij zorgen voor beide — van concept tot scherm.',
            en: 'When passion meets strategy, people take notice. We deliver both — from concept to screen.',
          },
          { key: 'footer.pages', label: 'Column heading: pages', nl: "Pagina's", en: 'Pages' },
          { key: 'footer.services', label: 'Column heading: services', nl: 'Diensten', en: 'Services' },
          {
            kind: 'list',
            key: 'footer.services',
            label: 'Services',
            itemLabel: 'Service',
            fields: [{ name: 'text', label: 'Service' }],
            items: words([
              ['Brand Films', 'Brand films'],
              ['Social Content', 'Social content'],
              ['Marketing Strategie', 'Marketing strategy'],
              ['Videoproductie', 'Video production'],
            ]),
          },
          { key: 'footer.contact', label: 'Column heading: contact', nl: 'Contact', en: 'Contact' },
          { key: 'social.instagram', label: 'Instagram link text', nl: 'Instagram', en: 'Instagram' },
          { key: 'social.linkedin', label: 'LinkedIn link text', nl: 'LinkedIn', en: 'LinkedIn' },
          {
            key: 'footer.copyright',
            label: 'Copyright line',
            help: '{year} is replaced with the current year — leave it in.',
            nl: '© {year} Sakusei Studio. Alle rechten voorbehouden.',
            en: '© {year} Sakusei Studio. All rights reserved.',
          },
          {
            kind: 'image',
            key: 'footer.bottomLogo',
            label: 'Small logo in the bottom corner',
            src: '/textLogoLight.svg',
            alt: { nl: 'Sakusei', en: 'Sakusei' },
          },
        ],
      },
      {
        name: 'accessibility',
        title: 'Screen reader labels',
        help: 'Read out loud to visitors using a screen reader. Not visible on the page.',
        entries: [
          { key: 'nav.openMenu', label: 'Open menu button', nl: 'Open menu', en: 'Open menu' },
          { key: 'nav.closeMenu', label: 'Close menu button', nl: 'Sluit menu', en: 'Close menu' },
          { key: 'nav.languageLabel', label: 'Language switcher', nl: 'Taal wijzigen', en: 'Change language' },
          { key: 'footer.backToTop', label: 'Back to top button', nl: 'Terug naar boven', en: 'Back to top' },
        ],
      },
    ],
  },

  {
    docType: 'siteSettings',
    title: 'Google & sharing (whole site)',
    help: 'How the site appears in Google and when a link is shared on WhatsApp, LinkedIn, etc.',
    previewPath: null,
    sections: [
      {
        name: 'seo',
        title: 'Search engines',
        entries: [
          {
            key: 'site.title',
            label: 'Site name in Google',
            help: 'Used for the homepage and as the fallback for every page.',
            nl: 'Sakusei Studio — Videoproductie & Marketing Purmerend',
            en: 'Sakusei Studio — Video Production & Marketing Purmerend',
          },
          {
            key: 'site.titleSuffix',
            label: 'Name after each page title',
            help: 'Added after every page title in the browser tab and Google, e.g. "Cases | Sakusei Studio".',
            nl: 'Sakusei Studio',
            en: 'Sakusei Studio',
          },
        ],
      },
    ],
  },
]

const entriesOf = <T extends Entry>(guard: (e: Entry) => e is T): Record<string, T> =>
  Object.fromEntries(
    pageGroups.flatMap((g) => g.sections.flatMap((s) => s.entries.filter(guard).map((e) => [e.key, e])))
  )

/** Every entry by key, per kind. */
export const translationEntries = entriesOf(isText)
export const listEntries = entriesOf(isList)
export const linkEntries = entriesOf(isLink)
export const imageEntries = entriesOf(isImage)

/** Every section with a "Show this section" switch, as `docType.section`. */
export const hideableSections = pageGroups.flatMap((g) =>
  g.sections.filter((s) => s.hideable).map((s) => ({ docType: g.docType, section: s.name }))
)

export { isList, isLink, isImage, isText }

/** Field holding the "Show this section" switch. */
export function visibilityFieldName(docType: string, section: string): string {
  return `show_${docType}_${section}`
}

/**
 * Sanity field names cannot contain dots, so `home.hero.title` is stored as
 * `home_hero_title`. List entries get a `_list` suffix so a list and a text can
 * share a key prefix (`footer.services` heading vs. `footer.services` list).
 */
export function fieldNameForKey(key: string, kind: Entry['kind'] = 'text'): string {
  const suffix = kind === 'list' ? '_list' : kind === 'link' ? '_link' : kind === 'image' ? '_image' : ''
  return key.replace(/\./g, '_') + suffix
}

export function fieldNameForEntry(entry: Entry): string {
  return fieldNameForKey(entry.key, entry.kind)
}
