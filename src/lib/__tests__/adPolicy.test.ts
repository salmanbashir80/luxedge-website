import { describe, expect, it } from 'vitest';
import {
  classifyAdRoute,
  isAdultCategoryPath,
  isAdultProduct,
  PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID,
  PRIMARY_ADSTERRA_NATIVE_SCRIPT,
  resolveAdsterraUnit,
} from '../adPolicy';

describe('adPolicy — strict adult-category gating & balanced non-adult ads', () => {
  it('never allows adult ads or popunders on the home page', () => {
    const home = classifyAdRoute('/');
    expect(home).toEqual({
      pageType: 'home',
      adsAllowed: true,
      allowAdultAds: false,
      allowPopunder: false,
    });
  });

  it('allows adult ads ONLY on /category/lingerie-and-intimates', () => {
    for (const path of ['/category/lingerie-and-intimates', '/category/lingerie-and-intimates/']) {
      expect(isAdultCategoryPath(path), `${path} should be adult category`).toBe(true);
      expect(classifyAdRoute(path)).toEqual({
        pageType: 'adult_category',
        adsAllowed: true,
        allowAdultAds: true,
        allowPopunder: false,
      });
    }
    for (const path of [
      '/category/lingerie-intimates',
      '/category/lingerie',
      '/category/swimwear',
      '/category/swimsuit',
      '/category/bras',
      '/category/bra',
      '/category/bikinis',
    ]) {
      expect(isAdultCategoryPath(path), `${path} must NOT be adult category`).toBe(false);
      expect(classifyAdRoute(path).pageType).toBe('standard');
      expect(classifyAdRoute(path).allowAdultAds).toBe(false);
    }
  });

  it('keeps non-adult categories and product pages (even with "bra" in slug) in standard non-adult tier', () => {
    for (const path of [
      '/shop',
      '/category/womens-clothing',
      '/category/mens-clothing',
      '/category/dresses-and-tops',
      '/category/jackets-and-outerwear',
      '/blog',
      '/blog/lingerie-sizing-and-fit-guide',
    ]) {
      expect(isAdultCategoryPath(path)).toBe(false);
      expect(classifyAdRoute(path)).toEqual({
        pageType: 'standard',
        adsAllowed: true,
        allowAdultAds: false,
        allowPopunder: false,
      });
    }

    const productRoute = classifyAdRoute('/product/ribbed-tennis-dress-with-built-in-bra-and-shorts');
    expect(productRoute).toEqual({
      pageType: 'product',
      adsAllowed: true,
      allowAdultAds: false,
      allowPopunder: false,
    });
  });

  it('blocks all ads on checkout, cart, admin, auth, orders, wishlist, and blog/write routes', () => {
    for (const path of [
      '/cart',
      '/checkout',
      '/checkout/success',
      '/admin',
      '/admin/marketing-traffic',
      '/login',
      '/signup',
      '/orders',
      '/wishlist',
      '/blog/write',
    ]) {
      expect(classifyAdRoute(path)).toEqual({
        pageType: 'blocked',
        adsAllowed: false,
        allowAdultAds: false,
        allowPopunder: false,
      });
    }
  });

  it('loads the Adsterra unit ONLY on /category/lingerie-and-intimates, never on home/other categories/products', () => {
    const cfg = {
      adsterraEnabled: true,
      adsterraAdultEnabled: true,
      adsterraZoneUrl: PRIMARY_ADSTERRA_NATIVE_SCRIPT,
      adsterraContainerId: PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID,
      adsterraAdultZoneUrl: 'https://example.profitableratecpmnetwork.com/adult/invoke.js',
      adsterraAdultContainerId: 'container-adult-only',
    };

    for (const path of [
      '/',
      '/shop',
      '/category/womens-clothing',
      '/category/lingerie-and-intimates',
    ]) {
      if (path === '/category/lingerie-and-intimates') continue;
      expect(resolveAdsterraUnit(classifyAdRoute(path), cfg), `${path} must not load Adsterra`).toBeNull();
    }
    for (const path of [
      '/product/bohemian-floral-print-sleeveless-dress',
      '/product/christmas-crimson-lace-bra-and-panty-set',
      '/category/swimwear',
      '/category/bras',
      '/blog',
    ]) {
      expect(resolveAdsterraUnit(classifyAdRoute(path), cfg), `${path} must not load Adsterra`).toBeNull();
    }

    const adultUnit = resolveAdsterraUnit(classifyAdRoute('/category/lingerie-and-intimates'), cfg);
    expect(adultUnit).toEqual({
      tier: 'adult-allowed',
      scriptUrl: 'https://example.profitableratecpmnetwork.com/adult/invoke.js',
      containerId: 'container-adult-only',
    });

    const adultFallback = resolveAdsterraUnit(classifyAdRoute('/category/lingerie-and-intimates'), {
      ...cfg,
      adsterraAdultZoneUrl: '',
      adsterraAdultContainerId: '',
    });
    expect(adultFallback).toEqual({
      tier: 'adult-allowed',
      scriptUrl: PRIMARY_ADSTERRA_NATIVE_SCRIPT,
      containerId: PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID,
    });

    expect(resolveAdsterraUnit(classifyAdRoute('/checkout'), cfg)).toBeNull();
    expect(resolveAdsterraUnit(classifyAdRoute('/category/lingerie-and-intimates'), { ...cfg, adsterraEnabled: false })).toBeNull();
    expect(resolveAdsterraUnit(classifyAdRoute('/category/lingerie-and-intimates'), { ...cfg, adsterraAdultEnabled: false })).toBeNull();
  });

  it('isAdultProduct identifies adult/intimate listings while leaving regular dresses non-adult', () => {
    expect(
      isAdultProduct({
        slug: 'christmas-crimson-lace-bra-and-panty-set',
        category: 'Lingerie & Intimates',
        tags: ['christmas', 'adult', 'lingerie'],
      }),
    ).toBe(true);

    expect(
      isAdultProduct({
        slug: 'holiday-luxury-satin-kimono-robe',
        categories: { name: 'Lingerie & Intimates', slug: 'lingerie-and-intimates' },
        tags: '["holiday","robe"]',
      }),
    ).toBe(true);

    expect(
      isAdultProduct({
        slug: 'ribbed-tennis-dress-with-built-in-bra-and-shorts',
        category: 'Dresses and Tops',
        tags: ['tennis', 'dress', 'activewear'],
      }),
    ).toBe(false);

    expect(
      isAdultProduct({
        slug: 'christmas-emerald-satin-evening-maxi-dress',
        category: 'Dresses and Tops',
        tags: ['christmas', 'holiday', 'dress'],
      }),
    ).toBe(false);
  });
});
