import { describe, expect, it } from 'vitest';
import { initialState, reducer, type Action, type SessionState } from '@/lib/planner/reducer';
import { basePlan } from '@/data/scenarios';
import { rupees } from '@/lib/money';

const BASE_DAY = Date.UTC(2026, 5, 1) - 330 * 60_000;

function fresh(): SessionState {
  const s = initialState(BASE_DAY);
  return {
    ...s,
    hydrated: true,
    plan: basePlan('chicken-curry-rice', {
      servings: 6,
      selectedKitchenId: 'chaithanya-mess-annexe',
      selectedSlotId: 'ch-d1-b',
    }),
  };
}

const run = (state: SessionState, ...actions: Action[]) => actions.reduce(reducer, state);

describe('booking lifecycle', () => {
  it('holds a slot once, however many times the button is pressed', () => {
    const state = run(fresh(), { type: 'hold-slot' }, { type: 'hold-slot' }, { type: 'hold-slot' });
    expect(Object.keys(state.bookings)).toHaveLength(1);
    expect(state.heldSlotIds).toEqual(['ch-d1-b']);
    const booking = state.bookings[state.activeBookingId!];
    expect(booking.status).toBe('held');
    expect(booking.payment.state).toBe('pending');
    expect(booking.simulated).toBe(true);
  });

  it('counts a failed attempt, keeps the hold, and does not duplicate on retry', () => {
    let state = run(fresh(), { type: 'hold-slot' }, { type: 'payment', outcome: 'failed' });
    let booking = state.bookings[state.activeBookingId!];
    expect(booking.status).toBe('held');
    expect(booking.payment.state).toBe('failed');
    expect(booking.payment.attempts).toBe(1);

    state = run(state, { type: 'payment', outcome: 'paid' });
    booking = state.bookings[state.activeBookingId!];
    expect(Object.keys(state.bookings)).toHaveLength(1);
    expect(booking.status).toBe('confirmed');
    expect(booking.payment.attempts).toBe(2);
  });

  it('refuses to charge an already paid booking again', () => {
    const state = run(
      fresh(),
      { type: 'hold-slot' },
      { type: 'payment', outcome: 'paid' },
      { type: 'payment', outcome: 'paid' },
      { type: 'payment', outcome: 'failed' },
    );
    const booking = state.bookings[state.activeBookingId!];
    expect(booking.payment.attempts).toBe(1);
    expect(booking.status).toBe('confirmed');
  });

  it('releases the slot when a booking is cancelled', () => {
    const state = run(
      fresh(),
      { type: 'hold-slot' },
      { type: 'payment', outcome: 'paid' },
      { type: 'cancel-booking', id: '' },
    );
    // cancel with a bad id must be a no-op
    expect(state.bookings[state.activeBookingId!].status).toBe('confirmed');

    const cancelled = reducer(state, { type: 'cancel-booking', id: state.activeBookingId! });
    expect(cancelled.bookings[state.activeBookingId!].status).toBe('cancelled');
    expect(cancelled.heldSlotIds).not.toContain('ch-d1-b');
  });

  it('reprices a reschedule and moves the hold', () => {
    const state = run(fresh(), { type: 'hold-slot' }, { type: 'payment', outcome: 'paid' });
    const id = state.activeBookingId!;
    const before = state.bookings[id].quote.totalPaise;

    const moved = reducer(state, {
      type: 'reschedule',
      id,
      kitchenId: 'saffron-culinary-lab',
      slotId: 'sf-d1-a',
    });
    expect(moved.bookings[id].kitchenId).toBe('saffron-culinary-lab');
    expect(moved.bookings[id].quote.totalPaise).not.toBe(before);
    expect(moved.heldSlotIds).toContain('sf-d1-a');
    expect(moved.heldSlotIds).not.toContain('ch-d1-b');
  });

  it('keeps a confirmed booking untouched until a Cook Lab revision is confirmed', () => {
    const state = run(fresh(), { type: 'hold-slot' }, { type: 'payment', outcome: 'paid' });
    const id = state.activeBookingId!;
    const confirmedTotal = state.bookings[id].quote.totalPaise;

    const proposed = reducer(state, {
      type: 'propose-revision',
      bookingId: id,
      delta: {
        recipeId: 'chicken-curry-rice',
        extraMinutes: 4,
        flavour: { heat: 7, richness: 4, tang: 3, roasted: 5 },
        extraQty: { 'green-chilli': 45 },
        addedIngredients: [],
        addedEquipment: [],
        sequential: false,
        notes: ['Three more green chillies'],
        choiceIds: ['extra-chilli'],
      },
      note: 'test revision',
    });

    expect(proposed.bookings[id].proposedRevision).not.toBeNull();
    expect(proposed.bookings[id].quote.totalPaise).toBe(confirmedTotal);
    expect(proposed.bookings[id].plan.labDelta).toBeNull();

    const discarded = reducer(proposed, { type: 'resolve-revision', bookingId: id, accept: false });
    expect(discarded.bookings[id].proposedRevision).toBeNull();
    expect(discarded.bookings[id].quote.totalPaise).toBe(confirmedTotal);

    const accepted = reducer(proposed, { type: 'resolve-revision', bookingId: id, accept: true });
    expect(accepted.bookings[id].proposedRevision).toBeNull();
    expect(accepted.bookings[id].quote.totalPaise).toBeGreaterThan(confirmedTotal);
    expect(accepted.bookings[id].plan.labDelta).not.toBeNull();
  });
});

describe('plan edits', () => {
  it('records an undoable adjustment for every meaningful change', () => {
    const state = run(fresh(), { type: 'set-servings', servings: 8 });
    expect(state.plan.servings).toBe(8);
    expect(state.plan.history.at(-1)?.label).toContain('8');

    const undone = reducer(state, { type: 'undo' });
    expect(undone.plan.servings).toBe(6);
    expect(undone.plan.history).toHaveLength(0);
  });

  it('clears the venue when the campus changes, since venues are campus-specific', () => {
    const state = run(fresh(), { type: 'set-campus', campusId: 'kesarpur' });
    expect(state.plan.selectedKitchenId).toBeNull();
    expect(state.plan.selectedSlotId).toBeNull();
  });

  it('drops ingredient claims when the dish changes', () => {
    const claimed = run(fresh(), { type: 'toggle-claim', memberId: 'm2', ingredientId: 'onion' });
    expect(claimed.plan.members.find((m) => m.id === 'm2')!.claims).toEqual(['onion']);

    const switched = reducer(claimed, { type: 'set-recipe', recipeId: 'poha' });
    expect(switched.plan.members.every((m) => m.claims.length === 0)).toBe(true);
    expect(switched.plan.labDelta).toBeNull();
  });

  it('clears claims and flags the gap when an attendee drops out', () => {
    const claimed = run(fresh(), { type: 'toggle-claim', memberId: 'm2', ingredientId: 'onion' });
    const out = reducer(claimed, { type: 'set-rsvp', id: 'm2', rsvp: 'out' });
    expect(out.plan.members.find((m) => m.id === 'm2')!.claims).toEqual([]);
    expect(out.plan.history.at(-1)?.detail).toContain('new owner');
  });

  it('ignores invalid quantities rather than breaking the basket', () => {
    const state = run(
      fresh(),
      { type: 'set-qty', ingredientId: 'onion', qty: Number.NaN },
      { type: 'set-qty', ingredientId: 'tomato', qty: -5 },
    );
    expect(state.plan.qtyOverrides.onion).toBeUndefined();
    expect(state.plan.qtyOverrides.tomato).toBeUndefined();
  });

  it('clamps the serving count to something cookable', () => {
    const low = run(fresh(), { type: 'set-servings', servings: 0 });
    expect(low.plan.servings).toBe(1);
    const high = run(fresh(), { type: 'set-servings', servings: 500 });
    expect(high.plan.servings).toBe(20);
  });

  it('never silently drops a mandatory ingredient to hit a budget', () => {
    const state = run(fresh(), { type: 'set-budget', paise: rupees(10) }, { type: 'apply-fix', action: { type: 'drop-optional' } });
    const core = state.plan.choices['chicken'];
    expect(core).not.toBe('skip');
    expect(state.plan.choices['curd']).toBe('skip');
  });

  it('bulk actions leave pantry items alone and never buy a skipped extra by accident', () => {
    const bringAll = run(fresh(), { type: 'bulk', mode: 'bring-all' });
    expect(bringAll.plan.choices['rice']).toBe('have');
    expect(bringAll.plan.choices['chicken']).toBe('bring');
    expect(bringAll.plan.choices['curd']).toBe('skip');

    const buyAll = run(fresh(), { type: 'bulk', mode: 'buy-all' });
    expect(Object.values(buyAll.plan.choices).every((c) => c === 'buy')).toBe(true);
  });

  it('resets the whole local session on request', () => {
    const used = run(fresh(), { type: 'hold-slot' }, { type: 'payment', outcome: 'paid' }, { type: 'set-servings', servings: 9 });
    const reset = reducer(used, { type: 'reset' });
    expect(Object.keys(reset.bookings)).toHaveLength(0);
    expect(reset.heldSlotIds).toHaveLength(0);
    expect(reset.plan.servings).toBe(6);
  });
});
