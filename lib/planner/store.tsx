'use client';

import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { getKitchen, findSlot } from '@/data/kitchens';
import { computeQuote } from '@/lib/pricing/quote';
import { buildLabDelta } from '@/lib/cooklab/rules';
import { demoBaseDay, STATIC_BASE_DAY_MS } from '@/lib/clock';
import type { Booking, LabDelta, Quote } from '@/lib/types';
import type { MatchContext } from '@/lib/matching/engine';
import { initialState, reducer, STORAGE_KEY, type Action, type SessionState } from './reducer';


export type { Action, SessionState };
export { initialState, reducer };

/* ------------------------------------------------------------------ context */

interface StoreValue extends SessionState {
  dispatch: React.Dispatch<Action>;
  quote: Quote;
  matchContext: MatchContext;
  labDelta: LabDelta;
  activeBooking: Booking | null;
}

const StoreContext = createContext<StoreValue | null>(null);

export function PlanProvider({
  children,
  baseDayMs = STATIC_BASE_DAY_MS,
}: {
  children: React.ReactNode;
  baseDayMs?: number;
}) {
  const [state, dispatch] = useReducer(reducer, baseDayMs, initialState);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    // Pages are static; "today" is only known in the browser.
    const today = demoBaseDay(Date.now());
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SessionState>;
        dispatch({ type: 'hydrate', state: { ...parsed, hydrated: true }, baseDayMs: today });
        return;
      }
    } catch {
      /* corrupted or unavailable storage: fall through to the seeded scenario */
    }
    dispatch({ type: 'hydrate', state: {}, baseDayMs: today });
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    try {
      const { plan, bookings, heldSlotIds, activeBookingId, labChoiceIds, scenarioId } = state;
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ plan, bookings, heldSlotIds, activeBookingId, labChoiceIds, scenarioId }),
      );
    } catch {
      /* storage full or blocked — the prototype keeps working in memory */
    }
  }, [state]);

  const value = useMemo<StoreValue>(() => {
    const kitchen = state.plan.selectedKitchenId ? getKitchen(state.plan.selectedKitchenId) : null;
    const slot =
      state.plan.selectedKitchenId && state.plan.selectedSlotId
        ? findSlot(state.plan.selectedKitchenId, state.plan.selectedSlotId)
        : null;
    const confirmedSlotIds = new Set(
      Object.values(state.bookings)
        .filter((b) => b.status === 'confirmed')
        .map((b) => b.slotId),
    );
    const held = new Set(
      state.heldSlotIds.filter((id) => !confirmedSlotIds.has(id)),
    );
    return {
      ...state,
      dispatch,
      quote: computeQuote(state.plan, { kitchen, slot }),
      matchContext: {
        // Before hydration, a fixed clock keeps server and client renders identical.
        nowMs: state.hydrated ? Date.now() : state.baseDayMs,
        baseDayMs: state.baseDayMs,
        takenSlotIds: confirmedSlotIds,
        heldSlotIds: held,
      },
      labDelta: buildLabDelta(state.plan.recipeId, state.labChoiceIds),
      activeBooking: state.activeBookingId ? state.bookings[state.activeBookingId] ?? null : null,
    };
  }, [state]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function usePlan(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('usePlan must be used inside <PlanProvider>');
  return ctx;
}

export { demoBaseDay };
