/**
 * The built-in content of every page, in the same shape Sanity stores it.
 *
 * Used in two ways:
 *  - the site falls back to it when Sanity has no pages yet or can't be reached;
 *  - scripts/sync-page-content.mjs writes it into Sanity as the starting point.
 *
 * Differences from the stored shape, resolved by the site and the sync script:
 *  - images use `src` (a file in /public) instead of an uploaded `asset`;
 *  - "page" links use the path (e.g. '/contact') instead of a reference.
 */

export type LocaleText = { _type: 'localeString' | 'localeText'; nl: string; en: string }
export type RawBlock = { _type: string; [field: string]: unknown }

export type DefaultPage = {
  /** Sanity document id. */
  id: string
  /** URL path without language prefix: '/' or '/about'. */
  path: string
  title: string
  seoTitle: LocaleText
  seoDescription: LocaleText
  sections: RawBlock[]
}

const ls = (nl: string, en = nl): LocaleText => ({ _type: 'localeString', nl, en })
const lt = (nl: string, en = nl): LocaleText => ({ _type: 'localeText', nl, en })
const page = (path: string) => ({ _type: 'link', kind: 'page', page: path })
const BOOKING = { _type: 'link', kind: 'booking' }
const button = (label: LocaleText, link: object) => ({ _type: 'button', label, link })
const image = (src: string, alt: LocaleText) => ({ _type: 'image', src, alt })
const words = (pairs: [string, string][]) =>
  pairs.map(([nl, en]) => ({ _type: 'wordItem', text: ls(nl, en) }))

const cta = (
  heading: LocaleText,
  text: LocaleText,
  label: LocaleText,
  align: 'center' | 'left' = 'center'
): RawBlock => ({
  _type: 'ctaBlock',
  heading,
  text,
  button: button(label, BOOKING),
  align,
})

const compactHero = (label: LocaleText, heading: LocaleText, text?: LocaleText): RawBlock => ({
  _type: 'heroBlock',
  size: 'compact',
  label,
  heading,
  ...(text ? { text } : {}),
})

const PROCESS_CARDS = [
  {
    icon: 'handshake',
    title: ls('Kennismaking', 'Introduction'),
    short: lt('We leren uw merk, doelen en doelgroep kennen.', 'We get to know your brand, goals and audience.'),
    long: lt(
      'We leren uw merk, doelen en doelgroep kennen. Geen standaard aanpak — elk project begint uniek.',
      'We get to know your brand, goals and audience. No template approach — every project starts unique.'
    ),
  },
  {
    icon: 'lightbulb',
    title: ls('Concept', 'Concept'),
    long: lt(
      'Script, storyboard en strategie — wij regelen alles zodat u zich kunt focussen op uw bedrijf.',
      'Script, storyboard and strategy — we handle it all so you can focus on your business.'
    ),
  },
  {
    icon: 'switchCamera',
    title: ls('Productie', 'Production'),
    long: lt(
      'Professionele opname met cinematische apparatuur. Van locatie tot licht — wij zorgen voor de perfecte shot.',
      'Professional filming with cinematic equipment. From location to lighting — we get the perfect shot.'
    ),
  },
  {
    icon: 'check',
    title: ls('Oplevering', 'Delivery'),
    long: lt(
      'Professionele montage, grading en muziek. Klaar voor publicatie op alle platforms die voor u relevant zijn.',
      'Professional editing, grading and music. Ready to publish on every platform that matters to you.'
    ),
  },
]

const cardItems = (useShort: boolean) =>
  PROCESS_CARDS.map((c) => ({
    _type: 'cardItem',
    icon: c.icon,
    title: c.title,
    text: useShort && c.short ? c.short : c.long,
  }))

export const homepageDefault: DefaultPage = {
  id: 'homepage',
  path: '/',
  title: 'Homepage',
  // Empty: the homepage uses the site name from "Google & sharing".
  seoTitle: ls(''),
  seoDescription: lt(
    'Sakusei vertaalt de identiteit en het verhaal van uw bedrijf naar cinematische videocontent die raakt, blijft hangen en vertrouwen opbouwt.',
    'Sakusei turns your company identity and story into cinematic video content that resonates, sticks and builds trust.'
  ),
  sections: [
    {
      _type: 'heroBlock',
      size: 'large',
      heading: lt(
        'Wanneer passie strategie ontmoet valt [niemand] meer onopgemerkt.',
        'When passion meets strategy, [no one] goes unnoticed.'
      ),
      text: lt(
        'Sakusei vertaalt de identiteit en het verhaal van uw bedrijf naar cinematische videocontent die raakt, blijft hangen en vertrouwen opbouwt.',
        'Sakusei turns your company identity and story into cinematic video content that resonates, sticks and builds trust.'
      ),
      primaryButton: button(ls('Plan een gesprek', 'Book a call'), page('/contact')),
      secondaryButton: button(ls('Bekijk cases', 'View cases'), page('/cases')),
      backgroundImage: image('/visual.svg', ls('')),
    },
    {
      _type: 'wordSliderBlock',
      words: words([
        ['Videoproductie', 'Video production'],
        ['Brand Films', 'Brand films'],
        ['Marketing Strategie', 'Marketing strategy'],
        ['Cinematisch', 'Cinematic'],
        ['Storytelling', 'Storytelling'],
        ['Social Content', 'Social content'],
        ['Vakmanschap', 'Craftsmanship'],
      ]),
    },
    {
      _type: 'introBlock',
      background: 'light',
      label: ls('Over Sakusei', 'About Sakusei'),
      heading: ls('Moderne visuals. Japanse precisie.', 'Modern visuals. Japanese precision.'),
      text: lt(
        'Wij zijn Sakusei, een videoproductiebedrijf gebaseerd in Purmerend, **gedreven** door vakmanschap en het streven naar de pure creatieve energie van het hier-en-nu.\n\nVan concept tot montage regelen wij alles. U hoeft zich geen zorgen te maken over script of techniek. Wij zorgen voor het topresultaat.',
        'We are Sakusei, a video production company based in Purmerend, **driven** by craftsmanship and the pursuit of the pure creative energy of the here and now.\n\nFrom concept to edit, we handle everything. No need to worry about scripts or technical details. We deliver the result.'
      ),
      figures: [
        { _type: 'figureItem', value: ls('100%'), caption: ls('Van A tot Z geregeld', 'Handled from A to Z') },
        { _type: 'figureItem', value: ls('∞'), caption: ls('Enso — oneindige creativiteit', 'Enso — infinite creativity') },
        { _type: 'figureItem', value: ls('4K'), caption: ls('Cinematische kwaliteit', 'Cinematic quality') },
        { _type: 'figureItem', value: ls('↑3×'), caption: ls('Gemiddelde conversie groei', 'Average conversion growth') },
      ],
      button: button(ls('Leer ons kennen', 'Get to know us'), page('/about')),
    },
    {
      _type: 'casesBlock',
      label: ls('Ons werk', 'Our work'),
      heading: ls('Geselecteerde cases', 'Selected cases'),
      link: button(ls('Alle cases', 'All cases'), page('/cases')),
      layout: 'wide',
      cases: [],
    },
    {
      _type: 'cardsBlock',
      background: 'light',
      label: ls('Hoe het werkt', 'How it works'),
      heading: ls('Van idee tot impact.', 'From idea to impact.'),
      numbered: true,
      columns: 4,
      items: cardItems(false),
      button: button(ls('Bekijk volledig proces & prijzen', 'See the full process & pricing'), page('/process-and-pricing')),
    },
    cta(
      ls('Klaar om op te vallen?', 'Ready to stand out?'),
      lt(
        'Plan vrijblijvend een kennismakingsgesprek. Wij luisteren, denken mee en maken het zichtbaar.',
        'Book a no-obligation intro call. We listen, we think along, and we make it visible.'
      ),
      ls('Neem contact op', 'Get in touch')
    ),
  ],
}

export const pageDefaults: DefaultPage[] = [
  {
    id: 'page-about',
    path: '/about',
    title: 'About us',
    seoTitle: ls('Over Ons', 'About Us'),
    seoDescription: lt(
      'Leer Sakusei Studio kennen. Wij combineren Japanse filosofie met cinematisch vakmanschap om merken te laten opvallen.',
      'Get to know Sakusei Studio. We combine Japanese philosophy with cinematic craftsmanship to make brands stand out.'
    ),
    sections: [
      compactHero(
        ls('Over Sakusei', 'About Sakusei'),
        lt('Passie. Precisie. [Perfectie.]', 'Passion. Precision. [Perfection.]'),
        lt(
          'Sakusei is een videoproductiestudio gebaseerd in Purmerend. Wij geloven dat elk bedrijf een verhaal heeft dat het verdient om verteld te worden — cinematisch, authentiek en memorabel.',
          'Sakusei is a video production studio based in Purmerend. We believe every company has a story worth telling — cinematic, authentic and memorable.'
        )
      ),
      {
        _type: 'cardsBlock',
        background: 'light',
        label: ls('Onze waarden', 'Our values'),
        heading: ls('Wat ons drijft.', 'What drives us.'),
        numbered: false,
        columns: 2,
        items: cardItems(true),
      },
      {
        _type: 'featureCardsBlock',
        label: ls('Japanse filosofie', 'Japanese philosophy'),
        heading: ls('De Enso achter Sakusei', 'The Enso behind Sakusei'),
        text: lt(
          'Het Enso-symbool — de Japanse cirkel — staat centraal in onze identiteit. Het symboliseert oneindigheid, onvolmaaktheid (wabi-sabi) en de pure creatieve energie van het hier-en-nu.\n\nOnze cameralens vormt de andere helft van wie wij zijn: vakmanschap, kerndienstverlening en passie voor het vak. Samen vertellen ze het verhaal van Sakusei Studio.',
          'The Enso symbol — the Japanese circle — sits at the heart of our identity. It stands for infinity, imperfection (wabi-sabi) and the pure creative energy of the here and now.\n\nOur camera lens forms the other half of who we are: craftsmanship, core service and a passion for the craft. Together they tell the story of Sakusei Studio.'
        ),
        cards: [
          {
            _type: 'featureCard',
            color: 'gray',
            image: image('/cameraLens.svg', ls('Cameralens', 'Camera lens')),
            title: ls('Cameralens', 'Camera lens'),
            keywords: words([
              ['Video', 'Video'],
              ['Vakmanschap', 'Craftsmanship'],
              ['Passie', 'Passion'],
            ]),
          },
          {
            _type: 'featureCard',
            color: 'red',
            image: image('/ensoIcon.svg', ls('Enso')),
            title: ls('Enso (円相)'),
            keywords: words([
              ['Perfectie', 'Perfection'],
              ['Oneindigheid', 'Infinity'],
              ['Wabi-sabi', 'Wabi-sabi'],
            ]),
          },
        ],
      },
      cta(
        ls('Laten we kennismaken.', "Let's get acquainted."),
        lt(
          'Plan een vrijblijvend gesprek en ontdek wat Sakusei voor uw merk kan betekenen.',
          'Book a no-obligation call and discover what Sakusei can do for your brand.'
        ),
        ls('Contact opnemen', 'Get in touch')
      ),
    ],
  },
  {
    id: 'page-cases',
    path: '/cases',
    title: 'Cases',
    seoTitle: ls('Cases'),
    seoDescription: lt(
      'Bekijk geselecteerde videoproductie-cases van Sakusei Studio. Van brand films tot social content — elk project is een verhaal.',
      'Browse selected video production cases by Sakusei Studio. From brand films to social content — every project is a story.'
    ),
    sections: [
      compactHero(
        ls('Ons werk', 'Our work'),
        lt('Geselecteerde [Cases.]', 'Selected [Cases.]'),
        lt(
          'Elk project is een verhaal. Hieronder ziet u hoe wij de passie achter uiteenlopende merken vertalen naar visuals die blijven hangen.',
          'Every project is a story. Below you can see how we translate the passion behind a range of brands into visuals that stick.'
        )
      ),
      { _type: 'casesBlock', layout: 'tall', cases: [] },
      cta(
        ls('Uw project hier?', 'Your project here?'),
        lt('Laten we samen iets maken waar u trots op bent.', "Let's make something you'll be proud of."),
        ls('Start een project', 'Start a project')
      ),
    ],
  },
  {
    id: 'page-process-and-pricing',
    path: '/process-and-pricing',
    title: 'Process & pricing',
    seoTitle: ls('Proces & Prijzen', 'Process & Pricing'),
    seoDescription: lt(
      'Transparante prijzen en een helder werkproces. Ontdek onze pakketten en hoe wij van concept tot scherm werken.',
      'Transparent pricing and a clear process. Discover our packages and how we work from concept to screen.'
    ),
    sections: [
      compactHero(
        ls('Hoe we werken', 'How we work'),
        lt('Proces & [Prijzen.]', 'Process & [Pricing.]'),
        lt(
          'Transparant, persoonlijk en altijd op maat. Wij geloven in heldere communicatie en eerlijke prijzen voor uitzonderlijke kwaliteit.',
          'Transparent, personal and always tailored. We believe in clear communication and fair pricing for exceptional quality.'
        )
      ),
      {
        _type: 'timelineBlock',
        label: ls('Ons werkproces', 'Our process'),
        heading: ls('Van gesprek tot scherm.', 'From conversation to screen.'),
        stepLabel: ls('Stap {n}', 'Step {n}'),
        steps: [
          [
            'Kennismaking & intake',
            'Introduction & intake',
            'We plannen een vrijblijvend gesprek - telefonisch of op locatie. We leren uw merk, uw doelen en doelgroep kennen. Geen standaard intake maar een echt gesprek die de basis legt voor onze samenwerking.',
            'We schedule a no-obligation conversation — by phone or on location. We get to know your brand, your goals and your audience. Not a standard intake, but a real conversation that lays the groundwork for working together.',
          ],
          [
            'Concept & Strategie',
            'Concept & strategy',
            'Wij ontwikkelen een creatief concept op basis van uw verhaal. Script, storyboard, locatiescouting, styling — alles wordt in detail uitgewerkt. U krijgt een helder plan voorgelegd vóórdat we één shot doen.',
            'We develop a creative concept based on your story. Script, storyboard, location scouting, styling — everything worked out in detail. You get a clear plan before we shoot a single frame.',
          ],
          [
            'Productie',
            'Production',
            'Filmdagen met professionele camera-apparatuur, waarbij wij het volledige technische traject uit handen nemen. Van belichting en camera tot geluid. Alles wordt zorgvuldig verzorgd met de juiste gear en expertise. Zo kunt u zich volledig richten op uw rol, terwijl wij zorgen voor een soepel draaiende productie en het eindresultaat.',
            'Filming days with professional camera equipment, with the entire technical side taken off your hands. From lighting and camera to sound. Everything is handled carefully with the right gear and expertise, so you can focus entirely on your role while we take care of a smooth production and the final result.',
          ],
          [
            'Post - productie',
            'Post-production',
            'Professionele montage, kleurcorrectie, muziek en motion graphics. U ontvangt een concept-edit voor feedback. Twee rondes revisie zijn altijd inbegrepen.',
            'Professional editing, colour grading, music and motion graphics. You receive a draft edit for feedback. Two rounds of revisions are always included.',
          ],
          [
            'Oplevering & Distributie',
            'Delivery & distribution',
            "U ontvangt de video's in alle benodigde formaten — klaar voor YouTube, Instagram, LinkedIn of uw website. Op aanvraag adviseren wij ook over distributiestrategie en advertentie-inzet.",
            'You receive the videos in every format you need — ready for YouTube, Instagram, LinkedIn or your website. On request we also advise on distribution strategy and paid advertising.',
          ],
        ].map(([titleNl, titleEn, textNl, textEn]) => ({
          _type: 'timelineStep',
          title: ls(titleNl, titleEn),
          text: lt(textNl, textEn),
        })),
      },
      {
        _type: 'pricingBlock',
        label: ls('Transparante prijzen', 'Transparent pricing'),
        heading: ls('KIES UW PAKKET', 'CHOOSE YOUR PACKAGE'),
        text: lt(
          'Alle pakketten inclusief concept, productie en post-productie. Prijzen exclusief BTW. Maatwerk is altijd mogelijk.',
          'All packages include concept, production and post-production. Prices exclude VAT. Custom work is always possible.'
        ),
        button: button(ls('Plan een kennismaking', 'Book an intro call'), page('/contact')),
      },
      cta(
        ls('Twijfelt u nog?', 'Still unsure?'),
        lt(
          'Een uniek verhaal vraagt soms om een unieke aanpak. Niet ieder merk past in een standaard pakket. Daarom ontwikkelen wij ook maatwerkconcepten voor campagnes, employer branding, events, documentaires en doorlopende contentproducties.',
          'A unique story sometimes calls for a unique approach. Not every brand fits a standard package. That is why we also develop custom concepts for campaigns, employer branding, events, documentaries and ongoing content production.'
        ),
        ls('Bespreek uw project', 'Discuss your project'),
        'left'
      ),
    ],
  },
  {
    id: 'page-contact',
    path: '/contact',
    title: 'Contact',
    seoTitle: ls('Contact'),
    seoDescription: lt(
      'Neem contact op met Sakusei Studio. Plan een vrijblijvend gesprek en ontdek wat wij voor uw merk kunnen betekenen.',
      'Get in touch with Sakusei Studio. Book a no-obligation call and discover what we can do for your brand.'
    ),
    sections: [
      compactHero(ls('Neem contact op', 'Get in touch'), lt('Laten we [praten.]', "Let's [talk.]")),
      {
        _type: 'contactBlock',
        heading: ls('Een verhaal te vertellen?', 'Got a story to tell?'),
        text: lt(
          'Wij luisteren graag. Of u nu een idee heeft of nog niet weet waar te beginnen — een gesprek kost niets en brengt altijd iets op.',
          "We're happy to listen. Whether you have an idea or have no idea where to start — a conversation costs nothing and always brings something."
        ),
        emailLabel: ls('E-mail', 'Email'),
        locationLabel: ls('Locatie', 'Location'),
        responseTimeLabel: ls('Responstijd', 'Response time'),
        socialLabel: ls('Sociale media', 'Social media'),
        button: button(ls('Plan een gesprek', 'Book a call'), BOOKING),
      },
    ],
  },
]

/** Document id for a built-in page path, used to turn default links into references. */
export const defaultPageIdByPath: Record<string, string> = Object.fromEntries(
  [homepageDefault, ...pageDefaults].map((p) => [p.path, p.id])
)

/** The built-in menu, in Sanity's shape. */
export const menuDefault = {
  menuItems: [
    { _type: 'menuItem', label: ls('Home'), link: page('/') },
    { _type: 'menuItem', label: ls('Cases'), link: page('/cases') },
    { _type: 'menuItem', label: ls('Proces & prijzen', 'Process & pricing'), link: page('/process-and-pricing') },
    { _type: 'menuItem', label: ls('Over ons', 'About us'), link: page('/about') },
  ],
  menuButton: { _type: 'button', label: ls('Contact'), link: page('/contact') },
}
