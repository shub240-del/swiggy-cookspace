'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { useReducedMotion } from '@/lib/useReducedMotion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A typical mess day (illustrative): hours are [start, end) in 24h time. */
export const MESS_DAY = {
  service: [
    { from: 6, to: 10, label: 'Breakfast' },
    { from: 11, to: 15, label: 'Lunch' },
    { from: 18, to: 22, label: 'Dinner' },
  ],
  rentable: [
    { from: 15, to: 18, label: 'Afternoon window' },
    { from: 22, to: 23.5, label: 'Late window' },
  ],
};

const R = 120;
const C = 2 * Math.PI * R;

function arc(from: number, to: number) {
  const len = ((to - from) / 24) * C;
  const offset = -((from / 24) * C);
  return { strokeDasharray: `${len} ${C}`, strokeDashoffset: offset };
}

export function IdleHours() {
  const scope = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const serviceHours = MESS_DAY.service.reduce((a, s) => a + s.to - s.from, 0);
  const rentHours = MESS_DAY.rentable.reduce((a, s) => a + s.to - s.from, 0);

  useGSAP(
    () => {
      if (reduced) return;
      gsap.from('.ih-arc', {
        strokeDasharray: `0 ${C}`,
        duration: 1.2,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: { trigger: scope.current, start: 'top 75%', once: true },
      });
      gsap.from('.ih-hand', {
        rotate: -360,
        transformOrigin: '150px 150px',
        duration: 1.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: scope.current, start: 'top 75%', once: true },
      });
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <section ref={scope} className="grain relative overflow-hidden bg-charcoal py-20 text-cream">
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div className="mx-auto w-full max-w-[340px]">
          <svg viewBox="0 0 300 300" className="w-full -rotate-90" role="img" aria-label={`A 24-hour clock: about ${serviceHours} hours of meal service and ${rentHours} rentable idle hours in a typical mess day`}>
            <circle cx="150" cy="150" r={R} fill="none" stroke="rgba(255,248,240,0.08)" strokeWidth="28" />
            {MESS_DAY.service.map((s) => (
              <circle key={s.label} className="ih-arc" cx="150" cy="150" r={R} fill="none" stroke="rgba(255,248,240,0.35)" strokeWidth="28" style={arc(s.from, s.to)} />
            ))}
            {MESS_DAY.rentable.map((s) => (
              <circle key={s.label} className="ih-arc" cx="150" cy="150" r={R} fill="none" stroke="#FC8019" strokeWidth="28" style={arc(s.from, s.to)} />
            ))}
            <line className="ih-hand" x1="150" y1="150" x2={150 + 92 * Math.cos((16.5 / 24) * 2 * Math.PI)} y2={150 + 92 * Math.sin((16.5 / 24) * 2 * Math.PI)} stroke="#FFF8F0" strokeWidth="4" strokeLinecap="round" />
            <circle cx="150" cy="150" r="6" fill="#FFF8F0" />
          </svg>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-cream/70">
            <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cream/40" /> Own meal service</li>
            <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-saffron" /> Rentable idle window</li>
            <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cream/10" /> Closed</li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-saffron">Where the kitchens come from</p>
          <h2 className="mt-2 text-3xl font-semibold leading-[1.1] sm:text-4xl">
            A mess kitchen cooks for about {serviceHours} hours a day. The rest of the time it&apos;s <span className="accent text-saffron">already paid for</span> and idle.
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-cream/70">
            Gas line, burners, bulk vessels, a food licence and a caretaker — all of it already exists near every hostel
            cluster. Cookspace doesn&apos;t need new kitchens built. It needs the ones that go quiet between services to
            say yes for a few hours a week.
          </p>
          <dl className="mt-8 grid max-w-md grid-cols-2 gap-6">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.12em] text-cream/50">Rentable window</dt>
              <dd className="num mt-1 font-display text-4xl">{rentHours} hrs</dd>
              <dd className="text-xs text-cream/50">a day in this example</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.12em] text-cream/50">New equipment needed</dt>
              <dd className="num mt-1 font-display text-4xl">None</dd>
              <dd className="text-xs text-cream/50">the kitchen is already licensed</dd>
            </div>
          </dl>
          <Link href="/owners" className="btn-primary mt-8">
            Work out what your kitchen could earn
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
          <p className="mt-4 text-[11px] text-cream/40">Illustrative mess timetable. Real hours vary by venue and are confirmed during onboarding.</p>
        </div>
      </div>
    </section>
  );
}
