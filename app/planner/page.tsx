import { Suspense } from 'react';
import { PlannerScreen } from '@/components/planner/PlannerScreen';

export const metadata = { title: 'Meal planner — Cookspace' };

export default function PlannerPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="text-sm text-charcoal-500">Loading the planner…</p>
        </div>
      }
    >
      <PlannerScreen />
    </Suspense>
  );
}
