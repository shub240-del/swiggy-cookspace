'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Lock, UserMinus, UserPlus } from 'lucide-react';
import { usePlan } from '@/lib/planner/store';
import { recipeOrThrow } from '@/data/recipes';
import { formatINR } from '@/lib/money';
import { LiveRegion, Notice, Pill, Toggle } from '@/components/ui';

const RSVP_OPTIONS = [
  { value: 'in', label: 'In' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'out', label: 'Out' },
];

export function GroupPanel({ onLock }: { onLock?: () => void }) {
  const { plan, quote, dispatch, scenarioId } = usePlan();
  const recipe = recipeOrThrow(plan.recipeId);
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const claimable = quote.basket.filter((l) => l.choice === 'bring' || l.choice === 'buy');
  const unresolved = plan.members.filter((m) => m.rsvp === 'out' && m.claims.length > 0);

  // Built after mount: the origin is not known on the server, and rendering a
  // different string there would be a hydration mismatch.
  const [inviteLink, setInviteLink] = useState('');
  useEffect(() => {
    setInviteLink(
      `${window.location.origin}/planner?invite=${encodeURIComponent(plan.recipeId)}-${plan.servings}${
        scenarioId ? `&scenario=${scenarioId}` : ''
      }`,
    );
  }, [plan.recipeId, plan.servings, scenarioId]);

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setAnnouncement('Invite link copied.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setAnnouncement('Could not copy automatically — the link is shown below, select and copy it.');
    }
  }

  return (
    <section className="card p-5" aria-labelledby="group-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="group-heading" className="text-lg font-semibold">
            Who&apos;s coming
          </h2>
          <p className="mt-1 text-sm text-charcoal-700">
            {quote.payingHeads} paying · cooking for {plan.servings} · {formatINR(quote.perPersonPaise)} a head
          </p>
        </div>
        <Pill>{recipe.name}</Pill>
      </div>

      <ul className="mt-4 grid gap-2">
        {plan.members.map((m) => (
          <li key={m.id} className="rounded-xl border border-cream-200 bg-white p-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-full sm:min-w-0 sm:flex-1">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  {m.name}
                  {m.organizer ? <Pill tone="dark">Organizer</Pill> : null}
                </p>
                <p className="text-xs text-charcoal-500">
                  {m.claims.length > 0
                    ? `Bringing ${m.claims
                        .map((c) => recipe.ingredients.find((i) => i.id === c)?.label ?? c)
                        .join(', ')}`
                    : 'Nothing claimed yet'}
                </p>
              </div>
              <Toggle
                name={`${m.name} RSVP`}
                size="sm"
                value={m.rsvp}
                onChange={(v) => dispatch({ type: 'set-rsvp', id: m.id, rsvp: v as 'in' | 'maybe' | 'out' })}
                options={RSVP_OPTIONS}
              />
              {!m.organizer ? (
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    dispatch({ type: 'remove-member', id: m.id });
                    setAnnouncement(`${m.name} removed. Quantities and the split recalculated.`);
                  }}
                  aria-label={`Remove ${m.name}`}
                >
                  <UserMinus aria-hidden className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            {m.rsvp !== 'out' && claimable.length > 0 ? (
              <details className="mt-2">
                <summary className="inline-flex min-h-[32px] cursor-pointer items-center text-xs font-semibold text-saffron-700">
                  Assign something for {m.name} to bring
                </summary>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {claimable.map((l) => {
                    const claimed = m.claims.includes(l.ingredientId);
                    const claimedByOther = plan.members.some(
                      (other) => other.id !== m.id && other.claims.includes(l.ingredientId),
                    );
                    return (
                      <button
                        key={l.ingredientId}
                        type="button"
                        disabled={claimedByOther}
                        aria-pressed={claimed}
                        onClick={() => {
                          dispatch({ type: 'toggle-claim', memberId: m.id, ingredientId: l.ingredientId });
                          setAnnouncement(
                            `${l.label} ${claimed ? 'released' : `assigned to ${m.name}`}. Basket now ${formatINR(
                              quote.groceryPaise,
                            )}.`,
                          );
                        }}
                        className={`inline-flex min-h-[32px] items-center rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors disabled:opacity-35 ${
                          claimed
                            ? 'border-basil bg-basil text-white'
                            : 'border-cream-200 bg-white hover:border-charcoal/35'
                        }`}
                      >
                        {claimed ? <Check aria-hidden className="mr-1 inline h-3 w-3" /> : null}
                        {l.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[11px] text-charcoal-500">
                  Claims are reversible. A claimed item moves out of the basket and into that person&apos;s hands.
                </p>
              </details>
            ) : null}
          </li>
        ))}
      </ul>

      {unresolved.length > 0 ? (
        <div className="mt-3">
          <Notice tone="warn" title="Someone dropped out with items assigned">
            {unresolved.map((m) => m.name).join(', ')} {unresolved.length === 1 ? 'was' : 'were'} bringing things and{' '}
            {unresolved.length === 1 ? 'is' : 'are'} now out. Reassign those items or switch them back to buy before
            booking.
          </Notice>
        </div>
      ) : null}

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          dispatch({ type: 'add-member', name });
          setAnnouncement(`${name.trim()} added.`);
          setName('');
        }}
      >
        <label className="sr-live" htmlFor="member-name">
          Name of the person to add
        </label>
        <input
          id="member-name"
          className="field"
          placeholder="Add someone"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className="btn-ghost btn-sm" disabled={!name.trim()}>
          <UserPlus aria-hidden className="h-3.5 w-3.5" />
          Add
        </button>
      </form>

      <div className="mt-4 rounded-xl bg-cream-200/50 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link2 aria-hidden className="h-4 w-4 text-charcoal-500" />
          <p className="min-w-0 flex-1 truncate text-xs text-charcoal-700">{inviteLink || 'Invite link appears here'}</p>
          <button type="button" className="btn-ghost btn-sm" onClick={copyInvite}>
            {copied ? <Check aria-hidden className="h-3.5 w-3.5" /> : <Copy aria-hidden className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy invite'}
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-charcoal-500">
          The link restores this plan in whichever browser opens it. Nothing is sent to anyone — there is no server-side
          group state in the prototype, so RSVPs and claims live in this browser only.
        </p>
      </div>

      {onLock ? (
        <button type="button" className="btn-dark mt-4 w-full" onClick={onLock}>
          <Lock aria-hidden className="h-4 w-4" />
          Lock the plan and review the booking
        </button>
      ) : null}

      <LiveRegion message={announcement} />
    </section>
  );
}
