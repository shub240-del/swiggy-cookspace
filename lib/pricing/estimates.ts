import { recipeOrThrow } from '@/data/recipes';
import { basePlan } from '@/data/scenarios';
import { computeQuote } from './quote';
import { estimateTimeline } from '@/lib/planner/timeline';
import type { Paise } from '@/lib/types';

export interface RecipeEstimate {
  groceryPaise: Paise;
  perPersonGroceryPaise: Paise;
  totalMinutes: number;
  servings: number;
}

/**
 * Ingredient-only estimate for a recipe at a serving count, straight from the
 * catalogue. No venue, no fees — used on the landing page and recipe shelf so
 * the numbers shown there are still real fixture calculations.
 */
export function recipeEstimate(recipeId: string, servings = 6): RecipeEstimate {
  const recipe = recipeOrThrow(recipeId);
  const plan = basePlan(recipeId, { servings, campusId: 'nandipur' });
  const quote = computeQuote(plan, {});
  const timeline = estimateTimeline(recipe, servings, recipe.minBurners);
  return {
    groceryPaise: quote.groceryPaise,
    perPersonGroceryPaise: Math.round(quote.groceryPaise / Math.max(1, servings)),
    totalMinutes: timeline.totalMin,
    servings,
  };
}
