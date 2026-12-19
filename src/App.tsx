import { Component, useState, useEffect, createContext, useContext, ReactNode, useCallback, useRef, useMemo, lazy, Suspense, Fragment, useSyncExternalStore } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate, Navigate, useParams, useSearchParams } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';
import MarketingManager from './components/MarketingManager';
import AdSenseAd from './components/AdSenseAd';
import SponsoredAdZone from './components/SponsoredAdZone';
import CategoryHero, { categoryHeroConfig } from './components/CategoryHero';
import { SiteSections, SiteFaq } from './components/SiteContent';
import { FaqContent } from './components/FaqContent';
import { ProductFactSections, ProductSpecRows } from './components/ProductFacts';
import { productFacts, FREE_SHIPPING_CLAIM } from './content/productFacts';
import { HOME_SECTIONS, HOME_FAQ, CONTACT_SECTIONS } from './content/sitePages';
import { isHeldBlog, isBlogPublic } from './content/reviewHolds';
import { authorFor } from './content/authors';
import { COPYRIGHT_SECTIONS, DISCLAIMER_SECTIONS, EDITORIAL_SECTIONS, PRIVACY_SECTIONS, RETURNS_SECTIONS, SHIPPING_SECTIONS, TERMS_SECTIONS, POLICY_LAST_UPDATED, FAQ_DATA } from './content/policies';
import { CATEGORY_NAMES, CATEGORY_CONTENT, categoryContentFor, categorySlugFor, FASHION_CATEGORY_SLUGS, ADULT_TOYS_SLUG } from './content/categoryContent';
import { FASHION_SAMPLE_PRODUCTS, type FashionSampleProduct } from './content/fashionSampleProducts';
import { FASHION_SUBCATEGORY_TREE, fashionSubcategoryLeafSlugs, fashionSubcategorySlug } from './content/fashionSubcategories';
import { NAV_PATHS, UTILITY_NAV, STRIP_NAV, MEGA_MENU, DRAWER_NAV, FOOTER_COLUMNS } from './content/navigation';
import { productContentFor } from './content/productContent';
import ProductGallery from './components/ProductGallery';
import { proxiedImage } from './lib/product-images';
import CookieConsent from './components/CookieConsent';
import WelcomePopup from './components/WelcomePopup';
import AIAssistant from './components/AIAssistant';
import { useChristmasTheme } from './config/seasonalTheme';
import ChristmasAnnouncementBar from './components/christmas/ChristmasAnnouncementBar';
import ChristmasHero from './components/christmas/ChristmasHero';
import ChristmasEditSection from './components/christmas/ChristmasEditSection';
import ChristmasGiftGuideSection from './components/christmas/ChristmasGiftGuideSection';
import { trackEvent, utmParams } from './lib/marketing';
import { isAdultCategoryPath, isAdultProduct } from './lib/adPolicy';
import { useAuthStore } from './store/authStore';
import { isSupabaseConfigured, updatePassword, updateUserMetadata, getAccessToken, getFreshAccessToken } from './services/supabase';
import { buyerActivate, buyerRequestCode } from './services/buyerAuth';
import { loadProductByIdOrSlug, loadStorefrontCatalog, loadStorefrontPromotions, type CatalogProduct, type CatalogCategory, type StoreCoupon } from './services/catalog';
import { rankProducts, probeVisualQuality, markBrokenImage, subscribeVisualQuality, getVisualQualityVersion, pickHomeBestSellers, FASHION_HOME_BEST_SELLER_SLOTS, type MerchStats } from './features/catalog/merchandising';
import { merchantOfferExtras } from './features/catalog/seo';
import { loadMerchStats } from './services/merch';
import { loadPublishedBlogs } from './services/blog';
import { parseTagList } from './features/catalog/tags';
import { SOCIAL_PROFILES } from './content/socialProfiles';
import { ABOUT_QUOTE, ABOUT_LEAD, ABOUT_SECTIONS } from './content/about';
import { parseStoredCart, reconcileCart, CART_STORAGE_KEY } from './services/cartSafety';
import { fetchCheckoutSessionStatus, type CheckoutSessionStatus } from './services/checkout';
import { verifyOnsitePayment as verifyOnsitePaymentApi } from './services/checkoutOnsite';
import { useWishlist, WishlistButton, configureWishlistAccount } from './features/wishlist/wishlist';
const CheckoutOnsitePage = lazy(() => import('./features/checkout/CheckoutOnsitePage'));
import {
  ShoppingBag01, Menu01, X, SearchMd, User01 as UserIcon, LogOut01, Package, Building01,
  ShieldTick, Star01, Truck01, RefreshCcw01, Zap, ArrowRight, Mail01, Phone,
  MarkerPin01,  Plus, Minus, Trash01, Lock01, Loading01, CheckCircle,
  LayoutGrid01, AlertTriangle, Eye,
  ChevronDown, ChevronRight,
  Globe01, Clock, Send01, Headphones01, Stars01,
  EyeOff,
  Sliders01, Heart,
} from '@untitledui/icons';
import { YoutubeLogo } from '@phosphor-icons/react';

// ============================================================================
// TYPES
// ============================================================================
export interface ProductVariant {
  id: string; color: string; size: string; price: number; salePrice: number;
  stock: number; sku: string; image?: string;
}
export interface Product {
  id: string; name: string; shortDesc: string; description: string; price: number;
  originalPrice: number; category: string; stock: number;
  images: string[]; imageAlts: string[]; rating: number; reviews: number; isActive: boolean;
  brand: string; condition: string; tags: string[];
  weight: string; dimensions: string; origin: string;
  /** Raw owner-editable detail columns — formatted by src/content/productFacts.ts
   *  so the page and the worker pre-render publish the same rows. */
  longDescription?: string | null; features?: unknown; specifications?: unknown; weightOz?: number | null;
  freeShipping: boolean; shippingCost: string;
  variants: ProductVariant[];
  // Catalog Launch Phase — real merchandising data from the DB (never fake).
  featured?: boolean; newArrival?: boolean; saleEnabled?: boolean;
  /** Manual admin pin — products.sort_order > 0 ranks first (ascending). */
  sortOrder?: number;
  /** Row creation time — newest-first home merchandising. */
  createdAt?: string;
  stockStatus?: string; usInventory?: boolean;
  seoTitle?: string; seoDescription?: string; seoKeywords?: string[];
  slug?: string;
  sku?: string;
  supplierSource?: string;
  supplierProductRef?: string;
  supplierUrl?: string | null;
  /** Static demonstration concept (never purchasable, never in the database). */
  isSample?: boolean;
  /** Extra category slugs this product is listed under (sample catalog only). */
  collectionSlugs?: string[];
  safetyClass?: import('./features/catalog/productSafety').ProductSafetyClass | null;
  safetyReviewStatus?: import('./features/catalog/productSafety').ProductSafetyReviewStatus | null;
  commerceReadiness?: string; sourceType?: string; inventorySource?: string;
  deliveryMinDays?: number | null; deliveryMaxDays?: number | null;
  isPartial?: boolean;
}
interface CartItem { product: Product; quantity: number; }
interface AppUser { id: string; email: string; name: string; role: 'admin' | 'buyer'; password?: string; isBlocked?: boolean; joined?: string; }
export interface Order {
  id: string; userId: string; userName: string; items: CartItem[];
  total: number; status: string; date: string; address?: string;
}
export interface Review {
  id: string; productId: string; productName: string; userName: string;
  rating: number; comment: string; status: 'pending' | 'approved' | 'rejected';
  date: string;
}
export interface AdminCategory { id: string; name: string; slug?: string; isActive: boolean; subs: { id: string; name: string; isActive: boolean; }[]; }
export interface BlogPost {
  id: string; slug: string; title: string; excerpt: string; content: string;
  seoTitle?: string; metaDescription?: string; dateModified?: string;
  image: string; images: string[]; tags: string[];
  authorId: string; authorName: string;
  status: 'published' | 'draft' | 'pending';
  date: string;
  /** Visible, factual FAQ section — mirrored into FAQPage JSON-LD. Never schema-only. */
  faq?: { q: string; a: string }[];
}

// Branded image fallback (cream + Luxedge wordmark) so a failed image never
// shows a broken-image icon. Inline SVG — no external asset dependency.
const LUXEDGE_IMAGE_FALLBACK = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='800'><rect width='100%' height='100%' fill='#F6F3EE'/><text x='50%' y='50%' font-family='Georgia, serif' font-size='64' letter-spacing='6' fill='#1A2440' text-anchor='middle' dominant-baseline='middle'>LUXEDGE</text></svg>"
);

/** Swap a broken image to the branded fallback once (never loops). */
function onImageError(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  img.onerror = null;
  if (img.src !== LUXEDGE_IMAGE_FALLBACK) img.src = LUXEDGE_IMAGE_FALLBACK;
}


// ============================================================================
// AI IMPORT ENGINE — extracted to src/features/ai/* (SECURITY: provider keys
// are server-side only; the browser proxies through /api/ai/*)
// ============================================================================
const CampaignLanding = lazy(() => import('./features/campaigns/CampaignLanding'));
import CampaignPopup from './features/campaigns/CampaignPopup';
import { productPath } from './features/catalog/seo';

// AI Imports have been relocated directly to Admin components to reduce main bundle size.


// ============================================================================
// DATA
// (demo catalog constants removed — the storefront is DB-driven only; no fake
// products, fake ratings, or fake orders anywhere in the customer path)

// (demo admin credentials removed in Phase 3A — admin auth is Supabase-only)

const LINGERIE_IMAGE_OVERRIDES: Record<string, string> = {
  'sample-underwire-embroidered-lace-bra-and-panty-set': '/images/fashion/lingerie-red-lace-set.jpg',
  'sample-plunge-push-up-lace-corset-top': '/images/fashion/lingerie-plunge-corset.jpg',
  'sample-strappy-cutout-lace-teddy': '/images/fashion/lingerie-strappy-teddy.jpg',
  'sample-seductive-backless-satin-slip-dress': '/images/fashion/lingerie-satin-slip.jpg',
  'sample-sheer-floral-lace-plunge-bodysuit': '/images/fashion/lingerie-sheer-bodysuit.jpg',
  'sample-lace-bralette-and-brief-set': '/images/fashion/lingerie-bralette.jpg',
  'sample-silk-satin-robe-and-babydoll-set': '/images/fashion/lingerie-robe.jpg',
  'sample-satin-camisole-sleep-set': '/images/fashion/lingerie-chemise.jpg',
  'sample-seamless-high-waist-shapewear': '/images/fashion/lingerie-sheer-bodysuit.jpg',
  'floral-lace-corset-bodysuit': '/images/fashion/lingerie-plunge-corset.jpg',
  'silk-charmeuse-chemise-nightdress': '/images/fashion/lingerie-chemise.jpg',
  'lace-bralette-and-brief-set': '/images/fashion/lingerie-bralette.jpg',
  'seamless-high-waist-shapewear': '/images/fashion/lingerie-sheer-bodysuit.jpg',
  'sample-floral-midi-dress': '/images/fashion/floral-midi-dress.jpg',
  'sample-satin-evening-maxi-dress': '/images/fashion/satin-maxi-dress.jpg',
  'sample-structured-tote-handbag': '/images/fashion/structured-tote-bag.jpg',
  'sample-women-s-tailored-blazer-and-trouser-set': '/images/fashion/tailored-blazer-suit.jpg',
  'sample-gold-tone-layered-necklace': '/images/fashion/jewelry-gold-necklace.jpg',
  'sample-pearl-drop-earrings': '/images/fashion/jewelry-pearl-earrings.jpg',
  'sample-stainless-steel-minimalist-ring': '/images/fashion/jewelry-minimalist-ring.jpg',
  'sample-adjustable-tennis-bracelet': '/images/fashion/jewelry-tennis-bracelet.jpg',
  'sample-minimalist-pendant-jewelry-set': '/images/fashion/jewelry-pendant-set.jpg',
  '18k-gold-tone-layered-herringbone-necklace': '/images/fashion/jewelry-gold-necklace.jpg',
  'gold-tone-layered-necklace': '/images/fashion/jewelry-gold-necklace.jpg',
  'freshwater-pearl-drop-earrings': '/images/fashion/jewelry-pearl-earrings.jpg',
  'pearl-drop-earrings': '/images/fashion/jewelry-pearl-earrings.jpg',
  'stainless-steel-minimalist-ring': '/images/fashion/jewelry-minimalist-ring.jpg',
  'sparkling-tennis-bracelet-in-white-gold-tone': '/images/fashion/jewelry-tennis-bracelet.jpg',
  'adjustable-tennis-bracelet': '/images/fashion/jewelry-tennis-bracelet.jpg',
  'minimalist-pendant-jewelry-set': '/images/fashion/jewelry-pendant-set.jpg',
  'sample-women-s-cat-eye-sunglasses': '/images/fashion/sunglasses-cat-eye.jpg',
  'women-s-cat-eye-sunglasses': '/images/fashion/sunglasses-cat-eye.jpg',
  'womens-cat-eye-sunglasses': '/images/fashion/sunglasses-vintage.jpg',
  'sample-women-s-fashion-belt': '/images/fashion/belt-leather-gold.jpg',
  'women-s-fashion-belt': '/images/fashion/belt-leather-gold.jpg',
  'sample-women-s-minimalist-watch': '/images/fashion/watch-gold-mesh.jpg',
  'women-s-minimalist-watch': '/images/fashion/watch-gold-mesh.jpg',
  'women-s-emerald-dial-minimalist-watch': '/images/fashion/watch-emerald-dial.jpg',
  'sample-men-s-classic-analog-watch': '/images/fashion/watches.jpg',
  'men-s-classic-analog-watch': '/images/fashion/watches.jpg',
  'sample-mini-crossbody-bag': '/images/fashion/bag-quilted-crossbody.jpg',
  'mini-crossbody-bag': '/images/fashion/bag-quilted-crossbody.jpg',
  'mini-quilted-crossbody-bag-with-chain-strap': '/images/fashion/bag-quilted-crossbody.jpg',
  'sample-women-s-zip-wallet': '/images/fashion/handbags-wallets.jpg',
  'women-s-zip-wallet': '/images/fashion/handbags-wallets.jpg',
};

// Map a Supabase catalog row to the storefront Product shape WITHOUT
// fabricating anything: ratings stay 0 (the UI shows stars only for verified
// user reviews), dimensions/origin stay empty, no shipping promises.
function mapCatalogProduct(p: CatalogProduct): Product {
  const resolvedImages = p.images.length ? p.images.map(src => {
    for (const [key, realJpg] of Object.entries(LINGERIE_IMAGE_OVERRIDES)) {
      if (src.includes(key)) return realJpg;
    }
    return proxiedImage(src);
  }) : (LINGERIE_IMAGE_OVERRIDES[p.slug || ''] ? [LINGERIE_IMAGE_OVERRIDES[p.slug || '']] : []);

  return {
    id: p.id,
    name: p.name,
    shortDesc: p.shortDesc,
    description: p.description,
    price: p.price,
    originalPrice: p.originalPrice,
    category: p.category || 'Fashion',
    stock: p.stock,
    images: resolvedImages,
    // Ensure primary (hero) image is always first
    // (catalog may return images in insertion order, not primary-first)
    imageAlts: p.imageAlts || [],
    rating: 0,
    reviews: 0,
    isActive: p.isActive,
    // No brand is claimed when the catalog has none: Luxedge is the store, not
    // the manufacturer of these third-party goods, so a default here would be a
    // fabricated brand fact shown on the page (and now omitted from JSON-LD).
    brand: p.brand || '',
    condition: 'New',
    tags: p.tags,
    weight: '',
    dimensions: '',
    origin: '',
    longDescription: p.longDescription ?? null,
    features: p.features,
    specifications: p.specifications,
    weightOz: p.weightOz ?? null,
    freeShipping: p.freeShipping,
    shippingCost: p.shippingCost != null && p.shippingCost > 0 ? p.shippingCost.toFixed(2) : '',
    sku: p.sku,
    featured: p.featured,
    newArrival: p.newArrival,
    saleEnabled: p.saleEnabled,
    sortOrder: p.sortOrder,
    createdAt: p.createdAt,
    stockStatus: p.stockStatus,
    usInventory: p.usInventory,
    commerceReadiness: p.commerceReadiness,
    sourceType: p.sourceType,
    deliveryMinDays: p.deliveryMinDays,
    deliveryMaxDays: p.deliveryMaxDays,
    inventorySource: p.inventorySource,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    seoKeywords: p.seoKeywords,
    slug: p.slug,
    supplierSource: p.supplierSource,
    supplierProductRef: p.supplierProductRef,
    supplierUrl: p.supplierUrl,
    isPartial: p.isPartial,
    variants: (p.variants || []).map((v) => ({
      id: v.id,
      color: v.attributes?.color || '',
      size: v.attributes?.size || 'One Size',
      price: v.price ?? p.price,
      salePrice: v.price ?? p.price,
      stock: v.inventoryQty,
      sku: v.sku,
      image: v.image || undefined,
    })),
  };
}

function mapCatalogCategory(c: CatalogCategory): AdminCategory {
  return { id: c.id, name: c.name, slug: c.slug, isActive: c.isActive, subs: [] };
}

// Fashion sample catalog — OFF unless VITE_FASHION_SAMPLE_CATALOG=true is set
// at build/dev time (dev/staging only). Production never sets it, so Pet
// production keeps loading only the Supabase catalog.
const FASHION_SAMPLE_CATALOG = import.meta.env.VITE_FASHION_SAMPLE_CATALOG === 'true';

function mapSampleProduct(s: FashionSampleProduct): Product {
  return {
    id: s.id,
    name: s.name,
    shortDesc: s.description,
    description: s.description,
    price: s.priceUsd,
    originalPrice: s.priceUsd,
    category: CATEGORY_CONTENT[s.categorySlug]?.name ?? s.categorySlug,
    // Sample concepts have no inventory; stock 0 makes the detail page show
    // them as unavailable, and addToCart refuses them outright.
    stock: 0,
    images: LINGERIE_IMAGE_OVERRIDES[s.slug] ? [LINGERIE_IMAGE_OVERRIDES[s.slug]] : (s.image ? [s.image] : []),
    imageAlts: [s.name],
    rating: 0,
    reviews: 0,
    isActive: true,
    brand: '',
    condition: 'New',
    tags: [s.subcategory],
    weight: '',
    dimensions: '',
    origin: '',
    freeShipping: false,
    shippingCost: '',
    slug: s.slug,
    isSample: true,
    collectionSlugs: s.collectionSlugs,
    variants: s.variants.map((v) => ({
      id: v.sku,
      color: v.color ?? '',
      size: v.size ?? 'One Size',
      price: s.priceUsd,
      salePrice: s.priceUsd,
      stock: 0,
      sku: v.sku,
    })),
  };
}
// Demo buyer rows for the admin Users panel — no credentials (Phase 3A: real
// users come from Supabase Auth and are never represented with passwords).
// No fake customers — real users come from Supabase auth. Admin lists show
// real profiles only (empty until they exist).
const INIT_USERS: AppUser[] = [];

// No fake order history or reviews: real orders come from the Stripe webhook
// (luxedge_orders, shown in Admin → Orders) and real reviews do not exist
// yet. The storefront must never display invented customers or ratings.
const INIT_REVIEWS: Review[] = [];

const INIT_CATEGORIES: AdminCategory[] = [
  { id: 'c1', name: "Women's Clothing", isActive: true, subs: [] },
  { id: 'c2', name: "Men's Clothing", isActive: true, subs: [] },
  { id: 'c3', name: 'Dresses and Tops', isActive: true, subs: [] },
  { id: 'c4', name: 'Jeans and Pants', isActive: true, subs: [] },
  { id: 'c5', name: 'Jackets and Outerwear', isActive: true, subs: [] },
  { id: 'c6', name: 'Sneakers and Shoes', isActive: true, subs: [] },
  { id: 'c7', name: 'Lingerie and Intimates', slug: 'lingerie-and-intimates', isActive: true, subs: [] },
  { id: 'c8', name: 'Handbags and Wallets', isActive: true, subs: [] },
  { id: 'c9', name: 'Jewelry', isActive: true, subs: [] },
  { id: 'c10', name: 'Watches', isActive: true, subs: [] },
  { id: 'c11', name: 'Sunglasses and Accessories', isActive: true, subs: [] },
  { id: 'c12', name: 'Makeup and Beauty', slug: 'makeup-and-beauty', isActive: true, subs: [] },
];

const INIT_BLOGS: BlogPost[] = [
  {
    id: 'fallback-guide-midi-dress',
    slug: 'how-to-choose-a-midi-dress',
    title: 'How to Choose a Midi Dress',
    excerpt: 'Fit, fabric and length tips for picking a midi dress that works for work and evenings out.',
    content: 'A midi dress usually falls between the knee and the calf. Start with fit at the shoulders and waist, then check that the hem length suits your height. Breathable fabrics such as crepe and viscose drape well; heavier knits are better for cooler months.',
    image: '/images/fashion/dresses-tops.jpg',
    images: ['/images/fashion/dresses-tops.jpg'],
    tags: ['dresses', 'women', 'guide'],
    authorId: 'luxedge-editorial',
    authorName: 'Luxedge Editorial Team',
    status: 'published',
    date: '2026-10-15',
    faq: [
      { q: 'What length is a midi dress?', a: 'A midi dress typically hits between the knee and the mid-calf.' },
    ],
  },
  {
    id: 'fallback-guide-leather-jacket',
    slug: 'how-to-care-for-a-leather-jacket',
    title: 'How to Care for a Leather Jacket',
    excerpt: 'Simple cleaning and storage habits that keep a leather jacket looking new for years.',
    content: 'Wipe leather with a soft, dry cloth after wearing it in the rain. Avoid soaking it or drying it near heat. Store it on a wide hanger in a breathable garment bag, away from direct sunlight, and condition it lightly once or twice a year.',
    image: '/images/fashion/jackets-outerwear.jpg',
    images: ['/images/fashion/jackets-outerwear.jpg'],
    tags: ['jackets', 'outerwear', 'guide'],
    authorId: 'luxedge-editorial',
    authorName: 'Luxedge Editorial Team',
    status: 'published',
    date: '2026-10-15',
    faq: [
      { q: 'Can I machine wash a leather jacket?', a: 'No. Use a dry cloth or a leather-specific cleaner instead of water or a washing machine.' },
    ],
  },
];

// The CMS is the live source of truth. This fallback is intentionally limited
// so a temporary CMS outage cannot bring retired or low-quality articles back
// into public view.
//
// It lists EXACTLY the guides that have bundled fallback content in INIT_BLOGS
// (asserted by src/content/__tests__/fallback-blog-parity.test.ts). Guides that
// exist only in the CMS deliberately have no bundled copy: while the CMS is
// unreachable the worker serves the blog routes as a noindex 503 rather than
// stale HTML, so an offline duplicate would only risk serving superseded text.
const RETAINED_FALLBACK_BLOG_SLUGS = new Set([
  'how-to-choose-a-midi-dress',
  'how-to-care-for-a-leather-jacket',
]);
const SAFE_INIT_BLOGS = INIT_BLOGS.filter((post) => RETAINED_FALLBACK_BLOG_SLUGS.has(post.slug));

export const CAT_LIST = ['All', ...CATEGORY_NAMES];

function firstUsableImage(product: Product | undefined, width?: number): string | undefined {
  const raw = product?.images.find((image) => Boolean(image));
  return raw ? proxiedImage(raw, width) : undefined;
}
const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
// Category routes use the curated slug ("womens-clothing"), not a slugified name ("women-s-clothing").
const slugOf = (name: string) => categorySlugFor(name) ?? toSlug(name);
const fromSlug = (slug: string) => categoryContentFor(slug)?.name || 'All';

// ============================================================================
// CONTEXT
// ============================================================================
interface Ctx {
  user: AppUser | null; cart: CartItem[];
  products: Product[]; users: AppUser[]; reviews: Review[]; categories: AdminCategory[];
  blogs: BlogPost[]; setBlogs: React.Dispatch<React.SetStateAction<BlogPost[]>>;
  reloadBlogs: (forceFresh?: boolean) => Promise<void>;
  login: (e: string, p: string, admin?: boolean) => Promise<{ message: string | null; code?: string }>;
  guestLogin: () => void;
  logout: () => void; signup: (n: string, e: string, p: string) => Promise<string | null>;
  changePassword: (current: string, newPass: string) => Promise<{ ok: boolean; msg: string }>;
  updateAdminProfile: (name: string, email: string) => void;
  addToCart: (p: Product) => void; removeFromCart: (id: string) => void;
  updateQty: (id: string, q: number) => void; clearCart: () => void;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>;
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
  setCategories: React.Dispatch<React.SetStateAction<AdminCategory[]>>;
  cartOpen: boolean; openCart: () => void; closeCart: () => void;
  notif: { msg: string; type: 'success' | 'error' | 'info' } | null;
  notify: (m: string, type?: 'success' | 'error' | 'info') => void;
  // Catalog Launch Phase — coupons + free-shipping strategy from the store.
  merchStats: Map<string, MerchStats>;
  coupon: StoreCoupon | null;
  applyCoupon: (code: string) => string | null;
  removeCoupon: () => void;
  freeShippingEnabled: boolean;
  freeShippingThreshold: number;
}
const defaultAppContext: Ctx = {
  user: null,
  cart: [],
  products: [],
  users: [],
  reviews: [],
  categories: [],
  blogs: [],
  setBlogs: () => {},
  reloadBlogs: async () => {},
  login: async () => ({ message: null }),
  guestLogin: () => {},
  logout: () => {},
  signup: async () => null,
  changePassword: async () => ({ ok: false, msg: '' }),
  updateAdminProfile: () => {},
  addToCart: () => {},
  removeFromCart: () => {},
  updateQty: () => {},
  clearCart: () => {},
  setProducts: () => {},
  setUsers: () => {},
  setReviews: () => {},
  setCategories: () => {},
  cartOpen: false,
  openCart: () => {},
  closeCart: () => {},
  notif: null,
  notify: () => {},
  merchStats: new Map(),
  coupon: null,
  applyCoupon: () => null,
  removeCoupon: () => {},
  freeShippingEnabled: false,
  freeShippingThreshold: 50,
};

const AC = createContext<Ctx>(defaultAppContext);
export function useApp(): Ctx {
  const c = useContext(AC);
  return c || defaultAppContext;
}

// Cart persistence uses the catalog-safe v2 key (legacy demo-era payload is
// purged on load — Phase 4E.2A hotfix behavior, kept on luxedge-v2).
function loadCart(): CartItem[] {
  return parseStoredCart<Product>();
}

const SESSION_STORAGE_KEY = 'luxedge_session';

function loadSession(): AppUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const u = parsed as Partial<AppUser>;
    if (
      typeof u.id === 'string' &&
      typeof u.email === 'string' &&
      typeof u.name === 'string' &&
      (u.role === 'admin' || u.role === 'buyer')
    ) {
      return { id: u.id, email: u.email, name: u.name, role: u.role, isBlocked: u.isBlocked, joined: u.joined };
    }
    return null;
  } catch {
    return null;
  }
}

function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(loadSession);
  const [cart, setCart] = useState<CartItem[]>(loadCart);

  // Bind the wishlist to the signed-in Supabase account (server persistence,
  // RLS-scoped) or back to the device list on logout. Guests (no real Supabase
  // identity) stay device-local. The module hydrates/merges on its own.
  useEffect(() => {
    if (user && !user.id.startsWith('guest-')) {
      let cancelled = false;
      void getFreshAccessToken().then((token) => {
        if (!cancelled) configureWishlistAccount(token ? { userId: user.id, token } : null);
      });
      return () => { cancelled = true; };
    }
    configureWishlistAccount(null);
  }, [user?.id]);
  // Phase 4E.1 — the storefront catalog starts EMPTY. Demo/fallback products
  // must NEVER appear when the database has no published products; only the
  // qualified/approved pipeline may populate the customer-facing catalog.
  const [products, setProducts] = useState<Product[]>([]);
  // Smart merchandising — per-product performance stats from /api/merch-stats.
  // Empty map when unavailable (grids fall back to flag/availability ordering).
  const [merchStats, setMerchStats] = useState<Map<string, MerchStats>>(new Map());
  const [users, setUsers] = useState<AppUser[]>(INIT_USERS);
  const [reviews, setReviews] = useState<Review[]>(INIT_REVIEWS);
  const [categories, setCategories] = useState<AdminCategory[]>(INIT_CATEGORIES);
  const [blogs, setBlogs] = useState<BlogPost[]>(SAFE_INIT_BLOGS);
  const [notif, setNotif] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);
  const notifTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Phase B: blog content lives in the Supabase CMS. Until the CMS is seeded
  // (or the DB is unreachable / table not migrated) we keep SAFE_INIT_BLOGS as a
  // migration/rollback fallback; once the CMS returns real posts they become
  // the source of truth. Publishing from the Admin Blog Manager updates the
  // DB, and reloadBlogs() refreshes this in-memory list WITHOUT any deploy.
  const reloadBlogs = useCallback(async (forceFresh = false) => {
    const posts = await loadPublishedBlogs({ forceFresh });
    // Only switch to CMS when it returned actual posts — null (failure) or an
    // empty DB keeps the last-known set so a DB blip never blanks the blog.
    if (posts && posts.length > 0) setBlogs(posts);
  }, []);
  useEffect(() => { void reloadBlogs(); }, [reloadBlogs]);
  // Stable identity: components (e.g. CatalogProductEditor) depend on `notify`
  // inside useCallback/useEffect deps. An unmemoized notify was recreated on
  // every AppProvider render, which itself re-renders every time notify()
  // fires (setNotif) — so calling notify() during editing (e.g. "Image
  // added") retriggered any effect that listed notify as a dependency,
  // silently reloading/resetting in-progress form state right after the
  // update it was supposed to confirm.
  const notify = useCallback((m: string, _type?: 'success' | 'error' | 'info') => {
    // Replace any pending toast instead of letting the old timer clear the
    // new one early (previously a second notify within 3s vanished almost
    // immediately).
    if (notifTimer.current) clearTimeout(notifTimer.current);
    setNotif({ msg: m, type: _type ?? 'success' });
    notifTimer.current = setTimeout(() => setNotif(null), 3000);
  }, []);
  const [cartOpen, setCartOpen] = useState(false);
  const openCart = useCallback(() => {
    setCartOpen((wasOpen) => {
      if (!wasOpen && cart.length > 0) trackEvent('view_cart', { currency: 'USD', value: cart.reduce((s, i) => s + i.product.price * i.quantity, 0), items: cart.map(i => ({ item_id: i.product.id, item_name: i.product.name, price: i.product.price, quantity: i.quantity })), ...utmParams() });
      return true;
    });
  }, [cart]);
  const closeCart = useCallback(() => setCartOpen(false), []);

  // Phase 3B: load the real storefront catalog from Supabase when it is
  // configured and populated. On any failure (unconfigured, unreachable,
  // empty DB) the catalog stays EMPTY — never demo/fallback products.
  //
  // The full first page (60) is loaded rather than only 24 so the curated home
  // sections can resolve their category slots: the featured rows are the
  // NEWEST products, and with a 24-row oldest-first page they never reached
  // the homepage (their Best Seller slots fell back to whatever was loaded —
  // which is how one card ended up shown twice).
  useEffect(() => {
    if (FASHION_SAMPLE_CATALOG) {
      // Dev/staging only: static sample concepts replace the database catalog.
      setProducts(FASHION_SAMPLE_PRODUCTS.map(mapSampleProduct));
      setCategories(Object.entries(CATEGORY_CONTENT).map(([slug, c]) => ({ id: slug, name: c.name, slug, isActive: true, subs: [] })));
      setCatalogLoaded(true);
      return;
    }
    let cancelled = false;
    void loadStorefrontCatalog({ limit: 120 }).then((cat) => {
      if (cancelled) return;
      if (cat) {
        setCatalogLoaded(true);
        if (cat.products.length) {
          setProducts(cat.products.map(mapCatalogProduct));
        } else {
          setProducts([]);
        }
        if (cat.categories.length && cat.categories.some(c => FASHION_CATEGORY_SLUGS.has(c.slug || ''))) {
          setCategories(cat.categories.map(mapCatalogCategory));
        } else {
          setCategories(Object.entries(CATEGORY_CONTENT).map(([slug, c]) => ({ id: slug, name: c.name, slug, isActive: true, subs: [] })));
        }
      } else {
        setCatalogLoaded(true);
        setProducts([]);
        setCategories(Object.entries(CATEGORY_CONTENT).map(([slug, c]) => ({ id: slug, name: c.name, slug, isActive: true, subs: [] })));
      }
    });
    return () => { cancelled = true; };
  }, []);

  // Smart merchandising — load per-product stats (session-cached) and probe
  // the visual quality of the strongest candidates once data is ready.
  useEffect(() => {
    let cancelled = false;
    void loadMerchStats().then((m) => { if (!cancelled) setMerchStats(m); });
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (products.length === 0) return;
    const ranked = rankProducts(products, { stats: merchStats, explore: false });
    const top = ranked.slice(0, 12).map((p) => ({ id: p.id, url: p.images && p.images[0] ? proxiedImage(p.images[0], 200) : undefined }));
    let cancelled = false;
    const run = () => { if (!cancelled) void probeVisualQuality(top, { budget: 12, concurrency: 2 }); };
    const w = window as unknown as { requestIdleCallback?: (fn: () => void, o?: { timeout: number }) => number };
    const idle = w.requestIdleCallback ? w.requestIdleCallback(run, { timeout: 3000 }) : 0;
    // Fallback timer: idle may never fire on some engines.
    const safety = window.setTimeout(run, 3000);
    return () => { cancelled = true; window.clearTimeout(safety); if (idle) window.clearTimeout(idle); };
  }, [products, merchStats]);

  // Catalog Launch Phase — load store promotions (coupons + free-shipping
  // strategy). Safe defaults when unavailable (no coupons, free shipping off).
  const [promotions, setPromotions] = useState<{ coupons: StoreCoupon[]; freeShippingEnabled: boolean; freeShippingThreshold: number }>({
    coupons: [], freeShippingEnabled: false, freeShippingThreshold: 50,
  });
  const [coupon, setCoupon] = useState<StoreCoupon | null>(null);
  useEffect(() => {
    let cancelled = false;
    void loadStorefrontPromotions().then((pro) => { if (!cancelled) setPromotions(pro); });
    return () => { cancelled = true; };
  }, []);

  const applyCoupon = (code: string): string | null => {
    const found = promotions.coupons.find((c) => c.code === code.trim().toUpperCase());
    if (!found) return 'Coupon not found';
    if (found.usageLimit != null && found.usedCount >= found.usageLimit) return 'This coupon has reached its usage limit';
    if (found.endAt && new Date(found.endAt) < new Date()) return 'This coupon has expired';
    setCoupon(found);
    return null;
  };
  const removeCoupon = () => setCoupon(null);

  // Persist the cart so items survive a page refresh.
  useEffect(() => {
    try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart)); } catch { /* storage full or unavailable */ }
  }, [cart]);

  // Catalog Launch Phase defense in depth: the cart may only contain
  // products that exist in the current customer-visible catalog. Once the
  // catalog has actually loaded, any stored item not in it is stale and is
  // reconciled away — a manually-restored malformed payload never survives.
  // (Only runs after a successful catalog load, so a DB outage never wipes
  // a valid cart.)
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  useEffect(() => {
    if (!catalogLoaded) return;
    setCart(prev => {
      const valid = reconcileCart(prev, products);
      // Refresh each surviving line's product snapshot from the current
      // catalog so repriced/updated listings always show live prices
      // (quantity is kept — only the product data is re-synced).
      const refreshed = valid.map(i => {
        const cur = products.find(p => p.id === i.product.id);
        return cur ? { ...i, product: cur } : i;
      });
      const changed = refreshed.length !== prev.length || refreshed.some((i, idx) => {
        const old = prev[idx];
        return !old || old.product.price !== i.product.price || old.product.name !== i.product.name;
      });
      return changed ? refreshed : prev;
    });
  }, [catalogLoaded, products]);

  // Persist the signed-in user so the session survives a page refresh.
  useEffect(() => {
    try {
      if (user) localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch { /* storage full or unavailable */ }
  }, [user]);

  const login = async (e: string, p: string, admin = false): Promise<{ message: string | null; code?: string }> => {
    // TWO SEPARATE AUTH PATHS, ON PURPOSE.
    //
    // Buyers AND admins sign in against the Cloudflare/D1 routes, which set an
    // HttpOnly cookie — the browser never holds a token. Supabase Auth (the
    // old admin JWT mint) is restricted by the project-wide HTTP 402, so the
    // Admin Console used to answer "HTTP 402" on every attempt. The admin role
    // still comes from a server-side claim: the server re-derives it from the
    // session row on every guarded request, so a buyer session can never
    // satisfy an admin check.
    const store = useAuthStore.getState();
    const result = admin ? await store.signInAdmin(e, p) : await store.signInBuyer(e, p);
    if (!result.success) return { message: result.message, code: result.code };
    const sbUser = result.user;
    if (!sbUser) return { message: 'Sign-in did not return a session.' };
    if (admin && sbUser.role !== 'admin') {
      return { message: 'This account does not have admin access.', code: 'NOT_ADMIN' };
    }
    setUser({ id: sbUser.id, email: sbUser.email, name: sbUser.name, role: sbUser.role, joined: new Date().toISOString().slice(0, 10) });
    notify(admin ? 'Welcome Admin!' : 'Login successful!');
    return { message: null };
  };

  const guestLogin = () => {
    const guest: AppUser = { id: `guest-${Date.now()}`, email: 'guest@luxedge.us', name: 'Guest', role: 'buyer', joined: new Date().toISOString().slice(0, 10) };
    setUser(guest);
    notify('Shopping as guest — no account needed!');
  };

  const logout = async () => {
    // Ends whichever session exists: the buyer cookie (revoked server-side, so
    // it cannot be replayed) and/or the admin JWT.
    await useAuthStore.getState().signOutEverywhere();
    setUser(null);
    notify('Logged out');
  };

  const signup = async (n: string, e: string, p: string): Promise<string | null> => {
    // Matches the server's policy (10 characters) so the customer is told before
    // a round trip — the server enforces it regardless of this check.
    if (p.length < 10) return 'Password must be at least 10 characters';
    const result = await useAuthStore.getState().signUpBuyer(n, e, p);
    if (!result.success) return result.message;
    if (result.user) {
      setUser({ id: result.user.id, email: result.user.email, name: result.user.name, role: result.user.role, joined: new Date().toISOString().slice(0, 10) });
    }
    notify('Account created!');
    return null;
  };

  const changePassword = async (_current: string, newPass: string): Promise<{ ok: boolean; msg: string }> => {
    // Current password is verified by Supabase on the server; it is never
    // stored or checked client-side.
    if (!user) return { ok: false, msg: 'Not logged in' };
    if (newPass.length < 6) return { ok: false, msg: 'New password must be at least 6 characters' };
    try {
      await updatePassword(newPass);
      return { ok: true, msg: 'Password updated successfully!' };
    } catch (e) {
      return { ok: false, msg: (e as Error).message || 'Could not update password' };
    }
  };

  const updateAdminProfile = async (name: string, email: string) => {
    if (user?.role === 'admin') {
      try {
        await updateUserMetadata({ name });
        setUser(prev => prev ? { ...prev, name, email } : prev);
        notify('Profile updated!');
      } catch (e) {
        notify((e as Error).message || 'Could not update profile');
      }
    }
  };
  const addToCart = (p: Product) => { if (p.isSample) { notify('Sample preview only — not available for purchase.'); return; } setCart(prev => { const ex = prev.find(i => i.product.id === p.id); return ex ? prev.map(i => i.product.id === p.id ? { ...i, quantity: i.quantity + 1 } : i) : [...prev, { product: p, quantity: 1 }]; }); setCartOpen(true); trackEvent('add_to_cart', { currency: 'USD', value: p.price, items: [{ item_id: p.id, item_name: p.name, price: p.price, quantity: 1 }], ...utmParams() }); notify(`Added to cart!`); };
  const removeFromCart = (id: string) => {
    const removed = cart.find(i => i.product.id === id);
    if (removed) trackEvent('remove_from_cart', { currency: 'USD', value: removed.product.price * removed.quantity, items: [{ item_id: removed.product.id, item_name: removed.product.name, price: removed.product.price, quantity: removed.quantity }], ...utmParams() });
    setCart(p => p.filter(i => i.product.id !== id));
  };
  const updateQty = (id: string, q: number) => { if (q <= 0) removeFromCart(id); else setCart(p => p.map(i => i.product.id === id ? { ...i, quantity: q } : i)); };
  const clearCart = () => setCart([]);
  // NOTE: real orders are created server-side by the Stripe webhook into
  // luxedge_orders (Admin → Orders). No client-side fake order path exists.
  const freeShippingEnabled = promotions.freeShippingEnabled;
  const freeShippingThreshold = promotions.freeShippingThreshold;

  return <AC.Provider value={{ user, cart, products, merchStats, users, reviews, categories, blogs, setBlogs, reloadBlogs, login, guestLogin, logout, signup, changePassword, updateAdminProfile, addToCart, removeFromCart, updateQty, clearCart, setProducts, setUsers, setReviews, setCategories, cartOpen, openCart, closeCart, notif, notify, coupon, applyCoupon, removeCoupon, freeShippingEnabled, freeShippingThreshold }}>{children}</AC.Provider>;
}

// ============================================================================
// SHARED COMPONENTS
// ============================================================================
function Toast() {
  const { notif } = useApp();
  if (!notif) return null;
  const { msg, type } = notif;
  const icon = type === 'success'
    ? <CheckCircle strokeWidth={1.5} size={18} className="text-green-400" aria-hidden="true" />
    : type === 'error'
      ? <AlertTriangle strokeWidth={1.5} size={18} className="text-red-400" aria-hidden="true" />
      : <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gray-400" />;
  return (
    <div role={type === 'error' ? 'alert' : 'status'} aria-live={type === 'error' ? 'assertive' : 'polite'}
      className="fixed bottom-6 right-6 z-[200] animate-fade-in">
      <div className={`px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm text-white ${type === 'error' ? 'bg-red-900' : type === 'info' ? 'bg-gray-700' : 'bg-gray-900'}`}>{icon}{msg}</div>
    </div>
  );
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="p-2 hover:bg-gray-100 rounded-full"><X strokeWidth={1.5} size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ============================================================================
// HEADER + FOOTER (STORE)
// ============================================================================
// ── Header mega menu data (maps to real category routes) ──
function Header() {
  const christmasActive = useChristmasTheme();
  const [mob, setMob] = useState(false);
  const [um, setUm] = useState(false);
  const [hq, setHq] = useState('');
  const [mega, setMega] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  const goTo = useNavigate();
  const { user, cart, logout, openCart, freeShippingEnabled, freeShippingThreshold } = useApp();
  const { ids: wishIds } = useWishlist();
  const cc = cart.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const submitSearch = (ev: React.FormEvent) => {
    ev.preventDefault();
    const t = hq.trim();
    if (t) trackEvent('search', { search_term: t, ...utmParams() });
    goTo(t ? `/shop?q=${encodeURIComponent(t)}` : '/shop');
    setHq('');
    setMob(false);
  };

  useEffect(() => { setMob(false); setUm(false); setMega(null); }, [loc.pathname]);

  return (
    <>
      {christmasActive && <ChristmasAnnouncementBar />}
      {/* ── Top Utility Bar ── */}
      <div className={`text-[11px] sm:text-xs py-2 px-4 border-b select-none ${christmasActive ? 'bg-[#5B0B14] text-[#FAF6EE] border-[#C8A45D]/35' : 'bg-[#143023] text-[#E0ECE4] border-[#1E4636]/40'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-hidden text-ellipsis whitespace-nowrap">
            {/* The threshold is read from the same store settings the checkout
                quotes (`quoteShipping`), so admin can change the promotion
                without the header going on advertising the old number — and
                with free shipping switched off, the claim disappears. */}
            {freeShippingEnabled && (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium text-white/95">
                  <Truck01 strokeWidth={1.5} size={13} className="text-[#C5A880]" />
                  Free Shipping on Orders ${freeShippingThreshold}+
                </span>
                <span className="hidden md:inline text-white/30">•</span>
              </>
            )}
            <span className="hidden md:inline-flex items-center gap-1.5 text-white/85">
              <ShieldTick strokeWidth={1.5} size={13} className="text-[#C5A880]" />
              Curated Fashion Across the USA
            </span>
            <span className="hidden lg:inline text-white/30">•</span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-white/85">
              <Heart strokeWidth={1.5} size={13} className="text-[#C5A880]" />
              Dress Well, Every Day
            </span>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-white/80">
            {UTILITY_NAV.map((l, i) => (
              <Fragment key={l.to}>
                {i > 0 && <span className="text-white/25">|</span>}
                <Link to={l.to} className="hover:text-white transition-colors">{l.label}</Link>
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Header ── */}
      <header className={`sticky top-0 z-50 backdrop-blur-md transition-all duration-300 border-b ${christmasActive ? 'bg-[#FAF6EE]/98 border-[#C8A45D]/35' : 'bg-[#FAF7F2]/98 border-[#ECE6DC]'} ${scrolled ? 'shadow-md shadow-stone-900/5' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4 lg:gap-8">
          <button
            onClick={() => setMob(!mob)}
            aria-label="Open menu"
            aria-expanded={mob}
            className="lg:hidden p-2 -ml-2 rounded-lg text-gray-700 hover:bg-[#F2ECE1] transition-colors"
          >
            {mob ? <X strokeWidth={1.5} size={22} /> : <Menu01 strokeWidth={1.5} size={22} />}
          </button>

          {/* Brand Logo — new v2 dark-emerald + metallic gold lockup on desktop/tablet,
              compact diamond emblem on ultra-narrow phones so nav controls never overflow. */}
          <Link to="/" className="flex items-center gap-2 min-w-0 group" aria-label="Luxedge home">
            <img
              src="/luxedge-mark.png"
              alt="Luxedge"
              width={44}
              height={44}
              className="min-[400px]:hidden h-11 w-11 rounded-xl object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <span className={`hidden min-[400px]:inline-flex items-center rounded-xl overflow-hidden border shadow-sm px-1.5 py-0.5 shrink-0 transition-transform duration-300 group-hover:scale-[1.02] ${christmasActive ? 'bg-[#5B0B14] border-[#C8A45D]/50' : 'bg-[#0B2B22] border-[#C5A880]/35'}`}>
              <img
                src="/luxedge-lockup.webp"
                alt="Luxedge — Premium USA Fashion"
                width={120}
                height={56}
                className="h-10 sm:h-11 w-auto object-contain"
              />
            </span>
          </Link>

          {/* Large Central Search Bar */}
          <form onSubmit={submitSearch} role="search" className="hidden md:flex flex-1 min-w-0 max-w-xl mx-2 lg:mx-6">
            <div className={`relative flex items-center w-full bg-white border border-[#DDD6C8] rounded-full px-4 py-2.5 shadow-2xs transition-all ${christmasActive ? 'focus-within:border-[#8B1E2D] focus-within:ring-2 focus-within:ring-[#8B1E2D]/15' : 'focus-within:border-[#1E4636] focus-within:ring-2 focus-within:ring-[#1E4636]/15'}`}>
              <SearchMd strokeWidth={1.5} size={17} className="text-gray-400 shrink-0 mr-2.5" />
              <input
                value={hq}
                onChange={e => setHq(e.target.value)}
                placeholder="Search products, brands, or style guides..."
                aria-label="Search products"
                className="flex-1 min-w-0 bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none pr-9"
              />
              <button
                type="submit"
                aria-label="Search"
                className={`absolute right-1.5 w-8 h-8 rounded-full text-white flex items-center justify-center transition-transform hover:scale-105 shadow-sm ${christmasActive ? 'bg-[#8B1E2D] hover:bg-[#6B0F1A]' : 'bg-[#1E4636] hover:bg-[#153428]'}`}
              >
                <SearchMd strokeWidth={2} size={14} />
              </button>
            </div>
          </form>

          {/* Header Action Icons — shrink-0 so the primary CTAs keep their space. */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUm(!um)}
                  aria-label="Account menu"
                  aria-expanded={um}
                  className="flex items-center gap-2 p-1.5 hover:bg-gray-50 rounded-lg text-gray-700 transition-colors"
                >
                  <span className={`w-8 h-8 rounded-full text-white flex items-center justify-center text-xs font-bold ring-2 ${christmasActive ? 'bg-[#8B1E2D] ring-[#8B1E2D]/15' : 'bg-[#1E4636] ring-[#1E4636]/10'}`}>
                    {user.name[0]}
                  </span>
                  <span className="hidden lg:block text-xs font-semibold">{user.name.split(' ')[0]}</span>
                </button>
                {um && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUm(false)} />
                    <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl shadow-xl border border-gray-100 bg-white py-2 z-50">
                      <div className="px-4 py-2.5 border-b border-gray-100">
                        <p className="font-semibold text-xs text-gray-900">{user.name}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5 truncate">{user.email}</p>
                      </div>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors">
                          <LayoutGrid01 strokeWidth={1.5} size={15} className="text-[#1E4636]" />
                          Admin Panel
                        </Link>
                      )}
                      <Link to="/orders" className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors">
                        <Package strokeWidth={1.5} size={15} className="text-gray-500" />
                        My Orders
                      </Link>
                      <button onClick={logout} className="flex items-center gap-2 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 w-full text-left transition-colors">
                        <LogOut01 strokeWidth={1.5} size={15} />
                        Log Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-1.5 py-2 px-2.5 hover:bg-[#F2ECE1] rounded-lg text-stone-700 transition-colors" aria-label="Sign in">
                <UserIcon strokeWidth={1.5} size={19} className="text-stone-600" />
                <span className="hidden lg:inline text-xs font-semibold">Account</span>
              </Link>
            )}

            {/* Wishlist */}
            <Link to="/wishlist" className="relative flex items-center gap-1.5 py-2 px-2.5 hover:bg-[#F2ECE1] rounded-lg text-stone-700 transition-colors" aria-label={`Wishlist, ${wishIds.length} items`}>
              <Heart strokeWidth={1.5} size={19} fill={wishIds.length > 0 ? 'currentColor' : 'none'} className={wishIds.length > 0 ? 'text-rose-500' : 'text-stone-600'} />
              <span className="hidden lg:inline text-xs font-semibold">Wishlist</span>
              {wishIds.length > 0 && (
                <span className="absolute top-1 right-1 lg:static min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white flex items-center justify-center text-[9px] font-bold">
                  {wishIds.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <button onClick={openCart} className="relative flex items-center gap-1.5 py-2 px-2.5 hover:bg-[#F2ECE1] rounded-lg text-stone-700 transition-colors" aria-label={`Open cart, ${cc} items`}>
              <ShoppingBag01 strokeWidth={1.5} size={19} className="text-stone-600" />
              <span className="hidden lg:inline text-xs font-semibold">Cart</span>
              {cc > 0 && (
                <span className={`absolute top-1 right-1 lg:static min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center text-[9px] font-bold ${christmasActive ? 'bg-[#8B1E2D] text-[#F2D898]' : 'bg-[#1E4636] text-amber-200'}`}>
                  {cc}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ── Main Navigation Strip with Mega Menu ── */}
        <nav className={`hidden lg:block border-t backdrop-blur-xs ${christmasActive ? 'border-[#C8A45D]/25 bg-[#F3EBDD]/95' : 'border-[#ECE6DC] bg-[#F4EFE6]/95'}`} aria-label="Main Navigation">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-11 text-[13.5px] font-semibold text-stone-800">
            <div className="flex items-center gap-1">
              <Link to={STRIP_NAV.all.to} className={`px-3 py-1.5 rounded-lg hover:bg-[#EAE3D5]/80 transition-colors ${christmasActive ? 'hover:text-[#8B1E2D]' : 'hover:text-[#1E4636]'}`}>
                {STRIP_NAV.all.label}
              </Link>
              {STRIP_NAV.items.map((item) => {
                const megaItem = item.megaKey ? MEGA_MENU.find(m => m.label === item.megaKey) : null;
                return (
                  <div
                    key={item.to}
                    className="relative"
                    onMouseEnter={() => item.megaKey && setMega(item.megaKey)}
                    onMouseLeave={() => setMega(null)}
                    onFocus={() => item.megaKey && setMega(item.megaKey)}
                    onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMega(null); }}
                    onKeyDown={(e) => { if (e.key === 'Escape') setMega(null); }}
                  >
                    <Link
                      to={item.to}
                      aria-haspopup={megaItem ? 'true' : undefined}
                      aria-expanded={megaItem ? mega === item.megaKey : undefined}
                      className={`px-3 py-1.5 rounded-lg hover:bg-[#EAE3D5]/80 transition-colors flex items-center gap-1 ${christmasActive ? 'hover:text-[#8B1E2D]' : 'hover:text-[#1E4636]'}`}
                    >
                      {item.label}
                      {megaItem && <ChevronDown strokeWidth={1.5} size={12} aria-hidden="true" className={`text-stone-500 transition-transform ${mega === item.megaKey ? 'rotate-180' : ''}`} />}
                    </Link>

                    {/* Mega Menu Dropdown */}
                    {megaItem && mega === item.megaKey && (
                      <div className="absolute left-0 top-full pt-1.5 z-50 w-[520px]">
                        <div className="bg-[#FAF7F2] rounded-2xl border border-[#ECE6DC] shadow-2xl p-6 animate-fade-in-up">
                          <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#ECE6DC]">
                            <p className={`font-bold text-xs uppercase tracking-wider ${christmasActive ? 'text-[#8B1E2D]' : 'text-[#1E4636]'}`}>Shop {megaItem.label}</p>
                            <Link to={megaItem.to} onClick={() => setMega(null)} className={`text-xs font-bold hover:underline ${christmasActive ? 'text-[#8B1E2D]' : 'text-[#1E4636]'}`}>View All →</Link>
                          </div>
                          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                            {megaItem.groups.map(g => (
                              <div key={g.title}>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600 mb-2">{g.title}</p>
                                <div className="space-y-1">
                                  {g.links.map(l => (
                                    <Link key={l.label} to={l.to} onClick={() => setMega(null)} className={`block text-[13px] text-stone-700 hover:translate-x-0.5 transition-all ${christmasActive ? 'hover:text-[#8B1E2D]' : 'hover:text-[#1E4636]'}`}>
                                      {l.label}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <Link
              to={STRIP_NAV.deals.to}
              className={
                christmasActive
                  ? 'inline-flex items-center gap-1.5 px-3.5 py-1 text-[13px] font-bold text-[#FAF6EE] bg-[#8B1E2D] hover:bg-[#6E1421] border border-[#C8A45D]/60 rounded-full shadow-2xs transition-colors'
                  : 'inline-flex items-center gap-1.5 px-3.5 py-1 text-[13px] font-bold text-amber-900 bg-amber-100/90 hover:bg-amber-200/90 border border-amber-300/50 rounded-full shadow-2xs transition-colors'
              }
            >
              <Zap strokeWidth={1.5} size={13} className={christmasActive ? 'text-[#E2C88A]' : 'text-amber-700'} /> {STRIP_NAV.deals.label}
            </Link>
          </div>
        </nav>

        {/* ── Mobile Drawer / Menu ── */}
        {mob && (
          <div className="lg:hidden border-t border-[#ECE6DC] bg-[#FAF7F2] p-4 space-y-4 max-h-[calc(100dvh-5rem)] overflow-y-auto animate-fade-in-up">
            <form onSubmit={(e) => { submitSearch(e); setMob(false); }} role="search" className="flex items-center w-full bg-white border border-[#DDD6C8] rounded-full px-3.5 py-2">
              <SearchMd strokeWidth={1.5} size={16} className="text-stone-500 mr-2" aria-hidden="true" />
              <input value={hq} onChange={e => setHq(e.target.value)} aria-label="Search products and guides" placeholder="Search products &amp; guides..." className="w-full bg-transparent text-sm focus:outline-none" />
              <button type="submit" className={`px-3 py-1 text-white rounded-full text-xs font-semibold ${christmasActive ? 'bg-[#8B1E2D]' : 'bg-[#1E4636]'}`}>Search</button>
            </form>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              {DRAWER_NAV.tiles.map((t) => (
                <Link key={t.to} to={t.to} onClick={() => setMob(false)} className="p-2.5 bg-[#F4EFE6] rounded-xl hover:bg-[#EAE3D5] text-stone-800">{t.label}</Link>
              ))}
            </div>
            <div className="border-t border-[#ECE6DC] pt-3 space-y-1 text-sm font-medium text-stone-700">
              {DRAWER_NAV.links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMob(false)}
                  className={`block py-1.5 px-2 rounded-lg ${l.highlight ? 'text-amber-800 font-bold hover:bg-amber-100/60' : 'hover:bg-[#F4EFE6]'}`}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

/** Text glyphs for the footer social buttons. YouTube renders a real icon
 * instead, so it is absent here. Only consulted for profiles listed in
 * SOCIAL_PROFILES (src/content/socialProfiles.ts). */
const SOCIAL_GLYPHS: Record<string, string> = { Facebook: 'f', Instagram: 'ig', Pinterest: 'p', TikTok: 'tk' };

function Footer() {
  const christmasActive = useChristmasTheme();
  const FL = 'block text-[13px] py-1 text-white/80 hover:text-white transition-colors';
  const ColTitle = ({ children }: { children: ReactNode }) => (
    <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#C5A880] mb-2.5">{children}</h2>
  );

  return (
    <footer className={`text-white ${christmasActive ? 'bg-[#4A0912] border-t-2 border-[#C8A45D]/50' : 'bg-[#143023]'}`}>
      {/* ── Main Footer Grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-7 sm:pt-10 sm:pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 items-start">
          {/* Brand & Google Business Profile Column */}
          <div className="lg:col-span-4 space-y-3.5">
            <Link to="/" className={`inline-flex items-center group w-fit rounded-xl overflow-hidden border px-2 py-1 transition-transform group-hover:scale-[1.02] ${christmasActive ? 'bg-[#3B080F] border-[#C8A45D]/40' : 'bg-[#0B2B22] border-[#C5A880]/30'}`} aria-label="Luxedge home">
              <img src="/luxedge-lockup.webp" alt="Luxedge — Premium USA Fashion" width={145} height={68} loading="lazy" decoding="async" className="h-12 sm:h-14 w-auto object-contain" />
            </Link>
            <p className="text-xs leading-relaxed text-white/75 max-w-sm">
              Quality fashion, clear sizing, and honest product information for every wardrobe.
            </p>
            {/* Operating-entity disclosure: the visitor and an ad reviewer should
                both be able to see who runs this store without opening a policy.
                City/state come from the owner-supplied business address in
                policies.ts; no address is invented here. */}
            <p className="text-xs text-white/60">Luxedge is operated by Embani LLC · Denver, CO.</p>

            {/* Business Address & Contact Card */}
            <div className="bg-white/[0.04] border border-white/12 rounded-xl p-3 max-w-md shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 mb-2">
                <span className="text-[11.5px] font-semibold text-white/90 tracking-wide">Embani LLC — Denver Office</span>
                <a
                  href="tel:+14409418002"
                  className="text-[11px] text-[#C5A880] hover:text-white transition-colors"
                >
                  (440) 941-8002
                </a>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-white/70 mb-2">
                <MarkerPin01 size={12} className="text-[#C5A880] flex-shrink-0" />
                <span className="truncate">1500 N Grant St, Denver, CO 80203, US</span>
              </div>

              {/* Embedded Map */}
              <div className="relative w-full h-24 rounded-lg overflow-hidden border border-white/10 group">
                <iframe
                  title="Luxedge Denver Google Maps"
                  src="https://maps.google.com/maps?q=1500+N+Grant+St,+Denver,+CO+80203&t=&z=14&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full border-0 pointer-events-none group-hover:pointer-events-auto"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  href="https://www.google.com/maps/search/?api=1&query=1500+N+Grant+St,+Denver,+CO+80203"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`absolute bottom-1 right-1 text-[#C5A880] hover:text-white px-2 py-0.5 rounded text-[10px] font-medium border border-white/20 backdrop-blur-sm transition-all flex items-center gap-1 shadow-sm ${christmasActive ? 'bg-[#4A0912]/95 hover:bg-[#5B0B14]' : 'bg-[#143023]/95 hover:bg-[#143023]'}`}
                >
                  <span>Google Maps</span>
                  <ArrowRight size={9} />
                </a>
              </div>
            </div>

            {/* Social Icons — rendered from SOCIAL_PROFILES, which is empty until
                real Luxedge accounts exist. The previous hardcoded buttons opened
                bare platform homepages, so they advertised accounts we do not
                have; an empty list renders nothing, and the URLs live in
                src/content/socialProfiles.ts rather than in this file.
                Deliberately not replaced with "coming soon" placeholders. */}
            {SOCIAL_PROFILES.length > 0 && (
              <div className="flex items-center gap-3 pt-1">
                {SOCIAL_PROFILES.map((p) => (
                  <a key={p.label} href={p.href} target="_blank" rel="noopener noreferrer" aria-label={p.label} className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors text-xs font-bold">
                    {p.label === 'YouTube' ? <YoutubeLogo size={14} /> : SOCIAL_GLYPHS[p.label]}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Navigation Columns */}
          {FOOTER_COLUMNS.map((col) => {
            const isShop = col.title.toLowerCase() === 'shop';
            const colSpan = isShop ? 'lg:col-span-4' : 'lg:col-span-2';
            return (
              <div key={col.title} className={`${colSpan} space-y-1`}>
                <ColTitle>{col.title}</ColTitle>
                {isShop ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5">
                    {col.links.map((l) => (
                      <Link key={l.to} to={l.to} className={FL}>{l.label}</Link>
                    ))}
                  </div>
                ) : (
                  <div>
                    {col.links.map((l) => (
                      <Link key={l.to} to={l.to} className={FL}>{l.label}</Link>
                    ))}
                  </div>
                )}
                {col.paymentsNote && (
                  <div className="pt-3 border-t border-white/10 mt-3">
                    <div className="flex items-center gap-2 text-xs text-[#C5A880]">
                      <ShieldTick strokeWidth={1.5} size={15} />
                      <SecurePaymentsNote />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Bottom Legal & Motto Strip ── */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Luxedge. All rights reserved.</p>
          <p className="flex items-center gap-1.5 text-white/75 font-medium">
            <span>Style that lasts, for every wardrobe.</span>
            <Heart size={12} fill="currentColor" className="text-[#C5A880]" />
          </p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Homepage product grids are curated (small, admin-flagged sets), so a fixed
 * 5-column grid leaves huge empty tracks when a section only has 1-3 items —
 * it reads as a broken/incomplete page rather than a real storefront. Cap the
 * grid to the actual item count (up to 5) so cards sit close together instead
 * of stretching across mostly-empty rows.
 */
export function productGridClass(count: number): string {
  if (count <= 1) return 'grid grid-cols-1 max-w-[220px] gap-2.5 sm:gap-3';
  if (count === 2) return 'grid grid-cols-2 max-w-[460px] gap-2.5 sm:gap-3';
  if (count === 3) return 'grid grid-cols-2 sm:grid-cols-3 max-w-[700px] gap-2.5 sm:gap-3';
  if (count === 4) return 'grid grid-cols-2 sm:grid-cols-4 max-w-[940px] gap-2.5 sm:gap-3';
  return 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-2.5';
}

function PCard({ product }: { product: Product }) {
  const { addToCart, reviews, notify } = useApp();
  const { pathname } = useLocation();
  const selectProduct = () => trackEvent('select_item', { item_list_id: pathname || 'storefront', items: [{ item_id: product.id, item_name: product.name, price: product.price }], ...utmParams() });
  const image = firstUsableImage(product, 400) || LUXEDGE_IMAGE_FALLBACK;
  const secondImageRaw = product.images.find((candidate) => candidate && candidate !== (product?.images.find((i) => Boolean(i))));
  const secondImage = secondImageRaw ? proxiedImage(secondImageRaw, 400) : undefined;
  const hasCompareAt = product.originalPrice > product.price;
  const discount = hasCompareAt ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
  // Ratings come ONLY from verified user reviews — never the catalog stub.
  const verified = reviews.filter(r => r.productId === product.id && r.status === 'approved');
  const verifiedAvg = verified.length ? verified.reduce((s, r) => s + r.rating, 0) / verified.length : 0;
  return (
    <article className="product-card group relative">        <Link to={productPath(product)} onClick={selectProduct} className="block focus-visible:outline-luxe-gold" aria-label={`View ${product.name}`}>
        <div className="product-card-media">
          <img src={image} alt={product.name} loading="lazy" decoding="async" onError={(e) => { onImageError(e); markBrokenImage(product.id); }} className="product-card-image" />
          {secondImage && (
            <img src={secondImage} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={onImageError}
              className="product-card-image product-card-image-secondary" />
          )}
          <div className="product-card-badge">
            {product.newArrival && <span className="badge-new">New</span>}
            {discount > 0 && <span className="badge-sale">-{discount}%</span>}
            {product.featured && !product.newArrival && <span className="badge-featured">Featured</span>}
          </div>
          <span className="product-card-view">View product <ArrowRight strokeWidth={1.5} size={13} aria-hidden="true" /></span>
        </div>
      </Link>
      <WishlistButton product={product} notify={notify} className="absolute top-2 right-2 z-10 bg-white/90 shadow-md p-2" />
      <div className="product-card-info">
        <Link to={productPath(product)} className="block min-w-0">
          <p className="product-card-category">{product.category}</p>
          <h3 className="product-card-title line-clamp-2">{product.name}</h3>
        </Link>
        {verified.length > 0 && (
          <span className="product-card-rating mt-1 inline-flex" aria-label={`Rated ${verifiedAvg.toFixed(1)} out of 5 by ${verified.length} verified review${verified.length !== 1 ? 's' : ''}`}>
            <span className="inline-flex" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <Star01 key={i} strokeWidth={1.5} size={10} fill={i < Math.round(verifiedAvg) ? 'currentColor' : 'none'} />)}</span>
            <span>{verifiedAvg.toFixed(1)}</span>
          </span>
        )}
        <div className="flex items-center justify-between gap-2 mt-2">
          <div className="flex items-baseline gap-1.5">
            <span className="product-card-price">${product.price.toFixed(2)}</span>
            {hasCompareAt && <span className="product-card-compare">${product.originalPrice.toFixed(2)}</span>}
          </div>
        </div>
        <button type="button" onClick={(e) => { e.preventDefault(); addToCart(product); }}
          className="btn-glow mt-2 w-full py-2 bg-luxe-gold hover:bg-luxe-gold-dark text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm hover:shadow-gold product-card-add-visible"
          aria-label={`Add ${product.name} to cart`}>
          <ShoppingBag01 strokeWidth={1.5} size={12} aria-hidden="true" /> Add to Cart
        </button>
      </div>
    </article>
  );
}

// Premium alias — one card component across the whole storefront
function PCardPremium({ product }: { product: Product }) {
  return <PCard product={product} />;
}

function WishlistPage() {
  const { products, notify } = useApp();
  const { ids: savedIds, clear } = useWishlist();
  const saved = products.filter((p) => p.isActive && savedIds.includes(p.id));

  if (saved.length === 0) return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center mb-4"><Heart strokeWidth={1.5} size={28} className="text-luxe-gold" /></div>
        <h1 className="font-serif text-2xl font-bold text-luxe-black mb-2">Your wishlist is empty</h1>
        <p className="text-luxe-gray text-sm mb-6">Tap the heart on any product to save it here for later.</p>
        <Link to="/shop" className="btn-glow inline-block px-6 py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-full text-sm transition-colors">Shop Now</Link>
      </div>
    </div>
  );

  return (
    <div className="py-12 bg-luxe-cream min-h-screen">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-end justify-between flex-wrap gap-3 mb-8">
          <div>
            <p className="eyebrow mb-2">Saved for Later</p>
            <h1 className="font-serif text-3xl font-bold text-luxe-black">Your Wishlist</h1>
            <p className="text-luxe-gray text-sm mt-1">{saved.length} saved item{saved.length === 1 ? '' : 's'}</p>
          </div>
          <button onClick={() => { clear(); notify('Wishlist cleared'); }}
            className="text-xs font-semibold text-luxe-gray hover:text-luxe-red transition-colors">Clear All</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-2.5">
          {saved.map((p) => <PCard key={p.id} product={p} />)}
        </div>
      </div>
    </div>
  );
}


// Per-route document title + meta description + canonical for SEO
function RouteTitle() {
  const { pathname } = useLocation();
  const { products, blogs } = useApp();
  useEffect(() => {
    const brand = "Luxedge";
    const segs = pathname.split("/").filter(Boolean);
    // Normalize seo_title values that already carry the brand suffix so the
    // brand is never duplicated ("… | Luxedge | Luxedge").
    const set = (t: string) => { document.title = t.replace(/\s*\|\s*Luxedge\s*$/i, '') + " | " + brand; };
    const full = (t: string) => { document.title = t; };
    const setMeta = (name: string, content: string) => {
      let el = document.head.querySelector(`meta[name="${name}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute('name', name); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    const setOg = (prop: string, content: string) => {
      let el = document.head.querySelector(`meta[property="${prop}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute('property', prop); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    const setCanonical = () => {
      // BrowserRouter clean URLs — strip trailing slash on non-root and omit on /.
      const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '';
      const href = cleanPath ? `https://luxedge.us${cleanPath}` : 'https://luxedge.us';
      let el = document.head.querySelector('link[rel="canonical"]');
      if (!el) { el = document.createElement('link'); el.setAttribute('rel', 'canonical'); document.head.appendChild(el); }
      el.setAttribute('href', href);
      setOg('og:url', href);
    };
    const desc = (d: string) => { setMeta('description', d); setOg('og:description', d); setOg('og:title', document.title); };
    setCanonical();
    // PWA: swap the manifest per surface — admin is its own installable app
    // scope (/admin → "Luxedge Admin"), everything else is the storefront
    // ("Luxedge"). Static default lives in index.html.
    const mf = document.querySelector('link[rel="manifest"]');
    if (mf) mf.setAttribute('href', pathname.startsWith('/admin') ? '/admin/manifest.webmanifest' : '/manifest.webmanifest');
    const privateRoutes = ['admin', 'checkout', 'login', 'signup', 'account', 'cart', 'orders', 'wishlist', 'profile'];
    if (segs[0] === 'free-pet-gift') {
      // Time-boxed campaign with real (finite) inventory: keep it out of the
      // permanent index (it will flip to a "fully claimed" state) — still
      // follow links so ad/social traffic and any backlinks pass value on.
      setMeta('robots', 'noindex, follow');
    } else if (
      privateRoutes.includes(segs[0]) ||
      segs[0] === 'media' ||
      pathname === '/blog/write' ||
      (segs[0] === 'blog' && (!isBlogPublic() || (!!segs[1] && isHeldBlog(segs[1]))))
    ) {
      setMeta('robots', 'noindex, nofollow');
    } else if (['', 'shop', 'category', 'product', 'blog', 'about', 'contact', 'privacy', 'terms', 'returns', 'shipping-policy', 'copyright', 'editorial-policy', 'disclaimer', 'careers', 'faq', 'sitemap'].includes(segs[0] || '')) {
      setMeta('robots', 'index, follow');
    }
    if (segs.length === 0) { full("Luxedge — Premium USA Fashion Store"); desc("Shop women's and men's clothing, dresses, jeans, jackets, sneakers, handbags, jewelry, watches, and sunglasses. USA shipping and clear return information at Luxedge."); }
    else if (segs[0] === "shop") { set("Shop All Products"); desc("Browse the Luxedge fashion collection — dresses, jeans, jackets, lingerie, sneakers, handbags, jewelry, watches and beauty, shipped within the USA."); }
    else if (segs[0] === "free-pet-gift") { set("Shop"); desc("Shop curated fashion and accessories at Luxedge."); }
    else if (segs[0] === "category") {
      const catSlug = decodeURIComponent(segs[1] || "");
      const c = fromSlug(catSlug);
      if (catSlug === ADULT_TOYS_SLUG) {
        full("Adults Only 18+ — Wellness & Intimacy | Luxedge");
        desc("Adults Only 18+ — you must be 18 or older to view or purchase. Shop discreet adult wellness products at Luxedge.");
      } else {
        set("Shop " + c);
        desc(categoryContentFor(c)?.desc || `Browse our ${c} collection at Luxedge.`);
      }
    }
    else if (segs[0] === "product") {
      // Real catalog product (never the demo ALL_PRODUCTS fixture).
      // Canonical storefront URLs are /product/<slug>, so match slug OR id
      // exactly like ProductDetailPage does.
      const seg = decodeURIComponent(segs[1] || "");
      const p = products.find((x) => x.id === seg || x.slug === seg);
      const isAdultToy = !!p && slugOf(p.category) === ADULT_TOYS_SLUG;
      set(p ? (isAdultToy ? `18+ | ${p.seoTitle || p.name}` : (p.seoTitle || p.name)) : "Product");
      if (p) desc(isAdultToy ? `18+ Adults Only — you must be 18 or older to view or purchase. ${p.seoDescription || p.shortDesc || p.description.slice(0, 110)}` : (p.seoDescription || p.shortDesc || p.description.slice(0, 155)));
    }
    else if (segs[0] === "wishlist") { set("My Wishlist"); desc("Products you have saved at Luxedge for later — your saved list stays on your device."); }
    else if (segs[0] === "cart") { set("Shopping Cart"); desc("Review your Luxedge cart — shipping options and any applicable promotions are shown before payment."); }
    else if (segs[0] === "checkout") { set("Checkout"); desc("Complete your Luxedge order."); }
    else if (segs[0] === "orders") { set("My Orders"); desc("Track your Luxedge orders."); }
    else if (segs[0] === "about") { full("About Luxedge — Curated Luxury Fashion & Styling Guides"); desc("Learn how Luxedge curates women’s and men’s clothing, dresses, outerwear, footwear, and accessories across the USA with transparent sourcing and support."); }
    else if (segs[0] === "contact") { full("Contact Luxedge — Customer Support & Order Help"); desc("Questions about an order, product sizing, or US delivery? Contact the Luxedge customer support team by email or phone during business hours."); }
    else if (segs[0] === "privacy") { full("Privacy Policy — Data & Cookie Practices | Luxedge"); desc("How Luxedge collects, uses, and protects your personal information, order records, cookies, and advertising preferences when shopping online."); }
    else if (segs[0] === "terms") { set("Terms of Service"); desc("The rules for using Luxedge: orders and payment, shipping estimates, product information, returns, and liability, written in plain language."); }
    else if (segs[0] === "returns") { set("Returns & Replacement Policy"); desc("How Luxedge returns work: request within 30 days for damaged, defective, or incorrect items, with replacement or refund where the law requires it."); }
    else if (segs[0] === "editorial-policy") { full("Editorial Policy — Sourcing & Content Standards | Luxedge"); desc("How Luxedge prepares, verifies, updates, sources, and corrects its fashion buying guides, fabric care articles, and sizing resources."); }
    else if (segs[0] === "disclaimer") { full("Disclaimer — Product Information & Care Notes | Luxedge"); desc("Important limits regarding Luxedge fashion product descriptions, sizing guidance, and general fabric and leather care recommendations across our catalog."); }
    else if (segs[0] === "shipping-policy" || segs[0] === "shipping") { set("Shipping Policy"); desc("How Luxedge ships orders: where we deliver, how shipping is priced, what affects your delivery estimate, delays, and lost-package help."); }
    else if (segs[0] === "copyright") { full("Copyright & DMCA — Reporting Infringement | Luxedge"); desc("How Luxedge handles copyright: what we own, how to reuse our content, and how a rights holder can report allegedly infringing material with a DMCA-style notice."); }
    else if (segs[0] === "faq") { set("Frequently Asked Questions"); desc("Answers to common questions about shopping at Luxedge."); }
    else if (segs[0] === "sitemap") { full("Sitemap — Every Page on Luxedge"); desc("Browse every page on Luxedge in one place: the full product catalog, shop categories, care guides, and our shipping, returns, privacy and terms pages."); }
    else if (segs[0] === "careers") { set("Careers"); desc("Join the Luxedge team."); }
    else if (segs[0] === "blog") {
      // Only published posts are ever served to visitors (defense in depth:
      // the CMS read already filters, but a draft must never render here).
      const post = segs[1] && segs[1] !== "write" ? blogs.find(b => b.slug === segs[1] && b.status === 'published') : undefined;
      set(post ? (post.seoTitle || post.title) : (segs[1] ? (segs[1] === "write" ? "Write a Post" : "Blog") : "Blog & Insights"));
      desc(post ? (post.metaDescription || post.excerpt || post.content.slice(0, 155)) : "Style guides and fashion insights from the Luxedge team.");
    }
    else if (segs[0] === "media") {
      if (segs[1]) { set("Video"); desc("Watch and read the latest Luxedge media — guides, stories and product education from the official channel."); }
      else { set("Media Hub"); desc("Watch Luxedge videos — style guides, product education, and behind-the-brand stories."); }
    }
    else if (segs[0] === "login") { set("Sign In"); desc("Sign in to your Luxedge account."); }
    else if (segs[0] === "signup") { set("Create Account"); desc("Create your Luxedge account."); }
    else if (segs[0] === "admin") { set("Admin Dashboard"); }
    else set("Luxedge");
  }, [pathname, products, blogs]); // products re-run so PDP titles resolve once the catalog loads
  return null;
}

// Scroll to top on every route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    // Also try parent frame scroll for iframe embeds
    try { if (window.parent !== window) { window.parent.postMessage({ type: 'scrollTop' }, '*'); } } catch(_) {}
  }, [pathname]);
  return null;
}

function SLayout({ children }: { children: ReactNode }) {
  const christmasActive = useChristmasTheme();
  return (
    <div
      data-seasonal-theme={christmasActive ? 'christmas' : undefined}
      className={`min-h-screen flex flex-col ${christmasActive ? 'theme-christmas bg-[#FAF6EE]' : 'bg-white'}`}
    >
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:bg-luxe-black focus:text-white focus:rounded-lg focus:text-sm">Skip to content</a>
      <ScrollToTop />
      <Header />
      <main id="main-content" className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <CookieConsent />
      <WelcomePopup />
      <CampaignPopup />
      {/* WhatsAppButton was removed: it exposed the owner's personal WhatsApp
          number publicly, and public contact is now email-only. Do not render
          a chat button that publishes a direct line. */}
      <AIAssistant />
    </div>
  );
}

// ============================================================================
// CHECKOUT LAYOUT — deliberately calmer than the storefront.
//
// Only the logo, a secure-checkout indicator and the cart count stay; the
// announcement bar, full navigation, footer, popups, cookie banner, AI chat
// button and AI assistant are all excluded so nothing distracts from (or
// overlaps) the payment form.
// ============================================================================
function CheckoutLayout({ children }: { children: ReactNode }) {
  const { cart } = useApp();
  const cc = cart.reduce((s, i) => s + i.quantity, 0);
  return (
    <div className="min-h-screen flex flex-col bg-luxe-cream">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:bg-luxe-black focus:text-white focus:rounded-lg focus:text-sm">Skip to content</a>
      <ScrollToTop />
      <header className="sticky top-0 z-50 bg-[#FAF7F2]/95 backdrop-blur border-b border-[#ECE6DC]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <img src="/luxedge-mark.png" alt="" aria-hidden="true" className="h-10 w-auto transition-transform duration-300 group-hover:scale-105" />
            <span className="flex flex-col leading-none">
              <span className="font-brand text-base font-bold tracking-[0.15em] text-luxe-black">LUXEDGE</span>
              <span className="hidden sm:block text-[7px] font-bold tracking-[0.22em] text-[#1E4636] mt-0.5">FASHION • STYLE FOR EVERY DAY • LUXEDGE</span>
            </span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <span className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-luxe-charcoal">
              <Lock01 strokeWidth={1.5} size={14} className="text-luxe-gold" />
              Secure Checkout
            </span>
            <Link to="/cart" className="relative p-2 hover:bg-luxe-cream rounded-lg text-luxe-charcoal transition-colors" aria-label={`Cart, ${cc} item${cc === 1 ? '' : 's'}`}>
              <ShoppingBag01 strokeWidth={1.5} size={18} />
              {cc > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-1 rounded-full bg-luxe-gold text-white flex items-center justify-center text-[8px] font-bold">{cc}</span>}
            </Link>
          </div>
        </div>
      </header>
      <main id="main-content" className="flex-1">{children}</main>
    </div>
  );
}

// Compact skeleton for the lazy-loaded checkout route — mirrors the real
// two-column layout (form left, sticky summary right) so there is no layout
// jump and no long blank "Loading…" flash.
function CheckoutLoadingSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8" aria-busy="true" aria-label="Loading secure checkout">
      <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-2" />
      <div className="h-7 w-56 bg-gray-200 rounded animate-pulse mb-8" />
      <div className="grid lg:grid-cols-5 gap-6 sm:gap-8 items-start">
        <div className="lg:col-span-3 space-y-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-luxe-silver/70 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-7 h-7 rounded-full bg-gray-200 animate-pulse" />
                <div className="h-4 w-32 bg-gray-200 rounded animate-pulse" />
              </div>
              <div className="space-y-2.5">
                <div className="h-3.5 w-full bg-gray-100 rounded animate-pulse" />
                <div className="h-3.5 w-5/6 bg-gray-100 rounded animate-pulse" />
                <div className="h-3.5 w-2/3 bg-gray-100 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
        <div className="hidden lg:block lg:col-span-2">
          <div className="bg-white rounded-2xl border border-luxe-silver/70 p-5 shadow-sm lg:sticky lg:top-20">
            <div className="h-5 w-36 bg-gray-200 rounded animate-pulse mb-5" />
            <div className="space-y-3">
              <div className="h-14 w-full bg-gray-100 rounded-lg animate-pulse" />
              <div className="h-14 w-full bg-gray-100 rounded-lg animate-pulse" />
            </div>
            <div className="h-11 w-full bg-gray-200 rounded-xl animate-pulse mt-6" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PRODUCT DETAIL PAGE
// ============================================================================

function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { products, addToCart, user, reviews: allReviews, setReviews, notify } = useApp();
  const nav = useNavigate();
  // The storefront catalog only lists commerce-ready products, but the SSR/SEO
  // layer (and deep links / the admin editor "Preview" button) serve ANY
  // active product. Resolve those directly so the SPA matches the server
  // instead of showing "Product Not Found" for a live product.
  const catalogProduct = products.find(p => p.id === id || p.slug === id);
  const [directProduct, setDirectProduct] = useState<Product | null>(null);
  const [resolving, setResolving] = useState(false);
  
  // If the product was loaded from the lightweight listing projection, we must fetch the full detail row.
  const needsFullFetch = !catalogProduct || catalogProduct.isPartial;

  useEffect(() => {
    let cancelled = false;
    if (!needsFullFetch) { setDirectProduct(null); setResolving(false); return; }
    setDirectProduct(null); setResolving(true);
    void loadProductByIdOrSlug(id || '').then((p) => {
      if (cancelled) return;
      setDirectProduct(p ? mapCatalogProduct(p) : null);
      setResolving(false);
    });
    return () => { cancelled = true; };
  }, [id, needsFullFetch]);
  
  // Use directProduct if we fetched it, otherwise fallback to the listing product while resolving, or just the listing product if full.
  const product = directProduct || catalogProduct;

  // ALL hooks MUST be before any return
  const [qty, setQty] = useState(1);
  const [selImg, setSelImg] = useState(0);
  const [selVariant, setSelVariant] = useState<ProductVariant | null>(null);
  const [tab, setTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
  const [revForm, setRevForm] = useState({ rating: 5, comment: '' });
  const [showRevForm, setShowRevForm] = useState(false);
  const [selColor, setSelColor] = useState('');
  const [selSize, setSelSize] = useState('');
  const [ctaVisible, setCtaVisible] = useState(true);
  const ctaRef = useRef<HTMLDivElement>(null);
  // Buyer content shared with the server pre-render (worker/seo-meta.ts) so the
  // crawl HTML and the hydrated page carry the same summary, pre-purchase checks
  // and care/safety notes. Undefined for a product with no entry.
  const pdpContent = productContentFor(product?.slug);
  // Owner-editable catalog detail (features / long description / specifications /
  // weight) — the same formatter the worker pre-renders, so crawler and visitor
  // see identical rows and an empty field adds nothing.
  const pdpFacts = productFacts({
    features: product?.features,
    specifications: product?.specifications,
    longDescription: product?.longDescription,
    weightOz: product?.weightOz,
    description: product?.description,
  });

  // Hide the sticky mobile Add to Cart bar while the inline CTA is on screen.
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCtaVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [product?.id]);

  // Per-product SEO: canonical, meta description and Product + Breadcrumb
  // structured data. Only verified review data is ever emitted.
  useEffect(() => {
    if (!product) return;
    const verified = allReviews.filter(r => r.productId === product.id && r.status === 'approved');
    const setMeta = (name: string, content: string) => {
      let el = document.head.querySelector(`meta[name="${name}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute('name', name); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    const pUrl = `https://luxedge.us/product/${product.slug || product.id}`;
    const setCanonical = () => {
      let el = document.head.querySelector('link[rel="canonical"]');
      if (!el) { el = document.createElement('link'); el.setAttribute('rel', 'canonical'); document.head.appendChild(el); }
      el.setAttribute('href', pUrl);
    };
    const rawTitle = (product.seoTitle || product.name).replace(/\s*\|\s*Luxedge\s*$/, '');
    document.title = slugOf(product.category) === ADULT_TOYS_SLUG ? `18+ | ${rawTitle} | Luxedge` : `${rawTitle} | Luxedge`;
    setMeta('description', product.seoDescription || product.shortDesc || product.description.slice(0, 155));
    if (product.seoKeywords?.length) setMeta('keywords', product.seoKeywords.slice(0, 10).join(', '));
    setCanonical();
    const ogImg = document.head.querySelector('meta[property="og:image"]');
    const twImg = document.head.querySelector('meta[name="twitter:image"]');
    const prevOgImg = ogImg?.getAttribute('content') || 'https://luxedge.us/luxedge-mark.png';
    const prevTwImg = twImg?.getAttribute('content') || 'https://luxedge.us/luxedge-mark.png';
    if (product.images[0]) {
      if (ogImg) ogImg.setAttribute('content', product.images[0]);
      if (twImg) twImg.setAttribute('content', product.images[0]);
    }
    const breadcrumbItems: Record<string, unknown>[] = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://luxedge.us' },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: 'https://luxedge.us/shop' },
    ];
    if (product.category) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 3,
        name: product.category,
        item: `https://luxedge.us/category/${slugOf(product.category)}`,
      });
    }
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: breadcrumbItems.length + 1,
      name: product.name,
      item: pUrl,
    });
    const jsonLd: Record<string, unknown>[] = [{
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    }];
    const offers: Record<string, unknown> = {
      '@type': 'Offer',
      price: Number(product.price ?? 0).toFixed(2),
      priceCurrency: 'USD',
      url: pUrl,
      itemCondition: 'https://schema.org/NewCondition',
      // Honest availability: only claim InStock for real supplier-verified stock.
      availability: product.stockStatus === 'in_stock' || product.usInventory
        ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    };
    const parsedShippingCost = Number(product.shippingCost);
    Object.assign(offers, merchantOfferExtras({
      freeShipping: product.freeShipping,
      shippingCost: Number.isFinite(parsedShippingCost) ? parsedShippingCost : null,
      deliveryMinDays: product.deliveryMinDays,
      deliveryMaxDays: product.deliveryMaxDays,
      currency: 'USD',
    }));
    const prodSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      url: pUrl,
      image: product.images.slice(0, 8),
      description: product.seoDescription || product.shortDesc || product.description,
      offers,
    };
    const productSku = (product.sku || product.variants[0]?.sku || '').trim();
    if (productSku) prodSchema.sku = productSku;
    const brandName = (product.brand || '').trim();
    if (brandName && brandName.toLowerCase() !== 'luxedge') {
      prodSchema.brand = { '@type': 'Brand', name: brandName };
    }
    if (product.category) prodSchema.category = product.category;
    // Only verified, user-submitted reviews go into schema — never the catalog stub.
    if (verified.length > 0) {
      const avg = verified.reduce((s, r) => s + r.rating, 0) / verified.length;
      prodSchema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: avg.toFixed(1),
        reviewCount: verified.length,
      };
    }
    jsonLd.push(prodSchema);
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'product-jsonld';
    script.text = JSON.stringify(jsonLd);
    document.querySelectorAll('#luxedge-ssr-jsonld, #product-jsonld').forEach((el) => el.remove());
    document.head.appendChild(script);
    return () => {
      document.getElementById('product-jsonld')?.remove();
      if (ogImg) ogImg.setAttribute('content', prevOgImg);
      if (twImg) twImg.setAttribute('content', prevTwImg);
    };
  }, [product?.id, product?.isPartial, product?.description, product?.images.length, product?.variants.length, product?.sku]);

  // Removed/archived (or unknown-slug) product pages must never be indexed:
  // noindex overrides the global 'index, follow' so Google drops stale URLs.
  useEffect(() => {
    if (resolving || product) return;
    const setMeta = (name: string, content: string) => {
      let el = document.head.querySelector(`meta[name="${name}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute('name', name); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    setMeta('robots', 'noindex, nofollow');
    return () => {
      const el = document.head.querySelector('meta[name="robots"]');
      if (el && el.getAttribute('content') === 'noindex, nofollow') el.remove();
    };
  }, [resolving, product]);

  // Scroll to top on product change
  useEffect(() => { window.scrollTo(0, 0); setSelImg(0); setSelVariant(null); setQty(1); setTab('desc'); if (product) { trackEvent('view_item', { currency: 'USD', value: product.price, items: [{ item_id: product.id, item_name: product.name, price: product.price }], ...utmParams() }); } }, [id, product?.id]);

  // Set initial color/size when product loads
  useEffect(() => {
    if (product && product.variants.length > 0) {
      const colors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
      const sizes = [...new Set(product.variants.map(v => v.size).filter(Boolean))];
      setSelColor(colors[0] || '');
      setSelSize(sizes[0] || '');
    }
  }, [product?.id]);

  // Update selected variant when color/size changes
  useEffect(() => {
    if (product && product.variants.length > 0) {
      const match = product.variants.find(v =>
        (!selColor || v.color === selColor) && (!selSize || v.size === selSize)
      );
      setSelVariant(match || null);
      if (match?.image) {
        const imgIdx = product.images.indexOf(match.image);
        if (imgIdx >= 0) setSelImg(imgIdx);
      }
    }
  }, [selColor, selSize, product?.id]);

  // Now safe to do early return AFTER all hooks
  if (!product) {
    // Still resolving a direct (non-catalog) lookup — never flash "Not Found"
    // for a product the SSR layer serves fine.
    if (resolving) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-luxe-silver border-t-luxe-gold" />
            <p className="text-sm text-gray-500">Loading product…</p>
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center mb-4">
            <SearchMd strokeWidth={1.5} size={24} className="text-luxe-gold" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
          <p className="text-gray-500 mb-6">This product may have been removed.</p>
          <Link to="/shop" className="px-6 py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-full transition-colors">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const isAdultItem = isAdultProduct(product);
  const reviews = allReviews.filter(r => r.productId === product.id && r.status === 'approved');
  // AliExpress-style review rating breakdown — computed ONLY from verified
  // user reviews, never invented. Distribution bars sum to the real count.
  const reviewDist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));
  const activePrice = selVariant ? selVariant.salePrice : product.price;
  const activeOriginal = selVariant ? selVariant.price : product.originalPrice;
  const activeStock = selVariant ? selVariant.stock : product.stock;
  const discount = activeOriginal > 0 ? Math.round((1 - activePrice / activeOriginal) * 100) : 0;
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const uniqueColors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
  const uniqueSizes = [...new Set(product.variants.map(v => v.size).filter(Boolean))];

  const handleAddToCart = () => {
    if (activeStock === 0) return;
    for (let i = 0; i < qty; i++) addToCart(product);
    notify(`${qty} × ${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    if (activeStock === 0) return;
    for (let i = 0; i < qty; i++) addToCart(product);
    nav('/checkout');
  };

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { nav('/login'); return; }
    setReviews(prev => [{ id: `r${Date.now()}`, productId: product.id, productName: product.name, userName: user.name, rating: revForm.rating, comment: revForm.comment, status: 'pending', date: new Date().toISOString() }, ...prev]);
    notify('Review submitted! It will appear after approval.');
    setRevForm({ rating: 5, comment: '' });
    setShowRevForm(false);
  };

  const related = products
    .filter(p => p.isActive && p.id !== product.id && p.category === product.category && (isAdultProduct(product) || !isAdultProduct(p)))
    .slice(0, 4);
  const relatedFallback = related.length === 0
    ? products.filter(p => p.isActive && p.id !== product.id && (isAdultProduct(product) ? p.category === product.category : !isAdultProduct(p))).slice(0, 4)
    : [];

  return (
    <div className="pdp-shell w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
      {/* Breadcrumb */}
      <nav aria-label="Product breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500 mb-5">
        <Link to="/" className="hover:text-luxe-gold transition-colors">Home</Link>
        <ChevronRight strokeWidth={1.5} size={11} />
        <Link to="/shop" className="hover:text-luxe-gold transition-colors">Shop</Link>
        <ChevronRight strokeWidth={1.5} size={11} />
        <Link to={`/category/${slugOf(product.category)}`} className="hover:text-luxe-gold transition-colors">{product.category}</Link>
        <ChevronRight strokeWidth={1.5} size={11} />
        <span aria-current="page" className="text-gray-700 truncate min-w-0 max-w-[220px] font-medium">{product.name}</span>
      </nav>

      {isAdultItem && (
        <div role="note" aria-label="18+ age warning" data-age-gate="18+" className="mb-5 rounded-2xl border-2 border-red-800/70 bg-red-50 px-4 py-3 text-sm font-bold text-red-950 shadow-sm">
          18+ Adults Only — you must be 18 or older to view or purchase this product.
        </div>
      )}

      <div className="pdp-grid grid min-w-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6 lg:gap-10 xl:gap-14">
        {/* Shared gallery: original catalog photos, desktop rail and mobile thumbnails. */}
        <div className="pdp-gallery min-w-0 lg:sticky lg:top-40 self-start">
          <ProductGallery key={product.id} name={product.name} images={product.images} imageAlts={product.imageAlts} selected={selImg} onSelect={setSelImg} />
        </div>

        {/* RIGHT: Product Info — AliExpress-style premium */}
        <div className="pdp-info min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {product.brand && <span className="text-[11px] font-bold text-luxe-gold uppercase tracking-wider">{product.brand}</span>}
            {product.condition !== 'New' && <span className="text-[11px] text-gray-400">| {product.condition}</span>}
            <span className="text-[11px] text-gray-500 px-2 py-0.5 bg-gray-100 rounded-full font-medium">{product.category}</span>
          </div>

          {isAdultItem && (
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-red-800/60 bg-red-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-red-900">
              18+ Adults Only
            </div>
          )}
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-luxe-black tracking-tight mb-3">{product.name}</h1>

          {/* Rating — shown ONLY when verified user reviews exist */}
          {reviews.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <div className="flex gap-0.5" aria-hidden="true">{[...Array(5)].map((_, i) => <Star01 strokeWidth={1.5} key={i} size={14} fill={i < Math.round(avgRating) ? 'currentColor' : 'none'} className={i < Math.round(avgRating) ? 'text-star' : 'text-gray-200'} />)}</div>
              <button type="button" className="text-xs font-semibold text-luxe-gold hover:underline cursor-pointer" onClick={() => setTab('reviews')}>{avgRating.toFixed(1)} ({reviews.length} verified review{reviews.length !== 1 ? 's' : ''})</button>
            </div>
          ) : (
            <p className="text-xs text-luxe-gray mb-4">No verified reviews yet.</p>
          )}

          {/* Price */}
          <div className="pdp-price-block rounded-2xl border border-luxe-silver p-5 mb-4">
            <p className="text-[10px] uppercase tracking-widest text-luxe-gray font-semibold mb-1">Your price · USD</p>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-serif text-3xl font-bold text-luxe-black">${activePrice.toFixed(2)}</span>
              {discount > 0 && <span className="text-sm text-luxe-gray line-through">${activeOriginal.toFixed(2)}</span>}
              {discount > 0 && <span className="px-2 py-0.5 bg-sale text-white text-[11px] font-bold rounded-full">Save ${(activeOriginal - activePrice).toFixed(2)}</span>}
            </div>
            {discount > 0 && <p className="text-[11px] text-luxe-gold-dark mt-2 font-semibold">{discount}% below the listed original price</p>}
          </div>

          {/* Stock + Shipping — honest: only real supplier-verified stock is
              presented as In Stock / Low Stock; otherwise availability is
              confirmed at checkout. No invented scarcity. */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 text-xs">
            {product.usInventory && activeStock > 10 && <span className="text-green-600 font-medium"><CheckCircle strokeWidth={1.5} size={13} className="inline mr-1" />In Stock</span>}
            {product.usInventory && activeStock > 0 && activeStock <= 10 && <span className="text-luxe-gold font-medium"><AlertTriangle strokeWidth={1.5} size={13} className="inline mr-1" />Only {activeStock} left in stock</span>}
            {product.usInventory && activeStock === 0 && <span className="text-red-500 font-medium"><X strokeWidth={1.5} size={13} className="inline mr-1" />Out of Stock</span>}
            {!product.usInventory && activeStock > 0 && <span className="text-gray-500"><CheckCircle strokeWidth={1.5} size={13} className="inline mr-1" />Availability confirmed at checkout</span>}
            {product.stockStatus && !product.usInventory && (
              <span className={product.stockStatus === 'in_stock' ? 'text-green-600 font-medium' : product.stockStatus === 'out_of_stock' ? 'text-red-500 font-medium' : 'text-luxe-gold font-medium'}>
                <CheckCircle strokeWidth={1.5} size={13} className="inline mr-1" />
                {{ in_stock: 'In Stock', low_stock: 'Low Stock', out_of_stock: 'Out of Stock', on_backorder: 'On Backorder' }[product.stockStatus] || 'In Stock'}
              </span>
            )}
            {product.freeShipping
              ? <span className="text-green-700 font-medium"><Truck01 strokeWidth={1.5} size={13} className="inline mr-1" />{FREE_SHIPPING_CLAIM}</span>
              : product.shippingCost && parseFloat(product.shippingCost) > 0
                ? <span className="text-gray-500"><Truck01 strokeWidth={1.5} size={13} className="inline mr-1" />Shipping ${parseFloat(product.shippingCost).toFixed(2)}</span>
                : null}
            <span className="text-gray-500"><RefreshCcw01 strokeWidth={1.5} size={13} className="inline mr-1" />Return requests within 30 days</span>
          </div>

          {/* Short Desc */}
          {product.shortDesc && <p className="text-sm text-gray-600 mb-4 leading-relaxed">{product.shortDesc}</p>}

          {/* Color */}
          {uniqueColors.length > 0 && (
            <div className="mb-4">
              <span className="block text-xs font-semibold text-gray-700 mb-2">Color: <span className="text-gray-600 font-normal">{selColor}</span></span>
              <div className="flex flex-wrap gap-2">
                {uniqueColors.map(c => (
                  <button key={c} type="button" onClick={() => setSelColor(c)} title={c} aria-label={`Select color ${c}`} aria-pressed={selColor === c}
                    className={`w-9 h-9 rounded-full border-2 transition-all ${selColor === c ? 'border-luxe-gold ring-2 ring-luxe-light' : 'border-gray-200 hover:border-gray-400'}`}
                    style={{ backgroundColor: ({ Black: '#000', White: '#fff', Blue: '#3b82f6', Red: '#ef4444', Silver: '#9ca3af', Brown: '#92400e', Green: '#16a34a', Gold: '#d97706', Pink: '#ec4899' })[c] || '#ccc' }} />
                ))}
              </div>
            </div>
          )}
          {/* Size */}
          {uniqueSizes.length > 0 && uniqueSizes[0] !== 'One Size' && (
            <div className="mb-5">
              <span className="block text-xs font-semibold text-gray-700 mb-2">Size: <span className="text-gray-600 font-normal">{selSize}</span></span>
              <div className="flex gap-2 flex-wrap">
                {uniqueSizes.map(s => (
                  <button key={s} type="button" onClick={() => setSelSize(s)} aria-pressed={selSize === s}
                    className={`px-4 py-2 text-xs font-semibold border-2 rounded-lg transition-all ${selSize === s ? 'border-luxe-gold bg-luxe-light text-luxe-black' : 'border-gray-200 text-gray-600 hover:border-gray-400'}`}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {/* Buttons */}
          <div ref={ctaRef} className="pdp-purchase-actions mb-4">
            <WishlistButton product={product} size={20} notify={notify} className="px-4 bg-white border-2 border-gray-200 rounded-xl hover:border-rose-400" />
            <div className="flex items-center border-2 border-gray-200 rounded-xl">
              <button aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2.5 hover:bg-gray-50 text-gray-500"><Minus strokeWidth={1.5} size={14} /></button>
              <span className="px-3 py-2.5 text-sm font-semibold border-x-2 border-gray-100 min-w-[2.25rem] text-center">{qty}</span>
              <button aria-label="Increase quantity" onClick={() => setQty(Math.min(activeStock || 1, qty + 1))} className="px-3 py-2.5 hover:bg-gray-50 text-gray-500"><Plus strokeWidth={1.5} size={14} /></button>
            </div>
            <button onClick={handleAddToCart} disabled={activeStock === 0}
              className="btn-glow flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all disabled:bg-luxe-silver disabled:cursor-not-allowed disabled:text-luxe-gray shadow-gold hover:shadow-luxe-gold/30 hover:scale-[1.02] bg-luxe-gold hover:bg-luxe-gold-dark">
              <ShoppingBag01 strokeWidth={1.5} size={15} /> {activeStock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button onClick={handleBuyNow} disabled={activeStock === 0}
              className="btn-glow flex-1 py-3 bg-luxe-black hover:bg-luxe-charcoal disabled:bg-luxe-silver disabled:cursor-not-allowed disabled:text-luxe-gray text-white text-sm font-bold rounded-xl transition-colors">
              Buy Now
            </button>
          </div>

          {/* Trust / commitments */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { icon: Truck01, t: 'Shipping shown at checkout' },
              { icon: RefreshCcw01, t: 'Return requests within 30 days' },
              { icon: ShieldTick, t: 'Thoughtfully curated' },
              { icon: Lock01, t: 'Encrypted connection' },
            ].map((b, i) => (
              <div key={i} className="flex items-center gap-2 p-2.5 bg-luxe-cream rounded-xl border border-luxe-silver/70">
                <b.icon strokeWidth={1.5} size={14} className="text-luxe-gold shrink-0" />
                <span className="text-[10px] sm:text-[11px] text-luxe-gray font-medium leading-tight">{b.t}</span>
              </div>
            ))}
          </div>

          {/* Sold-by / store card — AliExpress-style, real Luxedge info only */}
          <div className="mt-4 rounded-2xl border border-luxe-silver/70 bg-white shadow-sm p-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 shrink-0 rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center">
                <Building01 strokeWidth={1.5} size={20} className="text-luxe-gold-dark" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Sold by</p>
                {/* The seller is always the store — a product's brand is not its
                    seller, so this must not fall back to (or show) the brand. */}
                <p className="text-sm font-bold text-luxe-black">Luxedge</p>
                <p className="text-[11px] text-luxe-gray truncate">Curated fashion · Embani LLC</p>
              </div>
              <Link to="/contact" className="ml-auto shrink-0 px-3 py-2 text-[11px] font-bold text-luxe-gold border border-luxe-gold/40 rounded-lg hover:bg-luxe-gold-soft transition-colors">
                Message
              </Link>
            </div>
            {/* Review score from verified user reviews (never invented) */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-luxe-gray">
              {reviews.length > 0 ? (
                <span className="flex items-center gap-1">
                  <span className="font-bold text-gray-900">{avgRating.toFixed(1)}</span>
                  <span className="text-star">★</span> Positive feedback from {reviews.length} verified review{reviews.length !== 1 ? 's' : ''}
                </span>
              ) : (
                <span>No verified reviews yet — feedback builds as customers shop</span>
              )}
              <span className="flex items-center gap-1"><RefreshCcw01 strokeWidth={1.5} size={12} className="text-luxe-gold" /> Returns within 30 days</span>
            </div>
          </div>

          <p className="flex items-center gap-2 text-xs text-luxe-gray"><Truck01 strokeWidth={1.5} size={14} className="text-luxe-gold shrink-0" /> Delivery timing confirmed during order processing.</p>

        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Product information" className="flex gap-6 mt-8 mb-5 border-b border-gray-100 overflow-x-auto">
        {([['desc', 'Description'], ['specs', 'Specifications'], ['reviews', `Reviews (${reviews.length})`]] as const).map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
            className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${tab === key ? 'border-luxe-gold text-luxe-black' : 'border-transparent text-luxe-gray hover:text-luxe-black'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Description */}
      {tab === 'desc' && (
        <div className="max-w-3xl">
          <p className="text-[15px] text-luxe-gray leading-relaxed whitespace-pre-line">{product.description || product.shortDesc || 'Please contact us for additional product information before ordering.'}</p>

          <ProductFactSections facts={pdpFacts} />

          {pdpContent && (
            <div className="mt-8 space-y-6 border-t border-gray-100 pt-6">
              <section>
                <h2 className="text-base font-bold text-luxe-black">About this product</h2>
                <p className="mt-2 text-[15px] text-luxe-gray leading-relaxed">{pdpContent.summary}</p>
              </section>
              {pdpContent.confirm.length > 0 && (
                <section>
                  <h2 className="text-base font-bold text-luxe-black">What to check before ordering</h2>
                  <ul className="mt-2 space-y-1.5 list-disc pl-5 text-[15px] text-luxe-gray leading-relaxed">
                    {pdpContent.confirm.map(c => <li key={c}>{c}</li>)}
                  </ul>
                </section>
              )}
              {pdpContent.care.length > 0 && (
                <section>
                  <h2 className="text-base font-bold text-luxe-black">Care and safety</h2>
                  <ul className="mt-2 space-y-1.5 list-disc pl-5 text-[15px] text-luxe-gray leading-relaxed">
                    {pdpContent.care.map(c => <li key={c}>{c}</li>)}
                  </ul>
                </section>
              )}
              {pdpContent.guide && (
                <p className="text-[15px] leading-relaxed">
                  <Link to={pdpContent.guide.href} className="text-luxe-gold font-semibold hover:underline">{pdpContent.guide.label}</Link>
                </p>
              )}
            </div>
          )}

          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
              {product.tags.map(t => (
                <Link key={t} to={`/shop?q=${encodeURIComponent(t)}`} className="text-xs text-luxe-gold hover:underline">
                  #{t}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Specs */}
      {tab === 'specs' && (
        <table className="w-full text-xs max-w-3xl">
          {/* Names the table for screen readers. Only when owner facts exist, so
              a product with empty fields keeps exactly the markup it had. */}
          {pdpFacts.specifications.length > 0 && <caption className="sr-only">Specifications</caption>}
          <tbody>
            {/* Owner facts first (weight + specifications), then the commerce
                rows the catalog genuinely holds. Condition is deliberately not
                listed: it was hardcoded "New" in this component with nothing in
                the catalog behind it. */}
            <ProductSpecRows facts={pdpFacts} />
            {[
              ['Brand', product.brand], ['Category', product.category],
              ['Shipping', product.freeShipping ? 'Free' : product.shippingCost ? `$${product.shippingCost}` : 'Shown at checkout'],
            ].filter(([, v]) => v).map(([k, v], i) => (
              <tr key={k} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                <td className="px-3 py-2.5 font-medium text-gray-600 w-1/3">{k}</td>
                <td className="px-3 py-2.5 text-gray-900">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Reviews — AliExpress-style: big score + star distribution bars */}
      {tab === 'reviews' && (
        <div className="max-w-3xl">
          {reviews.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 mb-5 rounded-2xl border border-luxe-silver/70 bg-luxe-cream/50 p-5">
              {/* Big average score */}
              <div className="text-center">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-gray-900">{avgRating.toFixed(1)}</span>
                  <span className="text-lg text-gray-400">/5</span>
                </div>
                <div className="flex gap-0.5 justify-center mt-1">{[...Array(5)].map((_, i) => <Star01 strokeWidth={1.5} key={i} size={15} fill={i < Math.round(avgRating) ? 'currentColor' : 'none'} className={i < Math.round(avgRating) ? 'text-star' : 'text-gray-300'} />)}</div>
                <p className="text-[11px] text-gray-500 mt-1">{reviews.length} verified review{reviews.length !== 1 ? 's' : ''}</p>
              </div>
              {/* Star distribution bars */}
              <div className="flex-1 min-w-[220px] space-y-1.5">
                {reviewDist.map(({ star, count }) => {
                  const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-[11px]">
                      <span className="w-6 text-gray-500 font-medium shrink-0">{star} star</span>
                      <div className="flex-1 h-2 rounded-full bg-gray-200 overflow-hidden">
                        <div className="h-full rounded-full bg-luxe-gold transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-8 text-right text-gray-400 shrink-0">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {user ? (
            <button onClick={() => setShowRevForm(!showRevForm)} className="text-xs font-semibold text-luxe-gold hover:underline mb-4 block">{showRevForm ? 'Cancel' : 'Write a Review'}</button>
          ) : (
            <p className="text-xs text-gray-500 mb-4"><Link to="/login" className="text-luxe-gold font-semibold hover:underline">Sign in</Link> to review</p>
          )}

          {showRevForm && (
            <form onSubmit={submitReview} className="bg-luxe-cream rounded-xl p-4 mb-5 space-y-3 border border-luxe-silver/70">
              <div className="flex gap-1" role="group" aria-label="Star rating">{[1, 2, 3, 4, 5].map(s => (
                <button key={s} type="button" aria-label={`Rate ${s} out of 5 stars`} aria-pressed={s <= revForm.rating} onClick={() => setRevForm({ ...revForm, rating: s })} className="p-1.5 rounded-lg hover:bg-white">
                  <Star01 strokeWidth={1.5} size={20} fill={s <= revForm.rating ? 'currentColor' : 'none'} className={s <= revForm.rating ? 'text-star' : 'text-gray-300'} />
                </button>
              ))}</div>
              <textarea required rows={3} aria-label="Write your review" value={revForm.comment} onChange={e => setRevForm({ ...revForm, comment: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-luxe-gold resize-none" placeholder="Write your review..." />
              <button type="submit" className="px-4 py-2 bg-luxe-gold hover:bg-luxe-gold-dark text-white text-xs font-bold rounded-lg transition-colors">Submit Review</button>
            </form>
          )}

          <div className="space-y-4">
            {reviews.length > 0 ? reviews.map(r => (
              <div key={r.id} className="border-b border-gray-100 pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-xs font-bold text-gray-800">{r.userName}</span>
                  <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>{[...Array(5)].map((_, i) => <Star01 strokeWidth={1.5} key={i} size={11} fill={i < r.rating ? 'currentColor' : 'none'} className={i < r.rating ? 'text-star' : 'text-gray-200'} />)}</div>
                  <span className="text-[11px] text-gray-500">- {new Date(r.date).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-600">{r.comment}</p>
              </div>
            )) : <p className="text-sm text-gray-500">No reviews yet.</p>}
          </div>
        </div>
      )}

      {/* Dedicated reserved sponsored slot below product details (never above CTAs or checkout) */}
      {!resolving && !product.isSample && (
        <SponsoredAdZone zone="product_below_details" includeAdSense={false} />
      )}

      {/* Related */}
      <div className="mt-10 pt-6 border-t border-gray-100">
        <h2 className="font-serif text-lg font-bold text-luxe-black mb-4">Related Products</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(related.length > 0 ? related : relatedFallback).map(p => <PCardPremium key={p.id} product={p} />)}
        </div>
      </div>

      {/* Advertisements live BELOW the full product flow and only when real
          product copy is present (never on loading/sample/thin views). */}
      {!resolving && !product.isSample && ((product.description?.length || 0) + (product.shortDesc?.length || 0) >= 100) && (
        <AdSenseAd placement="product_below_info" />
      )}

      {/* ── Sticky mobile Add to Cart (hidden on desktop) ── */}
      <div className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-luxe-silver/70 shadow-[0_-8px_30px_-12px_rgba(16,26,46,0.2)] transition-transform duration-300 luxe-safe-bottom ${ctaVisible ? 'translate-y-full' : 'translate-y-0'}`} aria-hidden={ctaVisible} inert={ctaVisible}>
        <div className="flex items-center gap-3 px-4 py-3 pr-20">
          <div className="min-w-0">
            <p className="text-sm font-bold text-luxe-black leading-tight">${activePrice.toFixed(2)}</p>
            {discount > 0 && <p className="text-[10px] text-luxe-gray line-through">${activeOriginal.toFixed(2)}</p>}
          </div>
          <button onClick={handleAddToCart} disabled={activeStock === 0}
            className="flex-1 py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 bg-luxe-gold hover:bg-luxe-gold-dark disabled:bg-luxe-silver disabled:cursor-not-allowed disabled:text-luxe-gray shadow-gold">
            <ShoppingBag01 strokeWidth={1.5} size={15} /> {activeStock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );

}

// ============================================================================
// STORE PAGES
// ============================================================================
// Scroll-reveal wrapper — fades content in as it enters the viewport
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) { setShown(true); io.disconnect(); }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal-base ${shown ? 'reveal-show' : ''} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

export function SectionHeader({ eyebrow, title, to, linkLabel = 'View All' }: { eyebrow: string; title: string; to?: string; linkLabel?: string }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-5">
      <div>
        <p className="eyebrow mb-1.5">{eyebrow}</p>
        <h2 className="text-xl sm:text-2xl font-serif font-bold text-luxe-black tracking-tight">{title}</h2>
      </div>
      {to && <Link to={to} className="hidden sm:inline-flex items-center gap-1 text-[12px] font-bold text-luxe-gold hover:text-luxe-gold-dark transition-colors group">
        {linkLabel} <ArrowRight strokeWidth={1.5} size={13} className="transition-transform group-hover:translate-x-0.5" />
      </Link>}
    </div>
  );
}


// Rerenders consumers whenever the visual-quality store changes (e.g. a broken
// image is observed) so ranked grids can sink the broken product immediately.
function useMerchVisualVersion(): number {
  return useSyncExternalStore(subscribeVisualQuality, getVisualQualityVersion, () => 0);
}

// Honest payments footnote — never claims Stripe unless the live checkout
// config actually reports a configured, usable provider (server-side truth,
// not a build-time env guess). Falls back to a neutral secure-checkout note.
function SecurePaymentsNote() {
  const [ready, setReady] = useState<'checking' | 'ready' | 'no'>('checking');
  useEffect(() => {
    let live = true;
    fetch('/api/checkout/onsite', { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6_000) })
      .then((r) => r.json())
      .then((d) => { if (live) setReady(d && (d.stripeConfigured || d.anyProviderReady) ? 'ready' : 'no'); })
      .catch(() => { if (live) setReady('no'); });
    return () => { live = false; };
  }, []);
  if (ready === 'checking') {
    return <span>Secure checkout · card details never stored</span>;
  }
  return ready === 'ready'
    ? <span>Secure payments powered by Stripe.</span>
    : <span>Secure checkout · card details never stored</span>;
}

function HomePage() {
  const christmasActive = useChristmasTheme();
  const { products, addToCart, notify } = useApp();
  const navigate = useNavigate();
  const [homeQuery, setHomeQuery] = useState('');
  const [nlEmail, setNlEmail] = useState('');
  const [nlDone, setNlDone] = useState(false);
  const [nlSaved, setNlSaved] = useState(false);

  const handleHomeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const t = homeQuery.trim();
    if (t) trackEvent('search', { search_term: t, ...utmParams() });
    navigate(t ? `/shop?q=${encodeURIComponent(t)}` : '/shop');
  };

  // No head writes here: the route head owner (AppRoutes) sets the homepage
  // title and meta description, and its strings are byte-identical to the ones
  // the worker pre-renders. This component used to overwrite both on mount with
  // different copy, so after hydration the title and description a visitor (and
  // a JS-rendering crawler) saw were no longer the ones served in the HTML.

  // GA4: fire view_item_list for homepage once products have loaded
  useEffect(() => {
    if (products.length === 0) return;
    trackEvent('view_item_list', {
      item_list_id: 'homepage-bestsellers',
      items: products.slice(0, 5).map(p => ({ item_id: p.id, item_name: p.name, price: p.price })),
      ...utmParams(),
    });
  }, [products]);

  // Non-adult active catalog — adult products stay strictly isolated to adult category routes.
  const nonAdultActiveProducts = useMemo(
    () => products.filter(p => p.isActive && !isAdultProduct(p)),
    [products],
  );

  // Curated Best Sellers — one DISTINCT real non-adult product per curated slot.
  const bestSellers = useMemo(() => {
    const active = nonAdultActiveProducts;
    if (active.length === 0) return [];
    const picks = pickHomeBestSellers(active, FASHION_HOME_BEST_SELLER_SLOTS);
    const chosen = picks.length > 0
      ? picks.map(({ badge, product: p }) => ({ badge, product: p }))
      : active.slice(0, 5).map((p) => ({ badge: p.newArrival ? 'New Arrival' : p.featured ? 'Featured' : p.category || 'Collection', product: p }));
    return chosen.map(({ badge, product: p }) => ({
      id: p.id,
      slug: p.slug || p.id,
      name: p.name,
      price: p.price,
      originalPrice: p.originalPrice,
      image: firstUsableImage(p, 500) || '',
      badge,
      rawProduct: p,
    }));
  }, [products]);

  const jewelryPicks = useMemo(() => {
    return products
      .filter(p => p.isActive && !isAdultProduct(p) && /jewelry/i.test(p.category))
      .slice(0, 5);
  }, [products]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlEmail.trim()) return;
    const em = nlEmail.trim();
    fetch('/api/crm/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: em, pageUrl: window.location.href })
    })
      .then(r => r.json())
      .then((d: { ok?: boolean; leadSaved?: boolean }) => {
        setNlSaved(!!(d && d.ok && d.leadSaved));
      })
      .catch(() => setNlSaved(false))
      .finally(() => setNlDone(true));
  };

  return (
    <div className={christmasActive ? 'bg-[#FAF6EE] text-gray-900 selection:bg-[#8B1E2D] selection:text-[#FAF6EE]' : 'bg-white text-gray-900 selection:bg-amber-600 selection:text-white'}>

      {/* ══════════════════════════════════════════════════════════
          1. MASTER HERO SECTION (Christmas 2026 when active, else Luxury Atelier)
      ══════════════════════════════════════════════════════════ */}
      {christmasActive ? (
        <ChristmasHero />
      ) : (
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#FDFBF7] to-white border-b border-gray-150 py-8 sm:py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Left Column: Story & Actions */}
            <div className="lg:col-span-6 space-y-4 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-900 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em]">
                <Stars01 size={13} className="text-amber-600 shrink-0" />
                Curated Designer Fashion · Fast USA Delivery
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-950 leading-[1.1] tracking-tight">
                Timeless Elegance.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-stone-800 to-amber-950 italic font-serif">
                  Pure Luxury Fashion.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-gray-700 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                Discover curated dresses, blouses, knitwear, and genuine leather outerwear selected for everyday wear and seasonal occasions. Clear pricing and tracked shipping across the United States.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-neutral-950 via-neutral-900 to-black hover:from-black hover:to-neutral-900 text-amber-200 border border-amber-400/40 rounded-full font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg hover:scale-[1.01]"
                >
                  Explore New Arrivals <ArrowRight strokeWidth={2} size={15} />
                </Link>
                <Link
                  to="/category/dresses-and-tops"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white hover:bg-neutral-50 text-neutral-900 border border-neutral-300 hover:border-neutral-900 rounded-full font-bold text-xs sm:text-sm transition-all shadow-xs"
                >
                  Shop Designer Dresses
                </Link>
              </div>

              {/* Truthful Trust Points Row */}
              <div className="pt-4 border-t border-gray-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-2 text-left">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                    <Stars01 size={15} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900 leading-tight">Curated Fashion</p>
                    <p className="text-[10px] text-gray-500">Premium materials</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                    <Truck01 strokeWidth={1.5} size={15} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900 leading-tight">Fast USA Shipping</p>
                    <p className="text-[10px] text-gray-500">Tracked delivery</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                    <Lock01 strokeWidth={1.5} size={15} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900 leading-tight">Secure Checkout</p>
                    <p className="text-[10px] text-gray-500">Encrypted payments</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Lineup */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-black/10 bg-neutral-900 aspect-[4/3] w-full max-h-[380px] lg:max-h-[420px]">
                <img
                  src="/images/fashion/women-clothing.jpg"
                  alt="Luxedge Luxury Fashion Collection"
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                />
                
                {/* Floating Brand Mission Badge */}
                <div className="absolute bottom-3 left-3 sm:left-auto right-3 max-w-xs bg-black/85 backdrop-blur-md text-white p-3 rounded-xl shadow-xl border border-amber-400/30 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-black flex items-center justify-center shrink-0 font-bold shadow">
                    <Stars01 size={15} className="text-black" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-amber-200 leading-tight">Curated Seasonal Edit</p>
                    <p className="text-[10px] text-white/90 leading-tight">Dresses, Knitwear &amp; Leather Outerwear</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
      )}

      {/* ══════════════════════════════════════════════════════════
          1B. CHRISTMAS 2026 EDIT & GIFT GUIDE (active until Dec 27)
          Keep Home curated & editorial; full catalog lives in Categories & /shop.
      ══════════════════════════════════════════════════════════ */}
      {christmasActive && (
        <>
          <ChristmasEditSection
            products={nonAdultActiveProducts}
            onAddToCart={addToCart}
            getProductImage={(p) => firstUsableImage(p, 500) || ''}
            onImageError={onImageError}
            fallbackImage={LUXEDGE_IMAGE_FALLBACK}
            renderWishlist={(p) => <WishlistButton product={p} notify={notify} className="p-1 rounded-full hover:bg-[#F3EBDD]" />}
          />
          <ChristmasGiftGuideSection />
        </>
      )}

      {/* ══════════════════════════════════════════════════════════
          2. FEATURED SPOTLIGHT: THE RUNWAY & DESIGNER ATELIER
      ══════════════════════════════════════════════════════════ */}
      <section id="runway-atelier" className={`py-10 sm:py-12 text-white relative overflow-hidden ${christmasActive ? 'bg-[#3B080F]' : 'bg-neutral-950'}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,119,6,0.12),transparent_50%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase">Curated Collections</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">Featured Wardrobe Collections</h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-xl">Explore stocked seasonal pieces across dresses, leather jackets, knitwear, and everyday staples.</p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 transition-colors group"
            >
              Browse All Fashion <ArrowRight strokeWidth={2} size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                title: 'Dresses & Blouses',
                tag: 'Everyday & Occasion',
                desc: 'Midi and maxi dresses, puff-sleeve blouses, and structured tops selected for effortless styling.',
                price: 'From $10.98',
                to: '/category/dresses-and-tops',
                img: '/images/fashion/floral-midi-dress.jpg',
              },
              {
                title: 'Leather & Winter Outerwear',
                tag: 'Coats & Moto Jackets',
                desc: 'Lambskin and sheepskin moto jackets, aviator bombers, and insulated winter parkas.',
                price: 'From $21.40',
                to: '/category/jackets-and-outerwear',
                img: '/images/fashion/jackets-outerwear.jpg',
              },
              {
                title: "Men's Knitwear & Layers",
                tag: 'Core Essentials',
                desc: 'Turtleneck pullovers, corduroy overshirts, and fleece-lined zip jackets built for cooler weather.',
                price: 'From $12.83',
                to: '/category/mens-clothing',
                img: '/images/fashion/men-clothing.jpg',
              },
              {
                title: "Women's Everyday Staples",
                tag: 'Seasonal Wardrobe',
                desc: 'Printed midi skirts, floral sleeveless dresses, and relaxed hoodies for daily rotation.',
                price: 'From $32.98',
                to: '/category/womens-clothing',
                img: '/images/fashion/women-clothing.jpg',
              },
            ].map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group relative flex flex-col justify-between rounded-2xl overflow-hidden bg-neutral-900/90 border border-neutral-800 hover:border-amber-500/50 p-4 sm:p-5 transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/10"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/30">
                      {card.tag}
                    </span>
                    <span className="text-xs font-semibold text-neutral-400">{card.price}</span>
                  </div>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-neutral-950 mb-3 flex items-center justify-center">
                    <img
                      src={card.img}
                      alt={card.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-white group-hover:text-amber-200 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-neutral-800 flex items-center justify-between text-xs font-bold text-amber-300">
                  <span>Shop Styles</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          3. SHOP BY CATEGORY (Fashion Category Cards)
      ══════════════════════════════════════════════════════════ */}
      <section id="shop-by-category" className="py-10 sm:py-12 bg-white border-b border-gray-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold tracking-[0.25em] text-neutral-500 uppercase">Curated Catalog</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gray-950 mt-1">Shop by Category</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Browse stocked clothing collections, seasonal outerwear, and original styling guides.</p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-900 hover:text-amber-700 transition-colors group"
            >
              View All Categories <ArrowRight strokeWidth={2} size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* All Non-Adult Category Cards Responsive Grid (keeps products organized inside Categories) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
            {[
              { name: "Women's Clothing", to: '/category/womens-clothing', img: christmasActive ? '/images/fashion/christmas-hero-red-suit.jpg' : '/images/fashion/women-clothing.jpg' },
              { name: "Men's Clothing", to: '/category/mens-clothing', img: '/images/fashion/men-clothing.jpg' },
              { name: 'Dresses & Tops', to: '/category/dresses-and-tops', img: '/images/fashion/floral-midi-dress.jpg' },
              { name: 'Coats & Outerwear', to: '/category/jackets-and-outerwear', img: '/images/fashion/jackets-outerwear.jpg' },
              { name: 'Jeans & Pants', to: '/category/jeans-and-pants', img: '/images/fashion/jeans-pants.jpg' },
              { name: 'Sneakers & Shoes', to: '/category/sneakers-and-shoes', img: '/images/fashion/sneakers-shoes.jpg' },
              { name: 'Lingerie & Intimates', to: '/category/lingerie-and-intimates', img: '/images/fashion/lingerie-robe.jpg' },
              { name: 'Handbags & Wallets', to: '/category/handbags-and-wallets', img: '/images/fashion/handbags-wallets.jpg' },
              { name: 'Jewelry', to: '/category/jewelry', img: '/images/fashion/jewelry.jpg' },
              { name: 'Watches', to: '/category/watches', img: '/images/fashion/watches.jpg' },
              { name: 'Sunglasses & Accessories', to: '/category/sunglasses-and-accessories', img: '/images/fashion/sunglasses-accessories.jpg' },
              { name: 'Makeup & Beauty', to: '/category/makeup-and-beauty', img: '/images/fashion/satin-maxi-dress.jpg' },
              { name: 'Under $40 Finds', to: '/shop?max=40', img: '/images/fashion/tailored-blazer-suit.jpg' },
            ].map((cat) => (
              <Link
                key={cat.name}
                to={cat.to}
                className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-gray-200 hover:border-amber-600/50 shadow-xs hover:shadow-lg transition-all duration-300 relative"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-gray-950 group-hover:text-amber-700 transition-colors leading-tight">
                      {cat.name}
                    </h3>
                    <p className="text-[10px] font-medium text-gray-500 mt-0.5">Explore Now</p>
                  </div>
                  <span className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-900 group-hover:bg-neutral-950 group-hover:text-amber-200 flex items-center justify-center transition-colors shrink-0">
                    <ArrowRight strokeWidth={2} size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* Dedicated reserved native in-feed ad slot anchored after Shop by Category (renders only when an ad network is active) */}
      <SponsoredAdZone
        zone="home_in_feed"
        sectionId="sponsored-home-infeed"
        sectionClassName="py-6 sm:py-8 bg-white border-b border-gray-150"
        className="!mt-0"
      />

      {/* ── Search & Style Discovery Strip (Replaces Buyer Guidance) ── */}
      <section id="instant-catalog-search" className="bg-[#FAF8F5] py-8 sm:py-10 border-b border-gray-150">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-[10px] sm:text-xs font-bold tracking-[0.25em] text-[#7A5B2E] uppercase">Instant Catalog Search</span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-gray-950 mt-1 mb-4">Find Your Signature Piece</h2>
          <form
            onSubmit={handleHomeSearch}
            role="search"
            aria-label="Homepage catalog search"
            className="relative flex items-center w-full bg-white border border-gray-300 rounded-full px-4 py-2.5 sm:py-3 shadow-sm hover:border-gray-400 focus-within:border-gray-900 focus-within:ring-2 focus-within:ring-gray-900/10 transition-all"
          >
            <SearchMd strokeWidth={1.5} size={18} className="text-gray-400 shrink-0 mr-3" />
            <input
              value={homeQuery}
              onChange={e => setHomeQuery(e.target.value)}
              placeholder="Search leather jackets, dresses, blouses, sweaters, parkas..."
              aria-label="Search catalog"
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-gray-900 placeholder-gray-400 focus:outline-none pr-24"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-1.5 px-4 py-2 rounded-full bg-neutral-950 hover:bg-neutral-800 text-amber-200 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <span>Search</span>
              <ArrowRight size={13} />
            </button>
          </form>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-xs text-gray-500">
            <span className="font-semibold text-gray-600">Popular:</span>
            {[
              { label: 'Leather Jackets', q: 'leather' },
              { label: 'Midi & Maxi Dresses', q: 'dress' },
              { label: 'Puff Sleeve Blouses', q: 'blouse' },
              { label: 'Knit Sweaters', q: 'sweater' },
              { label: 'Winter Parkas', q: 'parka' },
              { label: 'Corduroy Jackets', q: 'corduroy' },
            ].map(tag => (
              <Link
                key={tag.label}
                to={`/shop?q=${encodeURIComponent(tag.q)}`}
                className="px-3 py-1 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-amber-600 hover:text-amber-800 hover:bg-amber-50/50 transition-all"
              >
                {tag.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          4. VALUE & ASSURANCE STRIP
      ══════════════════════════════════════════════════════════ */}
      <section className="bg-[#FAF8F5] py-6 sm:py-7 border-b border-gray-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only">Our Store Guarantees</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center sm:text-left">
            
            <div className="flex items-center gap-3 justify-center sm:justify-start">
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-xs flex items-center justify-center text-amber-700 shrink-0">
                <Truck01 strokeWidth={1.5} size={18} />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-gray-900">Tracked Delivery</h3>
                <p className="text-[10px] sm:text-[11px] text-gray-500">Timing confirmed before checkout</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center sm:justify-start">
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-xs flex items-center justify-center text-amber-700 shrink-0">
                <ShieldTick strokeWidth={1.5} size={18} />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-gray-900">Encrypted Payments</h3>
                <p className="text-[10px] sm:text-[11px] text-gray-500">Secure card &amp; wallet checkout</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center sm:justify-start">
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-xs flex items-center justify-center text-amber-700 shrink-0">
                <Package strokeWidth={1.5} size={18} />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-gray-900">Verified Listings</h3>
                <p className="text-[10px] sm:text-[11px] text-gray-500">Clear materials &amp; supplier specs</p>
              </div>
            </div>

            <div className="flex items-center gap-3 justify-center sm:justify-start">
              <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-xs flex items-center justify-center text-amber-700 shrink-0">
                <Headphones01 strokeWidth={1.5} size={18} />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-gray-900">Customer Support</h3>
                <p className="text-[10px] sm:text-[11px] text-gray-500">Email &amp; phone help Mon–Fri</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          5. BEST SELLERS (Curated Luxury Products — real catalog items only)
      ══════════════════════════════════════════════════════════ */}
      {bestSellers.length > 0 && (
      <section id="bestsellers-section" className="py-10 sm:py-12 bg-white border-b border-gray-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold tracking-[0.25em] text-neutral-500 uppercase">Trending Now</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gray-950 mt-1">Best Sellers &amp; New Arrivals</h2>
              <p className="text-sm text-gray-500 mt-1">Curated apparel, outerwear, and accessories from our active catalog.</p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-neutral-900 hover:text-amber-700 transition-colors group"
            >
              View All Products <ArrowRight strokeWidth={2} size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* 5 Product Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {bestSellers.map((item) => {
              const pSlug = item.slug;
              const pImage = item.image || LUXEDGE_IMAGE_FALLBACK;
              const targetProduct = item.rawProduct;

              return (
                <div
                  key={item.id}
                  className="group flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-3.5 sm:p-4 shadow-sm hover:shadow-xl transition-all relative hover:border-amber-400/50"
                >
                  {/* Top Badges & Wishlist */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200">
                      {item.badge}
                    </span>
                    <WishlistButton product={targetProduct as any} notify={notify} className="p-1 rounded-full hover:bg-gray-100" />
                  </div>

                  {/* Product Image */}
                  <Link to={`/product/${pSlug}`} className="block aspect-square rounded-xl overflow-hidden bg-gray-50 mb-3">
                    <img
                      src={pImage}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      onError={onImageError}
                      className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <Link to={`/product/${pSlug}`}>
                        <h3 className="text-xs sm:text-sm font-semibold text-gray-900 hover:text-amber-800 transition-colors line-clamp-2 leading-snug">
                          {item.name}
                        </h3>
                      </Link>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-bold text-sm sm:text-base text-gray-950">
                          {Number(item.price) > 0 ? `$${Number(item.price).toFixed(2)}` : 'Price at launch'}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="text-xs text-gray-400 line-through">
                            ${Number(item.originalPrice).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      type="button"
                      onClick={() => addToCart(targetProduct)}
                      className="mt-3 w-full py-2.5 bg-neutral-900 hover:bg-black text-amber-200 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm hover:shadow"
                    >
                      <ShoppingBag01 size={14} /> Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>
      )}

      {/* ══════════════════════════════════════════════════════════
          5B. JEWELRY SPOTLIGHT (Rendered only when real jewelry products exist)
      ══════════════════════════════════════════════════════════ */}
      {jewelryPicks.length > 0 && (
      <section id="fine-jewelry-showcase" className="py-12 sm:py-16 bg-[#0E1318] text-white border-b border-neutral-800 relative overflow-hidden">
        {/* Subtle background ambient glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span className="text-[11px] font-bold tracking-[0.25em] text-amber-400 uppercase">Jewelry Collection</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
                Fine Jewelry &amp; Adornments
              </h2>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1.5 max-w-2xl leading-relaxed">
                Explore necklaces, bracelets, earrings, and rings currently available in our catalog.
              </p>
            </div>
            <Link
              to="/category/jewelry"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 text-xs sm:text-sm font-bold transition-all shadow-sm group shrink-0"
            >
              <span>Explore All Jewelry</span>
              <ArrowRight strokeWidth={2} size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Real Jewelry Product Showcase Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 lg:gap-5">
            {jewelryPicks.map((item) => {
              const pSlug = item.slug || item.id;
              const pImg = firstUsableImage(item, 500) || LUXEDGE_IMAGE_FALLBACK;

              return (
                <div
                  key={item.id}
                  className="group flex flex-col justify-between rounded-2xl border border-neutral-800 bg-neutral-900/80 p-3.5 sm:p-4 shadow-lg hover:shadow-2xl transition-all relative hover:border-amber-500/60 flex-1 backdrop-blur-xs"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      {item.category}
                    </span>
                    <WishlistButton product={item} notify={notify} className="p-1 rounded-full text-neutral-400 hover:text-rose-400 hover:bg-neutral-800 transition-colors" />
                  </div>

                  <Link to={`/product/${pSlug}`} className="block aspect-square rounded-xl overflow-hidden bg-neutral-950 mb-3 relative">
                    <img
                      src={pImg}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      onError={onImageError}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <Link to={`/product/${pSlug}`}>
                        <h3 className="text-xs sm:text-sm font-semibold text-neutral-100 hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
                          {item.name}
                        </h3>
                      </Link>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-bold text-sm sm:text-base text-amber-200">
                          ${item.price.toFixed(2)}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="text-xs text-neutral-400 line-through">
                            ${item.originalPrice.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="mt-3 w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-950/40"
                    >
                      <ShoppingBag01 size={14} /> Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>
      )}

      {/* ══════════════════════════════════════════════════════════
          6. EDITORIAL & CRAFTSMANSHIP 3-GRID
      ══════════════════════════════════════════════════════════ */}
      <section className="py-10 sm:py-12 bg-[#FAF8F5] border-b border-gray-150">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            
            {/* Block 1: The Silk & Lace Atelier */}
            <div className="rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="aspect-[16/10] w-full overflow-hidden bg-gray-100">
                <img
                  src="/images/fashion/dresses-tops.jpg"
                  alt="Evening Dresses & Tailored Apparel"
                  loading="lazy"
                  decoding="async"
                  onError={onImageError}
                  className="w-full h-full object-cover object-[center_20%] transition-transform duration-500 hover:scale-105"
                />
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700 mb-1">Curated Selection</p>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-gray-950 mb-1.5">
                    Thoughtful Wardrobe Curation
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Every listing highlights silhouettes, seasonal layering ideas, and transparent pricing so you can compare pieces with confidence.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-900 hover:text-amber-700 transition-colors"
                  >
                    Our Philosophy <ArrowRight strokeWidth={2} size={14} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Block 2: Fit & Styling Concierge */}
            <div className="rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="aspect-[16/10] w-full overflow-hidden bg-gray-100">
                <img
                  src="/images/fashion/jeans-pants.jpg"
                  alt="Luxury Fashion Styling"
                  loading="lazy"
                  decoding="async"
                  onError={onImageError}
                  className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                />
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700 mb-1">Personal Stylist</p>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-gray-950 mb-1.5">
                    Fit &amp; Sizing Concierge
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Have questions about bust, waist, or hip measurements? Luxie, our AI concierge, provides instant personalized sizing advice.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <Link
                    to="/blog"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-900 hover:text-amber-700 transition-colors"
                  >
                    Style &amp; Fit Guides <ArrowRight strokeWidth={2} size={14} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Block 3: Discreet Packaging Guarantee */}
            <div className="rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
              <div className="aspect-[16/10] w-full overflow-hidden bg-gray-100">
                <img
                  src="/images/fashion/watches.jpg"
                  alt="Fine Jewelry & Accessories"
                  loading="lazy"
                  decoding="async"
                  onError={onImageError}
                  className="w-full h-full object-cover object-[center_60%] transition-transform duration-500 hover:scale-105"
                />
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-amber-700 mb-1">Clear Delivery &amp; Support</p>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-gray-950 mb-1.5">
                    Tracked USA Delivery
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    Every fashion order ships with tracked US delivery and clear shipping updates from dispatch to your doorstep.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <Link
                    to="/shipping-policy"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-neutral-900 hover:text-amber-700 transition-colors"
                  >
                    Shipping &amp; Privacy <ArrowRight strokeWidth={2} size={14} />
                  </Link>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Shared site copy (src/content/sitePages.ts) — the worker pre-renders
          these same strings, so the crawler and the visitor see one page. */}
      <SiteSections sections={HOME_SECTIONS} />
      <SiteFaq items={HOME_FAQ} />

      {/* ══════════════════════════════════════════════════════════
          8. NEWSLETTER (VIP Atelier Sign-Up)
      ══════════════════════════════════════════════════════════ */}
      <section className={`py-10 sm:py-12 text-white relative overflow-hidden ${christmasActive ? 'bg-[#102920] border-t border-[#C8A45D]/30' : 'bg-neutral-950'}`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase">Private Atelier</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1 mb-2">
            Join the Luxedge VIP Club
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto mb-6">
            Receive invitations to new seasonal drops, curated lookbooks, and subscriber updates.
          </p>

          {nlDone ? (
            <div className="max-w-md mx-auto p-5 rounded-2xl bg-neutral-900 border border-amber-500/30 text-center shadow-lg">
              <p className="text-sm font-bold text-amber-300 mb-1">Welcome to the VIP Atelier! ✨</p>
              <p className="text-xs text-neutral-300">
                {nlSaved
                  ? <>We saved <span className="font-semibold text-amber-300">{nlEmail}</span> to our VIP subscriber list. Look out for your welcome gift!</>
                  : <>Thank you for joining. Look out for our upcoming seasonal lookbook and private subscriber perks!</>}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                value={nlEmail}
                onChange={e => setNlEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address"
                className="flex-1 px-5 py-3.5 bg-neutral-900 border border-neutral-700 rounded-full text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 shadow-sm"
              />
              <button
                type="submit"
                className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-neutral-950 font-bold rounded-full text-sm transition-all shadow-md hover:shadow-lg hover:scale-[1.02]"
              >
                Join Atelier
              </button>
            </form>
          )}
        </div>
      </section>

    </div>
  );
}

function ShopPage() {
  const { slug } = useParams<{ slug?: string }>();
  const loc = useLocation();
  const { products, setProducts, categories, merchStats } = useApp();
  // Subscribe so quality-store changes (broken images) re-rank the grid.
  useMerchVisualVersion();
  const nav = useNavigate();
  const [params] = useSearchParams();

  const initialCat = slug ? fromSlug(slug) : 'All';
  const [cat, setCat] = useState(initialCat);
  const [q, setQ] = useState(params.get('q') || '');
  const [sort, setSort] = useState('recommended');
  const [maxPrice, setMaxPrice] = useState(() => { const m = params.get('max'); return m ? +m : 0; }); // 0 = no limit
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyFreeShipping, setOnlyFreeShipping] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [serverHasMore, setServerHasMore] = useState(false);
  const itemsPerPage = 24;

  const handleLoadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    const catId = cat !== 'All' ? categories.find(c => c.name === cat)?.id : undefined;
    const more = await loadStorefrontCatalog({ limit: 24, offset: products.length, categoryId: catId });
    if (more && more.products.length > 0) {
      setProducts(prev => {
        const existingIds = new Set(prev.map(p => p.id));
        const added = more.products.map(mapCatalogProduct).filter(p => !existingIds.has(p.id));
        return [...prev, ...added];
      });
      if (more.products.length < 24) {
        setServerHasMore(false);
      }
    } else {
      setServerHasMore(false);
    }
    setPage(p => p + 1);
    setLoadingMore(false);
  };
  const isDeals = q.toLowerCase() === 'deal';

  // Subcategory navigation (sample catalog only): ?sub=<node slug> narrows a
  // category page to the leaves under that node. Products carry their leaf name
  // in tags, so the match is on tag slug, not on a separate inventory field.
  const subSlug = FASHION_SAMPLE_CATALOG && cat !== 'All' ? (params.get('sub') || '') : '';
  const subLeaves = subSlug ? fashionSubcategoryLeafSlugs(slugOf(cat), subSlug) : null;
  const subNodes = FASHION_SAMPLE_CATALOG && cat !== 'All' ? (FASHION_SUBCATEGORY_TREE[slugOf(cat)] ?? []) : [];

  // Sync when URL slug or query changes
  useEffect(() => { setCat(slug ? fromSlug(slug) : 'All'); }, [slug]);
  useEffect(() => { const qp = params.get('q'); if (qp) trackEvent('search', { search_term: qp, ...utmParams() }); setQ(qp || ''); }, [params]);
  useEffect(() => { const m = params.get('max'); if (m !== null) setMaxPrice(+m); }, [params]);
  useEffect(() => { setPage(1); }, [cat, q, sort, maxPrice, onlyInStock, onlyFreeShipping, onlyNew, subSlug]);

  const pageCatSlug = slugOf(cat);
  const isAdultToysCatPage = isAdultCategoryPath(loc.pathname) || pageCatSlug === ADULT_TOYS_SLUG;
  const isLingerieCatPage = pageCatSlug === 'lingerie-and-intimates';

  const base = products.filter(p => p.isActive)
    .filter(p => {
      const productCatSlug = slugOf(p.category);
      if (isAdultToysCatPage) {
        // Adult toys stay on their own 18+ page only.
        return productCatSlug === ADULT_TOYS_SLUG || p.category === cat || (p.collectionSlugs?.includes(ADULT_TOYS_SLUG) ?? false);
      }
      if (isLingerieCatPage) {
        if (productCatSlug === ADULT_TOYS_SLUG) return false;
        if (isAdultProduct(p)) return true;
        if (p.category === cat || p.collectionSlugs?.includes('lingerie-and-intimates')) return true;
        const name = (p.name || '').toLowerCase();
        const tags = parseTagList(p.tags).map(t => t.toLowerCase());
        const lingerieKeywords = ['lingerie', 'intimates', 'bralette', 'corset', 'bodysuit', 'panty', 'panties', 'teddy', 'slips', 'sleepwear', 'shapewear', 'babydoll', 'chemise'];
        if (tags.some(t => lingerieKeywords.some(k => t.includes(k)) || t === 'bra' || t === 'bras')) return true;
        if (/\b(lingerie|bralette|corset|bodysuit|bra|bras|panty|panties|babydoll|teddy|camisole|slip dress|chemise|nightdress)\b/i.test(name) && !/bracelet/i.test(name)) return true;
        return false;
      }
      // Adult listings (lingerie and adult toys) must never appear on /shop or non-adult category pages.
      if (isAdultProduct(p)) return false;
      if (cat === 'All') return true;
      if (p.category === cat) return true;
      if (p.collectionSlugs?.includes(pageCatSlug)) return true;
      return false;
    })
    .filter(p => isDeals
      ? (p.saleEnabled || p.originalPrice > p.price)
      : p.name.toLowerCase().includes(q.toLowerCase()))
    .filter(p => maxPrice === 0 || p.price <= maxPrice)
    .filter(p => !onlyInStock || p.stock > 0)
    .filter(p => !onlyFreeShipping || p.freeShipping)
    .filter(p => !onlyNew || p.newArrival)
    .filter(p => !subLeaves || (Array.isArray(p.tags) && p.tags.some(t => subLeaves.has(fashionSubcategorySlug(String(t))))));
  // Recommended (default) = smart adaptive merchandising — real stats when
  // available, otherwise visual/availability/freshness. Category relevance is
  // guaranteed because the category filter above runs first (a high global
  // scorer can never cross into a category it does not belong to).
  const f = sort === 'recommended'
    ? rankProducts(base, { stats: merchStats, explore: true })
    : base.slice().sort((a, b) => {
        if (sort === 'price-low') return a.price - b.price;
        if (sort === 'price-high') return b.price - a.price;
        if (sort === 'newest') return (b.newArrival ? 1 : 0) - (a.newArrival ? 1 : 0);
        if (sort === 'featured') return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        return 0;
      });

  // GA4: fire view_item_list whenever the visible filtered set changes (max 20 rows).
  useEffect(() => {
    if (f.length === 0) return;
    trackEvent('view_item_list', {
      item_list_id: isDeals ? 'shop-deals' : `shop-${cat.toLowerCase().replace(/\s+/g, '-')}`,
      items: f.slice(0, 20).map(p => ({ item_id: p.id, item_name: p.name, price: p.price })),
      ...utmParams(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, q, sort, maxPrice, onlyInStock, onlyFreeShipping, onlyNew]);

  const paginatedF = f.slice(0, page * itemsPerPage);

  const handleCatChange = (newCat: string) => {
    if (newCat === 'All') nav('/shop');
    else nav(`/category/${slugOf(newCat)}`);
  };

  const pageTitle = isDeals ? 'Deals' : (cat === 'All' ? 'Shop All Products' : cat);
  const pageDesc = isDeals
    ? 'Real catalog offers and sale picks, updated as new deals land.'
    : (cat === 'All' ? 'Handpicked for quality, comfort, and value.'
      : categoryContentFor(cat)?.desc || `Browse our ${cat} collection`);
  // Per-category buying guidance, shared with the worker's pre-rendered category
  // page (src/content/categoryContent.ts) so both surfaces show the same copy.
  const catContent = cat === 'All' || isDeals ? null : categoryContentFor(cat);
  const activeFilters = (cat !== 'All' ? 1 : 0) + (maxPrice > 0 ? 1 : 0) + (onlyInStock ? 1 : 0) + (onlyFreeShipping ? 1 : 0) + (onlyNew ? 1 : 0);

  const clearAll = () => { setCat('All'); setQ(''); setMaxPrice(0); setOnlyInStock(false); setOnlyFreeShipping(false); setOnlyNew(false); nav('/shop'); };

  // Reusable sidebar filter block (desktop sidebar + mobile drawer)
  const FilterBlock = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-bold text-luxe-black uppercase tracking-wider mb-3">Category</h3>
        <div className="space-y-1">
          {CAT_LIST.map(c => (
            <button key={c} onClick={() => handleCatChange(c)}
              className={`w-full text-left text-[13px] px-3 py-2 rounded-lg transition-colors ${
                cat === c ? 'bg-luxe-gold-soft text-luxe-gold-dark font-semibold' : 'text-gray-600 hover:bg-gray-50'
              }`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-xs font-bold text-luxe-black uppercase tracking-wider mb-3">Price</h3>
        <select value={maxPrice} onChange={e => setMaxPrice(+e.target.value)} aria-label="Filter by maximum price"
          className="w-full text-[13px] px-3 py-2.5 border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20">
          <option value={0}>Any price</option>
          <option value={25}>Under $25</option>
          <option value={50}>Under $50</option>
          <option value={100}>Under $100</option>
          <option value={200}>Under $200</option>
        </select>
      </div>
      <div>
        <h3 className="text-xs font-bold text-luxe-black uppercase tracking-wider mb-3">Availability</h3>
        <div className="space-y-1">
          {[['in-stock', 'In stock', onlyInStock, setOnlyInStock] as const, ['free-shipping', 'Free shipping', onlyFreeShipping, setOnlyFreeShipping] as const, ['new', 'New arrivals', onlyNew, setOnlyNew] as const].map(([id, label, active, setter]) => (
            <button key={id} onClick={() => setter(!active)}
              className={`w-full text-left text-[13px] px-3 py-2 rounded-lg transition-colors ${
                active ? 'bg-luxe-gold-soft text-luxe-gold-dark font-semibold' : 'text-gray-600 hover:bg-gray-50'
              }`}>
              <span className="flex items-center gap-1"><CheckCircle strokeWidth={1.5} size={12} className={active ? 'text-luxe-gold' : 'text-gray-300'} /> {label}</span>
            </button>
          ))}
        </div>
      </div>
      {activeFilters > 0 && (
        <button onClick={clearAll} className="w-full text-center text-[12px] font-semibold text-luxe-gold hover:text-luxe-gold-dark hover:underline">Clear all filters ({activeFilters})</button>
      )}
    </div>
  );

  return (
    <div>
      {/* Page Header — premium CategoryHero (breadcrumb → headline → desc →
          CTA → chips + pet image) on category pages. General/All/Deals pages
          keep the simpler branded header. */}
      <section className="bg-gradient-to-b from-luxe-cream to-white border-b border-luxe-silver/60">
        {!isDeals && cat !== 'All' ? (
          <div className="max-w-[1440px] mx-auto px-4 py-3 sm:py-4">
            {isAdultToysCatPage && (
              <div role="note" aria-label="18+ age warning" data-age-gate="18+" className="mb-4 rounded-2xl border-2 border-red-800/70 bg-red-50 px-4 py-3 sm:px-5 sm:py-4 text-red-950 shadow-sm">
                <p className="text-sm sm:text-base font-extrabold tracking-tight">18+ Adults Only — you must be 18 or older to view or purchase.</p>
                <p className="mt-1 text-xs sm:text-sm text-red-900/85">This section contains adult wellness and intimacy products intended for adults aged 18 and over.</p>
              </div>
            )}
            <CategoryHero config={categoryHeroConfig(cat, pageDesc)} />
            {isLingerieCatPage && (
              <p className="mt-3 mb-1 text-xs sm:text-sm text-neutral-600">
                Adults 18+:{' '}
                <Link to={`/category/${ADULT_TOYS_SLUG}`} className="font-semibold text-red-800 underline underline-offset-2 hover:text-red-900">
                  Adults Only 18+ — Wellness &amp; Intimacy
                </Link>
              </p>
            )}
            {subNodes.length > 0 && (
              <nav aria-label={`${cat} subcategories`} className="category-hero__browse">
                <ul>
                  <li><Link to={`/category/${slugOf(cat)}`} aria-current={subSlug ? undefined : 'page'}>All {cat}</Link></li>
                  {subNodes.map(node => (
                    <li key={node.slug}><Link to={`/category/${slugOf(cat)}?sub=${node.slug}`} aria-current={subSlug === node.slug ? 'page' : undefined}>{node.name}</Link></li>
                  ))}
                </ul>
              </nav>
            )}
            {catContent && catContent.considerations.length > 0 && (
              <div className="mt-5 bg-white/80 rounded-2xl border border-luxe-silver/70 p-5 max-w-4xl">
                <h2 className="font-serif text-lg font-bold text-luxe-black">What to look for in {cat.toLowerCase()}</h2>
                <ul className="mt-2.5 space-y-1.5 list-disc pl-5 text-xs sm:text-sm text-gray-600 leading-relaxed">
                  {catContent.considerations.map((c) => (<li key={c}>{c}</li>))}
                </ul>
                {catContent.guides.length > 0 && (
                  <p className="mt-3.5 text-xs sm:text-sm text-gray-600">
                    Related guides:{' '}
                    {catContent.guides.map((g, i) => (
                      <Fragment key={g.href}>
                        {i > 0 && ' · '}
                        <Link to={g.href} className="text-luxe-gold-dark font-semibold underline decoration-luxe-gold/40 underline-offset-2 hover:text-luxe-gold">{g.label}</Link>
                      </Fragment>
                    ))}
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-[1440px] mx-auto px-4 py-4 sm:py-5">
            <div className="max-w-xl">
              <p className="eyebrow mb-2">{isDeals ? 'Savings' : 'Our Collection'}</p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-luxe-black tracking-tight leading-[1.05]">{pageTitle}</h1>
              <div className="h-1 w-14 bg-luxe-gold rounded-full mt-3" aria-hidden="true" />
              <p className="text-luxe-gray text-xs sm:text-sm mt-3">{pageDesc}</p>
            </div>
          </div>
        )}
      </section>

      {/* Toolbar: mobile Filter button + search + sort — sticks below the header */}
      <div className="bg-white/90 backdrop-blur-md border-b border-luxe-silver/70 sticky top-20 lg:top-[7.75rem] z-30 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
        <div className="max-w-[1440px] mx-auto px-3 py-2.5 flex items-center gap-2">
          <button onClick={() => setDrawerOpen(true)}
            className="lg:hidden shrink-0 flex items-center gap-1.5 text-[12px] font-semibold px-3.5 py-2 border border-luxe-silver rounded-lg text-luxe-charcoal hover:border-luxe-gold/60 hover:text-luxe-gold transition-colors">
            <Sliders01 strokeWidth={1.5} size={14} /> Filter{activeFilters > 0 && <span className="w-4 h-4 rounded-full bg-luxe-gold text-white text-[9px] font-bold flex items-center justify-center">{activeFilters}</span>}
          </button>
          <div className="relative flex-1 min-w-0">
            <SearchMd strokeWidth={1.5} size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-luxe-gray" />
            <input placeholder="Search products..." value={q} onChange={e => setQ(e.target.value)} aria-label="Search products"
              className="w-full pl-9 pr-3 py-2 border border-luxe-silver rounded-lg text-[13px] focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20 bg-luxe-cream/60" />
          </div>
          <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort products"
            className="shrink-0 text-[12px] bg-transparent border-0 focus:outline-none text-luxe-gray font-medium">
            <option value="recommended">Recommended</option>
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {drawerOpen && (
        <div role="dialog" aria-modal="true" aria-label="Product filters" onKeyDown={(e) => { if (e.key === 'Escape') setDrawerOpen(false); }} className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-luxe-black/50" onClick={() => setDrawerOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-[290px] max-w-[85vw] bg-white shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-luxe-silver/70">
              <h2 className="font-serif text-base font-bold text-luxe-black">Filters</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close filters"
                className="p-2 rounded-lg text-luxe-gray hover:bg-luxe-cream"><X strokeWidth={1.5} size={16} /></button>
            </div>
            <div className="p-4">
              <FilterBlock />
              <button type="button" onClick={() => setDrawerOpen(false)}
                className="mt-6 w-full py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white text-sm font-bold rounded-xl transition-colors">
                Show {f.length} products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content: sidebar + grid */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <div className="flex gap-6">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-56 shrink-0 bg-white border border-luxe-silver/70 rounded-2xl p-5 h-fit sticky top-[11.5rem] shadow-sm">
            <FilterBlock />
          </aside>

          <div id="product-grid" className="flex-1 min-w-0 scroll-mt-40">
            <p className="text-[12px] text-luxe-gray mb-3">{f.length} product{f.length !== 1 ? 's' : ''}{cat !== 'All' ? ` in ${cat}` : ''}</p>

            {f.length > 0 ? (
              <>
                {(() => {
                  const splitAt = paginatedF.length > 8 ? 8 : 4;
                  const firstBatch = paginatedF.length >= 4 ? paginatedF.slice(0, splitAt) : paginatedF;
                  const restBatch = paginatedF.length >= 4 ? paginatedF.slice(splitAt) : [];
                  return (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                        {firstBatch.map(p => <PCard key={p.id} product={p} />)}
                      </div>
                      {paginatedF.length >= 4 && (
                        <SponsoredAdZone zone={isAdultCategoryPath(loc.pathname) ? 'shop_adult_category' : 'shop_between_rows'} />
                      )}
                      {restBatch.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                          {restBatch.map(p => <PCard key={p.id} product={p} />)}
                        </div>
                      )}
                      {paginatedF.length < 4 && (
                        <SponsoredAdZone zone={isAdultCategoryPath(loc.pathname) ? 'shop_adult_category' : 'shop_between_rows'} />
                      )}
                    </>
                  );
                })()}
                {(f.length > paginatedF.length || serverHasMore) && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      className="px-6 py-2.5 bg-luxe-black hover:bg-luxe-gold text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors disabled:opacity-50"
                    >
                      {loadingMore ? 'Loading...' : 'Load More'}
                    </button>
                  </div>
                )}
              </>
            ) : products.length === 0 ? (
              /* Phase 4E.1 — genuinely empty catalog (no published DB products):
                 premium curation notice, never fake cards or fake counts. */
              <>
                <div className="text-center py-20">
                  <div className="w-16 h-16 mx-auto rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center mb-4"><Stars01 strokeWidth={1.5} size={22} className="text-luxe-gold" /></div>
                  <p className="font-serif text-lg font-bold text-luxe-black mb-1">New premium fashion pieces are being curated</p>
                  <p className="text-sm text-luxe-gray mb-5">Every product is verified before it reaches your door. Please check back soon.</p>
                  <Link to="/" className="inline-block px-6 py-2.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors">Back to home</Link>
                </div>
                {isAdultCategoryPath(loc.pathname) && (
                  <SponsoredAdZone zone="shop_adult_category" />
                )}
              </>
            ) : (
              <>
                <div className="text-center py-20">
                  <div className="w-16 h-16 mx-auto rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center mb-4"><SearchMd strokeWidth={1.5} size={22} className="text-luxe-gold" /></div>
                  <p className="font-serif text-lg font-bold text-luxe-black mb-1">No products found</p>
                  <p className="text-sm text-luxe-gray mb-5">Try adjusting your search or filters.</p>
                  <button onClick={clearAll} className="px-6 py-2.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors">Clear all filters</button>
                </div>
                {isAdultCategoryPath(loc.pathname) && (
                  <SponsoredAdZone zone="shop_adult_category" />
                )}
              </>
            )}
            {/* Ad: After Product Row — only on populated browsing grids */}
            {paginatedF.length >= 4 && !q.trim() && <AdSenseAd placement="shop_after_row" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function CartDrawer() {
  const { cart, cartOpen, closeCart, updateQty, removeFromCart, coupon, applyCoupon, removeCoupon, freeShippingEnabled, freeShippingThreshold, notify } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const [codeInput, setCodeInput] = useState('');

  // Close the drawer whenever the route changes or Escape is pressed.
  useEffect(() => { closeCart(); }, [loc.pathname, closeCart]);
  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') closeCart(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, closeCart]);

  const sub = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const sh = freeShippingEnabled && sub >= freeShippingThreshold ? 0 : 4.99;
  const discount = coupon ? (coupon.discountType === 'percent' ? Math.round(sub * (coupon.discountValue / 100) * 100) / 100 : Math.min(sub, coupon.discountValue)) : 0;
  const tot = Math.max(0, sub - discount) + sh;
  const remaining = freeShippingEnabled ? freeShippingThreshold - sub : 0;
  const applyCode = () => {
    const err = applyCoupon(codeInput);
    if (err) notify(err, 'error'); else { notify('Coupon applied'); setCodeInput(''); }
  };

  const checkout = () => {
    closeCart();
    nav('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={`fixed inset-0 bg-black/40 z-[90] transition-opacity duration-300 ${cartOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        aria-hidden={!cartOpen}
        inert={!cartOpen}
        className={`fixed top-0 right-0 h-[100dvh] w-full max-w-md bg-white z-[95] shadow-2xl transform transition-transform duration-300 ease-out ${cartOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex min-h-0 h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <ShoppingBag01 strokeWidth={1.5} size={20} className="text-luxe-gold" />
              <h2 className="text-lg font-semibold text-luxe-black">Your Cart ({cart.length})</h2>
            </div>
            <button onClick={closeCart} aria-label="Close cart" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <X strokeWidth={1.5} size={18} />
            </button>
          </div>

          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-6">
              <div className="w-16 h-16 rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center"><ShoppingBag01 strokeWidth={1.5} size={28} className="text-luxe-gold" /></div>
              <p className="text-luxe-black text-sm font-semibold">Your cart is empty</p>
              <p className="text-luxe-gray text-xs">Add some handpicked essentials to get started.</p>
              <button onClick={() => { closeCart(); nav('/shop'); }} className="btn-glow mt-2 px-6 py-2.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors">
                Shop Now
              </button>
            </div>
          ) : (
            <>
              {/* Items */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                {freeShippingEnabled ? (sub < freeShippingThreshold ? (
                  <div className="rounded-lg bg-luxe-light border border-luxe-silver px-3 py-2.5">
                    <p className="text-[11px] text-gray-600">You're <span className="font-bold text-luxe-gold">${remaining.toFixed(2)}</span> away from free shipping</p>
                    <div className="mt-1.5 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-luxe-gold rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (sub / freeShippingThreshold) * 100)}%` }} />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg bg-green-50 border border-green-200 px-3 py-2.5 flex items-center gap-2">
                    <CheckCircle strokeWidth={1.5} size={14} className="text-green-600 shrink-0" />
                    <p className="text-[11px] font-semibold text-green-700">You've unlocked FREE shipping!</p>
                  </div>
                )) : null}

                {/* Coupon (real active store coupons only) */}
                <div className="rounded-lg border border-luxe-silver px-3 py-2.5">
                  {coupon ? (
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-green-700"><CheckCircle strokeWidth={1.5} size={12} className="inline mr-1" />{coupon.code} applied (−${discount.toFixed(2)})</span>
                      <button onClick={removeCoupon} className="text-[11px] text-gray-400 hover:text-red-500">Remove</button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input value={codeInput} onChange={(e) => setCodeInput(e.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code"
                        className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-luxe-gold"
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCode(); } }} />
                      <button onClick={applyCode} className="px-3 py-2 bg-luxe-black hover:bg-luxe-gold text-white text-xs font-semibold rounded-lg transition-colors">Apply</button>
                    </div>
                  )}
                </div>

                {cart.map(item => {
                  // Defensive rendering: a cart item may never crash the
                  // drawer. Fall back to the branded placeholder image, safe
                  // text, and a $0 price for any missing field.
                  const img = (Array.isArray(item.product.images) && item.product.images[0]) || LUXEDGE_IMAGE_FALLBACK;
                  const nm = item.product.name || 'Product';
                  const cat = item.product.category || '';
                  const pr = typeof item.product.price === 'number' && Number.isFinite(item.product.price) ? item.product.price : 0;
                  return (
                  <div key={item.product.id} className="flex gap-3 p-3 bg-luxe-cream rounded-xl border border-luxe-silver/50">
                    <img src={img} alt={nm} width={80} height={80} loading="lazy" decoding="async" onError={onImageError} className="w-20 h-20 object-cover rounded-lg shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-luxe-black truncate">{nm}</h3>
                      <p className="text-[11px] text-gray-500 truncate">{cat}</p>
                      <p className="text-sm font-bold text-luxe-gold mt-0.5">${pr.toFixed(2)}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-0.5 bg-white rounded-lg border border-gray-200">
                          <button type="button" onClick={() => updateQty(item.product.id, item.quantity - 1)} aria-label="Decrease quantity" className="p-2.5 hover:text-luxe-gold transition-colors"><Minus strokeWidth={1.5} size={13} /></button>
                          <input type="text" inputMode="numeric" defaultValue={item.quantity} key={item.quantity}
                            onBlur={(e) => { const v = parseInt(e.target.value, 10); if (Number.isNaN(v)) { e.target.value = String(item.quantity); return; } const max = Math.max(1, item.product.stock || 99); updateQty(item.product.id, Math.min(max, Math.max(1, v))); }}
                            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                            aria-label="Quantity — type a number"
                            className="w-8 text-center text-xs font-semibold bg-transparent border-x border-gray-200 py-1.5 focus:outline-none focus:ring-1 focus:ring-luxe-gold/40" />
                          <button type="button" onClick={() => updateQty(item.product.id, item.quantity + 1)} aria-label="Increase quantity" className="p-2.5 hover:text-luxe-gold transition-colors"><Plus strokeWidth={1.5} size={13} /></button>
                        </div>
                        <button type="button" onClick={() => removeFromCart(item.product.id)} aria-label="Remove item" className="p-2.5 text-gray-500 hover:text-red-500 transition-colors"><Trash01 strokeWidth={1.5} size={15} /></button>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-luxe-black shrink-0">${(pr * item.quantity).toFixed(2)}</p>
                  </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="border-t border-gray-100 px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-semibold text-luxe-black">${sub.toFixed(2)}</span></div>
                  {discount > 0 && <div className="flex justify-between"><span className="text-gray-500">Coupon ({coupon?.code})</span><span className="font-semibold text-green-600">−${discount.toFixed(2)}</span></div>}
                  <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className={`font-semibold ${sh === 0 ? 'text-green-600' : 'text-luxe-black'}`}>{sh === 0 ? 'FREE' : `$${sh.toFixed(2)}`}</span></div>
                  <div className="flex justify-between pt-2 border-t border-gray-100 text-base"><span className="font-semibold text-luxe-black">Total</span><span className="font-bold text-luxe-black">${tot.toFixed(2)}</span></div>
                </div>
                <button onClick={checkout} className="w-full py-3.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-xl transition-colors uppercase text-xs tracking-wider flex items-center justify-center gap-2 shadow-gold">
                  <Lock01 strokeWidth={1.5} size={14} /> Proceed to Checkout
                </button>
                <button onClick={() => { closeCart(); nav('/cart'); }} className="w-full py-2.5 text-xs text-gray-500 hover:text-luxe-black transition-colors">
                  View Full Cart
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}

function CartPage() {
  const { cart, updateQty, removeFromCart, freeShippingEnabled, freeShippingThreshold } = useApp(); const nav = useNavigate();
  const sub = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const sh = freeShippingEnabled && sub >= freeShippingThreshold ? 0 : 4.99;
  const tot = sub + sh;
  const remaining = freeShippingEnabled ? freeShippingThreshold - sub : 0;

  if (cart.length === 0) return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center mb-4"><ShoppingBag01 strokeWidth={1.5} size={28} className="text-luxe-gold" /></div>
        <h1 className="font-serif text-2xl font-bold text-luxe-black mb-2">Your cart is empty</h1>
        <p className="text-luxe-gray text-sm mb-6">Discover handpicked pieces for your wardrobe.</p>
        <Link to="/shop" className="btn-glow inline-block px-6 py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-full text-sm transition-colors">Shop Now</Link>
      </div>
    </div>
  );

  return (
    <div className="py-12 bg-luxe-cream min-h-screen">
      <div className="max-w-5xl mx-auto px-4">
        <p className="eyebrow mb-2">Your Selection</p>
        <h1 className="font-serif text-3xl font-bold text-luxe-black mb-8">Shopping Cart</h1>
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Items */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-luxe-silver/70 shadow-sm divide-y divide-luxe-silver/60">
            {cart.map(i => {
              const img = (Array.isArray(i.product.images) && i.product.images[0]) || LUXEDGE_IMAGE_FALLBACK;
              return (
              <div key={i.product.id} className="flex gap-4 p-5">
                <img src={img} alt={i.product.name || 'Product'} onError={onImageError} className="w-20 h-20 object-cover rounded-xl border border-luxe-silver/60" />
                <div className="flex-1 min-w-0">
                  <Link to={productPath(i.product)} className="font-semibold text-luxe-black hover:text-luxe-gold-dark transition-colors line-clamp-1">{i.product.name}</Link>
                  <p className="text-luxe-gray text-xs mt-0.5">{i.product.category}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center gap-0.5 bg-luxe-cream border border-luxe-silver rounded-lg">
                      <button type="button" onClick={() => updateQty(i.product.id, i.quantity - 1)} aria-label="Decrease quantity" className="p-2.5 hover:text-luxe-gold transition-colors"><Minus strokeWidth={1.5} size={14} /></button>
                      <input type="text" inputMode="numeric" defaultValue={i.quantity} key={i.quantity}
                        onBlur={(e) => { const v = parseInt(e.target.value, 10); if (Number.isNaN(v)) { e.target.value = String(i.quantity); return; } const max = Math.max(1, i.product.stock || 99); updateQty(i.product.id, Math.min(max, Math.max(1, v))); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                        aria-label="Quantity — type a number"
                        className="w-9 text-center text-xs font-semibold bg-transparent border-x border-luxe-silver py-2 focus:outline-none focus:ring-1 focus:ring-luxe-gold/40" />
                      <button type="button" onClick={() => updateQty(i.product.id, i.quantity + 1)} aria-label="Increase quantity" className="p-2.5 hover:text-luxe-gold transition-colors"><Plus strokeWidth={1.5} size={14} /></button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(i.product.id)} aria-label="Remove item" className="p-2.5 text-luxe-gray hover:text-luxe-red transition-colors"><Trash01 strokeWidth={1.5} size={16} /></button>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-luxe-black">${((i.product.price || 0) * i.quantity).toFixed(2)}</p>
                  <p className="text-xs text-luxe-gray">${(i.product.price || 0).toFixed(2)} each</p>
                </div>
              </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="h-fit lg:sticky lg:top-[8.5rem] bg-white rounded-2xl border border-luxe-silver/70 shadow-sm p-6">
            <h2 className="font-serif text-lg font-bold text-luxe-black mb-5">Order Summary</h2>
            {freeShippingEnabled && sub < freeShippingThreshold && (
              <div className="rounded-xl bg-luxe-gold-soft/70 border border-luxe-gold/20 px-4 py-3 mb-5">
                <p className="text-[11px] text-luxe-gray">Add <span className="font-bold text-luxe-gold-dark">${remaining.toFixed(2)}</span> more for free shipping</p>
                <div className="mt-2 h-1.5 bg-white rounded-full overflow-hidden">
                  <div className="h-full bg-luxe-gold rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (sub / freeShippingThreshold) * 100)}%` }} />
                </div>
              </div>
            )}
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between"><span className="text-luxe-gray">Subtotal</span><span className="font-medium text-luxe-black">${sub.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-luxe-gray">Shipping</span><span className={`font-medium ${sh === 0 ? 'text-luxe-success' : 'text-luxe-black'}`}>{sh === 0 ? 'FREE' : `$${sh.toFixed(2)}`}</span></div>
              <div className="flex justify-between text-lg font-bold pt-3 border-t border-luxe-silver/70"><span className="text-luxe-black">Total</span><span className="text-luxe-black">${tot.toFixed(2)}</span></div>
            </div>
            <button onClick={() => nav('/checkout')} className="mt-5 w-full py-3.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-xl text-sm transition-colors shadow-gold flex items-center justify-center gap-2">
              <Lock01 strokeWidth={1.5} size={14} /> Proceed to Checkout
            </button>
            <Link to="/shop" className="mt-3 block w-full py-2.5 text-center text-xs text-luxe-gray hover:text-luxe-gold transition-colors">Continue Shopping</Link>
            {/* Delivery reassurance — concise, honest (rates shown at checkout). */}
            <div className="mt-4 pt-4 border-t border-luxe-silver/60 text-[11px] text-luxe-gray space-y-1.5">
              <p className="flex items-center gap-1.5"><Truck01 strokeWidth={1.5} size={13} className="text-luxe-gold shrink-0" /> Delivery options and live rates shown at checkout</p>
              <Link to={NAV_PATHS.returns} className="flex items-center gap-1.5 hover:text-luxe-gold transition-colors"><RefreshCcw01 strokeWidth={1.5} size={13} className="text-luxe-gold shrink-0" /> Easy returns — see our return policy</Link>
              <p className="flex items-center gap-1.5"><Lock01 strokeWidth={1.5} size={13} className="text-luxe-gold shrink-0" /> Secure checkout — card details never stored</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// GA4 purchase — the cart is cleared when the Stripe-hosted checkout returns,
// so we snapshot the order client-side at submit and fire a real `purchase`
// event once on the verified paid success page. `transaction_id` (order number
// or Stripe session id) lets GA4 de-duplicate if the page is ever revisited.
// ============================================================================
const firedPurchases = new Set<string>();
/**
 * Fire the GA4 purchase for a verified paid checkout return. `order.total` is
 * stored in dollars while Stripe's `session.amountTotal` is in cents — both
 * are normalized to dollars for the event `value` (the final charged total).
 */
function firePurchaseEvent(r: CheckoutSessionStatus): void {
  const orderDollars = typeof r.order?.total === 'number' ? r.order.total : null;
  const sessionDollars = r.session?.amountTotal != null ? r.session.amountTotal / 100 : null;
  const items: never[] = [];
  trackEvent('purchase', {
    transaction_id: r.order?.orderNumber || r.session?.id || '',
    value: orderDollars ?? sessionDollars ?? 0,
    currency: r.order?.currency || r.session?.currency || 'USD',
    ...(items.length ? { items } : {}),
    ...utmParams(),
  });
}


// ============================================================================
// PAYMENT RESULT (real status from Stripe — never a fake success)
//
// Two flows land here:
//   • legacy hosted-checkout: /checkout/success?session_id=cs_…
//   • on-site PaymentElement: /checkout/success?source=onsite&intent=pi_…&order=LX-…
// Both verify against the server/Stripe before showing success.
// ============================================================================
function CheckoutSuccessPage() {
  const { clearCart, removeCoupon } = useApp();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';
  const intentId = searchParams.get('intent') || '';
  const orderNumberParam = searchParams.get('order') || '';
  const onsite = searchParams.get('source') === 'onsite';
  const [status, setStatus] = useState<'loading' | 'paid' | 'unpaid' | 'error'>('loading');
  const [info, setInfo] = useState<{ orderNumber: string | null; total: number | null; currency: string | null; email: string | null }>({ orderNumber: null, total: null, currency: null, email: null });

  useEffect(() => {
    if (!onsite && !sessionId) { setStatus('error'); return; }
    let active = true;
    (async () => {
      try {
        if (onsite) {
          if (!intentId || !orderNumberParam) { setStatus('error'); return; }
          // Real verification — the server checks the PaymentIntent status and
          // promotes the pending order only when payment truly succeeded.
          const v = await verifyOnsitePaymentApi(orderNumberParam, intentId);
          if (!active) return;
          if (v.paid) {
            setInfo({ orderNumber: orderNumberParam, total: null, currency: null, email: null });
            setStatus('paid');
            clearCart(); removeCoupon();
            if (!firedPurchases.has(intentId)) {
              firedPurchases.add(intentId);
              // GA4 purchase — the on-site page already snapshots nothing;
              // fire a lightweight purchase keyed on the stable order number.
              trackEvent('purchase', { transaction_id: orderNumberParam, currency: 'USD', ...utmParams() });
            }
          } else {
            setStatus('unpaid');
          }
          return;
        }
        const r = await fetchCheckoutSessionStatus(sessionId);
        if (!active) return;
        // `order.total` is stored in dollars while Stripe's `amountTotal` is in
        // cents — normalize both to dollars for a consistent display/total.
        const orderDollars = typeof r.order?.total === 'number' ? r.order.total : null;
        const sessionDollars = r.session?.amountTotal != null ? r.session.amountTotal / 100 : null;
        setInfo({ orderNumber: r.order?.orderNumber ?? null, total: orderDollars ?? sessionDollars, currency: r.order?.currency ?? r.session?.currency ?? null, email: r.session?.customerEmail ?? null });
        setStatus(r.session?.paymentStatus === 'paid' ? 'paid' : 'unpaid');
        if (r.session?.paymentStatus === 'paid') {
          clearCart(); removeCoupon();
          if (!firedPurchases.has(sessionId)) {
            firedPurchases.add(sessionId);
            firePurchaseEvent(r);
          }
        }
      } catch {
        if (active) setStatus('error');
      }
    })();
    return () => { active = false; };
  }, [onsite, sessionId, intentId, orderNumberParam, clearCart, removeCoupon]);

  if (status === 'loading') return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center">
        <Loading01 strokeWidth={1.5} size={36} className="text-luxe-gold animate-spin mx-auto mb-4" />
        <p className="text-sm text-luxe-gray">Verifying your payment with Stripe…</p>
      </div>
    </div>
  );

  if (status === 'error' || status === 'unpaid') {
    const unpaid = status === 'unpaid';
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6 ${unpaid ? 'bg-amber-100' : 'bg-gray-100'}`}>
            {unpaid ? <Clock strokeWidth={1.5} size={38} className="text-amber-500" /> : <AlertTriangle strokeWidth={1.5} size={38} className="text-gray-400" />}
          </div>
          <h1 className="font-serif text-2xl font-bold text-luxe-black mb-2">{unpaid ? 'Payment not completed' : 'Could not verify payment'}</h1>
          <p className="text-sm text-luxe-gray mb-6">{unpaid ? 'Your payment has not been completed yet. If you were charged, the order will be confirmed shortly.' : 'We could not confirm your payment status right now. Check your email for a receipt.'}</p>
          <div className="flex gap-3 justify-center">
            <Link to="/cart" className="px-6 py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-full text-sm transition-colors">Back to Cart</Link>
            <Link to="/shop" className="px-6 py-3 border border-gray-200 hover:bg-gray-50 font-semibold rounded-full text-sm">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle strokeWidth={1.5} size={40} className="text-green-600" /></div>
        <h1 className="font-serif text-2xl font-bold text-luxe-black mb-2">Thank you for your order!</h1>
        {info.orderNumber && <p className="text-gray-600 mb-1">Order <span className="font-mono font-semibold text-gray-800">{info.orderNumber}</span></p>}
        <p className="text-sm text-gray-400 mb-6">{info.email ? `A receipt is on its way to ${info.email}.` : 'Your payment was confirmed by Stripe.'}</p>
        <div className="flex gap-3 justify-center">
          <Link to="/orders" className="px-6 py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-full text-sm transition-colors">View Orders</Link>
          <Link to="/shop" className="px-6 py-3 border border-gray-200 hover:bg-gray-50 font-semibold rounded-full text-sm">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}

interface RealOrderRow { id: string; order_number: string; customer_email: string | null; total: number | null; currency: string | null; status: string; created_at: string; }

function OrdersPage() {
  const { user } = useApp();
  const nav = useNavigate();
  const [realOrders, setRealOrders] = useState<RealOrderRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { if (!user) nav('/login'); }, [user, nav]);
  // Real orders only: created server-side by the Stripe webhook. Buyers have
  // no customer-orders endpoint yet — the honest state is "No Orders Yet".
  useEffect(() => {
    if (!user) return;
    if (user.role !== 'admin') { setLoaded(true); return; }
    const token = getAccessToken();
    if (!token) { setLoaded(true); return; }
    fetch('/api/checkout?action=orders', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then((d: { orders?: RealOrderRow[] }) => setRealOrders(Array.isArray(d.orders) ? d.orders : []))
      .catch(() => setRealOrders([]))
      .finally(() => setLoaded(true));
  }, [user]);

  const empty = <div className="min-h-[60vh] flex items-center justify-center px-4"><div className="text-center"><div className="w-16 h-16 mx-auto rounded-full bg-luxe-gold-soft ring-1 ring-luxe-gold/20 flex items-center justify-center mb-4"><Package strokeWidth={1.5} size={28} className="text-luxe-gold" /></div><h1 className="font-serif text-2xl font-bold text-luxe-black mb-2">No Orders Yet</h1><p className="text-sm text-luxe-gray mb-6">When you place an order, it will appear here.</p><Link to="/shop" className="inline-block px-6 py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-bold rounded-full text-sm transition-colors">Shop Now</Link></div></div>;
  if (!user) return null;
  if (user.role !== 'admin') return empty;
  if (!loaded) return <div className="min-h-[60vh] flex items-center justify-center text-sm text-luxe-gray">Loading orders…</div>;
  if (realOrders.length === 0) return empty;
  return (
    <div className="py-12 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-serif font-bold mb-2">Orders</h1>
        <p className="text-sm text-luxe-gray mb-8">Real payment records persisted by the Stripe webhook.</p>
        {realOrders.map(o => (
          <div key={o.id} className="bg-white rounded-xl border p-6 mb-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between mb-4">
              <div className="min-w-0"><p className="font-semibold break-words">{o.order_number}</p><p className="text-sm text-gray-500">{new Date(o.created_at).toLocaleString()}</p></div>
              <span className="self-start shrink-0 px-3 py-1 bg-luxe-gold-soft text-luxe-gold-dark rounded-full text-sm capitalize">{o.status.replace('_', ' ')}</span>
            </div>
            <div className="pt-4 mt-4 border-t flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0 break-all font-semibold text-sm text-gray-500">{o.customer_email || '—'}</span>
              <span className="shrink-0 font-semibold">Total <span className="text-lg font-bold text-luxe-gold">${Number(o.total || 0).toFixed(2)}</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoginPage() {
  const [e, setE] = useState('');
  const [p, setP] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  // Recovery: ask the server to issue a one-time code. At $0 the only
  // deliverable address is the store owner's verified inbox, so the notice
  // repeats the server's own wording rather than promising a message to the
  // address typed in — the code is relayed by the owner from there.
  const [notice, setNotice] = useState('');
  const [recovering, setRecovering] = useState(false);
  const { login, guestLogin, cart } = useApp();
  const nav = useNavigate();

  const requestCode = async () => {
    setErr('');
    setNotice('');
    if (!e.trim()) { setErr('Enter your email address first and then tap “Forgot password?”'); return; }
    setRecovering(true);
    const result = await buyerRequestCode(e.trim());
    setRecovering(false);
    if (!result.ok) { setErr(result.message || 'Could not request a code. Please try again.'); return; }
    setNotice(result.message);
  };

  const sub = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const res = await login(e, p);
    if (res.message) { setErr(res.message); setLoading(false); return; }
    // Admin accounts go straight to the admin dashboard; customers go home.
    nav(useAuthStore.getState().isAdmin ? '/admin' : '/');
  };

  const asGuest = () => { guestLogin(); nav(cart.length ? '/checkout' : '/'); };

  return (
    <main id="main-content" className="min-h-screen relative flex items-center justify-center px-4 py-12 overflow-hidden bg-gradient-to-br from-luxe-light via-white to-white">
      {/* Ambient glows — soft emerald, light theme */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-luxe-gold/10 blur-[120px]" />
      <div className="absolute -bottom-40 -right-24 w-[28rem] h-[28rem] rounded-full bg-luxe-gold/10 blur-[140px]" />
      <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #1E4636 1px, transparent 0)', backgroundSize: '30px 30px' }} />

      <div className="relative w-full max-w-md animate-fade-in-up">
        {/* Logo — perfectly centered above card */}
        <div className="flex justify-center mb-7">
          <Link to="/" className="inline-flex items-center rounded-2xl overflow-hidden bg-[#0B2B22] border border-[#C5A880]/35 shadow-md px-3 py-1.5 group transition-transform duration-300 hover:scale-[1.02]" aria-label="Luxedge home">
            <img src="/luxedge-lockup.webp" alt="Luxedge — Premium USA Fashion" width={171} height={80} className="h-16 sm:h-[72px] w-auto object-contain" />
          </Link>
        </div>

        {/* Card — light glass */}
        <div className="bg-white rounded-3xl border border-luxe-silver p-8 shadow-[0_20px_60px_-20px_rgba(23,32,51,0.15)]">
          <h1 className="text-2xl font-bold text-luxe-black mb-1.5">Welcome Back</h1>
          <p className="text-sm text-gray-500 mb-8">Sign in to your account to continue</p>

          {err && <div className="mb-5 p-3 bg-sale-bg border border-sale/30 rounded-xl text-sale text-sm text-center animate-scale-in">{err}</div>}
          {notice && <div className="mb-5 p-3 bg-luxe-light border border-luxe-gold/30 rounded-xl text-luxe-black text-xs leading-relaxed animate-scale-in">{notice}</div>}
          {!isSupabaseConfigured() && (
            <div className="mb-5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs leading-relaxed">
              Account sign-in is not configured yet (Supabase env vars missing). You can still shop as a guest — no account needed.
            </div>
          )}

          <form onSubmit={sub} className="space-y-5">
            <div className="relative">
              <Mail01 strokeWidth={1.5} size={18} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="email" required aria-label="Email address" autoComplete="email" value={e} onChange={ev => setE(ev.target.value)} placeholder="Email address"
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-luxe-silver rounded-xl text-sm text-luxe-black placeholder-gray-500 focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20 transition-all" />
            </div>
            <div className="relative">
              <Lock01 strokeWidth={1.5} size={18} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type={showPw ? 'text' : 'password'} required aria-label="Password" autoComplete="current-password" value={p} onChange={ev => setP(ev.target.value)} placeholder="Password"
                className="w-full pl-12 pr-12 py-3.5 bg-white border border-luxe-silver rounded-xl text-sm text-luxe-black placeholder-gray-500 focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20 transition-all" />
              <button type="button" aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-luxe-gold transition-colors">
                {showPw ? <EyeOff strokeWidth={1.5} size={18} /> : <Eye strokeWidth={1.5} size={18} />}
              </button>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-gray-600">
                <input type="checkbox" className="w-4 h-4 rounded border-gray-300 accent-luxe-gold" defaultChecked />
                Remember me
              </label>
              <button type="button" onClick={requestCode} disabled={recovering} className="text-luxe-gold hover:text-luxe-gold-dark transition-colors disabled:opacity-60">
                {recovering ? 'Requesting code…' : 'Forgot password?'}
              </button>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 shadow-gold">
              {loading ? <Loading01 strokeWidth={1.5} size={18} className="animate-spin" /> : <>{'Sign In'}<ArrowRight strokeWidth={1.5} size={16} /></>}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-luxe-silver" />
            <span className="text-[11px] uppercase tracking-widest text-gray-400">or continue as</span>
            <div className="flex-1 h-px bg-luxe-silver" />
          </div>

          {/* Guest Login */}
          <button onClick={asGuest}
            className="w-full py-3.5 border border-luxe-silver hover:border-luxe-gold/60 bg-luxe-cream hover:bg-luxe-light text-luxe-black font-semibold rounded-xl transition-all flex flex-wrap items-center justify-center gap-2 group">
            <UserIcon strokeWidth={1.5} size={16} className="text-luxe-gold" />
            Continue as Guest
            <span className="text-[10px] uppercase tracking-wider text-gray-400 group-hover:text-luxe-gold transition-colors">No account needed</span>
          </button>

          <p className="mt-5 text-center text-sm text-gray-500">
            No account?{' '}
            <Link to="/signup" className="text-luxe-gold font-semibold hover:text-luxe-gold-dark transition-colors">Create one</Link>
          </p>

          {/* Go to store — browse without an account */}
          <Link to="/shop"
            className="mt-4 w-full py-2.5 rounded-xl border border-luxe-silver bg-white hover:bg-luxe-cream hover:border-luxe-gold/50 text-gray-600 hover:text-luxe-gold text-sm font-medium transition-all flex items-center justify-center gap-2">
            <ShoppingBag01 strokeWidth={1.5} size={15} className="text-luxe-gold" />
            Go to store
          </Link>
        </div>

        {/* Trust line */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-gray-500">
          <span className="flex items-center gap-1.5"><ShieldTick strokeWidth={1.5} size={13} className="text-luxe-gold" /> Clear checkout terms</span>
          <span className="flex items-center gap-1.5"><Truck01 strokeWidth={1.5} size={13} className="text-luxe-gold" /> Shipping shown at checkout</span>
          <Link to={NAV_PATHS.returns} className="flex items-center gap-1.5 hover:text-luxe-gold transition-colors"><RefreshCcw01 strokeWidth={1.5} size={13} className="text-luxe-gold" /> Easy returns — see our return policy</Link>
        </div>

        {/* Admin link */}
        <p className="mt-6 text-center text-xs text-gray-500">
          Admin? <Link to="/admin/login" className="text-luxe-gold/80 hover:text-luxe-gold transition-colors">Go to Admin Login</Link>
        </p>
      </div>
    </main>
  );
}

function SignupPage() {
  const [n, setN] = useState('');
  const [e, setE] = useState('');
  const [p, setP] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useApp();
  const nav = useNavigate();

  const sub = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setErr('');
    setLoading(true);
    const errMsg = await signup(n, e, p);
    if (errMsg) { setErr(errMsg); setLoading(false); return; }
    nav('/');
  };

  return (
    <main id="main-content" className="min-h-screen relative flex items-center justify-center px-4 py-12 overflow-hidden bg-gradient-to-br from-luxe-light via-white to-white">
      {/* Ambient glows — soft emerald, light theme */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-luxe-gold/10 blur-[120px]" />
      <div className="absolute -bottom-40 -right-24 w-[28rem] h-[28rem] rounded-full bg-luxe-gold/10 blur-[140px]" />
      <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #1E4636 1px, transparent 0)', backgroundSize: '30px 30px' }} />

      <div className="relative w-full max-w-md animate-fade-in-up">
        {/* Logo — perfectly centered above card */}
        <div className="flex justify-center mb-7">
          <Link to="/" className="inline-flex items-center rounded-2xl overflow-hidden bg-[#0B2B22] border border-[#C5A880]/35 shadow-md px-3 py-1.5 group transition-transform duration-300 hover:scale-[1.02]" aria-label="Luxedge home">
            <img src="/luxedge-lockup.webp" alt="Luxedge — Premium USA Fashion" width={171} height={80} className="h-16 sm:h-[72px] w-auto object-contain" />
          </Link>
        </div>

        {/* Card — light glass */}
        <div className="bg-white rounded-3xl border border-luxe-silver p-8 shadow-[0_20px_60px_-20px_rgba(23,32,51,0.15)]">
          <h1 className="text-2xl font-bold text-luxe-black mb-1.5">Join Luxedge</h1>
          <p className="text-sm text-gray-500 mb-8">Create your account to start shopping</p>

          {err && <div className="mb-5 p-3 bg-sale-bg border border-sale/30 rounded-xl text-sale text-sm text-center animate-scale-in">{err}</div>}
          {!isSupabaseConfigured() && (
            <div className="mb-5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs leading-relaxed">
              Account creation is not configured yet (Supabase env vars missing). You can still shop as a guest — no account needed.
            </div>
          )}

          <form onSubmit={sub} className="space-y-5">
            <div className="relative">
              <UserIcon strokeWidth={1.5} size={18} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="text" required aria-label="Full Name" autoComplete="name" value={n} onChange={ev => setN(ev.target.value)} placeholder="Full Name"
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-luxe-silver rounded-xl text-sm text-luxe-black placeholder-gray-500 focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20 transition-all" />
            </div>
            <div className="relative">
              <Mail01 strokeWidth={1.5} size={18} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type="email" required aria-label="Email address" autoComplete="email" value={e} onChange={ev => setE(ev.target.value)} placeholder="Email address"
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-luxe-silver rounded-xl text-sm text-luxe-black placeholder-gray-500 focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20 transition-all" />
            </div>
            <div className="relative">
              <Lock01 strokeWidth={1.5} size={18} aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input type={showPw ? 'text' : 'password'} required aria-label="Password (at least 10 characters)" autoComplete="new-password" value={p} onChange={ev => setP(ev.target.value)} placeholder="Password (10+ characters)" minLength={10}
                className="w-full pl-12 pr-12 py-3.5 bg-white border border-luxe-silver rounded-xl text-sm text-luxe-black placeholder-gray-500 focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20 transition-all" />
              <button type="button" aria-label={showPw ? 'Hide password' : 'Show password'} onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-luxe-gold transition-colors">
                {showPw ? <EyeOff strokeWidth={1.5} size={18} /> : <Eye strokeWidth={1.5} size={18} />}
              </button>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 shadow-gold">
              {loading ? <Loading01 strokeWidth={1.5} size={18} className="animate-spin" /> : <>{'Create Account'}<ArrowRight strokeWidth={1.5} size={16} /></>}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-500">
            Have an account?{' '}
            <Link to="/login" className="text-luxe-gold font-semibold hover:text-luxe-gold-dark transition-colors">Sign In</Link>
          </p>

          {/* Go to store — browse without an account */}
          <Link to="/shop"
            className="mt-4 w-full py-2.5 rounded-xl border border-luxe-silver bg-white hover:bg-luxe-cream hover:border-luxe-gold/50 text-gray-600 hover:text-luxe-gold text-sm font-medium transition-all flex items-center justify-center gap-2">
            <ShoppingBag01 strokeWidth={1.5} size={15} className="text-luxe-gold" />
            Go to store
          </Link>
        </div>

        {/* Trust line */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-gray-500">
          <span className="flex items-center gap-1.5"><ShieldTick strokeWidth={1.5} size={13} className="text-luxe-gold" /> Clear checkout terms</span>
          <span className="flex items-center gap-1.5"><Truck01 strokeWidth={1.5} size={13} className="text-luxe-gold" /> Shipping shown at checkout</span>
          <Link to={NAV_PATHS.returns} className="flex items-center gap-1.5 hover:text-luxe-gold transition-colors"><RefreshCcw01 strokeWidth={1.5} size={13} className="text-luxe-gold" /> Easy returns — see our return policy</Link>
        </div>
      </div>
    </main>
  );
}

function AdminLoginPage() {
  const [e, setE] = useState('');
  const [p, setP] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  // 'activate' = redeem a one-time code and choose a password. 'forgot' = ask
  // the server to issue one. At $0 the only deliverable address is the store
  // owner's verified inbox, so the code is emailed there and the form says so
  // plainly instead of implying a message went to the address you typed.
  const [mode, setMode] = useState<'login' | 'activate' | 'forgot'>('login');
  const [code, setCode] = useState('');
  const [newPass, setNewPass] = useState('');
  // Success text from the server (never a guess made up on the client).
  const [notice, setNotice] = useState('');
  const { login } = useApp();
  const nav = useNavigate();

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setErr('');
    setLoading(true);
    const res = await login(e, p, true);
    setLoading(false);
    if (res.message) {
      setErr(res.message);
      // The server told us this account has not chosen a password yet: reveal
      // the one-time activation-code form instead of leaving a dead end.
      if (res.code === 'ACTIVATION_REQUIRED') setMode('activate');
      return;
    }
    nav('/admin');
  };

  const handleForgot = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setErr('');
    setNotice('');
    if (!e.trim()) { setErr('Please enter the email address of the admin account.'); return; }
    setLoading(true);
    const result = await buyerRequestCode(e.trim());
    setLoading(false);
    if (!result.ok) { setErr(result.message || 'Could not request a code. Please try again.'); return; }
    setNotice(result.message);
    // Straight into the redemption form: the next step is always to type the
    // code, whether it was emailed automatically or must be relayed by hand.
    setMode('activate');
  };

  const handleActivate = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setErr('');
    if (!code.trim()) { setErr('Please enter the one-time code.'); return; }
    if (newPass.length < 10) { setErr('Your password must be at least 10 characters.'); return; }
    setLoading(true);
    const result = await buyerActivate(e.trim(), code.trim(), newPass);
    if (!result.ok) {
      setLoading(false);
      setErr(result.message || 'Activation failed. Please check the code and try again.');
      return;
    }
    // The account now has a password: sign in with it and enter the console.
    const res = await login(e, newPass, true);
    setLoading(false);
    if (res.message) { setErr(res.message); return; }
    nav('/admin');
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#0F231B] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 border border-[#1E4636]/10">
        <div className="flex flex-col items-center justify-center mb-6 text-center">
          <Link to="/" className="inline-flex items-center mb-4 rounded-2xl overflow-hidden bg-[#0B2B22] border border-[#C5A880]/35 px-2.5 py-1 group transition-transform duration-300 hover:scale-[1.02]" aria-label="Luxedge home">
            <img src="/luxedge-lockup.webp" alt="Luxedge — Premium USA Fashion" width={150} height={70} className="h-14 w-auto object-contain" />
          </Link>
          <h1 className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF3EE] text-[#1E4636] text-xs font-semibold mb-1 font-sans">
            <ShieldTick strokeWidth={1.5} size={15} />
            <span>Admin Console</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">Authorized store management access</p>
        </div>

        {err && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            <AlertTriangle strokeWidth={1.5} size={16} />{err}
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-2 p-3 mb-4 bg-[#EBF3EE] border border-[#1E4636]/20 rounded-lg text-[#1E4636] text-xs leading-relaxed">
            <Mail01 strokeWidth={1.5} size={16} className="mt-0.5 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {mode === 'forgot' ? (
          <form onSubmit={handleForgot} className="space-y-4">
            <div className="p-3 bg-[#EBF3EE] border border-[#1E4636]/10 rounded-xl text-[#1E4636] text-xs leading-relaxed">
              Enter the admin email and we will issue a fresh one-time code to the store owner&apos;s verified recovery inbox — then enter it on the next screen with a new password. Requests are rate limited, and the code works once and expires after 14 days.
            </div>
            <div>
              <label htmlFor="admin-forgot-email" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Email</label>
              <input id="admin-forgot-email" type="email" placeholder="Enter admin email" value={e} onChange={ev => setE(ev.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20" required />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-gold disabled:opacity-70">
              {loading ? <Loading01 strokeWidth={1.5} size={16} className="animate-spin" /> : <Mail01 strokeWidth={1.5} size={16} />} {loading ? 'Requesting…' : 'Send me a one-time code'}
            </button>
            <button type="button" onClick={() => { setMode('login'); setErr(''); setNotice(''); }} className="w-full text-center text-xs text-gray-500 hover:text-gray-700">
              ← Back to sign in
            </button>
          </form>
        ) : mode === 'activate' ? (
          <form onSubmit={handleActivate} className="space-y-4">
            <div className="p-3 bg-[#EBF3EE] border border-[#1E4636]/10 rounded-xl text-[#1E4636] text-xs leading-relaxed">
              Enter the one-time recovery code issued for this account, then choose a new password. The code works once and expires after 14 days. If you have not requested one yet, go back and use <span className="font-semibold">Send me a one-time code</span>.
            </div>
            <div>
              <label htmlFor="admin-act-email" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Email</label>
              <input id="admin-act-email" type="email" placeholder="Enter admin email" value={e} onChange={ev => setE(ev.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20" required />
            </div>
            <div>
              <label htmlFor="admin-act-code" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Activation code</label>
              <input id="admin-act-code" type="text" placeholder="XXXX-XXXX-XX" value={code} onChange={ev => setCode(ev.target.value)} autoComplete="one-time-code" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm uppercase tracking-widest focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20" required />
            </div>
            <div>
              <label htmlFor="admin-act-pass" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">New password</label>
              <input id="admin-act-pass" type="password" placeholder="At least 10 characters" value={newPass} onChange={ev => setNewPass(ev.target.value)} minLength={10} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20" required />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-gold disabled:opacity-70">
              {loading ? <Loading01 strokeWidth={1.5} size={16} className="animate-spin" /> : <Lock01 strokeWidth={1.5} size={16} />} {loading ? 'Activating…' : 'Activate & sign in'}
            </button>
            <button type="button" onClick={() => { setMode('login'); setErr(''); setNotice(''); }} className="w-full text-center text-xs text-gray-500 hover:text-gray-700">
              ← Back to sign in
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-login-email" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Email</label>
              <input id="admin-login-email" type="email" placeholder="Enter admin email" value={e} onChange={ev => setE(ev.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20" required />
            </div>
            <div>
              <label htmlFor="admin-login-pass" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Password</label>
              <input id="admin-login-pass" type="password" placeholder="Enter password" value={p} onChange={ev => setP(ev.target.value)} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold focus:ring-2 focus:ring-luxe-gold/20" required />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-gold disabled:opacity-70">
              {loading ? <Loading01 strokeWidth={1.5} size={16} className="animate-spin" /> : <Lock01 strokeWidth={1.5} size={16} />} {loading ? 'Signing in…' : 'Access Dashboard'}
            </button>
            <div className="flex items-center justify-between gap-3 text-xs">
              <button type="button" onClick={() => { setMode('forgot'); setErr(''); setNotice(''); }} className="text-[#1E4636] hover:text-luxe-gold font-semibold">
                Forgot password?
              </button>
              <button type="button" onClick={() => { setMode('activate'); setErr(''); setNotice(''); }} className="text-gray-500 hover:text-gray-700">
                Have an activation code? Use it →
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 flex items-center gap-2 text-xs text-gray-500 justify-center">
          <ShieldTick strokeWidth={1.5} size={12} /> Protected admin area
        </div>

        <Link to="/" className="block text-center text-sm text-gray-500 mt-4 hover:text-gray-700">← Back to Store</Link>
      </div>
    </main>
  );
}

// ============================================================================
// LEGAL + SUPPORT + BRAND PAGES
// ============================================================================
function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="bg-gray-50 min-h-screen">
      <section className="bg-gradient-to-b from-luxe-light to-white border-b border-luxe-silver/60 py-12"><div className="max-w-4xl mx-auto px-4 text-center"><h1 className="font-serif text-3xl sm:text-4xl font-bold text-luxe-black">{title}</h1></div></section>
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border p-6 sm:p-10">
          <p className="text-xs text-gray-400 mb-8">Last updated: {updated}</p>
          <div className="space-y-8 text-sm text-gray-600 leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}
function LS({ t, children }: { t: string; children: ReactNode }) { return <div><h2 className="text-base font-bold text-gray-900 mb-2">{t}</h2>{children}</div>; }

function AboutPage() {
  return (<div>
    <section className="bg-gradient-to-b from-luxe-light to-white border-b border-gray-100 py-16"><div className="max-w-4xl mx-auto px-4 text-center">
      <p className="text-luxe-gold text-xs font-semibold uppercase tracking-wider mb-3">About</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-luxe-black mb-3">About Luxedge</h1>
      <p className="text-gray-500 max-w-xl mx-auto">{ABOUT_QUOTE}</p>
    </div></section>
    <section className="py-14"><div className="max-w-3xl mx-auto px-4 space-y-6">
      <p className="text-lg text-gray-700 leading-relaxed">{ABOUT_LEAD}</p>
      {ABOUT_SECTIONS.map((s) => (
        <Fragment key={s.title}>
          <h2 className="text-xl font-bold text-gray-900 pt-4">{s.title}</h2>
          <p className="text-gray-600 leading-relaxed">{s.body}</p>
        </Fragment>
      ))}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-10 pt-8 border-t">
        {[{v:'Eligible',l:'Shipping Options'},{v:'30-Day',l:'Return Requests'},{v:'1-3 days',l:'Order Processing'},{v:'Mon–Fri',l:'Support 9AM–6PM CT'}].map((s,i)=>
          <div key={i} className="text-center"><p className="text-2xl font-bold text-luxe-gold">{s.v}</p><p className="text-xs text-gray-500 mt-1">{s.l}</p></div>
        )}
      </div>
    </div></section>
  </div>);
}

function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated={POLICY_LAST_UPDATED['/privacy']}>
      {/* Same PRIVACY_SECTIONS the worker pre-renders (src/content/policies.ts),
          so the crawl HTML and the hydrated page cannot publish different terms.
          policy-source.test.ts pins the parity. */}
      {PRIVACY_SECTIONS.map((s) => (
        <LS key={s.title} t={s.title}>
          {s.body.split('\n').map((line, i) => (<p key={i} className={i ? 'mt-2' : undefined}>{line}</p>))}
        </LS>
      ))}
    </LegalPage>
  );
}
function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated={POLICY_LAST_UPDATED['/terms']}>
      {/* Same TERMS_SECTIONS the worker pre-renders (src/content/policies.ts). */}
      {TERMS_SECTIONS.map((s) => (
        <LS key={s.title} t={s.title}>
          {s.body.split('\n').map((line, i) => (<p key={i} className={i ? 'mt-2' : undefined}>{line}</p>))}
        </LS>
      ))}
    </LegalPage>
  );
}
function ReturnsPage() {
  return (
    <LegalPage title="Returns & Replacement Policy" updated={POLICY_LAST_UPDATED['/returns']}>
      {/* Same RETURNS_SECTIONS the worker pre-renders (src/content/policies.ts). */}
      {RETURNS_SECTIONS.map((s) => (
        <LS key={s.title} t={s.title}>
          {s.body.split('\n').map((line, i) => (<p key={i} className={i ? 'mt-2' : undefined}>{line}</p>))}
        </LS>
      ))}
    </LegalPage>
  );
}
function ShippingPolicyPage() {
  return (
    <LegalPage title="Shipping Policy" updated={POLICY_LAST_UPDATED['/shipping-policy']}>
      {/* Rendered from the same SHIPPING_SECTIONS the worker pre-renders, so the
          crawl HTML and the hydrated page cannot drift apart. The table and the
          in-page links below are the only React-only extras; a parity test keeps
          the two section lists identical. */}
      {SHIPPING_SECTIONS.map((s) => (
        <LS key={s.title} t={s.title}>
          {s.body.split('\n').map((line, i) => (<p key={i} className={i ? 'mt-2' : undefined}>{line}</p>))}
          {s.title === 'Shipping Methods & Times' && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead><tr className="bg-gray-50"><th className="text-left px-4 py-2 border">Method</th><th className="text-left px-4 py-2 border">Estimated Delivery</th><th className="text-left px-4 py-2 border">Cost</th></tr></thead>
                <tbody><tr><td className="px-4 py-2 border">Available shipping option</td><td className="px-4 py-2 border">Shown per product and at checkout</td><td className="px-4 py-2 border">Shown at checkout</td></tr></tbody>
              </table>
              <p className="mt-2 text-sm text-gray-500">The shipping charge shown immediately before you pay is the amount that applies.</p>
            </div>
          )}
          {s.title === 'Order Tracking' && (
            <p className="mt-2">Check it any time on the <Link to="/orders" className="text-luxe-gold hover:underline">Track Order</Link> page.</p>
          )}
          {s.title === 'Related Information' && (
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><Link to="/returns" className="text-luxe-gold hover:underline">Returns &amp; Refunds</Link> — damaged, defective, or incorrect items.</li>
              <li><Link to="/faq" className="text-luxe-gold hover:underline">Frequently Asked Questions</Link> — delivery, tracking, and order questions.</li>
              <li><Link to="/contact" className="text-luxe-gold hover:underline">Contact Us</Link> — hello@luxedge.us or (440) 941-8002.</li>
            </ul>
          )}
        </LS>
      ))}
    </LegalPage>
  );
}

/**
 * Visitor-facing sitemap.
 *
 * The footer used to link straight to /sitemap.xml, so the "Sitemap" link dumped
 * raw XML into the browser. This page is the readable version: the same four
 * groups the worker pre-renders and the same URL set the XML feed publishes, so
 * a person browsing here sees exactly what we ask search engines to index.
 */
function SitemapPage() {
  const { products, categories, blogs } = useApp();
  const pageLinks: { to: string; label: string }[] = [
    { to: '/', label: 'Home' },
    { to: '/shop', label: 'Shop all products' },
    { to: '/blog', label: 'Guides & articles' },
    { to: '/about', label: 'About Luxedge' },
    { to: '/contact', label: 'Contact us' },
    { to: '/faq', label: 'Frequently asked questions' },
    { to: '/shipping-policy', label: 'Shipping policy' },
    { to: '/returns', label: 'Returns & refunds' },
    { to: '/copyright', label: 'Copyright & DMCA' },
    { to: '/editorial-policy', label: 'Editorial policy' },
    { to: '/disclaimer', label: 'Disclaimer' },
    { to: '/privacy', label: 'Privacy policy' },
    { to: '/terms', label: 'Terms of service' },
    { to: '/careers', label: 'Careers at Luxedge' },
    // Kept in step with STATIC_ROUTES in worker/sitemap.ts (which also drives
    // the XML feed). Listing this page here too is what stops the pre-rendered
    // crawl body and the hydrated page from advertising different link sets.
    { to: '/sitemap', label: 'Sitemap' },
  ];
  // Held and unpublished records are excluded here exactly as they are from the
  // XML feed — a sitemap must never advertise a URL that returns 404.
  const groups: { title: string; links: { to: string; label: string }[] }[] = [
    { title: 'Main pages', links: pageLinks },
    {
      title: 'Shop by category',
      links: categories.filter((c) => c.isActive).map((c) => ({ to: `/category/${c.slug || slugOf(c.name)}`, label: c.name })),
    },
    {
      title: 'Guides & articles',
      links: blogs.filter((b) => b.status === 'published' && !isHeldBlog(b.slug)).map((b) => ({ to: `/blog/${b.slug}`, label: b.title })),
    },
    {
      title: 'Products',
      links: products.map((p) => ({ to: `/product/${p.slug || p.id}`, label: p.name })),
    },
  ].filter((g) => g.links.length > 0);
  const total = groups.reduce((n, g) => n + g.links.length, 0);
  return (
    <div className="bg-gray-50 min-h-screen">
      <section className="bg-gradient-to-b from-luxe-light to-white border-b border-luxe-silver/60 py-12">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-luxe-black">Sitemap</h1>
          <p className="text-gray-500 mt-3 max-w-2xl mx-auto text-sm">
            Every page we currently publish, in one place — {total} links across the storefront, our care guides, categories and products. This is the same list our{' '}
            <a href="/sitemap.xml" className="text-luxe-gold hover:underline">XML sitemap</a> gives search engines.
          </p>
        </div>
      </section>
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        {groups.map((g) => (
          <section key={g.title} className="bg-white rounded-2xl border p-6 sm:p-8">
            <h2 className="font-serif text-xl font-bold text-luxe-black mb-4">
              {g.title} <span className="text-sm font-normal text-gray-400">({g.links.length})</span>
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1">
              {g.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-gray-600 hover:text-luxe-gold transition-colors break-words">{l.label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-sm text-gray-500 text-center">
          Looking for something specific? Try <Link to="/shop" className="text-luxe-gold hover:underline">searching the shop</Link> or <Link to="/contact" className="text-luxe-gold hover:underline">contacting us</Link>.
        </p>
      </div>
    </div>
  );
}

/** Rendered from the same COPYRIGHT_SECTIONS the worker pre-renders, so the
 * crawl HTML and the hydrated page cannot drift apart. */
function CopyrightPage() {
  return (
    <LegalPage title="Copyright & DMCA" updated={POLICY_LAST_UPDATED['/copyright']}>
      {COPYRIGHT_SECTIONS.map((s) => (
        <LS key={s.title} t={s.title}>
          {s.body.split('\n').map((line, i) => (<p key={i} className={i ? 'mt-2' : undefined}>{line}</p>))}
        </LS>
      ))}
    </LegalPage>
  );
}

/** Rendered from the same EDITORIAL_SECTIONS the worker pre-renders. */
function EditorialPolicyPage() {
  return (
    <LegalPage title="Editorial Policy" updated={POLICY_LAST_UPDATED['/editorial-policy']}>
      {EDITORIAL_SECTIONS.map((s) => (
        <LS key={s.title} t={s.title}>
          {s.body.split('\n').map((line, i) => (<p key={i} className={i ? 'mt-2' : undefined}>{line}</p>))}
        </LS>
      ))}
    </LegalPage>
  );
}

/** Rendered from the same DISCLAIMER_SECTIONS the worker pre-renders. */
function DisclaimerPage() {
  return (
    <LegalPage title="Disclaimer" updated={POLICY_LAST_UPDATED['/disclaimer']}>
      {DISCLAIMER_SECTIONS.map((s) => (
        <LS key={s.title} t={s.title}>
          {s.body.split('\n').map((line, i) => (<p key={i} className={i ? 'mt-2' : undefined}>{line}</p>))}
        </LS>
      ))}
    </LegalPage>
  );
}

function FAQPage() {
  // The questions come from src/content/policies.ts (FAQ_DATA) through
  // FaqContent. The hand-maintained second copy that used to sit here was
  // deleted rather than synced: it told visitors payment was unavailable while
  // the crawl HTML told Google it was "handled by the configured third-party
  // provider", and nothing kept the two in step.
  return (
    <div className="bg-gray-50 min-h-screen">
      <section className="bg-gradient-to-b from-luxe-light to-white border-b border-luxe-silver/60 py-12"><div className="max-w-4xl mx-auto px-4 text-center"><h1 className="font-serif text-3xl sm:text-4xl font-bold text-luxe-black mb-2">Frequently Asked Questions</h1><p className="text-luxe-gray text-sm">Quick answers to common questions about shopping at Luxedge.</p></div></section>
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <FaqContent faqs={FAQ_DATA} />
        <div className="text-center pt-6">
          <p className="text-gray-500 text-sm mb-3">Still have questions?</p>
          <Link to="/contact" className="px-6 py-2.5 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-semibold rounded-lg text-sm inline-flex items-center gap-2 transition-colors"><Mail01 strokeWidth={1.5} size={16} />Contact Support</Link>
        </div>
      </div>
    </div>
  );
}

function ContactPage() {
  const { notify } = useApp();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      topic: String(fd.get('topic') || '').trim(),
      message: String(fd.get('message') || '').trim(),
      website: String(fd.get('website') || '').trim(),
    };
    setStatus('sending');
    try {
      const r = await fetch('/api/email/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({})) as { ok?: boolean; error?: string };
      if (r.ok && data.ok) {
        setStatus('sent');
        notify('Message sent — we typically reply within 24 hours.', 'success');
      } else {
        setStatus('error');
        setErrorMsg(data.error || 'We could not send your message right now.');
        notify('Message not sent — please email hello@luxedge.us or call (440) 941-8002.', 'error');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Network error — please try again or email hello@luxedge.us.');
      notify('Message not sent — please email hello@luxedge.us or call (440) 941-8002.', 'error');
    }
  };
  return (
    <div>
      <section className="bg-gradient-to-b from-luxe-light to-white border-b border-gray-100 py-10"><div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-luxe-black mb-2">Contact Us</h1>
        <p className="text-gray-500 text-sm max-w-lg mx-auto">Have a question or concern? Use the support email or phone number below.</p>
      </div></section>
      <section className="py-10"><div className="max-w-4xl mx-auto px-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { i: Mail01, l: 'Email', v: 'hello@luxedge.us', s: 'Send support requests by email' },
            { i: Phone, l: 'Phone', v: '(440) 941-8002', s: 'Mon-Fri, 9AM-6PM CT' },
            { i: MarkerPin01, l: 'Address', v: '1500 N Grant St, Denver, CO 80203', s: 'United States' },
            { i: Clock, l: 'Hours', v: 'Mon - Fri', s: '9:00 AM - 6:00 PM CT' },
          ].map((x, i) => (
            <div key={i} className="text-center p-5 bg-gray-50 rounded-xl border border-gray-100">
              <x.i strokeWidth={1.5} className="mx-auto mb-2 text-luxe-gold" size={22} />
              <p className="text-[10px] text-luxe-gold font-semibold uppercase tracking-wider">{x.l}</p>
              <p className="font-semibold text-sm mt-1">{x.v}</p>
              <p className="text-xs text-gray-500">{x.s}</p>
            </div>
          ))}
        </div>

        <div className="max-w-2xl mx-auto">
          {status === 'sent' ? (
            <div className="text-center py-16 bg-green-50 rounded-2xl border border-green-200">
              <CheckCircle strokeWidth={1.5} className="mx-auto text-green-600 mb-4" size={48} />
              <h2 className="text-xl font-bold mb-2">Message sent</h2>
              <p className="text-sm text-gray-600">Thanks for reaching out. We typically reply within 24 hours — watch your inbox for a response from <span className="font-semibold">hello@luxedge.us</span>.</p>
            </div>
          ) : status === 'error' ? (
            <div className="text-center py-16 bg-amber-50 rounded-2xl border border-amber-200">
              <AlertTriangle strokeWidth={1.5} className="mx-auto text-amber-600 mb-4" size={48} />
              <h2 className="text-xl font-bold mb-2">Message not sent</h2>
              <p className="text-sm text-gray-600">{errorMsg} Please email <a className="text-luxe-gold-dark font-semibold underline" href="mailto:hello@luxedge.us">hello@luxedge.us</a> or call (440) 941-8002.</p>
              <button onClick={() => setStatus('idle')} className="mt-4 px-4 py-2 text-xs font-semibold text-luxe-gold border border-luxe-gold/40 rounded-lg hover:bg-luxe-gold-soft transition-colors">Try again</button>
            </div>
          ) : (
            <form onSubmit={submit} className="bg-white rounded-2xl border p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><Send01 strokeWidth={1.5} size={18} className="text-luxe-gold" /> Send Us a Message</h2>
              {/* Honeypot — hidden from humans; bots that fill it get a fake success and no email is sent. */}
              <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label htmlFor="contact-name" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Name *</label><input id="contact-name" name="name" required placeholder="Your full name" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold" /></div>
                <div><label htmlFor="contact-email" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Email *</label><input id="contact-email" name="email" required type="email" placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold" /></div>
              </div>
              <div><label htmlFor="contact-topic" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Subject *</label>
                <select id="contact-topic" name="topic" required className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold"><option value="">Select a topic</option><option>Order Question</option><option>Shipping & Tracking</option><option>Returns & Refunds</option><option>Product Inquiry</option><option>Technical Support</option><option>Other</option></select>
              </div>
              <div><label htmlFor="contact-message" className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Message *</label><textarea id="contact-message" name="message" required placeholder="Tell us how we can help..." rows={5} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-luxe-gold resize-none" /></div>
              <button type="submit" disabled={status === 'sending'} className="w-full py-3.5 bg-luxe-gold hover:bg-luxe-gold-dark disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm transition-colors shadow-gold"><Send01 strokeWidth={1.5} size={16} />{status === 'sending' ? 'Sending…' : 'Send message'}</button>
              <p className="text-xs text-gray-500 text-center">Messages are sent to hello@luxedge.us — we typically reply within 24 hours.</p>
            </form>
          )}
        </div>
      </div></section>

      {/* Same shared copy the worker pre-renders for /contact. No FAQ block
          here: the sections answer the contact questions, and /faq owns the
          long-form answers (linked from the sections). */}
      <SiteSections sections={CONTACT_SECTIONS} />
    </div>
  );
}

// ============================================================================
// ============================================================================
function CareersPage() {
  return (
    <div className="bg-gray-50 min-h-screen">
      <section className="bg-gradient-to-b from-luxe-light to-white border-b border-gray-100 py-10"><div className="max-w-4xl mx-auto px-4 text-center">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-luxe-black mb-2">Careers at Luxedge</h1>
        <p className="text-gray-500 text-sm max-w-lg mx-auto">Join our growing team and help shape the future of curated ecommerce.</p>
      </div></section>
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <div className="bg-white rounded-2xl border p-6 sm:p-10">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Why Work at Luxedge?</h2>
          <p className="text-gray-600 leading-relaxed mb-4">At Luxedge, we're building more than an online store — we're creating a trusted destination for people who value quality. Based in Denver, Colorado, our small but passionate team is obsessed with finding the best products in the world and delivering an exceptional shopping experience.</p>
          <p className="text-gray-600 leading-relaxed mb-4">Luxedge is operated by Embani LLC, 1500 N Grant St, Denver, CO 80203, United States.</p>
          <p className="text-gray-600 leading-relaxed mb-6">We value curiosity, ownership, and a genuine desire to make customers happy. If you thrive in a fast-paced environment and want to grow alongside a brand that's just getting started, we'd love to hear from you.</p>

          <h2 className="text-xl font-bold text-gray-900 mb-4">Our Culture</h2>
          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            {[
              { icon: Star01, title: 'Growth-Focused', desc: 'We invest in our people. Learn, grow, and level up with us.' },
              { icon: Send01, title: 'Collaborative', desc: 'Small team, big impact. Every voice matters here.' },
              { icon: Globe01, title: 'Remote-Friendly', desc: 'Work from anywhere. We care about results, not locations.' },
              { icon: Zap, title: 'Innovation-Driven', desc: 'We encourage new ideas and creative problem-solving.' },
            ].map((v, i) => (
              <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <span className="w-9 h-9 rounded-lg bg-luxe-gold-soft ring-1 ring-luxe-gold/15 text-luxe-gold flex items-center justify-center"><v.icon strokeWidth={1.5} size={16} /></span>
                <h3 className="font-bold text-gray-900 mt-2">{v.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{v.desc}</p>
              </div>
            ))}
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-4">Open Positions</h2>
          <p className="text-gray-600 leading-relaxed mb-4">We're always looking for talented individuals to join us. Even if you don't see a specific role listed, we encourage you to reach out — great people always have a place at Luxedge.</p>

          <div className="space-y-3 mb-8">
            {[
              { title: 'Product Curator', type: 'Remote · Full-Time', desc: 'Research, test, and select products that meet our quality standards.' },
              { title: 'Content Writer', type: 'Remote · Part-Time', desc: 'Create engaging blog posts, product descriptions, and marketing copy.' },
              { title: 'Customer Support Specialist', type: 'Remote · Full-Time', desc: 'Help customers via email and chat with a focus on resolution and delight.' },
            ].map((job, i) => (
              <div key={i} className="p-5 border border-gray-200 rounded-xl hover:border-luxe-gold/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900">{job.title}</h3>
                    <p className="text-xs text-luxe-gold font-medium mt-0.5">{job.type}</p>
                    <p className="text-sm text-gray-600 mt-2">{job.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-3">How to Apply</h2>
          <p className="text-gray-600 leading-relaxed mb-4">Send your resume and a brief note about why you'd be a great fit to <strong>careers@luxedge.us</strong>. Include the role you're interested in as the subject line. We review all applications and aim to respond within one week.</p>
          <Link to="/contact" className="px-6 py-3 bg-luxe-gold hover:bg-luxe-gold-dark text-white font-semibold rounded-lg text-sm inline-flex items-center gap-2 transition-colors">
            <Mail01 strokeWidth={1.5} size={16} /> Get in Touch
          </Link>
        </div>
      </div>
    </div>
  );
}

// BLOG SYSTEM
// ============================================================================
// Admin section lives in its own file so it can be code-split into a lazy
// chunk — it is only downloaded when an /admin/* route is actually visited.
const AdminSection = lazy(() => import('./admin/AdminSection'));

// Blog storefront pages are their own lazy chunk — the homepage never
// downloads them (or the ads they mount) until /blog is visited.
const BlogListPage = lazy(() => import('./pages/BlogPages').then((m) => ({ default: m.BlogListPage })));
const BlogDetailPage = lazy(() => import('./pages/BlogPages').then((m) => ({ default: m.BlogDetailPage })));
const BlogWritePage = lazy(() => import('./pages/BlogPages').then((m) => ({ default: m.BlogWritePage })));

function AdminFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-luxe-cream">
      <div className="flex flex-col items-center gap-3 text-gray-400">
        <Loading01 strokeWidth={1.5} size={28} className="animate-spin text-luxe-gold" />
        <span className="text-sm font-medium">Loading admin…</span>
      </div>
    </div>
  );
}

/** Lazy route fallback — shown briefly while a code-split page chunk loads. */
function PageFallback() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-gray-400">
        <Loading01 strokeWidth={1.5} size={28} className="animate-spin text-luxe-gold" />
        <span className="text-sm font-medium">Loading…</span>
      </div>
    </div>
  );
}

/** Client-side counterpart to the Worker's real 404 response for unknown URLs. */
function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | Luxedge';
    const setMeta = (name: string, content: string) => {
      let el = document.head.querySelector(`meta[name="${name}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute('name', name); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    setMeta('description', 'This page does not exist.');
    setMeta('robots', 'noindex, nofollow');
    const canonical = document.head.querySelector('link[rel="canonical"]');
    canonical?.setAttribute('href', 'https://luxedge.us/404');
  }, []);

  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4 py-16 text-center">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-luxe-gold-dark">404</p>
        <h1 className="mt-3 font-serif text-3xl font-bold text-luxe-black">Page not found</h1>
        <p className="mt-3 text-sm text-luxe-black/65">The page you requested does not exist or is no longer available.</p>
        <Link to="/" className="mt-6 inline-flex rounded-full bg-luxe-black px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-luxe-gold-dark">
          Return home
        </Link>
      </div>
    </div>
  );
}

/**
 * /author/<slug> — editorial attribution, rendered from the same registry the
 * worker pre-renders (src/content/authors.ts). The registry is empty until a
 * real author is supplied, so today this is the not-found state; publishing an
 * author turns it into a profile without touching this component.
 */
function AuthorPage() {
  const { slug = '' } = useParams();
  const author = authorFor(slug);

  useEffect(() => {
    const name = author ? `${author.name} — author | Luxedge` : 'Author Not Found | Luxedge';
    document.title = name;
    const setMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    setMeta('name', 'description', author ? author.bio : 'This author page does not exist.');
    setMeta('name', 'robots', author ? 'index, follow' : 'noindex, nofollow');
    document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://luxedge.us/author/${slug}`);
  }, [author, slug]);

  if (!author) return <NotFoundPage />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-luxe-gold-dark">Author</p>
      <h1 className="mt-3 font-serif text-3xl font-bold text-luxe-black">{author.name}</h1>
      {author.photo && (
        <img src={author.photo} alt={author.name} width={160} height={160} loading="lazy" decoding="async" onError={onImageError} className="mt-5 rounded-xl object-cover" />
      )}
      <p className="mt-5 text-sm leading-relaxed text-luxe-black/70">{author.bio}</p>
      {author.links && author.links.length > 0 && (
        <p className="mt-4 flex gap-3 text-sm">
          {author.links.map((l) => (
            <a key={l.href} href={l.href} rel="noopener" className="text-luxe-gold-dark hover:underline">{l.label}</a>
          ))}
        </p>
      )}
      <Link to="/blog" className="mt-8 inline-flex rounded-full bg-luxe-black px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-luxe-gold-dark">
        Read the guides
      </Link>
    </div>
  );
}

class StorefrontErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-center">
          <div className="max-w-md bg-white border border-gray-200 rounded-2xl p-8 shadow-lg">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#1E4636] mb-2">Luxedge</p>
            <h1 className="font-serif text-2xl font-bold text-gray-900 mb-2">Something went wrong</h1>
            <p className="text-sm text-gray-600 mb-6">A display error occurred. Reload the page to continue shopping.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#1E4636] hover:bg-[#143023] text-white font-semibold rounded-full text-sm transition-colors"
            >
              Reload Page
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

// APP WITH ROUTES
// ============================================================================
export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MarketingManager />
        <RouteTitle />
        <StorefrontErrorBoundary>
        <Routes>
          {/* Store */}
          <Route path="/" element={<SLayout><HomePage /></SLayout>} />
          <Route path="/shop" element={<SLayout><ShopPage /></SLayout>} />
          <Route path="/free-pet-gift" element={<Navigate to="/shop" replace />} />
          <Route path="/campaigns/:slug" element={<SLayout><Suspense fallback={<PageFallback />}><CampaignLanding /></Suspense></SLayout>} />

          <Route path="/category/:slug" element={<SLayout><ShopPage /></SLayout>} />
          <Route path="/product/:id" element={<SLayout><ProductDetailPage /></SLayout>} />
          <Route path="/wishlist" element={<SLayout><WishlistPage /></SLayout>} />
          <Route path="/cart" element={<SLayout><CartPage /></SLayout>} />
          <Route path="/checkout" element={<CheckoutLayout><Suspense fallback={<CheckoutLoadingSkeleton />}><CheckoutOnsitePage /></Suspense></CheckoutLayout>} />
          <Route path="/checkout/success" element={<CheckoutLayout><CheckoutSuccessPage /></CheckoutLayout>} />
          <Route path="/orders" element={<SLayout><OrdersPage /></SLayout>} />
          <Route path="/about" element={<SLayout><AboutPage /></SLayout>} />
          <Route path="/contact" element={<SLayout><ContactPage /></SLayout>} />
          <Route path="/privacy" element={<SLayout><PrivacyPage /></SLayout>} />
          <Route path="/terms" element={<SLayout><TermsPage /></SLayout>} />
          <Route path="/returns" element={<SLayout><ReturnsPage /></SLayout>} />
          <Route path="/shipping-policy" element={<SLayout><ShippingPolicyPage /></SLayout>} />
          {/* Legacy alias: /shipping was in the footer before the canonical
              /shipping-policy route existed, so it must never 404 again. The
              worker issues a 301 for crawlers; this covers client-side nav. */}
          <Route path="/shipping" element={<Navigate to="/shipping-policy" replace />} />
          <Route path="/copyright" element={<SLayout><CopyrightPage /></SLayout>} />
          <Route path="/editorial-policy" element={<SLayout><EditorialPolicyPage /></SLayout>} />
          <Route path="/disclaimer" element={<SLayout><DisclaimerPage /></SLayout>} />
          <Route path="/faq" element={<SLayout><FAQPage /></SLayout>} />
          <Route path="/sitemap" element={<SLayout><SitemapPage /></SLayout>} />
          <Route path="/careers" element={<SLayout><CareersPage /></SLayout>} />
          {/* Media — withheld from public display for AdSense review */}
          <Route path="/media" element={<Navigate to="/" replace />} />
          <Route path="/media/:slug" element={<Navigate to="/" replace />} />
          <Route path="/blog" element={<SLayout><Suspense fallback={<PageFallback />}><BlogListPage /></Suspense></SLayout>} />
          <Route path="/blog/write" element={<SLayout><Suspense fallback={<PageFallback />}><BlogWritePage /></Suspense></SLayout>} />
          <Route path="/blog/:slug" element={<SLayout><Suspense fallback={<PageFallback />}><BlogDetailPage /></Suspense></SLayout>} />
          <Route path="/author/:slug" element={<SLayout><AuthorPage /></SLayout>} />
          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          {/* Admin — lazy-loaded chunk (only fetched when an /admin/* route is visited) */}
          <Route path="/admin/*" element={<ProtectedRoute requireAdmin={true}><Suspense fallback={<AdminFallback />}><AdminSection /></Suspense></ProtectedRoute>} />
          {/* Fallback */}
          <Route path="*" element={<SLayout><NotFoundPage /></SLayout>} />
        </Routes>
        </StorefrontErrorBoundary>
        <Toast />
      </BrowserRouter>
    </AppProvider>
  );
}
