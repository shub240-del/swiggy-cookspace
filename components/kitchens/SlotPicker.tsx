'use client';

import { Check, Lock, TimerOff } from 'lucide-react';
import { evaluateSlot, slotLifecycle, type MatchContext } from '@/lib/matching/engine';
import { formatINR } from '@/lib/money';
import { formatDuration, formatSlotRange, slotStartMs } from '@/lib/clock';
import { StateBadge } from '@/components/ui';
import type { Kitchen, Plan } from '@/lib/types';

export function SlotPicker({
  kitchen,
  plan,
  ctx,
  selectedSlotId,
  onSelect,
}: {
  kitchen: Kitchen;
  plan: Plan;
  ctx: MatchContext;
  selectedSlotId: string | null;
  onSelect: (slotId: string) => void;
}) {
  const rows = kitchen.slots.map((slot) => ({
    slot,
    lifecycle: slotLifecycle(kitchen, slot, ctx),
    result: evaluateSlot(plan, kitchen, slot, ctx),
    startMs: slotStartMs(ctx.baseDayMs, slot.dayOffset, slot.startMin),
  }));

  const openRows = rows.filter((r) => r.lifecycle === 'available' || r.slot.id === selectedSlotId);
  const closedRows = rows.filter((r) => r.lifecycle !== 'available' && r.slot.id !== selectedSlotId);

  return (
    <div>
      {openRows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-charcoal/20 p-4 text-sm text-charcoal-700">
          No open slots left here in the demo data. Try another venue, another day, or widen the group&apos;s time
          window.
        </p>
      ) : (
        <ul className="grid gap-2">
          {openRows.map(({ slot, result, startMs }) => {
            const selected = slot.id === selectedSlotId;
            const blocked = result.state === 'unavailable';
            return (
              <li key={slot.id}>
                <button
                  type="button"
                  onClick={() => onSelect(slot.id)}
                  aria-pressed={selected}
                  className={`flex min-h-[56px] w-full flex-wrap items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? 'border-charcoal bg-charcoal text-cream'
                      : blocked
                        ? 'border-chilli/25 bg-chilli-50/60 hover:border-chilli/45'
                        : 'border-cream-200 bg-white hover:border-charcoal/35'
                  }`}
                >
                  <div className="w-full sm:min-w-0 sm:flex-1">
                    <p className="num text-sm font-semibold">
                      {formatSlotRange(startMs, slot.durationMin, ctx.baseDayMs)}
                    </p>
                    <p className={`num text-xs ${selected ? 'text-cream/70' : 'text-charcoal-500'}`}>
                      {formatDuration(slot.durationMin)} slot · needs {formatDuration(result.requiredMinutes)} with
                      cleanup
                    </p>
                  </div>
                  <span className="num text-sm font-semibold">{formatINR(slot.pricePaise)}</span>
                  <StateBadge state={result.state} />
                  {selected ? <Check aria-hidden className="h-4 w-4" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {closedRows.length > 0 ? (
        <>
          <p className="label mt-4 mb-2">Not bookable</p>
          <ul className="grid gap-1.5">
            {closedRows.map(({ slot, lifecycle, startMs }) => (
              <li
                key={slot.id}
                className="flex items-center gap-2.5 rounded-xl border border-cream-200 bg-cream-200/40 p-2.5 text-xs text-charcoal-500"
              >
                {lifecycle === 'expired' ? (
                  <TimerOff aria-hidden className="h-3.5 w-3.5" />
                ) : (
                  <Lock aria-hidden className="h-3.5 w-3.5" />
                )}
                <span className="num">{formatSlotRange(startMs, slot.durationMin, ctx.baseDayMs)}</span>
                <span className="ml-auto uppercase tracking-[0.08em]">
                  {lifecycle === 'expired' ? 'Already started' : lifecycle === 'held' ? 'On hold by you' : 'Booked'}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}
