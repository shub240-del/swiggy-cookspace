'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CalendarCheck, ChefHat, ShoppingBasket, Utensils } from 'lucide-react';
import { basePlan } from '@/data/scenarios';
import { kitchensForCampus } from '@/data/kitchens';
import { recipeOrThrow } from '@/data/recipes';
import { computeQuote } from '@/lib/pricing/quote';
import { evaluateKitchen, defaultMatchContext } from '@/lib/matching/engine';
import { formatINR, rupees } from '@/lib/money';
import { formatDuration } from '@/lib/clock';
import { usePlan } from '@/lib/planner/store';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { SectionHeading, StateBadge, Stepper, Toggle } from '@/components/ui';
import type { IngredientChoice } from '@/lib/types';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  { id: 'describe', title: 'Describe the group meal', Icon: ChefHat },
  { id: 'match', title: 'Match a kitchen', Icon: Utensils },
  { id: 'ingredients', title: 'Choose ingredients', Icon: ShoppingBasket },
  { id: 'book', title: 'Book and cook', Icon: CalendarCheck },
];

export function HowItWorks() {
  const scope = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);

  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>('.how-step');
      rows.forEach((row, i) => {
        if (!reduced) {
          gsap.fromTo(
            row,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'power2.out',
              scrollTrigger: { trigger: row, start: 'top 85%', toggleActions: 'play none none reverse' },
            },
          );
        } else {
          gsap.set(row, { opacity: 1, y: 0 });
        }
        ScrollTrigger.create({
          trigger: row,
          start: 'top 60%',
          end: 'bottom 40%',
          onToggle: (self) => {
            if (self.isActive) setActiveStep(i);
          },
        });
      });

      if (!reduced) {
        gsap.to('.how-progress-fill', {
          height: '100%',
          ease: 'none',
          scrollTrigger: { trigger: '.how-rows', start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
        });
      }
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <section id="how" ref={scope} className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeading
        kicker="How it works"
        title="Four steps, and every one of them is live on this page"
        lead="Each preview runs the same planner, matcher and pricing code the full flow uses. Change something and the numbers move."
      />

      <div className="mt-12 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <ol className="hidden lg:block" aria-label="Steps">
          <div className="relative pl-6">
            <span className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-[2px] rounded bg-cream-200" aria-hidden />
            <span
              className="how-progress-fill absolute left-[7px] top-2 w-[2px] rounded bg-saffron"
              style={{ height: reduced ? '100%' : '0%' }}
              aria-hidden
            />
            {STEPS.map((s, i) => (
              <li key={s.id} className="relative mb-7">
                <span
                  className={`absolute -left-6 top-1.5 h-3.5 w-3.5 rounded-full border-2 transition-colors ${
                    i <= activeStep ? 'border-saffron bg-saffron' : 'border-cream-200 bg-white'
                  }`}
                  aria-hidden
                />
                <p className={`text-sm font-semibold ${i === activeStep ? 'text-charcoal' : 'text-charcoal-500'}`}>
                  {i + 1}. {s.title}
                </p>
              </li>
            ))}
          </div>
        </ol>

        <div className="how-rows grid min-w-0 gap-5">
          <StepCard index={0} {...STEPS[0]}>
            <DescribePreview />
          </StepCard>
          <StepCard index={1} {...STEPS[1]}>
            <MatchPreview />
          </StepCard>
          <StepCard index={2} {...STEPS[2]}>
            <IngredientsPreview />
          </StepCard>
          <StepCard index={3} {...STEPS[3]}>
            <BookPreview />
          </StepCard>
        </div>
      </div>
    </section>
  );
}

function StepCard({
  index,
  title,
  Icon,
  children,
}: {
  index: number;
  title: string;
  Icon: typeof ChefHat;
  children: React.ReactNode;
}) {
  return (
    <article className="how-step card p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-charcoal text-cream">
          <Icon aria-hidden className="h-5 w-5" />
        </span>
        <div>
          <p className="label">Step {index + 1}</p>
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </article>
  );
}

/* ----------------------------------------------------------------- previews */

function DescribePreview() {
  const [servings, setServings] = useState(6);
  const [budget, setBudget] = useState(250);

  const { quote, minutes } = useMemo(() => {
    const plan = basePlan('chicken-curry-rice', { servings, perPersonBudgetPaise: rupees(budget) });
    const recipe = recipeOrThrow('chicken-curry-rice');
    const q = computeQuote(plan, {});
    const scale = 1 + 0.05 * (servings - recipe.servingsBase);
    return { quote: q, minutes: Math.round(64 * Math.min(1.6, Math.max(0.75, scale))) };
  }, [servings, budget]);

  const perHead = Math.round(quote.groceryPaise / Math.max(1, servings));

  return (
    <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-charcoal-700">Chicken curry and rice for</span>
          <Stepper value={servings} onChange={setServings} min={2} max={12} label="people" />
          <span className="text-sm text-charcoal-700">people</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-charcoal-700">Budget per head</span>
          <Toggle
            name="Budget per head"
            size="sm"
            value={String(budget)}
            onChange={(v) => setBudget(Number(v))}
            options={[
              { value: '150', label: '₹150' },
              { value: '250', label: '₹250' },
              { value: '400', label: '₹400' },
            ]}
          />
        </div>
      </div>
      <div className="rounded-xl bg-cream-200/60 p-4 text-right">
        <p className="label">Ingredients</p>
        <p className="num text-2xl font-semibold">{formatINR(quote.groceryPaise)}</p>
        <p className="num mt-1 text-xs text-charcoal-700">
          {formatINR(perHead)}/head · about {formatDuration(minutes)}
        </p>
      </div>
    </div>
  );
}

function MatchPreview() {
  const [servings, setServings] = useState(6);
  const ctx = useMemo(() => defaultMatchContext(), []);
  const rows = useMemo(() => {
    const plan = basePlan('chicken-curry-rice', { servings });
    return kitchensForCampus('nandipur').map((k) => {
      const { best, bestSlot } = evaluateKitchen(plan, k, ctx);
      const q = computeQuote(plan, { kitchen: k, slot: bestSlot });
      return { kitchen: k, result: best, perPerson: q.perPersonPaise };
    });
  }, [servings, ctx]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="text-sm text-charcoal-700">Group size</span>
        <Stepper value={servings} onChange={setServings} min={2} max={12} label="group size" />
        <span className="text-xs text-charcoal-500">Watch the states change as the group grows.</span>
      </div>
      <ul className="grid gap-2">
        {rows.map(({ kitchen, result, perPerson }) => (
          <li key={kitchen.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-cream-200 bg-white p-3">
            <div className="w-full sm:min-w-0 sm:flex-1">
              <p className="truncate text-sm font-semibold">{kitchen.name}</p>
              <p className="num text-xs text-charcoal-500">
                {kitchen.distanceKm} km · {kitchen.burners} burner{kitchen.burners > 1 ? 's' : ''} · fits{' '}
                {kitchen.capacity}
              </p>
            </div>
            <span className="num text-sm font-semibold">{formatINR(perPerson)}/head</span>
            {result ? <StateBadge state={result.state} /> : null}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-charcoal-500">
        Reasons are specific on the real explorer — burners, slot length, venue policy or budget, never one vague
        “incompatible”.
      </p>
    </div>
  );
}

const PREVIEW_IDS = ['chicken', 'rice', 'onion', 'garam-masala'] as const;

function IngredientsPreview() {
  const recipe = recipeOrThrow('chicken-curry-rice');
  const [choices, setChoices] = useState<Record<string, IngredientChoice>>({
    chicken: 'buy',
    rice: 'have',
    onion: 'buy',
    'garam-masala': 'have',
  });

  const quote = useMemo(() => {
    const plan = basePlan('chicken-curry-rice', { servings: 6 });
    return computeQuote({ ...plan, choices: { ...plan.choices, ...choices } }, {});
  }, [choices]);

  const lines = quote.basket.filter((l) => (PREVIEW_IDS as readonly string[]).includes(l.ingredientId));

  return (
    <div>
      <ul className="grid gap-2">
        {lines.map((line) => (
          <li key={line.ingredientId} className="flex flex-wrap items-center gap-3 rounded-xl border border-cream-200 bg-white p-3">
            <div className="w-full sm:min-w-0 sm:flex-1">
              <p className="text-sm font-semibold">{line.label}</p>
              <p className="num text-xs text-charcoal-500">
                Need {line.needQty} {line.unit}
                {line.packs > 0 ? ` · buy ${line.packs} × ${line.packSize} ${line.unit}` : ''}
              </p>
            </div>
            <Toggle
              name={`${line.label} source`}
              size="sm"
              value={line.choice}
              onChange={(v) => setChoices((c) => ({ ...c, [line.ingredientId]: v as IngredientChoice }))}
              options={[
                { value: 'buy', label: 'Buy' },
                { value: 'bring', label: 'Bring' },
                { value: 'have', label: 'Have' },
              ]}
            />
            <span className="num w-16 text-right text-sm font-semibold">
              {line.choice === 'buy' ? formatINR(line.linePaise) : '—'}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-charcoal-700">
        Rice sorted? Mark it as yours. Basket for all fourteen items:{' '}
        <strong className="num">{formatINR(quote.groceryPaise)}</strong>
      </p>
    </div>
  );
}

function BookPreview() {
  const { dispatch } = usePlan();
  const stages = ['Slot held', 'Plan locked', 'Demo UPI', 'Check-in code'];
  const [stage, setStage] = useState(0);
  return (
    <div>
      <ol className="flex flex-wrap items-center gap-2">
        {stages.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStage(i)}
              aria-current={i === stage}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                i <= stage ? 'bg-basil text-white' : 'bg-cream-200 text-charcoal-700'
              }`}
            >
              {s}
            </button>
            {i < stages.length - 1 ? <span aria-hidden className="h-[2px] w-5 rounded bg-cream-200" /> : null}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-charcoal-700">
        Payment is a clearly labelled simulation. The booking funnel still carries the full lifecycle — hold, confirm,
        fail, retry, cancel and reschedule — because that is where a real one breaks.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/planner?scenario=hero"
          onClick={() => dispatch({ type: 'load-scenario', scenarioId: 'hero' })}
          className="btn-primary btn-sm"
        >
          Run the guided scenario
        </Link>
        <Link href="/evaluator#walkthrough" className="btn-ghost btn-sm">
          Walkthrough script
        </Link>
      </div>
    </div>
  );
}
