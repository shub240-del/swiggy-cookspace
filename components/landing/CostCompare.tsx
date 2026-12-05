'use client';

import { useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { basePlan } from '@/data/scenarios';
import { findSlot, getKitchen } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { computeQuote } from '@/lib/pricing/quote';
import { formatINR, rupees } from '@/lib/money';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { PRICE_AS_OF } from '@/data/catalogue';

const OPTIONS = [
  { recipeId: 'chicken-curry-rice', kitchenId: 'chaithanya-mess-annexe', slotId: 'ch-d1-b' },
  { recipeId: 'chole-jeera-rice', kitchenId: 'greenleaf-kitchen-cafe', slotId: 'gl-d1-a' },
  { recipeId: 'poha', kitchenId: 'hostel-lane-community', slotId: 'hl-d1-a' },
] as const;

function costFor(o: (typeof OPTIONS)[number]) {
  const plan = basePlan(o.recipeId, { servings: 6, selectedKitchenId: o.kitchenId, selectedSlotId: o.slotId });
  const kitchen = getKitchen(o.kitchenId)!;
  const q = computeQuote(plan, { kitchen, slot: findSlot(o.kitchenId, o.slotId) });
  const heads = q.payingHeads;
  return {
    label: recipeOrThrow(o.recipeId).name,
    kitchen: kitchen.name,
    grocery: Math.round(q.groceryPaise / heads),
    venue: Math.round(q.kitchenPaise / heads),
    fee: Math.round(q.feesPaise / heads),
    total: q.perPersonPaise,
  };
}

export function CostCompare() {
  const scope = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const options = useMemo(() => OPTIONS.map(costFor), []);
  const [pick, setPick] = useState(0);
  const [orderIn, setOrderIn] = useState(200);
  const c = options[pick];
  const orderPaise = rupees(orderIn);
  const max = Math.max(c.total, orderPaise) * 1.1;
  const diff = c.total - orderPaise;

  useGSAP(
    () => {
      const bars = gsap.utils.toArray<HTMLElement>('.cc-bar');
      bars.forEach((b) => {
        const w = `${Number(b.dataset.w)}%`;
        if (reduced) gsap.set(b, { width: w });
        else gsap.to(b, { width: w, duration: 0.6, ease: 'power3.out' });
      });
    },
    { scope, dependencies: [pick, orderIn, reduced] },
  );

  const pct = (p: number) => ((p / max) * 100).toFixed(2);

  return (
    <section ref={scope} aria-labelledby="cc-title" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="label">Ordering in vs cooking together</p>
          <h2 id="cc-title" className="mt-2 text-3xl font-semibold leading-[1.1] sm:text-4xl">
            Not always cheaper. <span className="accent text-saffron">Always</span> clear.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-charcoal-700">
            A curry for six in a rented kitchen can cost more a head than the cheapest delivery. Cookspace shows the
            full bill up front — groceries, kitchen and fee — so the group decides with real numbers. Set what your
            group usually spends ordering in.
          </p>

          <label htmlFor="cc-order" className="label mt-8 block">
            Your usual order-in spend, per head
          </label>
          <div className="mt-2 flex items-center gap-4">
            <input
              id="cc-order"
              type="range"
              min={100}
              max={400}
              step={10}
              value={orderIn}
              onChange={(e) => setOrderIn(Number(e.target.value))}
              className="w-full accent-saffron"
            />
            <span className="num w-16 text-right font-display text-2xl">₹{orderIn}</span>
          </div>
          <p className="mt-1 text-[11px] text-charcoal-500">Your number, not ours — we don&apos;t have delivery price data.</p>

          <div className="mt-6 flex flex-wrap gap-2" role="radiogroup" aria-label="Plan to compare">
            {options.map((o, i) => (
              <button
                key={o.label}
                type="button"
                role="radio"
                aria-checked={pick === i}
                onClick={() => setPick(i)}
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  pick === i ? 'border-charcoal bg-charcoal text-cream' : 'border-charcoal/15 bg-white hover:border-charcoal/40'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-6 sm:p-8">
          <p className="text-sm text-charcoal-500">
            Six people · {c.label} at {c.kitchen}
          </p>

          <div className="mt-6">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold">Cooking together</span>
              <span className="num font-display text-3xl">{formatINR(c.total)}</span>
            </div>
            <div className="mt-2 flex h-4 overflow-hidden rounded-full bg-cream-200">
              <div className="cc-bar h-full w-0 bg-basil" data-w={pct(c.grocery)} title="Groceries" />
              <div className="cc-bar h-full w-0 bg-saffron" data-w={pct(c.venue)} title="Kitchen" />
              <div className="cc-bar h-full w-0 bg-charcoal" data-w={pct(c.fee)} title="Booking fee" />
            </div>
            <ul className="num mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-charcoal-700">
              <Legend color="bg-basil" k="Groceries" v={formatINR(c.grocery)} />
              <Legend color="bg-saffron" k="Kitchen" v={formatINR(c.venue)} />
              <Legend color="bg-charcoal" k="Fee" v={formatINR(c.fee)} />
            </ul>
          </div>

          <div className="mt-7">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold">Ordering in</span>
              <span className="num font-display text-3xl">{formatINR(orderPaise)}</span>
            </div>
            <div className="mt-2 h-4 overflow-hidden rounded-full bg-cream-200">
              <div className="cc-bar h-full w-0 bg-charcoal-500" data-w={pct(orderPaise)} />
            </div>
          </div>

          <p
            aria-live="polite"
            className={`mt-7 rounded-2xl p-4 text-sm leading-relaxed ${diff > 0 ? 'bg-saffron-50 text-charcoal' : 'bg-basil-50 text-charcoal'}`}
          >
            {diff > 0 ? (
              <>
                Cooking costs <strong className="num">{formatINR(diff)}</strong> more a head. What that buys: an evening
                cooking together, food made the way you like it, and leftovers.
              </>
            ) : (
              <>
                Cooking saves <strong className="num">{formatINR(-diff)}</strong> a head — and you still get the evening.
              </>
            )}
          </p>
          <p className="mt-3 text-[11px] text-charcoal-500">
            Cooking cost from the app&apos;s pricing engine; parts are rounded to the rupee. Staples at government averages ({PRICE_AS_OF}); kitchen rates
            are illustrative.
          </p>
        </div>
      </div>
    </section>
  );
}

function Legend({ color, k, v }: { color: string; k: string; v: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} /> {k} {v}
    </li>
  );
}
