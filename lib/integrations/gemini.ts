import { z } from 'zod';

/** Structured plan the server will accept from the model. */
export const AiPlanSchema = z.object({
  dishName: z.string().min(2).max(80),
  region: z.string().max(60).optional(),
  servings: z.number().int().min(1).max(20),
  assumptions: z.array(z.string().max(200)).max(6).default([]),
  matchedRecipeId: z.string().max(60).optional(),
  ingredients: z
    .array(
      z.object({
        name: z.string().min(1).max(60),
        quantity: z.number().nonnegative().max(100000),
        unit: z.enum(['g', 'kg', 'ml', 'l', 'piece', 'tsp', 'tbsp']),
        optional: z.boolean().default(false),
        substitution: z.string().max(120).optional(),
      }),
    )
    .max(30)
    .default([]),
  prepMinutes: z.number().int().min(0).max(600),
  cookMinutes: z.number().int().min(0).max(600),
  requiredEquipment: z.array(z.string().max(30)).max(12).default([]),
  optionalEquipment: z.array(z.string().max(30)).max(12).default([]),
  steps: z.array(z.string().max(400)).max(14).default([]),
  complexity: z.enum(['easy', 'medium', 'involved']),
  needsConfirmation: z.boolean().default(true),
  confirmationReason: z.string().max(240).optional(),
  followUpQuestion: z.string().max(200).optional(),
});

export type AiPlan = z.infer<typeof AiPlanSchema>;

export const AssistantRequestSchema = z.object({
  message: z.string().min(1).max(600),
  servings: z.number().int().min(1).max(20),
  perPersonBudgetRupees: z.number().int().min(0).max(100000),
  burners: z.number().int().min(0).max(8).optional(),
  onHand: z.array(z.string().max(40)).max(30).default([]),
  dietary: z.array(z.string().max(30)).max(8).default([]),
  knownRecipes: z
    .array(z.object({ id: z.string().max(60), name: z.string().max(80), region: z.string().max(60) }))
    .max(20)
    .default([]),
});

export type AssistantRequest = z.infer<typeof AssistantRequestSchema>;

export interface GeminiConfig {
  apiKey: string;
  model: string;
}

export function readGeminiConfig(): GeminiConfig | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim();
  if (!apiKey || !model) return null;
  return { apiKey, model };
}

export const GEMINI_TIMEOUT_MS = 9000;

const SYSTEM_PROMPT = `You are a cooking planner for Indian college students sharing a rented kitchen.
Return ONLY JSON matching the requested schema. Rules:
- Quantities must be realistic for the stated serving count, in metric units.
- Never invent prices, product IDs, store stock, or venue availability. Those come from the app.
- If you are estimating rather than using a known recipe, set needsConfirmation to true and say why.
- Prefer matching one of the known recipe ids when the dish is clearly one of them.
- Ask at most one follow-up question, and only if the answer would materially change the plan.
- Keep steps short and practical for a shared kitchen.`;

function buildUserPrompt(req: AssistantRequest): string {
  return [
    `Meal request: ${req.message}`,
    `People: ${req.servings}`,
    `Budget per person: ₹${req.perPersonBudgetRupees}`,
    req.burners !== undefined ? `Burners available: ${req.burners}` : null,
    req.onHand.length ? `Already have: ${req.onHand.join(', ')}` : null,
    req.dietary.length ? `Dietary needs: ${req.dietary.join(', ')}` : null,
    req.knownRecipes.length
      ? `Known recipe ids: ${req.knownRecipes.map((r) => `${r.id} (${r.name}, ${r.region})`).join('; ')}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Server-only Gemini call. Short timeout, validated output, and no secret ever
 * leaves this module. Callers treat a null return as "use the demo planner".
 */
export async function requestAiPlan(
  req: AssistantRequest,
  config: GeminiConfig,
): Promise<{ ok: true; plan: AiPlan } | { ok: false; reason: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      config.model,
    )}:generateContent`;

    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: buildUserPrompt(req) }] }],
        generationConfig: { temperature: 0.4, responseMimeType: 'application/json' },
      }),
    });

    if (!res.ok) return { ok: false, reason: `Gemini returned ${res.status}` };

    const body = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    if (!text) return { ok: false, reason: 'Gemini returned an empty response' };

    const parsed = AiPlanSchema.safeParse(JSON.parse(stripFences(text)));
    if (!parsed.success) return { ok: false, reason: 'Gemini output did not match the expected shape' };
    return { ok: true, plan: parsed.data };
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    return { ok: false, reason: aborted ? 'Gemini request timed out' : 'Gemini request failed' };
  } finally {
    clearTimeout(timer);
  }
}

function stripFences(text: string): string {
  const trimmed = text.trim();
  if (!trimmed.startsWith('```')) return trimmed;
  return trimmed.replace(/^```[a-zA-Z]*\n?/, '').replace(/```$/, '').trim();
}
