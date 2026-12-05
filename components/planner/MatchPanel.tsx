'use client';

import { useMemo, useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Wand2 } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { findSlot, getKitchen } from '@/data/kitchens';
import { evaluateSlot, evaluateKitchen } from '@/lib/matching/engine';
import { budgetFixes, escapeRoutes, highlights, rankVenues } from '@/lib/matching/suggest';
import { formatINR } from '@/lib/money';
import { formatDuration, formatSlotRange, slotStartMs } from '@/lib/clock';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { EmptyState, Notice, StateBadge } from '@/components/ui';
import { SlotPicker } from '@/components/kitchens/SlotPicker';

export function MatchPanel() {
  const { plan, matchContext, dispatch, quote } = usePlan();
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) ?? null : null;
  const slot = plan.selectedKitchenId && plan.selectedSlotId ? findSlot(plan.selectedKitchenId, plan.selectedSlotId) ?? null : null;

  const result = useMemo(
    () => (kitchen && slot ? evaluateSlot(plan, kitchen, slot, matchContext) : kitchen ? evaluateKitchen(plan, kitchen, matchContext).best : null),
    [kitchen, slot, plan, matchContext],
  );

  const escapes = useMemo(
    () => (kitchen ? escapeRoutes(plan, kitchen, slot, matchContext) : null),
    [kitchen, slot, plan, matchContext],
  );

  const fixes = useMemo(() => budgetFixes(plan, matchContext, kitchen, slot), [plan, matchContext, kitchen, slot]);
  const venues = useMemo(() => rankVenues(plan, matchContext), [plan, matchContext]);
  const marks = useMemo(() => highlights(venues), [venues]);

  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo('.match-row', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.05 });
    },
    { scope, dependencies: [result?.state, plan.selectedSlotId, plan.recipeId, plan.servings, reduced] },
  );

  if (!kitchen) {
    return (
      <section className="card p-5" aria-labelledby="match-heading">
        <h2 id="match-heading" className="text-lg font-semibold">
          Kitchen match
        </h2>
        <div className="mt-4">
          <EmptyState
            title="No kitchen selected yet"
            body="Pick a venue and the planner checks burners, equipment, capacity, venue policy, slot length and budget against this exact plan."
            action={
              <Link href="/explore" className="btn-primary btn-sm">
                Find a kitchen near me
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const blockers = result?.reasons.filter((r) => r.severity === 'blocker') ?? [];
  const changes = result?.reasons.filter((r) => r.severity === 'change') ?? [];
  const infos = result?.reasons.filter((r) => r.severity === 'info') ?? [];

  return (
    <section ref={scope} className="card p-5" aria-labelledby="match-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="match-heading" className="text-lg font-semibold">
            Kitchen match
          </h2>
          <p className="mt-1 text-sm text-charcoal-700">
            {kitchen.name}
            {slot
              ? ` · ${formatSlotRange(
                  slotStartMs(matchContext.baseDayMs, slot.dayOffset, slot.startMin),
                  slot.durationMin,
                  matchContext.baseDayMs,
                )}`
              : ' · no slot picked yet'}
          </p>
          <p className="num mt-0.5 text-xs text-charcoal-500">
            {kitchen.distanceKm} km from campus ·{' '}
            {kitchen.walkMin > 0
              ? `about ${kitchen.walkMin} min on foot`
              : 'too far to walk — budget travel time each way'}
          </p>
        </div>
        {result ? <StateBadge state={result.state} /> : null}
      </div>

      {result ? (
        <dl className="num mt-4 grid grid-cols-3 gap-3 rounded-xl bg-cream-200/50 p-3 text-sm">
          <div>
            <dt className="label">Cooking needs</dt>
            <dd className="mt-0.5 font-semibold">{formatDuration(result.requiredMinutes)}</dd>
          </div>
          <div>
            <dt className="label">Slot</dt>
            <dd className="mt-0.5 font-semibold">{formatDuration(result.slotMinutes)}</dd>
          </div>
          <div>
            <dt className="label">Kitchen price</dt>
            <dd className="mt-0.5 font-semibold">{formatINR(result.pricePaise)}</dd>
          </div>
        </dl>
      ) : null}

      {blockers.length > 0 ? (
        <ul className="mt-4 grid gap-2">
          {blockers.map((r, i) => (
            <li key={i} className="match-row rounded-xl bg-chilli-50 p-3 text-sm text-chilli">
              <p>{r.message}</p>
              {r.fix ? (
                <button
                  type="button"
                  className="btn-ghost btn-sm mt-2"
                  onClick={() => dispatch({ type: 'apply-fix', action: r.fix!.action })}
                >
                  <Wand2 aria-hidden className="h-3.5 w-3.5" />
                  {r.fix.label}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {changes.length > 0 ? (
        <ul className="mt-3 grid gap-2">
          {changes.map((r, i) => (
            <li key={i} className="match-row rounded-xl bg-saffron-50 p-3 text-sm text-saffron-700">
              {r.message}
            </li>
          ))}
        </ul>
      ) : null}

      {infos.length > 0 ? (
        <ul className="mt-3 grid gap-1 text-xs text-charcoal-500">
          {infos.map((r, i) => (
            <li key={i}>· {r.message}</li>
          ))}
        </ul>
      ) : null}

      {blockers.length > 0 && escapes ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {escapes.keepDish ? (
            <FixCard
              title="Keep the dish, move the booking"
              lines={[
                `${escapes.keepDish.kitchen.name}, ${escapes.keepDish.kitchen.distanceKm} km away.`,
                formatSlotRange(
                  slotStartMs(
                    matchContext.baseDayMs,
                    escapes.keepDish.slot.dayOffset,
                    escapes.keepDish.slot.startMin,
                  ),
                  escapes.keepDish.slot.durationMin,
                  matchContext.baseDayMs,
                ),
                `${formatINR(escapes.keepDish.slot.pricePaise)} for the slot.`,
              ]}
              cta="Switch venue"
              onApply={() => dispatch({ type: 'apply-fix', action: escapes.keepDish!.action })}
            />
          ) : null}
          {escapes.keepSlot ? (
            <FixCard
              title={`Keep the slot, cook ${escapes.keepSlot.recipeName}`}
              lines={escapes.keepSlot.changes}
              cta={`Switch to ${escapes.keepSlot.recipeName}`}
              onApply={() => dispatch({ type: 'apply-fix', action: escapes.keepSlot!.action })}
            />
          ) : null}
          {!escapes.keepDish && !escapes.keepSlot ? (
            <div className="sm:col-span-2">
              <Notice tone="bad" title="Nothing in the demo data fits as it stands">
                Try a smaller group, the other campus, or a different dish. The explorer lists the exact blocker for
                every venue.
              </Notice>
            </div>
          ) : null}
        </div>
      ) : null}

      {fixes.length > 0 ? (
        <div className="mt-5">
          <p className="label mb-2">
            You&apos;re {formatINR(quote.overBudgetPerPersonPaise)} over per person — two ways to get back under
          </p>
          <ul className="grid gap-2">
            {fixes.map((f, i) => (
              <li key={i} className="match-row flex flex-wrap items-center gap-3 rounded-xl border border-cream-200 bg-white p-3">
                <div className="w-full sm:min-w-0 sm:flex-1">
                  <p className="text-sm font-semibold">{f.label}</p>
                  <p className="text-xs text-charcoal-500">{f.detail}</p>
                </div>
                <span className="num text-sm font-semibold">{formatINR(f.perPersonPaise)}</span>
                <button type="button" className="btn-ghost btn-sm" onClick={() => dispatch({ type: 'apply-fix', action: f.action })}>
                  Apply
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-charcoal-500">
            Mandatory recipe ingredients are never removed to hit a budget. Optional extras are only dropped if you pick
            that explicitly.
          </p>
        </div>
      ) : null}

      <div className="mt-5 border-t border-cream-200 pt-4">
        <p className="label mb-2">Slots at {kitchen.name}</p>
        <SlotPicker
          kitchen={kitchen}
          plan={plan}
          ctx={matchContext}
          selectedSlotId={plan.selectedSlotId}
          onSelect={(slotId) => dispatch({ type: 'select-slot', kitchenId: kitchen.id, slotId })}
        />
      </div>

      {marks.anyFit ? (
        <div className="mt-5 grid gap-2 border-t border-cream-200 pt-4 sm:grid-cols-2">
          {marks.closestFit && marks.closestFit.kitchen.id !== kitchen.id && marks.closestFit.slot ? (
            <AltRow
              label="Closest that works"
              name={marks.closestFit.kitchen.name}
              detail={`${marks.closestFit.kitchen.distanceKm} km · ${formatINR(marks.closestFit.perPersonPaise)}/head`}
              onApply={() =>
                dispatch({
                  type: 'select-slot',
                  kitchenId: marks.closestFit!.kitchen.id,
                  slotId: marks.closestFit!.slot!.id,
                })
              }
            />
          ) : null}
          {marks.cheapestFit && marks.cheapestFit.kitchen.id !== kitchen.id && marks.cheapestFit.slot ? (
            <AltRow
              label="Cheapest that works"
              name={marks.cheapestFit.kitchen.name}
              detail={`${formatINR(marks.cheapestFit.perPersonPaise)}/head`}
              onApply={() =>
                dispatch({
                  type: 'select-slot',
                  kitchenId: marks.cheapestFit!.kitchen.id,
                  slotId: marks.cheapestFit!.slot!.id,
                })
              }
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function FixCard({
  title,
  lines,
  cta,
  onApply,
}: {
  title: string;
  lines: string[];
  cta: string;
  onApply: () => void;
}) {
  return (
    <div className="match-row rounded-2xl border border-saffron/35 bg-saffron-50 p-4">
      <p className="font-semibold text-saffron-700">{title}</p>
      <ul className="mt-2 grid gap-1 text-xs text-charcoal-700">
        {lines.map((l, i) => (
          <li key={i}>· {l}</li>
        ))}
      </ul>
      <button type="button" className="btn-dark btn-sm mt-3" onClick={onApply}>
        {cta}
        <ArrowRight aria-hidden className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function AltRow({
  label,
  name,
  detail,
  onApply,
}: {
  label: string;
  name: string;
  detail: string;
  onApply: () => void;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-cream-200 bg-white p-3">
      <div className="min-w-0 flex-1">
        <p className="label">{label}</p>
        <p className="truncate text-sm font-semibold">{name}</p>
        <p className="num text-xs text-charcoal-500">{detail}</p>
      </div>
      <button type="button" className="btn-ghost btn-sm" onClick={onApply}>
        Switch
      </button>
    </div>
  );
}
