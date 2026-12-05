'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { PackageCheck, ShoppingBasket, UserCheck } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { recipeOrThrow } from '@/data/recipes';
import { catalogueItem, PRICE_AS_OF } from '@/data/catalogue';
import { formatINR } from '@/lib/money';
import { formatQty } from '@/lib/planner/quantities';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { LiveRegion, Notice, Pill, Toggle } from '@/components/ui';
import type { IngredientChoice } from '@/lib/types';

const CHOICE_OPTIONS = [
  { value: 'buy', label: 'Buy' },
  { value: 'bring', label: 'Bring' },
  { value: 'have', label: 'Have' },
  { value: 'skip', label: 'Skip' },
];

export function BasketPanel() {
  const { plan, quote, dispatch } = usePlan();
  const recipe = recipeOrThrow(plan.recipeId);
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const lastChange = useRef('');

  // Small, cheap feedback as a line moves between bring and buy.
  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo(
        '.basket-amount',
        { opacity: 0.4 },
        { opacity: 1, duration: 0.35, stagger: 0.012, ease: 'power1.out' },
      );
    },
    { scope, dependencies: [JSON.stringify(plan.choices), plan.servings, plan.labDelta] },
  );

  function setChoice(ingredientId: string, choice: IngredientChoice, label: string) {
    lastChange.current = `${label} set to ${choice}`;
    dispatch({ type: 'set-choice', ingredientId, choice });
  }

  const buying = quote.basket.filter((l) => l.choice === 'buy');
  const bringing = quote.basket.filter((l) => l.choice === 'bring');
  const owned = quote.basket.filter((l) => l.choice === 'have');

  return (
    <section ref={scope} className="card p-5" aria-labelledby="basket-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="basket-heading" className="text-lg font-semibold">
            Ingredients
          </h2>
          <p className="mt-1 text-sm text-charcoal-700">
            {recipe.ingredients.length} items for {plan.servings} people. Required quantity on the left, what you
            actually buy on the right.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost btn-sm" onClick={() => dispatch({ type: 'bulk', mode: 'bring-all' })}>
            Bring everything
          </button>
          <button type="button" className="btn-ghost btn-sm" onClick={() => dispatch({ type: 'bulk', mode: 'buy-missing' })}>
            Buy missing only
          </button>
          <button type="button" className="btn-ghost btn-sm" onClick={() => dispatch({ type: 'bulk', mode: 'buy-all' })}>
            Buy full basket
          </button>
        </div>
      </div>

      {!quote.groceryAvailable ? (
        <div className="mt-4">
          <Notice tone="warn" title="Grocery delivery is unavailable at this campus">
            Every line has been switched to bring-your-own. The checklist still works and the booking still completes —
            the basket subtotal is simply zero.
          </Notice>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <Pill tone="saffron">
          <ShoppingBasket aria-hidden className="h-3 w-3" /> {buying.length} to buy
        </Pill>
        <Pill tone="basil">
          <PackageCheck aria-hidden className="h-3 w-3" /> {bringing.length} brought
        </Pill>
        <Pill>{owned.length} already have</Pill>
      </div>

      <ul className="mt-4 grid gap-2">
        {quote.basket.map((line) => {
          const ingredient = recipe.ingredients.find((i) => i.id === line.ingredientId);
          const packMismatch = line.choice === 'buy' && line.buyQty > line.needQty;
          return (
            <li
              key={line.ingredientId}
              className={`rounded-xl border p-3 ${
                line.claimedBy ? 'border-basil/30 bg-basil-50/50' : 'border-cream-200 bg-white'
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <div className="w-full sm:min-w-0 sm:flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    {line.label}
                    {ingredient?.role === 'optional' ? <Pill>Optional</Pill> : null}
                    {ingredient?.role === 'garnish' ? <Pill>Garnish</Pill> : null}
                    {line.choice === 'buy' && catalogueItem(line.catalogueId)?.govRef ? (
                      <span
                        className="rounded-full bg-basil-50 px-2 py-0.5 text-[10px] font-semibold text-basil"
                        title={`Priced from the government all-India average retail price, ${PRICE_AS_OF}`}
                      >
                        Govt avg · {PRICE_AS_OF}
                      </span>
                    ) : null}
                    {line.claimedBy ? (
                      <Pill tone="basil">
                        <UserCheck aria-hidden className="h-3 w-3" />
                        {line.claimedBy} brings it
                      </Pill>
                    ) : null}
                  </p>
                  <p className="num mt-0.5 text-xs text-charcoal-500">
                    Need {formatQty(line.needQty, line.unit)}
                    {line.choice === 'buy' && line.packs > 0 ? (
                      <>
                        {' · '}buy {line.packs} × {formatQty(line.packSize, line.unit)}
                        {packMismatch ? ` (${formatQty(line.buyQty, line.unit)} arrives)` : ''}
                      </>
                    ) : null}
                  </p>
                  {line.note ? <p className="mt-1 text-[11px] text-charcoal-500">{line.note}</p> : null}
                  {ingredient?.substitutions?.length ? (
                    <p className="mt-1 text-[11px] text-charcoal-500">
                      Swap: {ingredient.substitutions[0].label} — {ingredient.substitutions[0].note}
                    </p>
                  ) : null}
                </div>

                <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
                  <label className="sr-live" htmlFor={`qty-${line.ingredientId}`}>
                    Quantity for {line.label}
                  </label>
                  <input
                    id={`qty-${line.ingredientId}`}
                    type="number"
                    min={0}
                    step={line.unit === 'piece' ? 0.25 : 5}
                    value={line.needQty}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      dispatch({
                        type: 'set-qty',
                        ingredientId: line.ingredientId,
                        qty: Number.isFinite(v) && v >= 0 ? v : null,
                      });
                    }}
                    className="num w-20 rounded-lg border border-cream-200 px-2 py-1.5 text-right text-sm focus:border-saffron focus:outline-none"
                    aria-label={`Quantity for ${line.label} in ${line.unit}`}
                  />
                  <Toggle
                    name={`${line.label} source`}
                    size="sm"
                    value={line.choice}
                    onChange={(v) => setChoice(line.ingredientId, v as IngredientChoice, line.label)}
                    options={
                      quote.groceryAvailable
                        ? CHOICE_OPTIONS
                        : CHOICE_OPTIONS.filter((o) => o.value !== 'buy')
                    }
                  />
                  <span className="basket-amount num w-16 text-right text-sm font-semibold">
                    {line.choice === 'buy' ? (line.priced ? formatINR(line.linePaise) : 'n/a') : '—'}
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex items-baseline justify-between border-t border-cream-200 pt-4">
        <p className="font-semibold">Basket subtotal</p>
        <p className="num text-lg font-semibold">{formatINR(quote.groceryPaise)}</p>
      </div>
      <p className="mt-1 text-[11px] text-charcoal-500">
        Pack sizes are retail sizes, so a 750 g requirement buys two 500 g packs. Mandatory recipe ingredients are never
        dropped automatically to hit a budget.
      </p>
      <LiveRegion message={lastChange.current ? `${lastChange.current}. Basket now ${formatINR(quote.groceryPaise)}.` : ''} />
    </section>
  );
}
