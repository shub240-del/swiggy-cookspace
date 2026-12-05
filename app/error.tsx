'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <p className="label">Something went wrong</p>
      <h1 className="mt-2 text-3xl font-semibold">This page tripped over itself</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-charcoal-700">
        Your plan is saved in this browser, so nothing is lost. Try again, or start from the landing page.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-ghost">
          Back to the landing page
        </Link>
      </div>
      {error.digest ? <p className="mt-6 text-xs text-charcoal-500">Reference: {error.digest}</p> : null}
    </div>
  );
}
