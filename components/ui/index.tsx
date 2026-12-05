'use client';

import React from 'react';
import { AlertTriangle, Check, CircleSlash, Info } from 'lucide-react';
import type { MatchState } from '@/lib/types';

export function SectionHeading({
  kicker,
  title,
  lead,
  align = 'left',
}: {
  kicker?: string;
  title: string;
  lead?: string;
  align?: 'left' | 'center';
}) {
  return (
    <header className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      {/* `kicker` is kept in the API for screen-reader context but not printed above the heading. */}
      <h2 className="text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">
        {title}
      </h2>
      {lead ? <p className="mt-3 text-[15px] leading-relaxed text-charcoal-700">{lead}</p> : null}
    </header>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: 'default' | 'good' | 'warn' | 'bad';
}) {
  const toneClass =
    tone === 'good'
      ? 'text-basil'
      : tone === 'warn'
        ? 'text-saffron-700'
        : tone === 'bad'
          ? 'text-chilli'
          : 'text-charcoal';
  return (
    <div>
      <p className="label">{label}</p>
      <p className={`num mt-1 text-xl font-semibold ${toneClass}`}>{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-charcoal-500">{hint}</p> : null}
    </div>
  );
}

const STATE_META: Record<MatchState, { label: string; cls: string; Icon: typeof Check }> = {
  fits: { label: 'Fits your plan', cls: 'border-basil/30 bg-basil-50 text-basil', Icon: Check },
  'fits-with-change': {
    label: 'Fits with a change',
    cls: 'border-saffron/35 bg-saffron-50 text-saffron-700',
    Icon: AlertTriangle,
  },
  unavailable: { label: 'Unavailable', cls: 'border-chilli/25 bg-chilli-50 text-chilli', Icon: CircleSlash },
};

export function StateBadge({ state, children }: { state: MatchState; children?: React.ReactNode }) {
  const meta = STATE_META[state];
  const { Icon } = meta;
  return (
    <span className={`pill ${meta.cls}`}>
      <Icon aria-hidden className="h-3 w-3" />
      {children ?? meta.label}
    </span>
  );
}

export function Pill({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  tone?: 'neutral' | 'saffron' | 'basil' | 'chilli' | 'dark';
  className?: string;
}) {
  const tones = {
    neutral: 'border-charcoal/15 bg-white text-charcoal-700',
    saffron: 'border-saffron/35 bg-saffron-50 text-saffron-700',
    basil: 'border-basil/30 bg-basil-50 text-basil',
    chilli: 'border-chilli/25 bg-chilli-50 text-chilli',
    dark: 'border-charcoal bg-charcoal text-cream',
  } as const;
  return <span className={`pill ${tones[tone]} ${className}`}>{children}</span>;
}

export function Notice({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warn' | 'bad' | 'good';
  title?: string;
  children: React.ReactNode;
}) {
  const map = {
    info: { cls: 'border-charcoal/12 bg-white/80 text-charcoal-700', Icon: Info },
    warn: { cls: 'border-saffron/35 bg-saffron-50 text-saffron-700', Icon: AlertTriangle },
    bad: { cls: 'border-chilli/25 bg-chilli-50 text-chilli', Icon: AlertTriangle },
    good: { cls: 'border-basil/30 bg-basil-50 text-basil', Icon: Check },
  } as const;
  const { cls, Icon } = map[tone];
  return (
    <div className={`flex gap-2.5 rounded-md border p-3 text-sm ${cls}`}>
      <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div className={title ? 'mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  );
}

export function Meter({ label, value, max = 10 }: { label: string; value: number; max?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-charcoal-700">{label}</span>
        <span className="num text-charcoal-500">{Math.round(value * 10) / 10}</span>
      </div>
      <div
        className="mt-1 h-2 overflow-hidden rounded-full bg-cream-200"
        role="meter"
        aria-valuenow={Math.round(value * 10) / 10}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        <div
          className="h-full rounded-full bg-saffron transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function Toggle({
  options,
  value,
  onChange,
  name,
  size = 'md',
}: {
  options: { value: string; label: string; hint?: string }[];
  value: string;
  onChange: (v: string) => void;
  name: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div role="radiogroup" aria-label={name} className="inline-flex flex-wrap gap-1 rounded-md bg-cream-200/70 p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.hint}
            onClick={() => onChange(o.value)}
            className={`rounded font-semibold transition-colors ${
              size === 'sm' ? 'min-h-[32px] px-3 text-xs' : 'min-h-[38px] px-4 text-[13px]'
            } ${active ? 'bg-charcoal text-cream shadow-sm' : 'text-charcoal-700 hover:bg-white/80'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 20,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label: string;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded border border-cream-200 bg-white p-1">
      <button
        type="button"
        className="h-9 w-9 rounded text-lg font-semibold text-charcoal-700 hover:bg-cream-200 disabled:opacity-40"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
      >
        −
      </button>
      <span className="num w-9 text-center text-sm font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="h-9 w-9 rounded text-lg font-semibold text-charcoal-700 hover:bg-cream-200 disabled:opacity-40"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
      >
        +
      </button>
    </div>
  );
}

/** Screen-reader announcement region for state changes that are only visual. */
export function LiveRegion({ message }: { message: string }) {
  return (
    <p className="sr-live" role="status" aria-live="polite">
      {message}
    </p>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card-flat flex flex-col items-start gap-3 p-6">
      <div>
        <p className="font-display text-lg font-semibold">{title}</p>
        <p className="mt-1 text-sm text-charcoal-700">{body}</p>
      </div>
      {action}
    </div>
  );
}
