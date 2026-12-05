'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, ChefHat, GraduationCap, ShoppingBasket } from 'lucide-react';
import { useReducedMotion } from '@/lib/useReducedMotion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const KITCHEN_TYPES = [
  'Hostel mess, 3 – 6 pm',
  'Canteen after close',
  'Café between shifts',
  'Teaching kitchen, evenings',
  'Mess annexe, weeknights',
  'Function hall kitchen, afternoons',
];

const ROLES = [
  {
    Icon: GraduationCap,
    who: 'Students',
    title: 'A real kitchen for the night',
    body: 'Pick a dish, see which nearby kitchen can actually cook it, get the exact basket and split the bill before you go.',
    href: '/explore',
    cta: 'Find a kitchen',
  },
  {
    Icon: ChefHat,
    who: 'Kitchen owners',
    title: 'Paid for hours that earn nothing',
    body: 'List the window your kitchen sits idle. Groups book it, prepaid, with your house rules and cleanup time built in.',
    href: '/owners',
    cta: 'See the owner view',
  },
  {
    Icon: ShoppingBasket,
    who: 'Swiggy Instamart',
    title: 'A planned basket at a known hour',
    body: 'Every booking comes with a quantity-checked grocery list, timed to land before the slot starts.',
    href: '/#why-swiggy',
    cta: 'Why Swiggy',
  },
];

export function RolesStrip() {
  const scope = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.role-card', { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        '.role-card',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: scope.current, start: 'top 80%', once: true },
        },
      );
    },
    { scope, dependencies: [reduced] },
  );

  return (
    <section ref={scope} aria-labelledby="roles-title" className="relative">
      <div className="overflow-hidden border-y border-charcoal/10 bg-saffron py-3 text-white">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-display text-lg italic">
          {[...KITCHEN_TYPES, ...KITCHEN_TYPES].map((t, i) => (
            <span key={i} className="flex items-center gap-10" aria-hidden={i >= KITCHEN_TYPES.length}>
              {t}
              <span className="text-white/60">✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="label">One booking, three sides</p>
        <h2 id="roles-title" className="mt-2 max-w-2xl text-3xl font-semibold leading-[1.1] sm:text-4xl">
          Students get a kitchen. Owners earn from <span className="accent text-saffron">idle</span> hours. Instamart gets
          the basket.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {ROLES.map(({ Icon, who, title, body, href, cta }) => (
            <article
              key={who}
              className="role-card group card relative flex flex-col overflow-hidden p-6 transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-saffron/10 transition-transform duration-500 group-hover:scale-150" />
              <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-charcoal text-cream">
                <Icon aria-hidden className="h-5 w-5" />
              </span>
              <p className="label relative mt-5">{who}</p>
              <h3 className="relative mt-1 text-xl font-semibold">{title}</h3>
              <p className="relative mt-2 flex-1 text-sm leading-relaxed text-charcoal-700">{body}</p>
              <Link href={href} className="relative mt-5 inline-flex items-center gap-1 text-sm font-semibold text-saffron-700">
                {cta}
                <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
