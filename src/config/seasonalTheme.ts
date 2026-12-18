import { useEffect, useState } from 'react';

/**
 * Single master switch for the Christmas 2026 seasonal theme.
 * Flip this boolean to `false` (or set VITE_CHRISTMAS_THEME=false) to
 * immediately disable the Christmas theme across the storefront.
 */
export const CHRISTMAS_THEME_ENABLED = true;

/**
 * Automatic Dec 27 revert cutoff (2026-12-27 00:00:00 EST).
 * Once the clock reaches this timestamp, `isChristmasThemeActive()` returns
 * `false` automatically so the site reverts to its standard LuxEdge theme
 * without requiring a midnight deploy. Also used as the live sale countdown target.
 */
export const CHRISTMAS_REVERT_AT_ISO = '2026-12-27T00:00:00-05:00';

export const CHRISTMAS_THEME_CONFIG = {
  enabled: CHRISTMAS_THEME_ENABLED,
  revertAtIso: CHRISTMAS_REVERT_AT_ISO,
  saleEndIso: CHRISTMAS_REVERT_AT_ISO,
  colors: {
    pine: '#16382B',
    pineDark: '#0E271E',
    pineMid: '#1E4636',
    cranberry: '#8B1E2D',
    cranberryDark: '#6E1421',
    gold: '#C8A45D',
    goldLight: '#E2C88A',
    cream: '#FAF6EE',
    creamWarm: '#F3EBDD',
  },
} as const;

export interface SeasonalThemeOptions {
  enabled?: boolean;
  envOverride?: string;
  revertAtIso?: string;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function normalizeEnvOverride(raw: unknown): boolean | null {
  if (typeof raw !== 'string') return null;
  const val = raw.trim().toLowerCase();
  if (val === 'false' || val === '0' || val === 'off') return false;
  if (val === 'true' || val === '1' || val === 'on') return true;
  return null;
}

/**
 * Determines whether the Christmas 2026 theme should be active at `now`.
 * Precedence:
 * 1. Explicit `VITE_CHRISTMAS_THEME` env override (`false`/`0`/`off` or `true`/`1`/`on`)
 * 2. Master switch `CHRISTMAS_THEME_ENABLED` (or `options.enabled`)
 * 3. Automatic cutoff check (`now < CHRISTMAS_REVERT_AT_ISO`)
 */
export function isChristmasThemeActive(
  now: Date = new Date(),
  options?: SeasonalThemeOptions,
): boolean {
  const rawEnv =
    options?.envOverride !== undefined
      ? options.envOverride
      : (import.meta.env?.VITE_CHRISTMAS_THEME as string | undefined);
  const envFlag = normalizeEnvOverride(rawEnv);
  if (envFlag !== null) {
    return envFlag;
  }

  const enabled = options?.enabled ?? CHRISTMAS_THEME_ENABLED;
  if (!enabled) {
    return false;
  }

  const cutoffMs = new Date(options?.revertAtIso ?? CHRISTMAS_REVERT_AT_ISO).getTime();
  if (Number.isNaN(cutoffMs)) {
    return false;
  }
  return now.getTime() < cutoffMs;
}

/**
 * Computes clamped non-negative countdown parts toward `targetIso`.
 */
export function getCountdownParts(
  now: Date = new Date(),
  targetIso: string = CHRISTMAS_REVERT_AT_ISO,
): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  const diffMs = targetMs - now.getTime();
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, expired: false };
}

/**
 * React hook returning whether the Christmas 2026 theme is currently active.
 * Re-checks every 60 seconds so an open browser tab also reverts cleanly when Dec 27 arrives.
 */
export function useChristmasTheme(): boolean {
  const [active, setActive] = useState<boolean>(() => isChristmasThemeActive());

  useEffect(() => {
    const refresh = () => setActive(isChristmasThemeActive());
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return active;
}
