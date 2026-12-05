'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Blocks, CookingPot, KeyRound, Scale, ShoppingBasket, Store } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { Notice, Pill, SectionHeading } from '@/components/ui';
import { formatINR } from '@/lib/money';
import { HERO } from '@/lib/heroFacts';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** One reveal helper used by every static section on the page. */
function useReveal(scope: React.RefObject<HTMLElement | null>, selector = '.reveal') {
  const reduced = useReducedMotion();
  useGSAP(
    () => {
      if (reduced) {
        gsap.set(selector, { opacity: 1, y: 0 });
        return;
      }
      gsap.utils.toArray<HTMLElement>(selector).forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        );
      });
    },
    { scope: scope as React.RefObject<HTMLElement>, dependencies: [reduced] },
  );
}

const FRICTIONS = [
  {
    Icon: KeyRound,
    title: 'No kitchen you are allowed to use',
    body: 'Hostel rooms have a kettle and a warden who has opinions. PG kitchens are the landlord’s. Cooking for six is not a thing either space was built for.',
  },
  {
    Icon: Blocks,
    title: 'You cannot tell what the kitchen has',
    body: 'A venue listing says “kitchen available”. It does not say one burner, no cooker, and the slot ends at nine.',
  },
  {
    Icon: ShoppingBasket,
    title: 'Nobody knows how much to buy',
    body: 'Recipes are written for four. You are six. Rice is already in the room. Someone buys a kilo of onions nobody needed.',
  },
  {
    Icon: Scale,
    title: 'The money gets awkward',
    body: 'One person pays for the venue, another for groceries, a third forgets. Working out who owes what happens after the food is gone.',
  },
];

export function ProblemSection() {
  const scope = useRef<HTMLElement>(null);
  useReveal(scope);
  return (
    <section ref={scope} className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <SectionHeading
        kicker="The problem"
        title="Cooking together is easy. Finding somewhere to do it is not."
        lead="Four separate decisions stand between a group that wants to cook and a group that actually cooks. Each one is small. Together they are why everyone orders in instead."
      />

      <div className="reveal mt-8 rounded-2xl border-l-4 border-saffron bg-white/80 p-5 sm:p-6">
        <p className="label mb-2">An illustrative scenario, not a user quote</p>
        <p className="font-display text-xl leading-relaxed sm:text-2xl">
          Six people in a PG decide on Thursday that Saturday is chicken curry. By Friday night there is a group chat
          with forty messages, one kitchen that might be free, nobody sure what to buy, and a quiet suggestion that they
          just order something instead.
        </p>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {FRICTIONS.map(({ Icon, title, body }) => (
          <li key={title} className="reveal card p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-saffron-50 text-saffron-700">
              <Icon aria-hidden className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{body}</p>
          </li>
        ))}
      </ul>

      <div className="reveal mt-6">
        <Notice tone="warn" title="What is a hypothesis here">
          The frictions above are reasoned from how hostel and PG living works, not from completed fieldwork. No survey,
          interview, partner commitment or traction number exists behind this prototype. The Evaluator View lists exactly
          what would need to be validated on a real campus, and the research status is marked{' '}
          <strong>campus validation pending</strong> throughout.
        </Notice>
      </div>
    </section>
  );
}

const SOLUTION_STEPS = [
  {
    Icon: CookingPot,
    title: 'A real cooking plan, not a recipe link',
    body: 'Scaled quantities for your headcount, a timeline that knows how many burners you have, and the equipment the dish actually needs.',
  },
  {
    Icon: Store,
    title: 'Matched against venues that can take it',
    body: 'Burners, cooker, capacity, venue policy, slot length and cleanup time are all checked before a kitchen is offered as bookable.',
  },
  {
    Icon: ShoppingBasket,
    title: 'Groceries optional, always',
    body: 'Mark what is already in the room, split the rest between bring and buy. The group can carry everything in and still book the kitchen.',
  },
  {
    Icon: Scale,
    title: 'The split is part of the booking',
    body: 'Kitchen price, basket, disclosed fee and per-head share are one calculation. Change the group and every number moves together.',
  },
];

export function SolutionSection() {
  const scope = useRef<HTMLElement>(null);
  useReveal(scope);
  return (
    <section ref={scope} className="border-y border-cream-200 bg-white/50 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          kicker="The solution"
          title="Book the kitchen. Plan the meal. Split the cost."
          lead="Cookspace sits between the group chat and the stove. Two entry points, one planner: start from a dish and find a kitchen, or start from a kitchen and ask what you can cook there."
        />

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {SOLUTION_STEPS.map(({ Icon, title, body }) => (
            <article key={title} className="reveal card flex gap-4 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-charcoal text-cream">
                <Icon aria-hidden className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{body}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="reveal mt-6 flex flex-wrap items-center gap-3 rounded-2xl bg-cream-200/70 p-5">
          <Pill tone="dark">Find a kitchen near me</Pill>
          <p className="text-sm text-charcoal-700">
            The proposed in-app entry point. Everything after it is this prototype.
          </p>
          <Link href="/explore" className="btn-ghost btn-sm ml-auto">
            Open the explorer
            <ArrowRight aria-hidden className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function WhySwiggy() {
  const scope = useRef<HTMLElement>(null);
  useReveal(scope);
  return (
    <section ref={scope} id="why-swiggy" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <SectionHeading
        kicker="Why Swiggy, why a college partner"
        title="A grocery occasion that does not exist yet, and a booking Swiggy is already placed to run"
        lead="Group cooking is the student experience. Grocery checkout is one way Swiggy can participate in it — optional, never required."
      />

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <article className="reveal card p-5">
          <p className="label">Hypothesis</p>
          <h3 className="mt-1 text-lg font-semibold">An incremental Instamart basket</h3>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
            A planned group cook creates a specific, quantity-aware basket at a specific hour. The guided dinner&apos;s
            basket is {formatINR(HERO.groceryPaise)}, against an Instamart net average order value of ₹506 reported for
            Q2 FY27. Whether it is incremental, not a substitute for an order the group would have placed anyway, is the
            first thing a pilot has to measure.
          </p>
        </article>
        <article className="reveal card p-5">
          <p className="label">Hypothesis</p>
          <h3 className="mt-1 text-lg font-semibold">A booking Swiggy can fulfil</h3>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
            Slot inventory, payments, split-the-bill and a local supply team are already the shape of the business. A
            kitchen slot is closer to existing operations than it looks.
          </p>
        </article>
        <article className="reveal card p-5">
          <p className="label">Starting point</p>
          <h3 className="mt-1 text-lg font-semibold">One partner venue, one catchment</h3>
          <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
            One mess annexe that already sits idle between services, a handful of evening slots, one hostel cluster.
            Enough to find out whether students will pay a real price and whether the owner wants to keep going.
          </p>
        </article>
      </div>

      <div className="reveal mt-6">
        <Notice tone="info" title="Kept separate on purpose">
          Pilot economics in the Evaluator View are modelled assumptions with the arithmetic shown. They are not
          revenue, not a forecast, and not based on any agreement with any venue or with Swiggy.
        </Notice>
      </div>
    </section>
  );
}

export function FinalCta() {
  const router = useRouter();
  const { dispatch } = usePlan();
  const scope = useRef<HTMLElement>(null);
  useReveal(scope);

  return (
    <section ref={scope} className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <div className="reveal overflow-hidden rounded-3xl bg-charcoal p-8 text-cream sm:p-12">
        <div className="max-w-2xl">
          <p className="label mb-3 text-saffron">Your turn</p>
          <h2 className="text-3xl font-semibold leading-[1.1] sm:text-4xl">
            Open the guided scenario, or start a plan from nothing.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-cream/75">
            The guided run is prefilled — six people, chicken curry, ₹250 a head, the wrong kitchen selected on purpose.
            No typing needed, no key required, nothing to sign in to.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                dispatch({ type: 'load-scenario', scenarioId: 'hero' });
                router.push('/planner?scenario=hero');
              }}
            >
              Run the guided scenario
            </button>
            <button
              type="button"
              className="btn inline-flex border border-cream/25 bg-cream/5 text-cream hover:bg-cream/10"
              onClick={() => {
                dispatch({ type: 'start-blank' });
                router.push('/planner');
              }}
            >
              Plan my own meal
            </button>
            <Link href="/evaluator" className="btn inline-flex border border-cream/25 bg-transparent text-cream hover:bg-cream/10">
              Evaluator View
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
