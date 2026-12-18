import { Link } from 'react-router-dom';
import { ArrowRight, Gift01, ShieldTick, Tag01, Truck01 } from '@untitledui/icons';

const GIFT_GUIDE_CARDS = [
  {
    badge: 'For Her',
    title: 'Gifts for Her',
    desc: 'Evening dresses, satin silhouettes, and everyday luxury essentials made for memorable unboxings.',
    cta: 'Shop Her Edit',
    to: '/category/womens-clothing',
    img: '/images/fashion/floral-midi-dress.jpg',
  },
  {
    badge: 'For Him',
    title: 'Gifts for Him',
    desc: 'Tailored layers, structured blazers, and cold-weather knitwear built for effortless polish.',
    cta: 'Shop His Edit',
    to: '/category/mens-clothing',
    img: '/images/fashion/tailored-blazer-suit.jpg',
  },
  {
    badge: 'Under $40',
    title: 'Stocking Stuffers',
    desc: 'Thoughtful fashion accessories and under-$40 finds selected for effortless holiday gifting.',
    cta: 'Shop Under $40',
    to: '/shop?max=40',
    img: '/images/fashion/jewelry-pearl-earrings.jpg',
  },
  {
    badge: 'Outerwear',
    title: 'Statement Coats & Jackets',
    desc: 'Genuine leather jackets, warm parkas, and winter coats designed to elevate every outfit.',
    cta: 'Shop Outerwear',
    to: '/category/jackets-and-outerwear',
    img: '/images/fashion/jackets-outerwear.jpg',
  },
];

const BUDGET_LINKS = [
  { label: 'Gifts Under $40', to: '/shop?max=40' },
  { label: 'Gifts Under $75', to: '/shop?max=75' },
  { label: 'Gifts Under $150', to: '/shop?max=150' },
  { label: 'Browse All Gifts', to: '/shop' },
];

export default function ChristmasGiftGuideSection() {
  return (
    <section
      id="christmas-gift-guide"
      data-testid="christmas-gift-guide-section"
      className="py-10 sm:py-14 bg-gradient-to-b from-[#6B0F1A] to-[#4A0912] text-[#FAF6EE] relative overflow-hidden border-b border-[#C8A45D]/35"
    >
      {/* Subtle champagne gold glow */}
      <div
        aria-hidden="true"
        className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#C8A45D]/14 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-[#D92B3E]/18 blur-3xl pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-brand font-bold tracking-[0.22em] text-[#E2C88A] uppercase">
              <Gift01 size={13} className="text-[#E2C88A]" /> Thoughtful Holiday Gifting
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#FAF6EE] mt-1">
              Christmas Gift Guide
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF6EE]/80 mt-1 max-w-xl">
              Find tailored gifts by recipient or budget, with transparent pricing and tracked USA delivery.
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C8A45D] hover:bg-[#DFC07A] border border-[#F2D898]/60 text-[#3B060D] text-xs font-bold transition-all shrink-0 w-fit"
          >
            Shop All Gifts <ArrowRight strokeWidth={2} size={14} />
          </Link>
        </div>

        {/* Budget Quick-Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-7">
          <span className="inline-flex items-center gap-1 text-[11px] font-brand font-bold uppercase tracking-wider text-[#F2D898] mr-1">
            <Tag01 size={12} /> Shop by Budget:
          </span>
          {BUDGET_LINKS.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="px-3.5 py-1.5 rounded-full bg-[#7A101E] hover:bg-[#9E1628] border border-[#C8A45D]/45 hover:border-[#F2D898] text-[#FAF6EE] text-xs font-semibold transition-all"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* 4 Gift Guide Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {GIFT_GUIDE_CARDS.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group flex flex-col justify-between rounded-2xl overflow-hidden bg-[#FAF6EE] text-[#4A0D14] border border-[#C8A45D]/55 hover:border-[#F2D898] shadow-lg hover:shadow-2xl transition-all duration-300"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3EBDD] relative">
                  <img
                    src={card.img}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#8B1E2D] border border-[#C8A45D]/60 text-[#FAF6EE] text-[10px] font-brand font-bold uppercase tracking-wider">
                    {card.badge}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#4A0D14] group-hover:text-[#9E1628] transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#644B4E] mt-1.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
              <div className="px-4 py-3 border-t border-[#C8A45D]/25 bg-[#F3EBDD]/55 flex items-center justify-between text-xs font-bold text-[#8B1E2D]">
                <span>{card.cta}</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        {/* Truthful Gifting Assurance Strip */}
        <div className="mt-7 pt-5 border-t border-[#C8A45D]/25 flex flex-wrap items-center justify-center sm:justify-between gap-4 text-[11px] text-[#FAF6EE]/85">
          <span className="inline-flex items-center gap-1.5">
            <Truck01 size={14} className="text-[#E2C88A]" /> Tracked USA Delivery Confirmed at Checkout
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldTick size={14} className="text-[#E2C88A]" /> Clear Return Policy &amp; Transparent Pricing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Gift01 size={14} className="text-[#E2C88A]" /> Curated Seasonal Styles for 2026
          </span>
        </div>
      </div>
    </section>
  );
}
