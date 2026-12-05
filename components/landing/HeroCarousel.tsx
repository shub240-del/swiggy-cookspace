'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ChevronLeft, ChevronRight, Clock, Pause, Play, Users } from 'lucide-react';
import { RECIPES } from '@/data/recipes';
import { recipeEstimate } from '@/lib/pricing/estimates';
import { formatINR } from '@/lib/money';
import { formatDuration } from '@/lib/clock';
import { usePlan } from '@/lib/planner/store';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { LiveRegion, Pill } from '@/components/ui';

const AUTOPLAY_MS = 4200;

export function HeroCarousel() {
  const router = useRouter();
  const { dispatch } = usePlan();
  const reduced = useReducedMotion();
  const scope = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [interacted, setInteracted] = useState(false);

  const estimates = useMemo(() => RECIPES.map((r) => recipeEstimate(r.id, 6)), []);
  const active = RECIPES[index];
  const activeEstimate = estimates[index];

  const stop = useCallback(() => {
    setPlaying(false);
    setInteracted(true);
  }, []);

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + RECIPES.length) % RECIPES.length);
      stop();
    },
    [stop],
  );

  useEffect(() => {
    if (!playing || reduced) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % RECIPES.length), AUTOPLAY_MS);
    return () => window.clearInterval(t);
  }, [playing, reduced]);

  // Entrance: plates arrive on an arc, headline words rise.
  useGSAP(
    () => {
      if (reduced) {
        gsap.set('.hero-word, .hero-plate, .hero-meta', { opacity: 1, y: 0, scale: 1 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-word', { yPercent: 115, opacity: 0, duration: 0.75, stagger: 0.07 })
        .from('.hero-lead', { y: 16, opacity: 0, duration: 0.55 }, '-=0.35')
        .from('.hero-cta', { y: 14, opacity: 0, duration: 0.45, stagger: 0.08 }, '-=0.3')
        .from(
          '.hero-plate',
          { scale: 0.55, opacity: 0, duration: 0.85, stagger: { each: 0.06, from: 'center' }, ease: 'back.out(1.4)' },
          '-=0.6',
        )
        .from('.hero-meta', { y: 12, opacity: 0, duration: 0.4 }, '-=0.35');
    },
    { scope, dependencies: [reduced] },
  );

  // Orbit positions: the selected plate comes forward, the rest sit on an arc.
  useGSAP(
    () => {
      const total = RECIPES.length;
      plateRefs.current.forEach((el, i) => {
        if (!el) return;
        let offset = i - index;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;
        const isActive = offset === 0;
        const abs = Math.abs(offset);
        const target = {
          x: offset * 74,
          y: abs * 22,
          scale: isActive ? 1 : Math.max(0.5, 0.78 - abs * 0.14),
          rotate: offset * 7,
          opacity: abs > 2 ? 0 : isActive ? 1 : Math.max(0.26, 0.6 - abs * 0.16),
          zIndex: 20 - abs,
          filter: isActive ? 'saturate(1.04)' : 'saturate(0.82)',
        };
        if (reduced) gsap.set(el, target);
        else gsap.to(el, { ...target, duration: 0.7, ease: 'power3.out' });
      });
    },
    { scope, dependencies: [index, reduced] },
  );

  function openRecipe(recipeId: string) {
    dispatch({ type: 'set-recipe', recipeId });
    router.push(`/planner?recipe=${recipeId}`);
  }

  function tryDinnerForSix() {
    dispatch({ type: 'load-scenario', scenarioId: 'hero' });
    router.push('/planner?scenario=hero');
  }

  return (
    <div ref={scope} className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 -top-40 h-80 bg-[radial-gradient(ellipse_at_center,rgba(252,128,25,0.22),transparent_65%)]" />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-10 pt-12 sm:px-6 lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:pb-16 lg:pt-20">
        <div>
          <Pill tone="saffron" className="hero-meta mb-5">
            Concept for Swiggy Food for Thought 2.0
          </Pill>
          <h1 className="text-[2.6rem] font-semibold leading-[0.98] sm:text-6xl lg:text-[4.1rem]">
            <span className="block overflow-hidden">
              <span className="hero-word inline-block">Big dinner plans.</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-word inline-block text-saffron">Small hostel kitchen?</span>
            </span>
          </h1>
          <p className="hero-lead mt-5 max-w-lg text-[17px] leading-relaxed text-charcoal-700">
            Find a kitchen near campus, figure out what to buy, and get the whole group cooking — with the cost split
            before anyone leaves the room.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={tryDinnerForSix} className="btn-primary hero-cta">
              Try a dinner for six
            </button>
            <button type="button" onClick={() => router.push('/explore')} className="btn-ghost hero-cta">
              Explore kitchens
            </button>
          </div>

          <dl className="hero-meta mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-charcoal/10 pt-5">
            {[
              { k: 'Kitchens in the demo', v: '6' },
              { k: 'Curated recipes', v: '6' },
              { k: 'Campuses', v: '2' },
            ].map((s) => (
              <div key={s.k}>
                <dt className="label">{s.k}</dt>
                <dd className="num mt-0.5 text-2xl font-semibold">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative mx-auto flex h-[330px] w-full max-w-[460px] items-center justify-center sm:h-[400px]">
            {RECIPES.map((r, i) => (
              <button
                key={r.id}
                ref={(el) => {
                  plateRefs.current[i] = el;
                }}
                type="button"
                onClick={() => {
                  if (i === index) openRecipe(r.id);
                  else {
                    setIndex(i);
                    stop();
                  }
                }}
                onFocus={() => {
                  setIndex(i);
                  stop();
                }}
                aria-label={
                  i === index ? `Open ${r.name} in the planner` : `Show ${r.name}`
                }
                aria-current={i === index}
                className="hero-plate absolute h-[176px] w-[176px] rounded-full ring-offset-cream focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-2 sm:h-[228px] sm:w-[228px]"
                style={{ willChange: 'transform' }}
              >
                <img
                  src={r.heroImage}
                  alt={`Illustrated plate representing ${r.name}`}
                  className="h-full w-full rounded-full shadow-plate"
                  draggable={false}
                />
              </button>
            ))}
          </div>

          <div className="hero-meta mt-2 text-center">
            <p className="font-display text-2xl font-semibold">{active.name}</p>
            <p className="mt-1 text-sm text-charcoal-500">{active.region}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <Pill>
                <Users aria-hidden className="h-3 w-3" /> Serves 6
              </Pill>
              <Pill>
                <Clock aria-hidden className="h-3 w-3" /> {formatDuration(activeEstimate.totalMinutes)}
              </Pill>
              <Pill tone="basil">
                ~{formatINR(activeEstimate.perPersonGroceryPaise)}/head ingredients
              </Pill>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2">
              <button type="button" onClick={() => go(-1)} className="btn-ghost btn-sm" aria-label="Previous dish">
                <ChevronLeft aria-hidden className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying((p) => !p);
                  setInteracted(true);
                }}
                className="btn-ghost btn-sm"
                aria-label={playing ? 'Pause the gallery' : 'Play the gallery'}
              >
                {playing && !reduced ? <Pause aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4" />}
              </button>
              <button type="button" onClick={() => go(1)} className="btn-ghost btn-sm" aria-label="Next dish">
                <ChevronRight aria-hidden className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => openRecipe(active.id)} className="btn-dark btn-sm">
                Plan {active.name.split(' ')[0]}
              </button>
            </div>
            <p className="mt-3 text-[11px] text-charcoal-500">
              Original illustrations, not photographs. Ingredient costs are calculated from the demo catalogue.
            </p>
          </div>
        </div>
      </div>
      <LiveRegion
        message={`${active.name}, ${active.region}. About ${formatDuration(
          activeEstimate.totalMinutes,
        )} and ${formatINR(activeEstimate.perPersonGroceryPaise)} a head for ingredients.${
          interacted && !playing ? ' Gallery paused.' : ''
        }`}
      />
    </div>
  );
}
