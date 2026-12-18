import { Link } from 'react-router-dom';
import { ArrowRight, Gift01, Lock01, Snowflake01, Stars01, Truck01 } from '@untitledui/icons';
import HeroSnowEffect from './HeroSnowEffect';

export default function ChristmasHero() {
  return (
    <section
      data-testid="christmas-hero"
      className="relative overflow-hidden bg-gradient-to-br from-[#0E271E] via-[#16382B] to-[#1E4636] text-[#FAF6EE] border-b border-[#C8A45D]/35 py-9 sm:py-12 lg:py-14"
    >
      {/* Subtle festive ambient highlights (gold + cranberry) */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C8A45D]/12 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#8B1E2D]/20 blur-3xl pointer-events-none"
      />

      {/* Light, subtle snow effect scoped strictly to the hero */}
      <HeroSnowEffect />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Holiday Editorial Copy & Actions */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#8B1E2D]/85 border border-[#C8A45D]/50 text-[#FAF6EE] text-[10px] sm:text-xs font-brand font-bold uppercase tracking-[0.18em] shadow-sm">
              <Snowflake01 strokeWidth={1.75} size={13} className="text-[#E2C88A] shrink-0" />
              Christmas Collection 2026 · Fast USA Delivery
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FAF6EE] leading-[1.08] tracking-tight">
              Holiday Dressing.
              <br />
              <span className="text-[#E2C88A] italic font-serif">
                Timeless Winter Luxury.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#FAF6EE]/85 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
              Discover evening dresses, tailored winter coats, cozy knitwear, and thoughtful gifts curated for festive gatherings and year-end celebrations across the USA.
            </p>

            {/* Primary & Secondary Holiday CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#8B1E2D] hover:bg-[#6E1421] text-[#FAF6EE] border border-[#C8A45D]/55 rounded-full font-bold text-xs sm:text-sm transition-all shadow-lg shadow-black/25 hover:scale-[1.01]"
              >
                Shop the Christmas Edit <ArrowRight strokeWidth={2} size={15} />
              </Link>
              <a
                href="#christmas-gift-guide"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#0E271E]/60 hover:bg-[#0E271E]/90 text-[#E2C88A] border border-[#C8A45D]/50 hover:border-[#E2C88A] rounded-full font-bold text-xs sm:text-sm transition-all"
              >
                <Gift01 strokeWidth={1.75} size={15} /> Explore Gift Guide
              </a>
            </div>

            {/* Truthful Trust Points Row */}
            <div className="pt-4 border-t border-[#C8A45D]/25 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-2 text-left">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#0E271E]/80 border border-[#C8A45D]/35 text-[#E2C88A] flex items-center justify-center shrink-0">
                  <Stars01 size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#FAF6EE] leading-tight">Curated Fashion</p>
                  <p className="text-[10px] text-[#FAF6EE]/70">Holiday-ready silhouettes</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#0E271E]/80 border border-[#C8A45D]/35 text-[#E2C88A] flex items-center justify-center shrink-0">
                  <Truck01 strokeWidth={1.5} size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#FAF6EE] leading-tight">Fast USA Shipping</p>
                  <p className="text-[10px] text-[#FAF6EE]/70">Tracked delivery</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#0E271E]/80 border border-[#C8A45D]/35 text-[#E2C88A] flex items-center justify-center shrink-0">
                  <Lock01 strokeWidth={1.5} size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#FAF6EE] leading-tight">Secure Checkout</p>
                  <p className="text-[10px] text-[#FAF6EE]/70">Encrypted payments</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Festive Visual */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-[#C8A45D]/45 bg-[#0E271E] aspect-[4/3] w-full max-h-[380px] lg:max-h-[420px]">
              <img
                src="/images/fashion/women-clothing.jpg"
                alt="Luxedge Christmas 2026 Holiday Fashion Collection"
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0E271E]/75 via-transparent to-transparent pointer-events-none"
              />

              {/* Floating Holiday Edit Badge */}
              <div className="absolute bottom-3 left-3 sm:left-auto right-3 max-w-xs bg-[#0E271E]/92 backdrop-blur-md text-[#FAF6EE] p-3 rounded-xl shadow-xl border border-[#C8A45D]/45 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8B1E2D] to-[#6E1421] border border-[#C8A45D]/60 text-[#E2C88A] flex items-center justify-center shrink-0 shadow">
                  <Gift01 size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#E2C88A] leading-tight">The Christmas Edit 2026</p>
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
