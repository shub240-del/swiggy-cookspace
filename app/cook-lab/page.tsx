import { Suspense } from 'react';
import { CookLabScreen } from '@/components/cook-lab/CookLabScreen';

export const metadata = { title: 'Cook Lab — Cookspace' };

export default function CookLabPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-sm text-charcoal-500">Loading the Cook Lab…</p>
        </div>
      }
    >
      <CookLabScreen />
    </Suspense>
  );
}
