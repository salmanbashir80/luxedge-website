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
 * Exact category slugs and category-slug tokens where adult/intimate Adsterra
 * units are permitted. Never applied to `/` (home) or `/product/*` (listings).
 */
export const ADULT_CATEGORY_SLUGS: ReadonlySet<string> = new Set([
  'lingerie-and-intimates',
  'lingerie-intimates',
  'lingerie',
  'intimates',
  'swimwear',
  'swimsuits',
  'swimsuit',
  'bikinis',
  'bikini',
  'bras',
  'bra',
  'bralettes',
  'bralette',
  'corsets',
  'bodysuits',
  'shapewear',
  'babydoll',
  'chemise',
  'adult',
]);

const ADULT_CATEGORY_TOKEN_RE =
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

/**
 * Returns `true` ONLY when `pathname` is a `/category/:slug` route matching an
 * adult/intimate/swimwear/bra category slug. Home (`/`) and product (`/product/*`)
 * routes always return `false`.
 */
export function isAdultCategoryPath(rawPathname: string): boolean {
  const pathname = normalizePathname(rawPathname);
  const match = pathname.match(/^\/category\/([^/]+)$/);
  if (!match) return false;

  let slug = match[1];
  try {
    slug = decodeURIComponent(slug).toLowerCase();
  } catch {
    slug = slug.toLowerCase();
  }

  return ADULT_CATEGORY_SLUGS.has(slug) || ADULT_CATEGORY_TOKEN_RE.test(slug);
}

/**
 * Enforces LuxEdge's route-level ad policy:
 * - Blocked routes (cart/checkout/admin/auth/orders/wishlist): zero ads
 * - Home (`/`): balanced standard ads only — adult ads NEVER allowed
 * - Adult categories (`/category/lingerie-and-intimates`, `/category/swimwear`, etc.): adult-allowed tier
 * - Product listings (`/product/*`): balanced standard ads only (Pinterest-clean)
 * - Other public pages (`/shop`, non-adult `/category/*`, `/blog*`, etc.): balanced standard ads only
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
 * Non-adult routes (`home`, `product`, `standard`) can NEVER receive `adsterraAdultZoneUrl`.
 */
export function resolveAdsterraUnit(
  policy: AdRoutePolicy,
  cfg: AdsterraConfigLike,
): ResolvedAdsterraUnit | null {
  if (!policy.adsAllowed || cfg.adsterraEnabled !== true) {
    return null;
  }

  const standardScript = (cfg.adsterraZoneUrl || '').trim() || PRIMARY_ADSTERRA_NATIVE_SCRIPT;
  const standardContainer = (cfg.adsterraContainerId || '').trim() || PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID;

  if (policy.pageType === 'adult_category' && policy.allowAdultAds && cfg.adsterraAdultEnabled !== false) {
    const adultScript = (cfg.adsterraAdultZoneUrl || '').trim();
    const adultContainer = (cfg.adsterraAdultContainerId || '').trim();
    return {
      tier: 'adult-allowed',
      scriptUrl: adultScript && adultContainer ? adultScript : standardScript,
      containerId: adultScript && adultContainer ? adultContainer : standardContainer,
    };
  }

  return {
    tier: 'standard',
    scriptUrl: standardScript,
    containerId: standardContainer,
  };
}

export interface AdultProductLike {
  category?: string | null;
  categorySlug?: string | null;
  categories?: { name?: string | null; slug?: string | null } | null;
  tags?: unknown;
  slug?: string | null;
}

const ADULT_PRODUCT_TAG_RE = /^(adult|lingerie|intimates?|swimwear|swimsuits?|bikinis?|bralettes?|corsets?|bodysuits?|shapewear|babydoll|chemise)$/i;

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
 * Returns `true` for adult/intimate/swimwear catalog listings so they are
 * rendered ONLY on adult category routes (`/category/lingerie-and-intimates`)
 * and never leak onto `/` (home), `/shop`, or non-adult category pages.
 */
export function isAdultProduct(p: AdultProductLike | null | undefined): boolean {
  if (!p) return false;

  const catSlug = String(p.categorySlug || p.categories?.slug || '')
    .trim()
    .toLowerCase();
  if (catSlug && (ADULT_CATEGORY_SLUGS.has(catSlug) || ADULT_CATEGORY_TOKEN_RE.test(catSlug))) {
    return true;
  }

  const catName = String(p.category || p.categories?.name || '').trim();
  if (catName && /lingerie|intimate|swimwear|swimsuit|\badult\b/i.test(catName)) {
    return true;
  }

  const tags = parsePolicyTags(p.tags);
  return tags.some((tag) => ADULT_PRODUCT_TAG_RE.test(tag));
}
