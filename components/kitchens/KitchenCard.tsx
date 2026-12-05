'use client';

import Link from 'next/link';
import { Flame, MapPin, Users } from 'lucide-react';
import { formatINR } from '@/lib/money';
import { formatDuration, formatSlotRange, slotStartMs } from '@/lib/clock';
import type { MatchContext } from '@/lib/matching/engine';
import type { VenueOption } from '@/lib/matching/suggest';
import { Pill, StateBadge } from '@/components/ui';

const EQUIP_LABEL: Record<string, string> = {
  burner: 'Burners',
  pressure_cooker: 'Cooker',
  kadai: 'Kadai',
  large_pan: 'Large pan',
  fridge: 'Fridge',
  utensils: 'Utensils',
  mixer: 'Mixer',
  oven: 'Oven',
};

export function KitchenCard({
  option,
  ctx,
  onUse,
  highlight,
}: {
  option: VenueOption;
  ctx: MatchContext;
  onUse: (kitchenId: string, slotId: string) => void;
  highlight?: string;
}) {
  const { kitchen, slot, result, perPersonPaise } = option;
  const blockers = result?.reasons.filter((r) => r.severity === 'blocker') ?? [];
  const changes = result?.reasons.filter((r) => r.severity === 'change') ?? [];

  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="relative">
        <img src={kitchen.photo} alt={`Illustration of ${kitchen.name}`} className="h-36 w-full object-cover" />
        {highlight ? (
          <span className="absolute left-3 top-3 rounded-full bg-charcoal px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.07em] text-cream">
            {highlight}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold leading-tight">{kitchen.name}</h3>
            <p className="num mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-charcoal-500">
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden className="h-3 w-3" />
                {kitchen.distanceKm} km
                {kitchen.walkMin > 0 ? ` · ${kitchen.walkMin} min walk` : ' · needs transport'}
              </span>
            </p>
          </div>
          {result ? <StateBadge state={result.state} /> : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Pill>
            <Users aria-hidden className="h-3 w-3" /> Fits {kitchen.capacity}
          </Pill>
          <Pill>
            <Flame aria-hidden className="h-3 w-3" /> {kitchen.burners} burner{kitchen.burners > 1 ? 's' : ''}
          </Pill>
          {kitchen.equipment
            .filter((e) => e !== 'burner' && e !== 'utensils')
            .slice(0, 3)
            .map((e) => (
              <Pill key={e}>{EQUIP_LABEL[e] ?? e}</Pill>
            ))}
          <Pill tone={kitchen.nonVegAllowed ? 'basil' : 'saffron'}>
            {kitchen.nonVegAllowed ? 'Non-veg ok' : 'Veg only'}
          </Pill>
        </div>

        {kitchen.operator ? (
          <p className="label mt-3 !text-saffron-700">
            {kitchen.operator.type} · idle {kitchen.operator.idleWindow.toLowerCase()}
          </p>
        ) : null}
        <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{kitchen.blurb}</p>

        {slot ? (
          <p className="num mt-3 text-xs text-charcoal-700">
            Best slot: <strong>{formatSlotRange(slotStartMs(ctx.baseDayMs, slot.dayOffset, slot.startMin), slot.durationMin, ctx.baseDayMs)}</strong>{' '}
            · {formatDuration(slot.durationMin)} · {formatINR(slot.pricePaise)}
          </p>
        ) : (
          <p className="mt-3 text-xs text-charcoal-500">No slots in the demo data for this venue.</p>
        )}

        {blockers.length > 0 ? (
          <ul className="mt-3 grid gap-1 rounded-xl bg-chilli-50 p-3 text-xs text-chilli">
            {blockers.slice(0, 2).map((r, i) => (
              <li key={i}>· {r.message}</li>
            ))}
          </ul>
        ) : changes.length > 0 ? (
          <ul className="mt-3 grid gap-1 rounded-xl bg-saffron-50 p-3 text-xs text-saffron-700">
            {changes.slice(0, 2).map((r, i) => (
              <li key={i}>· {r.message}</li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
          <div>
            <p className="label">Per head, all in</p>
            <p className="num text-xl font-semibold">{formatINR(perPersonPaise)}</p>
          </div>
          <div className="flex gap-2">
            <Link href={`/kitchen/${kitchen.id}`} className="btn-ghost btn-sm">
              Details
            </Link>
            <button
              type="button"
              className="btn-primary btn-sm"
              disabled={!slot || result?.state === 'unavailable'}
              onClick={() => slot && onUse(kitchen.id, slot.id)}
            >
              Use this kitchen
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
