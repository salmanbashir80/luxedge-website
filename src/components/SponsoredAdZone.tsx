import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getConsent, type ConsentChoice } from '../lib/consent';
import { getCachedEffectiveConfig, getEffectiveConfig, isExcludedPath, type MarketingConfig, type PlacementKey } from '../lib/marketing';
import { classifyAdRoute, PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID, resolveAdsterraUnit } from '../lib/adPolicy';
import AdSenseAd from './AdSenseAd';

// ============================================================================
// LUXEDGE — DEDICATED RESERVED SPONSORED AD ZONES (Zero-CLS, Lazy-Loaded)
//
// Design & safety guarantees:
//   1. Fixed responsive min-height + CSS `contain: layout style` + `isolation:
//      isolate` so surrounding content never jumps (0 CLS) and ad creatives can
//      never escape z-index stacking to cover buttons, nav, or checkout.
//   2. Strictly lazy-loaded via IntersectionObserver (rootMargin: 250px) so
//      below-the-fold ad scripts never compete with LCP / FCP.
//   3. Consent-aware: honors `src/lib/consent.ts` and listens for the
//      `luxedge-consent` event; declined visitors never load or see ad units.
//   4. Route-gated via `src/lib/adPolicy.ts`:
//      - Never mounts on /cart, /checkout, /login, /signup, /admin, /orders, /wishlist
//      - Adult ads are strictly confined to adult-category routes
//      - Home (`/`) and product/listing pages always use the standard non-adult unit
//   5. Popunder-free: uses ONLY the Adsterra Native Banner container unit
//      (`pl25509212` / `container-11967f6c35e05352ed496c96f6d8ddf4`) or optional
//      adult-category native container, and purges aggressive popunder scripts.
// ============================================================================

export type AdZoneId =
  | 'home_in_feed'
  | 'shop_between_rows'
  | 'shop_adult_category'
  | 'product_below_details'
  | 'blog_after_intro'
  | 'blog_mid_article';

export interface AdZoneSpec {
  id: AdZoneId;
  /** Accessible landmark label. */
  ariaLabel: string;
  /** Responsive min-height classes for the inner ad canvas (prevents CLS). */
  canvasMinHeightClass: string;
  /** Responsive outer wrapper spacing/width classes. */
  wrapperClass: string;
  /** Existing AdSense manual placement key (only when AdSense is active). */
  adsensePlacement: PlacementKey;
  /** Whether this zone claims the primary Adsterra Native Banner container. */
  primaryNative: boolean;
}

export const AD_ZONE_SPECS: Record<AdZoneId, AdZoneSpec> = {
  home_in_feed: {
    id: 'home_in_feed',
    ariaLabel: 'Sponsored in-feed recommendations',
    canvasMinHeightClass: 'min-h-[216px] sm:min-h-[206px] lg:min-h-[196px]',
    wrapperClass: 'mt-8 sm:mt-10',
    adsensePlacement: 'home_between_sections',
    primaryNative: true,
  },
  shop_between_rows: {
    id: 'shop_between_rows',
    ariaLabel: 'Sponsored collection spotlight',
    canvasMinHeightClass: 'min-h-[216px] sm:min-h-[196px] lg:min-h-[176px]',
    wrapperClass: 'my-6 sm:my-8',
    adsensePlacement: 'shop_after_row',
    primaryNative: true,
  },
  shop_adult_category: {
    id: 'shop_adult_category',
    ariaLabel: 'Sponsored adult collection recommendations',
    canvasMinHeightClass: 'min-h-[216px] sm:min-h-[196px] lg:min-h-[176px]',
    wrapperClass: 'my-6 sm:my-8',
    adsensePlacement: 'shop_after_row',
    primaryNative: true,
  },
  product_below_details: {
    id: 'product_below_details',
    ariaLabel: 'Sponsored partner showcase',
    canvasMinHeightClass: 'min-h-[216px] sm:min-h-[206px] lg:min-h-[196px]',
    wrapperClass: 'mt-8 sm:mt-10',
    adsensePlacement: 'product_below_info',
    primaryNative: true,
  },
  blog_after_intro: {
    id: 'blog_after_intro',
    ariaLabel: 'Sponsored editorial placement',
    canvasMinHeightClass: 'min-h-[216px] sm:min-h-[206px]',
    wrapperClass: 'my-6 sm:my-7',
    adsensePlacement: 'blog_in_article',
    primaryNative: true,
  },
  blog_mid_article: {
    id: 'blog_mid_article',
    ariaLabel: 'Sponsored mid-article placement',
    canvasMinHeightClass: 'min-h-[216px] sm:min-h-[206px]',
    wrapperClass: 'my-7 sm:my-8',
    adsensePlacement: 'blog_in_article',
    primaryNative: false,
  },
};

// Optional secondary native banner zone for multi-slot pages (e.g. blog_mid_article)
// so two slots on the same article never create duplicate DOM IDs.
const SECONDARY_NATIVE_SCRIPT = (import.meta.env.VITE_ADSTERRA_MID_SCRIPT || '').trim();
const SECONDARY_NATIVE_CONTAINER_ID = (import.meta.env.VITE_ADSTERRA_MID_CONTAINER || '').trim();

const BLOCKED_POPUNDER_SNIPPET = '1e609a1772f1c8ac6a824ff2534ed894';

/**
 * Non-adult house promos shown on home, /shop, product pages and every
 * non-adult category. They never include adult categories or products.
 * Adsterra's network script (which can serve adult creatives) is never loaded
 * on these routes — it mounts ONLY on /category/lingerie-and-intimates.
 */
const HOUSE_PROMO_POOL = [
  { category: "Women's Clothing", href: '/category/womens-clothing', img: '/images/fashion/women-clothing.jpg', note: 'New-season layers' },
  { category: "Men's Clothing", href: '/category/mens-clothing', img: '/images/fashion/men-clothing.jpg', note: 'Everyday essentials' },
  { category: 'Dresses & Tops', href: '/category/dresses-and-tops', img: '/images/fashion/dresses-tops.jpg', note: 'Occasion-ready picks' },
  { category: 'Jackets & Outerwear', href: '/category/jackets-and-outerwear', img: '/images/fashion/jackets-outerwear.jpg', note: 'Cold-weather staples' },
  { category: 'Jewelry', href: '/category/jewelry', img: '/images/fashion/jewelry.jpg', note: 'Gifts under $60' },
  { category: 'Handbags & Wallets', href: '/category/handbags-and-wallets', img: '/images/fashion/handbags-wallets.jpg', note: 'Finishing touches' },
  { category: 'Watches', href: '/category/watches', img: '/images/fashion/watches.jpg', note: 'Classic timepieces' },
  { category: 'Sneakers & Shoes', href: '/category/sneakers-and-shoes', img: '/images/fashion/sneakers-shoes.jpg', note: 'Comfort meets style' },
] as const;

function pickHousePromos(pathname: string, zone: AdZoneId) {
  const seed = `${pathname}|${zone}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const start = hash % HOUSE_PROMO_POOL.length;
  const len = HOUSE_PROMO_POOL.length;
  return [
    HOUSE_PROMO_POOL[start],
    HOUSE_PROMO_POOL[(start + 3) % len],
    HOUSE_PROMO_POOL[(start + 5) % len],
  ];
}

/** Tracks mounted Adsterra container IDs so two slots never duplicate an HTML id. */
const activeContainerIds = new Set<string>();

/** Hard route guard in addition to marketing.ts isExcludedPath(). */
function isStrictlyBlockedPath(rawPathname: string): boolean {
  const policy = classifyAdRoute(rawPathname);
  if (!policy.adsAllowed) return true;
  const pathname = rawPathname.replace(/\/+$/, '') || '/';
  return isExcludedPath(pathname, getCachedEffectiveConfig());
}

/** Ensure aggressive popunder / social-bar scripts are never active on the page. */
function purgePopunderScripts(): void {
  if (typeof document === 'undefined') return;
  document.getElementById('adsterra-social-pop')?.remove();
  document.querySelectorAll(`script[src*="${BLOCKED_POPUNDER_SNIPPET}"]`).forEach((el) => el.remove());
}

interface SponsoredAdZoneProps {
  zone: AdZoneId;
  className?: string;
  /** Set false when the page already mounts the paired <AdSenseAd /> elsewhere. */
  includeAdSense?: boolean;
  /** Optional outer section wrapper rendered ONLY when the zone is active. */
  sectionId?: string;
  sectionClassName?: string;
}

export default function SponsoredAdZone({
  zone,
  className = '',
  includeAdSense = true,
  sectionId,
  sectionClassName = '',
}: SponsoredAdZoneProps) {
  const spec = AD_ZONE_SPECS[zone];
  const { pathname } = useLocation();
  const rootRef = useRef<HTMLElement>(null);
  const nativeMountRef = useRef<HTMLDivElement>(null);

  const [consent, setConsentState] = useState<ConsentChoice>(() =>
    typeof window !== 'undefined' ? getConsent() : null,
  );
  const [marketingCfg, setMarketingCfg] = useState<MarketingConfig>(() => getCachedEffectiveConfig());
  const [inView, setInView] = useState(false);
  const [ownsNativeId, setOwnsNativeId] = useState<string | null>(null);

  // Sync effective site-config so admin overrides and deployed site-config.json
  // immediately apply across all zones.
  useEffect(() => {
    let alive = true;
    const syncCfg = () => {
      getEffectiveConfig().then((cfg: MarketingConfig) => {
        if (alive) setMarketingCfg(cfg);
      }).catch(() => {});
    };
    syncCfg();
    window.addEventListener('luxedge-marketing-config', syncCfg);
    return () => {
      alive = false;
      window.removeEventListener('luxedge-marketing-config', syncCfg);
    };
  }, []);

  const policy = classifyAdRoute(pathname);
  const isAdultRoute = policy.pageType === 'adult_category';
  const blocked = isStrictlyBlockedPath(pathname);
  const resolvedUnit = resolveAdsterraUnit(policy, marketingCfg);
  const nativeEnabled = marketingCfg.adsterraEnabled === true && resolvedUnit !== null;
  const housePromoEnabled = policy.adsAllowed && !isAdultRoute && marketingCfg.adsterraEnabled === true;
  const manualAdSenseEnabled =
    includeAdSense &&
    !isAdultRoute &&
    marketingCfg.adsenseEnabled === true &&
    marketingCfg.manualAdsEnabled === true &&
    marketingCfg.placements[spec.adsensePlacement]?.enabled === true;
  const zoneEnabled = nativeEnabled || manualAdSenseEnabled || housePromoEnabled;

  // Sync with the existing CookieConsent banner (`luxedge-consent` custom event).
  useEffect(() => {
    const sync = () => setConsentState(getConsent());
    sync();
    window.addEventListener('luxedge-consent', sync);
    return () => window.removeEventListener('luxedge-consent', sync);
  }, []);

  // Claim a unique native container ID for this mounted zone (prevents duplicate DOM IDs).
  useEffect(() => {
    if (blocked || consent === 'declined' || !nativeEnabled || !resolvedUnit) {
      setOwnsNativeId(null);
      return;
    }
    const candidateId = spec.primaryNative
      ? resolvedUnit.containerId || PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID
      : SECONDARY_NATIVE_CONTAINER_ID && SECONDARY_NATIVE_SCRIPT
        ? SECONDARY_NATIVE_CONTAINER_ID
        : null;

    if (!candidateId || activeContainerIds.has(candidateId)) {
      setOwnsNativeId(null);
      return;
    }

    activeContainerIds.add(candidateId);
    setOwnsNativeId(candidateId);
    return () => {
      activeContainerIds.delete(candidateId);
    };
  }, [blocked, consent, nativeEnabled, resolvedUnit, spec.primaryNative, pathname]);

  // Lazy-load trigger: wait until the reserved slot is within 250px of the viewport.
  useEffect(() => {
    if (blocked || consent === 'declined' || !zoneEnabled) return;
    const el = rootRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px', threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [blocked, consent, zoneEnabled, pathname]);

  // Inject the resolved Adsterra Native Banner invoke.js ONLY when:
  //   - adsterraEnabled is explicitly true in site-config
  //   - route is eligible (never checkout/cart/admin/auth/orders/wishlist)
  //   - visitor has not declined cookies/ads
  //   - slot has scrolled within 250px of the viewport (below-the-fold lazy load)
  //   - this slot uniquely owns the native container ID
  useEffect(() => {
    purgePopunderScripts();
    if (!nativeEnabled || !resolvedUnit || blocked || consent === 'declined' || !inView || !ownsNativeId) return;
    const mount = nativeMountRef.current;
    if (!mount) return;

    const primaryId = resolvedUnit.containerId || PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID;
    const scriptSrc =
      ownsNativeId === primaryId ? resolvedUnit.scriptUrl : SECONDARY_NATIVE_SCRIPT;
    if (!scriptSrc) return;

    if (mount.querySelector('script[data-luxedge-native-ad]')) return;

    const s = document.createElement('script');
    s.async = true;
    s.setAttribute('data-cfasync', 'false');
    s.setAttribute('data-luxedge-native-ad', zone);
    s.setAttribute('data-ad-tier', resolvedUnit.tier);
    s.src = scriptSrc;
    mount.appendChild(s);

    return () => {
      s.remove();
      const container = document.getElementById(primaryId);
      if (container) container.replaceChildren();
    };
  }, [nativeEnabled, resolvedUnit, blocked, consent, inView, ownsNativeId, zone]);

  // Defence in depth: if the visitor navigates from the adult category to a
  // non-adult route, remove any Adsterra network script or injected creative so
  // adult ads cannot persist in the SPA.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isAdultRoute) {
      purgePopunderScripts();
      return;
    }
    document
      .querySelectorAll(
        'script[src*="profitableratecpmnetwork.com"], script[src*="highperformanceformat.com"], script[src*="topcreativeformat.com"], script[src*="effectivegatecpm.com"], script[data-luxedge-native-ad]',
      )
      .forEach((el) => el.remove());
    document.querySelectorAll('.sponsored-ad-zone').forEach((zoneEl) => {
      if (zoneEl.getAttribute('data-ad-tier') !== 'adult-allowed') {
        zoneEl.querySelectorAll('iframe, ins, div[id^="container-"]').forEach((el) => el.remove());
      }
    });
  }, [isAdultRoute, pathname]);

  // Never render on excluded routes, when cookies/ads are declined, or when
  // neither Adsterra nor a manual AdSense slot is active.
  if (blocked || consent === 'declined' || !zoneEnabled) return null;

  const content = (
    <aside
      ref={rootRef}
      aria-label={spec.ariaLabel}
      data-ad-zone={zone}
      data-ad-network={nativeEnabled ? 'adsterra' : housePromoEnabled ? 'house' : 'adsense'}
      data-ad-page-type={policy.pageType}
      data-ad-tier={nativeEnabled ? 'adult-allowed' : housePromoEnabled ? 'house-non-adult' : 'standard'}
      data-ad-adult-eligible={String(Boolean(nativeEnabled && isAdultRoute && policy.allowAdultAds))}
      className={`sponsored-ad-zone ${spec.wrapperClass} ${className}`}
    >
      {/* Top gold editorial hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C5A880]/75 to-transparent"
      />

      {/* Header strip with tasteful 'Sponsored' label (deep crimson during Christmas, emerald otherwise) */}
      <div className="sponsored-ad-zone__header flex items-center justify-between gap-3 px-4 py-2 bg-[#143023] border-b border-[#C5A880]/20">
        <span className="inline-flex items-center gap-2 text-[10px] font-brand font-bold uppercase tracking-[0.22em] text-[#C5A880]">
          <span aria-hidden="true" className="w-1.5 h-1.5 rotate-45 bg-[#C5A880] inline-block" />
          Sponsored
        </span>
        <span className="text-[10px] tracking-[0.14em] uppercase text-white/60">
          {isAdultRoute ? 'Luxedge Partner Picks' : 'Luxedge Picks'}
        </span>
      </div>

      {/* Fixed-height reserved canvas (prevents layout shift before & after ad render) */}
      <div
        className={`sponsored-ad-zone__canvas relative w-full flex flex-col items-center justify-center px-3 py-4 sm:px-5 sm:py-5 bg-gradient-to-b from-[#FAF8F5] to-white ${spec.canvasMinHeightClass}`}
      >
        {/* Subtle emerald-gold editorial inner frame (no overlapping text that could clash with transparent creatives) */}
        <div
          aria-hidden="true"
          className="sponsored-ad-zone__frame pointer-events-none absolute inset-2.5 sm:inset-3 rounded-xl border border-[#1E4636]/10 bg-[radial-gradient(circle_at_50%_0%,rgba(197,168,128,0.08),transparent_65%)]"
        />

        {/* Adsterra native banner: mounted ONLY on /category/lingerie-and-intimates */}
        {nativeEnabled && isAdultRoute && (
          <div ref={nativeMountRef} className="relative z-10 w-full max-w-5xl flex items-center justify-center">
            {ownsNativeId ? (
              <div
                id={ownsNativeId}
                className="w-full min-h-[160px] flex items-center justify-center overflow-hidden"
              />
            ) : null}
          </div>
        )}

        {/* Non-adult house promos for home, /shop, product pages and other categories */}
        {housePromoEnabled && (
          <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 gap-3 sm:grid-cols-3" data-house-promo="non-adult">
            {pickHousePromos(pathname, zone).map((promo) => (
              <Link
                key={promo.href}
                to={promo.href}
                className="group flex items-center gap-3 rounded-xl border border-[#1E4636]/10 bg-white/90 p-2.5 transition-colors hover:border-[#C5A880]"
              >
                <span className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#FAF8F5]">
                  <img
                    src={promo.img}
                    alt={promo.category}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-[#143023]">{promo.category}</span>
                  <span className="block truncate text-[11px] text-neutral-600">{promo.note}</span>
                  <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A5B2E]">Shop now</span>
                </span>
              </Link>
            ))}
          </div>
        )}

        {/* Preserve existing AdSense manual placement support when explicitly enabled */}
        {manualAdSenseEnabled && !isAdultRoute && (
          <div className="relative z-10 w-full max-w-5xl">
            <AdSenseAd placement={spec.adsensePlacement} className="!my-0" />
          </div>
        )}
      </div>
    </aside>
  );

  if (sectionId) {
    return (
      <section id={sectionId} className={sectionClassName}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{content}</div>
      </section>
    );
  }

  return content;
}
