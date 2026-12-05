'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Clock, Flame, IndianRupee } from 'lucide-react';
import { RECIPES } from '@/data/recipes';
import { recipeEstimate } from '@/lib/pricing/estimates';
import { formatINR } from '@/lib/money';
import { formatDuration } from '@/lib/clock';
import { usePlan } from '@/lib/planner/store';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { EmptyState, Pill, SectionHeading, Toggle } from '@/components/ui';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REGIONS = [
  { value: 'all', label: 'All regions' },
  { value: 'Maharashtra', label: 'Maharashtra' },
  { value: 'Odisha', label: 'Odisha' },
  { value: 'North India', label: 'North' },
  { value: 'South India', label: 'South' },
  { value: 'Pan-Indian home style', label: 'Everyday' },
  { value: 'Central & western India', label: 'Central & west' },
];

export function RecipeShelf() {
  const router = useRouter();
  const { dispatch } = usePlan();
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const [region, setRegion] = useState('all');
  const [maxTime, setMaxTime] = useState('999');
  const [maxCost, setMaxCost] = useState('999');
  const [equipment, setEquipment] = useState('any');

  const cards = useMemo(
    () =>
      RECIPES.map((r) => ({ recipe: r, estimate: recipeEstimate(r.id, 6) })).filter(({ recipe, estimate }) => {
        if (region !== 'all' && recipe.region !== region) return false;
        if (estimate.totalMinutes > Number(maxTime)) return false;
        if (estimate.perPersonGroceryPaise > Number(maxCost) * 100) return false;
        if (equipment === 'one-burner' && recipe.minBurners > 1) return false;
        if (equipment === 'no-cooker' && recipe.requiredEquipment.includes('pressure_cooker')) return false;
        return true;
      }),
    [region, maxTime, maxCost, equipment],
  );

  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.shelf-card', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        '.shelf-card',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: { trigger: scope.current, start: 'top 80%', once: true },
        },
      );
    },
    { scope, dependencies: [reduced] },
  );

  // Re-animate the grid when a filter changes so the change reads as a change.
  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo('.shelf-card', { opacity: 0.25, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.3, stagger: 0.03 });
    },
    { scope, dependencies: [region, maxTime, maxCost, equipment, reduced] },
  );

  function plan(recipeId: string) {
    dispatch({ type: 'set-recipe', recipeId });
    router.push(`/planner?recipe=${recipeId}`);
  }

  function lab(recipeId: string) {
    dispatch({ type: 'set-recipe', recipeId });
    router.push(`/cook-lab?recipe=${recipeId}`);
  }

  return (
    <section ref={scope} className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <SectionHeading
        kicker="Regional recipe shelf"
        title="Six dishes that actually get cooked in hostels"
        lead="Filtered by what a kitchen can take, not by what looks good. Every tile is playable — straight into the planner or the Cook Lab."
      />

      <div className="mt-8 grid gap-4 rounded-2xl border border-cream-200 bg-white/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Filter label="Region">
          <select className="field" value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Region">
            {REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Filter>
        <Filter label="Time">
          <Toggle
            name="Maximum time"
            size="sm"
            value={maxTime}
            onChange={setMaxTime}
            options={[
              { value: '45', label: 'Under 45m' },
              { value: '75', label: 'Under 75m' },
              { value: '999', label: 'Any' },
            ]}
          />
        </Filter>
        <Filter label="Ingredient budget">
          <Toggle
            name="Ingredient budget per head"
            size="sm"
            value={maxCost}
            onChange={setMaxCost}
            options={[
              { value: '40', label: '≤₹40' },
              { value: '80', label: '≤₹80' },
              { value: '999', label: 'Any' },
            ]}
          />
        </Filter>
        <Filter label="Equipment">
          <Toggle
            name="Equipment"
            size="sm"
            value={equipment}
            onChange={setEquipment}
            options={[
              { value: 'any', label: 'Any' },
              { value: 'one-burner', label: '1 burner' },
              { value: 'no-cooker', label: 'No cooker' },
            ]}
          />
        </Filter>
      </div>

      {cards.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Nothing matches that combination"
            body="The curated set is six dishes, so a tight filter can empty the shelf. Widen the time or budget and the tiles come back."
            action={
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  setRegion('all');
                  setMaxTime('999');
                  setMaxCost('999');
                  setEquipment('any');
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ recipe, estimate }) => (
            <li key={recipe.id} className="shelf-card card flex flex-col overflow-hidden">
              <img
                src={recipe.heroImage}
                alt={`Illustrated plate representing ${recipe.name}`}
                className="h-40 w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold">{recipe.name}</h3>
                    <p className="text-xs text-charcoal-500">{recipe.region}</p>
                  </div>
                  <Pill tone={recipe.dietTags.includes('non-veg') ? 'chilli' : 'basil'}>
                    {recipe.dietTags.includes('non-veg') ? 'Non-veg' : 'Veg'}
                  </Pill>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-charcoal-700">{recipe.cultural}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill>
                    <Clock aria-hidden className="h-3 w-3" /> {formatDuration(estimate.totalMinutes)}
                  </Pill>
                  <Pill>
                    <IndianRupee aria-hidden className="h-3 w-3" />
                    {formatINR(estimate.perPersonGroceryPaise).replace('₹', '')}/head
                  </Pill>
                  <Pill>
                    <Flame aria-hidden className="h-3 w-3" /> {recipe.minBurners} burner
                    {recipe.minBurners > 1 ? 's' : ''}
                  </Pill>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-charcoal-500">{recipe.regionNote}</p>
                <div className="mt-auto flex gap-2 pt-4">
                  <button type="button" onClick={() => plan(recipe.id)} className="btn-primary btn-sm flex-1">
                    Plan it
                  </button>
                  <button type="button" onClick={() => lab(recipe.id)} className="btn-ghost btn-sm flex-1">
                    Cook Lab
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="label mb-2">{label}</p>
      {children}
    </div>
  );
}
