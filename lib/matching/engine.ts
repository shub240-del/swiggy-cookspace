import { recipeOrThrow } from '@/data/recipes';
import { estimateTimeline, requiredEquipment } from '@/lib/planner/timeline';
import { computeQuote } from '@/lib/pricing/quote';
import { demoBaseDay, slotStartMs, formatDuration } from '@/lib/clock';
import type {
  Kitchen,
  KitchenSlotTemplate,
  MatchReason,
  MatchResult,
  Plan,
  SlotLifecycle,
} from '@/lib/types';

const EQUIPMENT_LABELS: Record<string, string> = {
  burner: 'burner',
  pressure_cooker: 'pressure cooker',
  large_pan: 'large pan',
  kadai: 'kadai',
  fridge: 'fridge',
  utensils: 'utensils',
  mixer: 'mixer-grinder',
  oven: 'oven',
};

export interface MatchContext {
  nowMs: number;
  baseDayMs: number;
  /** Slots held or confirmed in this browser session. */
  takenSlotIds?: Set<string>;
  heldSlotIds?: Set<string>;
}

export function slotLifecycle(
  kitchen: Kitchen,
  slot: KitchenSlotTemplate,
  ctx: MatchContext,
): SlotLifecycle {
  if (ctx.takenSlotIds?.has(slot.id)) return 'confirmed';
  if (ctx.heldSlotIds?.has(slot.id)) return 'held';
  if (slot.preBooked) return 'confirmed';
  const startMs = slotStartMs(ctx.baseDayMs, slot.dayOffset, slot.startMin);
  if (startMs <= ctx.nowMs) return 'expired';
  return 'available';
}

/** Deterministic compatibility check for one venue and one slot. */
export function evaluateSlot(
  plan: Plan,
  kitchen: Kitchen,
  slot: KitchenSlotTemplate,
  ctx: MatchContext,
): MatchResult {
  const recipe = recipeOrThrow(plan.recipeId);
  const reasons: MatchReason[] = [];

  const heads = headcount(plan);
  const lifecycle = slotLifecycle(kitchen, slot, ctx);

  if (lifecycle === 'confirmed') {
    reasons.push({ kind: 'availability', severity: 'blocker', message: 'This slot is already booked.' });
  } else if (lifecycle === 'expired') {
    reasons.push({ kind: 'availability', severity: 'blocker', message: 'This slot has already started.' });
  }

  if (kitchen.capacity < heads) {
    reasons.push({
      kind: 'capacity',
      severity: 'blocker',
      message: `Fits ${kitchen.capacity} people, and you are ${heads}.`,
      fix: {
        label: `Cook for ${kitchen.capacity} instead`,
        action: { type: 'set-servings', servings: kitchen.capacity },
      },
    });
  }

  const dishIsNonVeg = recipe.dietTags.includes('non-veg');
  if (dishIsNonVeg && !kitchen.nonVegAllowed) {
    reasons.push({
      kind: 'policy',
      severity: 'blocker',
      message: `${kitchen.name} does not allow non-veg cooking. ${recipe.name} is a non-veg dish.`,
    });
  }

  const needed = requiredEquipment(recipe, plan.labDelta);
  const missing = needed.filter((e) => e !== 'burner' && !kitchen.equipment.includes(e));
  if (missing.length > 0) {
    reasons.push({
      kind: 'equipment',
      severity: 'blocker',
      message: `No ${missing.map((m) => EQUIPMENT_LABELS[m] ?? m).join(' or ')} here, and ${recipe.name} needs it.`,
    });
  }

  const burners = plan.burnerConstraint ?? kitchen.burners;
  const shortOnBurners = burners < recipe.minBurners;
  if (shortOnBurners) {
    reasons.push({
      kind: 'burners',
      severity: 'change',
      message: `${recipe.name} wants ${recipe.minBurners} burners. This kitchen has ${burners}, so the stages have to run one after another.`,
    });
  }

  const timeline = estimateTimeline(recipe, plan.servings, burners, { labDelta: plan.labDelta });
  const requiredMinutes = timeline.totalMin + kitchen.cleanupBufferMin;
  const slotMinutes = slot.durationMin;

  if (requiredMinutes > slotMinutes) {
    reasons.push({
      kind: 'time',
      severity: 'blocker',
      message: `This slot is ${formatDuration(slotMinutes)}. ${recipe.name} for ${plan.servings} needs about ${formatDuration(
        timeline.totalMin,
      )} plus ${kitchen.cleanupBufferMin} min cleanup.`,
    });
  } else if (requiredMinutes > slotMinutes - 10) {
    reasons.push({
      kind: 'time',
      severity: 'info',
      message: `Tight but doable — about ${formatDuration(slotMinutes - requiredMinutes)} of slack.`,
    });
  }

  const quote = computeQuote(plan, { kitchen, slot });
  if (quote.overBudgetPerPersonPaise > 0) {
    reasons.push({
      kind: 'budget',
      severity: 'change',
      message: `Works out to ${formatRupees(quote.perPersonPaise)} a head, which is ${formatRupees(
        quote.overBudgetPerPersonPaise,
      )} over your ${formatRupees(quote.budgetPaise)} budget.`,
    });
  }

  if (!quote.groceryAvailable) {
    reasons.push({
      kind: 'grocery',
      severity: 'info',
      message: 'No grocery delivery at this campus — the plan assumes you carry everything in.',
    });
  }

  const hasBlocker = reasons.some((r) => r.severity === 'blocker');
  const hasChange = reasons.some((r) => r.severity === 'change');

  return {
    kitchenId: kitchen.id,
    slotId: slot.id,
    state: hasBlocker ? 'unavailable' : hasChange ? 'fits-with-change' : 'fits',
    reasons,
    requiredMinutes,
    slotMinutes,
    pricePaise: slot.pricePaise,
  };
}

/** Best slot at a venue for the current plan, preferring a clean fit. */
export function evaluateKitchen(plan: Plan, kitchen: Kitchen, ctx: MatchContext) {
  const perSlot = kitchen.slots.map((s) => ({ slot: s, result: evaluateSlot(plan, kitchen, s, ctx) }));
  const rank = (s: string) => (s === 'fits' ? 0 : s === 'fits-with-change' ? 1 : 2);
  const sorted = [...perSlot].sort((a, b) => {
    const r = rank(a.result.state) - rank(b.result.state);
    if (r !== 0) return r;
    return a.result.pricePaise - b.result.pricePaise;
  });
  const best = sorted[0];
  return { kitchen, perSlot, best: best?.result ?? null, bestSlot: best?.slot ?? null };
}

export function headcount(plan: Plan): number {
  const inMembers = plan.members.filter((m) => m.rsvp === 'in');
  return inMembers.length > 0 ? inMembers.length : Math.max(1, plan.servings);
}

export function defaultMatchContext(nowMs = Date.now()): MatchContext {
  return { nowMs, baseDayMs: demoBaseDay(nowMs) };
}

function formatRupees(paise: number) {
  return `₹${Math.round(paise / 100)}`;
}
