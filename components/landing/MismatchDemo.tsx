'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Flame, Timer } from 'lucide-react';
import { basePlan } from '@/data/scenarios';
import { getKitchen, findSlot } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { evaluateSlot, defaultMatchContext } from '@/lib/matching/engine';
import { escapeRoutes } from '@/lib/matching/suggest';
import { computeQuote } from '@/lib/pricing/quote';
import { formatINR } from '@/lib/money';
import { formatDuration, formatSlotRange, slotStartMs } from '@/lib/clock';
import { usePlan } from '@/lib/planner/store';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { Notice, SectionHeading, StateBadge } from '@/components/ui';

type Route = 'none' | 'keep-dish' | 'keep-slot';

export function MismatchDemo() {
  const router = useRouter();
  const { dispatch } = usePlan();
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [route, setRoute] = useState<Route>('none');

  const ctx = useMemo(() => defaultMatchContext(), []);

  const model = useMemo(() => {
    const plan = basePlan('chicken-curry-rice', {
      servings: 6,
      selectedKitchenId: 'hostel-lane-community',
      selectedSlotId: 'hl-d1-a',
    });
    const kitchen = getKitchen('hostel-lane-community')!;
    const slot = findSlot('hostel-lane-community', 'hl-d1-a')!;
    const failure = evaluateSlot(plan, kitchen, slot, ctx);
    const escapes = escapeRoutes(plan, kitchen, slot, ctx);
    const baseQuote = computeQuote(plan, { kitchen, slot });
    return { plan, kitchen, slot, failure, escapes, baseQuote };
  }, [ctx]);

  const resolved = useMemo(() => {
    if (route === 'keep-dish' && model.escapes.keepDish) {
      const { kitchen, slot, result } = model.escapes.keepDish;
      const plan = { ...model.plan, selectedKitchenId: kitchen.id, selectedSlotId: slot.id };
      return {
        title: `Same curry, at ${kitchen.name}`,
        state: result.state,
        quote: computeQuote(plan, { kitchen, slot }),
        lines: [
          `${formatSlotRange(slotStartMs(ctx.baseDayMs, slot.dayOffset, slot.startMin), slot.durationMin, ctx.baseDayMs)}.`,
          `${kitchen.burners} burners and a pressure cooker, ${kitchen.distanceKm} km from the hostel instead of ${model.kitchen.distanceKm} km.`,
          `Needs ${formatDuration(result.requiredMinutes)} including cleanup, against a ${formatDuration(result.slotMinutes)} slot.`,
        ],
        apply: () => {
          dispatch({ type: 'load-scenario', scenarioId: 'hero' });
          dispatch({ type: 'apply-fix', action: { type: 'switch-kitchen', kitchenId: kitchen.id, slotId: slot.id } });
          router.push('/planner');
        },
      };
    }
    if (route === 'keep-slot' && model.escapes.keepSlot) {
      const keep = model.escapes.keepSlot;
      const plan = { ...model.plan, recipeId: keep.recipeId, choices: {}, qtyOverrides: {}, labDelta: null };
      return {
        title: `Same slot, ${keep.recipeName} instead`,
        state: keep.result.state,
        quote: computeQuote(plan, { kitchen: model.kitchen, slot: model.slot }),
        lines: keep.changes,
        apply: () => {
          dispatch({ type: 'load-scenario', scenarioId: 'hero' });
          dispatch({ type: 'apply-fix', action: { type: 'switch-recipe', recipeId: keep.recipeId } });
          router.push('/planner');
        },
      };
    }
    return null;
  }, [route, model, ctx, dispatch, router]);

  useGSAP(
    () => {
      if (reduced || !resolved) return;
      gsap.fromTo('.fix-panel', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
      gsap.fromTo('.fix-line', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.06, delay: 0.1 });
    },
    { scope, dependencies: [route, reduced] },
  );

  const recipe = recipeOrThrow('chicken-curry-rice');
  const blockers = model.failure.reasons.filter((r) => r.severity !== 'info');

  return (
    <section ref={scope} className="bg-charcoal py-20 text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="label mb-2 text-saffron">See a mismatch get fixed</p>
          <h2 className="text-3xl font-semibold leading-[1.1] sm:text-4xl">
            The nearest kitchen cannot cook your dinner. Now what?
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-cream/75">
            Six friends, chicken curry and rice, ₹250 a head. Hostel Lane is forty seconds away and has one burner and a
            one-hour slot. This is the moment the product either helps or wastes everyone&apos;s evening.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-cream/15 bg-cream/5 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-xl font-semibold">{model.kitchen.name}</p>
                <p className="num text-sm text-cream/60">
                  {model.kitchen.distanceKm} km ·{' '}
                  {formatSlotRange(
                    slotStartMs(ctx.baseDayMs, model.slot.dayOffset, model.slot.startMin),
                    model.slot.durationMin,
                    ctx.baseDayMs,
                  )}
                </p>
              </div>
              <StateBadge state={model.failure.state} />
            </div>

            <ul className="mt-5 grid gap-2.5">
              {blockers.map((r, i) => (
                <li key={i} className="flex gap-2.5 rounded-xl bg-cream/5 p-3 text-sm text-cream/85">
                  {r.kind === 'burners' ? (
                    <Flame aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                  ) : (
                    <Timer aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-saffron" />
                  )}
                  <span>{r.message}</span>
                </li>
              ))}
            </ul>

            <dl className="num mt-5 grid grid-cols-3 gap-3 border-t border-cream/15 pt-4 text-sm">
              <div>
                <dt className="label text-cream/50">Needs</dt>
                <dd className="mt-0.5 font-semibold">{formatDuration(model.failure.requiredMinutes)}</dd>
              </div>
              <div>
                <dt className="label text-cream/50">Slot</dt>
                <dd className="mt-0.5 font-semibold">{formatDuration(model.failure.slotMinutes)}</dd>
              </div>
              <div>
                <dt className="label text-cream/50">Burners</dt>
                <dd className="mt-0.5 font-semibold">
                  {model.kitchen.burners} of {recipe.minBurners}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <p className="label mb-3 text-cream/55">Two ways out — pick one</p>
            <div className="grid gap-3">
              <OptionButton
                active={route === 'keep-dish'}
                title="Keep the dish, change the kitchen"
                detail={
                  model.escapes.keepDish
                    ? `${model.escapes.keepDish.kitchen.name}, ${model.escapes.keepDish.kitchen.distanceKm} km away`
                    : 'No fitting venue in the demo data'
                }
                onClick={() => setRoute('keep-dish')}
                disabled={!model.escapes.keepDish}
              />
              <OptionButton
                active={route === 'keep-slot'}
                title="Keep the slot, change the menu"
                detail={
                  model.escapes.keepSlot
                    ? `${model.escapes.keepSlot.recipeName} fits this kitchen and this hour`
                    : 'No simpler dish fits this slot'
                }
                onClick={() => setRoute('keep-slot')}
                disabled={!model.escapes.keepSlot}
              />
            </div>

            {resolved ? (
              <div className="fix-panel mt-4 rounded-2xl border border-saffron/35 bg-saffron/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display text-lg font-semibold">{resolved.title}</p>
                  <StateBadge state={resolved.state} />
                </div>
                <ul className="mt-3 grid gap-1.5 text-sm text-cream/85">
                  {resolved.lines.map((l, i) => (
                    <li key={i} className="fix-line">
                      · {l}
                    </li>
                  ))}
                </ul>
                <div className="num mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-cream/15 pt-4">
                  <div>
                    <p className="label text-cream/50">Per head</p>
                    <p className="text-2xl font-semibold">{formatINR(resolved.quote.perPersonPaise)}</p>
                  </div>
                  <div className="text-right text-sm text-cream/70">
                    <p>
                      was {formatINR(model.baseQuote.perPersonPaise)} · budget {formatINR(model.baseQuote.budgetPaise)}
                    </p>
                    <p className={resolved.quote.overBudgetPerPersonPaise > 0 ? 'text-saffron' : 'text-basil'}>
                      {resolved.quote.overBudgetPerPersonPaise > 0
                        ? `${formatINR(resolved.quote.overBudgetPerPersonPaise)} over`
                        : 'Within budget'}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={resolved.apply} className="btn-primary btn-sm mt-4">
                  Apply this and open the planner
                  <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-cream/20 p-5 text-sm text-cream/60">
                Pick one and the consequence appears here — cost, timing, equipment and what changes about the food.
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 max-w-3xl">
          <Notice tone="info">
            <span className="text-charcoal-700">
              Both routes are computed by the same matcher the explorer uses. An adaptation that changes the dish says so
              — swapping a chicken curry for poha is a different meal, not the same one made faster.
            </span>
          </Notice>
        </div>
      </div>
    </section>
  );
}

function OptionButton({
  active,
  title,
  detail,
  onClick,
  disabled,
}: {
  active: boolean;
  title: string;
  detail: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`min-h-[44px] rounded-2xl border p-4 text-left transition-colors disabled:opacity-45 ${
        active ? 'border-saffron bg-saffron/15' : 'border-cream/15 bg-cream/5 hover:border-cream/35'
      }`}
    >
      <p className="font-semibold">{title}</p>
      <p className="mt-0.5 text-sm text-cream/65">{detail}</p>
    </button>
  );
}
