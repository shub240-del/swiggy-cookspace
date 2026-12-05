'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { getKitchen } from '@/data/kitchens';
import { evaluateSlot } from '@/lib/matching/engine';
import { getRecipe } from '@/data/recipes';
import { getScenario } from '@/data/scenarios';
import { PlanHeader } from './PlanHeader';
import { AssistantPanel } from './AssistantPanel';
import { TimelinePanel } from './TimelinePanel';
import { BasketPanel } from './BasketPanel';
import { MatchPanel } from './MatchPanel';
import { GroupPanel } from '@/components/group/GroupPanel';
import { CostSummary } from '@/components/checkout/CostSummary';
import { Notice } from '@/components/ui';

export function PlannerScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const { plan, quote, hydrated, dispatch, matchContext } = usePlan();
  const applied = useRef(false);

  const scenarioId = params.get('scenario');
  const recipeId = params.get('recipe');

  // Deep links set up the plan once, after hydration, so a reload does not
  // keep overwriting edits the evaluator has made since.
  useEffect(() => {
    if (!hydrated || applied.current) return;
    applied.current = true;
    if (scenarioId && getScenario(scenarioId)) {
      dispatch({ type: 'load-scenario', scenarioId });
      return;
    }
    if (recipeId && getRecipe(recipeId) && recipeId !== plan.recipeId) {
      dispatch({ type: 'set-recipe', recipeId });
    }
  }, [hydrated, scenarioId, recipeId, dispatch, plan.recipeId]);

  const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) : null;
  const slotChosen = Boolean(plan.selectedKitchenId && plan.selectedSlotId);
  const blocked =
    kitchen && slotChosen
      ? (() => {
          const slot = kitchen.slots.find((s) => s.id === plan.selectedSlotId);
          if (!slot) return true;
          // Re-evaluated here so a kitchen marked incompatible can never be
          // carried into the booking screen just because it was selected.
          return evaluateSlot(plan, kitchen, slot, matchContext).state === 'unavailable';
        })()
      : true;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-6">
          <PlanHeader />
          <MatchPanel />
          <AssistantPanel />
          <TimelinePanel />
          <BasketPanel />
          <GroupPanel onLock={() => router.push('/book')} />
        </div>

        <aside className="min-w-0 lg:sticky lg:top-20 lg:h-fit">
          <div className="card p-5">
            <h2 className="text-lg font-semibold">What this costs</h2>
            <div className="mt-4">
              <CostSummary quote={quote} kitchenName={kitchen?.name ?? null} />
            </div>

            <div className="mt-5 border-t border-cream-200 pt-4">
              {blocked ? (
                <Notice tone="warn" title={slotChosen ? 'This venue cannot take the plan' : 'Pick a kitchen and slot'}>
                  {slotChosen
                    ? 'Apply one of the fixes above, or switch venue. Blocked venues are never bookable.'
                    : 'The booking opens once a compatible slot is selected.'}
                </Notice>
              ) : null}
              <button
                type="button"
                className="btn-primary mt-3 w-full"
                disabled={blocked}
                onClick={() => router.push('/book')}
              >
                Review and book
                <ArrowRight aria-hidden className="h-4 w-4" />
              </button>
              <Link href={`/cook-lab?recipe=${plan.recipeId}`} className="btn-ghost mt-2 w-full">
                Play it in the Cook Lab first
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
