'use client';

import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Check, MessageCircle, Scale, ShoppingBasket, Sparkles, X } from 'lucide-react';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { formatINR, splitEvenly } from '@/lib/money';
import { formatQty } from '@/lib/planner/quantities';
import { HERO } from '@/lib/heroFacts';
import { PRICE_AS_OF } from '@/data/catalogue';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  {
    title: 'The group chat decides',
    body: 'Dish, headcount and a per-head budget. Start from a recipe, or from a kitchen and ask what it can cook.',
  },
  {
    title: 'The matcher checks every kitchen',
    body: 'Burners, slot length, veg-only rules, distance and money — each venue gets a plain yes, a yes-with-a-change, or a no with the reason.',
  },
  {
    title: 'The basket is counted to the pack',
    body: `Recipe quantities become real packs. What you already have comes off. Staples are priced from government averages (${PRICE_AS_OF}).`,
  },
  {
    title: 'The slot is held and the bill split',
    body: 'One prepaid booking covers the kitchen and groceries. Every share is worked out in paise and adds back to the total exactly.',
  },
  {
    title: 'Cook, then hand back a clean counter',
    body: 'Cleanup time sits inside the slot, the owner’s checklist comes with the booking, and the kitchen is ready for tomorrow’s breakfast.',
  },
];

export function ScrollStory() {
  const scope = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      if (reduced) return;
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        const steps = gsap.utils.toArray<HTMLElement>('.story-step');
        steps.forEach((el, i) => {
          ScrollTrigger.create({
            trigger: el,
            start: 'top 55%',
            end: 'bottom 55%',
            onToggle: (self) => self.isActive && setActive(i),
          });
        });
        gsap.to('.story-progress', {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.story-steps', start: 'top 55%', end: 'bottom 55%', scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <section ref={scope} id="story" className="border-y border-cream-200 bg-white/60 py-20 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="label">How a booking happens</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-semibold leading-[1.1] sm:text-4xl">
          From group chat to <span className="accent text-saffron">clean counter</span>
        </h2>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <ol className="story-steps relative grid gap-6 lg:gap-[28vh] lg:py-[10vh]">
            <div aria-hidden className="absolute bottom-0 left-[19px] top-0 hidden w-px bg-charcoal/10 lg:block">
              <div className="story-progress h-full w-full origin-top scale-y-0 bg-saffron" />
            </div>
            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className={`story-step relative flex gap-5 transition-opacity duration-500 ${
                  reduced || active === i ? 'lg:opacity-100' : 'lg:opacity-35'
                }`}
              >
                <span
                  className={`num relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border text-sm font-semibold transition-colors ${
                    active >= i ? 'border-saffron bg-saffron text-white' : 'border-charcoal/15 bg-white'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-xl font-semibold sm:text-2xl">{s.title}</h3>
                  <p className="mt-2 max-w-md text-[15px] leading-relaxed text-charcoal-700">{s.body}</p>
                  <div className="mt-5 lg:hidden">
                    <StoryVisual index={i} />
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className="relative h-[420px]">
                {STEPS.map((s, i) => (
                  <div
                    key={s.title}
                    aria-hidden={active !== i}
                    className={`absolute inset-0 transition-all duration-500 ${
                      active === i ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
                    }`}
                  >
                    <StoryVisual index={i} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="h-full rounded-3xl border border-cream-200 bg-cream p-5 shadow-card">
      <p className="label mb-3">{label}</p>
      {children}
    </div>
  );
}

function StoryVisual({ index }: { index: number }) {
  if (index === 0)
    return (
      <Frame label="Group chat · 6 members">
        <div className="grid gap-2 text-sm">
          {[
            ['Shreya', 'Saturday dinner? Chicken curry?'],
            ['Imran', 'In. ₹250 max though'],
            ['Divya', 'I have rice and masala in my room'],
            ['Rohit', 'Where do we even cook for six 😅'],
          ].map(([who, msg], i) => (
            <div key={i} className={`max-w-[80%] rounded-2xl px-3.5 py-2 ${i % 2 ? 'ml-auto bg-saffron text-white' : 'bg-white'}`}>
              <p className="text-[11px] font-semibold opacity-70">{who}</p>
              {msg}
            </div>
          ))}
          <p className="mt-1 flex items-center gap-1.5 text-xs text-charcoal-500">
            <MessageCircle aria-hidden className="h-3.5 w-3.5" /> Illustrative conversation
          </p>
        </div>
      </Frame>
    );
  if (index === 1)
    return (
      <Frame label="Matcher · chicken curry for 6">
        <ul className="grid gap-2 text-sm">
          <Verdict ok={false} name="Hostel Lane pantry" why="One burner where the curry needs two, and a one-hour slot that is too short." />
          <Verdict ok name="Chaithanya Mess Annexe" why="3 burners, 150-minute slot, non-veg allowed." />
          <Verdict ok={false} name="Greenleaf Café" why="Vegetarian only — café policy." />
          <Verdict ok={null} name="Saffron Culinary Lab" why="Fits the cooking, not the ₹250 budget." />
        </ul>
      </Frame>
    );
  if (index === 2)
    return (
      <Frame label={`Basket · priced ${PRICE_AS_OF}`}>
        <ul className="num grid gap-1.5 text-sm">
          {HERO.basket.slice(0, 5).map((l) => (
            <li key={l.label} className="flex justify-between gap-3 rounded-xl bg-white px-3 py-2">
              <span className="font-medium">{l.label}</span>
              <span className="text-right text-xs text-charcoal-500">
                {l.choice === 'buy'
                  ? `${formatQty(l.needQty, l.unit)} → ${l.packs} × ${formatQty(l.packSize, l.unit)}${l.gov ? ' · Govt avg' : ''}`
                  : 'already in the room'}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold">
          <ShoppingBasket aria-hidden className="h-4 w-4 text-saffron" /> Groceries {formatINR(HERO.groceryPaise)}
        </p>
      </Frame>
    );
  if (index === 3) {
    const shares = splitEvenly(HERO.totalPaise, HERO.heads);
    return (
      <Frame label="Split · computed in paise">
        <ul className="num grid grid-cols-2 gap-2 text-sm">
          {['Shreya', 'Imran', 'Nikhil', 'Divya', 'Rohit', 'Tara'].map((n, i) => (
            <li key={n} className="flex justify-between rounded-xl bg-white px-3 py-2">
              {n} <span className="font-semibold">{formatINR(shares[i], { decimals: true })}</span>
            </li>
          ))}
        </ul>
        <p className="num mt-3 flex items-center gap-1.5 text-sm text-charcoal-700">
          <Scale aria-hidden className="h-4 w-4 text-basil" />
          Adds back to {formatINR(HERO.totalPaise, { decimals: true })} exactly
        </p>
      </Frame>
    );
  }
  return (
    <Frame label="Handover checklist">
      <ul className="grid gap-2 text-sm">
        {['Burners off, gas key returned', 'Vessels washed and racked', 'Counter wiped, floor swept', 'Waste in the marked bins', 'Photo of the counter sent to the owner'].map((t) => (
          <li key={t} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2">
            <Check aria-hidden className="h-4 w-4 text-basil" /> {t}
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-charcoal-500">
        <Sparkles aria-hidden className="h-3.5 w-3.5" /> 25 minutes of cleanup are inside the booked slot
      </p>
    </Frame>
  );
}

function Verdict({ ok, name, why }: { ok: boolean | null; name: string; why: string }) {
  const tone = ok === true ? 'border-basil/30 bg-basil-50' : ok === false ? 'border-chilli/25 bg-chilli-50' : 'border-saffron/30 bg-saffron-50';
  return (
    <li className={`flex gap-2.5 rounded-xl border px-3 py-2 ${tone}`}>
      {ok === true ? (
        <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-basil" />
      ) : ok === false ? (
        <X aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-chilli" />
      ) : (
        <Scale aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-saffron-700" />
      )}
      <span>
        <span className="font-semibold">{name}</span>
        <span className="block text-xs text-charcoal-700">{why}</span>
      </span>
    </li>
  );
}
