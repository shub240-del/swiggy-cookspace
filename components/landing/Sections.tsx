'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePlan } from '@/lib/planner/store';
import { formatINR } from '@/lib/money';
import { HERO } from '@/lib/heroFacts';
import { getKitchen } from '@/data/kitchens';
import { OWNER_PRESETS, ownerEarnings } from '@/data/owners';

const MESS = OWNER_PRESETS[0];
const messEarnings = ownerEarnings(MESS);
const annexe = getKitchen('chaithanya-mess-annexe')!;

/** The supply side, in the owner's own terms. */
export function OwnersTeaser() {
  return (
    <section className="border-y border-wall-line bg-tile">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <h2 className="text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">Run a mess? Your kitchen can earn between meals.</h2>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink-soft">
            The gas connection, burners and big vessels are paid for whether anyone cooks or not. List the hours your
            kitchen is empty, set your rules and cleanup time, and groups book them in advance.
          </p>
          <Link href="/owners" className="btn-dark mt-7">
            Work out what you could earn
          </Link>
        </div>

        <blockquote className="self-end border-l-4 border-saffron pl-5">
          <p className="hand text-[24px] leading-snug text-ink">&ldquo;{annexe.operator?.why}&rdquo;</p>
          <footer className="mt-3 text-[14px] text-ink-muted">
            {annexe.name}, a fictional {annexe.operator?.type.toLowerCase()}. At {MESS.slotsPerWeek} slots a week, half
            of them booked, that is about{' '}
            <strong className="num font-semibold text-ink">
              ₹{Math.round(messEarnings.netPerMonth).toLocaleString('en-IN')} a month
            </strong>{' '}
            after gas.
          </footer>
        </blockquote>
      </div>
    </section>
  );
}

/** Why this belongs inside Swiggy, stated once, as prose. */
export function ForSwiggy() {
  return (
    <section id="why-swiggy" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <h2 className="text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">Why it belongs in the Swiggy app</h2>
        <div className="grid gap-5 text-[16px] leading-relaxed text-ink-soft">
          <p>
            Every booking comes with a grocery list that has already been worked out: exact packs, for a known number of
            people, needed by a known time. The guided dinner&apos;s basket is {formatINR(HERO.groceryPaise)}. Instamart
            reported a net average order value of ₹506 in Q2 FY27, so this is a full-size basket, not a top-up.
          </p>
          <p>
            Slots, prepayment, splitting a bill and a local team that signs up partners are things Swiggy already does
            for restaurants. A kitchen slot is a smaller step from that than it looks.
          </p>
          <p>
            What nobody knows yet is whether these baskets are new orders or ones the group would have placed anyway.
            That is the first thing a pilot at one mess should measure.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  const router = useRouter();
  const { dispatch } = usePlan();
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-8 px-4 py-16 sm:px-6">
        <div>
          <h2 className="text-[2.4rem] leading-[0.98] sm:text-[3.4rem]">Try the dinner for six.</h2>
          <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/75">
            It starts with the wrong kitchen picked on purpose, so you can see the matcher catch it. No sign-in, nothing
            to type.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              dispatch({ type: 'load-scenario', scenarioId: 'hero' });
              router.push('/planner?scenario=hero');
            }}
          >
            Plan a dinner for six
          </button>
          <button
            type="button"
            className="btn border border-white/30 text-white hover:bg-white/10"
            onClick={() => {
              dispatch({ type: 'start-blank' });
              router.push('/planner');
            }}
          >
            Start from scratch
          </button>
        </div>
      </div>
    </section>
  );
}
