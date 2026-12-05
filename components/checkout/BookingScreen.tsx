'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { AlertTriangle, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { findSlot, getKitchen } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { evaluateSlot } from '@/lib/matching/engine';
import { formatINR } from '@/lib/money';
import { formatDuration, formatSlotRange, slotStartMs } from '@/lib/clock';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { CostSummary } from './CostSummary';
import { EmptyState, LiveRegion, Notice, Pill, StateBadge, Toggle } from '@/components/ui';

type Phase = 'review' | 'paying' | 'failed';

const STEPS = ['Review', 'Hold slot', 'Demo payment', 'Confirmed'];

export function BookingScreen() {
  const router = useRouter();
  const { plan, quote, dispatch, matchContext, activeBooking, hydrated } = usePlan();
  const [phase, setPhase] = useState<Phase>('review');
  const [outcome, setOutcome] = useState<'success' | 'failure'>('success');
  const [announce, setAnnounce] = useState('');
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const kitchen = plan.selectedKitchenId ? getKitchen(plan.selectedKitchenId) ?? null : null;
  const slot = plan.selectedKitchenId && plan.selectedSlotId ? findSlot(plan.selectedKitchenId, plan.selectedSlotId) ?? null : null;
  const recipe = recipeOrThrow(plan.recipeId);

  const match = useMemo(
    () => (kitchen && slot ? evaluateSlot(plan, kitchen, slot, matchContext) : null),
    [kitchen, slot, plan, matchContext],
  );

  const held = activeBooking?.status === 'held' && activeBooking.payment.state !== 'paid';
  const stepIndex = activeBooking?.status === 'confirmed' ? 3 : phase === 'paying' ? 2 : held ? 1 : 0;

  // An already-confirmed booking must not be bookable twice.
  useEffect(() => {
    if (activeBooking?.status === 'confirmed') router.replace(`/booking/${activeBooking.id}`);
  }, [activeBooking, router]);

  useGSAP(
    () => {
      // The stepper only exists once a bookable slot is on screen.
      const dots = scope.current?.querySelectorAll('.step-dot');
      if (reduced || !dots?.length) return;
      gsap.fromTo(
        dots,
        { scale: 0.85, opacity: 0.6 },
        { scale: 1, opacity: 1, duration: 0.35, stagger: 0.06, ease: 'back.out(2)' },
      );
    },
    { dependencies: [stepIndex, reduced, hydrated, Boolean(kitchen && slot && match)] },
  );

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="text-sm text-charcoal-500">Restoring your plan…</p>
      </div>
    );
  }

  if (!kitchen || !slot || !match) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <EmptyState
          title="No slot selected"
          body="A booking needs a venue and a slot that the plan actually fits. Pick one in the explorer and come back."
          action={
            <Link href="/explore" className="btn-primary btn-sm">
              Find a kitchen
            </Link>
          }
        />
      </div>
    );
  }

  if (match.state === 'unavailable') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Notice tone="bad" title="This slot cannot take the plan">
          <ul className="mt-1 grid gap-1">
            {match.reasons
              .filter((r) => r.severity === 'blocker')
              .map((r, i) => (
                <li key={i}>· {r.message}</li>
              ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/planner" className="btn-dark btn-sm">
              Back to the planner
            </Link>
            <Link href="/explore" className="btn-ghost btn-sm">
              Pick another venue
            </Link>
          </div>
        </Notice>
      </div>
    );
  }

  const startMs = slotStartMs(matchContext.baseDayMs, slot.dayOffset, slot.startMin);

  function hold() {
    dispatch({ type: 'hold-slot' });
    setAnnounce('Slot held. Nothing is charged — payment is simulated.');
  }

  function pay() {
    if (!activeBooking) return;
    setPhase('paying');
    setAnnounce('Processing the simulated payment.');
    window.setTimeout(() => {
      if (outcome === 'failure') {
        dispatch({ type: 'payment', outcome: 'failed' });
        setPhase('failed');
        setAnnounce('Simulated payment failed. Your plan and your hold are intact — you can retry.');
        return;
      }
      dispatch({ type: 'payment', outcome: 'paid' });
      setAnnounce('Booking confirmed.');
      router.push(`/booking/${activeBooking.id}`);
    }, 1400);
  }

  const bringList = quote.basket.filter((l) => l.choice === 'bring' || l.choice === 'have');

  return (
    <div ref={scope} className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link href="/planner" className="btn-ghost btn-sm">
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        Back to the planner
      </Link>

      <ol className="mt-5 flex flex-wrap items-center gap-2" aria-label="Booking progress">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <span
              className={`step-dot inline-flex min-h-[32px] items-center rounded-full px-3 text-xs font-semibold ${
                i <= stepIndex ? 'bg-basil text-white' : 'bg-cream-200 text-charcoal-700'
              }`}
              aria-current={i === stepIndex}
            >
              {s}
            </span>
            {i < STEPS.length - 1 ? <span aria-hidden className="h-[2px] w-5 rounded bg-cream-200" /> : null}
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-5">
          <section className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-semibold">Review the booking</h1>
                <p className="mt-1 text-sm text-charcoal-700">
                  Everything below is a simulation. No payment details are collected and nothing is charged.
                </p>
              </div>
              <StateBadge state={match.state} />
            </div>

            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              <Field label="Venue" value={kitchen.name} hint={kitchen.address} />
              <Field
                label="Slot"
                value={formatSlotRange(startMs, slot.durationMin, matchContext.baseDayMs)}
                hint={`${formatDuration(slot.durationMin)} including ${kitchen.cleanupBufferMin} min cleanup`}
              />
              <Field label="Dish" value={recipe.name} hint={`${recipe.region} · cooking for ${plan.servings}`} />
              <Field
                label="Attending"
                value={`${quote.payingHeads} people`}
                hint={plan.members.filter((m) => m.rsvp === 'in').map((m) => m.name).join(', ')}
              />
              <Field
                label="Kitchen equipment"
                value={`${kitchen.burners} burners`}
                hint={kitchen.equipment.filter((e) => e !== 'burner').join(', ')}
              />
              <Field
                label="Cooking estimate"
                value={formatDuration(match.requiredMinutes)}
                hint={`against a ${formatDuration(match.slotMinutes)} slot`}
              />
            </dl>

            {match.reasons.filter((r) => r.severity === 'change').length > 0 ? (
              <div className="mt-4">
                <Notice tone="warn" title="Booking anyway means accepting this">
                  <ul className="grid gap-1">
                    {match.reasons
                      .filter((r) => r.severity === 'change')
                      .map((r, i) => (
                        <li key={i}>· {r.message}</li>
                      ))}
                  </ul>
                </Notice>
              </div>
            ) : null}
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-semibold">Itemised</h2>
            <ul className="mt-3 grid gap-1.5 text-sm">
              {quote.basket
                .filter((l) => l.choice === 'buy')
                .map((l) => (
                  <li key={l.ingredientId} className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 flex-1 truncate text-charcoal-700">
                      {l.label}
                      <span className="num text-xs text-charcoal-500">
                        {' '}
                        — {l.packs} × {l.packSize} {l.unit}
                      </span>
                    </span>
                    <span className="num font-medium">{l.priced ? formatINR(l.linePaise) : 'unpriced'}</span>
                  </li>
                ))}
              {quote.basket.filter((l) => l.choice === 'buy').length === 0 ? (
                <li className="text-charcoal-500">Nothing to buy — the group is bringing everything.</li>
              ) : null}
            </ul>

            {bringList.length > 0 ? (
              <>
                <h3 className="label mt-5 mb-2">Bringing from the hostel — not in the amount due</h3>
                <ul className="flex flex-wrap gap-1.5">
                  {bringList.map((l) => (
                    <li key={l.ingredientId}>
                      <Pill>
                        {l.label}
                        {l.claimedBy ? ` · ${l.claimedBy}` : ''}
                      </Pill>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>

          <section className="card p-5">
            <h2 className="text-lg font-semibold">Payment</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Pill tone="dark">Demo UPI</Pill>
              <p className="text-sm text-charcoal-700">
                A clearly labelled simulated method. There is no real payment integration in this prototype.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <p className="label">Simulate outcome</p>
              <Toggle
                name="Simulated payment outcome"
                size="sm"
                value={outcome}
                onChange={(v) => setOutcome(v as 'success' | 'failure')}
                options={[
                  { value: 'success', label: 'Success' },
                  { value: 'failure', label: 'Failure' },
                ]}
              />
              <p className="text-xs text-charcoal-500">Use failure to test retry without duplicating the booking.</p>
            </div>

            {phase === 'failed' ? (
              <div className="mt-4">
                <Notice tone="bad" title="Simulated payment failed">
                  Attempt {activeBooking?.payment.attempts ?? 1}. The hold, the plan and the basket are all untouched —
                  retrying does not create a second booking.
                </Notice>
              </div>
            ) : null}

            <div className="mt-5 flex flex-wrap gap-2">
              {!held ? (
                <button type="button" className="btn-dark" onClick={hold}>
                  Hold this slot
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={pay} disabled={phase === 'paying'}>
                  {phase === 'paying' ? (
                    <>
                      <Loader2 aria-hidden className="h-4 w-4 animate-spin" />
                      Processing…
                    </>
                  ) : (
                    <>
                      <ShieldCheck aria-hidden className="h-4 w-4" />
                      {phase === 'failed' ? 'Retry simulated payment' : `Pay ${formatINR(quote.totalPaise)} (simulated)`}
                    </>
                  )}
                </button>
              )}
              {held && activeBooking ? (
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    dispatch({ type: 'cancel-booking', id: activeBooking.id });
                    setPhase('review');
                    setAnnounce('Hold released. The slot is available again.');
                  }}
                >
                  Release the hold
                </button>
              ) : null}
            </div>

            {held ? (
              <p className="num mt-3 text-xs text-charcoal-500">
                Hold reference {activeBooking?.id}. Reloading this page or clicking twice reuses the same hold.
              </p>
            ) : null}
          </section>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-20 lg:h-fit">
          <div className="card p-5">
            <h2 className="text-lg font-semibold">Total and split</h2>
            <div className="mt-4">
              <CostSummary quote={quote} kitchenName={kitchen.name} />
            </div>
            <p className="mt-4 flex gap-2 rounded-xl bg-cream-200/60 p-3 text-[11px] leading-relaxed text-charcoal-700">
              <AlertTriangle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Receipts, booking IDs and check-in codes generated here are local to this browser and labelled as
              simulated.
            </p>
          </div>
        </aside>
      </div>
      <LiveRegion message={announce} />
    </div>
  );
}

function Field({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-cream-200 bg-white p-3">
      <dt className="label">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold">{value}</dd>
      {hint ? <p className="mt-0.5 text-xs text-charcoal-500">{hint}</p> : null}
    </div>
  );
}
