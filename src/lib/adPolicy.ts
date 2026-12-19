export type AdPageType = 'blocked' | 'home' | 'adult_category' | 'product' | 'standard';

export interface AdRoutePolicy {
  pageType: AdPageType;
  adsAllowed: boolean;
  allowAdultAds: boolean;
  allowPopunder: boolean;
}

export interface AdsterraConfigLike {
  adsterraEnabled?: boolean;
  adsterraZoneUrl?: string;
  adsterraContainerId?: string;
  adsterraAdultEnabled?: boolean;
  adsterraAdultZoneUrl?: string;
  adsterraAdultContainerId?: string;
  adsterraPopunderEnabled?: boolean;
}

export interface ResolvedAdsterraUnit {
  tier: 'standard' | 'adult-allowed';
  scriptUrl: string;
  containerId: string;
}

export const PRIMARY_ADSTERRA_NATIVE_SCRIPT =
  'https://pl25509212.profitableratecpmnetwork.com/11967f6c35e05352ed496c96f6d8ddf4/invoke.js';
export const PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID = 'container-11967f6c35e05352ed496c96f6d8ddf4';

/**
 * The ONLY route that may receive the Adsterra (adult-capable) unit is the
 * separate 18+ adult wellness page `/category/adult-toys`. Home, /shop, product
 * pages, lingerie and every other category get non-adult house promos only.
 */
export const ADULT_CATEGORY_SLUGS: ReadonlySet<string> = new Set([
  'adult-toys',
]);

/** Catalog categories treated as 18+ adult listings for isolation purposes.
 *  Both stay off home, /shop, related non-adult pages and category pages other
 *  than their own; only adult-toys is the adult ad route. */
export const ADULT_CATALOG_CATEGORY_SLUGS: ReadonlySet<string> = new Set([
  'adult-toys',
  'lingerie-and-intimates',
]);

/** Product-level category tokens used only for catalog isolation (isAdultProduct). */
const ADULT_PRODUCT_CATEGORY_RE =
  /(^|-)(lingerie|intimates|swimwear|swimsuits?|bikinis?|bras?|bralettes?|corsets?|bodysuits?|shapewear|babydoll|chemise|adult)(-|$)/;

function normalizePathname(rawPathname: string): string {
  const withoutQuery = rawPathname.split(/[?#]/)[0] || '/';
  const normalized = withoutQuery.replace(/\/+$/, '') || '/';
  return normalized.toLowerCase();
}

function isBlockedRoute(pathname: string): boolean {
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/cart' ||
    pathname.startsWith('/cart/') ||
    pathname === '/checkout' ||
    pathname.startsWith('/checkout/') ||
    pathname === '/login' ||
    pathname.startsWith('/login/') ||
    pathname === '/signup' ||
    pathname.startsWith('/signup/') ||
    pathname === '/orders' ||
    pathname.startsWith('/orders/') ||
    pathname === '/wishlist' ||
    pathname.startsWith('/wishlist/') ||
    pathname === '/account' ||
    pathname.startsWith('/account/') ||
    pathname === '/blog/write'
  );
}

function categorySlugFromPath(rawPathname: string): string | null {
  const pathname = normalizePathname(rawPathname);
  const match = pathname.match(/^\/category\/([^/]+)$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]).toLowerCase();
  } catch {
    return match[1].toLowerCase();
  }
}

/**
 * Returns `true` ONLY for the adult ad category route `/category/adult-toys`.
 * Home (`/`), /shop, product, lingerie and all other categories return `false`.
 */
export function isAdultCategoryPath(rawPathname: string): boolean {
  const slug = categorySlugFromPath(rawPathname);
  return slug !== null && ADULT_CATEGORY_SLUGS.has(slug);
}

/** True for the adult catalog pages where adult listings are allowed to render:
 *  `/category/adult-toys` and `/category/lingerie-and-intimates`. */
export function isAdultCatalogCategoryPath(rawPathname: string): boolean {
  const slug = categorySlugFromPath(rawPathname);
  return slug !== null && ADULT_CATALOG_CATEGORY_SLUGS.has(slug);
}

/**
 * Enforces LuxEdge's route-level ad policy:
 * - Blocked routes (cart/checkout/admin/auth/orders/wishlist): zero ads
 * - Home (`/`): balanced standard ads only — adult ads NEVER allowed
 * - Adult page (`/category/adult-toys` only): adult-allowed tier
 * - Product listings (`/product/*`): balanced non-adult house ads only (Pinterest-clean)
 * - Other public pages (`/shop`, lingerie and other `/category/*`, `/blog*`, etc.): balanced non-adult house ads only
 * - Popunder is disabled globally across every route.
 */
export function classifyAdRoute(rawPathname: string): AdRoutePolicy {
  const pathname = normalizePathname(rawPathname);

  if (isBlockedRoute(pathname)) {
    return {
      pageType: 'blocked',
      adsAllowed: false,
      allowAdultAds: false,
      allowPopunder: false,
    };
  }

  if (pathname === '/') {
    return {
      pageType: 'home',
      adsAllowed: true,
      allowAdultAds: false,
      allowPopunder: false,
    };
  }

  if (isAdultCategoryPath(pathname)) {
    return {
      pageType: 'adult_category',
      adsAllowed: true,
      allowAdultAds: true,
      allowPopunder: false,
    };
  }

  if (pathname.startsWith('/product/')) {
    return {
      pageType: 'product',
      adsAllowed: true,
      allowAdultAds: false,
      allowPopunder: false,
    };
  }

  return {
    pageType: 'standard',
    adsAllowed: true,
    allowAdultAds: false,
    allowPopunder: false,
  };
}

/**
 * Resolves the concrete Adsterra unit for a classified route policy.
 * ONLY the adult page route (`adult_category`, i.e. /category/adult-toys) may
 * load Adsterra. Home, /shop, product, lingerie and standard routes return
 * `null` so the network script (which can serve adult creatives) never mounts
 * there; those routes render non-adult house promos inside the same reserved
 * Sponsored zone instead.
 */
export function resolveAdsterraUnit(
  policy: AdRoutePolicy,
  cfg: AdsterraConfigLike,
): ResolvedAdsterraUnit | null {
  if (
    !policy.adsAllowed ||
    policy.pageType !== 'adult_category' ||
    !policy.allowAdultAds ||
    cfg.adsterraEnabled !== true ||
    cfg.adsterraAdultEnabled === false
  ) {
    return null;
  }

  const standardScript = (cfg.adsterraZoneUrl || '').trim() || PRIMARY_ADSTERRA_NATIVE_SCRIPT;
  const standardContainer = (cfg.adsterraContainerId || '').trim() || PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID;
  const adultScript = (cfg.adsterraAdultZoneUrl || '').trim();
  const adultContainer = (cfg.adsterraAdultContainerId || '').trim();

  return {
    tier: 'adult-allowed',
    scriptUrl: adultScript && adultContainer ? adultScript : standardScript,
    containerId: adultScript && adultContainer ? adultContainer : standardContainer,
  };
}

export interface AdultProductLike {
  category?: string | null;
  categorySlug?: string | null;
  categories?: { name?: string | null; slug?: string | null } | null;
  tags?: unknown;
  slug?: string | null;
}

const ADULT_PRODUCT_TAG_RE = /^(adult|adults|18\+|adult[-_ ]?toys?|lingerie|intimates?|swimwear|swimsuits?|bikinis?|bralettes?|corsets?|bodysuits?|shapewear|babydoll|chemise)$/i;

function parsePolicyTags(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t ?? '').trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => String(t ?? '').trim()).filter(Boolean);
        }
      } catch {
        // fall through to delimited split
      }
    }
    return trimmed
      .split(/[,;|]+/)
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Returns `true` for adult/intimate/toys catalog listings so they are rendered
 * ONLY on the dedicated adult category route (`/category/adult-toys`) and
 * never leak onto `/` (home), `/shop`, `/category/lingerie-and-intimates`,
 * or non-adult category pages.
 */
export function isAdultProduct(p: AdultProductLike | null | undefined): boolean {
  if (!p) return false;

  const catSlug = String(p.categorySlug || p.categories?.slug || '')
    .trim()
    .toLowerCase();
  if (catSlug && (ADULT_CATALOG_CATEGORY_SLUGS.has(catSlug) || ADULT_PRODUCT_CATEGORY_RE.test(catSlug))) {
    return true;
  }

  const catName = String(p.category || p.categories?.name || '').trim();
  if (catName && /lingerie|intimate|swimwear|swimsuit|\badults?\b/i.test(catName)) {
    return true;
  }

  const tags = parsePolicyTags(p.tags);
  return tags.some((tag) => ADULT_PRODUCT_TAG_RE.test(tag));
}
