'use client';

import { useMotion } from './motion';

/**
 * True when animation should be skipped: either the OS asked for reduced
 * motion or the visitor switched motion off in the header. SSR-safe — motion
 * reads as "on" until the browser preference is known.
 */
export function useReducedMotion(): boolean {
  return !useMotion().motionOn;
}
