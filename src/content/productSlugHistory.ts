// ============================================================================
// LUXEDGE — PRODUCT SLUG HISTORY (supplier slug → clean Luxedge slug)
//
// WHY THIS FILE EXISTS
// The catalogue was imported from a supplier feed, so a third of the public PDP
// URLs were the feed's own keyword strings rather than product names — up to
// 122 characters of concatenated attributes. Two of them also carried an
// unsupported claim *inside the URL itself*
// (`foldable-pet-carrier-backpack-airline-approved-…`,
// `orthopedic-memory-foam-dog-bed-joint-support-…`), which the served-text
// claim scan cannot see because it only reads page copy, and one began with a
// garbled supplier token (`love-my-owneri-…`). A URL is public-facing copy: a
// reviewer reads it in the sitemap and a buyer reads it in the address bar.
//
// WHAT THIS MAP IS FOR
//   1. `worker/index.ts` builds a permanent redirect for every OLD path, so an
//      indexed or bookmarked supplier URL merges into the canonical clean URL
//      instead of dead-ending (an internal link to a renamed slug would 301,
//      which the crawl audit reports).
//   2. The regression test asserts the rename was applied completely: every old
//      slug must be gone from the curated copy map, and every new slug that had
//      curated copy must still have it (renaming a key without renaming the
//      database row would silently thin that PDP back to a fallback page).
//
// ADDING A RENAME: add the pair here, rename the matching `PRODUCT_CONTENT` key,
// and update `products.slug` in the database to the same value. Nothing else.
// ============================================================================

/** old (supplier feed) slug → new (Luxedge) slug. The legacy pet-product
 *  renames were removed with the pet catalog cleanup; add new fashion renames
 *  here when a published product URL changes. */
export const PRODUCT_SLUG_RENAMES: Record<string, string> = {};

/** Slugs that must never appear in a public product URL again. A product slug
 * is customer-facing copy, so it is held to the same standard as the page:
 * no unsupported claim (airline approval, joint/health benefit), no supplier
 * feed token, no `-2`/`-3` duplicate marker, and short enough to read. */
export const FORBIDDEN_SLUG_PATTERNS: RegExp[] = [
  /airline[- ]approved/i,
  /tsa[- ]approved/i,
  /iata[- ]approved/i,
  /joint[- ]support/i,
  /orthopedic-.*joint/i,
  /\b2pcs\b|\b\d+pcs\b/i,
  /owneri/i,
  /bottoming/i,
  /explosion[- ]proof/i,
];

/** Longest acceptable public product slug. The clean names in this catalogue
 * top out well below this; the supplier feed produced 87–122 character URLs. */
export const MAX_SLUG_LENGTH = 70;

/**
 * Old public paths that must permanently redirect to the clean URL.
 * Consumed by `LEGACY_PATH_REDIRECTS` in the worker.
 */
export function productSlugRedirects(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [oldSlug, newSlug] of Object.entries(PRODUCT_SLUG_RENAMES)) {
    out[`/product/${oldSlug}`] = `/product/${newSlug}`;
  }
  return out;
}
