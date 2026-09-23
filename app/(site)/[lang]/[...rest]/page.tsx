import { notFound } from "next/navigation";

/**
 * Catches every URL that no other route under `[lang]` matches, so unknown
 * paths render the localized `not-found.tsx` inside the site layout instead of
 * Next's bare default 404.
 */
export default function CatchAll() {
  notFound();
}
