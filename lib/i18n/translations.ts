/**
 * The single source of truth for every piece of UI copy on the site.
 *
 * These values are the DEFAULTS. Sanity's "Translations" document overrides any
 * row it has a value for, so the site still renders correctly with an empty or
 * unreachable CMS. To add new copy: add an entry here, then re-run
 * `node scripts/seed-translations.mjs` so it appears in the studio.
 *
 * Formatting available inside any value:
 *   [text]  -> rendered in the brand red
 *   **text** -> rendered bold
 *   {name}  -> replaced with a value passed at render time
 */

export type TranslationEntry = {
  key: string
  /** Human readable label shown to the editor in Sanity. */
  label: string
  nl: string
  en: string
  /** Renders as a multi-line textarea in the studio. */
  multiline?: boolean
}

export type TranslationGroup = {
  name: string
  title: string
  entries: TranslationEntry[]
}

export const translationGroups: TranslationGroup[] = [
  {
    name: 'navigation',
    title: 'Navigation',
    entries: [
      { key: 'nav.home', label: 'Home link', nl: 'Home', en: 'Home' },
      { key: 'nav.cases', label: 'Cases link', nl: 'Cases', en: 'Cases' },
      {
        key: 'nav.processPricing',
        label: 'Process & pricing link',
        nl: 'Proces & prijzen',
        en: 'Process & pricing',
      },
      { key: 'nav.about', label: 'About link', nl: 'Over ons', en: 'About us' },
      { key: 'nav.contact', label: 'Contact button', nl: 'Contact', en: 'Contact' },
      { key: 'nav.openMenu', label: 'Open menu (accessibility)', nl: 'Open menu', en: 'Open menu' },
      {
        key: 'nav.closeMenu',
        label: 'Close menu (accessibility)',
        nl: 'Sluit menu',
        en: 'Close menu',
      },
      {
        key: 'nav.languageLabel',
        label: 'Language switcher (accessibility)',
        nl: 'Taal wijzigen',
        en: 'Change language',
      },
    ],
  },
  {
    name: 'home',
    title: 'Homepage',
    entries: [
      {
        key: 'home.meta.title',
        label: 'Browser tab title',
        nl: 'Home',
        en: 'Home',
      },
      {
        key: 'home.meta.description',
        label: 'Search engine description',
        multiline: true,
        nl: 'Sakusei vertaalt de identiteit en het verhaal van uw bedrijf naar cinematische videocontent die raakt, blijft hangen en vertrouwen opbouwt.',
        en: 'Sakusei turns your company identity and story into cinematic video content that resonates, sticks and builds trust.',
      },
      {
        key: 'home.hero.title',
        label: 'Hero heading',
        multiline: true,
        nl: 'Wanneer passie strategie ontmoet valt [niemand] meer onopgemerkt.',
        en: 'When passion meets strategy, [no one] goes unnoticed.',
      },
      {
        key: 'home.hero.description',
        label: 'Hero paragraph',
        multiline: true,
        nl: 'Sakusei vertaalt de identiteit en het verhaal van uw bedrijf naar cinematische videocontent die raakt, blijft hangen en vertrouwen opbouwt.',
        en: 'Sakusei turns your company identity and story into cinematic video content that resonates, sticks and builds trust.',
      },
      { key: 'home.hero.ctaPrimary', label: 'Hero main button', nl: 'Plan een gesprek', en: 'Book a call' },
      { key: 'home.hero.ctaSecondary', label: 'Hero second button', nl: 'Bekijk cases', en: 'View cases' },

      { key: 'home.marquee.1', label: 'Scrolling banner word 1', nl: 'Videoproductie', en: 'Video production' },
      { key: 'home.marquee.2', label: 'Scrolling banner word 2', nl: 'Brand Films', en: 'Brand films' },
      { key: 'home.marquee.3', label: 'Scrolling banner word 3', nl: 'Marketing Strategie', en: 'Marketing strategy' },
      { key: 'home.marquee.4', label: 'Scrolling banner word 4', nl: 'Cinematisch', en: 'Cinematic' },
      { key: 'home.marquee.5', label: 'Scrolling banner word 5', nl: 'Storytelling', en: 'Storytelling' },
      { key: 'home.marquee.6', label: 'Scrolling banner word 6', nl: 'Social Content', en: 'Social content' },
      { key: 'home.marquee.7', label: 'Scrolling banner word 7', nl: 'Vakmanschap', en: 'Craftsmanship' },

      { key: 'home.about.subtitle', label: 'About section label', nl: 'Over Sakusei', en: 'About Sakusei' },
      {
        key: 'home.about.title',
        label: 'About section heading',
        nl: 'Moderne visuals. Japanse precisie.',
        en: 'Modern visuals. Japanese precision.',
      },
      {
        key: 'home.about.paragraph1',
        label: 'About paragraph 1',
        multiline: true,
        nl: 'Wij zijn Sakusei, een videoproductiebedrijf gebaseerd in Purmerend, **gedreven** door vakmanschap en het streven naar de pure creatieve energie van het hier-en-nu.',
        en: 'We are Sakusei, a video production company based in Purmerend, **driven** by craftsmanship and the pursuit of the pure creative energy of the here and now.',
      },
      {
        key: 'home.about.paragraph2',
        label: 'About paragraph 2',
        multiline: true,
        nl: 'Van concept tot montage regelen wij alles. U hoeft zich geen zorgen te maken over script of techniek. Wij zorgen voor het topresultaat.',
        en: 'From concept to edit, we handle everything. No need to worry about scripts or technical details. We deliver the result.',
      },
      { key: 'home.about.cta', label: 'About section button', nl: 'Leer ons kennen', en: 'Get to know us' },

      { key: 'home.stats.1.value', label: 'Stat 1 figure', nl: '100%', en: '100%' },
      { key: 'home.stats.1.description', label: 'Stat 1 caption', nl: 'Van A tot Z geregeld', en: 'Handled from A to Z' },
      { key: 'home.stats.2.value', label: 'Stat 2 figure', nl: '∞', en: '∞' },
      { key: 'home.stats.2.description', label: 'Stat 2 caption', nl: 'Enso — oneindige creativiteit', en: 'Enso — infinite creativity' },
      { key: 'home.stats.3.value', label: 'Stat 3 figure', nl: '4K', en: '4K' },
      { key: 'home.stats.3.description', label: 'Stat 3 caption', nl: 'Cinematische kwaliteit', en: 'Cinematic quality' },
      { key: 'home.stats.4.value', label: 'Stat 4 figure', nl: '↑3×', en: '↑3×' },
      { key: 'home.stats.4.description', label: 'Stat 4 caption', nl: 'Gemiddelde conversie groei', en: 'Average conversion growth' },

      { key: 'home.cases.subtitle', label: 'Cases section label', nl: 'Ons werk', en: 'Our work' },
      { key: 'home.cases.title', label: 'Cases section heading', nl: 'Geselecteerde cases', en: 'Selected cases' },
      { key: 'home.cases.link', label: 'Cases section link', nl: 'Alle cases', en: 'All cases' },

      { key: 'home.process.subtitle', label: 'Process section label', nl: 'Hoe het werkt', en: 'How it works' },
      { key: 'home.process.title', label: 'Process section heading', nl: 'Van idee tot impact.', en: 'From idea to impact.' },
      { key: 'home.process.step1.title', label: 'Process step 1 title', nl: 'Kennismaking', en: 'Introduction' },
      {
        key: 'home.process.step1.description',
        label: 'Process step 1 text',
        multiline: true,
        nl: 'We leren uw merk, doelen en doelgroep kennen. Geen standaard aanpak — elk project begint uniek.',
        en: 'We get to know your brand, goals and audience. No template approach — every project starts unique.',
      },
      { key: 'home.process.step2.title', label: 'Process step 2 title', nl: 'Concept', en: 'Concept' },
      {
        key: 'home.process.step2.description',
        label: 'Process step 2 text',
        multiline: true,
        nl: 'Script, storyboard en strategie — wij regelen alles zodat u zich kunt focussen op uw bedrijf.',
        en: 'Script, storyboard and strategy — we handle it all so you can focus on your business.',
      },
      { key: 'home.process.step3.title', label: 'Process step 3 title', nl: 'Productie', en: 'Production' },
      {
        key: 'home.process.step3.description',
        label: 'Process step 3 text',
        multiline: true,
        nl: 'Professionele opname met cinematische apparatuur. Van locatie tot licht — wij zorgen voor de perfecte shot.',
        en: 'Professional filming with cinematic equipment. From location to lighting — we get the perfect shot.',
      },
      { key: 'home.process.step4.title', label: 'Process step 4 title', nl: 'Oplevering', en: 'Delivery' },
      {
        key: 'home.process.step4.description',
        label: 'Process step 4 text',
        multiline: true,
        nl: 'Professionele montage, grading en muziek. Klaar voor publicatie op alle platforms die voor u relevant zijn.',
        en: 'Professional editing, grading and music. Ready to publish on every platform that matters to you.',
      },
      {
        key: 'home.process.cta',
        label: 'Process section button',
        nl: 'Bekijk volledig proces & prijzen',
        en: 'See the full process & pricing',
      },

      { key: 'home.cta.title', label: 'Closing banner heading', nl: 'Klaar om op te vallen?', en: 'Ready to stand out?' },
      {
        key: 'home.cta.description',
        label: 'Closing banner text',
        multiline: true,
        nl: 'Plan vrijblijvend een kennismakingsgesprek. Wij luisteren, denken mee en maken het zichtbaar.',
        en: 'Book a no-obligation intro call. We listen, we think along, and we make it visible.',
      },
      { key: 'home.cta.button', label: 'Closing banner button', nl: 'Neem contact op', en: 'Get in touch' },
    ],
  },
  {
    name: 'about',
    title: 'About page',
    entries: [
      { key: 'about.meta.title', label: 'Browser tab title', nl: 'Over Ons', en: 'About Us' },
      {
        key: 'about.meta.description',
        label: 'Search engine description',
        multiline: true,
        nl: 'Leer Sakusei Studio kennen. Wij combineren Japanse filosofie met cinematisch vakmanschap om merken te laten opvallen.',
        en: 'Get to know Sakusei Studio. We combine Japanese philosophy with cinematic craftsmanship to make brands stand out.',
      },
      { key: 'about.hero.subtitle', label: 'Hero label', nl: 'Over Sakusei', en: 'About Sakusei' },
      {
        key: 'about.hero.title',
        label: 'Hero heading',
        nl: 'Passie. Precisie. [Perfectie.]',
        en: 'Passion. Precision. [Perfection.]',
      },
      {
        key: 'about.hero.description',
        label: 'Hero paragraph',
        multiline: true,
        nl: 'Sakusei is een videoproductiestudio gebaseerd in Purmerend. Wij geloven dat elk bedrijf een verhaal heeft dat het verdient om verteld te worden — cinematisch, authentiek en memorabel.',
        en: 'Sakusei is a video production studio based in Purmerend. We believe every company has a story worth telling — cinematic, authentic and memorable.',
      },
      { key: 'about.values.subtitle', label: 'Values section label', nl: 'Onze waarden', en: 'Our values' },
      { key: 'about.values.title', label: 'Values section heading', nl: 'Wat ons drijft.', en: 'What drives us.' },
      { key: 'about.values.1.title', label: 'Value 1 title', nl: 'Kennismaking', en: 'Introduction' },
      {
        key: 'about.values.1.description',
        label: 'Value 1 text',
        multiline: true,
        nl: 'We leren uw merk, doelen en doelgroep kennen.',
        en: 'We get to know your brand, goals and audience.',
      },
      { key: 'about.values.2.title', label: 'Value 2 title', nl: 'Concept', en: 'Concept' },
      {
        key: 'about.values.2.description',
        label: 'Value 2 text',
        multiline: true,
        nl: 'Script, storyboard en strategie — wij regelen alles zodat u zich kunt focussen op uw bedrijf.',
        en: 'Script, storyboard and strategy — we handle it all so you can focus on your business.',
      },
      { key: 'about.values.3.title', label: 'Value 3 title', nl: 'Productie', en: 'Production' },
      {
        key: 'about.values.3.description',
        label: 'Value 3 text',
        multiline: true,
        nl: 'Professionele opname met cinematische apparatuur. Van locatie tot licht — wij zorgen voor de perfecte shot.',
        en: 'Professional filming with cinematic equipment. From location to lighting — we get the perfect shot.',
      },
      { key: 'about.values.4.title', label: 'Value 4 title', nl: 'Oplevering', en: 'Delivery' },
      {
        key: 'about.values.4.description',
        label: 'Value 4 text',
        multiline: true,
        nl: 'Professionele montage, grading en muziek. Klaar voor publicatie op alle platforms die voor u relevant zijn.',
        en: 'Professional editing, grading and music. Ready to publish on every platform that matters to you.',
      },
      { key: 'about.enso.subtitle', label: 'Enso section label', nl: 'Japanse filosofie', en: 'Japanese philosophy' },
      { key: 'about.enso.title', label: 'Enso section heading', nl: 'De Enso achter Sakusei', en: 'The Enso behind Sakusei' },
      {
        key: 'about.enso.paragraph1',
        label: 'Enso paragraph 1',
        multiline: true,
        nl: 'Het Enso-symbool — de Japanse cirkel — staat centraal in onze identiteit. Het symboliseert oneindigheid, onvolmaaktheid (wabi-sabi) en de pure creatieve energie van het hier-en-nu.',
        en: 'The Enso symbol — the Japanese circle — sits at the heart of our identity. It stands for infinity, imperfection (wabi-sabi) and the pure creative energy of the here and now.',
      },
      {
        key: 'about.enso.paragraph2',
        label: 'Enso paragraph 2',
        multiline: true,
        nl: 'Onze cameralens vormt de andere helft van wie wij zijn: vakmanschap, kerndienstverlening en passie voor het vak. Samen vertellen ze het verhaal van Sakusei Studio.',
        en: 'Our camera lens forms the other half of who we are: craftsmanship, core service and a passion for the craft. Together they tell the story of Sakusei Studio.',
      },
      { key: 'about.lens.title', label: 'Lens card title', nl: 'Cameralens', en: 'Camera lens' },
      { key: 'about.lens.tag1', label: 'Lens card tag 1', nl: 'Video', en: 'Video' },
      { key: 'about.lens.tag2', label: 'Lens card tag 2', nl: 'Vakmanschap', en: 'Craftsmanship' },
      { key: 'about.lens.tag3', label: 'Lens card tag 3', nl: 'Passie', en: 'Passion' },
      { key: 'about.enso.cardTitle', label: 'Enso card title', nl: 'Enso (円相)', en: 'Enso (円相)' },
      { key: 'about.enso.tag1', label: 'Enso card tag 1', nl: 'Perfectie', en: 'Perfection' },
      { key: 'about.enso.tag2', label: 'Enso card tag 2', nl: 'Oneindigheid', en: 'Infinity' },
      { key: 'about.enso.tag3', label: 'Enso card tag 3', nl: 'Wabi-sabi', en: 'Wabi-sabi' },
      { key: 'about.cta.title', label: 'Closing banner heading', nl: 'Laten we kennismaken.', en: "Let's get acquainted." },
      {
        key: 'about.cta.description',
        label: 'Closing banner text',
        multiline: true,
        nl: 'Plan een vrijblijvend gesprek en ontdek wat Sakusei voor uw merk kan betekenen.',
        en: 'Book a no-obligation call and discover what Sakusei can do for your brand.',
      },
      { key: 'about.cta.button', label: 'Closing banner button', nl: 'Contact opnemen', en: 'Get in touch' },
    ],
  },
  {
    name: 'cases',
    title: 'Cases overview',
    entries: [
      { key: 'cases.meta.title', label: 'Browser tab title', nl: 'Cases', en: 'Cases' },
      {
        key: 'cases.meta.description',
        label: 'Search engine description',
        multiline: true,
        nl: 'Bekijk geselecteerde videoproductie-cases van Sakusei Studio. Van brand films tot social content — elk project is een verhaal.',
        en: 'Browse selected video production cases by Sakusei Studio. From brand films to social content — every project is a story.',
      },
      { key: 'cases.hero.subtitle', label: 'Hero label', nl: 'Ons werk', en: 'Our work' },
      { key: 'cases.hero.title', label: 'Hero heading', nl: 'Geselecteerde [Cases.]', en: 'Selected [Cases.]' },
      {
        key: 'cases.hero.description',
        label: 'Hero paragraph',
        multiline: true,
        nl: 'Elk project is een verhaal. Hieronder ziet u hoe wij de passie achter uiteenlopende merken vertalen naar visuals die blijven hangen.',
        en: 'Every project is a story. Below you can see how we translate the passion behind a range of brands into visuals that stick.',
      },
      { key: 'cases.cta.title', label: 'Closing banner heading', nl: 'Uw project hier?', en: 'Your project here?' },
      {
        key: 'cases.cta.description',
        label: 'Closing banner text',
        multiline: true,
        nl: 'Laten we samen iets maken waar u trots op bent.',
        en: "Let's make something you'll be proud of.",
      },
      { key: 'cases.cta.button', label: 'Closing banner button', nl: 'Start een project', en: 'Start a project' },
    ],
  },
  {
    name: 'caseDetail',
    title: 'Case detail page',
    entries: [
      { key: 'caseDetail.back', label: 'Back link', nl: 'Terug naar cases', en: 'Back to cases' },
      { key: 'caseDetail.meta.type', label: 'Fact label: type', nl: 'Type', en: 'Type' },
      { key: 'caseDetail.meta.year', label: 'Fact label: year', nl: 'Jaar', en: 'Year' },
      { key: 'caseDetail.meta.duration', label: 'Fact label: duration', nl: 'Duur', en: 'Duration' },
      { key: 'caseDetail.meta.platforms', label: 'Fact label: platforms', nl: 'Platformen', en: 'Platforms' },
      { key: 'caseDetail.brief.subtitle', label: 'Brief section label', nl: 'De opdracht', en: 'The brief' },
      { key: 'caseDetail.brief.title', label: 'Brief section heading', nl: 'Wat de klant wilde.', en: 'What the client wanted.' },
      { key: 'caseDetail.gallery.label', label: 'Gallery label', nl: 'Sfeerimpressie', en: 'Impression' },
      {
        key: 'caseDetail.process.subtitle',
        label: 'Process section label',
        nl: 'Hoe we dit hebben aangepakt',
        en: 'How we approached this',
      },
      { key: 'caseDetail.process.title', label: 'Process section heading', nl: 'Het proces.', en: 'The process.' },
      { key: 'caseDetail.approach.subtitle', label: 'Approach section label', nl: 'Onze aanpak', en: 'Our approach' },
      {
        key: 'caseDetail.approach.title',
        label: 'Approach section heading',
        nl: 'Wat we hebben gedaan.',
        en: 'What we did.',
      },
      { key: 'caseDetail.effect.subtitle', label: 'Results section label', nl: 'resultaten', en: 'results' },
      { key: 'caseDetail.effect.title', label: 'Results section heading', nl: 'Het effect.', en: 'The impact.' },
      {
        key: 'caseDetail.video.label',
        label: 'Video section label',
        nl: 'Bekijk het eindresultaat.',
        en: 'Watch the final result.',
      },
      { key: 'caseDetail.next.subtitle', label: 'Next case label', nl: 'Volgende case', en: 'Next case' },
      {
        key: 'caseDetail.next.button',
        label: 'Next case button ({name} = case name)',
        nl: 'Bekijk {name}',
        en: 'View {name}',
      },
    ],
  },
  {
    name: 'pricing',
    title: 'Process & pricing',
    entries: [
      { key: 'pricing.meta.title', label: 'Browser tab title', nl: 'Proces & Prijzen', en: 'Process & Pricing' },
      {
        key: 'pricing.meta.description',
        label: 'Search engine description',
        multiline: true,
        nl: 'Transparante prijzen en een helder werkproces. Ontdek onze pakketten en hoe wij van concept tot scherm werken.',
        en: 'Transparent pricing and a clear process. Discover our packages and how we work from concept to screen.',
      },
      { key: 'pricing.hero.subtitle', label: 'Hero label', nl: 'Hoe we werken', en: 'How we work' },
      { key: 'pricing.hero.title', label: 'Hero heading', nl: 'Proces & [Prijzen.]', en: 'Process & [Pricing.]' },
      {
        key: 'pricing.hero.description',
        label: 'Hero paragraph',
        multiline: true,
        nl: 'Transparant, persoonlijk en altijd op maat. Wij geloven in heldere communicatie en eerlijke prijzen voor uitzonderlijke kwaliteit.',
        en: 'Transparent, personal and always tailored. We believe in clear communication and fair pricing for exceptional quality.',
      },
      { key: 'pricing.process.subtitle', label: 'Process section label', nl: 'Ons werkproces', en: 'Our process' },
      {
        key: 'pricing.process.title',
        label: 'Process section heading',
        nl: 'Van gesprek tot scherm.',
        en: 'From conversation to screen.',
      },
      { key: 'pricing.steps.1.step', label: 'Step 1 number', nl: 'Stap 01', en: 'Step 01' },
      { key: 'pricing.steps.1.title', label: 'Step 1 title', nl: 'Kennismaking & intake', en: 'Introduction & intake' },
      {
        key: 'pricing.steps.1.description',
        label: 'Step 1 text',
        multiline: true,
        nl: 'We plannen een vrijblijvend gesprek - telefonisch of op locatie. We leren uw merk, uw doelen en doelgroep kennen. Geen standaard intake maar een echt gesprek die de basis legt voor onze samenwerking.',
        en: 'We schedule a no-obligation conversation — by phone or on location. We get to know your brand, your goals and your audience. Not a standard intake, but a real conversation that lays the groundwork for working together.',
      },
      { key: 'pricing.steps.2.step', label: 'Step 2 number', nl: 'Stap 02', en: 'Step 02' },
      { key: 'pricing.steps.2.title', label: 'Step 2 title', nl: 'Concept & Strategie', en: 'Concept & strategy' },
      {
        key: 'pricing.steps.2.description',
        label: 'Step 2 text',
        multiline: true,
        nl: 'Wij ontwikkelen een creatief concept op basis van uw verhaal. Script, storyboard, locatiescouting, styling — alles wordt in detail uitgewerkt. U krijgt een helder plan voorgelegd vóórdat we één shot doen.',
        en: 'We develop a creative concept based on your story. Script, storyboard, location scouting, styling — everything worked out in detail. You get a clear plan before we shoot a single frame.',
      },
      { key: 'pricing.steps.3.step', label: 'Step 3 number', nl: 'Stap 03', en: 'Step 03' },
      { key: 'pricing.steps.3.title', label: 'Step 3 title', nl: 'Productie', en: 'Production' },
      {
        key: 'pricing.steps.3.description',
        label: 'Step 3 text',
        multiline: true,
        nl: 'Filmdagen met professionele camera-apparatuur, waarbij wij het volledige technische traject uit handen nemen. Van belichting en camera tot geluid. Alles wordt zorgvuldig verzorgd met de juiste gear en expertise. Zo kunt u zich volledig richten op uw rol, terwijl wij zorgen voor een soepel draaiende productie en het eindresultaat.',
        en: 'Filming days with professional camera equipment, with the entire technical side taken off your hands. From lighting and camera to sound. Everything is handled carefully with the right gear and expertise, so you can focus entirely on your role while we take care of a smooth production and the final result.',
      },
      { key: 'pricing.steps.4.step', label: 'Step 4 number', nl: 'Stap 04', en: 'Step 04' },
      { key: 'pricing.steps.4.title', label: 'Step 4 title', nl: 'Post - productie', en: 'Post-production' },
      {
        key: 'pricing.steps.4.description',
        label: 'Step 4 text',
        multiline: true,
        nl: 'Professionele montage, kleurcorrectie, muziek en motion graphics. U ontvangt een concept-edit voor feedback. Twee rondes revisie zijn altijd inbegrepen.',
        en: 'Professional editing, colour grading, music and motion graphics. You receive a draft edit for feedback. Two rounds of revisions are always included.',
      },
      { key: 'pricing.steps.5.step', label: 'Step 5 number', nl: 'Stap 05', en: 'Step 05' },
      {
        key: 'pricing.steps.5.title',
        label: 'Step 5 title',
        nl: 'Oplevering & Distributie',
        en: 'Delivery & distribution',
      },
      {
        key: 'pricing.steps.5.description',
        label: 'Step 5 text',
        multiline: true,
        nl: "U ontvangt de video's in alle benodigde formaten — klaar voor YouTube, Instagram, LinkedIn of uw website. Op aanvraag adviseren wij ook over distributiestrategie en advertentie-inzet.",
        en: 'You receive the videos in every format you need — ready for YouTube, Instagram, LinkedIn or your website. On request we also advise on distribution strategy and paid advertising.',
      },
      { key: 'pricing.plans.subtitle', label: 'Packages section label', nl: 'Transparante prijzen', en: 'Transparent pricing' },
      { key: 'pricing.plans.title', label: 'Packages section heading', nl: 'KIES UW PAKKET', en: 'CHOOSE YOUR PACKAGE' },
      {
        key: 'pricing.plans.description',
        label: 'Packages paragraph',
        multiline: true,
        nl: 'Alle pakketten inclusief concept, productie en post-productie. Prijzen exclusief BTW. Maatwerk is altijd mogelijk.',
        en: 'All packages include concept, production and post-production. Prices exclude VAT. Custom work is always possible.',
      },
      { key: 'pricing.card.button', label: 'Package card button', nl: 'Plan een kennismaking', en: 'Book an intro call' },
      { key: 'pricing.cta.title', label: 'Closing banner heading', nl: 'Twijfelt u nog?', en: 'Still unsure?' },
      {
        key: 'pricing.cta.description',
        label: 'Closing banner text',
        multiline: true,
        nl: 'Een uniek verhaal vraagt soms om een unieke aanpak. Niet ieder merk past in een standaard pakket. Daarom ontwikkelen wij ook maatwerkconcepten voor campagnes, employer branding, events, documentaires en doorlopende contentproducties.',
        en: 'A unique story sometimes calls for a unique approach. Not every brand fits a standard package. That is why we also develop custom concepts for campaigns, employer branding, events, documentaries and ongoing content production.',
      },
      { key: 'pricing.cta.button', label: 'Closing banner button', nl: 'Bespreek uw project', en: 'Discuss your project' },
    ],
  },
  {
    name: 'contact',
    title: 'Contact page',
    entries: [
      { key: 'contact.meta.title', label: 'Browser tab title', nl: 'Contact', en: 'Contact' },
      {
        key: 'contact.meta.description',
        label: 'Search engine description',
        multiline: true,
        nl: 'Neem contact op met Sakusei Studio. Plan een vrijblijvend gesprek en ontdek wat wij voor uw merk kunnen betekenen.',
        en: 'Get in touch with Sakusei Studio. Book a no-obligation call and discover what we can do for your brand.',
      },
      { key: 'contact.hero.subtitle', label: 'Hero label', nl: 'Neem contact op', en: 'Get in touch' },
      { key: 'contact.hero.title', label: 'Hero heading', nl: 'Laten we [praten.]', en: "Let's [talk.]" },
      { key: 'contact.intro.title', label: 'Intro heading', nl: 'Een verhaal te vertellen?', en: 'Got a story to tell?' },
      {
        key: 'contact.intro.description',
        label: 'Intro paragraph',
        multiline: true,
        nl: 'Wij luisteren graag. Of u nu een idee heeft of nog niet weet waar te beginnen — een gesprek kost niets en brengt altijd iets op.',
        en: "We're happy to listen. Whether you have an idea or have no idea where to start — a conversation costs nothing and always brings something.",
      },
      { key: 'contact.label.email', label: 'Label: email', nl: 'E-mail', en: 'Email' },
      { key: 'contact.label.location', label: 'Label: location', nl: 'Locatie', en: 'Location' },
      { key: 'contact.label.responseTime', label: 'Label: response time', nl: 'Responstijd', en: 'Response time' },
      { key: 'contact.label.social', label: 'Label: social media', nl: 'Sociale media', en: 'Social media' },
      { key: 'contact.cta.button', label: 'Booking button', nl: 'Plan een gesprek', en: 'Book a call' },
    ],
  },
  {
    name: 'notFound',
    title: '404 page',
    entries: [
      { key: 'notFound.hero.subtitle', label: 'Hero label', nl: 'Error 404', en: 'Error 404' },
      { key: 'notFound.hero.title', label: 'Hero heading', nl: 'Deze scène is [geknipt.]', en: 'This scene got [cut.]' },
      {
        key: 'notFound.hero.description',
        label: 'Hero paragraph',
        multiline: true,
        nl: 'De pagina die u zoekt bestaat niet (meer) of is verplaatst. Geen zorgen, de rest van de film staat nog gewoon klaar.',
        en: "The page you're looking for doesn't exist or has moved. No worries, the rest of the film is still ready to roll.",
      },
      { key: 'notFound.cta.home', label: 'Main button', nl: 'Terug naar home', en: 'Back to home' },
      { key: 'notFound.cta.cases', label: 'Second button', nl: 'Bekijk cases', en: 'View cases' },
    ],
  },
  {
    name: 'footer',
    title: 'Footer',
    entries: [
      { key: 'footer.pages', label: 'Column heading: pages', nl: "Pagina's", en: 'Pages' },
      { key: 'footer.services', label: 'Column heading: services', nl: 'Diensten', en: 'Services' },
      { key: 'footer.contact', label: 'Column heading: contact', nl: 'Contact', en: 'Contact' },
      { key: 'footer.service.1', label: 'Service 1', nl: 'Brand Films', en: 'Brand films' },
      { key: 'footer.service.2', label: 'Service 2', nl: 'Social Content', en: 'Social content' },
      { key: 'footer.service.3', label: 'Service 3', nl: 'Marketing Strategie', en: 'Marketing strategy' },
      { key: 'footer.service.4', label: 'Service 4', nl: 'Videoproductie', en: 'Video production' },
      { key: 'footer.comingSoon', label: 'Empty services placeholder', nl: 'Binnenkort', en: 'Coming soon' },
      { key: 'footer.backToTop', label: 'Back to top (accessibility)', nl: 'Terug naar boven', en: 'Back to top' },
      {
        key: 'footer.copyright',
        label: 'Copyright line ({year} = current year)',
        nl: '© {year} Sakusei Studio. Alle rechten voorbehouden.',
        en: '© {year} Sakusei Studio. All rights reserved.',
      },
    ],
  },
]

/** Flat lookup of every entry by key, built from the groups above. */
export const translationEntries: Record<string, TranslationEntry> = Object.fromEntries(
  translationGroups.flatMap((group) => group.entries.map((entry) => [entry.key, entry]))
)

export const translationKeys = Object.keys(translationEntries)

/**
 * Sanity field names cannot contain dots, so `home.hero.title` is stored as
 * `home_hero_title`. Shared by the schema, the query and the seed script.
 */
export function fieldNameForKey(key: string): string {
  return key.replace(/\./g, '_')
}
