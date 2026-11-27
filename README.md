# Sakusei Studio website

Next.js site with a Sanity studio at `/studio`. All page text (Dutch + English), cases, pricing plans, contact details and SEO are edited in the studio.

## Development

```bash
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # site on http://localhost:3000, studio on /studio
```

## How content works

- **Pages** (homepage, about, cases, process & pricing, contact, and any page the editor adds) are a list of blocks. Block types are defined in `sanity/schemas/blocks.ts` and rendered by `app/src/components/blocks`. Pages are served by `app/(site)/[lang]/page.tsx` (homepage) and `app/(site)/[lang]/[...slug]/page.tsx` (everything else).
- **Built-in content** for those pages lives in `lib/pageDefaults.ts`. The site falls back to it until Sanity has pages (or when Sanity can't be reached), and the sync script writes it into Sanity as the starting point.
- **Shared text** (case page template, 404, menu & footer, SEO) is defined in `lib/i18n/translations.ts`; its studio forms are generated from that file and read with `t('key')`, `t.list()`, `t.link()` and `t.image()`.
- **Cases** and **pricing plans** are their own documents; the case page at `/cases/<slug>` is a fixed template.
- **Adding a block type:** add the schema in `blocks.ts` and a component in the `BLOCKS` map in `app/src/components/blocks`.

## Scripts

```bash
# Create the pages and fill empty studio fields with the current content.
# Non-destructive; safe to re-run. Always try --dry-run first.
node --env-file=.env.local scripts/sync-page-content.mjs --dry-run
node --env-file=.env.local scripts/sync-page-content.mjs
```

## Publishing changes instantly (optional)

Without this, published changes appear on the site within about a minute.

1. Set `SANITY_REVALIDATE_SECRET` (a long random string) in the hosting environment.
2. In sanity.io/manage → API → Webhooks, add a webhook to `https://<your-domain>/api/revalidate` with the same secret, triggered on create/update/delete.

## Sanity project settings to check

- **CORS origins** (sanity.io/manage → API): the production domain must be listed *with credentials allowed*, or the studio can't log in. Remove any `localhost` origins you don't use.
- **Members**: give the editor the *Editor* role, not *Administrator*.
- **Tokens**: the write token in `.env.local` is only for the scripts — never add it to the hosting environment or prefix it with `NEXT_PUBLIC_`.
