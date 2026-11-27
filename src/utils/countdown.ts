// Giờ Việt Nam; đổi nếu lịch chiếu VN khác
export const RELEASE_TIMESTAMP = new Date('2026-12-18T00:00:00+07:00').getTime();
// Ngày công bố tại SDCC
export const ANNOUNCED_TIMESTAMP = new Date('2024-07-27T00:00:00-07:00').getTime();

export interface CountdownParts {
  d: number;
  h: number;
  m: number;
  s: number;
  total: number;
}

export type CountdownPhase = 'counting' | 'final' | 'arrived';

export interface CountdownState {
  parts: CountdownParts;
  threatPercent: number;
  phase: CountdownPhase;
}

/** Break a millisecond duration into whole days, hours, minutes, seconds, and total seconds. */
export function getCountdownParts(ms: number): CountdownParts {
  const total = Math.floor(Math.max(0, ms) / 1000);
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
    total,
  };
}

/** Format a non-negative integer to at least two digits with leading zero. */
export function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

/** Compute clamped Doom threat percentage (0–100) between SDCC announcement and release. */
export function getThreatPercent(
  nowMs: number,
  announcedMs: number = ANNOUNCED_TIMESTAMP,
  releaseMs: number = RELEASE_TIMESTAMP,
): number {
  const span = releaseMs - announcedMs;
  if (span <= 0) {
    return 100;
  }
  const raw = ((nowMs - announcedMs) / span) * 100;
  return Math.min(100, Math.max(0, raw));
}

/** Derive complete countdown parts, threat percentage, and UI phase for a timestamp. */
export function getCountdownState(
  nowMs: number,
  targetMs: number = RELEASE_TIMESTAMP,
  announcedMs: number = ANNOUNCED_TIMESTAMP,
): CountdownState {
  const parts = getCountdownParts(targetMs - nowMs);
  const threatPercent = getThreatPercent(nowMs, announcedMs, targetMs);
  const phase: CountdownPhase =
    parts.total === 0 ? 'arrived' : parts.total <= 10 ? 'final' : 'counting';

  return { parts, threatPercent, phase };
}
