import { describe, expect, it } from 'vitest';
import {
  classifyAdRoute,
  isAdultCatalogCategoryPath,
  isAdultCategoryPath,
  isAdultProduct,
  PRIMARY_ADSTERRA_NATIVE_CONTAINER_ID,
  PRIMARY_ADSTERRA_NATIVE_SCRIPT,
  resolveAdsterraUnit,
} from '../adPolicy';

describe('adPolicy — 18+ adult page gating & non-adult house promos', () => {
  it('never allows adult ads or popunders on the home page', () => {
    const home = classifyAdRoute('/');
    expect(home).toEqual({
      pageType: 'home',
      adsAllowed: true,
      allowAdultAds: false,
      allowPopunder: false,
    });
  });

  it('allows adult ads ONLY on /category/adult-toys', () => {
    for (const path of ['/category/adult-toys', '/category/adult-toys/']) {
      expect(isAdultCategoryPath(path), `${path} should be adult ad route`).toBe(true);
      expect(classifyAdRoute(path)).toEqual({
        pageType: 'adult_category',
        adsAllowed: true,
        allowAdultAds: true,
        allowPopunder: false,
      });
    }
    // Lingerie and every other category are now standard non-adult-ad routes.
    for (const path of [
      '/category/lingerie-and-intimates',
      '/category/lingerie-and-intimates/',
      '/category/lingerie-intimates',
      '/category/lingerie',
      '/category/swimwear',
      '/category/swimsuit',
      '/category/bras',
      '/category/bra',
      '/category/bikinis',
    ]) {
      expect(isAdultCategoryPath(path), `${path} must NOT be adult ad route`).toBe(false);
      expect(classifyAdRoute(path).pageType).toBe('standard');
      expect(classifyAdRoute(path).allowAdultAds).toBe(false);
    }
    // Adult catalog isolation still covers lingerie and adult toys.
    expect(isAdultCatalogCategoryPath('/category/adult-toys')).toBe(true);
    expect(isAdultCatalogCategoryPath('/category/lingerie-and-intimates')).toBe(true);
    expect(isAdultCatalogCategoryPath('/category/womens-clothing')).toBe(false);
  });

  it('keeps non-adult categories and product pages (even with "bra" in slug) in standard non-adult tier', () => {
    for (const path of [
      '/shop',
      '/category/womens-clothing',
      '/category/mens-clothing',
      '/category/dresses-and-tops',
      '/category/jackets-and-outerwear',
      '/category/lingerie-and-intimates',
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

  it('loads the Adsterra unit ONLY on /category/adult-toys, never lingerie/home/other pages', () => {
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
      '/category/lingerie-and-intimates/',
      '/product/rechargeable-silicone-wand-massager',
      '/product/christmas-crimson-lace-bra-and-panty-set',
      '/category/swimwear',
      '/category/bras',
      '/blog',
    ]) {
      expect(resolveAdsterraUnit(classifyAdRoute(path), cfg), `${path} must not load Adsterra`).toBeNull();
    }

    const adultUnit = resolveAdsterraUnit(classifyAdRoute('/category/adult-toys'), cfg);
    expect(adultUnit).toEqual({
      tier: 'adult-allowed',
      scriptUrl: 'https://example.profitableratecpmnetwork.com/adult/invoke.js',
      containerId: 'container-adult-only',
    });

    const adultFallback = resolveAdsterraUnit(classifyAdRoute('/category/adult-toys'), {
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
    expect(resolveAdsterraUnit(classifyAdRoute('/category/adult-toys'), { ...cfg, adsterraEnabled: false })).toBeNull();
    expect(resolveAdsterraUnit(classifyAdRoute('/category/adult-toys'), { ...cfg, adsterraAdultEnabled: false })).toBeNull();
  });

  it('isAdultProduct identifies adult toys, lingerie and other intimate listings while leaving regular dresses non-adult', () => {
    expect(
      isAdultProduct({
        slug: 'rechargeable-silicone-wand-massager',
        category: 'Adults Only 18+',
        tags: ['adult', '18+', 'adult-toys', 'wellness'],
      }),
    ).toBe(true);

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
