'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Info, X } from 'lucide-react';
import { getKitchen, getCampus } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { usePlan } from '@/lib/planner/store';
import { evaluateKitchen } from '@/lib/matching/engine';
import { requiredEquipment } from '@/lib/planner/timeline';
import { formatINR } from '@/lib/money';
import { Notice, Pill, StateBadge } from '@/components/ui';
import { SlotPicker } from './SlotPicker';
import type { EquipmentId } from '@/lib/types';

const ALL_EQUIPMENT: { id: EquipmentId; label: string }[] = [
  { id: 'burner', label: 'Burners' },
  { id: 'pressure_cooker', label: 'Pressure cooker' },
  { id: 'kadai', label: 'Kadai' },
  { id: 'large_pan', label: 'Large pan / stock pot' },
  { id: 'utensils', label: 'Knives, boards, utensils' },
  { id: 'fridge', label: 'Fridge access' },
  { id: 'mixer', label: 'Mixer-grinder' },
  { id: 'oven', label: 'Oven' },
];

export function KitchenDetail({ kitchenId }: { kitchenId: string }) {
  const router = useRouter();
  const { plan, matchContext, dispatch, quote } = usePlan();
  const kitchen = getKitchen(kitchenId);
  if (!kitchen) return null;

  const campus = getCampus(kitchen.campusId);
  const recipe = recipeOrThrow(plan.recipeId);
  const { best, bestSlot } = evaluateKitchen(plan, kitchen, matchContext);
  const needed = requiredEquipment(recipe, plan.labDelta);
  const selectedSlotId = plan.selectedKitchenId === kitchen.id ? plan.selectedSlotId : null;

  const kitchenIdResolved = kitchen.id;
  const choose = (slotId: string) => {
    dispatch({ type: 'select-slot', kitchenId: kitchenIdResolved, slotId });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href="/explore" className="btn-ghost btn-sm">
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        All kitchens
      </Link>

      <div className="mt-5 overflow-hidden rounded-3xl border border-cream-200 bg-white">
        <img src={kitchen.photo} alt={`Illustration of ${kitchen.name}`} className="h-48 w-full object-cover sm:h-60" />
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-semibold">{kitchen.name}</h1>
              <p className="mt-1 text-sm text-charcoal-500">
                {kitchen.address} · {campus.name}
              </p>
              <p className="num mt-1 text-sm text-charcoal-700">
                {kitchen.distanceKm} km
                {kitchen.walkMin > 0 ? ` · about ${kitchen.walkMin} min on foot` : ' · needs an auto or the campus bus'}
              </p>
            </div>
            <div className="text-right">
              {best ? <StateBadge state={best.state} /> : null}
              {bestSlot ? (
                <p className="num mt-2 text-2xl font-semibold">{formatINR(bestSlot.pricePaise)}</p>
              ) : null}
              <p className="text-xs text-charcoal-500">kitchen price for the best slot</p>
            </div>
          </div>

          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-charcoal-700">{kitchen.blurb}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Pill>Fits {kitchen.capacity}</Pill>
            <Pill>{kitchen.burners} burners</Pill>
            <Pill tone={kitchen.nonVegAllowed ? 'basil' : 'saffron'}>
              {kitchen.nonVegAllowed ? 'Non-veg allowed' : 'Vegetarian only'}
            </Pill>
            <Pill>{kitchen.cleanupBufferMin} min cleanup inside the slot</Pill>
          </div>

          {kitchen.operator ? (
            <div className="mt-5 grid gap-3 rounded-2xl border border-cream-200 bg-cream/60 p-4 sm:grid-cols-3">
              <div>
                <p className="label">Run by</p>
                <p className="mt-1 text-sm font-semibold">{kitchen.operator.type}</p>
                <p className="mt-0.5 text-xs text-charcoal-500">{kitchen.operator.licence}</p>
              </div>
              <div>
                <p className="label">Busy with its own service</p>
                <p className="mt-1 text-sm text-charcoal-700">{kitchen.operator.ownService}</p>
              </div>
              <div>
                <p className="label">Rents its idle hours</p>
                <p className="mt-1 text-sm text-charcoal-700">{kitchen.operator.idleWindow}</p>
              </div>
              <p className="text-sm italic leading-relaxed text-charcoal-700 sm:col-span-3">
                Why the operator rents it: {kitchen.operator.why}
              </p>
            </div>
          ) : null}

          {kitchen.partnerPricing ? (
            <div className="mt-5">
              <Notice tone="info" title={kitchen.partnerPricing.label}>
                {kitchen.partnerPricing.note}
              </Notice>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-6">
          <section className="card p-5">
            <h2 className="text-lg font-semibold">Equipment checklist</h2>
            <p className="mt-1 text-sm text-charcoal-700">
              Checked against {recipe.name} for {plan.servings}.
            </p>
            <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
              {ALL_EQUIPMENT.map((e) => {
                const has = kitchen.equipment.includes(e.id);
                const need = needed.includes(e.id);
                return (
                  <li
                    key={e.id}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-sm ${
                      need && !has
                        ? 'border-chilli/30 bg-chilli-50 text-chilli'
                        : has
                          ? 'border-cream-200 bg-white'
                          : 'border-cream-200 bg-cream-200/40 text-charcoal-500'
                    }`}
                  >
                    {has ? (
                      <Check aria-hidden className="h-4 w-4 text-basil" />
                    ) : (
                      <X aria-hidden className="h-4 w-4" />
                    )}
                    <span className="flex-1">{e.label}</span>
                    {need ? (
                      <span className="text-[10px] font-semibold uppercase tracking-[0.07em]">
                        {has ? 'needed · ok' : 'needed · missing'}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-semibold">What is included</h2>
            <ul className="mt-3 grid gap-1.5 text-sm text-charcoal-700">
              {kitchen.included.map((i) => (
                <li key={i} className="flex gap-2">
                  <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-basil" />
                  {i}
                </li>
              ))}
            </ul>
            <h3 className="mt-5 text-sm font-semibold uppercase tracking-[0.1em] text-charcoal-500">House rules</h3>
            <ul className="mt-2 grid gap-1.5 text-sm text-charcoal-700">
              {kitchen.rules.map((r) => (
                <li key={r} className="flex gap-2">
                  <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-charcoal-500" />
                  {r}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-fit">
          <div className="card p-5">
            <h2 className="text-lg font-semibold">Pick a slot</h2>
            <p className="mt-1 text-sm text-charcoal-700">
              Each slot is checked against the plan, including {kitchen.cleanupBufferMin} minutes of cleanup.
            </p>
            <div className="mt-4">
              <SlotPicker
                kitchen={kitchen}
                plan={plan}
                ctx={matchContext}
                selectedSlotId={selectedSlotId}
                onSelect={choose}
              />
            </div>

            {best && best.reasons.filter((r) => r.severity !== 'info').length > 0 ? (
              <ul className="mt-4 grid gap-1.5 text-xs">
                {best.reasons
                  .filter((r) => r.severity !== 'info')
                  .map((r, i) => (
                    <li
                      key={i}
                      className={`rounded-lg p-2.5 ${
                        r.severity === 'blocker' ? 'bg-chilli-50 text-chilli' : 'bg-saffron-50 text-saffron-700'
                      }`}
                    >
                      {r.message}
                    </li>
                  ))}
              </ul>
            ) : null}

            <div className="mt-5 border-t border-cream-200 pt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="label">Per head, all in</p>
                  <p className="num text-2xl font-semibold">{formatINR(quote.perPersonPaise)}</p>
                </div>
                <p className="num text-xs text-charcoal-500">
                  budget {formatINR(plan.perPersonBudgetPaise)}
                </p>
              </div>
              <button
                type="button"
                className="btn-primary mt-4 w-full"
                disabled={!selectedSlotId}
                onClick={() => router.push('/planner')}
              >
                Use this kitchen
              </button>
              <p className="mt-2 text-center text-[11px] text-charcoal-500">
                Select a slot first. Blocked slots cannot be carried into the booking.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
