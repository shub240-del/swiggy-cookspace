'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { formatINR } from '@/lib/money';
import { useReducedMotion } from '@/lib/useReducedMotion';

/**
 * Counts a rupee figure up or down when it changes, so a price change reads as
 * a change. Transform/opacity only, and it snaps instantly under reduced motion.
 */
export function AnimatedRupees({
  paise,
  className = '',
  decimals = false,
}: {
  paise: number;
  className?: string;
  decimals?: boolean;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(paise);
  const prev = useRef(paise);
  const node = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prev.current === paise) return;
    const from = prev.current;
    prev.current = paise;
    if (reduced) {
      setDisplay(paise);
      return;
    }
    const obj = { v: from };
    const tween = gsap.to(obj, {
      v: paise,
      duration: 0.5,
      ease: 'power2.out',
      onUpdate: () => setDisplay(Math.round(obj.v)),
    });
    if (node.current) {
      gsap.fromTo(
        node.current,
        { scale: 1.06, color: paise > from ? '#C8371F' : '#1E7F5C' },
        { scale: 1, color: 'inherit', duration: 0.6, ease: 'power2.out', clearProps: 'color,scale' },
      );
    }
    return () => {
      tween.kill();
    };
  }, [paise, reduced]);

  return (
    <span ref={node} className={`num inline-block ${className}`}>
      {formatINR(display, { decimals })}
    </span>
  );
}

export function Delta({ paise }: { paise: number }) {
  if (paise === 0) return null;
  const up = paise > 0;
  return (
    <span
      className={`num ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        up ? 'bg-chilli-50 text-chilli' : 'bg-basil-50 text-basil'
      }`}
    >
      {up ? '+' : '−'}
      {formatINR(Math.abs(paise))}
    </span>
  );
}
