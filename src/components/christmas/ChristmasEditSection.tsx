import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag01, Stars01 } from '@untitledui/icons';

export interface ChristmasProductItem {
  id: string;
  slug?: string;
  name: string;
  price: number;
  originalPrice: number;
  category: string;
  images: string[];
  isActive: boolean;
}

interface ChristmasEditSectionProps<T extends ChristmasProductItem> {
  products: T[];
  onAddToCart: (product: T) => void;
  getProductImage: (product: T) => string;
  onImageError: (e: React.SyntheticEvent<HTMLImageElement>) => void;
  fallbackImage: string;
  renderWishlist?: (product: T) => ReactNode;
}

const CHRISTMAS_EDIT_CARDS = [
  {
    title: 'Festive Evening & Dresses',
    kicker: 'Holiday Soirées',
    desc: 'Satin silhouettes, pleated midis, and structured tops designed for holiday dinners and celebrations.',
    to: '/category/dresses-and-tops',
    img: '/images/fashion/satin-maxi-dress.jpg',
  },
  {
    title: 'Winter Coats & Leather',
    kicker: 'Cold-Weather Layers',
    desc: 'Tailored wool-blend silhouettes, insulated parkas, and genuine leather moto outerwear.',
    to: '/category/jackets-and-outerwear',
    img: '/images/fashion/jackets-outerwear.jpg',
  },
  {
    title: 'Fireside Knitwear & Layers',
    kicker: "Men's Seasonal Edit",
    desc: 'Fine-gauge pullovers, corduroy overshirts, and fleece-lined layers built for crisp winter days.',
    to: '/category/mens-clothing',
    img: '/images/fashion/men-clothing.jpg',
  },
  {
    title: 'Statement Accents & Classics',
    kicker: 'Finishing Touches',
    desc: 'Gold-toned necklaces, everyday wardrobe staples, and timeless gifts ready to wrap.',
    to: '/category/womens-clothing',
    img: '/images/fashion/jewelry-gold-necklace.jpg',
  },
];

export default function ChristmasEditSection<T extends ChristmasProductItem>({
  products,
  onAddToCart,
  getProductImage,
  onImageError,
  fallbackImage,
  renderWishlist,
}: ChristmasEditSectionProps<T>) {
  // Real catalog picks only — prices come straight from the catalog untouched.
  const holidayPicks = products.filter((p) => p.isActive).slice(0, 4);

  return (
    <section
      id="christmas-edit"
      data-testid="christmas-edit-section"
      className="py-10 sm:py-12 bg-[#FAF6EE] border-b border-[#C8A45D]/25"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-brand font-bold tracking-[0.22em] text-[#8B1E2D] uppercase">
              <Stars01 size={13} className="text-[#C8A45D]" /> Holiday Curation
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#16382B] mt-1">
              The Christmas Edit
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5550] mt-1 max-w-xl">
              Curated seasonal capsules in rich pine, burgundy, champagne, and winter cream tones.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#8B1E2D] hover:text-[#16382B] transition-colors group shrink-0"
          >
            Explore All Holiday Styles{' '}
            <ArrowRight strokeWidth={2} size={15} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 4 Curated Capsule Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {CHRISTMAS_EDIT_CARDS.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group flex flex-col justify-between rounded-2xl overflow-hidden bg-white border border-[#C8A45D]/35 hover:border-[#8B1E2D]/60 shadow-xs hover:shadow-xl transition-all duration-300"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3EBDD] relative">
                  <img
                    src={card.img}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#16382B]/90 border border-[#C8A45D]/50 text-[#E2C88A] text-[10px] font-brand font-bold uppercase tracking-wider">
                    {card.kicker}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#16382B] group-hover:text-[#8B1E2D] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#55615C] mt-1.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-[#F3EBDD] flex items-center justify-between text-xs font-bold text-[#8B1E2D]">
                <span>Shop the Edit</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        {/* Real Catalog Holiday Picks (exact original catalog prices, never modified) */}
        {holidayPicks.length > 0 && (
          <div className="mt-8 pt-7 border-t border-[#C8A45D]/25">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#16382B]">
                Featured Holiday Picks
              </h3>
              <Link
                to="/shop"
                className="text-xs font-bold text-[#16382B] hover:text-[#8B1E2D] transition-colors inline-flex items-center gap-1"
              >
                Shop Catalog <ArrowRight size={13} />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {holidayPicks.map((item) => {
                const slug = item.slug || item.id;
                const imgSrc = getProductImage(item) || fallbackImage;

                return (
                  <div
                    key={item.id}
                    className="group flex flex-col justify-between rounded-2xl border border-[#C8A45D]/30 bg-white p-3.5 shadow-xs hover:shadow-lg hover:border-[#8B1E2D]/50 transition-all"
                  >
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-brand font-bold uppercase tracking-wider bg-[#FDF2F4] text-[#8B1E2D] border border-[#8B1E2D]/20 truncate">
                        Holiday Pick
                      </span>
                      {renderWishlist ? renderWishlist(item) : null}
                    </div>

                    <Link to={`/product/${slug}`} className="block aspect-square rounded-xl overflow-hidden bg-[#FAF6EE] mb-3">
                      <img
                        src={imgSrc}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        onError={onImageError}
                        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      />
                    </Link>

                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <Link to={`/product/${slug}`}>
                          <h4 className="text-xs sm:text-sm font-semibold text-[#16382B] hover:text-[#8B1E2D] transition-colors line-clamp-2 leading-snug">
                            {item.name}
                          </h4>
                        </Link>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="font-bold text-sm sm:text-base text-[#16382B]">
                            {Number(item.price) > 0 ? `$${Number(item.price).toFixed(2)}` : 'Price at launch'}
                          </span>
                          {item.originalPrice > item.price && (
                            <span className="text-xs text-gray-400 line-through">
                              ${Number(item.originalPrice).toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className="mt-3 w-full py-2.5 bg-[#16382B] hover:bg-[#8B1E2D] text-[#FAF6EE] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                      >
                        <ShoppingBag01 size={14} /> Add to Cart
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
