'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CalendarClock, Check, ClipboardCopy, Flame, IndianRupee, ShieldCheck } from 'lucide-react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { SITE } from '@/lib/site';
import { KITCHENS } from '@/data/kitchens';
import {
  LPG,
  LPG_PER_KG,
  ONBOARDING,
  OWNER_CONTROLS,
  OWNER_PRESETS,
  OWNER_SHARE,
  SAMPLE_WEEK,
  ownerEarnings,
  type OwnerInputs,
} from '@/data/owners';

gsap.registerPlugin(useGSAP);

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function OwnersScreen() {
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.ow-in', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo('.ow-in', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <div ref={scope}>
      <section className="mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6 sm:pt-14">
        <p className="ow-in text-[15px] font-medium text-ink-muted">For mess, canteen and café owners</p>
        <h1 className="ow-in mt-3 max-w-4xl text-[3.2rem] leading-[0.9] sm:text-[5rem] lg:text-[5.8rem]">
          Your kitchen is empty between meals. Rent those hours out.
        </h1>
        <p className="ow-in mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">
          List the hours your kitchen isn&apos;t used. Student groups book and pay in advance, cook within your rules, and
          clean up inside the slot they booked.
        </p>
        <div className="ow-in mt-8 flex flex-wrap gap-3">
          <a href="#calculator" className="btn-primary">
            Work out your earnings
          </a>
          <a href="#interest" className="btn-ghost">
            Register interest
          </a>
        </div>
      </section>

      <Calculator />
      <DashboardPreview />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="max-w-2xl text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">What you decide</h2>
        <dl className="mt-10 grid gap-x-12 border-t border-wall-line sm:grid-cols-2">
          {OWNER_CONTROLS.map((c) => (
            <div key={c.title} className="grid gap-1 border-b border-wall-line py-5 sm:grid-cols-[150px_1fr] sm:gap-6">
              <dt className="text-[17px] font-semibold">{c.title}</dt>
              <dd className="text-[15px] leading-relaxed text-ink-soft">{c.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-y border-cream-200 bg-white/60 py-20 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">Getting listed takes one visit</h2>
            <ol className="mt-8 grid gap-5">
              {ONBOARDING.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="num grid h-10 w-10 shrink-0 place-items-center rounded-full bg-charcoal text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-charcoal-700">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="card self-start p-6">
            <p className="flex items-center gap-2 font-semibold">
              <ShieldCheck aria-hidden className="h-5 w-5 text-basil" /> What a pilot still has to prove
            </p>
            <ul className="mt-4 grid gap-3 text-sm leading-relaxed text-charcoal-700">
              <li>Whether owners will actually open their kitchens to outside groups at these rates.</li>
              <li>How damage and hygiene disputes get settled. The deposit and handover photo are only a proposal so far.</li>
              <li>Whether venue insurance covers student groups, or a separate cover is needed.</li>
              <li>How often students book once the novelty wears off.</li>
            </ul>
            <p className="mt-4 rounded-md bg-saffron-50 p-3 text-xs text-charcoal-700">
              Validation pending. No venue has signed up, and no figure on this page is a result.
            </p>
          </div>
        </div>
      </section>

      <InterestForm />
    </div>
  );
}

function Calculator() {
  const [preset, setPreset] = useState<string>(OWNER_PRESETS[0].id);
  const base = OWNER_PRESETS.find((p) => p.id === preset)!;
  const [inputs, setInputs] = useState<OwnerInputs>({ ...base });
  const e = useMemo(() => ownerEarnings(inputs), [inputs]);

  const set = (k: keyof OwnerInputs) => (ev: React.ChangeEvent<HTMLInputElement>) =>
    setInputs((s) => ({ ...s, [k]: Number(ev.target.value) }));

  return (
    <section id="calculator" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <h2 className="max-w-3xl text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">What could your kitchen earn?</h2>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="card p-6">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Kitchen type">
            {OWNER_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={preset === p.id}
                onClick={() => {
                  setPreset(p.id);
                  setInputs({ ...p });
                }}
                className={`rounded border px-3.5 py-2 text-sm font-medium transition-colors ${
                  preset === p.id ? 'border-charcoal bg-charcoal text-white' : 'border-charcoal/15 bg-white hover:border-charcoal/40'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-5">
            <Slider id="ow-slots" label="Idle slots you list each week" value={inputs.slotsPerWeek} min={1} max={14} step={1} onChange={set('slotsPerWeek')} display={`${inputs.slotsPerWeek}`} />
            <Slider id="ow-price" label="Price students pay per slot" value={inputs.slotPrice} min={250} max={1500} step={50} onChange={set('slotPrice')} display={inr(inputs.slotPrice)} />
            <Slider id="ow-booked" label="Share of listed slots that get booked" value={inputs.booked} min={10} max={100} step={5} onChange={set('booked')} display={`${inputs.booked}%`} />
            <Slider id="ow-gas" label="Gas a group uses per slot" value={inputs.gasKg} min={0.3} max={2.5} step={0.1} onChange={set('gasKg')} display={`${inputs.gasKg.toFixed(1)} kg`} />
          </div>
        </div>

        <div className="rounded-md bg-ink p-6 text-white sm:p-8">
          <div>
            <p className="text-[15px] text-white/70">You&apos;d keep about this much a month</p>
            <p className="num display mt-2 text-[4.5rem] leading-none text-white" aria-live="polite">
              {inr(e.netPerMonth)}
            </p>
            <p className="mt-1 text-sm text-white/65">after gas, from about {e.bookingsPerMonth.toFixed(1)} bookings</p>

            <dl className="num mt-8 grid gap-2 text-sm">
              <Line k={`Your share of each slot (${Math.round(OWNER_SHARE * 100)}%)`} v={inr(e.payoutPerSlot)} />
              <Line k={`Gas per slot at ₹${LPG_PER_KG.toFixed(0)}/kg`} v={`− ${inr(e.gasPerSlot)}`} />
              <Line k="Net per booked slot" v={inr(e.netPerSlot)} strong />
              <Line k="Payouts this month" v={inr(e.grossPerMonth)} />
              <Line k="Gas this month" v={`− ${inr(e.gasPerMonth)}`} />
            </dl>

            <div className="mt-6 grid gap-2 text-[11px] leading-relaxed text-white/55">
              <p className="flex gap-1.5">
                <Flame aria-hidden className="h-3.5 w-3.5 shrink-0" /> Gas: {LPG.source}, ₹{LPG.cylinderRupees.toLocaleString('en-IN')} for {LPG.cylinderKg} kg in {LPG.city}. Prices differ by city.
              </p>
              <p className="flex gap-1.5">
                <IndianRupee aria-hidden className="h-3.5 w-3.5 shrink-0" /> The {Math.round(OWNER_SHARE * 100)}% owner share matches the pilot model in the Evaluator View. It is an assumption, not an offer.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Slider(props: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={props.id} className="text-sm font-medium">
          {props.label}
        </label>
        <span className="num text-xl font-bold">{props.display}</span>
      </div>
      <input
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={props.onChange}
        className="mt-2 w-full accent-saffron"
      />
    </div>
  );
}

function Line({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${strong ? 'border-y border-white/15 py-2 font-semibold text-white' : 'text-white/75'}`}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function DashboardPreview() {
  const kitchen = KITCHENS.find((k) => k.id === 'chaithanya-mess-annexe')!;
  return (
    <section className="border-y border-cream-200 bg-white/60 py-20 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">What you&apos;d see each week</h2>
          </div>
          <span className="rounded bg-saffron-50 px-3 py-1 text-xs font-semibold text-saffron-700">Sample data</span>
        </div>

        <div className="mt-8 overflow-hidden rounded-md border border-cream-200 bg-cream shadow-plate">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-white px-5 py-4">
            <div>
              <p className="font-semibold">{kitchen.name}</p>
              <p className="text-xs text-charcoal-500">
                {kitchen.operator?.type}, free {kitchen.operator?.idleWindow.toLowerCase()}
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="rounded bg-basil-50 px-2.5 py-1 font-semibold text-basil">Listing live</span>
              <span className="rounded bg-cream-200 px-2.5 py-1 font-semibold">{kitchen.burners} burners, up to {kitchen.capacity} people</span>
            </div>
          </div>

          <div className="grid gap-0 lg:grid-cols-[1.4fr_1fr]">
            <div className="p-5">
              <p className="label mb-3 flex items-center gap-1.5">
                <CalendarClock aria-hidden className="h-3.5 w-3.5" /> This week
              </p>
              <ul className="grid gap-2">
                {SAMPLE_WEEK.map((b) => (
                  <li key={b.day + b.time} className="flex flex-wrap items-center gap-3 rounded-md bg-white px-4 py-3 text-sm">
                    <span className="num w-10 font-semibold">{b.day}</span>
                    <span className="num w-32 text-charcoal-700">{b.time}</span>
                    <span className="flex-1">
                      <span className="font-medium">{b.group}</span>
                      <span className="block text-xs text-charcoal-500">{b.dish}</span>
                    </span>
                    <span
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold ${
                        b.status === 'Paid' ? 'bg-basil-50 text-basil' : b.status === 'Held' ? 'bg-saffron-50 text-saffron-700' : 'bg-cream-200 text-charcoal-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-cream-200 p-5 lg:border-l lg:border-t-0">
              <p className="label mb-3">House rules on the listing</p>
              <ul className="grid gap-2 text-sm">
                {kitchen.rules.map((r) => (
                  <li key={r} className="flex gap-2">
                    <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-basil" /> {r}
                  </li>
                ))}
              </ul>
              <p className="label mb-2 mt-6">Why this owner rents</p>
              <p className="text-sm italic leading-relaxed text-charcoal-700">{kitchen.operator?.why}</p>
              <Link href={`/kitchen/${kitchen.id}`} className="btn-ghost btn-sm mt-5">
                See what students see
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function InterestForm() {
  const [form, setForm] = useState({ name: '', kitchen: '', city: '', hours: '' });
  const [copied, setCopied] = useState(false);
  const ready = form.name.trim() && form.kitchen.trim() && form.city.trim();
  const summary = `Cookspace kitchen interest\nName: ${form.name}\nKitchen: ${form.kitchen}\nCity / campus: ${form.city}\nIdle hours: ${form.hours || 'not given'}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    if (SITE.contactEmail) {
      window.location.href = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent('Cookspace — kitchen interest')}&body=${encodeURIComponent(summary)}`;
      return;
    }
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const field = (k: keyof typeof form, label: string, placeholder: string, required = true) => (
    <div>
      <label htmlFor={`if-${k}`} className="text-sm font-medium">
        {label}
        {required ? '' : ' (optional)'}
      </label>
      <input
        id={`if-${k}`}
        className="field mt-1.5"
        placeholder={placeholder}
        value={form[k]}
        required={required}
        onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
      />
    </div>
  );

  return (
    <section id="interest" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-20 sm:px-6">
      <div className="card p-6 sm:p-8">
        <h2 className="text-[2.2rem] leading-[0.98]">Run a kitchen near a campus?</h2>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
          Tell us when it sits empty. Nothing is stored on a server: {SITE.contactEmail ? 'this opens an email to the team.' : 'your details are copied so you can send them on.'}
        </p>
        <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
          {field('name', 'Your name', 'e.g. Ramesh K.')}
          {field('kitchen', 'Kitchen or mess name', 'e.g. Sri Sai Mess')}
          {field('city', 'City or campus', 'e.g. Manipal')}
          {field('hours', 'When it is idle', 'e.g. 3 – 6 pm weekdays', false)}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={!ready} className="btn-primary">
              {SITE.contactEmail ? 'Email the team' : (
                <>
                  <ClipboardCopy aria-hidden className="h-4 w-4" /> Copy my details
                </>
              )}
            </button>
            <p aria-live="polite" className="text-sm text-basil">
              {copied ? 'Copied. Paste it into an email or message to the Cookspace team.' : ''}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
