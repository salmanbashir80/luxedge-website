import type { CSSProperties } from 'react';

interface SnowflakeSpec {
  id: number;
  left: string;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
}

// Deterministic, subtle 30-flake field so snowfall renders consistently on SSR/CSR
// without runtime random allocations or main-thread animation loops.
const SNOWFLAKES: SnowflakeSpec[] = Array.from({ length: 30 }, (_, i) => {
  const leftPct = ((i * 37 + 11) % 98) + 1;
  const size = 2.5 + ((i * 13) % 4) * 0.8; // 2.5px – 4.9px
  const opacity = Number((0.28 + ((i * 7) % 5) * 0.08).toFixed(2)); // 0.28 – 0.60
  const duration = 10 + ((i * 11) % 9); // 10s – 18s
  const delay = -((i * 1.7) % duration); // negative delay so snow is visible on first paint
  const drift = (((i % 7) - 3) * 6); // -18px to +18px

  return {
    id: i,
    left: `${leftPct}%`,
    size,
    opacity,
    duration,
    delay,
    drift,
  };
});

/**
 * Subtle, GPU-composited snowfall overlay intended ONLY for the Christmas hero section.
 * Respects `prefers-reduced-motion: reduce` via CSS in `src/index.css`.
 */
export default function HeroSnowEffect() {
  return (
    <div
      className="christmas-hero-snow"
      aria-hidden="true"
      data-testid="christmas-hero-snow"
    >
      {SNOWFLAKES.map((flake) => {
        const style = {
          left: flake.left,
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          animationDuration: `${flake.duration}s`,
          animationDelay: `${flake.delay.toFixed(2)}s`,
          '--flake-opacity': String(flake.opacity),
          '--flake-drift': `${flake.drift}px`,
        } as CSSProperties;

        return <span key={flake.id} className="christmas-snowflake" style={style} />;
      })}
    </div>
  );
}
