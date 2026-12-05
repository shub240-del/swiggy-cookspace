import { describe, expect, it } from 'vitest';
import { basePlan } from '@/data/scenarios';
import { getKitchen, findSlot } from '@/data/kitchens';
import { computeQuote, BOOKING_FEE_PAISE } from '@/lib/pricing/quote';
import { splitEvenly, rupees, formatINR } from '@/lib/money';
import { packsFor } from '@/lib/planner/quantities';
import { buildLabDelta } from '@/lib/cooklab/rules';
import type { Plan } from '@/lib/types';

const heroPlan = (over: Partial<Plan> = {}) =>
  basePlan('chicken-curry-rice', {
    servings: 6,
    selectedKitchenId: 'chaithanya-mess-annexe',
    selectedSlotId: 'ch-d1-b',
    ...over,
  });

function ctxFor(plan: Plan) {
  const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) : null;
  const slot =
    plan.selectedKitchenId && plan.selectedSlotId ? findSlot(plan.selectedKitchenId, plan.selectedSlotId) : null;
  return { kitchen, slot };
}

describe('money', () => {
  it('splits evenly and the shares always sum back to the total', () => {
    for (const total of [0, 1, 99, 100, 115400, 195401, 7]) {
      for (const heads of [1, 2, 3, 6, 7, 11]) {
        const shares = splitEvenly(total, heads);
        expect(shares).toHaveLength(heads);
        expect(shares.reduce((a, b) => a + b, 0)).toBe(total);
      }
    }
  });

  it('allocates the rounding remainder deterministically to the first heads', () => {
    expect(splitEvenly(100, 3)).toEqual([34, 33, 33]);
    expect(splitEvenly(115400, 6)).toEqual([19234, 19234, 19233, 19233, 19233, 19233]);
  });

  it('formats rupees with Indian grouping', () => {
    expect(formatINR(rupees(1234))).toBe('₹1,234');
    expect(formatINR(rupees(123456))).toBe('₹1,23,456');
    expect(formatINR(19234, { decimals: true })).toBe('₹192.34');
  });

  it('rejects non-finite rupee input rather than producing NaN money', () => {
    expect(() => rupees(Number.NaN)).toThrow();
    expect(() => rupees(Number.POSITIVE_INFINITY)).toThrow();
  });
});

describe('pack sizes', () => {
  it('buys whole packs that cover the requirement', () => {
    // 150 g/serving x 6 = 900 g, sold in 500 g packs.
    const { packs, buyQty } = packsFor('chicken-curry-cut', 900);
    expect(packs).toBe(2);
    expect(buyQty).toBe(1000);
  });

  it('buys nothing when nothing is needed', () => {
    expect(packsFor('onion', 0).packs).toBe(0);
  });
});

describe('the hero quote', () => {
  it('prices the seeded dinner for six inside the ₹250 budget at the partner kitchen', () => {
    const plan = heroPlan();
    const quote = computeQuote(plan, ctxFor(plan));
    expect(quote.groceryPaise).toBe(rupees(425));
    expect(quote.kitchenPaise).toBe(rupees(700));
    expect(quote.feesPaise).toBe(BOOKING_FEE_PAISE);
    expect(quote.totalPaise).toBe(rupees(425) + rupees(700) + BOOKING_FEE_PAISE);
    expect(quote.payingHeads).toBe(6);
    expect(quote.perPersonPaise).toBeLessThan(rupees(250));
    expect(quote.overBudgetPerPersonPaise).toBe(0);
  });

  it('is infeasible at the teaching kitchen on the same budget', () => {
    const plan = heroPlan({ selectedKitchenId: 'saffron-culinary-lab', selectedSlotId: 'sf-d1-a' });
    const quote = computeQuote(plan, ctxFor(plan));
    expect(quote.perPersonPaise).toBeGreaterThan(rupees(250));
    expect(quote.overBudgetPerPersonPaise).toBeGreaterThan(0);
  });

  it('keeps every share summing to the total', () => {
    const plan = heroPlan({ selectedKitchenId: 'saffron-culinary-lab', selectedSlotId: 'sf-d1-a' });
    const quote = computeQuote(plan, ctxFor(plan));
    expect(quote.shares.reduce((a, s) => a + s.sharePaise, 0)).toBe(quote.totalPaise);
  });

  it('excludes pantry and bring-your-own lines from the amount due but keeps them listed', () => {
    const plan = heroPlan();
    const quote = computeQuote(plan, ctxFor(plan));
    const rice = quote.basket.find((l) => l.ingredientId === 'rice')!;
    expect(rice.choice).toBe('have');
    expect(rice.linePaise).toBe(0);
    expect(rice.needQty).toBeGreaterThan(0);
  });

  it('moves a claimed ingredient out of the basket', () => {
    const plan = heroPlan();
    const before = computeQuote(plan, ctxFor(plan));
    const claimed: Plan = {
      ...plan,
      members: plan.members.map((m, i) => (i === 1 ? { ...m, claims: ['onion'] } : m)),
    };
    const after = computeQuote(claimed, ctxFor(claimed));
    expect(after.groceryPaise).toBeLessThan(before.groceryPaise);
    expect(after.basket.find((l) => l.ingredientId === 'onion')!.claimedBy).toBe(plan.members[1].name);
  });

  it('reports unpriced items instead of inventing a price', () => {
    const plan = basePlan('kala-mutton', { servings: 6 });
    const withKokum: Plan = { ...plan, choices: { ...plan.choices, kokum: 'buy' } };
    const quote = computeQuote(withKokum, {});
    expect(quote.unpricedLabels).toContain('Kokum (dried)');
    const line = quote.basket.find((l) => l.ingredientId === 'kokum')!;
    expect(line.priced).toBe(false);
    expect(line.linePaise).toBe(0);
  });

  it('disables buying entirely on a campus with no grocery delivery', () => {
    const plan = basePlan('dalma', {
      campusId: 'kesarpur',
      servings: 6,
      selectedKitchenId: 'krishi-bhavan-shared',
      selectedSlotId: 'kb-d1-a',
    });
    const quote = computeQuote(plan, ctxFor(plan));
    expect(quote.groceryAvailable).toBe(false);
    expect(quote.groceryPaise).toBe(0);
    expect(quote.basket.every((l) => l.choice !== 'buy')).toBe(true);
    // The booking itself is still priced, so the flow can complete.
    expect(quote.totalPaise).toBeGreaterThan(0);
  });

  it('never produces a zero-participant division', () => {
    const plan = heroPlan({ members: [] });
    const quote = computeQuote(plan, ctxFor(plan));
    expect(quote.payingHeads).toBeGreaterThan(0);
    expect(Number.isFinite(quote.perPersonPaise)).toBe(true);
  });

  it('charges for Cook Lab additions through the same pricing path', () => {
    const plan = heroPlan();
    const before = computeQuote(plan, ctxFor(plan));
    const delta = buildLabDelta('chicken-curry-rice', ['curd-finish', 'extra-chilli']);
    const after = computeQuote({ ...plan, labDelta: delta }, ctxFor(plan));
    expect(after.groceryPaise).toBeGreaterThan(before.groceryPaise);
    expect(after.perPersonPaise).toBeGreaterThan(before.perPersonPaise);
  });
});

describe('demo clock', () => {
  it('labels a late slot on the base day as today, not tomorrow', async () => {
    const { demoBaseDay, slotStartMs, formatDay, formatSlotRange } = await import('@/lib/clock');
    const base = demoBaseDay(Date.UTC(2026, 11, 5, 4, 0));
    expect(formatDay(slotStartMs(base, 0, 7 * 60), base)).toBe('Today');
    expect(formatDay(slotStartMs(base, 0, 20 * 60), base)).toBe('Today');
    expect(formatDay(slotStartMs(base, 1, 18 * 60 + 30), base)).toBe('Tomorrow');
    expect(formatDay(slotStartMs(base, 1, 20 * 60), base)).toBe('Tomorrow');
    expect(formatDay(slotStartMs(base, 2, 19 * 60), base)).toBe('Mon 7 Dec');
    expect(formatSlotRange(slotStartMs(base, 1, 18 * 60 + 30), 60, base)).toBe('Tomorrow, 6:30 pm – 7:30 pm');
  });
});
