'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from '@/lib/useReducedMotion';

const TOKEN_COLOURS = ['#C2500F', '#F0A63C', '#1E7F5C', '#8E4A1E', '#C8371F', '#D9A520'];

/**
 * The digital countertop. Ingredients animate into the pan as choices are
 * applied; a text status is published alongside for anyone who cannot see it.
 */
export function Countertop({
  tokens,
  heat,
  stageTitle,
  sequential,
}: {
  tokens: string[];
  heat: number;
  stageTitle: string;
  sequential: boolean;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.ct-token', { opacity: 1, scale: 1, y: 0 });
        gsap.set('.ct-steam', { opacity: 0.45 });
        return;
      }
      gsap.fromTo(
        '.ct-token',
        { opacity: 0, scale: 0.3, y: -70 },
        { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'back.out(1.7)', stagger: 0.07 },
      );
      gsap.to('.ct-steam', {
        y: -16,
        opacity: 0.15,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        stagger: 0.4,
      });
    },
    { scope, dependencies: [tokens.length, reduced] },
  );

  const flame = Math.min(1, Math.max(0.15, heat / 10));

  return (
    <div ref={scope} className="relative overflow-hidden rounded-2xl bg-charcoal p-5">
      <svg viewBox="0 0 420 240" className="h-auto w-full" role="img" aria-label={`Countertop illustration — ${stageTitle}`}>
        <defs>
          <radialGradient id="ctGlow" cx="50%" cy="78%" r="55%">
            <stop offset="0" stopColor="#FC8019" stopOpacity={flame * 0.65} />
            <stop offset="1" stopColor="#FC8019" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ctPan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4A4440" />
            <stop offset="1" stopColor="#23201D" />
          </linearGradient>
          <radialGradient id="ctInner" cx="50%" cy="40%" r="60%">
            <stop offset="0" stopColor="#8A4A1E" />
            <stop offset="1" stopColor="#3A2010" />
          </radialGradient>
        </defs>

        <rect width="420" height="240" fill="#1C1A17" />
        <rect y="186" width="420" height="54" fill="#2A2420" />
        <ellipse cx="210" cy="200" rx="150" ry="34" fill="url(#ctGlow)" />

        {/* steam */}
        {[150, 210, 270].map((x, i) => (
          <path
            key={x}
            className="ct-steam"
            d={`M${x} 92c14-22-10-36 4-56`}
            stroke="#FFF"
            strokeOpacity="0.3"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            opacity={0}
            style={{ transformOrigin: 'center', animationDelay: `${i * 0.3}s` }}
          />
        ))}

        {/* pan */}
        <ellipse cx="210" cy="160" rx="132" ry="46" fill="url(#ctPan)" />
        <ellipse cx="210" cy="156" rx="116" ry="38" fill="url(#ctInner)" />
        <rect x="340" y="152" width="72" height="9" rx="4.5" fill="#3A3430" />
        <rect x="336" y="150" width="14" height="13" rx="4" fill="#4A4440" />

        {/* ingredient tokens */}
        {tokens.map((t, i) => {
          const angle = (i / Math.max(1, tokens.length)) * Math.PI * 2;
          const r = 20 + (i % 3) * 22;
          return (
            <g key={`${t}-${i}`} className="ct-token">
              <circle
                cx={210 + Math.cos(angle) * r}
                cy={154 + Math.sin(angle) * r * 0.42}
                r={9 + (i % 3) * 2}
                fill={TOKEN_COLOURS[i % TOKEN_COLOURS.length]}
                opacity="0.95"
              />
            </g>
          );
        })}

        {/* burners */}
        {[120, 300].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={206} r="15" fill="#1C1A17" />
            <circle
              cx={x}
              cy={206}
              r="9"
              fill="#FC8019"
              opacity={sequential && i === 1 ? 0.12 : flame * 0.85}
            />
          </g>
        ))}
        <text x="120" y="233" fontSize="9" fill="#FFF8F0" opacity="0.5" textAnchor="middle">
          burner 1
        </text>
        <text x="300" y="233" fontSize="9" fill="#FFF8F0" opacity="0.5" textAnchor="middle">
          {sequential ? 'off' : 'burner 2'}
        </text>
      </svg>
      <p className="mt-3 text-center text-xs text-cream/65">
        {stageTitle} · {tokens.length} ingredient{tokens.length === 1 ? '' : 's'} in the pan
        {sequential ? ' · cooking one pot at a time' : ''}
      </p>
    </div>
  );
}
