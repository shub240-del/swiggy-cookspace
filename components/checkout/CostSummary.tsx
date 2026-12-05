'use client';

import { AlertTriangle } from 'lucide-react';
import { formatINR } from '@/lib/money';
import { AnimatedRupees } from './AnimatedRupees';
import { Notice, Pill } from '@/components/ui';
import type { Quote } from '@/lib/types';
import { catalogueItem, PRICE_AS_OF, PRICE_SOURCE_LABEL, PRICE_SOURCE_URL } from '@/data/catalogue';

export function CostSummary({
  quote,
  kitchenName,
  showShares = true,
  compact = false,
}: {
  quote: Quote;
  kitchenName?: string | null;
  showShares?: boolean;
  compact?: boolean;
}) {
  const overBudget = quote.overBudgetPerPersonPaise > 0;

  return (
    <div>
      <dl className="grid gap-2 text-sm">
        <Row
          label={kitchenName ? `Kitchen — ${kitchenName}` : 'Kitchen'}
          value={quote.kitchenPaise > 0 ? formatINR(quote.kitchenPaise) : 'No slot selected'}
          muted={quote.kitchenPaise === 0}
        />
        <Row
          label={quote.groceryAvailable ? 'Groceries (demo catalogue)' : 'Groceries — not available here'}
          value={quote.groceryAvailable ? formatINR(quote.groceryPaise) : 'Bring your own'}
          muted={!quote.groceryAvailable}
        />
        {quote.feesPaise > 0 ? <Row label={quote.feeLabel} value={formatINR(quote.feesPaise)} /> : null}
        <div className="hairline my-1" />
        <div className="flex items-baseline justify-between">
          <dt className="font-semibold">Total</dt>
          <dd className="num text-lg font-semibold">
            <AnimatedRupees paise={quote.totalPaise} />
          </dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="label">Per person ({quote.payingHeads} paying)</dt>
          <dd className={`text-2xl font-semibold ${overBudget ? 'text-chilli' : 'text-basil'}`}>
            <AnimatedRupees paise={quote.perPersonPaise} decimals />
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Pill tone={overBudget ? 'chilli' : 'basil'}>
          Budget {formatINR(quote.budgetPaise)}/head
        </Pill>
        {overBudget ? (
          <Pill tone="chilli">
            <AlertTriangle aria-hidden className="h-3 w-3" />
            {formatINR(quote.overBudgetPerPersonPaise)} over
          </Pill>
        ) : (
          <Pill tone="basil">{formatINR(quote.budgetPaise - quote.perPersonPaise)} spare</Pill>
        )}
        <Pill>{quote.sourceMode === 'live-mcp' ? 'Live catalogue' : 'Demo catalogue'}</Pill>
      </div>

      {quote.unpricedLabels.length > 0 ? (
        <div className="mt-3">
          <Notice tone="warn" title="Some items have no price">
            {quote.unpricedLabels.join(', ')} {quote.unpricedLabels.length === 1 ? 'is' : 'are'} unpriced in the demo
            catalogue, so {quote.unpricedLabels.length === 1 ? 'it is' : 'they are'} excluded from the total rather than
            guessed at. The total above is incomplete by that amount.
          </Notice>
        </div>
      ) : null}

      {!compact ? (
        <p className="mt-3 text-[11px] leading-relaxed text-charcoal-500">
          Per-head figure is an estimate until the organizer locks the final party. Pantry and bring-your-own items stay
          on the checklist but are not in the amount due.{' '}
          {govShare(quote)}
        </p>
      ) : null}

      {showShares && quote.shares.length > 0 ? (
        <div className="mt-4">
          <p className="label mb-2">Everyone&apos;s share</p>
          <ul className="grid gap-1">
            {quote.shares.map((s) => (
              <li key={s.memberId} className="flex items-center justify-between rounded-lg bg-cream-200/50 px-3 py-1.5 text-sm">
                <span>{s.name}</span>
                <span className="num font-semibold">{formatINR(s.sharePaise, { decimals: true })}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-charcoal-500">
            Rounding is allocated to the first names in the list so the shares add up to the total exactly.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className={muted ? 'text-charcoal-500' : 'text-charcoal-700'}>{label}</dt>
      <dd className={`num ${muted ? 'text-charcoal-500' : 'font-medium'}`}>{value}</dd>
    </div>
  );
}

function govShare(quote: Quote) {
  const bought = quote.basket.filter((l) => l.choice === 'buy' && l.priced);
  if (bought.length === 0) return null;
  const gov = bought.filter((l) => catalogueItem(l.catalogueId)?.govRef).length;
  return (
    <>
      {gov} of {bought.length} bought items are priced from the{' '}
      <a href={PRICE_SOURCE_URL} target="_blank" rel="noreferrer" className="underline decoration-dotted underline-offset-2">
        {PRICE_SOURCE_LABEL}
      </a>{' '}
      all-India averages ({PRICE_AS_OF}); the rest are estimates.
    </>
  );
}
