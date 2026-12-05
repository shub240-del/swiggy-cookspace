'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Check, Play, RefreshCw } from 'lucide-react';
import { SCENARIOS } from '@/data/scenarios';
import { usePlan } from '@/lib/planner/store';
import { formatINR } from '@/lib/money';
import type { IntegrationStatus } from '@/lib/integrations/instamart';
import { LiveRegion, Notice, Pill, SectionHeading, Stat } from '@/components/ui';
import {
  BUSINESS_MODEL,
  CASE_SECTIONS,
  METRICS,
  PILOT_DEPENDENCIES,
  RESEARCH_CHECKLIST,
  RESEARCH_PROMPTS,
  WALKTHROUGH,
} from './content';

interface Integration {
  geminiConfigured: boolean;
  geminiModel: string | null;
  geminiTimeoutMs: number;
  instamart: IntegrationStatus;
}

export function EvaluatorScreen({ integration }: { integration: Integration }) {
  const router = useRouter();
  const { dispatch, bookings, plan } = usePlan();
  const [confirmReset, setConfirmReset] = useState(false);
  const [announce, setAnnounce] = useState('');

  function run(scenarioId: string) {
    dispatch({ type: 'load-scenario', scenarioId });
    router.push(`/planner?scenario=${scenarioId}`);
  }

  const bookingCount = Object.keys(bookings).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone="dark">Competition prototype</Pill>
        <Pill>No login · no key required</Pill>
        <Pill>All venues, prices and bookings are demo data</Pill>
      </div>

      <div className="mt-5">
        <SectionHeading
          kicker="Evaluator View"
          title="Everything you need in one click, and an honest account of what is simulated"
          lead="Pick a scenario below and the prototype opens prefilled. Nothing requires typing, an account, or an API key."
        />
      </div>

      {/* ---------------------------------------------------- scenarios */}
      <section id="scenarios" className="mt-8 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Guided scenarios</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {SCENARIOS.map((s) => (
            <li key={s.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="label">{s.kicker}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold leading-tight">{s.title}</h3>
                </div>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{s.summary}</p>
              <p className="mt-2 rounded-xl bg-cream-200/60 p-3 text-xs leading-relaxed text-charcoal-700">
                <strong>What you should see:</strong> {s.expect}
              </p>
              <button type="button" onClick={() => run(s.id)} className="btn-primary btn-sm mt-4 self-start">
                <Play aria-hidden className="h-3.5 w-3.5" />
                Run this scenario
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------- case sections */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold">The case</h2>
        <p className="mt-1 text-sm text-charcoal-700">
          The competition&apos;s five headings, kept in order. The landing page is the friendly version; this is the
          dense one.
        </p>
        <div className="mt-5 grid gap-4">
          {CASE_SECTIONS.map((s) => (
            <article key={s.id} id={s.id} className="card scroll-mt-24 p-5">
              <p className="label">{s.heading}</p>
              <h3 className="mt-1 font-display text-xl font-semibold">{s.title}</h3>
              {s.body.map((p, i) => (
                <p key={i} className="mt-3 text-[15px] leading-relaxed text-charcoal-700">
                  {p}
                </p>
              ))}
              {s.pending.length > 0 ? (
                <div className="mt-4 rounded-xl border border-saffron/30 bg-saffron-50 p-4">
                  <p className="label mb-2 text-saffron-700">Still to be validated</p>
                  <ul className="grid gap-1 text-sm text-charcoal-700">
                    {s.pending.map((p) => (
                      <li key={p} className="flex gap-2">
                        <AlertTriangle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------- pilot */}
      <section className="mt-12 grid gap-4 lg:grid-cols-2">
        <article className="card p-5">
          <h2 className="font-display text-xl font-semibold">Pilot design</h2>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
            One college catchment, one partner venue, a few evening slots a week, and outreach through hostel groups.
            Manual operations on purpose — the point of a pilot is to find out what breaks.
          </p>
          <p className="label mt-4 mb-2">Dependencies, not assumptions</p>
          <ul className="grid gap-1.5 text-sm text-charcoal-700">
            {PILOT_DEPENDENCIES.map((d) => (
              <li key={d} className="flex gap-2">
                <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron" />
                {d}
              </li>
            ))}
          </ul>
        </article>

        <article className="card p-5">
          <h2 className="font-display text-xl font-semibold">What to measure</h2>
          <ul className="mt-3 grid gap-2">
            {METRICS.map((m) => (
              <li key={m.label} className="rounded-xl border border-cream-200 bg-white p-3">
                <p className="text-sm font-semibold">{m.label}</p>
                <p className="text-xs text-charcoal-500">{m.why}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-charcoal-500">
            These are planned metrics. No observed values exist — nothing in this prototype has been run with real
            students.
          </p>
        </article>
      </section>

      {/* --------------------------------------------------- research */}
      <section id="research" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Research status</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <p className="label mb-3">Validation checklist</p>
            <ul className="grid gap-2">
              {RESEARCH_CHECKLIST.map((r) => (
                <li key={r.item} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream-200/50 p-3">
                  <span className="min-w-0 flex-1 text-sm">{r.item}</span>
                  <Pill tone="saffron">{r.status}</Pill>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-relaxed text-charcoal-500">
              Every line is pending. There are no survey results, user quotes, partner commitments or traction numbers
              anywhere in this prototype, and none have been invented to fill the gap.
            </p>
          </div>
          <div className="card p-5">
            <p className="label mb-3">Example research prompts</p>
            <ul className="grid gap-2 text-sm text-charcoal-700">
              {RESEARCH_PROMPTS.map((p) => (
                <li key={p} className="rounded-xl border border-cream-200 bg-white p-3">
                  &ldquo;{p}&rdquo;
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ integrations */}
      <section id="integrations" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Integration status</h2>
        <p className="mt-1 text-sm text-charcoal-700">Read from the server environment at request time.</p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <IntegrationCard
            title="Gemini — meal interpretation"
            state={integration.geminiConfigured ? 'live' : 'fallback'}
            label={integration.geminiConfigured ? `Gemini connected (${integration.geminiModel})` : 'Demo planner'}
            detail={
              integration.geminiConfigured
                ? `A key and model are configured. Requests go through the server route /api/assistant with a ${Math.round(
                    integration.geminiTimeoutMs / 1000,
                  )}s timeout, output is validated against a Zod schema, and any failure falls back to the deterministic planner with the plan preserved.`
                : 'No GEMINI_API_KEY or GEMINI_MODEL in the environment, so the assistant runs a deterministic planner. The whole flow works this way — that is the mode this prototype is meant to be evaluated in.'
            }
            working={[
              'Server-only key handling (never in the bundle, logs or client)',
              'Zod-validated structured plan output',
              'Short timeout, input limits, retry, plan preserved on failure',
              'AI ingredient names mapped to catalogue items; unmatched ones listed for manual selection',
            ]}
            simulated={['Nothing about prices, stock, venue availability or slots ever comes from the model']}
          />

          <IntegrationCard
            title="Instamart MCP — product discovery"
            state={integration.instamart.configured ? 'partial' : 'fallback'}
            label={integration.instamart.label}
            detail={integration.instamart.detail}
            working={[
              'A narrow adapter interface (search / resolve) in lib/integrations/instamart.ts',
              'Fixture-backed catalogue with real retail pack sizes and prices',
              'Honest source-mode label on every total ("Demo catalogue")',
              'Unpriced items are shown as unpriced rather than given a guessed price',
            ]}
            simulated={[
              'No live MCP call is made. The catalogue is local fixture data',
              'No SKU IDs, stock levels or live prices are invented anywhere',
            ]}
          />

          <IntegrationCard
            title="Booking and payment"
            state="fallback"
            label="Fully simulated"
            detail="Slot inventory, holds, bookings, receipts, check-in codes and payment are all local to this browser. The lifecycle is real — available, held, confirmed, cancelled, expired — but nothing leaves the device and no payment details are ever requested."
            working={[
              'Slot lifecycle with expiry and pre-booked slots',
              'Idempotent holds — reloads and double clicks reuse the same hold',
              'Payment failure, retry without duplication, cancel, reschedule',
              'Deterministic rounding so every share sums to the total',
            ]}
            simulated={['Demo UPI', 'Booking IDs, receipts and check-in codes', 'Venue availability']}
          />

          <IntegrationCard
            title="Group, maps and persistence"
            state="fallback"
            label="Local only"
            detail="RSVPs, ingredient claims and the invite link all operate on this browser's local storage. There is no server-side group state, so nothing is delivered to anyone and no message is ever sent. Locations are schematic diagrams, not map data."
            working={['Invite link restores the plan state', 'Reversible claims', 'Drop-out resolution prompt']}
            simulated={['Cross-device sync', 'Notifications to attendees', 'Any map or routing provider']}
          />
        </div>
      </section>

      {/* ------------------------------------------------ business model */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold">Business model — illustrative</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="card p-5">
            <p className="label mb-3">Assumptions</p>
            <ul className="grid gap-1.5 text-sm text-charcoal-700">
              {BUSINESS_MODEL.assumptions.map((a) => (
                <li key={a} className="flex gap-2">
                  <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-charcoal/40" />
                  {a}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-charcoal-700">{BUSINESS_MODEL.note}</p>
            <p className="mt-3 text-[11px] text-charcoal-500">
              These are hypotheses with the arithmetic shown. They are not revenue, not a forecast, and not based on any
              agreement with any venue or with Swiggy.
            </p>
          </div>
          <div className="card p-5">
            <p className="label mb-3">Per-slot contribution</p>
            <dl className="num grid gap-1.5 text-sm">
              {BUSINESS_MODEL.rows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-3">
                  <dt className="text-charcoal-700">{r.label}</dt>
                  <dd className={r.value < 0 ? 'font-medium text-chilli' : 'font-medium'}>
                    {r.value < 0 ? '−' : ''}
                    {formatINR(Math.abs(r.value) * 100)}
                  </dd>
                </div>
              ))}
              <div className="hairline my-1" />
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-semibold">Contribution per slot</dt>
                <dd className="text-lg font-semibold text-basil">
                  {formatINR(BUSINESS_MODEL.rows.reduce((a, r) => a + r.value, 0) * 100)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- walkthrough */}
      <section id="walkthrough" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-2xl font-semibold">Walkthrough script — about two minutes</h2>
        <p className="mt-1 text-sm text-charcoal-700">What to say, and the exact button to press while recording.</p>
        <ol className="mt-4 grid gap-2">
          {WALKTHROUGH.map((w) => (
            <li key={w.t} className="card flex flex-wrap gap-4 p-4">
              <span className="num w-12 shrink-0 text-sm font-semibold text-saffron-700">{w.t}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm">{w.say}</p>
                <p className="mt-1 text-xs font-medium text-charcoal-500">Click: {w.click}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* -------------------------------------------------- demo state */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold">Demo state</h2>
        <div className="card mt-4 p-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Bookings in this browser" value={bookingCount} />
            <Stat label="Current dish" value={plan.recipeId} />
            <Stat label="Per-head budget" value={formatINR(plan.perPersonBudgetPaise)} />
          </div>
          <div className="mt-5 border-t border-cream-200 pt-4">
            {confirmReset ? (
              <Notice tone="warn" title="Reset this local demo session?">
                <p>
                  This clears the plan, group, holds and bookings stored in this browser. Nothing else is affected — the
                  seeded fixtures are untouched.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn-dark btn-sm"
                    onClick={() => {
                      dispatch({ type: 'reset' });
                      setConfirmReset(false);
                      setAnnounce('Demo session reset.');
                    }}
                  >
                    <Check aria-hidden className="h-3.5 w-3.5" />
                    Yes, reset
                  </button>
                  <button type="button" className="btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>
                    Keep it
                  </button>
                </div>
              </Notice>
            ) : (
              <button type="button" className="btn-ghost btn-sm" onClick={() => setConfirmReset(true)}>
                <RefreshCw aria-hidden className="h-3.5 w-3.5" />
                Reset demo
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-2">
        <Link href="/planner?scenario=hero" className="btn-primary">
          Start the main scenario
        </Link>
        <Link href="/explore" className="btn-ghost">
          Explore kitchens
        </Link>
        <Link href="/cook-lab" className="btn-ghost">
          Cook Lab
        </Link>
      </div>

      <LiveRegion message={announce} />
    </div>
  );
}

function IntegrationCard({
  title,
  state,
  label,
  detail,
  working,
  simulated,
}: {
  title: string;
  state: 'live' | 'partial' | 'fallback';
  label: string;
  detail: string;
  working: string[];
  simulated: string[];
}) {
  const tone = state === 'live' ? 'basil' : state === 'partial' ? 'saffron' : 'neutral';
  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <Pill tone={tone}>{label}</Pill>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{detail}</p>
      <p className="label mt-4 mb-1.5">Working in the prototype</p>
      <ul className="grid gap-1 text-xs text-charcoal-700">
        {working.map((w) => (
          <li key={w} className="flex gap-1.5">
            <Check aria-hidden className="mt-0.5 h-3 w-3 shrink-0 text-basil" />
            {w}
          </li>
        ))}
      </ul>
      <p className="label mt-3 mb-1.5">Clearly simulated</p>
      <ul className="grid gap-1 text-xs text-charcoal-700">
        {simulated.map((s) => (
          <li key={s} className="flex gap-1.5">
            <AlertTriangle aria-hidden className="mt-0.5 h-3 w-3 shrink-0 text-saffron" />
            {s}
          </li>
        ))}
      </ul>
    </article>
  );
}
