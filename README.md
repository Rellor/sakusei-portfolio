# Sakusei Studio website

Next.js site with a Sanity studio at `/studio`. All page text (Dutch + English), cases, pricing plans, contact details and SEO are edited in the studio.

## Development

```bash
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # site on http://localhost:3000, studio on /studio
```

## How content works

- **Page text** lives in `lib/i18n/translations.ts`, grouped per page and section. That file is the single source of truth for *which* texts exist and their defaults; the studio form for each page is generated from it. Anything filled in in Sanity wins over the default.
- **Lists** (steps, keywords, services …) are `kind: 'list'` entries; read them in a page with `t.list('key')`.
- **Adding text:** add an entry to `translations.ts`, use it via `t('key')`, then run the sync script below so the field appears pre-filled in the studio.

## Scripts

```bash
# Fill empty studio fields with the current text, and set up drag-and-drop order.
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
