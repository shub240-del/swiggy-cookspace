'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Pause, Play, Sparkles, X } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { useMotion } from '@/lib/motion';

const LINKS = [
  { href: '/explore', label: 'Kitchens' },
  { href: '/cook-lab', label: 'Recipe Lab' },
  { href: '/owners', label: 'For kitchen owners' },
  { href: '/#how', label: 'How it works' },
  { href: '/evaluator', label: 'Evaluator' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { dispatch } = usePlan();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { motionOn, toggle } = useMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  function startDemo() {
    dispatch({ type: 'load-scenario', scenarioId: 'hero' });
    router.push('/planner?scenario=hero');
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color] duration-300 ${
        scrolled ? 'border-cream-200/80 bg-cream/85' : 'border-transparent bg-cream/40'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="Cookspace home">
          <Mark />
          <span className="font-display text-[19px] font-semibold tracking-tight">
            Cook<span className="text-saffron">space</span>
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => {
            const active = l.href !== '/#how' && pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? 'bg-white text-charcoal shadow-sm' : 'text-charcoal-700 hover:bg-white/70'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={toggle}
          aria-pressed={motionOn}
          title={motionOn ? 'Switch animation off' : 'Switch animation on'}
          className="btn-ghost btn-sm ml-auto lg:ml-2"
        >
          {motionOn ? <Pause aria-hidden className="h-3.5 w-3.5" /> : <Sparkles aria-hidden className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">Motion {motionOn ? 'on' : 'off'}</span>
          <span className="sr-live sm:hidden">Motion {motionOn ? 'on' : 'off'}</span>
        </button>

        <button type="button" onClick={startDemo} className="btn-primary btn-sm">
          <Play aria-hidden className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Try the demo</span>
          <span className="sm:hidden">Demo</span>
        </button>

        <button
          type="button"
          className="btn-ghost btn-sm lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden className="h-4 w-4" /> : <Menu aria-hidden className="h-4 w-4" />}
          <span className="sr-live">Menu</span>
        </button>
      </div>

      {open ? (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-cream-200 bg-cream px-4 pb-4 pt-2 lg:hidden">
          <ul className="grid gap-1">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block rounded-xl px-3 py-3 text-sm font-medium hover:bg-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

/** Original mark: a pan seen from above with a slot notch. */
function Mark() {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-charcoal text-cream transition-transform group-hover:-rotate-6">
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
        <circle cx="11" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="11" cy="12" r="2.4" fill="#FC8019" />
        <path d="M18 12h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M11 5V2.5" stroke="#FC8019" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
}
