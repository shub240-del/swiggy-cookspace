'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Clock3, Flame, ShoppingBasket, Users } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { formatINR } from '@/lib/money';
import { formatDuration } from '@/lib/clock';
import { HERO, COUNTS } from '@/lib/heroFacts';
import { PRICE_AS_OF } from '@/data/catalogue';
import { SITE } from '@/lib/site';

gsap.registerPlugin(useGSAP);

export function CinematicHero() {
  const router = useRouter();
  const { dispatch } = usePlan();
  const reduced = useReducedMotion();
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.ch-in', { opacity: 1, y: 0, scale: 1 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('.ch-word', { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.08 })
        .fromTo('.ch-in', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, '-=0.55')
        .fromTo(
          '.ch-card',
          { opacity: 0, y: 30, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.12, ease: 'back.out(1.3)' },
          '-=0.5',
        );

      // Gentle float on the floating cards.
      gsap.utils.toArray<HTMLElement>('.ch-float').forEach((el, i) => {
        gsap.to(el, { y: i % 2 ? 8 : -8, duration: 3 + i, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1 });
      });

      // Pointer parallax on the scene.
      const root = scope.current;
      if (!root) return;
      const layers = gsap.utils.toArray<HTMLElement>('[data-depth]');
      const onMove = (e: PointerEvent) => {
        const r = root.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - 0.5;
        const dy = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach((l) => {
          const d = Number(l.dataset.depth);
          gsap.to(l, { x: dx * d, y: dy * d, duration: 0.8, ease: 'power2.out', overwrite: 'auto' });
        });
      };
      root.addEventListener('pointermove', onMove);
      return () => root.removeEventListener('pointermove', onMove);
    },
    { scope, dependencies: [reduced] },
  );

  function startHero() {
    dispatch({ type: 'load-scenario', scenarioId: 'hero' });
    router.push('/planner?scenario=hero');
  }

  return (
    <section ref={scope} className="grain relative overflow-hidden bg-charcoal text-cream">
      {SITE.heroVideo ? (
        <video
          data-ambient
          className="absolute inset-0 h-full w-full object-cover opacity-40"
          autoPlay
          muted
          loop
          playsInline
          poster="/media/hero.jpg"
          aria-hidden
        >
          <source src="/media/hero.mp4" type="video/mp4" />
        </video>
      ) : null}
      {/* warm light pooling from the stove */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-saffron/25 blur-[120px]" />
        <div className="absolute bottom-[-200px] right-[-100px] h-[560px] w-[560px] rounded-full bg-chilli/20 blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_60%,rgba(28,26,23,0.9))]" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-24">
        <div>
          <p className="ch-in inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream/80">
            <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
            Swiggy Food for Thought 2.0 · Design preview
          </p>
          <h1 className="mt-6 text-[2.7rem] font-semibold leading-[0.98] sm:text-6xl lg:text-[4.4rem]">
            <span className="block overflow-hidden pb-1">
              <span className="ch-word inline-block">The mess kitchen</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="ch-word inline-block">
                goes <span className="accent text-saffron">quiet</span> after
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="ch-word inline-block">dinner. Cook there.</span>
            </span>
          </h1>
          <p className="ch-in mt-6 max-w-xl text-[17px] leading-relaxed text-cream/75">
            Cookspace rents the idle hours of hostel messes, canteens and café kitchens to student groups. The menu is
            planned, the groceries are counted to the pack, and the bill is split before anyone lights a burner.
          </p>

          <div className="ch-in mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={startHero} className="btn-primary">
              Try a dinner for six
              <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
            <Link
              href="/owners"
              className="btn border border-cream/20 bg-cream/5 text-cream hover:border-cream/40 hover:bg-cream/10"
            >
              I run a kitchen
            </Link>
          </div>

          <dl className="ch-in mt-10 grid max-w-lg grid-cols-3 gap-5 border-t border-cream/10 pt-6">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.12em] text-cream/50">Dinner for six</dt>
              <dd className="num mt-1 font-display text-3xl">{formatINR(HERO.perPersonPaise)}</dd>
              <dd className="text-[11px] text-cream/50">a head, all in</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.12em] text-cream/50">Groceries</dt>
              <dd className="num mt-1 font-display text-3xl">{formatINR(HERO.groceryPaise)}</dd>
              <dd className="text-[11px] text-cream/50">govt prices, {PRICE_AS_OF}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.12em] text-cream/50">Kitchens</dt>
              <dd className="num mt-1 font-display text-3xl">{COUNTS.kitchens}</dd>
              <dd className="text-[11px] text-cream/50">demo venues, 2 campuses</dd>
            </div>
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[520px]">
          <div data-depth="10" className="ch-card">
            <KitchenScene />
          </div>

          <div
            data-depth="26"
            className="ch-card ch-float absolute -left-3 top-6 w-[220px] rounded-2xl border border-cream/10 bg-cream/95 p-4 text-charcoal shadow-plate sm:-left-10"
          >
            <p className="label !text-saffron-700">Slot held</p>
            <p className="mt-1 font-display text-lg font-semibold leading-tight">{HERO.kitchenName}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-charcoal-700">
              <Clock3 aria-hidden className="h-3.5 w-3.5" /> {formatDuration(HERO.slotMinutes)} · 3 burners
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-charcoal-700">
              <Users aria-hidden className="h-3.5 w-3.5" /> {HERO.heads} people · split evenly
            </p>
          </div>

          <div
            data-depth="34"
            className="ch-card ch-float absolute -right-2 bottom-10 w-[230px] rounded-2xl border border-cream/10 bg-charcoal/90 p-4 text-cream shadow-plate backdrop-blur sm:-right-8"
          >
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream/60">
              <ShoppingBasket aria-hidden className="h-3.5 w-3.5" /> Basket · {HERO.basketLines} items
            </p>
            <dl className="num mt-3 grid gap-1 text-sm">
              <Row k="Groceries" v={formatINR(HERO.groceryPaise)} />
              <Row k="Kitchen" v={formatINR(HERO.kitchenPaise)} />
              <Row k="Booking fee" v={formatINR(HERO.feesPaise)} />
            </dl>
            <div className="mt-2 flex items-baseline justify-between border-t border-cream/15 pt-2">
              <span className="text-xs text-cream/60">Each pays</span>
              <span className="num font-display text-2xl text-saffron">{formatINR(HERO.perPersonPaise)}</span>
            </div>
          </div>
        </div>
      </div>

      <p className="relative z-10 mx-auto max-w-6xl px-4 pb-6 text-[11px] text-cream/40 sm:px-6">
        Figures come from the app&apos;s own pricing engine for the guided scenario. Venues are fictional; staple prices
        are government all-India averages. No agreement exists with any venue or with Swiggy.
      </p>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-cream/60">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

/** An original, animated illustration of a mess kitchen after service. */
function KitchenScene() {
  return (
    <svg viewBox="0 0 520 460" className="h-auto w-full" role="img" aria-label="Illustration of a mess kitchen after service, with three burners lit and a pot steaming">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2622" />
          <stop offset="1" stopColor="#1f1c19" />
        </linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d8a86" />
          <stop offset="0.5" stopColor="#d9d6d1" />
          <stop offset="1" stopColor="#7b7874" />
        </linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FC8019" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FC8019" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="0.45" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#FC8019" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="520" height="460" rx="28" fill="url(#wall)" />
      {/* tiles */}
      <g opacity="0.12" stroke="#FFF8F0">
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 60 + 20} y1="20" x2={i * 60 + 20} y2="270" />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <line key={`h${i}`} x1="20" y1={i * 60 + 30} x2="500" y2={i * 60 + 30} />
        ))}
      </g>

      {/* wall clock: idle window */}
      <g transform="translate(410 82)">
        <circle r="44" fill="#FFF8F0" />
        <path d="M0 0 L0 -44 A44 44 0 0 1 38 22 Z" fill="#FC8019" opacity="0.28" />
        <circle r="44" fill="none" stroke="#3B3630" strokeWidth="4" />
        <line x1="0" y1="0" x2="0" y2="-28" stroke="#1C1A17" strokeWidth="4" strokeLinecap="round" />
        <line x1="0" y1="0" x2="22" y2="8" stroke="#1C1A17" strokeWidth="3" strokeLinecap="round" />
        <circle r="4" fill="#C8371F" />
        <text y="64" textAnchor="middle" fontSize="12" fill="#FFF8F0" opacity="0.7" fontFamily="sans-serif">
          idle hours
        </text>
      </g>

      {/* hanging ladles */}
      <g stroke="url(#steel)" strokeWidth="4" strokeLinecap="round">
        <line x1="70" y1="50" x2="230" y2="50" />
        <line x1="100" y1="50" x2="100" y2="130" />
        <line x1="140" y1="50" x2="140" y2="118" />
        <line x1="180" y1="50" x2="180" y2="136" />
      </g>
      <circle cx="100" cy="140" r="12" fill="url(#steel)" />
      <rect x="130" y="118" width="20" height="26" rx="4" fill="url(#steel)" />
      <circle cx="180" cy="146" r="10" fill="url(#steel)" />

      {/* stove glow */}
      <ellipse cx="260" cy="300" rx="230" ry="90" fill="url(#glow)" />

      {/* counter */}
      <rect x="20" y="290" width="480" height="24" rx="6" fill="#6B625A" />
      <rect x="20" y="314" width="480" height="126" rx="0" fill="#2f2b27" />
      <rect x="20" y="314" width="480" height="126" fill="#000" opacity="0.15" />

      {/* burners + flames */}
      {[200, 350, 455].map((x, i) => (
        <g key={x} transform={`translate(${x} 288)`}>
          <ellipse rx="34" ry="7" fill="#1C1A17" />
          {[-16, -6, 4, 14].map((dx, j) => (
            <path
              key={dx}
              className="flame"
              d={`M${dx} 0 q4 -14 0 -${18 + ((i + j) % 3) * 4} q-4 10 0 ${18 + ((i + j) % 3) * 4}`}
              fill="url(#flame)"
              style={{ animationDelay: `${(i * 4 + j) * 0.13}s` }}
            />
          ))}
        </g>
      ))}

      {/* steam from the big pot */}
      <g fill="#FFF8F0">
        {[0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            className="steam"
            cx={170 + i * 18}
            cy="200"
            r="14"
            opacity="0"
            style={{ animationDelay: `${i * 1.1}s`, ['--steam-x' as string]: `${(i % 2 ? 1 : -1) * 14}px` }}
          />
        ))}
      </g>

      {/* big pot */}
      <g>
        <rect x="140" y="210" width="120" height="70" rx="10" fill="url(#steel)" />
        <rect x="130" y="204" width="140" height="12" rx="6" fill="#bdb9b3" />
        <rect x="116" y="222" width="18" height="8" rx="4" fill="#6B625A" />
        <rect x="266" y="222" width="18" height="8" rx="4" fill="#6B625A" />
      </g>

      {/* kadai */}
      <g>
        <path d="M300 250 Q350 292 400 250 Z" fill="#3B3630" />
        <path d="M296 248 H404" stroke="#6B625A" strokeWidth="6" strokeLinecap="round" />
        <circle cx="330" cy="246" r="7" fill="#C8371F" />
        <circle cx="350" cy="244" r="6" fill="#1E7F5C" />
        <circle cx="370" cy="247" r="6" fill="#F6C478" />
      </g>

      {/* knobs */}
      {[120, 170, 220, 300, 350, 400].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="360" r="12" fill="#1C1A17" stroke="#6B625A" strokeWidth="3" />
          <line x1={x} y1="360" x2={x + (i < 3 ? 6 : 0)} y2={352} stroke="#FC8019" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}

      <g transform="translate(40 396)">
        <Flame x="0" y="0" width="18" height="18" color="#FC8019" />
        <text x="26" y="14" fontSize="13" fill="#FFF8F0" opacity="0.75" fontFamily="sans-serif">
          Main kitchen closed · annexe open
        </text>
      </g>
    </svg>
  );
}
