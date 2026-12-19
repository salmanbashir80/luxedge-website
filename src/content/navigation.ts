/**
 * Sitewide navigation, defined once.
 *
 * Four surfaces render from this module: the React header strip, the mobile
 * drawer, the React footer, and the flat crawlable footer the worker
 * pre-renders into #root (worker/seo-meta.ts) so utility pages have inbound SSR
 * links. Those surfaces used to keep private copies of the same lists, which is
 * how a route rename or a menu edit could land in one and not the others.
 *
 * Labels stay per surface on purpose — a crawlable footer, a 13px strip and a
 * thumb-sized drawer tile do not want the same words ("Shop All" vs "All
 * Products" vs "Shop All Products"). Every destination they point at is named
 * once in NAV_PATHS, so a route rename is a one-line edit here.
 */

/** Every route sitewide navigation links to. Nothing outside this map. */
export const NAV_PATHS = {
  home: '/',
  shop: '/shop',
  deals: '/shop?max=40',
  blog: '/blog',
  about: '/about',
  contact: '/contact',
  faq: '/faq',
  orders: '/orders',
  shipping: '/shipping-policy',
  returns: '/returns',
  copyright: '/copyright',
  editorialPolicy: '/editorial-policy',
  disclaimer: '/disclaimer',
  privacy: '/privacy',
  terms: '/terms',
  careers: '/careers',
  sitemap: '/sitemap',
  // USA Fashion categories — slugs match CATEGORY_CONTENT in src/content/categoryContent.ts.
  womensClothing: '/category/womens-clothing',
  mensClothing: '/category/mens-clothing',
  dressesTops: '/category/dresses-and-tops',
  jeansPants: '/category/jeans-and-pants',
  outerwear: '/category/jackets-and-outerwear',
  footwear: '/category/sneakers-and-shoes',
  handbags: '/category/handbags-and-wallets',
  jewelry: '/category/jewelry',
  watches: '/category/watches',
  accessories: '/category/sunglasses-and-accessories',
  lingerieIntimates: '/category/lingerie-and-intimates',
  makeupBeauty: '/category/makeup-and-beauty',
  adultToys: '/category/adult-toys',
} as const;

export type NavLink = { label: string; to: string };

/** A dropdown panel: `label` must match the strip item that opens it. */
export type MegaPanel = {
  label: string;
  to: string;
  groups: { title: string; links: NavLink[] }[];
};

/** Top utility bar, above the main header. */
export const UTILITY_NAV: NavLink[] = [
  { label: 'Track Order', to: NAV_PATHS.orders },
  { label: 'Contact', to: NAV_PATHS.contact },
  { label: 'FAQ', to: NAV_PATHS.faq },
];

/**
 * Desktop strip. `all` and `deals` are separated in the markup (left cluster,
 * amber pill on the right), so they are named rather than positional.
 * A `megaKey` marks the items backed by a MEGA_MENU panel; Outerwear, Shoes,
 * Handbags and Accessories are single categories, so they have no panel.
 */
export const STRIP_NAV: { all: NavLink; items: (NavLink & { megaKey?: string })[]; deals: NavLink } = {
  all: { label: 'Shop All', to: NAV_PATHS.shop },
  items: [
    { label: 'Women', to: NAV_PATHS.womensClothing, megaKey: 'Women' },
    { label: 'Men', to: NAV_PATHS.mensClothing, megaKey: 'Men' },
    { label: 'Dresses & Tops', to: NAV_PATHS.dressesTops },
    { label: 'Outerwear', to: NAV_PATHS.outerwear },
    { label: 'Blog & Guides', to: NAV_PATHS.blog },
    { label: 'About', to: NAV_PATHS.about },
    { label: 'Contact', to: NAV_PATHS.contact },
  ],
  deals: { label: 'Under $40', to: NAV_PATHS.deals },
};

/**
 * Panels open from the strip. Paired labels that opened one category were
 * merged into a single label, so no two links in a panel lead to the same page.
 * Only active, stocked collections and real style guides are linked in primary
 * navigation so visitors and reviewers never hit empty 0-product pages.
 */
export const MEGA_MENU: MegaPanel[] = [
  {
    label: 'Women', to: NAV_PATHS.womensClothing,
    groups: [
      { title: 'Shop Women', links: [{ label: "Women's Clothing", to: NAV_PATHS.womensClothing }, { label: 'Dresses and Tops', to: NAV_PATHS.dressesTops }] },
      { title: 'Outerwear', links: [{ label: 'Jackets and Outerwear', to: NAV_PATHS.outerwear }] },
      { title: 'Style & Care', links: [{ label: 'Buying & Styling Guides', to: NAV_PATHS.blog }, { label: 'Under $40 Finds', to: NAV_PATHS.deals }] },
    ],
  },
  {
    label: 'Men', to: NAV_PATHS.mensClothing,
    groups: [
      { title: 'Shop Men', links: [{ label: "Men's Clothing", to: NAV_PATHS.mensClothing }, { label: 'Jackets and Outerwear', to: NAV_PATHS.outerwear }] },
      { title: 'Explore', links: [{ label: 'All Fashion', to: NAV_PATHS.shop }, { label: 'Wardrobe & Care Guides', to: NAV_PATHS.blog }] },
    ],
  },
];

/** Mobile drawer: active category tiles, then the general links. */
export const DRAWER_NAV: { tiles: NavLink[]; links: (NavLink & { highlight?: boolean })[] } = {
  tiles: [
    { label: "Women's Clothing", to: NAV_PATHS.womensClothing },
    { label: "Men's Clothing", to: NAV_PATHS.mensClothing },
    { label: 'Dresses & Tops', to: NAV_PATHS.dressesTops },
    { label: 'Jackets & Outerwear', to: NAV_PATHS.outerwear },
  ],
  links: [
    { label: 'Shop All Products', to: NAV_PATHS.shop },
    { label: 'Style Guides & Blog', to: NAV_PATHS.blog },
    { label: 'About Us', to: NAV_PATHS.about },
    { label: 'Contact & Help', to: NAV_PATHS.contact },
    { label: 'Under $40 Finds', to: NAV_PATHS.deals, highlight: true },
  ],
};

/** React footer columns. The last column carries the secure-payments note. */
export const FOOTER_COLUMNS: { title: string; links: NavLink[]; paymentsNote?: boolean }[] = [
  {
    title: 'Shop',
    links: [
      { label: 'All Products', to: NAV_PATHS.shop },
      { label: "Women's Clothing", to: NAV_PATHS.womensClothing },
      { label: "Men's Clothing", to: NAV_PATHS.mensClothing },
      { label: 'Dresses and Tops', to: NAV_PATHS.dressesTops },
      { label: 'Jackets and Outerwear', to: NAV_PATHS.outerwear },
      { label: 'Under $40 Finds', to: NAV_PATHS.deals },
    ],
  },
  {
    title: 'Help & Guides',
    links: [
      { label: 'Blog & Guides', to: NAV_PATHS.blog },
      { label: 'Track Order', to: NAV_PATHS.orders },
      { label: 'Shipping Policy', to: NAV_PATHS.shipping },
      { label: 'Returns & Refunds', to: NAV_PATHS.returns },
      { label: 'FAQs', to: NAV_PATHS.faq },
      { label: 'Contact Us', to: NAV_PATHS.contact },
    ],
  },
  {
    title: 'Company',
    paymentsNote: true,
    links: [
      { label: 'About Luxedge', to: NAV_PATHS.about },
      { label: 'Copyright & DMCA', to: NAV_PATHS.copyright },
      { label: 'Editorial Policy', to: NAV_PATHS.editorialPolicy },
      { label: 'Disclaimer', to: NAV_PATHS.disclaimer },
      { label: 'Privacy Policy', to: NAV_PATHS.privacy },
      { label: 'Terms of Service', to: NAV_PATHS.terms },
      { label: 'Careers', to: NAV_PATHS.careers },
      { label: 'Adults Only 18+', to: NAV_PATHS.adultToys },
      { label: 'Sitemap', to: NAV_PATHS.sitemap },
    ],
  },
];

/**
 * The flat footer the worker renders into #root before hydration, so crawlers
 * and no-JS visitors reach the utility pages. Plain inline styling: Tailwind
 * does not scan worker/seo-meta.ts. Shorter, crawl-first labels than the React
 * footer, pointing at the same routes.
 */
export const SSR_FOOTER_NAV: NavLink[] = [
  { label: 'Shop All', to: NAV_PATHS.shop },
  { label: 'Blog', to: NAV_PATHS.blog },
  { label: 'About', to: NAV_PATHS.about },
  { label: 'Contact', to: NAV_PATHS.contact },
  { label: 'FAQ', to: NAV_PATHS.faq },
  { label: 'Shipping Policy', to: NAV_PATHS.shipping },
  { label: 'Returns', to: NAV_PATHS.returns },
  { label: 'Copyright & DMCA', to: NAV_PATHS.copyright },
  { label: 'Editorial Policy', to: NAV_PATHS.editorialPolicy },
  { label: 'Disclaimer', to: NAV_PATHS.disclaimer },
  { label: 'Privacy Policy', to: NAV_PATHS.privacy },
  { label: 'Terms of Service', to: NAV_PATHS.terms },
  { label: 'Careers', to: NAV_PATHS.careers },
  { label: 'Adults Only 18+', to: NAV_PATHS.adultToys },
  { label: 'Sitemap', to: NAV_PATHS.sitemap },
];
