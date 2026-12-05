/**
 * Pure session reducer. Kept framework-free so it can be unit tested
 * directly and so the provider stays a thin React wrapper.
 */
import { basePlan, blankPlan, getScenario } from '@/data/scenarios';
import { findSlot, getKitchen } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { computeQuote } from '@/lib/pricing/quote';
import { defaultChoice } from '@/lib/pricing/quote';
import type {
  Booking,
  FixAction,
  IngredientChoice,
  LabDelta,
  Plan,
  PlanAdjustment,
  Quote,
} from '@/lib/types';

export const STORAGE_KEY = 'cookspace:v2';

export interface SessionState {
  plan: Plan;
  bookings: Record<string, Booking>;
  heldSlotIds: string[];
  activeBookingId: string | null;
  labChoiceIds: string[];
  scenarioId: string | null;
  hydrated: boolean;
  baseDayMs: number;
  /** Last visible change, for the undo affordance. */
  lastAdjustment: PlanAdjustment | null;
}

export type Action =
  | { type: 'hydrate'; state: Partial<SessionState>; baseDayMs?: number }
  | { type: 'load-scenario'; scenarioId: string }
  | { type: 'start-blank' }
  | { type: 'set-recipe'; recipeId: string; keepSelection?: boolean }
  | { type: 'set-servings'; servings: number }
  | { type: 'set-campus'; campusId: string }
  | { type: 'set-budget'; paise: number }
  | { type: 'set-choice'; ingredientId: string; choice: IngredientChoice }
  | { type: 'set-qty'; ingredientId: string; qty: number | null }
  | { type: 'bulk'; mode: 'bring-all' | 'buy-missing' | 'buy-all' }
  | { type: 'set-burners'; burners: number | null }
  | { type: 'add-member'; name: string }
  | { type: 'remove-member'; id: string }
  | { type: 'set-rsvp'; id: string; rsvp: 'in' | 'maybe' | 'out' }
  | { type: 'toggle-claim'; memberId: string; ingredientId: string }
  | { type: 'select-slot'; kitchenId: string; slotId: string | null }
  | { type: 'apply-fix'; action: FixAction }
  | { type: 'set-lab-choices'; choiceIds: string[] }
  | { type: 'apply-lab'; delta: LabDelta }
  | { type: 'clear-lab' }
  | { type: 'undo' }
  | { type: 'hold-slot' }
  | { type: 'payment'; outcome: 'paid' | 'failed' }
  | { type: 'cancel-booking'; id: string }
  | { type: 'reschedule'; id: string; kitchenId: string; slotId: string }
  | { type: 'propose-revision'; bookingId: string; delta: LabDelta; note: string }
  | { type: 'resolve-revision'; bookingId: string; accept: boolean }
  | { type: 'reset' }
  | { type: 'set-plan-notes'; notes: string }
  | { type: 'replace-plan'; plan: Plan; source?: Plan['source']; estimated?: boolean };

export function initialState(baseDayMs: number): SessionState {
  return {
    plan: basePlan('chicken-curry-rice', {
      selectedKitchenId: 'hostel-lane-community',
      selectedSlotId: 'hl-d1-a',
    }),
    bookings: {},
    heldSlotIds: [],
    activeBookingId: null,
    labChoiceIds: [],
    scenarioId: 'hero',
    hydrated: false,
    baseDayMs,
    lastAdjustment: null,
  };
}

function note(state: SessionState, label: string, detail: string, undo: Partial<Plan>): PlanAdjustment {
  return { id: `adj-${Date.now()}-${Object.keys(state.plan.choices).length}`, label, detail, appliedAt: Date.now(), undo };
}

function withPlan(state: SessionState, plan: Plan, adjustment: PlanAdjustment | null): SessionState {
  return {
    ...state,
    plan: adjustment ? { ...plan, history: [...plan.history.slice(-9), adjustment] } : plan,
    lastAdjustment: adjustment,
  };
}

export function reducer(state: SessionState, action: Action): SessionState {
  const { plan } = state;

  switch (action.type) {
    case 'hydrate':
      return { ...state, ...action.state, hydrated: true, baseDayMs: action.baseDayMs ?? state.baseDayMs };

    case 'load-scenario': {
      const scenario = getScenario(action.scenarioId);
      if (!scenario) return state;
      return {
        ...state,
        plan: structuredClonePlan(scenario.plan),
        scenarioId: scenario.id,
        labChoiceIds: [],
        lastAdjustment: null,
      };
    }

    case 'start-blank':
      return { ...state, plan: blankPlan(), scenarioId: null, labChoiceIds: [], lastAdjustment: null };

    case 'set-recipe': {
      const recipe = recipeOrThrow(action.recipeId);
      const choices = Object.fromEntries(
        recipe.ingredients.map((i) => [i.id, defaultChoice(i.role, i.commonlyOwned)]),
      );
      const next: Plan = {
        ...plan,
        recipeId: action.recipeId,
        choices,
        qtyOverrides: {},
        labDelta: null,
        members: plan.members.map((m) => ({ ...m, claims: [] })),
        selectedSlotId: action.keepSelection ? plan.selectedSlotId : plan.selectedSlotId,
      };
      return withPlan(
        { ...state, labChoiceIds: [] },
        next,
        note(state, `Switched to ${recipe.name}`, 'Ingredients, timings and equipment needs were recalculated.', {
          recipeId: plan.recipeId,
          choices: plan.choices,
          qtyOverrides: plan.qtyOverrides,
          labDelta: plan.labDelta,
          members: plan.members,
        }),
      );
    }

    case 'set-servings': {
      const servings = Math.max(1, Math.min(20, Math.round(action.servings) || 1));
      return withPlan(
        state,
        { ...plan, servings },
        note(state, `Cooking for ${servings}`, 'Quantities, timings and the split were recalculated.', {
          servings: plan.servings,
        }),
      );
    }

    case 'set-campus': {
      if (action.campusId === plan.campusId) return state;
      return withPlan(
        state,
        { ...plan, campusId: action.campusId, selectedKitchenId: null, selectedSlotId: null },
        note(state, 'Changed campus', 'Venue selection was cleared because venues are campus-specific.', {
          campusId: plan.campusId,
          selectedKitchenId: plan.selectedKitchenId,
          selectedSlotId: plan.selectedSlotId,
        }),
      );
    }

    case 'set-budget':
      return withPlan(
        state,
        { ...plan, perPersonBudgetPaise: Math.max(0, Math.round(action.paise)) },
        note(state, 'Budget updated', `Now ₹${Math.round(action.paise / 100)} a head.`, {
          perPersonBudgetPaise: plan.perPersonBudgetPaise,
        }),
      );

    case 'set-choice':
      return withPlan(
        state,
        { ...plan, choices: { ...plan.choices, [action.ingredientId]: action.choice } },
        null,
      );

    case 'set-qty': {
      const next = { ...plan.qtyOverrides };
      if (action.qty === null || !Number.isFinite(action.qty) || action.qty < 0) delete next[action.ingredientId];
      else next[action.ingredientId] = action.qty;
      return withPlan(state, { ...plan, qtyOverrides: next }, null);
    }

    case 'bulk': {
      const recipe = recipeOrThrow(plan.recipeId);
      const choices: Record<string, IngredientChoice> = { ...plan.choices };
      for (const ing of recipe.ingredients) {
        const cur = choices[ing.id] ?? defaultChoice(ing.role, ing.commonlyOwned);
        if (action.mode === 'bring-all') choices[ing.id] = cur === 'have' ? 'have' : cur === 'skip' ? 'skip' : 'bring';
        if (action.mode === 'buy-missing') choices[ing.id] = cur === 'have' || cur === 'bring' || cur === 'skip' ? cur : 'buy';
        if (action.mode === 'buy-all') choices[ing.id] = 'buy';
      }
      const labels = {
        'bring-all': 'Bringing everything',
        'buy-missing': 'Buying only what nobody has',
        'buy-all': 'Buying the full basket',
      } as const;
      return withPlan(
        state,
        { ...plan, choices },
        note(state, labels[action.mode], 'The basket and the split were recalculated.', { choices: plan.choices }),
      );
    }

    case 'set-burners':
      return withPlan(state, { ...plan, burnerConstraint: action.burners }, null);

    case 'add-member': {
      const name = action.name.trim();
      if (!name) return state;
      const id = `m-${Date.now()}`;
      return withPlan(
        state,
        { ...plan, members: [...plan.members, { id, name, rsvp: 'in', claims: [] }], servings: Math.max(plan.servings, plan.members.length + 1) },
        note(state, `${name} added`, 'Quantities, capacity checks and the split all moved.', {
          members: plan.members,
          servings: plan.servings,
        }),
      );
    }

    case 'remove-member': {
      const leaving = plan.members.find((m) => m.id === action.id);
      if (!leaving) return state;
      return withPlan(
        state,
        { ...plan, members: plan.members.filter((m) => m.id !== action.id) },
        note(
          state,
          `${leaving.name} removed`,
          leaving.claims.length > 0
            ? `${leaving.name} had agreed to bring ${leaving.claims.length} item${leaving.claims.length > 1 ? 's' : ''} — those are back on the organizer.`
            : 'Quantities and the split were recalculated.',
          { members: plan.members },
        ),
      );
    }

    case 'set-rsvp': {
      const m = plan.members.find((x) => x.id === action.id);
      return withPlan(
        state,
        {
          ...plan,
          members: plan.members.map((x) =>
            x.id === action.id ? { ...x, rsvp: action.rsvp, claims: action.rsvp === 'out' ? [] : x.claims } : x,
          ),
        },
        note(
          state,
          `${m?.name ?? 'Someone'} is ${action.rsvp === 'in' ? 'in' : action.rsvp === 'out' ? 'out' : 'a maybe'}`,
          action.rsvp === 'out' && (m?.claims.length ?? 0) > 0
            ? 'Anything they agreed to bring needs a new owner.'
            : 'The split was recalculated.',
          { members: plan.members },
        ),
      );
    }

    case 'toggle-claim': {
      const members = plan.members.map((m) => {
        if (m.id !== action.memberId) return { ...m, claims: m.claims.filter((c) => c !== action.ingredientId) };
        const has = m.claims.includes(action.ingredientId);
        return { ...m, claims: has ? m.claims.filter((c) => c !== action.ingredientId) : [...m.claims, action.ingredientId] };
      });
      return withPlan(state, { ...plan, members }, null);
    }

    case 'select-slot': {
      const kitchen = getKitchen(action.kitchenId);
      if (!kitchen) return state;
      return withPlan(
        state,
        { ...plan, selectedKitchenId: action.kitchenId, selectedSlotId: action.slotId },
        note(state, `Selected ${kitchen.name}`, 'Price, timing and compatibility were re-checked.', {
          selectedKitchenId: plan.selectedKitchenId,
          selectedSlotId: plan.selectedSlotId,
        }),
      );
    }

    case 'apply-fix':
      return applyFix(state, action.action);

    case 'set-lab-choices':
      return { ...state, labChoiceIds: action.choiceIds };

    case 'apply-lab':
      return withPlan(
        state,
        { ...plan, labDelta: action.delta },
        note(state, 'Cook Lab changes applied', `${action.delta.choiceIds.length} change(s) folded into the plan.`, {
          labDelta: plan.labDelta,
        }),
      );

    case 'clear-lab':
      return withPlan(state, { ...plan, labDelta: null }, note(state, 'Cook Lab changes removed', 'Back to the curated recipe.', { labDelta: plan.labDelta }));

    case 'undo': {
      const last = plan.history[plan.history.length - 1];
      if (!last) return state;
      return {
        ...state,
        plan: { ...plan, ...last.undo, history: plan.history.slice(0, -1) },
        lastAdjustment: null,
      };
    }

    case 'hold-slot': {
      if (!plan.selectedKitchenId || !plan.selectedSlotId) return state;
      const slot = findSlot(plan.selectedKitchenId, plan.selectedSlotId);
      const kitchen = getKitchen(plan.selectedKitchenId);
      if (!slot || !kitchen) return state;
      // Re-use an existing held/unpaid booking so reloads cannot duplicate.
      const existing = Object.values(state.bookings).find(
        (b) => b.slotId === slot.id && b.status === 'held' && b.payment.state !== 'paid',
      );
      if (existing) return { ...state, activeBookingId: existing.id };
      const quote = computeQuote(plan, { kitchen, slot });
      const id = makeBookingId(state.bookings);
      const booking: Booking = {
        id,
        checkInCode: makeCheckInCode(id),
        createdAt: Date.now(),
        status: 'held',
        kitchenId: kitchen.id,
        slotId: slot.id,
        recipeId: plan.recipeId,
        servings: plan.servings,
        campusId: plan.campusId,
        quote,
        plan: structuredClonePlan(plan),
        payment: { method: 'demo-upi', state: 'pending', attempts: 0 },
        proposedRevision: null,
        simulated: true,
      };
      return {
        ...state,
        bookings: { ...state.bookings, [id]: booking },
        heldSlotIds: [...new Set([...state.heldSlotIds, slot.id])],
        activeBookingId: id,
      };
    }

    case 'payment': {
      const id = state.activeBookingId;
      if (!id) return state;
      const booking = state.bookings[id];
      if (!booking || booking.status === 'cancelled') return state;
      if (booking.payment.state === 'paid') return state; // never charge twice
      const updated: Booking = {
        ...booking,
        status: action.outcome === 'paid' ? 'confirmed' : 'held',
        payment: {
          ...booking.payment,
          state: action.outcome,
          attempts: booking.payment.attempts + 1,
        },
      };
      return { ...state, bookings: { ...state.bookings, [id]: updated } };
    }

    case 'cancel-booking': {
      const booking = state.bookings[action.id];
      if (!booking) return state;
      return {
        ...state,
        bookings: { ...state.bookings, [action.id]: { ...booking, status: 'cancelled' } },
        heldSlotIds: state.heldSlotIds.filter((s) => s !== booking.slotId),
      };
    }

    case 'reschedule': {
      const booking = state.bookings[action.id];
      const kitchen = getKitchen(action.kitchenId);
      const slot = findSlot(action.kitchenId, action.slotId);
      if (!booking || !kitchen || !slot) return state;
      const nextPlan: Plan = { ...booking.plan, selectedKitchenId: kitchen.id, selectedSlotId: slot.id };
      const quote = computeQuote(nextPlan, { kitchen, slot });
      return {
        ...state,
        plan: { ...state.plan, selectedKitchenId: kitchen.id, selectedSlotId: slot.id },
        heldSlotIds: [...new Set([...state.heldSlotIds.filter((s) => s !== booking.slotId), slot.id])],
        bookings: {
          ...state.bookings,
          [action.id]: { ...booking, kitchenId: kitchen.id, slotId: slot.id, quote, plan: nextPlan },
        },
      };
    }

    case 'propose-revision': {
      const booking = state.bookings[action.bookingId];
      if (!booking) return state;
      const kitchen = getKitchen(booking.kitchenId);
      const slot = findSlot(booking.kitchenId, booking.slotId);
      const revisedPlan: Plan = { ...booking.plan, labDelta: action.delta };
      const quote = computeQuote(revisedPlan, { kitchen, slot });
      return {
        ...state,
        bookings: {
          ...state.bookings,
          [action.bookingId]: { ...booking, proposedRevision: { labDelta: action.delta, quote, note: action.note } },
        },
      };
    }

    case 'resolve-revision': {
      const booking = state.bookings[action.bookingId];
      if (!booking?.proposedRevision) return state;
      if (!action.accept) {
        return {
          ...state,
          bookings: { ...state.bookings, [action.bookingId]: { ...booking, proposedRevision: null } },
        };
      }
      const revision = booking.proposedRevision;
      return {
        ...state,
        bookings: {
          ...state.bookings,
          [action.bookingId]: {
            ...booking,
            plan: { ...booking.plan, labDelta: revision.labDelta },
            quote: revision.quote,
            proposedRevision: null,
          },
        },
      };
    }

    case 'set-plan-notes':
      return { ...state, plan: { ...plan, notes: action.notes } };

    case 'replace-plan':
      return withPlan(
        { ...state, labChoiceIds: [] },
        { ...action.plan, source: action.source ?? action.plan.source, estimated: action.estimated ?? action.plan.estimated },
        note(state, 'Plan updated', 'The assistant rewrote the plan; everything downstream recalculated.', {
          recipeId: plan.recipeId,
          servings: plan.servings,
          choices: plan.choices,
          qtyOverrides: plan.qtyOverrides,
          labDelta: plan.labDelta,
          perPersonBudgetPaise: plan.perPersonBudgetPaise,
          members: plan.members,
        }),
      );

    case 'reset':
      return { ...initialState(state.baseDayMs), hydrated: true };

    default:
      return state;
  }
}

function applyFix(state: SessionState, fix: FixAction): SessionState {
  const { plan } = state;
  switch (fix.type) {
    case 'switch-recipe':
      return reducer(state, { type: 'set-recipe', recipeId: fix.recipeId, keepSelection: true });
    case 'switch-slot':
    case 'switch-kitchen':
      return reducer(state, { type: 'select-slot', kitchenId: fix.kitchenId, slotId: fix.slotId });
    case 'set-servings':
      return reducer(state, { type: 'set-servings', servings: fix.servings });
    case 'bring-everything':
      return reducer(state, { type: 'bulk', mode: 'bring-all' });
    case 'buy-missing-only': {
      const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) : null;
      const slot = plan.selectedKitchenId && plan.selectedSlotId ? findSlot(plan.selectedKitchenId, plan.selectedSlotId) : null;
      const quote = computeQuote(plan, { kitchen, slot });
      const choices = { ...plan.choices };
      for (const line of quote.basket) {
        if (line.choice === 'buy' && line.packs > 1) choices[line.ingredientId] = 'bring';
      }
      return withPlan(
        state,
        { ...plan, choices },
        note(state, 'Bulk items moved to bring', 'Anything needing more than one pack now comes from the hostel.', {
          choices: plan.choices,
        }),
      );
    }
    case 'drop-optional': {
      const recipe = recipeOrThrow(plan.recipeId);
      const choices = { ...plan.choices };
      for (const ing of recipe.ingredients) if (ing.role === 'optional') choices[ing.id] = 'skip';
      return withPlan(state, { ...plan, choices }, note(state, 'Optional items dropped', 'Mandatory recipe ingredients were left alone.', { choices: plan.choices }));
    }
    case 'raise-budget':
      return reducer(state, { type: 'set-budget', paise: fix.perPersonPaise });
    case 'sequential-off':
      return withPlan(state, { ...plan, labDelta: plan.labDelta ? { ...plan.labDelta, sequential: false } : null }, null);
    default:
      return state;
  }
}

function structuredClonePlan(plan: Plan): Plan {
  return JSON.parse(JSON.stringify(plan)) as Plan;
}

function makeBookingId(existing: Record<string, Booking>): string {
  const n = Object.keys(existing).length + 1;
  return `CKS-${String(Date.now()).slice(-6)}-${String(n).padStart(2, '0')}`;
}

function makeCheckInCode(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 100000;
  return String(hash).padStart(5, '0');
}

