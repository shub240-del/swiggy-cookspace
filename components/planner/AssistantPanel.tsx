'use client';

import { useRef, useState } from 'react';
import { Loader2, RotateCcw, Send, Sparkles } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { recipeOrThrow } from '@/data/recipes';
import { getKitchen, findSlot } from '@/data/kitchens';
import { budgetFixes } from '@/lib/matching/suggest';
import { knownRecipeList, QUICK_ACTIONS, type QuickActionId } from '@/lib/planner/demoPlanner';
import type { AssistantReply } from '@/lib/planner/demoPlanner';
import { LiveRegion, Notice, Pill } from '@/components/ui';

interface Turn {
  id: number;
  role: 'you' | 'cookspace';
  text: string;
  notice?: string | null;
  followUp?: string | null;
}

const CLIENT_TIMEOUT_MS = 12_000;
const MAX_INPUT = 600;

export function AssistantPanel() {
  const { plan, quote, dispatch, matchContext } = usePlan();
  const recipe = recipeOrThrow(plan.recipeId);
  const [turns, setTurns] = useState<Turn[]>([
    {
      id: 0,
      role: 'cookspace',
      text: `Tell me what you want to cook, for how many, and what you have. Right now the plan is ${recipe.name} for ${plan.servings}. The chips below work without typing anything.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'demo-planner' | 'gemini' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastSent, setLastSent] = useState<string | null>(null);
  const nextId = useRef(1);

  function push(turn: Omit<Turn, 'id'>) {
    setTurns((t) => [...t, { ...turn, id: nextId.current++ }]);
  }

  async function send(message: string) {
    const trimmed = message.trim().slice(0, MAX_INPUT);
    if (!trimmed || busy) return;
    setLastSent(trimmed);
    setError(null);
    push({ role: 'you', text: trimmed });
    setInput('');
    setBusy(true);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          servings: plan.servings,
          perPersonBudgetRupees: Math.round(plan.perPersonBudgetPaise / 100),
          burners: plan.burnerConstraint ?? undefined,
          onHand: quote.basket.filter((l) => l.choice === 'have').map((l) => l.label),
          dietary: [],
          knownRecipes: knownRecipeList(),
        }),
      });

      if (!res.ok) {
        const detail = res.status === 422 ? 'that request was rejected as invalid' : `the server returned ${res.status}`;
        throw new Error(detail);
      }

      const data = (await res.json()) as AssistantReply;
      setMode(data.mode);
      push({ role: 'cookspace', text: data.reply, notice: data.notice, followUp: data.followUp });

      if (data.patch) {
        if (data.patch.recipeId && data.patch.recipeId !== plan.recipeId) {
          dispatch({ type: 'set-recipe', recipeId: data.patch.recipeId, keepSelection: true });
        }
        if (data.patch.servings && data.patch.servings !== plan.servings) {
          dispatch({ type: 'set-servings', servings: data.patch.servings });
        }
        if (data.patch.perPersonBudgetRupees) {
          dispatch({ type: 'set-budget', paise: data.patch.perPersonBudgetRupees * 100 });
        }
        if (data.patch.burnerConstraint !== undefined) {
          dispatch({ type: 'set-burners', burners: data.patch.burnerConstraint });
        }
        if (data.patch.markOwned) applyPantry();
        if (data.patch.bringEverything) dispatch({ type: 'bulk', mode: 'bring-all' });
        if (data.patch.reduceHeat) reduceHeat();
      }
    } catch (err) {
      const aborted = err instanceof Error && err.name === 'AbortError';
      const reason = aborted ? 'the request timed out' : err instanceof Error ? err.message : 'something went wrong';
      setError(`Could not reach the assistant — ${reason}. Your plan is untouched.`);
      push({
        role: 'cookspace',
        text: `I could not get a response (${reason}). Nothing in the plan changed — the chips below still work, and you can retry.`,
      });
    } finally {
      window.clearTimeout(timer);
      setBusy(false);
    }
  }

  function applyPantry() {
    for (const ing of recipe.ingredients) {
      if (ing.commonlyOwned) dispatch({ type: 'set-choice', ingredientId: ing.id, choice: 'have' });
    }
  }

  function reduceHeat() {
    for (const ing of recipe.ingredients) {
      if (/chilli|chili|masala/i.test(ing.label)) {
        const current = ing.perServing * plan.servings;
        dispatch({ type: 'set-qty', ingredientId: ing.id, qty: Math.max(0, Math.round(current / 2)) });
      }
    }
  }

  function quickAction(id: QuickActionId) {
    const labels: Record<QuickActionId, string> = {
      cheaper: 'Make this cheaper',
      'less-spicy': 'Make it less spicy',
      'one-burner': 'I only have one burner',
      eight: "We're now eight",
      'use-pantry': 'Use what we already have',
    };
    push({ role: 'you', text: labels[id] });

    if (id === 'cheaper') {
      const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) ?? null : null;
      const slot =
        plan.selectedKitchenId && plan.selectedSlotId ? findSlot(plan.selectedKitchenId, plan.selectedSlotId) ?? null : null;
      const fixes = budgetFixes(plan, matchContext, kitchen, slot).filter((f) => f.action.type !== 'raise-budget');
      if (fixes[0]) {
        dispatch({ type: 'apply-fix', action: fixes[0].action });
        push({ role: 'cookspace', text: `${fixes[0].label}. ${fixes[0].detail}` });
      } else {
        dispatch({ type: 'apply-fix', action: { type: 'buy-missing-only' } });
        push({
          role: 'cookspace',
          text: 'You are already inside the budget, so I moved the bulk items to bring-your-own rather than touching the food.',
        });
      }
      return;
    }

    if (id === 'less-spicy') {
      reduceHeat();
      push({
        role: 'cookspace',
        text: 'Halved the chilli and masala quantities. Nothing mandatory was removed — you can edit any quantity by hand.',
      });
      return;
    }

    if (id === 'one-burner') {
      dispatch({ type: 'set-burners', burners: 1 });
      push({
        role: 'cookspace',
        text: `On one burner the stages run one after another, so ${recipe.name} takes longer. Watch the venue states update — short slots will drop out.`,
      });
      return;
    }

    if (id === 'eight') {
      dispatch({ type: 'set-servings', servings: 8 });
      const extras = ['Aarav', 'Meera'];
      for (const name of extras) {
        if (!plan.members.some((m) => m.name === name)) dispatch({ type: 'add-member', name });
      }
      push({
        role: 'cookspace',
        text: 'Eight it is. Quantities, the split and venue capacity all recalculated — a six-person kitchen will now fail the capacity check.',
      });
      return;
    }

    applyPantry();
    push({
      role: 'cookspace',
      text: 'Marked the usual pantry staples as already in the room. They stay on the checklist but leave the amount due.',
    });
  }

  return (
    <section className="card p-5" aria-labelledby="assistant-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-saffron-50 text-saffron-700">
            <Sparkles aria-hidden className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 id="assistant-heading" className="text-lg font-semibold">
              Cooking assistant
            </h2>
            <p className="text-xs text-charcoal-500">Interprets the meal. It never sets prices or availability.</p>
          </div>
        </div>
        <Pill tone={mode === 'gemini' ? 'basil' : 'neutral'}>
          {mode === 'gemini' ? 'Gemini connected' : 'Demo planner'}
        </Pill>
      </div>

      <div className="mt-4 max-h-80 overflow-y-auto rail" role="log" aria-live="polite">
        <ul className="grid gap-2.5">
          {turns.map((t) => (
            <li
              key={t.id}
              className={`rounded-2xl p-3 text-sm leading-relaxed ${
                t.role === 'you'
                  ? 'ml-auto max-w-[85%] bg-charcoal text-cream'
                  : 'mr-auto max-w-[92%] bg-cream-200/60 text-charcoal'
              }`}
            >
              {t.text}
              {t.notice ? (
                <p className="mt-2 rounded-lg bg-saffron-50 p-2 text-[11px] text-saffron-700">{t.notice}</p>
              ) : null}
              {t.followUp ? (
                <div className="mt-2 rounded-lg bg-white p-2.5">
                  <p className="text-[13px] font-medium">{t.followUp}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button type="button" className="btn-ghost btn-sm" onClick={() => send('Yes')}>
                      Answer yes
                    </button>
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() =>
                        push({ role: 'cookspace', text: 'Fine — I have kept the defaults. You can edit any of them below.' })
                      }
                    >
                      Skip and use suggestions
                    </button>
                  </div>
                </div>
              ) : null}
            </li>
          ))}
          {busy ? (
            <li className="mr-auto flex items-center gap-2 rounded-2xl bg-cream-200/60 p-3 text-sm text-charcoal-700">
              <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
              Working on it…
            </li>
          ) : null}
        </ul>
      </div>

      {error ? (
        <div className="mt-3">
          <Notice tone="bad" title="Assistant unavailable">
            <p>{error}</p>
            <button
              type="button"
              className="btn-ghost btn-sm mt-2"
              onClick={() => lastSent && send(lastSent)}
              disabled={!lastSent || busy}
            >
              <RotateCcw aria-hidden className="h-3.5 w-3.5" />
              Retry that message
            </button>
          </Notice>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {QUICK_ACTIONS.map((a) => (
          <button key={a.id} type="button" className="btn-ghost btn-sm" onClick={() => quickAction(a.id)}>
            {a.label}
          </button>
        ))}
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <label className="sr-live" htmlFor="assistant-input">
          Describe the meal
        </label>
        <input
          id="assistant-input"
          className="field"
          placeholder="Chicken curry for six, ₹250 each, we have rice and spices"
          value={input}
          maxLength={MAX_INPUT}
          onChange={(e) => setInput(e.target.value)}
          disabled={busy}
        />
        <button type="submit" className="btn-primary btn-sm" disabled={busy || input.trim().length === 0}>
          <Send aria-hidden className="h-3.5 w-3.5" />
          Send
        </button>
      </form>

      {plan.history.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-cream-200/50 p-2.5">
          <p className="min-w-0 flex-1 truncate text-xs text-charcoal-700">
            Last change: <strong>{plan.history[plan.history.length - 1].label}</strong> —{' '}
            {plan.history[plan.history.length - 1].detail}
          </p>
          <button type="button" className="btn-ghost btn-sm" onClick={() => dispatch({ type: 'undo' })}>
            <RotateCcw aria-hidden className="h-3.5 w-3.5" />
            Undo
          </button>
        </div>
      ) : null}

      <p className="mt-3 text-[11px] leading-relaxed text-charcoal-500">
        With no Gemini key the assistant runs a deterministic planner — the whole flow still works. Only your meal
        description and the curated recipe list are ever sent; no names, contacts or booking details.
      </p>
      <LiveRegion message={busy ? 'Assistant is working' : mode ? `Assistant mode: ${mode}` : ''} />
    </section>
  );
}
