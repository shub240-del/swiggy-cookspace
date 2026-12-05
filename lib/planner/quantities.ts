import { catalogueItem } from '@/data/catalogue';
import type { LabDelta, Recipe, RecipeIngredient } from '@/lib/types';

/** What the recipe needs in total, in the catalogue item's unit. */
export function needQuantity(
  ingredient: RecipeIngredient,
  servings: number,
  labDelta?: LabDelta | null,
): number {
  const base = ingredient.perServing * servings;
  const extra = labDelta?.extraQty?.[ingredient.id] ?? 0;
  const total = base + extra;
  return ingredient.unit === 'piece' ? roundTo(total, 0.25) : Math.round(total);
}

function roundTo(n: number, step: number) {
  return Math.round(n / step) * step;
}

/** Packs needed to cover `needQty`, and the quantity that actually arrives. */
export function packsFor(catalogueId: string, needQty: number) {
  const item = catalogueItem(catalogueId);
  if (!item) return { packs: 0, packSize: 1, buyQty: 0, item: undefined };
  const packs = needQty <= 0 ? 0 : Math.ceil(needQty / item.packSize);
  return { packs, packSize: item.packSize, buyQty: packs * item.packSize, item };
}

export function formatQty(qty: number, unit: RecipeIngredient['unit']): string {
  if (unit === 'piece') {
    const n = Math.round(qty * 100) / 100;
    return `${n} ${n === 1 ? 'pc' : 'pcs'}`;
  }
  if ((unit === 'g' || unit === 'ml') && qty >= 1000) {
    const big = Math.round((qty / 1000) * 100) / 100;
    return `${big} ${unit === 'g' ? 'kg' : 'L'}`;
  }
  return `${Math.round(qty)} ${unit}`;
}

/** Ingredients the Cook Lab added on top of the recipe. */
export function labAddedLines(labDelta?: LabDelta | null) {
  return labDelta?.addedIngredients ?? [];
}

export function ingredientsOf(recipe: Recipe) {
  return recipe.ingredients;
}
