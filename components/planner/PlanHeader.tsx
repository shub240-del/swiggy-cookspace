'use client';

import Link from 'next/link';
import { Info } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { CAMPUSES, getCampus } from '@/data/kitchens';
import { RECIPES, recipeOrThrow } from '@/data/recipes';
import { formatINR, rupees } from '@/lib/money';
import { Pill, Stepper, Toggle } from '@/components/ui';

export function PlanHeader() {
  const { plan, dispatch } = usePlan();
  const recipe = recipeOrThrow(plan.recipeId);
  const campus = getCampus(plan.campusId);

  return (
    <section className="card overflow-hidden" aria-labelledby="plan-heading">
      <div className="grid gap-5 p-5 sm:grid-cols-[150px_1fr] sm:gap-6">
        <img
          src={recipe.heroImage}
          alt={`Illustrated plate representing ${recipe.name}`}
          className="h-32 w-full rounded-2xl object-cover sm:h-36"
        />
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="label">Your plan</p>
              <h1 id="plan-heading" className="font-display text-2xl font-semibold leading-tight sm:text-3xl">
                {recipe.name}
              </h1>
              <p className="mt-1 text-sm text-charcoal-500">{recipe.region}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {plan.estimated ? <Pill tone="saffron">AI estimate — editable</Pill> : <Pill tone="basil">Curated recipe</Pill>}
              <Pill tone={recipe.dietTags.includes('non-veg') ? 'chilli' : 'basil'}>
                {recipe.dietTags.includes('non-veg') ? 'Non-veg' : 'Veg'}
              </Pill>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-charcoal-700">{recipe.cultural}</p>
          <p className="mt-2 flex gap-2 text-[11px] leading-relaxed text-charcoal-500">
            <Info aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {recipe.regionNote}
          </p>
        </div>
      </div>

      <div className="grid gap-4 border-t border-cream-200 bg-cream-200/30 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="label mb-2">Dish</p>
          <select
            className="field"
            value={plan.recipeId}
            onChange={(e) => dispatch({ type: 'set-recipe', recipeId: e.target.value })}
            aria-label="Dish"
          >
            {RECIPES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="label mb-2">Cooking for</p>
          <Stepper value={plan.servings} onChange={(n) => dispatch({ type: 'set-servings', servings: n })} min={1} max={16} label="servings" />
        </div>
        <div>
          <p className="label mb-2">Campus</p>
          <Toggle
            name="Campus"
            size="sm"
            value={plan.campusId}
            onChange={(v) => dispatch({ type: 'set-campus', campusId: v })}
            options={CAMPUSES.map((c) => ({ value: c.id, label: c.name.replace(' Campus', '') }))}
          />
        </div>
        <div>
          <p className="label mb-2">Budget per head — {formatINR(plan.perPersonBudgetPaise)}</p>
          <input
            type="range"
            min={50}
            max={600}
            step={25}
            value={Math.round(plan.perPersonBudgetPaise / 100)}
            onChange={(e) => dispatch({ type: 'set-budget', paise: rupees(Number(e.target.value)) })}
            className="w-full accent-saffron"
            aria-label="Budget per head in rupees"
          />
        </div>
      </div>

      {!campus.groceryAvailable ? (
        <p className="border-t border-cream-200 bg-saffron-50 px-5 py-3 text-xs text-saffron-700">
          {campus.name}: {campus.groceryNote}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 border-t border-cream-200 px-5 py-3">
        <Link href="/explore" className="btn-ghost btn-sm">
          Change kitchen
        </Link>
        <Link href={`/cook-lab?recipe=${plan.recipeId}`} className="btn-ghost btn-sm">
          Open Cook Lab
        </Link>
        <Link href="/evaluator" className="btn-ghost btn-sm">
          Evaluator View
        </Link>
      </div>
    </section>
  );
}
