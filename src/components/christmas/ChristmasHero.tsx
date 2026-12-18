import { Link } from 'react-router-dom';
import { ArrowRight, Gift01, Lock01, Snowflake01, Stars01, Truck01 } from '@untitledui/icons';
import HeroSnowEffect from './HeroSnowEffect';

export default function ChristmasHero() {
  return (
    <section
      data-testid="christmas-hero"
      className="relative overflow-hidden bg-gradient-to-br from-[#4D0710] via-[#7A101E] to-[#9E1628] text-[#FAF6EE] border-b border-[#C8A45D]/40 py-9 sm:py-12 lg:py-14"
    >
      {/* Subtle festive ambient highlights (champagne gold + ruby) */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C8A45D]/15 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#D92B3E]/25 blur-3xl pointer-events-none"
      />

      {/* Light, subtle snow effect scoped strictly to the hero */}
      <HeroSnowEffect />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Holiday Editorial Copy & Actions */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#4A0912]/80 border border-[#C8A45D]/55 text-[#FAF6EE] text-[10px] sm:text-xs font-brand font-bold uppercase tracking-[0.18em] shadow-sm">
              <Snowflake01 strokeWidth={1.75} size={13} className="text-[#F2D898] shrink-0" />
              Christmas Collection 2026 · Fast USA Delivery
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FAF6EE] leading-[1.08] tracking-tight">
              Holiday Dressing.
              <br />
              <span className="text-[#F2D898] italic font-serif">
                Timeless Winter Luxury.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#FAF6EE]/90 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
              Discover evening dresses, tailored winter coats, cozy knitwear, and thoughtful gifts curated for festive gatherings and year-end celebrations across the USA.
            </p>

            {/* Primary & Secondary Holiday CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A45D] hover:bg-[#DFC07A] text-[#3B060D] border border-[#F2D898]/70 rounded-full font-bold text-xs sm:text-sm transition-all shadow-lg shadow-black/25 hover:scale-[1.01]"
              >
                Shop the Christmas Edit <ArrowRight strokeWidth={2} size={15} />
              </Link>
              <a
                href="#christmas-gift-guide"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#4A0912]/70 hover:bg-[#36050B]/90 text-[#F2D898] border border-[#C8A45D]/55 hover:border-[#F2D898] rounded-full font-bold text-xs sm:text-sm transition-all"
              >
                <Gift01 strokeWidth={1.75} size={15} /> Explore Gift Guide
              </a>
            </div>

            {/* Truthful Trust Points Row */}
            <div className="pt-4 border-t border-[#C8A45D]/30 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-2 text-left">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#4A0912]/80 border border-[#C8A45D]/40 text-[#F2D898] flex items-center justify-center shrink-0">
                  <Stars01 size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#FAF6EE] leading-tight">Curated Fashion</p>
                  <p className="text-[10px] text-[#FAF6EE]/75">Holiday-ready silhouettes</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#4A0912]/80 border border-[#C8A45D]/40 text-[#F2D898] flex items-center justify-center shrink-0">
                  <Truck01 strokeWidth={1.5} size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#FAF6EE] leading-tight">Fast USA Shipping</p>
                  <p className="text-[10px] text-[#FAF6EE]/75">Tracked delivery</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#4A0912]/80 border border-[#C8A45D]/40 text-[#F2D898] flex items-center justify-center shrink-0">
                  <Lock01 strokeWidth={1.5} size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#FAF6EE] leading-tight">Secure Checkout</p>
                  <p className="text-[10px] text-[#FAF6EE]/75">Encrypted payments</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Festive Visual */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-[#C8A45D]/50 bg-[#4A0912] aspect-[4/3] w-full max-h-[390px] lg:max-h-[430px]">
              <img
                src="/images/fashion/christmas-hero-red-suit.jpg"
                alt="Woman in tailored crimson red velvet suit — Luxedge Christmas 2026 Holiday Collection"
                width={1152}
                height={864}
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#3B060D]/70 via-transparent to-transparent pointer-events-none"
              />

              {/* Floating Holiday Edit Badge */}
              <div className="absolute bottom-3 left-3 sm:left-auto right-3 max-w-xs bg-[#4A0912]/92 backdrop-blur-md text-[#FAF6EE] p-3 rounded-xl shadow-xl border border-[#C8A45D]/50 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#9E1628] to-[#6B0F1A] border border-[#C8A45D]/65 text-[#F2D898] flex items-center justify-center shrink-0 shadow">
                  <Gift01 size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#F2D898] leading-tight">The Christmas Edit 2026</p>
                  <p className="text-[10px] text-[#FAF6EE]/90 leading-tight">Evening Dresses, Outerwear &amp; Gifts</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
