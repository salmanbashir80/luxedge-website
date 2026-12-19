// ============================================================================
// LUXEDGE — USA STORE REGION / LOCALE DEFAULTS (single source of truth)
//
// Luxedge sells to customers in the United States only. These constants keep
// site config, HTML/SEO signals, structured data, checkout defaults and tests
// aligned on one market: US / en-US / USD / America/Denver.
// ============================================================================

export const STORE_COUNTRY = 'US';
export const STORE_COUNTRY_NAME = 'United States';
export const STORE_LOCALE = 'en-US';
export const STORE_LANGUAGE = 'en';
export const STORE_OG_LOCALE = 'en_US';
export const STORE_CURRENCY = 'USD';
export const STORE_TARGET_MARKET = 'US';
export const STORE_SHIPPING_COUNTRIES = ['US'] as const;
export const STORE_TAX_REGION = 'US';
/** Existing launch behavior: no sales tax is collected at checkout. */
export const STORE_SALES_TAX_ENABLED = false;
export const STORE_TIME_ZONE = 'America/Denver';

export const STORE_GEO_REGION = 'US-CO';
export const STORE_GEO_PLACENAME = 'Denver, Colorado, United States';
export const STORE_STREET_ADDRESS = '1500 N Grant St';
export const STORE_LOCALITY = 'Denver';
export const STORE_ADDRESS_REGION = 'CO';
export const STORE_POSTAL_CODE = '80203';
