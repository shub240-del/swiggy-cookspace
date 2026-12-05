'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { usePlan } from '@/lib/planner/store';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { formatINR } from '@/lib/money';
import { HERO } from '@/lib/heroFacts';
import { PRICE_AS_OF } from '@/data/catalogue';
import { BOARD, BOARD_DAYS, BOARD_HOURS, type BoardCell } from '@/data/messBoard';

gsap.registerPlugin(useGSAP);

export function MessBoardHero() {
  const router = useRouter();
  const { dispatch } = usePlan();
  const reduced = useReducedMotion();
  const scope = useRef<HTMLElement>(null);

  // The page's one orchestrated moment: the week is written up, then the
  // groups' booking slips are stuck onto the empty rows.
  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.mb-meal, .mb-slip, .mb-free', { opacity: 1, y: 0, rotate: (_i, el) => Number(el.dataset.tilt ?? 0) });
        return;
      }
      const tl = gsap.timeline({ delay: 0.15 });
      tl.fromTo('.mb-meal', { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: { each: 0.018, grid: 'auto', from: 'start' } })
        .fromTo('.mb-free', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.03 }, '-=0.2')
        .fromTo(
          '.mb-slip',
          { opacity: 0, y: -14, rotate: 0, scale: 1.08 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotate: (_i, el) => Number((el as HTMLElement).dataset.tilt ?? 0),
            duration: 0.45,
            stagger: 0.16,
            ease: 'back.out(2.2)',
          },
          '+=0.1',
        );
    },
    { scope, dependencies: [reduced] },
  );

  function startHero() {
    dispatch({ type: 'load-scenario', scenarioId: 'hero' });
    router.push('/planner?scenario=hero');
  }

  return (
    <section ref={scope} className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
        <h1 className="text-[3.4rem] leading-[0.9] text-ink sm:text-[5.2rem] lg:text-[6.4rem]">
          Cook in the mess kitchen after it closes.
        </h1>
        <div className="lg:pb-3">
          <p className="text-[17px] leading-relaxed text-ink-soft">
            Book the hours a mess, canteen or café kitchen sits empty. Cookspace works out what your group needs to buy
            and splits the bill before you go.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={startHero} className="btn-primary">
              Plan a dinner for six
            </button>
            <Link href="/owners" className="btn-ghost">
              List your kitchen
            </Link>
          </div>
        </div>
      </div>

      <figure className="mt-12">
        <div className="rounded-[10px] bg-gradient-to-b from-steel-light via-steel to-steel-light p-[9px] shadow-[0_18px_40px_-24px_rgba(18,58,44,0.6)]">
          <div className="rail overflow-x-auto rounded-[4px] bg-tile">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <caption className="hand px-5 pb-1 pt-4 text-left text-[26px] font-bold text-chilli">
                Chaithanya Mess, menu for this week
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-[132px] px-4 py-2" />
                  {BOARD_DAYS.map((d) => (
                    <th key={d} scope="col" className="hand px-2 py-2 text-[20px] font-bold text-marker">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {BOARD.map((row) => (
                  <tr key={row.time} className={row.idle ? 'bg-saffron-50/60' : ''}>
                    <th scope="row" className="border-t border-wall-line px-4 py-3 align-top">
                      <span className="num block text-[15px] font-semibold text-ink">{row.time}</span>
                      <span className={`block text-[13px] ${row.idle ? 'font-semibold text-saffron-700' : 'text-ink-muted'}`}>
                        {row.label}
                      </span>
                    </th>
                    {row.cells.map((c, i) => (
                      <td key={i} className="h-[76px] border-l border-t border-wall-line px-2 py-2 align-top">
                        <Cell cell={c} index={i} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <figcaption className="mt-4 grid gap-2 text-[15px] leading-relaxed text-ink-soft lg:grid-cols-2 lg:gap-10">
          <p>
            A mess cooks for about {BOARD_HOURS.service} hours a day. The highlighted rows are the{' '}
            {BOARD_HOURS.idle} hours its gas, burners and vessels sit unused. Those are what groups book.
          </p>
          <p>
            Shreya&apos;s group of six, cooking chicken curry on Wednesday afternoon, pays{' '}
            <strong className="num font-semibold text-ink">{formatINR(HERO.perPersonPaise)} each</strong>:{' '}
            {formatINR(HERO.groceryPaise)} of groceries at government average prices ({PRICE_AS_OF}),{' '}
            {formatINR(HERO.kitchenPaise)} for the kitchen and a {formatINR(HERO.feesPaise)} fee.
          </p>
        </figcaption>
        <p className="mt-3 text-[13px] text-ink-muted">Sample week at a fictional mess. No venue has signed up yet.</p>
      </figure>
    </section>
  );
}

const TILTS = [-2.5, 1.5, -1, 2, -1.8, 1.2, -2];

function Cell({ cell, index }: { cell: BoardCell; index: number }) {
  if (cell.kind === 'meal') return <span className="mb-meal hand block text-[17px] leading-snug text-ink">{cell.text}</span>;
  if (cell.kind === 'closed') return <span className="mb-meal hand block text-[17px] text-ink-muted line-through">closed</span>;
  if (cell.kind === 'free')
    return (
      <span className="mb-free flex h-full min-h-[56px] items-center justify-center rounded border border-dashed border-saffron/50 text-[13px] text-saffron-700">
        free
      </span>
    );
  return (
    <span
      data-tilt={TILTS[index % TILTS.length]}
      className="mb-slip block rounded-[3px] bg-saffron px-2 py-1.5 text-white shadow-[0_3px_0_rgba(180,86,10,0.6)]"
    >
      <span className="block text-[13px] font-semibold leading-tight">{cell.who}</span>
      <span className="block text-[12px] leading-tight text-white/85">{cell.dish}</span>
    </span>
  );
}
