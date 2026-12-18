import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift01, ShoppingBag01 } from '@untitledui/icons';
import { sortChristmasFirst, type ChristmasProductItem } from './ChristmasEditSection';

interface ChristmasAllProductsSectionProps<T extends ChristmasProductItem> {
  products: T[];
  onAddToCart: (product: T) => void;
  getProductImage: (product: T) => string;
  onImageError: (e: React.SyntheticEvent<HTMLImageElement>) => void;
  fallbackImage: string;
  renderWishlist?: (product: T) => ReactNode;
}

/**
 * Full Christmas-themed non-adult catalog showcase rendered on the Home Page.
 * Callers must pass non-adult active products only (adult items stay exclusively
 * on `/category/lingerie-and-intimates`).
 */
export default function ChristmasAllProductsSection<T extends ChristmasProductItem>({
  products,
  onAddToCart,
  getProductImage,
  onImageError,
  fallbackImage,
  renderWishlist,
}: ChristmasAllProductsSectionProps<T>) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const orderedProducts = useMemo(
    () => sortChristmasFirst(products.filter((p) => p.isActive)),
    [products],
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of orderedProducts) {
      const cat = (p.category || 'Collection').trim();
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [orderedProducts]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'All') return orderedProducts;
    return orderedProducts.filter((p) => (p.category || 'Collection').trim() === selectedCategory);
  }, [orderedProducts, selectedCategory]);

  if (orderedProducts.length === 0) return null;

  return (
    <section
      id="christmas-all-products"
      data-testid="christmas-all-products"
      className="py-10 sm:py-12 bg-[#FAF6EE] border-b border-[#C8A45D]/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-brand font-bold tracking-[0.22em] text-[#8B1E2D] uppercase">
              <Gift01 size={13} className="text-[#C8A45D]" /> Complete Holiday Storefront
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#16382B] mt-1">
              All Christmas &amp; Seasonal Products ({orderedProducts.length})
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5550] mt-1 max-w-2xl">
              Shop every active piece across dresses, outerwear, menswear, footwear, jewelry, watches, handbags, and accessories.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#8B1E2D] hover:text-[#16382B] transition-colors group shrink-0"
          >
            Open Full Shop Filter <ArrowRight strokeWidth={2} size={15} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
              selectedCategory === 'All'
                ? 'bg-[#8B1E2D] text-[#FAF6EE] border-[#C8A45D]/60 shadow-xs'
                : 'bg-white text-[#16382B] border-[#C8A45D]/40 hover:border-[#8B1E2D]'
            }`}
          >
            All Categories ({orderedProducts.length})
          </button>
          {categoryCounts.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                selectedCategory === cat
                  ? 'bg-[#16382B] text-[#FAF6EE] border-[#C8A45D]/60 shadow-xs'
                  : 'bg-white text-[#16382B] border-[#C8A45D]/35 hover:border-[#8B1E2D]'
              }`}
            >
              {cat} ({count})
            </button>
          ))}
        </div>

        {/* Full Non-Adult Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
          {visibleProducts.map((item) => {
            const slug = item.slug || item.id;
            const imgSrc = getProductImage(item) || fallbackImage;

            return (
              <div
                key={item.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#C8A45D]/30 bg-white p-3 shadow-xs hover:shadow-lg hover:border-[#8B1E2D]/50 transition-all"
              >
                <div className="flex items-center justify-between mb-2 gap-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-brand font-bold uppercase tracking-wider bg-[#F3EBDD] text-[#16382B] border border-[#C8A45D]/30 truncate">
                    {item.category || 'Collection'}
                  </span>
                  {renderWishlist ? renderWishlist(item) : null}
                </div>

                <Link to={`/product/${slug}`} className="block aspect-square rounded-xl overflow-hidden bg-[#FAF6EE] mb-2.5">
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
                      <h3 className="text-xs sm:text-sm font-semibold text-[#16382B] hover:text-[#8B1E2D] transition-colors line-clamp-2 leading-snug">
                        {item.name}
                      </h3>
                    </Link>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#16382B]">
                        {Number(item.price) > 0 ? `$${Number(item.price).toFixed(2)}` : 'Price at launch'}
                      </span>
                      {item.originalPrice > item.price && (
                        <span className="text-[11px] text-gray-400 line-through">
                          ${Number(item.originalPrice).toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddToCart(item)}
                    className="mt-2.5 w-full py-2 bg-[#16382B] hover:bg-[#8B1E2D] text-[#FAF6EE] rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    <ShoppingBag01 size={13} /> Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
