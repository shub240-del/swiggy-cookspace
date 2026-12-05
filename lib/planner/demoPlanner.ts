import { RECIPES, getRecipe } from '@/data/recipes';
import type { AiPlan, AssistantRequest } from '@/lib/integrations/gemini';
import type { Recipe } from '@/lib/types';

export interface PlanPatch {
  recipeId?: string;
  servings?: number;
  perPersonBudgetRupees?: number;
  burnerConstraint?: number | null;
  markOwned?: boolean;
  bringEverything?: boolean;
  reduceHeat?: boolean;
}

export interface AssistantReply {
  mode: 'gemini' | 'demo-planner';
  reply: string;
  plan: AiPlan | null;
  patch: PlanPatch | null;
  followUp: string | null;
  notice: string | null;
  unmatchedIngredients: string[];
}

const DISH_KEYWORDS: { recipeId: string; words: string[] }[] = [
  { recipeId: 'chicken-curry-rice', words: ['chicken', 'murgh', 'curry and rice', 'chicken curry'] },
  { recipeId: 'kala-mutton', words: ['mutton', 'kala', 'black masala', 'goat', 'lamb'] },
  { recipeId: 'dalma', words: ['dalma', 'odia', 'odisha', 'dal and veg', 'panch phoron'] },
  { recipeId: 'chole-jeera-rice', words: ['chole', 'chana', 'chickpea', 'jeera rice'] },
  { recipeId: 'sambar-rice', words: ['sambar', 'sambhar', 'south indian', 'tamarind'] },
  { recipeId: 'poha', words: ['poha', 'flattened rice', 'breakfast', 'quick', 'fast', 'simple'] },
];

/**
 * Deterministic planner. This is the path the prototype runs on with no Gemini
 * key, and the fallback whenever a Gemini call fails. It reads the message for
 * dish, headcount, budget and constraints — it never invents prices.
 */
export function demoPlan(req: AssistantRequest): AssistantReply {
  const text = req.message.toLowerCase();
  const patch: PlanPatch = {};
  const notes: string[] = [];

  const servings = parseServings(text);
  if (servings) {
    patch.servings = servings;
    notes.push(`cooking for ${servings}`);
  }

  const budget = parseBudget(text);
  if (budget) {
    patch.perPersonBudgetRupees = budget;
    notes.push(`₹${budget} a head`);
  }

  const burners = parseBurners(text);
  if (burners !== null) {
    patch.burnerConstraint = burners;
    notes.push(`${burners} burner${burners === 1 ? '' : 's'}`);
  }

  if (/already have|use what|on hand|pantry|in the room/.test(text)) {
    patch.markOwned = true;
    notes.push('pantry staples marked as owned');
  }
  if (/cheaper|cheap|budget|save money|tight/.test(text)) {
    patch.bringEverything = /bring|carry|from (the )?hostel/.test(text) ? true : undefined;
  }
  if (/less spicy|not spicy|mild|kam teekha/.test(text)) {
    patch.reduceHeat = true;
    notes.push('milder');
  }

  const matched = matchRecipe(text, req);
  if (matched) {
    patch.recipeId = matched.id;
    notes.unshift(matched.name);
  }

  const effectiveServings = patch.servings ?? req.servings;
  const recipe = matched ?? getRecipe('chicken-curry-rice')!;

  const plan = recipeToAiPlan(recipe, effectiveServings, req.onHand);

  const followUp = decideFollowUp(text, matched, req);

  const reply = matched
    ? `${recipe.name} for ${effectiveServings} it is${notes.length > 1 ? ` — ${notes.slice(1).join(', ')}` : ''}. ` +
      `About ${recipe.prepMin + recipe.cookMin} minutes of cooking, ${recipe.minBurners} burner${
        recipe.minBurners > 1 ? 's' : ''
      } and ${recipe.requiredEquipment.filter((e) => e !== 'burner' && e !== 'utensils').join(', ') || 'basic utensils'}. ` +
      `I have set the quantities; prices come from the catalogue, not from me.`
    : `I could not pin that to one of the six curated dishes, so I have left the plan on ${recipe.name} and applied ${
        notes.length ? notes.join(', ') : 'no changes'
      }. Pick a dish from the shelf and I will scale it properly.`;

  return {
    mode: 'demo-planner',
    reply,
    plan,
    patch: Object.keys(patch).length ? patch : null,
    followUp,
    notice: matched ? null : 'No curated match — nothing was estimated.',
    unmatchedIngredients: [],
  };
}

function matchRecipe(text: string, req: AssistantRequest): Recipe | null {
  let best: { recipe: Recipe; score: number } | null = null;
  for (const entry of DISH_KEYWORDS) {
    const recipe = getRecipe(entry.recipeId);
    if (!recipe) continue;
    let score = 0;
    for (const w of entry.words) if (text.includes(w)) score += w.includes(' ') ? 3 : 2;
    if (text.includes(recipe.name.toLowerCase())) score += 5;
    // A vegetarian requirement rules out the non-veg dishes entirely.
    const wantsVeg = /\bveg\b|vegetarian|no meat|without chicken/.test(text) || req.dietary.includes('veg');
    if (wantsVeg && recipe.dietTags.includes('non-veg')) score = -1;
    if (score > 0 && (!best || score > best.score)) best = { recipe, score };
  }
  return best?.recipe ?? null;
}

function parseServings(text: string): number | null {
  const words: Record<string, number> = {
    two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12,
  };
  for (const [w, n] of Object.entries(words)) {
    if (new RegExp(`\\b${w}\\b`).test(text)) return n;
  }
  const m = text.match(/\b(\d{1,2})\s*(people|person|friends|of us|heads|pax|folks)\b/);
  if (m) return clamp(parseInt(m[1], 10), 1, 20);
  const m2 = text.match(/\bfor\s+(\d{1,2})\b/);
  if (m2) return clamp(parseInt(m2[1], 10), 1, 20);
  const m3 = text.match(/\bnow\s+(\d{1,2})\b/);
  if (m3) return clamp(parseInt(m3[1], 10), 1, 20);
  return null;
}

function parseBudget(text: string): number | null {
  const m = text.match(/(?:₹|rs\.?|inr)\s*(\d{2,5})/);
  if (m) return clamp(parseInt(m[1], 10), 0, 100000);
  const m2 = text.match(/\b(\d{2,5})\s*(?:per person|a head|each|pp)\b/);
  if (m2) return clamp(parseInt(m2[1], 10), 0, 100000);
  return null;
}

function parseBurners(text: string): number | null {
  if (/one burner|single burner|1 burner|only one stove/.test(text)) return 1;
  if (/two burners|2 burners/.test(text)) return 2;
  if (/three burners|3 burners/.test(text)) return 3;
  return null;
}

function decideFollowUp(text: string, matched: Recipe | null, req: AssistantRequest): string | null {
  if (!matched) return 'Which of the six dishes is closest to what you want?';
  if (matched.id === 'chole-jeera-rice' && !/soak/.test(text)) {
    return 'Chana needs 8 hours of soaking — is that already going, or should we plan for tomorrow?';
  }
  if (matched.dietTags.includes('non-veg') && req.dietary.length === 0) {
    return 'Anyone in the group not eating meat? It changes which venues will take the booking.';
  }
  return null;
}

/** Curated recipe expressed in the same structured shape the AI must return. */
export function recipeToAiPlan(recipe: Recipe, servings: number, onHand: string[]): AiPlan {
  const owned = new Set(onHand.map((o) => o.toLowerCase()));
  return {
    dishName: recipe.name,
    region: recipe.region,
    servings,
    matchedRecipeId: recipe.id,
    assumptions: [
      `Quantities scaled from a curated ${recipe.servingsBase}-serving recipe.`,
      recipe.minBurners > 1 ? `Assumes ${recipe.minBurners} burners so stages can overlap.` : 'Works on a single burner.',
      onHand.length ? `Treating these as already available: ${onHand.join(', ')}.` : 'Nothing assumed to be in the room.',
    ],
    ingredients: recipe.ingredients.map((i) => ({
      name: i.label,
      quantity: Math.round(i.perServing * servings * 100) / 100,
      unit: i.unit,
      optional: i.role === 'optional' || i.role === 'garnish',
      substitution: i.substitutions?.[0]?.label,
    })),
    prepMinutes: recipe.prepMin,
    cookMinutes: recipe.cookMin,
    requiredEquipment: recipe.requiredEquipment,
    optionalEquipment: recipe.optionalEquipment,
    steps: recipe.steps,
    complexity: recipe.difficulty,
    needsConfirmation: false,
    confirmationReason: undefined,
    followUpQuestion: undefined,
    ...(owned.size ? {} : {}),
  };
}

export const QUICK_ACTIONS = [
  { id: 'cheaper', label: 'Make this cheaper' },
  { id: 'less-spicy', label: 'Make it less spicy' },
  { id: 'one-burner', label: 'I only have one burner' },
  { id: 'eight', label: "We're now eight" },
  { id: 'use-pantry', label: 'Use what we already have' },
] as const;

export type QuickActionId = (typeof QUICK_ACTIONS)[number]['id'];

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

export function knownRecipeList() {
  return RECIPES.map((r) => ({ id: r.id, name: r.name, region: r.region }));
}
