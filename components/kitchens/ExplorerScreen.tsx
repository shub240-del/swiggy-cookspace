'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutGrid, Map as MapIcon, SlidersHorizontal } from 'lucide-react';
import { CAMPUSES, getCampus } from '@/data/kitchens';
import { RECIPES, recipeOrThrow } from '@/data/recipes';
import { usePlan } from '@/lib/planner/store';
import { highlights, rankVenues } from '@/lib/matching/suggest';
import { formatINR, rupees } from '@/lib/money';
import { formatDuration } from '@/lib/clock';
import { EmptyState, LiveRegion, Notice, Pill, SectionHeading, Stepper, Toggle } from '@/components/ui';
import { KitchenCard } from './KitchenCard';
import { CampusMap } from './CampusMap';
import type { EquipmentId } from '@/lib/types';

const EQUIPMENT_FILTERS: { id: EquipmentId; label: string }[] = [
  { id: 'pressure_cooker', label: 'Pressure cooker' },
  { id: 'kadai', label: 'Kadai' },
  { id: 'large_pan', label: 'Large pan' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'mixer', label: 'Mixer' },
  { id: 'oven', label: 'Oven' },
];

export function ExplorerScreen() {
  const router = useRouter();
  const { plan, matchContext, dispatch, hydrated } = usePlan();

  const [view, setView] = useState<'list' | 'map'>('list');
  const [minBurners, setMinBurners] = useState(1);
  const [maxDistance, setMaxDistance] = useState('99');
  const [maxPerHead, setMaxPerHead] = useState('99999');
  const [needEquipment, setNeedEquipment] = useState<EquipmentId[]>([]);
  const [nonVegOnly, setNonVegOnly] = useState(false);
  const [compatibleOnly, setCompatibleOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const campus = getCampus(plan.campusId);
  const recipe = recipeOrThrow(plan.recipeId);

  const allOptions = useMemo(() => rankVenues(plan, matchContext), [plan, matchContext]);
  const marks = useMemo(() => highlights(allOptions), [allOptions]);

  const options = useMemo(
    () =>
      allOptions.filter((o) => {
        if (o.kitchen.burners < minBurners) return false;
        if (o.kitchen.distanceKm > Number(maxDistance)) return false;
        if (o.perPersonPaise > Number(maxPerHead)) return false;
        if (nonVegOnly && !o.kitchen.nonVegAllowed) return false;
        if (needEquipment.some((e) => !o.kitchen.equipment.includes(e))) return false;
        if (compatibleOnly && o.result?.state === 'unavailable') return false;
        return true;
      }),
    [allOptions, minBurners, maxDistance, maxPerHead, nonVegOnly, needEquipment, compatibleOnly],
  );

  function use(kitchenId: string, slotId: string) {
    dispatch({ type: 'select-slot', kitchenId, slotId });
    router.push('/planner');
  }

  function clearFilters() {
    setMinBurners(1);
    setMaxDistance('99');
    setMaxPerHead('99999');
    setNeedEquipment([]);
    setNonVegOnly(false);
    setCompatibleOnly(false);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        kicker="Find a kitchen near me"
        title="Kitchens near campus, checked against your plan"
        lead="Every card is scored by the same matcher the planner uses. A venue marked unavailable cannot be booked from here — you have to change something first."
      />

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div>
          <p className="label mb-1.5">Campus</p>
          <Toggle
            name="Campus"
            value={plan.campusId}
            onChange={(v) => dispatch({ type: 'set-campus', campusId: v })}
            options={CAMPUSES.map((c) => ({ value: c.id, label: c.name.replace(' Campus', '') }))}
          />
        </div>
        <div>
          <p className="label mb-1.5">Current plan</p>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="dark">{recipe.name}</Pill>
            <Pill>{plan.servings} people</Pill>
            <Pill>{formatINR(plan.perPersonBudgetPaise)}/head</Pill>
          </div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Toggle
            name="View"
            size="sm"
            value={view}
            onChange={(v) => setView(v as 'list' | 'map')}
            options={[
              { value: 'list', label: 'List' },
              { value: 'map', label: 'Map' },
            ]}
          />
          <button
            type="button"
            className="btn-ghost btn-sm lg:hidden"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
          >
            <SlidersHorizontal aria-hidden className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {!campus.groceryAvailable ? (
        <div className="mt-5">
          <Notice tone="warn" title="No grocery delivery at this campus">
            {campus.groceryNote} The basket is disabled and the plan switches to bring-your-own — booking still works.
          </Notice>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
          <div className="card sticky top-20 p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Filters</p>
              <button type="button" onClick={clearFilters} className="text-xs font-semibold text-saffron-700 hover:underline">
                Clear
              </button>
            </div>

            <div className="mt-4 grid gap-4">
              <div>
                <p className="label mb-2">Group size</p>
                <Stepper value={plan.servings} onChange={(n) => dispatch({ type: 'set-servings', servings: n })} min={1} max={16} label="group size" />
              </div>

              <div>
                <p className="label mb-2">Budget per head</p>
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
                <p className="num mt-1 text-sm font-semibold">{formatINR(plan.perPersonBudgetPaise)}</p>
              </div>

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
                <p className="label mb-2">Minimum burners</p>
                <Toggle
                  name="Minimum burners"
                  size="sm"
                  value={String(minBurners)}
                  onChange={(v) => setMinBurners(Number(v))}
                  options={[
                    { value: '1', label: '1+' },
                    { value: '2', label: '2+' },
                    { value: '3', label: '3+' },
                  ]}
                />
              </div>

              <div>
                <p className="label mb-2">Walking distance</p>
                <Toggle
                  name="Distance"
                  size="sm"
                  value={maxDistance}
                  onChange={setMaxDistance}
                  options={[
                    { value: '1', label: '≤1 km' },
                    { value: '4', label: '≤4 km' },
                    { value: '99', label: 'Any' },
                  ]}
                />
              </div>

              <div>
                <p className="label mb-2">Max per head</p>
                <Toggle
                  name="Max per head"
                  size="sm"
                  value={maxPerHead}
                  onChange={setMaxPerHead}
                  options={[
                    { value: '15000', label: '≤₹150' },
                    { value: '25000', label: '≤₹250' },
                    { value: '99999', label: 'Any' },
                  ]}
                />
              </div>

              <fieldset>
                <legend className="label mb-2">Equipment</legend>
                <div className="grid gap-1.5">
                  {EQUIPMENT_FILTERS.map((e) => (
                    <label key={e.id} className="flex min-h-[32px] items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-saffron"
                        checked={needEquipment.includes(e.id)}
                        onChange={() =>
                          setNeedEquipment((cur) =>
                            cur.includes(e.id) ? cur.filter((x) => x !== e.id) : [...cur, e.id],
                          )
                        }
                      />
                      {e.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-1.5 border-t border-cream-200 pt-3">
                <label className="flex min-h-[32px] items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4 accent-saffron" checked={nonVegOnly} onChange={() => setNonVegOnly((v) => !v)} />
                  Allows non-veg cooking
                </label>
                <label className="flex min-h-[32px] items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-saffron"
                    checked={compatibleOnly}
                    onChange={() => setCompatibleOnly((v) => !v)}
                  />
                  Compatible with current plan
                </label>
              </div>
            </div>
          </div>
        </aside>

        <div>
          {marks.anyFit ? (
            <div className="mb-5 grid gap-3 sm:grid-cols-2">
              {marks.closestFit ? (
                <SummaryTile
                  label="Closest that works"
                  name={marks.closestFit.kitchen.name}
                  detail={`${marks.closestFit.kitchen.distanceKm} km · ${formatINR(marks.closestFit.perPersonPaise)}/head`}
                />
              ) : null}
              {marks.cheapestFit ? (
                <SummaryTile
                  label="Cheapest that works"
                  name={marks.cheapestFit.kitchen.name}
                  detail={`${formatINR(marks.cheapestFit.perPersonPaise)}/head · ${formatDuration(
                    marks.cheapestFit.result?.slotMinutes ?? 0,
                  )} slot`}
                />
              ) : null}
            </div>
          ) : (
            <div className="mb-5">
              <Notice tone="bad" title="Nothing on this campus can take the plan as it stands">
                Every venue is blocked on equipment, policy, capacity or timing. Change the dish, shrink the group, or
                look at the other campus — the planner lists the specific blocker for each venue.
              </Notice>
            </div>
          )}

          {view === 'map' ? (
            <div className="mb-5">
              <CampusMap
                options={options}
                selectedKitchenId={plan.selectedKitchenId}
                onSelect={(id) => {
                  const o = options.find((x) => x.kitchen.id === id);
                  if (o?.slot) dispatch({ type: 'select-slot', kitchenId: id, slotId: o.slot.id });
                }}
              />
            </div>
          ) : null}

          {options.length === 0 ? (
            <EmptyState
              title="No venues match those filters"
              body="Loosen a filter, extend the time window, or switch campus. The demo has six venues across two campuses."
              action={
                <button type="button" onClick={clearFilters} className="btn-ghost btn-sm">
                  Clear filters
                </button>
              }
            />
          ) : (
            <ul className="grid gap-5 md:grid-cols-2">
              {options.map((o) => (
                <li key={o.kitchen.id}>
                  <KitchenCard
                    option={o}
                    ctx={matchContext}
                    onUse={use}
                    highlight={
                      o.kitchen.id === marks.closestFit?.kitchen.id
                        ? 'Closest fit'
                        : o.kitchen.id === marks.cheapestFit?.kitchen.id
                          ? 'Cheapest fit'
                          : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          )}

          <p className="mt-6 flex items-center gap-2 text-xs text-charcoal-500">
            {view === 'map' ? <MapIcon aria-hidden className="h-3.5 w-3.5" /> : <LayoutGrid aria-hidden className="h-3.5 w-3.5" />}
            All venues, prices, slots and distances are fictional demo data seeded in <code>data/kitchens</code>.
          </p>
        </div>
      </div>

      <LiveRegion
        message={
          hydrated
            ? `${options.length} venues shown. ${options.filter((o) => o.result?.state === 'fits').length} fit the current plan.`
            : ''
        }
      />
    </div>
  );
}

function SummaryTile({ label, name, detail }: { label: string; name: string; detail: string }) {
  return (
    <div className="card-flat p-4">
      <p className="label">{label}</p>
      <p className="mt-1 font-semibold">{name}</p>
      <p className="num text-xs text-charcoal-500">{detail}</p>
    </div>
  );
}
