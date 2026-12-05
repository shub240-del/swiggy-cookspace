'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Site-wide motion preference.
 *
 * Motion is on by default, off when the OS asks for reduced motion, and the
 * header toggle can override either way. The choice is remembered per browser.
 * Every GSAP timeline reads this through `useReducedMotion`, and CSS reads the
 * `data-motion` attribute on <html>, so one switch stops everything.
 */

const STORAGE_KEY = 'cookspace:motion';

interface MotionValue {
  /** True when animation should run. */
  motionOn: boolean;
  /** True when the OS asked for reduced motion. */
  systemReduced: boolean;
  toggle: () => void;
}

const MotionContext = createContext<MotionValue | null>(null);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [systemReduced, setSystemReduced] = useState(false);
  const [override, setOverride] = useState<'on' | 'off' | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemReduced(e.matches);
    mq.addEventListener('change', onChange);
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'on' || saved === 'off') setOverride(saved);
    } catch {
      /* storage blocked: fall back to the OS preference */
    }
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const motionOn = override ? override === 'on' : !systemReduced;

  useEffect(() => {
    document.documentElement.dataset.motion = motionOn ? 'on' : 'off';
  }, [motionOn]);

  const toggle = useCallback(() => {
    const next = motionOn ? 'off' : 'on';
    setOverride(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* not remembered, still applied for this visit */
    }
  }, [motionOn]);

  const value = useMemo(() => ({ motionOn, systemReduced, toggle }), [motionOn, systemReduced, toggle]);
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion(): MotionValue {
  const ctx = useContext(MotionContext);
  if (ctx) return ctx;
  return { motionOn: true, systemReduced: false, toggle: () => {} };
}
