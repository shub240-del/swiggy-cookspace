import type { Paise } from './types';

/** Rupees -> paise. Rejects anything that is not a finite number. */
export function rupees(n: number): Paise {
  if (!Number.isFinite(n)) throw new Error('rupees() needs a finite number');
  return Math.round(n * 100);
}

export function formatINR(paise: Paise, opts: { decimals?: boolean } = {}): string {
  if (!Number.isFinite(paise)) return '—';
  const sign = paise < 0 ? '-' : '';
  const abs = Math.abs(paise);
  if (opts.decimals) {
    const whole = Math.floor(abs / 100);
    const frac = String(abs % 100).padStart(2, '0');
    return `${sign}₹${groupIndian(whole)}.${frac}`;
  }
  return `${sign}₹${groupIndian(Math.round(abs / 100))}`;
}

/** 1,23,456 grouping. */
function groupIndian(n: number): string {
  const s = String(n);
  if (s.length <= 3) return s;
  const head = s.slice(0, s.length - 3);
  const tail = s.slice(-3);
  return `${head.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${tail}`;
}

/**
 * Split `total` across `heads` so every share is a whole paise value and the
 * shares sum back to `total` exactly. The remainder goes to the first heads in
 * list order, which is deterministic and therefore testable.
 */
export function splitEvenly(total: Paise, heads: number): Paise[] {
  if (heads <= 0) return [];
  const base = Math.floor(total / heads);
  const remainder = total - base * heads;
  return Array.from({ length: heads }, (_, i) => base + (i < remainder ? 1 : 0));
}

export function clampInt(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n)));
}
