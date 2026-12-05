'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, CalendarClock, Check, ClipboardCopy, Flame, IndianRupee, ShieldCheck } from 'lucide-react';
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

gsap.registerPlugin(ScrollTrigger, useGSAP);

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function OwnersScreen() {
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.ow-in, .ow-reveal', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo('.ow-in', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
      gsap.utils.toArray<HTMLElement>('.ow-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } },
        );
      });
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <div ref={scope}>
      <section className="grain relative overflow-hidden bg-charcoal text-cream">
        <div aria-hidden className="absolute -right-32 -top-20 h-[460px] w-[460px] rounded-full bg-saffron/25 blur-[120px]" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 lg:pt-24">
          <p className="ow-in inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream/80">
            <span className="h-1.5 w-1.5 rounded-full bg-saffron" /> For mess, canteen and café owners · Design preview
          </p>
          <h1 className="ow-in mt-6 max-w-3xl text-[2.6rem] font-semibold leading-[1] sm:text-6xl">
            Your kitchen is idle after service. Let it <span className="accent text-saffron">pay for its own gas</span>.
          </h1>
          <p className="ow-in mt-6 max-w-xl text-[17px] leading-relaxed text-cream/75">
            List the hours your kitchen sits empty. Student groups book them prepaid, cook within your rules, and hand
            the counter back clean — with cleanup time built into every slot.
          </p>
          <div className="ow-in mt-8 flex flex-wrap gap-3">
            <a href="#calculator" className="btn-primary">
              Work out your earnings <ArrowRight aria-hidden className="h-4 w-4" />
            </a>
            <a href="#interest" className="btn border border-cream/20 bg-cream/5 text-cream hover:bg-cream/10">
              Register interest
            </a>
          </div>
        </div>
      </section>

      <Calculator />
      <DashboardPreview />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="label">You stay in charge</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-semibold leading-[1.1] sm:text-4xl">
          Six things only the <span className="accent text-saffron">owner</span> decides
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {OWNER_CONTROLS.map((c, i) => (
            <article key={c.title} className="ow-reveal card p-5">
              <p className="num font-display text-3xl text-saffron">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-lg font-semibold">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{c.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-cream-200 bg-white/60 py-20 backdrop-blur-sm">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="label">Getting listed</p>
            <h2 className="mt-2 text-3xl font-semibold leading-[1.1] sm:text-4xl">Four steps, one visit</h2>
            <ol className="mt-8 grid gap-5">
              {ONBOARDING.map((s, i) => (
                <li key={s.title} className="ow-reveal flex gap-4">
                  <span className="num grid h-10 w-10 shrink-0 place-items-center rounded-full bg-charcoal text-sm font-semibold text-cream">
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
          <div className="ow-reveal card self-start p-6">
            <p className="flex items-center gap-2 font-semibold">
              <ShieldCheck aria-hidden className="h-5 w-5 text-basil" /> What a pilot still has to prove
            </p>
            <ul className="mt-4 grid gap-3 text-sm leading-relaxed text-charcoal-700">
              <li>Whether owners will actually open their kitchens to outside groups at these rates.</li>
              <li>How damage and hygiene disputes are settled — the deposit and handover photo are a proposal.</li>
              <li>Whether venue insurance covers student groups, or a separate cover is needed.</li>
              <li>How often students book once the novelty wears off.</li>
            </ul>
            <p className="mt-4 rounded-xl bg-saffron-50 p-3 text-xs text-charcoal-700">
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
      <p className="label">Earnings calculator</p>
      <h2 className="mt-2 max-w-3xl text-3xl font-semibold leading-[1.1] sm:text-4xl">
        What a few <span className="accent text-saffron">idle hours</span> a week could bring in
      </h2>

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
                className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                  preset === p.id ? 'border-charcoal bg-charcoal text-cream' : 'border-charcoal/15 bg-white hover:border-charcoal/40'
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

        <div className="grain relative overflow-hidden rounded-3xl bg-charcoal p-6 text-cream sm:p-8">
          <div className="relative z-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream/60">Estimated to you, per month</p>
            <p className="num mt-2 font-display text-6xl text-saffron" aria-live="polite">
              {inr(e.netPerMonth)}
            </p>
            <p className="mt-1 text-sm text-cream/60">after gas, from about {e.bookingsPerMonth.toFixed(1)} bookings</p>

            <dl className="num mt-8 grid gap-2 text-sm">
              <Line k={`Your share of each slot (${Math.round(OWNER_SHARE * 100)}%)`} v={inr(e.payoutPerSlot)} />
              <Line k={`Gas per slot at ₹${LPG_PER_KG.toFixed(0)}/kg`} v={`− ${inr(e.gasPerSlot)}`} />
              <Line k="Net per booked slot" v={inr(e.netPerSlot)} strong />
              <Line k="Payouts this month" v={inr(e.grossPerMonth)} />
              <Line k="Gas this month" v={`− ${inr(e.gasPerMonth)}`} />
            </dl>

            <div className="mt-6 grid gap-2 text-[11px] leading-relaxed text-cream/45">
              <p className="flex gap-1.5">
                <Flame aria-hidden className="h-3.5 w-3.5 shrink-0" /> Gas: {LPG.source} — ₹{LPG.cylinderRupees.toLocaleString('en-IN')} for {LPG.cylinderKg} kg in {LPG.city}. Prices differ by city.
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
        <span className="num font-display text-xl">{props.display}</span>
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
    <div className={`flex justify-between gap-4 ${strong ? 'border-y border-cream/15 py-2 font-semibold text-cream' : 'text-cream/75'}`}>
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
            <p className="label">The owner&apos;s view</p>
            <h2 className="mt-2 text-3xl font-semibold leading-[1.1] sm:text-4xl">Every booking, before it happens</h2>
          </div>
          <span className="rounded-full bg-saffron-50 px-3 py-1 text-xs font-semibold text-saffron-700">Preview · sample data</span>
        </div>

        <div className="ow-reveal mt-8 overflow-hidden rounded-3xl border border-cream-200 bg-cream shadow-plate">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 bg-white px-5 py-4">
            <div>
              <p className="font-semibold">{kitchen.name}</p>
              <p className="text-xs text-charcoal-500">
                {kitchen.operator?.type} · idle window: {kitchen.operator?.idleWindow.toLowerCase()}
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="rounded-full bg-basil-50 px-2.5 py-1 font-semibold text-basil">Listing live</span>
              <span className="rounded-full bg-cream-200 px-2.5 py-1 font-semibold">{kitchen.burners} burners · up to {kitchen.capacity}</span>
            </div>
          </div>

          <div className="grid gap-0 lg:grid-cols-[1.4fr_1fr]">
            <div className="p-5">
              <p className="label mb-3 flex items-center gap-1.5">
                <CalendarClock aria-hidden className="h-3.5 w-3.5" /> This week
              </p>
              <ul className="grid gap-2">
                {SAMPLE_WEEK.map((b) => (
                  <li key={b.day + b.time} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm">
                    <span className="num w-10 font-semibold">{b.day}</span>
                    <span className="num w-32 text-charcoal-700">{b.time}</span>
                    <span className="flex-1">
                      <span className="font-medium">{b.group}</span>
                      <span className="block text-xs text-charcoal-500">{b.dish}</span>
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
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
                See what students see <ArrowRight aria-hidden className="h-3.5 w-3.5" />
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
        <p className="label">Register interest</p>
        <h2 className="mt-2 text-3xl font-semibold leading-[1.1]">Run a kitchen near a campus?</h2>
        <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
          Tell us when it sits idle. Nothing is stored on a server — {SITE.contactEmail ? 'this opens an email to the team.' : 'this prototype copies your details so you can send them on.'}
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
