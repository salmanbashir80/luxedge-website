// ============================================================================
// LUXEDGE — GOOGLE PRODUCT FEED BACKEND TESTS
//
// Drives the REAL /google-products.xml handler against the REAL migration
// (cloudflare/d1/migrations/0001_storefront_read.sql) running in an in-memory
// SQLite engine, exactly like the auth/checkout D1 suites do.
//
// Locks the recovery behavior for the Supabase 402 outage:
//   * D1 serves the feed (status=active, price>0, ≥1 real http(s) image)
//   * base64-only products drop out (the server-side url=not.like.data:* filter)
//   * a /img/... local mirror is a valid feed image (absolutized by Google)
//   * NO data is fabricated: feed failure = 502, not-configured = 503,
//     image/category read failure = valid EMPTY feed (unchanged semantics)
//   * Supabase backend unchanged: D1-only errors must not change its answers
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import type { ServerResponse } from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import feedHandler from '../google-feed.js';
import { resetDataRuntime, getDataRuntime } from '../../worker/d1/runtime';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const MIGRATIONS_DIR = path.join(ROOT, 'cloudflare', 'd1', 'migrations');

function migrations(): string {
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => fs.readFileSync(path.join(MIGRATIONS_DIR, f), 'utf8'))
    .join('\n');
}

function d1From(db: DatabaseSync) {
  return {
    prepare(sql: string) {
      const stmt = db.prepare(sql);
      return {
        bind(...params: unknown[]) {
          const bound = params.map((p) => (p === undefined ? null : p)) as never[];
          return {
            all: async () => ({ results: stmt.all(...bound) as Record<string, unknown>[] }),
            run: async () => ({ meta: { changes: Number(stmt.run(...bound).changes) } }),
          };
        },
      };
    },
  };
}

let db: DatabaseSync;
function fresh() {
  db = new DatabaseSync(':memory:');
  db.exec(migrations());
  resetDataRuntime({ DATA_BACKEND: 'd1', DB: d1From(db) });
}

function makeRes(): { server: ServerResponse; body: () => string; status: () => number } {
  const cap = { code: 200, text: '' };
  const server = {
    statusCode: 200,
    setHeader: () => {},
    // A real ServerResponse resolves statusCode at end()-time; mirror that.
    end: (chunk?: string | Uint8Array) => {
      cap.text = typeof chunk === 'string' ? chunk : '';
      cap.code = (server as unknown as { statusCode: number }).statusCode;
    },
  };
  return {
    server: server as unknown as ServerResponse,
    body: () => cap.text,
    status: () => cap.code,
  };
}

const now = '2026-10-01T00:00:00Z';

function product(over: Partial<Record<string, unknown>> = {}): Record<string, unknown> {
  return {
    id: 'p1',
    slug: 'test-product',
    title: 'Test Product',
    name: 'Test Product',
    description: 'A test product description.',
    status: 'active',
    currency: 'USD',
    short_description: '',
    tax_code: '',
    features: '[]',
    benefits: '[]',
    specifications: '{}',
    seo_keywords: '',
    tags: '[]',
    risk_flags: '',
    created_at: now,
    updated_at: now,
    price: 24.99,
    category_id: 'c1',
    brand: 'Luxedge',
    ...over,
  };
}

function insertProduct(p: Record<string, unknown>): void {
  const cols = Object.keys(p);
  const ph = cols.map(() => '?').join(', ');
  db.prepare(`INSERT INTO products (${cols.join(', ')}) VALUES (${ph})`).run(...(Object.values(p) as never[]));
}

function image(over: Partial<Record<string, unknown>> = {}): Record<string, unknown> {
  return {
    id: 'i1',
    product_id: 'p1',
    storage_path: 'sp',
    public_url: '/img/x.jpg',
    alt_text: '',
    sort_order: 0,
    created_at: now,
    url: 'https://cdn.example.test/x.jpg',
    kind: 'gallery',
    is_primary: 1,
    ...over,
  };
}

function insertImage(i: Record<string, unknown>): void {
  const cols = Object.keys(i);
  const ph = cols.map(() => '?').join(', ');
  db.prepare(`INSERT INTO product_images (${cols.join(', ')}) VALUES (${ph})`).run(...(Object.values(i) as never[]));
}

function feedItems(body: string): string[] {
  return body.split('\n').filter((l) => l.trim() === '<item>');
}

function feedImageLinks(body: string): string[] {
  return body
    .split('\n')
    .filter((l) => l.includes('<g:image_link>') || l.includes('<g:additional_image_link>'))
    .map((l) => l.replace(/<\/?g:(additional_)?image_link>/g, '').trim());
}

beforeEach(() => {
  fresh();
});

afterEach(() => {
  resetDataRuntime();
});

describe('google feed — D1 backend', () => {
  it('serves active products with a real image, price, brand and category from D1', async () => {
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Womens Clothing', 'womens-clothing', '')");
    insertProduct(product());
    insertImage(image());

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(body()).toContain('<g:title>Test Product</g:title>');
    expect(body()).toContain('<g:price>24.99 USD</g:price>');
    expect(body()).toContain('<g:brand>Luxedge</g:brand>');
    expect(body()).toContain('<g:product_type>Womens Clothing</g:product_type>');
    expect(feedImageLinks(body())[0]).toBe('https://cdn.example.test/x.jpg');
  });

  it('excludes non-active products and products without images or price', async () => {
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Womens Clothing', 'womens-clothing', '')");
    insertProduct(product({ id: 'p1', slug: 'draft-one' }));
    insertImage(image({ id: 'i1', product_id: 'p1', url: 'https://cdn.example.test/kept.jpg' }));
    insertProduct(product({ id: 'p2', slug: 'draft-two', status: 'draft' }));
    insertProduct(product({ id: 'p3', slug: 'free-but-imaged', price: 0 }));
    insertProduct(product({ id: 'p4', slug: 'priced-but-no-image' }));
    insertImage(image({ id: 'i3', product_id: 'p3', url: 'https://cdn.example.test/free.jpg' }));

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(1);
    expect(body()).toContain('<g:id>p1</g:id>');
    expect(body()).not.toContain('<g:id>p2</g:id>');
    expect(body()).not.toContain('<g:id>p3</g:id>');
    expect(body()).not.toContain('<g:id>p4</g:id>');
  });

  it('orders images primary-first and orders items by slug', async () => secondary());

  async function secondary(): Promise<void> {
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Womens Clothing', 'womens-clothing', '')");
    insertProduct(product({ id: 'pA', slug: 'a-first', name: 'A First', brand: 'B', category_id: 'c1' }));
    insertProduct(product({ id: 'pB', slug: 'b-second', name: 'B Second', brand: 'B', category_id: 'c1' }));
    insertImage(image({ id: 'iA1', product_id: 'pA', url: 'https://cdn.example.test/a-gallery.jpg', sort_order: 2, is_primary: 0 }));
    insertImage(image({ id: 'iA2', product_id: 'pA', url: 'https://cdn.example.test/a-primary.jpg', sort_order: 1, is_primary: 1 }));
    insertImage(image({ id: 'iB1', product_id: 'pB', url: 'https://cdn.example.test/b-primary.jpg' }));

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(2);
    const aIdx = body().indexOf('<g:id>pA</g:id>');
    const bIdx = body().indexOf('<g:id>pB</g:id>');
    expect(aIdx).toBeGreaterThan(-1);
    expect(bIdx).toBeGreaterThan(aIdx);
    const links = feedImageLinks(body());
    expect(links[0]).toBe('https://cdn.example.test/a-primary.jpg');
    expect(links[1]).toBe('https://cdn.example.test/a-gallery.jpg');
    expect(links[2]).toBe('https://cdn.example.test/b-primary.jpg');
  }

  it('keeps a site-relative url when present and absolutizes a public_url fallback for Merchant Center', async () => {
    // Case 1: url is a site-relative mirror (post-0005 state) — absolutized
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Womens Clothing', 'womens-clothing', '')");
    insertProduct(product());
    insertImage(image({ id: 'i1', url: '/img/hk/hk-salt-lump.jpg', public_url: '/img/hk/hk-salt-lump.jpg' }));

    const r1 = makeRes();
    await feedHandler({} as never, r1.server);
    expect(r1.status()).toBe(200);
    expect(feedImageLinks(r1.body())[0]).toBe('https://luxedge.us/img/hk/hk-salt-lump.jpg');

    // Case 2: url column empty (passes the NOT LIKE 'data%' filter — NULL
    // would not), mirror only in public_url — absolutized fallback
    db.exec('DELETE FROM product_images');
    insertImage(image({ id: 'i2', url: '', public_url: '/img/hk/hk-salt-lump.jpg' }));

    const r2 = makeRes();
    await feedHandler({} as never, r2.server);
    expect(r2.status()).toBe(200);
    expect(feedImageLinks(r2.body())[0]).toBe('https://luxedge.us/img/hk/hk-salt-lump.jpg');
  });

  it('falls back to the product-row image_url when there is no product_images row', async () => {
    // 32 live listings look exactly like this: a site-relative photograph on
    // products.image_url and zero product_images rows, so they never reached
    // the feed even though the storefront and JSON-LD render their photo.
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Womens Clothing', 'womens-clothing', '')");
    insertProduct(product({ id: 'pRow', slug: 'row-image-only', image_url: '/images/fashion/floral-midi-dress.jpg' }));

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(1);
    expect(body()).toContain('<g:id>pRow</g:id>');
    expect(feedImageLinks(body())).toEqual(['https://luxedge.us/images/fashion/floral-midi-dress.jpg']);
  });

  it('drops products whose only images are base64 blobs (server-side not.like filter)', async () => {
    insertProduct(product({ id: 'pB64', slug: 'base64-only' }));
    insertImage(image({ id: 'iB', product_id: 'pB64', url: 'data:image/png;base64,AAAA', public_url: 'data:image/png;base64,AAAA' }));

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(0);
    expect(body()).not.toContain('<g:id>pB64</g:id>');
  });

  it('never submits demo seed records or withheld products', async () => {
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Womens Clothing', 'womens-clothing', '')");
    insertProduct(product({ id: 'pReal', slug: 'real-listing' }));
    insertImage(image({ id: 'iReal', product_id: 'pReal', url: 'https://cdn.example.test/real.jpg' }));
    // 17 of these shipped to the live catalog on 2026-10-16 via the demo seed.
    insertProduct(product({ id: 'pDemo', slug: 'sample-waterproof-mascara' }));
    insertImage(image({ id: 'iDemo', product_id: 'pDemo', url: 'https://cdn.example.test/demo.jpg' }));
    insertProduct(product({ id: 'pHeld', slug: 'promo-probe-1788640230930' }));
    insertImage(image({ id: 'iHeld', product_id: 'pHeld', url: 'https://cdn.example.test/held.jpg' }));

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(1);
    expect(body()).toContain('<g:id>pReal</g:id>');
    expect(body()).not.toContain('<g:id>pDemo</g:id>');
    expect(body()).not.toContain('<g:id>pHeld</g:id>');
  });

  it('skips 402-restricted Supabase Storage images and drops a product left with none', async () => {
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Womens Clothing', 'womens-clothing', '')");
    insertProduct(product({ id: 'pMixed', slug: 'mixed-images' }));
    insertImage(image({ id: 'iBad', product_id: 'pMixed', url: 'https://eidujmfbcfrjjleitaqp.supabase.co/storage/v1/object/public/p/1.jpg', sort_order: 0, is_primary: 1 }));
    insertImage(image({ id: 'iGood', product_id: 'pMixed', url: 'https://cf.cjdropshipping.com/good.jpg', sort_order: 1, is_primary: 0 }));
    insertProduct(product({ id: 'pOnlyBad', slug: 'storage-only' }));
    insertImage(image({ id: 'iBad2', product_id: 'pOnlyBad', url: 'https://eidujmfbcfrjjleitaqp.supabase.co/storage/v1/object/public/p/2.jpg' }));

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(1);
    expect(body()).toContain('<g:id>pMixed</g:id>');
    expect(body()).not.toContain('<g:id>pOnlyBad</g:id>');
    const links = feedImageLinks(body());
    expect(links).toEqual(['https://cf.cjdropshipping.com/good.jpg']);
  });

  it('returns a valid EMPTY feed when the image or category read fails (unchanged degradation)', async () => {
    insertProduct(product());
    // product row reads fine, but the product_images READ itself fails —
    // simulate a D1 error on that one table by dropping it after migration.
    db.exec('DROP TABLE product_images');

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(0);
    expect(body()).toContain('<channel>');
  });

  it('returns 502 when the products read fails on D1 (never a fabricated feed)', async () => {
    db.exec('DROP TABLE products');

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(502);
    expect(body()).toContain('Feed temporarily unavailable.');
  });

  it('runs with DATA_BACKEND=d1 but no rows and still answers 200', async () => {
    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    expect(feedItems(body()).length).toBe(0);
  });

  it('emits Google Merchant Center namespace, identifier_exists, google_product_category, shipping, sale_price, real availability, and excludes Luxedge Studio Direct', async () => {
    db.exec("INSERT INTO categories (id, name, slug, description) VALUES ('c1', 'Jackets and Outerwear', 'jackets-and-outerwear', '')");
    insertProduct(product({
      id: 'pRealJacket',
      slug: 'leather-moto-jacket',
      name: 'Leather Moto Jacket',
      description: '',
      short_description: 'Supple leather jacket with zip front.',
      price: 159.99,
      compare_at_price: 199.99,
      stock_status: 'out_of_stock',
      us_inventory: 0,
      inventory_qty: 0,
      free_shipping: 1,
      supplier_source: 'Sanchal International',
      commerce_readiness: 'COMMERCE_READY',
      image_url: '/images/fashion/jackets-outerwear.jpg',
    }));
    insertProduct(product({
      id: 'pStudioSeed',
      slug: 'velvet-matte-lipstick',
      name: 'Velvet Matte Lipstick',
      supplier_source: 'Luxedge Studio Direct',
      image_url: '/images/fashion/women-clothing.jpg',
    }));
    insertProduct(product({
      id: 'pPublicUrlFallback',
      slug: 'wool-coat',
      name: 'Wool Coat',
      supplier_source: 'Hasnain Products',
      stock_status: 'in_stock',
    }));
    insertImage(image({
      id: 'iSupaFallback',
      product_id: 'pPublicUrlFallback',
      url: '',
      public_url: '/images/fashion/jackets-outerwear.jpg',
    }));

    const { server, body, status } = makeRes();
    await feedHandler({} as never, server);

    expect(status()).toBe(200);
    const xml = body();
    expect(xml).toContain('xmlns:g="http://base.google.com/ns/1.0"');
    expect(xml).not.toContain('http://www.google.com/shopping/feed');
    expect(xml).not.toContain('<g:id>pStudioSeed</g:id>');
    expect(xml).toContain('<g:id>pRealJacket</g:id>');
    expect(xml).toContain('<g:description>Supple leather jacket with zip front.</g:description>');
    expect(xml).toContain('<g:availability>out of stock</g:availability>');
    expect(xml).toContain('<g:sale_price>159.99 USD</g:sale_price>');
    expect(xml).toContain('<g:price>199.99 USD</g:price>');
    expect(xml).toContain('<g:identifier_exists>no</g:identifier_exists>');
    expect(xml).toContain('<g:google_product_category>');
    expect(xml).toContain('<g:shipping><g:country>US</g:country><g:price>0.00 USD</g:price></g:shipping>');
    expect(xml).toContain('<g:id>pPublicUrlFallback</g:id>');
    expect(xml).toContain('<g:image_link>https://luxedge.us/images/fashion/jackets-outerwear.jpg</g:image_link>');
  });
});

describe('google feed — supabase backend unchanged', () => {
  it('still answers 503 when unconfigured (D1-only state must not change this)', async () => {
    // The runtime falls back to process.env when the env override is empty;
    // vitest may carry VITE_SUPABASE_* from the build config, so clear both.
    const saved = {
      url: process.env.VITE_SUPABASE_URL,
      key: process.env.VITE_SUPABASE_ANON_KEY,
    };
    delete process.env.VITE_SUPABASE_URL;
    delete process.env.VITE_SUPABASE_ANON_KEY;
    try {
      resetDataRuntime({ DATA_BACKEND: '', DB: undefined, VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' });
      expect(getDataRuntime().backend).toBe('supabase');

      const { server, status } = makeRes();
      await feedHandler({} as never, server);
      expect(status()).toBe(503);
    } finally {
      if (saved.url !== undefined) process.env.VITE_SUPABASE_URL = saved.url;
      if (saved.key !== undefined) process.env.VITE_SUPABASE_ANON_KEY = saved.key;
      resetDataRuntime();
    }
  });
});
