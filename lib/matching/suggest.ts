import { kitchensForCampus } from '@/data/kitchens';
import { RECIPES, recipeOrThrow } from '@/data/recipes';
import { computeQuote } from '@/lib/pricing/quote';
import { evaluateKitchen, evaluateSlot, type MatchContext } from './engine';
import type { FixAction, Kitchen, KitchenSlotTemplate, MatchResult, Plan } from '@/lib/types';

export interface VenueOption {
  kitchen: Kitchen;
  slot: KitchenSlotTemplate | null;
  result: MatchResult | null;
  perPersonPaise: number;
}

/** Every venue on the campus, scored against the current plan. */
export function rankVenues(plan: Plan, ctx: MatchContext): VenueOption[] {
  return kitchensForCampus(plan.campusId)
    .map((kitchen) => {
      const { best, bestSlot } = evaluateKitchen(plan, kitchen, ctx);
      const quote = computeQuote(plan, { kitchen, slot: bestSlot });
      return { kitchen, slot: bestSlot, result: best, perPersonPaise: quote.perPersonPaise };
    })
    .sort((a, b) => {
      const rank = (s?: string) => (s === 'fits' ? 0 : s === 'fits-with-change' ? 1 : 2);
      const r = rank(a.result?.state) - rank(b.result?.state);
      if (r !== 0) return r;
      return a.kitchen.distanceKm - b.kitchen.distanceKm;
    });
}

export interface Highlights {
  closestFit: VenueOption | null;
  cheapestFit: VenueOption | null;
  anyFit: boolean;
}

export function highlights(options: VenueOption[]): Highlights {
  const usable = options.filter((o) => o.result && o.result.state !== 'unavailable');
  const closestFit = [...usable].sort((a, b) => a.kitchen.distanceKm - b.kitchen.distanceKm)[0] ?? null;
  const cheapestFit = [...usable].sort((a, b) => a.perPersonPaise - b.perPersonPaise)[0] ?? null;
  return { closestFit, cheapestFit, anyFit: usable.length > 0 };
}

/**
 * Two honest ways out of a failed match: keep the dish and move, or keep the
 * slot and change the dish. Both come back as applicable actions.
 */
export interface Escape {
  keepDish: { kitchen: Kitchen; slot: KitchenSlotTemplate; result: MatchResult; action: FixAction } | null;
  keepSlot: {
    recipeId: string;
    recipeName: string;
    result: MatchResult;
    action: FixAction;
    changes: string[];
  } | null;
}

export function escapeRoutes(
  plan: Plan,
  kitchen: Kitchen,
  slot: KitchenSlotTemplate | null,
  ctx: MatchContext,
): Escape {
  // Keep the dish: the nearest venue+slot that actually fits.
  let keepDish: Escape['keepDish'] = null;
  const ranked = rankVenues(plan, ctx).filter(
    (o) => o.result?.state === 'fits' && o.slot && o.kitchen.id !== kitchen.id,
  );
  if (ranked[0]?.slot && ranked[0].result) {
    keepDish = {
      kitchen: ranked[0].kitchen,
      slot: ranked[0].slot,
      result: ranked[0].result,
      action: { type: 'switch-kitchen', kitchenId: ranked[0].kitchen.id, slotId: ranked[0].slot.id },
    };
  }

  // Keep the slot: the simplest dish that fits this kitchen and this slot.
  let keepSlot: Escape['keepSlot'] = null;
  if (slot) {
    const current = recipeOrThrow(plan.recipeId);
    const candidates = RECIPES.filter((r) => r.id !== plan.recipeId)
      .map((r) => {
        const trial: Plan = { ...plan, recipeId: r.id, labDelta: null, choices: {}, qtyOverrides: {} };
        return { recipe: r, result: evaluateSlot(trial, kitchen, slot, ctx), trial };
      })
      .filter((c) => c.result.state === 'fits')
      .sort((a, b) => a.result.requiredMinutes - b.result.requiredMinutes);

    const pick = candidates[0];
    if (pick) {
      const beforeQuote = computeQuote(plan, { kitchen, slot });
      const afterQuote = computeQuote(pick.trial, { kitchen, slot });
      const changes: string[] = [];
      changes.push(
        `${pick.recipe.name} instead of ${current.name} — ${pick.result.requiredMinutes} min including cleanup, against a ${slot.durationMin} min slot.`,
      );
      const diff = afterQuote.perPersonPaise - beforeQuote.perPersonPaise;
      changes.push(
        diff === 0
          ? 'Per-person cost stays the same.'
          : `Per person goes ${diff < 0 ? 'down' : 'up'} by ₹${Math.abs(Math.round(diff / 100))}.`,
      );
      if (pick.recipe.minBurners < current.minBurners) {
        changes.push(`Needs ${pick.recipe.minBurners} burner${pick.recipe.minBurners > 1 ? 's' : ''} instead of ${current.minBurners}.`);
      }
      changes.push(
        pick.recipe.dietTags.includes('non-veg')
          ? 'Still a non-veg dish.'
          : current.dietTags.includes('non-veg')
            ? 'This swap drops the meat — different meal, not the same one made faster.'
            : 'Still vegetarian.',
      );
      keepSlot = {
        recipeId: pick.recipe.id,
        recipeName: pick.recipe.name,
        result: pick.result,
        action: { type: 'switch-recipe', recipeId: pick.recipe.id },
        changes,
      };
    }
  }

  return { keepDish, keepSlot };
}

/** Concrete ways to close a per-person budget gap, cheapest change first. */
export function budgetFixes(plan: Plan, ctx: MatchContext, kitchen: Kitchen | null, slot: KitchenSlotTemplate | null) {
  const current = computeQuote(plan, { kitchen, slot });
  if (current.overBudgetPerPersonPaise <= 0) return [];

  const options: { label: string; detail: string; action: FixAction; perPersonPaise: number }[] = [];

  const bringAll: Plan = {
    ...plan,
    choices: Object.fromEntries(current.basket.map((l) => [l.ingredientId, l.choice === 'buy' ? 'bring' : l.choice])),
  };
  const bringQuote = computeQuote(bringAll, { kitchen, slot });
  options.push({
    label: 'Bring everything from the hostel',
    detail: `Drops the basket entirely — ${fmt(bringQuote.perPersonPaise)} a head.`,
    action: { type: 'bring-everything' },
    perPersonPaise: bringQuote.perPersonPaise,
  });

  const cheaperVenue = rankVenues(plan, ctx)
    .filter((o) => o.result?.state !== 'unavailable' && o.slot)
    .sort((a, b) => a.perPersonPaise - b.perPersonPaise)[0];
  if (cheaperVenue?.slot && cheaperVenue.perPersonPaise < current.perPersonPaise) {
    options.push({
      label: `Move to ${cheaperVenue.kitchen.name}`,
      detail: `${fmt(cheaperVenue.perPersonPaise)} a head, ${cheaperVenue.kitchen.distanceKm} km away.`,
      action: { type: 'switch-kitchen', kitchenId: cheaperVenue.kitchen.id, slotId: cheaperVenue.slot.id },
      perPersonPaise: cheaperVenue.perPersonPaise,
    });
  }

  const hasOptional = current.basket.some((l) => l.choice === 'buy' && l.linePaise > 0);
  if (hasOptional) {
    const missingOnly: Plan = {
      ...plan,
      choices: Object.fromEntries(
        current.basket.map((l) => [l.ingredientId, l.choice === 'buy' && l.packs > 1 ? 'bring' : l.choice]),
      ),
    };
    const q = computeQuote(missingOnly, { kitchen, slot });
    if (q.perPersonPaise < current.perPersonPaise) {
      options.push({
        label: 'Split the basket — buy only what nobody has',
        detail: `${fmt(q.perPersonPaise)} a head once the bulk items come from the hostel.`,
        action: { type: 'buy-missing-only' },
        perPersonPaise: q.perPersonPaise,
      });
    }
  }

  options.push({
    label: `Raise the budget to ${fmt(current.perPersonPaise)}`,
    detail: 'Nothing changes about the food — you just agree to spend it.',
    action: { type: 'raise-budget', perPersonPaise: Math.ceil(current.perPersonPaise / 100) * 100 },
    perPersonPaise: current.perPersonPaise,
  });

  return options.sort((a, b) => a.perPersonPaise - b.perPersonPaise);
}

function fmt(paise: number) {
  return `₹${Math.round(paise / 100)}`;
}
