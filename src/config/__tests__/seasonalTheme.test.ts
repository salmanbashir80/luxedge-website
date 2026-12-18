import { describe, expect, it } from 'vitest';
import {
  CHRISTMAS_REVERT_AT_ISO,
  CHRISTMAS_THEME_CONFIG,
  CHRISTMAS_THEME_ENABLED,
  getCountdownParts,
  isChristmasThemeActive,
} from '../seasonalTheme';

describe('seasonalTheme (Christmas 2026 config & Dec 27 revert flag)', () => {
  it('exposes the pine green, cranberry, gold, and cream theme palette', () => {
    expect(CHRISTMAS_THEME_ENABLED).toBe(true);
    expect(CHRISTMAS_REVERT_AT_ISO).toBe('2026-12-27T00:00:00-05:00');
    expect(CHRISTMAS_THEME_CONFIG.colors).toMatchObject({
      pine: '#16382B',
      pineDark: '#0E271E',
      cranberry: '#8B1E2D',
      gold: '#C8A45D',
      cream: '#FAF6EE',
    });
  });

  it('is active before Dec 27, 2026 00:00 EST', () => {
    expect(isChristmasThemeActive(new Date('2026-12-18T12:00:00-05:00'))).toBe(true);
    expect(isChristmasThemeActive(new Date('2026-12-26T23:59:59-05:00'))).toBe(true);
  });

  it('automatically reverts to false on and after Dec 27, 2026 00:00 EST', () => {
    expect(isChristmasThemeActive(new Date('2026-12-27T00:00:00-05:00'))).toBe(false);
    expect(isChristmasThemeActive(new Date('2026-12-28T00:00:00-05:00'))).toBe(false);
  });

  it('immediately switches off when the single enabled flag is false, even before Dec 27', () => {
    expect(
      isChristmasThemeActive(new Date('2026-12-18T12:00:00-05:00'), { enabled: false }),
    ).toBe(false);
  });

  it('respects VITE_CHRISTMAS_THEME environment overrides', () => {
    expect(
      isChristmasThemeActive(new Date('2026-12-18T12:00:00-05:00'), { envOverride: 'false' }),
    ).toBe(false);
    expect(
      isChristmasThemeActive(new Date('2026-12-18T12:00:00-05:00'), { envOverride: '0' }),
    ).toBe(false);
    expect(
      isChristmasThemeActive(new Date('2026-12-28T12:00:00-05:00'), { envOverride: 'true' }),
    ).toBe(true);
    expect(
      isChristmasThemeActive(new Date('2026-12-28T12:00:00-05:00'), { envOverride: 'on' }),
    ).toBe(true);
  });

  it('computes accurate countdown parts and clamps to zero after expiry', () => {
    const remaining = getCountdownParts(new Date('2026-12-24T21:30:15-05:00'));
    expect(remaining).toEqual({
      days: 2,
      hours: 2,
      minutes: 29,
      seconds: 45,
      expired: false,
    });

    const atExpiry = getCountdownParts(new Date('2026-12-27T00:00:00-05:00'));
    expect(atExpiry).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      expired: true,
    });

    const pastExpiry = getCountdownParts(new Date('2026-12-29T10:00:00-05:00'));
    expect(pastExpiry).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      expired: true,
    });
  });
});
