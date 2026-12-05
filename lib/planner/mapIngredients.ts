import { CATALOGUE } from '@/data/catalogue';
import type { AiPlan } from '@/lib/integrations/gemini';
import type { CatalogueItem } from '@/lib/types';

export interface MappedIngredient {
  name: string;
  quantity: number;
  unit: string;
  optional: boolean;
  item: CatalogueItem | null;
}

/**
 * Map model-written ingredient names onto catalogue items. Anything that does
 * not match is returned unmatched for manual selection or bring-your-own —
 * it is never guessed into a priced SKU.
 */
export function mapAiIngredients(plan: AiPlan): { mapped: MappedIngredient[]; unmatched: string[] } {
  const mapped: MappedIngredient[] = [];
  const unmatched: string[] = [];

  for (const ing of plan.ingredients) {
    const item = bestMatch(ing.name);
    mapped.push({ name: ing.name, quantity: ing.quantity, unit: ing.unit, optional: ing.optional, item });
    if (!item) unmatched.push(ing.name);
  }
  return { mapped, unmatched };
}

function normalise(s: string) {
  return s.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function bestMatch(name: string): CatalogueItem | null {
  const n = normalise(name);
  if (!n) return null;
  let best: { item: CatalogueItem; score: number } | null = null;
  for (const item of CATALOGUE) {
    const candidate = normalise(item.name);
    let score = 0;
    if (candidate === n) score = 100;
    else if (candidate.includes(n) || n.includes(candidate)) score = 60;
    else {
      const words = new Set(n.split(' '));
      const overlap = candidate.split(' ').filter((w) => words.has(w) && w.length > 2).length;
      score = overlap * 20;
    }
    if (score > 0 && (!best || score > best.score)) best = { item, score };
  }
  return best && best.score >= 40 ? best.item : null;
}
