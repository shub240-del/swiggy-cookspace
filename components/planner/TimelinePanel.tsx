'use client';

import { Flame, Layers, Timer } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { recipeOrThrow } from '@/data/recipes';
import { getKitchen, findSlot } from '@/data/kitchens';
import { estimateTimeline, requiredEquipment } from '@/lib/planner/timeline';
import { formatDuration } from '@/lib/clock';
import { Notice, Pill } from '@/components/ui';

const EQUIP_LABEL: Record<string, string> = {
  burner: 'burner',
  pressure_cooker: 'pressure cooker',
  kadai: 'kadai',
  large_pan: 'large pan',
  fridge: 'fridge',
  utensils: 'utensils',
  mixer: 'mixer-grinder',
  oven: 'oven',
};

export function TimelinePanel() {
  const { plan } = usePlan();
  const recipe = recipeOrThrow(plan.recipeId);
  const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) : null;
  const slot = plan.selectedKitchenId && plan.selectedSlotId ? findSlot(plan.selectedKitchenId, plan.selectedSlotId) : null;
  const burners = plan.burnerConstraint ?? kitchen?.burners ?? recipe.minBurners;

  const timeline = estimateTimeline(recipe, plan.servings, burners, { labDelta: plan.labDelta });
  const needed = requiredEquipment(recipe, plan.labDelta);
  const missing = kitchen ? needed.filter((e) => e !== 'burner' && !kitchen.equipment.includes(e)) : [];
  const cleanup = kitchen?.cleanupBufferMin ?? 0;
  const total = timeline.totalMin + cleanup;

  return (
    <section className="card p-5" aria-labelledby="timeline-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="timeline-heading" className="text-lg font-semibold">
            Timeline and equipment
          </h2>
          <p className="mt-1 text-sm text-charcoal-700">
            {recipe.name} for {plan.servings}, on {burners} burner{burners === 1 ? '' : 's'}.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Pill>
            <Timer aria-hidden className="h-3 w-3" /> {formatDuration(timeline.totalMin)} cooking
          </Pill>
          {cleanup > 0 ? <Pill>+{cleanup} min cleanup</Pill> : null}
          <Pill tone={timeline.cooksInParallel ? 'basil' : 'saffron'}>
            <Layers aria-hidden className="h-3 w-3" />
            {timeline.cooksInParallel ? 'Stages overlap' : 'One at a time'}
          </Pill>
        </div>
      </div>

      <ol className="mt-4 grid gap-1.5">
        {recipe.stages.map((stage) => {
          const scaled = Math.round(stage.minutes * timeline.scale);
          const overlapped = stage.parallelisable && timeline.cooksInParallel;
          return (
            <li
              key={stage.id}
              className={`flex flex-wrap items-center gap-3 rounded-md border p-3 ${
                overlapped ? 'border-dashed border-basil/40 bg-basil-50/40' : 'border-cream-200 bg-white'
              }`}
            >
              <div className="w-full sm:min-w-0 sm:flex-1">
                <p className="text-sm font-semibold">{stage.title}</p>
                <p className="text-xs text-charcoal-500">{stage.blurb}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {stage.uses
                  .filter((u) => u !== 'utensils')
                  .map((u) => (
                    <Pill key={u}>{EQUIP_LABEL[u] ?? u}</Pill>
                  ))}
              </div>
              <span className="num w-20 text-right text-sm font-semibold">
                {overlapped ? `(${scaled} min)` : `${scaled} min`}
              </span>
            </li>
          );
        })}
      </ol>

      <p className="mt-2 text-[11px] text-charcoal-500">
        Bracketed stages run alongside another stage because there are enough burners. Times scale with the group, not
        linearly — chopping for six is not twice chopping for three.
      </p>

      {plan.labDelta && plan.labDelta.extraMinutes !== 0 ? (
        <p className="num mt-3 rounded-md bg-saffron-50 p-3 text-sm text-saffron-700">
          Cook Lab changes add {plan.labDelta.extraMinutes > 0 ? '+' : ''}
          {plan.labDelta.extraMinutes} min to the estimate.
        </p>
      ) : null}

      <dl className="num mt-4 grid grid-cols-2 gap-3 border-t border-cream-200 pt-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="label">Prep</dt>
          <dd className="mt-0.5 font-semibold">{formatDuration(timeline.prepMin)}</dd>
        </div>
        <div>
          <dt className="label">Cook</dt>
          <dd className="mt-0.5 font-semibold">{formatDuration(timeline.cookMin)}</dd>
        </div>
        <div>
          <dt className="label">Needs in the slot</dt>
          <dd className="mt-0.5 font-semibold">
            {formatDuration(total)}
            {slot ? ` of ${formatDuration(slot.durationMin)}` : ''}
          </dd>
        </div>
      </dl>

      {missing.length > 0 ? (
        <div className="mt-4">
          <Notice tone="bad" title="Equipment the selected kitchen does not have">
            {missing.map((m) => EQUIP_LABEL[m] ?? m).join(', ')}. This is a blocker, not a warning — the booking cannot
            proceed at this venue.
          </Notice>
        </div>
      ) : null}

      <div className="mt-4">
        <p className="label mb-2">Technique notes</p>
        <ul className="grid gap-1.5 text-sm text-charcoal-700">
          {recipe.techniqueNotes.map((n) => (
            <li key={n} className="flex gap-2">
              <Flame aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron" />
              {n}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] leading-relaxed text-charcoal-500">
          Timings are estimates for planning a slot. They are not a food-safety signal — judge doneness by the food, not
          by a timer or an animation.
        </p>
      </div>
    </section>
  );
}
