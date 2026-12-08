// GET /google-products.xml — public Google Merchant Center product feed
//
// Serves only products that are genuinely customer-visible and complete:
//   status=active, has a supplier reference (real sourcing), price > 0,
//   has at least one real image. No demo/test placeholders are ever included.
// Because checkout/payment is not yet live, this feed is prepared but not
// wired into Merchant Center until purchase eligibility is finalized.
//
// No secrets. Reads go through the shared data runtime (worker/d1/read.ts):
// Cloudflare D1 when DATA_BACKEND=d1, Supabase PostgREST with the anon key
// otherwise (Vercel + pre-cutover Worker) — the same switch every other public
// read path uses, so the feed follows the storefront's backend, never its own.
import type { IncomingMessage, ServerResponse } from 'node:http';

import { readPostgrestPath } from '../worker/d1/read';
import { FASHION_CATEGORY_SLUGS } from '../src/content/categoryContent';
import { isDemoSampleSlug, isSeededStudioDemo } from '../src/content/productEligibility';
import { isHeldProduct } from '../src/content/reviewHolds';
import { getDataRuntime, isD1Backend } from '../worker/d1/runtime';

const GOOGLE_PRODUCT_CATEGORY_BY_SLUG: Record<string, string> = {
  'womens-clothing': 'Apparel & Accessories > Clothing',
  'mens-clothing': 'Apparel & Accessories > Clothing',
  'jackets-and-outerwear': 'Apparel & Accessories > Clothing > Outerwear > Coats & Jackets',
  'dresses-and-tops': 'Apparel & Accessories > Clothing > Dresses',
  'lingerie-and-intimates': 'Apparel & Accessories > Clothing > Underwear & Socks',
  'sneakers-and-shoes': 'Apparel & Accessories > Shoes',
  'sunglasses-and-accessories': 'Apparel & Accessories > Clothing Accessories',
  'jeans-and-pants': 'Apparel & Accessories > Clothing > Pants',
  'makeup-and-beauty': 'Health & Beauty > Personal Care > Cosmetics',
  jewelry: 'Apparel & Accessories > Jewelry',
  'handbags-and-wallets': 'Apparel & Accessories > Handbags, Wallets & Cases',
  watches: 'Apparel & Accessories > Jewelry > Watches',
};

interface FeedProductRow {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  short_description?: string | null;
  price: number | null;
  compare_at_price?: number | null;
  category_id: string | null;
  brand: string | null;
  image_url: string | null;
  stock_status?: string | null;
  us_inventory?: boolean | number | null;
  inventory_qty?: number | null;
  free_shipping?: boolean | number | null;
  shipping_cost?: number | null;
  supplier_source?: string | null;
  commerce_readiness?: string | null;
}
interface FeedImageRow {
  product_id: string;
  url: string;
  public_url: string | null;
  sort_order: number;
  is_primary: boolean | number;
}

const esc = (v: unknown): string =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const cleanDesc = (d: string | null | undefined): string => {
  const plain = (d || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.slice(0, 400);
};

/** Merchant Center requires absolute image URLs; site-relative local mirrors
 * (/img/...) are absolutized against the canonical origin exactly like the
 * JSON-LD builder does. */
const absImage = (u: string): string =>
  /^https?:\/\//i.test(u) ? u : `https://luxedge.us${u.startsWith('/') ? '' : '/'}${u}`;

/**
 * A feed image must actually load. Supabase Storage answers HTTP 402
 * (`exceed_egress_quota`) for this project, so a URL on that host is a broken
 * image_link no matter how many products reference it — the storefront drops
 * the same host in `services/catalog.ts` and falls back to the next image.
 */
const feedableImage = (u: string): boolean =>
  !!u.trim() && !/supabase\.co\/storage/i.test(u) && (u.startsWith('/') || /^https?:\/\//i.test(u));

export default async function handler(_req: IncomingMessage, res: ServerResponse): Promise<void> {
  // "Not configured" only applies to the Supabase path: a D1 deployment always
  // has its binding, and readPostgrestPath refuses to invent rows either way.
  const rt = getDataRuntime();
  if (!isD1Backend() && (!rt.supabaseBase || !rt.supabaseAnon)) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.end('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Luxedge</title><link>https://luxedge.us</link><description>Feed unavailable — database not configured.</description></channel></rss>');
    return;
  }

  const [prodRows, imgRowsRead, catRows] = await Promise.all([
    readPostgrestPath<FeedProductRow>(
      'products?select=id,slug,name,description,short_description,price,compare_at_price,category_id,brand,image_url,stock_status,us_inventory,inventory_qty,free_shipping,shipping_cost,supplier_source,commerce_readiness&status=eq.active&limit=500',
    ),
    // Server-side filter (url NOT LIKE 'data:%'): product_images carries ~9 MB
    // of junk inline base64 rows, and fetching them just to discard them burned
    // Supabase egress quota (the 2026-09-29 outage). Excluded rows never leave
    // the database — the D1 translator emits the same NOT LIKE. A product whose
    // ONLY images are base64 blobs therefore drops out of the feed — correct:
    // the feed requires at least one real http(s) image.
    readPostgrestPath<FeedImageRow>(
      'product_images?select=product_id,url,public_url,sort_order,is_primary&url=not.like.data:*&limit=5000',
    ),
    readPostgrestPath<{ id: string; name: string; slug: string }>('categories?select=id,name,slug&limit=500'),
  ]);

  const catInfo = new Map<string, { name: string; slug: string }>();
  for (const c of catRows || []) catInfo.set(c.id, { name: c.name, slug: c.slug });
  // Fashion-only feed: products outside the fashion categories are never submitted.
  const fashionCategoryIds = new Set((catRows || []).filter((c) => FASHION_CATEGORY_SLUGS.has(c.slug)).map((c) => c.id));

  if (!prodRows) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.end('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Luxedge</title><link>https://luxedge.us</link><description>Feed temporarily unavailable.</description></channel></rss>');
    return;
  }

  // Image/category read failures degrade exactly as before: no images → every
  // product is filtered out → a valid, empty feed rather than a broken one.
  const imgRows = imgRowsRead || [];
  const imgsByP = new Map<string, FeedImageRow[]>();
  for (const im of imgRows) {
    // An empty string is not a real image URL — the feed requires one, and a
    // 402-restricted storage host is no more usable than an empty string.
    if (!feedableImage(im.url || im.public_url || '')) continue;
    const arr = imgsByP.get(im.product_id) || [];
    arr.push(im);
    imgsByP.set(im.product_id, arr);
  }

  const products = prodRows.map((p) => {
    const cat = p.category_id ? catInfo.get(p.category_id) : undefined;
    return { ...p, category: cat?.name || null, categorySlug: cat?.slug || null, images: [] as string[] };
  }).filter((p) => {
    const price = Number(p.price);
    const imgs = (imgsByP.get(p.id) || []).sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0) || a.sort_order - b.sort_order);
    // Same public-inventory gates as the storefront and sitemap: withheld rows,
    // demo seed records (`sample-…`), and seeded studio-direct rows are never submitted.
    if (!p.slug || isHeldProduct(p.slug) || isDemoSampleSlug(p.slug) || isSeededStudioDemo({ supplier_source: p.supplier_source })) return false;
    const hasImage = imgs.length > 0 || feedableImage(String(p.image_url || ''));
    return price > 0 && hasImage && !!p.category_id && fashionCategoryIds.has(p.category_id);
  });

  const items = products.map((p) => {
    const imgs = (imgsByP.get(p.id) || []).sort(
      (a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0) || a.sort_order - b.sort_order,
    );
    const numPrice = Number(p.price);
    const compareAt = Number(p.compare_at_price);
    const hasSale = Number.isFinite(compareAt) && compareAt > numPrice;
    const priceTag = hasSale ? `${compareAt.toFixed(2)} USD` : `${numPrice.toFixed(2)} USD`;
    const saleTag = hasSale ? `  <g:sale_price>${numPrice.toFixed(2)} USD</g:sale_price>` : '';
    const invQty = p.inventory_qty;
    const outOfStock =
      p.stock_status === 'out_of_stock' ||
      (invQty !== undefined && invQty !== null && Number(invQty) <= 0 && !p.us_inventory && p.stock_status !== 'in_stock');
    const availability = outOfStock ? 'out of stock' : 'in stock';
    const descText = cleanDesc(p.description) || cleanDesc(p.short_description) || cleanDesc(p.name);
    const googleCategory = (p.categorySlug && GOOGLE_PRODUCT_CATEGORY_BY_SLUG[p.categorySlug]) || 'Apparel & Accessories';
    const shippingCost = Number(p.shipping_cost);
    const shippingLine = p.free_shipping
      ? '<g:shipping><g:country>US</g:country><g:price>0.00 USD</g:price></g:shipping>'
      : Number.isFinite(shippingCost) && shippingCost > 0
        ? `<g:shipping><g:country>US</g:country><g:price>${shippingCost.toFixed(2)} USD</g:price></g:shipping>`
        : '';
    const linkBase = `https://luxedge.us/product/${p.slug || p.id}`;
    const lines = [
      '<item>',
      `<g:id>${esc(p.id)}</g:id>`,
      `<g:title>${esc(p.name)}</g:title>`,
      `<g:description>${esc(descText)}</g:description>`,
      `<g:link>${esc(linkBase)}</g:link>`,
      `<g:image_link>${esc(absImage(imgs.length ? imgs[0].url || imgs[0].public_url || '' : String(p.image_url || '')))}</g:image_link>`,
      ...imgs.slice(1, 6).map((im) => `  <g:additional_image_link>${esc(absImage(im.url || im.public_url || ''))}</g:additional_image_link>`),
      `<g:availability>${availability}</g:availability>`,
      `<g:condition>new</g:condition>`,
      `<g:price>${priceTag}</g:price>`,
      saleTag,
      `<g:identifier_exists>no</g:identifier_exists>`,
      `<g:google_product_category>${esc(googleCategory)}</g:google_product_category>`,
      shippingLine,
      p.category ? `  <g:product_type>${esc(p.category)}</g:product_type>` : '',
      `<g:brand>${esc(p.brand || 'Luxedge')}</g:brand>`,
      `</item>`,
    ];
    return lines.filter((l) => l.includes('<item>') || l.includes('g:') || l === '</item>').join('\n');
  }).join('\n');

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n` +
    `  <channel>\n` +
    `    <title>Luxedge</title>\n` +
    `    <link>https://luxedge.us</link>\n` +
    `    <description>Luxedge fashion — live product feed</description>\n` +
    items +
    `\n  </channel>\n</rss>`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.end(xml);
}