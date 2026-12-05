import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <p className="label">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold">That page isn&apos;t part of the prototype</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-charcoal-700">
        Deep links that work: the landing page, the kitchen explorer, a kitchen by id, the planner (optionally with
        <code className="mx-1 rounded bg-cream-200 px-1.5 py-0.5 text-[13px]">?scenario=hero</code>), the Cook Lab, the
        booking funnel and the Evaluator View.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className="btn-primary">
          Back to the landing page
        </Link>
        <Link href="/evaluator" className="btn-ghost">
          Evaluator View
        </Link>
      </div>
    </div>
  );
}
