'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, RotateCcw, Save, Sparkles } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { RECIPES, recipeOrThrow } from '@/data/recipes';
import { findSlot, getKitchen } from '@/data/kitchens';
import { buildLabDelta, labStagesFor, toggleChoice, FLAVOUR_LABELS, BASE_FLAVOUR } from '@/lib/cooklab/rules';
import { computeQuote } from '@/lib/pricing/quote';
import { estimateTimeline } from '@/lib/planner/timeline';
import { evaluateSlot } from '@/lib/matching/engine';
import { formatINR } from '@/lib/money';
import { formatDuration } from '@/lib/clock';
import { Countertop } from './Countertop';
import { LiveRegion, Meter, Notice, Pill, SectionHeading, StateBadge } from '@/components/ui';

export function CookLabScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const { plan, bookings, labChoiceIds, dispatch, matchContext, hydrated } = usePlan();

  const bookingId = params.get('booking');
  const recipeParam = params.get('recipe');
  const booking = bookingId ? bookings[bookingId] : null;

  const [recipeId, setRecipeId] = useState(plan.recipeId);
  const [stageIndex, setStageIndex] = useState(0);
  const [announce, setAnnounce] = useState('');
  const [applied, setApplied] = useState<string | null>(null);
  const initialised = useRef(false);

  useEffect(() => {
    if (!hydrated || initialised.current) return;
    initialised.current = true;
    const next = booking?.recipeId ?? (recipeParam && RECIPES.some((r) => r.id === recipeParam) ? recipeParam : plan.recipeId);
    setRecipeId(next);
  }, [hydrated, booking, recipeParam, plan.recipeId]);

  const recipe = recipeOrThrow(recipeId);
  const labStages = labStagesFor(recipeId);
  const stage = recipe.stages[Math.min(stageIndex, recipe.stages.length - 1)];
  const stageChoices = labStages.find((s) => s.stageId === stage.id)?.choices ?? [];

  // Only choices belonging to this recipe count.
  const activeChoices = useMemo(
    () => labChoiceIds.filter((id) => labStages.some((s) => s.choices.some((c) => c.id === id))),
    [labChoiceIds, labStages],
  );

  const delta = useMemo(() => buildLabDelta(recipeId, activeChoices), [recipeId, activeChoices]);
  const baseFlavour = BASE_FLAVOUR[recipeId] ?? { heat: 3, richness: 3, tang: 3, roasted: 3 };

  const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) ?? null : null;
  const slot = plan.selectedKitchenId && plan.selectedSlotId ? findSlot(plan.selectedKitchenId, plan.selectedSlotId) ?? null : null;

  const originalPlan = useMemo(() => ({ ...plan, recipeId, labDelta: null }), [plan, recipeId]);
  const yourPlan = useMemo(() => ({ ...plan, recipeId, labDelta: delta }), [plan, recipeId, delta]);

  const originalQuote = useMemo(() => computeQuote(originalPlan, { kitchen, slot }), [originalPlan, kitchen, slot]);
  const yourQuote = useMemo(() => computeQuote(yourPlan, { kitchen, slot }), [yourPlan, kitchen, slot]);

  const burners = plan.burnerConstraint ?? kitchen?.burners ?? recipe.minBurners;
  const originalTime = estimateTimeline(recipe, plan.servings, burners);
  const yourTime = estimateTimeline(recipe, plan.servings, burners, { labDelta: delta });

  const match = useMemo(
    () => (kitchen && slot ? evaluateSlot(yourPlan, kitchen, slot, matchContext) : null),
    [yourPlan, kitchen, slot, matchContext],
  );

  const tokens = useMemo(
    () => [
      ...recipe.ingredients.slice(0, Math.min(stageIndex + 2, recipe.ingredients.length)).map((i) => i.id),
      ...activeChoices,
    ],
    [recipe, stageIndex, activeChoices],
  );

  function toggle(choiceId: string, label: string, consequence: string) {
    const next = toggleChoice(recipeId, activeChoices, choiceId);
    dispatch({ type: 'set-lab-choices', choiceIds: next });
    const added = next.includes(choiceId);
    setAnnounce(added ? `${label} applied. ${consequence}` : `${label} removed.`);
  }

  function applyToPlan() {
    if (activeChoices.length === 0) return;
    if (recipeId !== plan.recipeId) dispatch({ type: 'set-recipe', recipeId });
    if (booking && booking.status === 'confirmed') {
      dispatch({
        type: 'propose-revision',
        bookingId: booking.id,
        delta,
        note: `${activeChoices.length} Cook Lab change(s) proposed against a confirmed booking. The slot and price stay as booked until you confirm.`,
      });
      setApplied('proposed');
      setAnnounce('Proposed as a plan revision against your confirmed booking. Nothing about the booking changed yet.');
      return;
    }
    dispatch({ type: 'apply-lab', delta });
    setApplied('applied');
    setAnnounce('Cook Lab changes applied to the plan. Costs and venue compatibility were recomputed.');
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="text-sm text-charcoal-500">Warming up the Cook Lab…</p>
      </div>
    );
  }

  const timeDelta = yourTime.totalMin - originalTime.totalMin;
  const costDelta = yourQuote.totalPaise - originalQuote.totalPaise;
  const finished = stageIndex >= recipe.stages.length - 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SectionHeading
        kicker="Cook Lab"
        title="Play the dish before you cook it"
        lead="Every choice here changes simulated flavour, time, equipment or cost — and you can push the result back into the real plan."
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div>
          <p className="label mb-1.5">Recipe</p>
          <select
            className="field"
            value={recipeId}
            onChange={(e) => {
              setRecipeId(e.target.value);
              setStageIndex(0);
              dispatch({ type: 'set-lab-choices', choiceIds: [] });
              setApplied(null);
            }}
            aria-label="Recipe"
          >
            {RECIPES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} {r.labDepth === 'rich' ? '— deepest interactions' : ''}
              </option>
            ))}
          </select>
        </div>
        {booking ? (
          <Pill tone="dark">Loaded from booking {booking.id}</Pill>
        ) : (
          <Pill>Using the current planner state</Pill>
        )}
        <Pill tone={recipe.labDepth === 'rich' ? 'saffron' : 'neutral'}>
          {recipe.labDepth === 'rich' ? 'Rich rule set' : 'Standard rule set'}
        </Pill>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-5">
          <Countertop tokens={tokens} heat={delta.flavour.heat} stageTitle={stage.title} sequential={delta.sequential} />

          <section className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="label">
                  Stage {stageIndex + 1} of {recipe.stages.length}
                </p>
                <h2 className="text-lg font-semibold">{stage.title}</h2>
                <p className="mt-1 text-sm text-charcoal-700">{stage.blurb}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => setStageIndex((i) => Math.max(0, i - 1))}
                  disabled={stageIndex === 0}
                >
                  <ChevronLeft aria-hidden className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  className="btn-dark btn-sm"
                  onClick={() => setStageIndex((i) => Math.min(recipe.stages.length - 1, i + 1))}
                  disabled={finished}
                >
                  Next stage
                  <ChevronRight aria-hidden className="h-4 w-4" />
                </button>
              </div>
            </div>

            <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Stages">
              {recipe.stages.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setStageIndex(i)}
                    aria-current={i === stageIndex}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                      i === stageIndex
                        ? 'bg-charcoal text-cream'
                        : i < stageIndex
                          ? 'bg-basil-50 text-basil'
                          : 'bg-cream-200 text-charcoal-700'
                    }`}
                  >
                    {s.title}
                  </button>
                </li>
              ))}
            </ol>

            {stageChoices.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-charcoal/20 p-4 text-sm text-charcoal-700">
                Nothing to decide at this stage for {recipe.name} — move on. The stages with choices are highlighted in
                the list above once you reach them.
              </p>
            ) : (
              <ul className="mt-5 grid gap-2.5">
                {stageChoices.map((c) => {
                  const on = activeChoices.includes(c.id);
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => toggle(c.id, c.label, c.consequence)}
                        aria-pressed={on}
                        className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                          on ? 'border-saffron bg-saffron-50' : 'border-cream-200 bg-white hover:border-charcoal/35'
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold">{c.label}</p>
                          <Pill tone={c.kind === 'ingredient' ? 'basil' : 'neutral'}>{c.kind}</Pill>
                          {on ? <Pill tone="saffron">Applied</Pill> : null}
                        </div>
                        <p className="mt-1 text-sm text-charcoal-700">{c.blurb}</p>
                        {on ? (
                          <p className="mt-2 rounded-lg bg-white p-2.5 text-xs text-charcoal-700">{c.consequence}</p>
                        ) : null}
                        {c.dietaryNote ? (
                          <p className="mt-1.5 text-[11px] font-medium text-chilli">{c.dietaryNote}</p>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  const ids = stageChoices.map((c) => c.id);
                  dispatch({ type: 'set-lab-choices', choiceIds: activeChoices.filter((c) => !ids.includes(c)) });
                  setAnnounce('This stage reset.');
                }}
                disabled={!stageChoices.some((c) => activeChoices.includes(c.id))}
              >
                <RotateCcw aria-hidden className="h-3.5 w-3.5" />
                Reset this stage
              </button>
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  dispatch({ type: 'set-lab-choices', choiceIds: [] });
                  setApplied(null);
                  setAnnounce('All Cook Lab choices cleared. Any saved booking is untouched.');
                }}
                disabled={activeChoices.length === 0}
              >
                Reset the simulation
              </button>
            </div>
          </section>

          {finished ? (
            <section className="card p-5">
              <h2 className="font-display text-xl font-semibold">Dish recap</h2>
              <p className="mt-1 text-sm text-charcoal-700">
                {recipe.name} for {plan.servings}, {activeChoices.length} change
                {activeChoices.length === 1 ? '' : 's'} from the curated recipe.
              </p>

              <dl className="num mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Tile label="Planned cost" value={formatINR(originalQuote.totalPaise)} />
                <Tile label="Your version" value={formatINR(yourQuote.totalPaise)} tone={costDelta > 0 ? 'bad' : costDelta < 0 ? 'good' : 'default'} />
                <Tile label="Planned time" value={formatDuration(originalTime.totalMin)} />
                <Tile label="Your version" value={formatDuration(yourTime.totalMin)} tone={timeDelta > 0 ? 'warn' : 'default'} />
              </dl>

              {delta.notes.length > 0 ? (
                <ul className="mt-4 grid gap-1.5 text-sm text-charcoal-700">
                  {delta.notes.map((n, i) => (
                    <li key={i}>· {n}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-charcoal-700">
                  You cooked it exactly as written. Nothing to apply back.
                </p>
              )}

              <p className="mt-4 text-sm text-charcoal-700">
                Equipment used: {[...recipe.requiredEquipment, ...delta.addedEquipment].join(', ')}.
              </p>

              <div className="mt-5 border-t border-cream-200 pt-4">
                {applied ? (
                  <Notice tone="good" title={applied === 'proposed' ? 'Proposed as a revision' : 'Applied to the plan'}>
                    {applied === 'proposed'
                      ? 'Open the booking to confirm or discard it. The confirmed slot and price are preserved until you do.'
                      : 'Basket, timings and venue compatibility have all been recomputed from the new plan.'}
                  </Notice>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={applyToPlan}
                    disabled={activeChoices.length === 0}
                  >
                    <Save aria-hidden className="h-4 w-4" />
                    {booking?.status === 'confirmed' ? 'Propose this to the booking' : 'Apply to my cooking plan'}
                  </button>
                  <Link href="/planner" className="btn-ghost">
                    Back to the planner
                  </Link>
                  {booking ? (
                    <Link href={`/booking/${booking.id}`} className="btn-ghost">
                      Open the booking
                    </Link>
                  ) : null}
                </div>
                <p className="mt-2 text-[11px] text-charcoal-500">
                  Flavour readings are educational estimates, not measurements. A timer or an animation finishing is
                  never evidence that food is cooked through — judge that by the food.
                </p>
              </div>
            </section>
          ) : null}
        </div>

        <aside className="grid min-w-0 gap-5 lg:sticky lg:top-20 lg:h-fit">
          <div className="card p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Sparkles aria-hidden className="h-4 w-4 text-saffron" />
              Simulated flavour
            </h2>
            <div className="mt-4 grid gap-3">
              {FLAVOUR_LABELS.map(({ key, label }) => (
                <Meter key={key} label={label} value={delta.flavour[key]} />
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-charcoal-500">
              Educational estimates on a 0–10 scale, calibrated per recipe. Base reading for {recipe.name}:{' '}
              heat {baseFlavour.heat}, richness {baseFlavour.richness}, tang {baseFlavour.tang}, roasted{' '}
              {baseFlavour.roasted}.
            </p>
          </div>

          <div className="card p-5">
            <h2 className="text-lg font-semibold">Original plan vs your version</h2>
            <dl className="num mt-4 grid gap-2 text-sm">
              <CompareRow label="Cooking time" a={formatDuration(originalTime.totalMin)} b={formatDuration(yourTime.totalMin)} />
              <CompareRow label="Basket" a={formatINR(originalQuote.groceryPaise)} b={formatINR(yourQuote.groceryPaise)} />
              <CompareRow label="Total" a={formatINR(originalQuote.totalPaise)} b={formatINR(yourQuote.totalPaise)} />
              <CompareRow label="Per head" a={formatINR(originalQuote.perPersonPaise)} b={formatINR(yourQuote.perPersonPaise)} />
            </dl>

            {match ? (
              <div className="mt-4 border-t border-cream-200 pt-4">
                <p className="label mb-2">Still fits the booked slot?</p>
                <StateBadge state={match.state} />
                <ul className="mt-2 grid gap-1 text-xs text-charcoal-700">
                  {match.reasons
                    .filter((r) => r.severity !== 'info')
                    .slice(0, 3)
                    .map((r, i) => (
                      <li key={i}>· {r.message}</li>
                    ))}
                </ul>
              </div>
            ) : (
              <p className="mt-4 text-xs text-charcoal-500">
                No slot selected, so there is nothing to invalidate. Pick a venue in the planner to see this check.
              </p>
            )}

            {yourQuote.unpricedLabels.length > 0 ? (
              <p className="mt-3 rounded-lg bg-saffron-50 p-2.5 text-[11px] text-saffron-700">
                {yourQuote.unpricedLabels.join(', ')} has no catalogue price, so it is excluded from the total rather
                than guessed.
              </p>
            ) : null}
          </div>
        </aside>
      </div>
      <LiveRegion message={announce} />
    </div>
  );
}

function Tile({ label, value, tone = 'default' }: { label: string; value: string; tone?: 'default' | 'good' | 'bad' | 'warn' }) {
  const cls =
    tone === 'good' ? 'text-basil' : tone === 'bad' ? 'text-chilli' : tone === 'warn' ? 'text-saffron-700' : 'text-charcoal';
  return (
    <div className="rounded-xl bg-cream-200/50 p-3">
      <dt className="label">{label}</dt>
      <dd className={`mt-0.5 text-lg font-semibold ${cls}`}>{value}</dd>
    </div>
  );
}

function CompareRow({ label, a, b }: { label: string; a: string; b: string }) {
  const changed = a !== b;
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-charcoal-700">{label}</dt>
      <dd className="flex items-baseline gap-2">
        <span className={changed ? 'text-charcoal-500 line-through' : 'font-medium'}>{a}</span>
        {changed ? <span className="font-semibold text-saffron-700">{b}</span> : null}
      </dd>
    </div>
  );
}
