import { describe, expect, it } from 'vitest';
import { OWNER_SHARE, LPG_PER_KG, WEEKS_PER_MONTH, ownerEarnings } from '@/data/owners';
import { BUSINESS_MODEL } from '@/components/evaluator/content';
import { CATALOGUE, PRICE_AS_OF } from '@/data/catalogue';

describe('owner earnings', () => {
  it('uses the same venue share as the Evaluator View', () => {
    const slot = BUSINESS_MODEL.rows.find((r) => r.label === 'Student pays for the slot')!.value;
    const payout = -BUSINESS_MODEL.rows.find((r) => r.label === 'Venue payout')!.value;
    expect(OWNER_SHARE * slot).toBeCloseTo(payout);
  });

  it('nets gas off every booked slot and scales by the booked share', () => {
    const e = ownerEarnings({ slotsPerWeek: 4, slotPrice: 700, gasKg: 1, booked: 50 });
    expect(e.bookingsPerMonth).toBeCloseTo(2 * WEEKS_PER_MONTH);
    expect(e.payoutPerSlot).toBeCloseTo(500);
    expect(e.gasPerSlot).toBeCloseTo(LPG_PER_KG);
    expect(e.netPerMonth).toBeCloseTo(e.grossPerMonth - e.gasPerMonth);
  });

  it('earns nothing when nothing is booked', () => {
    expect(ownerEarnings({ slotsPerWeek: 6, slotPrice: 700, gasKg: 1, booked: 0 }).netPerMonth).toBe(0);
  });
});

describe('government-priced catalogue', () => {
  it('derives each cited pack price from its per-kg average', () => {
    const cited = CATALOGUE.filter((c) => c.govRef && c.id !== 'oil-sunflower');
    expect(cited.length).toBeGreaterThanOrEqual(8);
    for (const c of cited) {
      expect(c.govRef!.asOf).toBe(PRICE_AS_OF);
      const expected = Math.max(1, Math.round((c.govRef!.perUnitRupees * c.packSize) / 1000)) * 100;
      expect(c.packPricePaise).toBe(expected);
    }
  });
});
