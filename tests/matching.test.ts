import { describe, expect, it } from 'vitest';
import { basePlan } from '@/data/scenarios';
import { findSlot, getKitchen } from '@/data/kitchens';
import { evaluateSlot, headcount, type MatchContext } from '@/lib/matching/engine';
import { escapeRoutes, rankVenues, highlights, budgetFixes } from '@/lib/matching/suggest';
import { estimateTimeline } from '@/lib/planner/timeline';
import { recipeOrThrow } from '@/data/recipes';
import { buildLabDelta } from '@/lib/cooklab/rules';
import { rupees } from '@/lib/money';
import type { GroupMember, Plan } from '@/lib/types';

/** A fixed clock so slot expiry does not make the suite time-dependent. */
const BASE_DAY = Date.UTC(2026, 5, 1) - 330 * 60_000;
const ctx: MatchContext = { nowMs: BASE_DAY + 9 * 3_600_000, baseDayMs: BASE_DAY };

const K = (id: string) => getKitchen(id)!;
const S = (k: string, s: string) => findSlot(k, s)!;

function members(n: number): GroupMember[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `m${i}`,
    name: `P${i}`,
    rsvp: 'in' as const,
    claims: [],
    organizer: i === 0,
  }));
}

describe('compatibility engine', () => {
  it('rejects the nearest kitchen for the hero plan, on burners and on time', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    const result = evaluateSlot(plan, K('hostel-lane-community'), S('hostel-lane-community', 'hl-d1-a'), ctx);

    expect(result.state).toBe('unavailable');
    const kinds = result.reasons.map((r) => r.kind);
    expect(kinds).toContain('burners');
    expect(kinds).toContain('time');
    expect(result.requiredMinutes).toBeGreaterThan(result.slotMinutes);
  });

  it('accepts the campus-partner kitchen for the same plan', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    const result = evaluateSlot(plan, K('chaithanya-mess-annexe'), S('chaithanya-mess-annexe', 'ch-d1-b'), ctx);
    expect(result.state).toBe('fits');
    expect(result.reasons.filter((r) => r.severity === 'blocker')).toHaveLength(0);
  });

  it('accepts a simpler dish in the short one-burner slot', () => {
    const plan = basePlan('poha', { servings: 6 });
    const result = evaluateSlot(plan, K('hostel-lane-community'), S('hostel-lane-community', 'hl-d1-a'), ctx);
    expect(result.state).toBe('fits');
  });

  it('separates a budget mismatch from a physical blocker', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6, perPersonBudgetPaise: rupees(150) });
    const result = evaluateSlot(plan, K('saffron-culinary-lab'), S('saffron-culinary-lab', 'sf-d1-a'), ctx);
    expect(result.state).toBe('fits-with-change');
    expect(result.reasons.some((r) => r.kind === 'budget' && r.severity === 'change')).toBe(true);
    expect(result.reasons.some((r) => r.severity === 'blocker')).toBe(false);
  });

  it('blocks a non-veg dish at a vegetarian-only venue', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    const result = evaluateSlot(plan, K('greenleaf-kitchen-cafe'), S('greenleaf-kitchen-cafe', 'gl-d1-a'), ctx);
    expect(result.state).toBe('unavailable');
    expect(result.reasons.some((r) => r.kind === 'policy' && r.severity === 'blocker')).toBe(true);
  });

  it('blocks a dish that needs equipment the venue does not have', () => {
    const plan = basePlan('dalma', { servings: 6 });
    const result = evaluateSlot(plan, K('vidya-niketan-canteen'), S('vidya-niketan-canteen', 'vn-d2-a'), ctx);
    expect(result.reasons.some((r) => r.kind === 'equipment' && r.severity === 'blocker')).toBe(true);
  });

  it('makes a venue ineligible once the group outgrows it', () => {
    const six = basePlan('poha', { servings: 6, members: members(6) });
    const eight = basePlan('poha', { servings: 8, members: members(8) });
    const kitchen = K('hostel-lane-community'); // capacity 6
    const slot = S('hostel-lane-community', 'hl-d1-a');

    expect(headcount(six)).toBe(6);
    expect(headcount(eight)).toBe(8);
    expect(evaluateSlot(six, kitchen, slot, ctx).state).toBe('fits');

    const grown = evaluateSlot(eight, kitchen, slot, ctx);
    expect(grown.state).toBe('unavailable');
    const capacity = grown.reasons.find((r) => r.kind === 'capacity')!;
    expect(capacity.severity).toBe('blocker');
    // The offered fix has to be applicable, not advice.
    expect(capacity.fix?.action).toEqual({ type: 'set-servings', servings: 6 });
  });

  it('treats a pre-booked slot and a past slot as unavailable', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    const preBooked = evaluateSlot(plan, K('hostel-lane-community'), S('hostel-lane-community', 'hl-d1-b'), ctx);
    expect(preBooked.reasons.some((r) => r.kind === 'availability')).toBe(true);

    const past = evaluateSlot(plan, K('hostel-lane-community'), S('hostel-lane-community', 'hl-d0-a'), ctx);
    expect(past.state).toBe('unavailable');
    expect(past.reasons.some((r) => r.message.includes('already started'))).toBe(true);
  });

  it('never lets a confirmed slot stay bookable', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    const taken: MatchContext = { ...ctx, takenSlotIds: new Set(['ch-d1-b']) };
    const result = evaluateSlot(plan, K('chaithanya-mess-annexe'), S('chaithanya-mess-annexe', 'ch-d1-b'), taken);
    expect(result.state).toBe('unavailable');
  });
});

describe('timeline', () => {
  it('adds the parallel stage to the total when there are not enough burners', () => {
    const recipe = recipeOrThrow('chicken-curry-rice');
    const parallel = estimateTimeline(recipe, 6, 2);
    const serial = estimateTimeline(recipe, 6, 1);
    expect(parallel.cooksInParallel).toBe(true);
    expect(serial.cooksInParallel).toBe(false);
    expect(serial.totalMin).toBeGreaterThan(parallel.totalMin);
  });

  it('scales sub-linearly with the group', () => {
    const recipe = recipeOrThrow('chicken-curry-rice');
    const four = estimateTimeline(recipe, 4, 2).totalMin;
    const eight = estimateTimeline(recipe, 8, 2).totalMin;
    expect(eight).toBeGreaterThan(four);
    expect(eight).toBeLessThan(four * 2);
  });

  it('lets a Cook Lab choice invalidate a slot that previously fitted', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    const kitchen = K('chaithanya-mess-annexe');
    const slot = S('chaithanya-mess-annexe', 'ch-d1-b');
    expect(evaluateSlot(plan, kitchen, slot, ctx).state).toBe('fits');

    const sequential = buildLabDelta('chicken-curry-rice', ['sequential-cooking']);
    const after = estimateTimeline(recipeOrThrow('chicken-curry-rice'), 6, kitchen.burners, { labDelta: sequential });
    expect(after.cooksInParallel).toBe(false);
    expect(after.totalMin).toBeGreaterThan(estimateTimeline(recipeOrThrow('chicken-curry-rice'), 6, kitchen.burners).totalMin);
  });
});

describe('suggestions', () => {
  it('offers both a venue change and a menu change out of the hero failure', () => {
    const plan = basePlan('chicken-curry-rice', {
      servings: 6,
      selectedKitchenId: 'hostel-lane-community',
      selectedSlotId: 'hl-d1-a',
    });
    const escapes = escapeRoutes(plan, K('hostel-lane-community'), S('hostel-lane-community', 'hl-d1-a'), ctx);

    expect(escapes.keepDish).not.toBeNull();
    expect(escapes.keepDish!.kitchen.id).not.toBe('hostel-lane-community');
    expect(escapes.keepSlot).not.toBeNull();
    expect(escapes.keepSlot!.recipeId).toBe('poha');
    // Changing the dish must be described as changing the dish.
    expect(escapes.keepSlot!.changes.join(' ')).toMatch(/drops the meat|different meal/);
  });

  it('ranks a fitting venue above a blocked one and finds closest and cheapest', () => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    const ranked = rankVenues(plan, ctx);
    expect(ranked[0].result?.state).not.toBe('unavailable');
    const marks = highlights(ranked);
    expect(marks.anyFit).toBe(true);
    expect(marks.closestFit).not.toBeNull();
    expect(marks.cheapestFit).not.toBeNull();
  });

  it('only offers budget fixes that actually lower the per-head figure', () => {
    const plan: Plan = basePlan('chicken-curry-rice', {
      servings: 6,
      perPersonBudgetPaise: rupees(150),
      selectedKitchenId: 'saffron-culinary-lab',
      selectedSlotId: 'sf-d1-a',
    });
    const fixes = budgetFixes(plan, ctx, K('saffron-culinary-lab'), S('saffron-culinary-lab', 'sf-d1-a'));
    expect(fixes.length).toBeGreaterThan(0);
    const nonRaise = fixes.filter((f) => f.action.type !== 'raise-budget');
    expect(nonRaise.length).toBeGreaterThan(0);
    // Sorted cheapest-first.
    for (let i = 1; i < fixes.length; i++) {
      expect(fixes[i].perPersonPaise).toBeGreaterThanOrEqual(fixes[i - 1].perPersonPaise);
    }
  });

  it('returns no budget fixes when the plan is already inside budget', () => {
    const plan = basePlan('chicken-curry-rice', {
      servings: 6,
      selectedKitchenId: 'chaithanya-mess-annexe',
      selectedSlotId: 'ch-d1-b',
    });
    expect(budgetFixes(plan, ctx, K('chaithanya-mess-annexe'), S('chaithanya-mess-annexe', 'ch-d1-b'))).toHaveLength(0);
  });
});
