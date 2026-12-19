import { describe, it, expect } from 'vitest';
import {
  extractProductJson, parseHtmlPage, buildExtractionPrompt, isProxyErrorText,
  deriveImportReadiness, findDuplicateProduct, buildImportImages,
  buildImportVariants, buildImportProductInput, buildStorageImageInputs,
  parsePdpNpi, extractAliExpressUrlEvidence, buildUrlEvidenceProduct,
  buildScrapedEvidenceProduct, mergeScrapedWithAi, isEmptyExtraction,
  requireReviewEvidence, deriveTitleInference,
} from '../importer';

describe('extractProductJson', () => {
  it('parses plain JSON objects', () => {
    const out = extractProductJson('{"title":"Dog Bed","sellingPrice":49.99}');
    expect(out?.title).toBe('Dog Bed');
    expect(out?.sellingPrice).toBe(49.99);
  });

  it('parses markdown-fenced JSON', () => {
    const raw = 'Here you go:\n```json\n{"title":"Cat Toy","category":"Pet Toys"}\n```\nEnjoy!';
    const out = extractProductJson(raw);
    expect(out?.title).toBe('Cat Toy');
    expect(out?.category).toBe('Pet Toys');
  });

  it('parses fenced JSON without the json tag', () => {
    const raw = '```\n{"title":"Harness"}\n```';
    expect(extractProductJson(raw)?.title).toBe('Harness');
  });

  it('returns null on garbage', () => {
    expect(extractProductJson('no json here at all')).toBeNull();
    expect(extractProductJson('')).toBeNull();
    expect(extractProductJson('{invalid json}')).toBeNull();
  });
});

describe('isProxyErrorText', () => {
  it('flags Jina "URL returned error" pages', () => {
    expect(isProxyErrorText('Warning: www.target.com URL returned error 429: Too many requests')).toBe(true);
  });
  it('flags Jina BLOCKED-SNAPSHOT pages (ERR_BLOCKED_BY_CLIENT)', () => {
    const snapshot = [
      'Title: www.target.com',
      'URL Source: https://www.target.com/p/.../A-91561719',
      'Warning: This is a cached snapshot of the original page.',
      'Markdown Content:',
      '## www.target.com is blocked',
      'This page has been blocked by Chrome',
      'ERR_BLOCKED_BY_CLIENT',
    ].join('\n');
    expect(isProxyErrorText(snapshot)).toBe(true);
  });
  it('does NOT flag a real product page with price/availability text', () => {
    const page = 'Title: PetAmi Dog Travel Bag\nPrice: $39.99\nAvailability: In stock\nA real product description with plenty of content padding beyond one hundred characters to exceed the length threshold safely.'.repeat(1);
    expect(isProxyErrorText(page)).toBe(false);
  });
});

describe('parseHtmlPage', () => {
  it('extracts title, description, images and strips scripts/styles', () => {
    const html = [
      '<html><head>',
      '<meta property="og:title" content="Premium Pet Bed" />',
      '<meta property="og:description" content="A cozy bed" />',
      '</head><body>',
      '<script>var secret = 1;</script>',
      '<style>.x{color:red}</style>',
      '<img src="https://cdn.example.com/a.jpg" />',
      '<img data-src="https://cdn.example.com/b.webp" />',
      '<nav>Nav junk</nav>',
      '<p>Soft and supportive memory foam.</p>',
      '</body></html>',
    ].join('');
    const { text, images } = parseHtmlPage(html);
    expect(text).toContain('Premium Pet Bed');
    expect(text).toContain('Soft and supportive memory foam.');
    expect(text).not.toContain('var secret');
    expect(text).not.toContain('color:red');
    expect(images).toContain('https://cdn.example.com/a.jpg');
    expect(images).toContain('https://cdn.example.com/b.webp');
  });

  it('extracts markdown images from plain text', () => {
    const { images } = parseHtmlPage('See this ![product](https://img.example.com/x.png) and ![y](https://img.example.com/y.jpeg)');
    expect(images).toContain('https://img.example.com/x.png');
  });

  it('reads og:image and puts it first, deduped', () => {
    const html = [
      '<meta property="og:image" content="https://cdn.example.com/hero.jpg" />',
      '<img src="https://cdn.example.com/hero.jpg" />',
      '<img data-src="https://cdn.example.com/other.png" />',
    ].join('');
    const { images } = parseHtmlPage(html);
    expect(images[0]).toBe('https://cdn.example.com/hero.jpg');
    expect(images).toHaveLength(2);
  });

  it('extracts evidence from an AliExpress CSR shell (empty body, DCData gallery, og meta)', () => {
    // Mirrors a real anti-bot / JS-skeleton page: no <img> tags, empty
    // <body>, site noise in og:title, protocol-relative og:url, and the real
    // gallery only inside window._d_c_.DCData.imagePathList.
    const html = [
      '<html><head>',
      '<meta property="og:url" content="//www.aliexpress.com/item/3256810322568422.html?src=ibdm" />',
      '<meta property="og:title" content="Floral Midi Dress with Belt - AliExpress 15" />',
      '<meta property="og:description" content="Smarter Shopping, Better Living! Aliexpress.com" />',
      '<meta property="og:image" content="https://ae-pic-a1.aliexpress-media.com/kf/Sd3596480856c4620840992d48651254au.jpg"/>',
      '<script>window._d_c_ = window._d_c_ || {};',
      'window._d_c_.DCData = {"imageOptimize":true,"imagePathList":["https://ae-pic-a1.aliexpress-media.com/kf/Sd3596480856c4620840992d48651254au.jpg","https://ae-pic-a1.aliexpress-media.com/kf/S61bcfa640ed6453bb1632cfa136680918.jpg"],"name":"ItemDetailResp"};',
      '</script></head><body><div id="root"></div></body></html>',
    ].join('');
    const p = parseHtmlPage(html);
    expect(p.title).toBe('Floral Midi Dress with Belt');
    expect(p.description).toBe(''); // generic marketplace slogan filtered
    expect(p.sourceUrl).toBe('https://www.aliexpress.com/item/3256810322568422.html?src=ibdm');
    expect(p.images).toContain('https://ae-pic-a1.aliexpress-media.com/kf/Sd3596480856c4620840992d48651254au.jpg');
    expect(p.images).toContain('https://ae-pic-a1.aliexpress-media.com/kf/S61bcfa640ed6453bb1632cfa136680918.jpg');
  });

  it('extracts AliExpress lazy-load attributes (data-hd-src, data-ks-lazyload)', () => {
    const html = [
      '<img data-hd-src="https://ae01.alicdn.com/kf/Slazy1.jpg_640x640q75.jpg_.webp" />',
      '<img data-ks-lazyload="https://ae01.alicdn.com/kf/Slazy2.webp" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" />',
    ].join('');
    const { images } = parseHtmlPage(html);
    expect(images).toContain('https://ae01.alicdn.com/kf/Slazy1.jpg');
    expect(images).toContain('https://ae01.alicdn.com/kf/Slazy2.webp');
  });

  it('normalizes AliExpress size-suffixed/avif thumbnails back to base images', () => {
    const html = [
      '<img src="https://ae01.alicdn.com/kf/Sabc123.jpg_220x220q75.jpg_.avif" />',
      '<img src="https://ae01.alicdn.com/kf/Sxyz789.png_640x640q75.jpg_.webp" />',
      '<img src="https://ae01.alicdn.com/kf/Skeep.webp" />',
    ].join('');
    const { images } = parseHtmlPage(html);
    expect(images).toContain('https://ae01.alicdn.com/kf/Sabc123.jpg');
    expect(images).toContain('https://ae01.alicdn.com/kf/Sxyz789.png');
    expect(images).toContain('https://ae01.alicdn.com/kf/Skeep.webp');
  });
});

describe('buildExtractionPrompt', () => {
  it('includes the content and instructs against inventing facts', () => {
    const prompt = buildExtractionPrompt('The bed is 40 inches wide.', 'text');
    expect(prompt).toContain('The bed is 40 inches wide.');
    expect(prompt).toContain('never invent factual specifications');
  });
});

describe('AliExpress import persistence mapping', () => {
  it('finds a duplicate by exact supplier URL', () => {
    const dup = findDuplicateProduct(
      [{ id: 'p1', name: 'X', supplierUrl: 'https://www.aliexpress.com/item/1005001.html', supplierProductRef: '1005001', sku: null }],
      { url: 'https://www.aliexpress.com/item/1005001.html', itemId: '999', title: 'Unrelated' },
    );
    expect(dup?.id).toBe('p1');
  });

  it('finds a duplicate by item ID (supplier ref or sku)', () => {
    const dup = findDuplicateProduct(
      [{ id: 'p2', name: 'Y', supplierUrl: null, supplierProductRef: '1005002', sku: null }],
      { url: 'https://other.example/x', itemId: '1005002', title: 'Unrelated' },
    );
    expect(dup?.id).toBe('p2');
  });

  it('falls back to normalized title', () => {
    const dup = findDuplicateProduct(
      [{ id: 'p3', name: 'Orthopedic Dog Bed', supplierUrl: null, supplierProductRef: null, sku: null }],
      { url: 'https://other.example/x', itemId: null, title: 'Orthopedic  Dog-Bed!!' },
    );
    expect(dup?.id).toBe('p3');
  });

  it('builds a draft-only product input (never active)', () => {
    const input = buildImportProductInput({
      title: 'Test Dog Toy',
      price: 12.99,
      supplierListPrice: 12.99,
      url: 'https://www.aliexpress.com/item/1005009.html',
      itemId: '1005009',
      imageCount: 1,
    });
    expect(input.status).toBe('draft');
    expect(input.supplierSource).toBe('AliExpress');
    expect(input.freeShipping).toBe(false);
    expect(input.commerceReadiness).toBe('ECONOMICS_PENDING');
  });

  it('never invents a compare price or stock', () => {
    const input = buildImportProductInput({
      title: 'Test',
      price: 10,
      comparePrice: 0,
      stock: 0,
      url: 'https://www.aliexpress.com/item/1005010.html',
      itemId: '1005010',
      imageCount: 1,
    });
    expect(input.compareAtPrice).toBeUndefined();
    expect(input.inventoryQty).toBe(0);
    expect(input.costPrice).toBeUndefined();
  });

  it('keeps real compare price and cost when provided', () => {
    const input = buildImportProductInput({
      title: 'Test',
      price: 20,
      comparePrice: 25,
      costPrice: 8,
      stock: 5,
      url: 'https://www.aliexpress.com/item/1005011.html',
      itemId: '1005011',
      imageCount: 1,
    });
    expect(input.compareAtPrice).toBe(25);
    expect(input.costPrice).toBe(8);
    expect(input.inventoryQty).toBe(5);
    expect(input.commerceReadiness).toBe('FULFILLMENT_PENDING');
  });

  it('persists variants with no invented stock and draft status', () => {
    const variants = buildImportVariants([
      { attributes: { Color: 'Red' }, sku: 'SKU-R', price: 9.99 },
    ]);
    expect(variants).toHaveLength(1);
    expect(variants[0].attributes).toEqual({ Color: 'Red' });
    expect(variants[0].price).toBe(9.99);
    expect(variants[0].inventoryQty).toBe(0);
    expect(variants[0].status).toBe('draft');
  });

  it('keeps missing shipping UNKNOWN and derives ECONOMICS_PENDING', () => {
    const input = buildImportProductInput({
      title: 'Test',
      price: 10,
      url: 'https://www.aliexpress.com/item/1005012.html',
      itemId: '1005012',
      shippingToUsa: 'UNKNOWN',
      deliveryRangeUsa: 'UNKNOWN',
      usStockEvidence: 'UNKNOWN',
      imageCount: 0,
    });
    expect(input.evidenceNotes).toContain('UNKNOWN');
    expect(input.commerceReadiness).toBe('ECONOMICS_PENDING');
  });

  it('marks battery/medical risk items RISK_REVIEW', () => {
    const readiness = deriveImportReadiness({
      supplierUrl: 'https://www.aliexpress.com/item/1005013.html',
      supplierItemId: '1005013',
      riskFlags: ['battery'],
      costPrice: 10,
    });
    expect(readiness).toBe('RISK_REVIEW');
  });

  it('derives SOURCE_PENDING without supplier identity', () => {
    expect(deriveImportReadiness({})).toBe('SOURCE_PENDING');
  });

  it('dedupes images and puts hero first', () => {
    const imgs = buildImportImages(['https://a/1.jpg', 'https://a/2.jpg', 'https://a/1.jpg'], 'https://a/2.jpg');
    expect(imgs).toHaveLength(2);
    expect(imgs[0].url).toBe('https://a/2.jpg');
    expect(imgs[0].isPrimary).toBe(true);
    expect(imgs[1].isPrimary).toBe(false);
  });
});

describe('buildStorageImageInputs (Supabase storage mapping)', () => {
  it('maps uploaded storage URLs preserving sort order', () => {
    const inputs = buildStorageImageInputs([
      { publicUrl: 'https://proj.supabase.co/storage/v1/object/public/product-media/catalog/p1/0-a.jpg', sourceUrl: 'https://cdn/x.jpg', sortOrder: 0 },
      { publicUrl: 'https://proj.supabase.co/storage/v1/object/public/product-media/catalog/p1/1-b.jpg', sourceUrl: 'https://cdn/y.jpg', sortOrder: 1 },
    ], 'https://cdn/x.jpg');
    expect(inputs).toHaveLength(2);
    expect(inputs[0].url).toContain('/0-a.jpg');
    expect(inputs[0].isPrimary).toBe(true);
    expect(inputs[1].url).toContain('/1-b.jpg');
    expect(inputs[1].isPrimary).toBe(false);
  });

  it('marks the first uploaded image primary when no hero matches', () => {
    const inputs = buildStorageImageInputs([
      { publicUrl: 'https://proj.supabase.co/storage/v1/object/public/product-media/catalog/p1/0-a.jpg', sourceUrl: 'https://cdn/x.jpg', sortOrder: 0 },
      { publicUrl: 'https://proj.supabase.co/storage/v1/object/public/product-media/catalog/p1/1-b.jpg', sourceUrl: 'https://cdn/y.jpg', sortOrder: 1 },
    ]);
    expect(inputs[0].isPrimary).toBe(true);
    expect(inputs.filter((i) => i.isPrimary)).toHaveLength(1);
  });

  it('accepts a public storage URL directly as the hero', () => {
    const inputs = buildStorageImageInputs([
      { publicUrl: 'https://proj.supabase.co/storage/v1/object/public/product-media/catalog/p1/0-a.jpg', sourceUrl: 'https://cdn/x.jpg', sortOrder: 0 },
      { publicUrl: 'https://proj.supabase.co/storage/v1/object/public/product-media/catalog/p1/1-b.jpg', sourceUrl: 'https://cdn/y.jpg', sortOrder: 1 },
    ], 'https://proj.supabase.co/storage/v1/object/public/product-media/catalog/p1/1-b.jpg');
    expect(inputs[1].isPrimary).toBe(true);
  });

  it('returns an empty list for no uploads — never invents an image', () => {
    expect(buildStorageImageInputs([])).toEqual([]);
  });
});

describe('AliExpress URL evidence (fetch-blocked fallback)', () => {
  const URL_UNDECODED = [
    'https://www.aliexpress.us/item/3256811704175460.html?spm=a2g0o.tm1000020137.2248275130.16.f00e37440UI0QM',
    '&pvid=7cb19531-5f80-4976-a096-20977ca27f4d',
    '&pdp_ext_f=%7B%22ship_from%22%3A%22US%22%2C%22sku_id%22%3A%2212000056899111739%22%7D',
    '&pdp_npi=6%40dis%21USD%21US%2B%2412.13%21US%2B%240.99%21%21%2112.13%210.99%21%402103128917872265124817054e0f05%2112000056899111739%21gdf%21US%216395549784%21X%211%210%21n_tag%3A-29910%3Bd%3A94b185ad%3Bm03_new_user%3A-29895%3BpisId%3A5000000210792318',
    '&aecmd=true&gatewayAdapt=glo2usa',
  ].join('');

  it('parses pdp_npi list + secondary price honestly', () => {
    const { listPrice, secondaryPrice } = parsePdpNpi('6@dis!USD!US+$12.13!US+$0.99!!!12.13!0.99!@x!12000056899111739!gdf!US');
    expect(listPrice).toBe(12.13);
    expect(secondaryPrice).toBe(0.99);
    expect(parsePdpNpi(null)).toEqual({ listPrice: null, secondaryPrice: null });
    expect(parsePdpNpi('garbage')).toEqual({ listPrice: null, secondaryPrice: null });
  });

  it('parses the bare-number pdp_npi format (no CC+$ prefix)', () => {
    const { listPrice, secondaryPrice } = parsePdpNpi('6@dis!USD!4.11!0.99!!!27.52!6.64!@2101ca9517872300755714122e1037!12000034351273366!sea!US');
    expect(listPrice).toBe(4.11);
    expect(secondaryPrice).toBe(0.99);
  });

  it('flags the AliExpress anti-bot punish page as a proxy/bot page', () => {
    const punish = '<html><script src="//g.alicdn.com/bsop-static/sufei-punish/0.1.125/build/htmltocanvas.min.js"></script><div id="bx-pu-qrcode">punish-page</div></html>';
    expect(isProxyErrorText(punish)).toBe(true);
    const recaptchaPunish = '<html>punish?recaptcha=1&iframe=1&x5step=2</html>';
    expect(isProxyErrorText(recaptchaPunish)).toBe(true);
  });

  it('detects an empty extraction (54 empty fields from a bot page)', () => {
    expect(isEmptyExtraction(null)).toBe(true);
    expect(isEmptyExtraction({ title: '', sellingPrice: 0, images: [], shortDescription: '', supplierItemId: undefined } as never)).toBe(true);
    expect(isEmptyExtraction({ title: 'Cat Toy', sellingPrice: 12.13, images: [], shortDescription: '' } as never)).toBe(false);
  });

  it('extracts item id, ship-from and sku id from the shareable URL', () => {
    const ev = extractAliExpressUrlEvidence(URL_UNDECODED);
    expect(ev.itemId).toBe('3256811704175460');
    expect(ev.shipFrom).toBe('US');
    expect(ev.skuId).toBe('12000056899111739');
    expect(ev.listPrice).toBe(12.13);
    expect(ev.secondaryPrice).toBe(0.99);
  });

  it('builds a partial product that stays UNKNOWN where the URL has no evidence', () => {
    const p = buildUrlEvidenceProduct(URL_UNDECODED);
    expect(p.supplierPlatform).toBe('AliExpress');
    expect(p.supplierItemId).toBe('3256811704175460');
    expect(p.sellingPrice).toBe(12.13);
    expect(p.title).toBe('');
    expect(p.shippingToUsa).toBe('UNKNOWN');
    expect(p.usStockEvidence).toBe('UNKNOWN');
    expect(p.evidence?.sellingPrice).toBe('INFERRED');
    expect(p.ownerNotes || '').toContain('blocked by AliExpress');
  });

  it('extracts only the item id when no tracking params exist', () => {
    const ev = extractAliExpressUrlEvidence('https://www.aliexpress.com/item/1005001234567.html');
    expect(ev.itemId).toBe('1005001234567');
    expect(ev.shipFrom).toBeNull();
    expect(ev.listPrice).toBeNull();
  });
});

describe('deriveTitleInference', () => {
  it('strips the marketplace suffix and classifies a dress', () => {
    const d = deriveTitleInference('Floral Midi Dress with Belt and Puff Sleeves - AliExpress 15');
    expect(d.cleanTitle).toBe('Floral Midi Dress with Belt and Puff Sleeves');
    expect(d.category).toBe('Dresses and Tops');
    expect(d.subcategory).toBe('Dresses');
    expect(d.slug).toBeTruthy();
    expect(d.focusKeyword).toBeTruthy();
    expect(d.shortDescription).toContain('Dress');
    expect(d.longDescription).toBeTruthy();
    expect(d.tags.length).toBeGreaterThan(0);
    expect(d.sku).toBe('');
  });

  it('classifies fashion product categories', () => {
    expect(deriveTitleInference('Floral Midi Dress').category).toBe('Dresses and Tops');
    expect(deriveTitleInference('Classic Cotton T-Shirt').category).toBe("Men's Clothing");
    expect(deriveTitleInference('Slim Fit Jeans').category).toBe('Jeans and Pants');
    expect(deriveTitleInference('Leather Biker Jacket').category).toBe('Jackets and Outerwear');
    expect(deriveTitleInference('Running Sneakers').category).toBe('Sneakers and Shoes');
    expect(deriveTitleInference('Leather Tote Handbag').category).toBe('Handbags and Wallets');
  });

  it('uses the supplier item id as the SKU when provided', () => {
    const d = deriveTitleInference('Dog Cooling Mat 2XL', '3256805600005011');
    expect(d.sku).toBe('3256805600005011');
  });

  it('keeps values honest — no fabricated materials/counts/claims', () => {
    const d = deriveTitleInference('Electric Pet Hair Clipper USB Rechargeable');
    expect(d.shortDescription).toContain('features shown');
    expect(d.shortDescription.toLowerCase()).not.toContain('stainless');
  });
});

describe('buildScrapedEvidenceProduct', () => {
  const ALI_URL = 'https://www.aliexpress.us/item/3256805600005011.html?pdp_npi=6%40dis%21USD%214.11%210.99%21%21%2127.52%216.64%21%402101ca9517872300755714122e1037%2112000034351273366%21sea%21US%21&pdp_ext_f=%7B%22ship_from%22%3A%22US%22%7D';

  const page = {
    text: 'real page text',
    images: ['https://ae-pic-a1.aliexpress-media.com/kf/S4a6d90fec74a41b79812cd9bae5277d7b.jpg'],
    title: 'Dog Cooling Mat 2XL 150x100cm for Big Small Dogs',
    description: 'Cooling mat for dogs, reusable, non-slip',
    price: 27.52,
    currency: 'USD',
    brand: '',
    jsonLdProduct: true,
  };

  it('carries the real scraped title, description, images and JSON-LD price into the base product', () => {
    const p = buildScrapedEvidenceProduct(page, ALI_URL);
    expect(p.title).toBe('Dog Cooling Mat 2XL 150x100cm for Big Small Dogs');
    expect(p.shortDescription).toContain('Cooling mat');
    expect(p.images).toContain('https://ae-pic-a1.aliexpress-media.com/kf/S4a6d90fec74a41b79812cd9bae5277d7b.jpg');
    expect(p.sellingPrice).toBe(27.52); // JSON-LD verified price wins over URL pdp_npi $4.11
    expect(p.evidence?.sellingPrice).toBe('VERIFIED');
    expect(p.evidence?.title).toBe('VERIFIED');
    expect(p.supplierItemId).toBe('3256805600005011');
    expect(p.ownerNotes || '').toContain('JSON-LD');
  });

  it('falls back to URL pdp_npi price (INFERRED) when the page has no verified price', () => {
    const noPrice = { ...page, price: null, jsonLdProduct: false };
    const p = buildScrapedEvidenceProduct(noPrice, ALI_URL);
    expect(p.sellingPrice).toBe(4.11);
    expect(p.evidence?.sellingPrice).toBe('INFERRED');
  });

  it('builds a base product from a CSR-shell page (title + DCData gallery only)', () => {
    const shell = parseHtmlPage([
      '<html><head>',
      '<meta property="og:url" content="//www.aliexpress.com/item/3256810322568422.html" />',
      '<meta property="og:title" content="Floral Midi Dress with Belt - AliExpress 15" />',
      '<script>window._d_c_.DCData = {"imagePathList":["https://ae-pic-a1.aliexpress-media.com/kf/Sabc.jpg"]};</script>',
      '</head><body></body></html>',
    ].join(''));
    const p = buildScrapedEvidenceProduct(shell, shell.sourceUrl || '');
    expect(p.title).toBe('Floral Midi Dress with Belt');
    expect(p.images).toContain('https://ae-pic-a1.aliexpress-media.com/kf/Sabc.jpg');
    expect(p.supplierItemId).toBe('3256810322568422');
    expect(p.supplierPlatform).toBe('AliExpress');
    expect(p.category).toBeTruthy(); // title-derived, not AI-invented
    expect(requireReviewEvidence(p, 'html').ok).toBe(true);
  });
});

describe('mergeScrapedWithAi', () => {
  const scraped = {
    title: 'Dog Cooling Mat 2XL 150x100cm for Big Small Dogs',
    shortDescription: 'Cooling mat for dogs',
    longDescription: 'Cooling mat for dogs',
    images: ['https://cdn.example.com/hero.jpg'],
    sellingPrice: 27.52,
    supplierUrl: 'https://www.aliexpress.us/item/3256805600005011.html',
    supplierItemId: '3256805600005011',
  } as never;

  it('keeps scraped title/images when AI returns empty fields', () => {
    const aiEmpty = { title: '', images: [], shortDescription: '', longDescription: '' } as never;
    const merged = mergeScrapedWithAi(scraped, aiEmpty);
    expect(merged.title).toBe('Dog Cooling Mat 2XL 150x100cm for Big Small Dogs');
    expect(merged.images).toContain('https://cdn.example.com/hero.jpg');
    expect(merged.shortDescription).toBe('Cooling mat for dogs');
  });

  it('lets a non-empty AI title win while keeping scraped images', () => {
    const ai = { title: 'Premium Pet Cooling Mat 2XL', images: [], shortDescription: '', longDescription: '' } as never;
    const merged = mergeScrapedWithAi(scraped, ai);
    expect(merged.title).toBe('Premium Pet Cooling Mat 2XL');
    expect(merged.images).toContain('https://cdn.example.com/hero.jpg');
  });

  it('unions AI and scraped images, deduped', () => {
    const ai = {
      title: '',
      images: ['https://cdn.example.com/hero.jpg', 'https://cdn.example.com/alt2.jpg'],
      shortDescription: '',
      longDescription: '',
    } as never;
    const merged = mergeScrapedWithAi(scraped, ai);
    expect(merged.images.length).toBe(2);
    expect(merged.images[0]).toBe('https://cdn.example.com/hero.jpg');
  });

  it('never drops the supplier identity when AI omits it', () => {
    const ai = { title: 'X', images: [], shortDescription: '', longDescription: '' } as never;
    const merged = mergeScrapedWithAi(scraped, ai);
    expect(merged.supplierUrl).toBe('https://www.aliexpress.us/item/3256805600005011.html');
    expect(merged.supplierItemId).toBe('3256805600005011');
  });

  it('keeps derived category/descriptions/SKU when AI returns empty fields', () => {
    const withDerived = {
      title: 'Floral Midi Dress 2XL for Summer',
      shortDescription: 'Floral midi dress',
      longDescription: 'Floral midi dress',
      images: ['https://cdn.example.com/hero.jpg'],
      sellingPrice: 27.52,
      supplierUrl: 'https://www.aliexpress.us/item/3256805600005011.html',
      supplierItemId: '3256805600005011',
      category: 'Dresses and Tops',
      subcategory: 'Dresses',
      slug: 'floral-midi-dress',
      sku: '3256805600005011',
      tags: ['dress', 'floral'],
      seoKeywords: ['dress', 'floral'],
      focusKeyword: 'floral midi dress',
      metaDescription: 'Floral midi dress for everyday wear.',
      confidence: { title: 1, description: 0.8, category: 0.8, tags: 0.8, images: 1, price: 0, brand: 0, specifications: 0 },
    } as never;
    const aiEmpty = { title: '', images: [], shortDescription: '', longDescription: '', category: '', sku: '', tags: [], focusKeyword: '', metaDescription: '' } as never;
    const merged = mergeScrapedWithAi(withDerived, aiEmpty);
    expect(merged.category).toBe('Dresses and Tops');
    expect(merged.subcategory).toBe('Dresses');
    expect(merged.sku).toBe('3256805600005011');
    expect(merged.slug).toBe('floral-midi-dress');
    expect(merged.tags).toContain('dress');
    expect(merged.focusKeyword).toBe('floral midi dress');
    expect(merged.metaDescription).toBeTruthy();
  });
});

describe('requireReviewEvidence (never open a blank Review)', () => {
  const empty: any = { title: '', luxuryTitle: '', images: [], shortDescription: '', longDescription: '' };

  it('blocks null evidence', () => {
    expect(requireReviewEvidence(null, 'url').ok).toBe(false);
  });

  it('blocks URL import without a title', () => {
    const p = { ...empty, images: ['https://x/y.jpg'] };
    expect(requireReviewEvidence(p, 'url').ok).toBe(false);
    expect(requireReviewEvidence(p, 'url').reason).toMatch(/title/i);
  });

  it('blocks URL import with title but zero images', () => {
    const p = { ...empty, title: 'Dog Cooling Mat' };
    const g = requireReviewEvidence(p, 'url');
    expect(g.ok).toBe(false);
    expect(g.reason).toMatch(/image/i);
  });

  it('blocks URL import whose images are not http URLs', () => {
    const p = { ...empty, title: 'Cat Toy', images: ['/local/path.jpg', 'data:image/png;base64,xx'] };
    expect(requireReviewEvidence(p, 'url').ok).toBe(false);
  });

  it('passes URL import with title + real image', () => {
    const p = { ...empty, title: 'Cat Toy', images: ['https://ae-pic.example/1.jpg'] };
    expect(requireReviewEvidence(p, 'url').ok).toBe(true);
  });

  it('allows paste/text import with a title but no images (owner adds them manually)', () => {
    const p = { ...empty, title: 'Handmade Leash' };
    expect(requireReviewEvidence(p, 'text').ok).toBe(true);
  });
});

describe('fetchPageContent — AliExpress never falls back to public proxies', () => {
  it('accepts a real doctype HTML response from the server scraper', async () => {
    const { fetchPageContent } = await import('../importer');
    const html = '<!doctype html><html><head><meta property="og:title" content="Real AliExpress Pet Product" /><meta property="og:description" content="A real supplier description." /><meta property="og:image" content="https://cdn.example.com/product.jpg" /></head><body><p>A real supplier description with enough factual product detail to represent a real supplier page and exceed the minimum content threshold without inventing any unsupported specifications.</p></body></html>';
    const orig = globalThis.fetch;
    (globalThis as any).fetch = async (input: any) => {
      if (String(input).includes('/api/fetch-page')) {
        return new Response(html, { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8' } });
      }
      throw new Error('public proxy should not be called after a valid server scrape');
    };
    try {
      const parsed = JSON.parse(await fetchPageContent('https://www.aliexpress.us/item/3256805600005011.html'));
      expect(parsed.title).toBe('Real AliExpress Pet Product');
      expect(parsed.images).toEqual(['https://cdn.example.com/product.jpg']);
      expect(parsed.description).toBe('A real supplier description.');
    } finally {
      (globalThis as any).fetch = orig;
    }
  });

  it('accepts HTML-labeled supplier content but rejects an HTML SPA shell', async () => {
    const { fetchPageContent } = await import('../importer');
    const orig = globalThis.fetch;
    (globalThis as any).fetch = async (input: any) => {
      if (String(input).includes('/api/fetch-page')) {
        return new Response('<!doctype html><html><head><meta property="og:title" content="Real Product" /><meta property="og:image" content="https://cdn.example.com/product.jpg" /></head><body>Product details with enough factual content to represent a real supplier product page and exceed the minimum parser threshold without inventing claims, stock, cost, shipping, or specifications.</body></html>', { status: 200, headers: { 'content-type': 'text/html' } });
      }
      throw new Error('public proxy should not be called after a valid server scrape');
    };
    try {
      const parsed = JSON.parse(await fetchPageContent('https://www.aliexpress.us/item/3256805600005011.html'));
      expect(parsed.title).toBe('Real Product');
    } finally {
      (globalThis as any).fetch = orig;
    }
  });

  it('throws with server diagnostics and makes no public-proxy calls when the server scrape fails', async () => {
    const { fetchPageContent } = await import('../importer');
    const calls: string[] = [];
    const mockFetch = async (input: any) => {
      calls.push(String(input));
      if (String(input).includes('/api/fetch-page')) {
        return new Response(JSON.stringify({
          error: 'Could not fetch page — no valid product evidence after 3 attempts',
          diagnostics: [
            { scraper_attempt: 1, http_status: 200, response_chars: 12000, product_title_found: false, product_image_found: false, jsonld_product_found: false, item_id_found: false, product_evidence_valid: false, scrape_mode: 'render' },
            { scraper_attempt: 2, http_status: 200, response_chars: 31000, product_title_found: false, product_image_found: false, jsonld_product_found: false, item_id_found: false, product_evidence_valid: false, scrape_mode: 'super' },
          ],
        }), { status: 502, headers: { 'content-type': 'application/json' } });
      }
      throw new Error('public proxy should never be called for AliExpress');
    };
    const orig = globalThis.fetch;
    (globalThis as any).fetch = mockFetch as any;
    try {
      await expect(fetchPageContent('https://www.aliexpress.us/item/3256805600005011.html'))
        .rejects.toThrow(/blocked/);
    } finally {
      (globalThis as any).fetch = orig;
    }
    // Only the server proxy may be called (3 retries) — no Jina/allorigins/etc.
    expect(calls.filter((c) => c.includes('/api/fetch-page')).length).toBe(3);
    expect(calls.some((c) => c.includes('r.jina.ai') || c.includes('allorigins') || c.includes('codetabs') || c.includes('corsproxy') || c.includes('web.archive'))).toBe(false);
  });
});
