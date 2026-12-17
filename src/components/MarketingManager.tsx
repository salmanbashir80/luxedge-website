import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getConsent, syncConsentMode } from '../lib/consent';
import {
  captureUtm,
  getEffectiveConfig,
  isExcludedPath,
  loadAdSenseScript,
  loadGtag,
  MarketingConfig,
  removeAdSenseScript,
  removeGtag,
  resetPlacementCount,
  trackEvent,
  utmParams,
} from '../lib/marketing';

/**
 * Mounted once inside the router. Loads the AdSense / GA4 scripts according to
 * the effective (global) marketing config, exactly once, and emits page_view
 * on every SPA route change. Never renders anything.
 */
export default function MarketingManager() {
  const loc = useLocation();

  // Apply script load state from the effective config.
  // AdSense site-code presence: the publisher script must stay in the page on
  // every eligible content page (Google checks for it during site review).
  // Consent Mode v2 signals — denied by default and synced below — control
  // data use and personalization, so the tag is not gated on consent or on
  // Auto Ads / manual placement switches. It is removed only on noindex, 404
  // and utility/excluded screens, where ad code is not allowed.
  // GA4 still loads only after the visitor gives consent.
  // Runs on mount, on every route change, and whenever the consent banner
  // records a decision. Loaders are idempotent — scripts are never duplicated.
  useEffect(() => {
    let alive = true;
    const apply = () => {
      getEffectiveConfig().then((c: MarketingConfig) => {
        if (!alive) return;
        const okToLoad = getConsent() === 'accepted';
        // Keep Google Consent Mode v2 signals in sync with the stored decision
        // (no-op for gtag.js itself, which loads separately below).
        syncConsentMode(getConsent());
        const pageIsNoindex = document.querySelector('meta[name="robots"]')?.getAttribute('content')?.includes('noindex');
        const adsEligible = !pageIsNoindex && !isExcludedPath(loc.pathname, c) && c.adsenseEnabled && !!c.adsenseClientId.trim();
        if (adsEligible) {
          loadAdSenseScript(c.adsenseClientId);
        } else {
          // No ad code on error, noindex, utility or excluded screens.
          removeAdSenseScript();
        }
        if (okToLoad && c.gaEnabled && c.ga4Id.trim()) {
          loadGtag(c.ga4Id.trim());
        } else {
          removeGtag();
        }
      });
    };
    apply();
    window.addEventListener('luxedge-consent', apply);
    return () => {
      alive = false;
      window.removeEventListener('luxedge-consent', apply);
    };
  }, [loc.pathname]);

  useEffect(() => {
    captureUtm();
    resetPlacementCount();
    // page_view fires for every route (GA4 auto-collects page_view, but this
    // keeps it explicit and works with HashRouter SPA navigation).
    trackEvent('page_view', { page_location: window.location.href, ...utmParams() });
  }, [loc.pathname, loc.search]);

  return null;
}
