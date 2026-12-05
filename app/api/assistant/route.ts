import { NextResponse } from 'next/server';
import { AssistantRequestSchema, readGeminiConfig, requestAiPlan } from '@/lib/integrations/gemini';
import { demoPlan } from '@/lib/planner/demoPlanner';
import { mapAiIngredients } from '@/lib/planner/mapIngredients';
import { getRecipe } from '@/data/recipes';
import type { AssistantReply } from '@/lib/planner/demoPlanner';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * The only place the Gemini key is read. The client never sees it, and a
 * missing key, a bad response or a timeout all land on the deterministic
 * planner so the plan in the UI is never lost.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 });
  }

  const parsed = AssistantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'That request did not look right.', issues: parsed.error.issues.slice(0, 3).map((i) => i.message) },
      { status: 422 },
    );
  }

  const req = parsed.data;
  const fallback = demoPlan(req);
  const config = readGeminiConfig();

  if (!config) {
    return NextResponse.json<AssistantReply>({
      ...fallback,
      notice: fallback.notice ?? 'Demo planner: no Gemini key configured.',
    });
  }

  const result = await requestAiPlan(req, config);
  if (!result.ok) {
    return NextResponse.json<AssistantReply>({
      ...fallback,
      notice: `${result.reason}. Fell back to the demo planner — your plan is unchanged.`,
    });
  }

  const plan = result.plan;
  const { unmatched } = mapAiIngredients(plan);
  const matchedRecipe = plan.matchedRecipeId ? getRecipe(plan.matchedRecipeId) : undefined;

  return NextResponse.json<AssistantReply>({
    mode: 'gemini',
    reply: buildReply(plan, unmatched),
    plan,
    patch: {
      recipeId: matchedRecipe?.id,
      servings: plan.servings,
    },
    followUp: plan.followUpQuestion ?? null,
    notice: plan.needsConfirmation
      ? plan.confirmationReason ?? 'This is an estimate — check the quantities before you book.'
      : null,
    unmatchedIngredients: unmatched,
  });
}

function buildReply(plan: NonNullable<AssistantReply['plan']>, unmatched: string[]): string {
  const base = `${plan.dishName} for ${plan.servings}. About ${plan.prepMinutes + plan.cookMinutes} minutes, ${
    plan.complexity
  } to cook.`;
  if (unmatched.length === 0) return base;
  return `${base} I could not find ${unmatched.slice(0, 3).join(', ')} in the catalogue — pick a product or mark it as bring-your-own.`;
}
