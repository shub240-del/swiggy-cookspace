import { catalogueItem } from '@/data/catalogue';
import { getCampus } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { needQuantity, packsFor } from '@/lib/planner/quantities';
import { splitEvenly } from '@/lib/money';
import { rupees } from '@/lib/money';
import type { BasketLine, Kitchen, KitchenSlotTemplate, Plan, Quote, SourceMode } from '@/lib/types';

/** Disclosed flat fee on a simulated booking. */
export const BOOKING_FEE_PAISE = rupees(29);
export const FEE_LABEL = 'Cookspace booking fee (demo)';

export interface QuoteContext {
  kitchen?: Kitchen | null;
  slot?: KitchenSlotTemplate | null;
  sourceMode?: SourceMode;
}

/**
 * The single place a displayed total is produced. Every screen reads from this
 * so the basket, the matcher, the stepper and the receipt cannot disagree.
 */
export function computeQuote(plan: Plan, ctx: QuoteContext = {}): Quote {
  const recipe = recipeOrThrow(plan.recipeId);
  const campus = getCampus(plan.campusId);
  const groceryAvailable = campus.groceryAvailable;
  const sourceMode: SourceMode = ctx.sourceMode ?? 'demo-catalogue';

  const claimByIngredient = new Map<string, string>();
  for (const m of plan.members) {
    if (m.rsvp === 'out') continue;
    for (const c of m.claims) claimByIngredient.set(c, m.name);
  }

  const basket: BasketLine[] = [];
  const unpricedLabels: string[] = [];

  for (const ing of recipe.ingredients) {
    const item = catalogueItem(ing.catalogueId);
    let choice = plan.choices[ing.id] ?? defaultChoice(ing.role, ing.commonlyOwned);

    // A claimed ingredient is somebody bringing it, whatever the earlier state.
    const claimedBy = claimByIngredient.get(ing.id);
    if (claimedBy) choice = 'bring';
    // No grocery at this campus: buying is simply not on the table.
    if (!groceryAvailable && choice === 'buy') choice = 'bring';

    const needQty = plan.qtyOverrides[ing.id] ?? needQuantity(ing, plan.servings, plan.labDelta);
    const { packs, packSize, buyQty } = packsFor(ing.catalogueId, needQty);
    const priced = item?.priced ?? false;
    const buying = choice === 'buy' && needQty > 0;
    const linePaise = buying && priced ? packs * (item?.packPricePaise ?? 0) : 0;

    if (buying && !priced && item) unpricedLabels.push(item.name);

    basket.push({
      ingredientId: ing.id,
      catalogueId: ing.catalogueId,
      label: ing.label,
      choice,
      needQty,
      unit: ing.unit,
      packs: buying ? packs : 0,
      packSize,
      buyQty: buying ? buyQty : 0,
      packPricePaise: item?.packPricePaise ?? 0,
      linePaise,
      priced,
      claimedBy,
      note: noteFor(choice, groceryAvailable, priced, item?.name),
    });
  }

  // Anything the Cook Lab added that is not already a recipe ingredient.
  for (const added of plan.labDelta?.addedIngredients ?? []) {
    const item = catalogueItem(added.catalogueId);
    const id = `lab:${added.catalogueId}`;
    const choice = groceryAvailable ? 'buy' : 'bring';
    const { packs, packSize, buyQty } = packsFor(added.catalogueId, added.qty);
    const priced = item?.priced ?? false;
    const linePaise = choice === 'buy' && priced ? packs * (item?.packPricePaise ?? 0) : 0;
    if (choice === 'buy' && !priced && item) unpricedLabels.push(item.name);
    basket.push({
      ingredientId: id,
      catalogueId: added.catalogueId,
      label: `${added.label} (from Cook Lab)`,
      choice,
      needQty: added.qty,
      unit: added.unit,
      packs: choice === 'buy' ? packs : 0,
      packSize,
      buyQty: choice === 'buy' ? buyQty : 0,
      packPricePaise: item?.packPricePaise ?? 0,
      linePaise,
      priced,
      note: noteFor(choice, groceryAvailable, priced, item?.name),
    });
  }

  const groceryPaise = basket.reduce((a, l) => a + l.linePaise, 0);
  const kitchenPaise = ctx.slot?.pricePaise ?? 0;
  const feesPaise = kitchenPaise > 0 ? BOOKING_FEE_PAISE : 0;
  const totalPaise = groceryPaise + kitchenPaise + feesPaise;

  const inMembers = plan.members.filter((m) => m.rsvp === 'in');
  const heads = inMembers.length > 0 ? inMembers.length : Math.max(1, plan.servings);
  const shareValues = splitEvenly(totalPaise, heads);
  const shares = shareValues.map((sharePaise, i) => ({
    memberId: inMembers[i]?.id ?? `head-${i + 1}`,
    name: inMembers[i]?.name ?? `Person ${i + 1}`,
    sharePaise,
  }));

  const perPersonPaise = shareValues[0] ?? 0;
  const budgetPaise = plan.perPersonBudgetPaise;

  return {
    basket,
    groceryPaise,
    kitchenPaise,
    feesPaise,
    feeLabel: FEE_LABEL,
    totalPaise,
    payingHeads: heads,
    perPersonPaise,
    shares,
    budgetPaise,
    overBudgetPerPersonPaise: Math.max(0, perPersonPaise - budgetPaise),
    unpricedLabels: [...new Set(unpricedLabels)],
    groceryAvailable,
    sourceMode,
  };
}

export function defaultChoice(role: string, commonlyOwned?: boolean) {
  if (commonlyOwned) return 'have' as const;
  if (role === 'optional') return 'skip' as const;
  return 'buy' as const;
}

function noteFor(choice: string, groceryAvailable: boolean, priced: boolean, name?: string) {
  if (choice === 'buy' && !priced) return `${name ?? 'This item'} has no price in the demo catalogue — unpriced.`;
  if (!groceryAvailable && choice === 'bring') return 'No grocery delivery at this campus — carry it in.';
  if (choice === 'have') return 'Already in the room.';
  if (choice === 'skip') return 'Left out of this cook.';
  return undefined;
}

/** Anything a change in the plan should visibly move. */
export function quoteDelta(before: Quote, after: Quote) {
  return {
    totalPaise: after.totalPaise - before.totalPaise,
    perPersonPaise: after.perPersonPaise - before.perPersonPaise,
    groceryPaise: after.groceryPaise - before.groceryPaise,
    kitchenPaise: after.kitchenPaise - before.kitchenPaise,
  };
}
