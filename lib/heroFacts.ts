import { basePlan } from '@/data/scenarios';
import { findSlot, getKitchen, KITCHENS, CAMPUSES } from '@/data/kitchens';
import { CATALOGUE, GOV_PRICED_COUNT, catalogueItem } from '@/data/catalogue';
import { RECIPES } from '@/data/recipes';
import { computeQuote } from '@/lib/pricing/quote';

/**
 * Figures the landing page quotes, computed from the same engines the app
 * uses — never typed in by hand, so the marketing copy cannot drift from the
 * product.
 */
const plan = basePlan('chicken-curry-rice', {
  servings: 6,
  selectedKitchenId: 'chaithanya-mess-annexe',
  selectedSlotId: 'ch-d1-b',
});
const kitchen = getKitchen('chaithanya-mess-annexe')!;
const slot = findSlot('chaithanya-mess-annexe', 'ch-d1-b')!;
const quote = computeQuote(plan, { kitchen, slot });

export const HERO = {
  dish: 'Chicken curry and rice',
  heads: quote.payingHeads,
  kitchenName: kitchen.name,
  slotMinutes: slot.durationMin,
  groceryPaise: quote.groceryPaise,
  kitchenPaise: quote.kitchenPaise,
  feesPaise: quote.feesPaise,
  totalPaise: quote.totalPaise,
  perPersonPaise: quote.perPersonPaise,
  budgetPaise: quote.budgetPaise,
  basketLines: quote.basket.filter((l) => l.choice === 'buy').length,
  /** Lines of the real hero basket, bought items first. */
  basket: [...quote.basket]
    .sort((a, b) => Number(b.choice === 'buy') - Number(a.choice === 'buy') || b.linePaise - a.linePaise)
    .map((l) => ({
      label: l.label,
      choice: l.choice,
      needQty: l.needQty,
      unit: l.unit,
      packs: l.packs,
      packSize: l.packSize,
      linePaise: l.linePaise,
      gov: Boolean(catalogueItem(l.catalogueId)?.govRef),
    })),
};

export const COUNTS = {
  kitchens: KITCHENS.length,
  campuses: CAMPUSES.length,
  recipes: RECIPES.length,
  catalogue: CATALOGUE.length,
  govPriced: GOV_PRICED_COUNT,
};
