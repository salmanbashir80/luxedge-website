import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift01 } from '@untitledui/icons';
import { CHRISTMAS_REVERT_AT_ISO, getCountdownParts, type CountdownParts } from '../../config/seasonalTheme';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default function ChristmasAnnouncementBar() {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdownParts(new Date(), CHRISTMAS_REVERT_AT_ISO),
  );

  useEffect(() => {
    const tick = () => setCountdown(getCountdownParts(new Date(), CHRISTMAS_REVERT_AT_ISO));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (countdown.expired) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Christmas Sale Announcement"
      data-testid="christmas-announcement-bar"
      className="bg-gradient-to-r from-[#7A0E1B] via-[#9E1426] to-[#7A0E1B] text-[#FAF6EE] border-b border-[#C8A45D]/50 py-2 px-3 sm:px-4 select-none"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-x-3 gap-y-1.5 text-[11px] sm:text-xs">
        {/* Left badge + copy */}
        <div className="flex items-center justify-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#4A0912] border border-[#C8A45D]/55 text-[#F2D898] font-brand font-bold text-[10px] uppercase tracking-[0.14em] shrink-0">
            <Gift01 strokeWidth={1.75} size={12} className="text-[#E2C88A]" />
            The Christmas Sale
          </span>
          <span className="text-[#FAF6EE]/95 font-medium truncate">
            Holiday Event · Ends Dec 26
          </span>
        </div>

        {/* Center/Right live countdown + CTA */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-3 shrink-0">
          <div
            className="flex items-center gap-1 tabular-nums font-brand font-bold text-[10px] sm:text-[11px]"
            aria-label={`Time remaining: ${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds`}
            data-testid="christmas-countdown"
          >
            <span className="px-1.5 py-0.5 rounded bg-[#4A0912]/90 border border-[#C8A45D]/45 text-[#FAF6EE]">
              {pad2(countdown.days)}d
            </span>
            <span className="text-[#F2D898]/85" aria-hidden="true">:</span>
            <span className="px-1.5 py-0.5 rounded bg-[#4A0912]/90 border border-[#C8A45D]/45 text-[#FAF6EE]">
              {pad2(countdown.hours)}h
            </span>
            <span className="text-[#F2D898]/85" aria-hidden="true">:</span>
            <span className="px-1.5 py-0.5 rounded bg-[#4A0912]/90 border border-[#C8A45D]/45 text-[#FAF6EE]">
              {pad2(countdown.minutes)}m
            </span>
            <span className="text-[#F2D898]/85" aria-hidden="true">:</span>
            <span className="px-1.5 py-0.5 rounded bg-[#4A0912]/90 border border-[#C8A45D]/45 text-[#F2D898]">
              {pad2(countdown.seconds)}s
            </span>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#E2C88A] hover:text-white underline underline-offset-4 decoration-[#C8A45D]/70 transition-colors whitespace-nowrap"
          >
            Shop the Edit <ArrowRight strokeWidth={2} size={12} />
          </Link>
        </div>
      </div>
    </div>
  );
}
