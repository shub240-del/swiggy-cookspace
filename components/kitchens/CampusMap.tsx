'use client';

import { useMemo } from 'react';
import type { MatchState } from '@/lib/types';
import type { VenueOption } from '@/lib/matching/suggest';

const STATE_FILL: Record<MatchState, string> = {
  fits: '#1E7F5C',
  'fits-with-change': '#FC8019',
  unavailable: '#C8371F',
};

/**
 * Schematic campus diagram. There is no map data behind this — venues are
 * placed by their fictional distance on a ring, and the component says so.
 */
export function CampusMap({
  options,
  selectedKitchenId,
  onSelect,
}: {
  options: VenueOption[];
  selectedKitchenId: string | null;
  onSelect: (kitchenId: string) => void;
}) {
  const maxKm = Math.max(1, ...options.map((o) => o.kitchen.distanceKm));

  const nodes = useMemo(
    () =>
      options.map((o, i) => {
        const angle = (-Math.PI / 2) + (i / Math.max(1, options.length)) * Math.PI * 2;
        const r = 38 + (o.kitchen.distanceKm / maxKm) * 102;
        return {
          option: o,
          x: 170 + Math.cos(angle) * r,
          y: 160 + Math.sin(angle) * r * 0.82,
        };
      }),
    [options, maxKm],
  );

  return (
    <figure className="card overflow-hidden">
      <svg viewBox="0 0 340 320" className="h-auto w-full" role="img" aria-label="Schematic diagram of venue distances from campus">
        <defs>
          <radialGradient id="campusGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FC8019" stopOpacity="0.2" />
            <stop offset="1" stopColor="#FC8019" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="340" height="320" fill="#FFF8F0" />
        {[48, 88, 128].map((r) => (
          <ellipse key={r} cx="170" cy="160" rx={r} ry={r * 0.82} fill="none" stroke="#E6D6C2" strokeDasharray="3 5" />
        ))}
        <ellipse cx="170" cy="160" rx="60" ry="50" fill="url(#campusGlow)" />
        {nodes.map(({ option, x, y }) => (
          <line key={`l-${option.kitchen.id}`} x1="170" y1="160" x2={x} y2={y} stroke="#DCC9B2" strokeWidth="1.2" />
        ))}
        <circle cx="170" cy="160" r="9" fill="#1C1A17" />
        <text x="170" y="183" textAnchor="middle" fontSize="10" fill="#6B625A" fontWeight="600">
          Campus gate
        </text>

        {nodes.map(({ option, x, y }) => {
          const selected = option.kitchen.id === selectedKitchenId;
          const fill = option.result ? STATE_FILL[option.result.state] : '#6B625A';
          return (
            <g key={option.kitchen.id} className="cursor-pointer" onClick={() => onSelect(option.kitchen.id)}>
              <circle cx={x} cy={y} r={selected ? 11 : 8} fill={fill} opacity={selected ? 1 : 0.85} />
              {selected ? <circle cx={x} cy={y} r="16" fill="none" stroke={fill} strokeWidth="1.5" opacity="0.5" /> : null}
              <text
                x={x}
                y={y - (selected ? 17 : 14)}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#1C1A17"
              >
                {option.kitchen.name.split(' ')[0]}
              </text>
              <text x={x} y={y + (selected ? 23 : 20)} textAnchor="middle" fontSize="8.5" fill="#6B625A">
                {option.kitchen.distanceKm} km
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="border-t border-cream-200 px-4 py-3 text-[11px] leading-relaxed text-charcoal-500">
        Schematic only. Venues are placed by their demo distance from a fictional campus gate — there is no map provider
        behind this and no real address is shown anywhere in the prototype.
      </figcaption>
    </figure>
  );
}
