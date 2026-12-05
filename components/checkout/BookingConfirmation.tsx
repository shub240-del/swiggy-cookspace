'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CalendarClock, Check, CookingPot, MapPin, Receipt, XCircle } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { getKitchen, findSlot, kitchensForCampus } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { evaluateSlot, slotLifecycle } from '@/lib/matching/engine';
import { computeQuote } from '@/lib/pricing/quote';
import { formatINR } from '@/lib/money';
import { formatDuration, formatSlotRange, slotStartMs } from '@/lib/clock';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { CostSummary } from './CostSummary';
import { EmptyState, LiveRegion, Notice, Pill } from '@/components/ui';

export function BookingConfirmation({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { bookings, dispatch, matchContext, hydrated, plan } = usePlan();
  const booking = bookings[bookingId];
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [rescheduling, setRescheduling] = useState(false);
  const [pendingSlot, setPendingSlot] = useState<{ kitchenId: string; slotId: string } | null>(null);
  const [announce, setAnnounce] = useState('');

  useGSAP(
    () => {
      if (!booking || booking.status !== 'confirmed') return;
      if (reduced) {
        gsap.set('.confirm-ring, .confirm-tick, .confirm-line', { opacity: 1, scale: 1, y: 0 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.confirm-ring', { scale: 0.4, opacity: 0, duration: 0.5, ease: 'back.out(2)' })
        .from('.confirm-tick', { scale: 0, opacity: 0, duration: 0.4, ease: 'back.out(3)' }, '-=0.2')
        .from('.confirm-line', { y: 14, opacity: 0, duration: 0.45, stagger: 0.08 }, '-=0.15');
    },
    { scope, dependencies: [booking?.status, reduced] },
  );

  // Computed before any early return so the hook order never changes.
  const alternatives = useMemo(() => {
    if (!booking) return [];
    return kitchensForCampus(booking.campusId).flatMap((k) =>
      k.slots
        .filter((s) => slotLifecycle(k, s, matchContext) === 'available' && s.id !== booking.slotId)
        .map((s) => ({ kitchen: k, slot: s, result: evaluateSlot(booking.plan, k, s, matchContext) }))
        .filter((x) => x.result.state !== 'unavailable')
        .slice(0, 3),
    );
  }, [booking, matchContext]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="text-sm text-charcoal-500">Looking up the booking…</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <EmptyState
          title="No booking with that reference in this browser"
          body="Bookings in the prototype are stored locally, so a reference from another device or after a demo reset will not resolve here."
          action={
            <Link href="/planner" className="btn-primary btn-sm">
              Back to the planner
            </Link>
          }
        />
      </div>
    );
  }

  const kitchen = getKitchen(booking.kitchenId)!;
  const slot = findSlot(booking.kitchenId, booking.slotId)!;
  const recipe = recipeOrThrow(booking.recipeId);
  const startMs = slotStartMs(matchContext.baseDayMs, slot.dayOffset, slot.startMin);
  const cancelled = booking.status === 'cancelled';

  const pending = pendingSlot
    ? (() => {
        const k = getKitchen(pendingSlot.kitchenId)!;
        const s = findSlot(pendingSlot.kitchenId, pendingSlot.slotId)!;
        const nextPlan = { ...booking.plan, selectedKitchenId: k.id, selectedSlotId: s.id };
        return { kitchen: k, slot: s, quote: computeQuote(nextPlan, { kitchen: k, slot: s }) };
      })()
    : null;

  const bring = booking.quote.basket.filter((l) => l.choice === 'bring' || l.choice === 'have');
  const buy = booking.quote.basket.filter((l) => l.choice === 'buy');

  return (
    <div ref={scope} className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="card overflow-hidden">
        <div className={`p-6 text-center ${cancelled ? 'bg-chilli-50' : 'bg-basil-50'}`}>
          <div className="confirm-ring mx-auto grid h-16 w-16 place-items-center rounded-full bg-white shadow-card">
            {cancelled ? (
              <XCircle aria-hidden className="h-8 w-8 text-chilli" />
            ) : (
              <Check aria-hidden className="confirm-tick h-8 w-8 text-basil" />
            )}
          </div>
          <h1 className="confirm-line mt-4 font-display text-2xl font-semibold sm:text-3xl">
            {cancelled ? 'Booking cancelled' : 'Kitchen booked — simulated'}
          </h1>
          <p className="confirm-line mx-auto mt-2 max-w-lg text-sm text-charcoal-700">
            {cancelled
              ? 'The slot has been released back into the demo inventory and the hold is gone.'
              : `${recipe.name} for ${booking.servings} at ${kitchen.name}. Nothing was charged — this is a demo receipt.`}
          </p>
          <div className="confirm-line mt-4 flex flex-wrap items-center justify-center gap-2">
            <Pill tone="dark">Booking {booking.id}</Pill>
            {!cancelled ? <Pill tone="basil">Check-in code {booking.checkInCode}</Pill> : null}
            <Pill>Simulated · Demo UPI</Pill>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-5">
          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <CalendarClock aria-hidden className="h-4.5 w-4.5 text-saffron" />
              When and where
            </h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Arrive by" value={formatSlotRange(startMs, slot.durationMin, matchContext.baseDayMs)} hint="Ten minutes early is sensible — sign-in takes a moment." />
              <Field label="Venue" value={kitchen.name} hint={kitchen.address} />
              <Field
                label="Getting there"
                value={kitchen.walkMin > 0 ? `${kitchen.walkMin} min walk · ${kitchen.distanceKm} km` : `${kitchen.distanceKm} km — auto or campus bus`}
                hint="Schematic route only; no map provider is connected."
              />
              <Field label="Slot length" value={formatDuration(slot.durationMin)} hint={`${kitchen.cleanupBufferMin} min of that is cleanup`} />
            </dl>

            <div className="mt-4 rounded-xl bg-cream-200/50 p-4">
              <p className="label mb-2 flex items-center gap-1.5">
                <MapPin aria-hidden className="h-3.5 w-3.5" />
                Schematic route
              </p>
              <svg viewBox="0 0 400 60" className="h-auto w-full" role="img" aria-label={`Schematic route from campus gate to ${kitchen.name}`}>
                <line x1="20" y1="30" x2="380" y2="30" stroke="#DCC9B2" strokeWidth="3" strokeDasharray="6 6" />
                <circle cx="20" cy="30" r="8" fill="#1C1A17" />
                <circle cx="380" cy="30" r="8" fill="#FC8019" />
                <text x="20" y="52" fontSize="10" fill="#6B625A" textAnchor="start">Campus gate</text>
                <text x="380" y="52" fontSize="10" fill="#6B625A" textAnchor="end">{kitchen.name.split(' ')[0]}</text>
                <text x="200" y="22" fontSize="10" fill="#6B625A" textAnchor="middle">
                  {kitchen.distanceKm} km
                </text>
              </svg>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <CookingPot aria-hidden className="h-4.5 w-4.5 text-saffron" />
              What to bring
            </h2>
            {bring.length === 0 ? (
              <p className="mt-2 text-sm text-charcoal-700">Nothing — the whole basket is being bought.</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {bring.map((l) => (
                  <li key={l.ingredientId}>
                    <Pill tone={l.claimedBy ? 'basil' : 'neutral'}>
                      {l.label}
                      {l.claimedBy ? ` · ${l.claimedBy}` : ''}
                    </Pill>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm text-charcoal-700">
              {kitchen.included.slice(0, 3).join(', ')} are provided. {kitchen.rules[0]}.
            </p>
            <Link href={`/cook-lab?booking=${booking.id}`} className="btn-primary btn-sm mt-4">
              Open the Cook Lab for this booking
            </Link>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Receipt aria-hidden className="h-4.5 w-4.5 text-saffron" />
              Receipt — simulated
            </h2>
            <ul className="mt-3 grid gap-1.5 text-sm">
              <li className="flex justify-between gap-3">
                <span className="text-charcoal-700">Kitchen slot — {kitchen.name}</span>
                <span className="num font-medium">{formatINR(booking.quote.kitchenPaise)}</span>
              </li>
              {buy.map((l) => (
                <li key={l.ingredientId} className="flex justify-between gap-3">
                  <span className="min-w-0 flex-1 truncate text-charcoal-700">
                    {l.label} <span className="num text-xs text-charcoal-500">— {l.packs} × {l.packSize} {l.unit}</span>
                  </span>
                  <span className="num font-medium">{l.priced ? formatINR(l.linePaise) : 'unpriced'}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3">
                <span className="text-charcoal-700">{booking.quote.feeLabel}</span>
                <span className="num font-medium">{formatINR(booking.quote.feesPaise)}</span>
              </li>
              <li className="hairline my-1" />
              <li className="flex justify-between gap-3 font-semibold">
                <span>Total paid (simulated)</span>
                <span className="num">{formatINR(booking.quote.totalPaise)}</span>
              </li>
            </ul>
            <p className="num mt-3 text-xs text-charcoal-500">
              Payment attempts: {booking.payment.attempts} · method {booking.payment.method} · state{' '}
              {booking.payment.state}
            </p>
          </section>

          {booking.proposedRevision ? (
            <section className="card border-saffron/40 p-5">
              <h2 className="text-lg font-semibold text-saffron-700">Proposed plan revision from the Cook Lab</h2>
              <p className="mt-1 text-sm text-charcoal-700">{booking.proposedRevision.note}</p>
              <ul className="mt-3 grid gap-1 text-sm text-charcoal-700">
                {booking.proposedRevision.labDelta.notes.map((n, i) => (
                  <li key={i}>· {n}</li>
                ))}
              </ul>
              <dl className="num mt-4 grid grid-cols-2 gap-3 rounded-xl bg-cream-200/50 p-3 text-sm">
                <div>
                  <dt className="label">Confirmed total</dt>
                  <dd className="mt-0.5 font-semibold">{formatINR(booking.quote.totalPaise)}</dd>
                </div>
                <div>
                  <dt className="label">If revised</dt>
                  <dd className="mt-0.5 font-semibold">{formatINR(booking.proposedRevision.quote.totalPaise)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => {
                    dispatch({ type: 'resolve-revision', bookingId: booking.id, accept: true });
                    setAnnounce('Revision confirmed. The receipt now reflects the new plan.');
                  }}
                >
                  Confirm the revision
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    dispatch({ type: 'resolve-revision', bookingId: booking.id, accept: false });
                    setAnnounce('Revision discarded. The confirmed slot and price are unchanged.');
                  }}
                >
                  Keep the confirmed plan
                </button>
              </div>
              <p className="mt-2 text-[11px] text-charcoal-500">
                Until you confirm, the booked slot and the price you were quoted stay exactly as they were.
              </p>
            </section>
          ) : null}
        </div>

        <aside className="grid min-w-0 gap-5 lg:sticky lg:top-20 lg:h-fit">
          <div className="card p-5">
            <h2 className="text-lg font-semibold">The split</h2>
            <div className="mt-4">
              <CostSummary quote={booking.quote} kitchenName={kitchen.name} compact />
            </div>
          </div>

          {!cancelled ? (
            <div className="card p-5">
              <h2 className="text-lg font-semibold">Change or cancel</h2>
              <p className="mt-1 text-sm text-charcoal-700">
                Both are simulated. Cancelling releases the slot back into the demo inventory.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-ghost btn-sm" onClick={() => setRescheduling((v) => !v)}>
                  Reschedule
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    dispatch({ type: 'cancel-booking', id: booking.id });
                    setAnnounce('Booking cancelled and the slot released.');
                  }}
                >
                  Cancel booking
                </button>
              </div>

              {rescheduling ? (
                <div className="mt-4 border-t border-cream-200 pt-4">
                  {alternatives.length === 0 ? (
                    <p className="text-sm text-charcoal-700">
                      No other compatible slot is open in the demo data for this campus.
                    </p>
                  ) : (
                    <ul className="grid gap-2">
                      {alternatives.map(({ kitchen: k, slot: s, result }) => (
                        <li key={s.id}>
                          <button
                            type="button"
                            className={`w-full rounded-xl border p-3 text-left text-sm transition-colors ${
                              pendingSlot?.slotId === s.id
                                ? 'border-charcoal bg-charcoal text-cream'
                                : 'border-cream-200 bg-white hover:border-charcoal/35'
                            }`}
                            onClick={() => setPendingSlot({ kitchenId: k.id, slotId: s.id })}
                          >
                            <span className="block font-semibold">{k.name}</span>
                            <span className="num block text-xs opacity-75">
                              {formatSlotRange(
                                slotStartMs(matchContext.baseDayMs, s.dayOffset, s.startMin),
                                s.durationMin,
                                matchContext.baseDayMs,
                              )}{' '}
                              · {formatINR(s.pricePaise)} · needs {formatDuration(result.requiredMinutes)}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {pending ? (
                    <div className="mt-4 rounded-xl bg-saffron-50 p-3 text-sm">
                      <p className="font-semibold text-saffron-700">Review the difference before confirming</p>
                      <ul className="num mt-2 grid gap-1 text-charcoal-700">
                        {pending.kitchen.id !== kitchen.id ? (
                          <li>· Venue changes from {kitchen.name} to {pending.kitchen.name}.</li>
                        ) : (
                          <li>· Same venue, different slot.</li>
                        )}
                        <li>
                          · Kitchen price {formatINR(booking.quote.kitchenPaise)} →{' '}
                          {formatINR(pending.quote.kitchenPaise)}.
                        </li>
                        <li>
                          · Per head {formatINR(booking.quote.perPersonPaise)} →{' '}
                          {formatINR(pending.quote.perPersonPaise)}.
                        </li>
                        {pending.kitchen.nonVegAllowed !== kitchen.nonVegAllowed ? (
                          <li>
                            · {pending.kitchen.nonVegAllowed ? 'Non-veg is allowed here.' : 'This venue is vegetarian only — the menu has to change.'}
                          </li>
                        ) : null}
                      </ul>
                      <button
                        type="button"
                        className="btn-dark btn-sm mt-3"
                        onClick={() => {
                          dispatch({
                            type: 'reschedule',
                            id: booking.id,
                            kitchenId: pending.kitchen.id,
                            slotId: pending.slot.id,
                          });
                          setPendingSlot(null);
                          setRescheduling(false);
                          setAnnounce('Booking rescheduled. Availability and price were recalculated.');
                        }}
                      >
                        Confirm the change
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="card p-5">
              <Notice tone="info" title="Cancelled">
                Start a new plan whenever you like — the dish, group and budget are still in the planner.
              </Notice>
              <button type="button" className="btn-primary btn-sm mt-3 w-full" onClick={() => router.push('/planner')}>
                Back to the planner
              </button>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-charcoal-500">
            Plan in this booking: {recipe.name} · {booking.servings} servings ·{' '}
            {plan.recipeId !== booking.recipeId ? 'the planner has since moved to a different dish.' : 'matches the current planner state.'}
          </p>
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
