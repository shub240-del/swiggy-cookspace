import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-cream-200 bg-white/70 backdrop-blur-sm">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-xl font-semibold">
            Cook<span className="text-saffron">space</span>
          </p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-charcoal-700">
            Cook together in kitchens that sit idle after service. A proposed in-app feature that rents mess, canteen
            and café kitchens to student groups by the slot.
          </p>
          <p className="pill mt-4 border-charcoal/15 bg-cream-200 text-charcoal-700">Competition prototype</p>
        </div>
        <nav aria-label="Product">
          <p className="label mb-3">Product</p>
          <ul className="grid gap-2 text-sm text-charcoal-700">
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/explore">Explore kitchens</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/planner">Meal planner</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/cook-lab">Cook Lab</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/owners">For kitchen owners</Link></li>
          </ul>
        </nav>
        <nav aria-label="For evaluators">
          <p className="label mb-3">For evaluators</p>
          <ul className="grid gap-2 text-sm text-charcoal-700">
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/evaluator">Evaluator View</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/evaluator#scenarios">Guided scenarios</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/evaluator#integrations">Integration status</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/evaluator#walkthrough">Walkthrough script</Link></li>
          </ul>
        </nav>
        <nav aria-label="Legal">
          <p className="label mb-3">Legal</p>
          <ul className="grid gap-2 text-sm text-charcoal-700">
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/privacy">Privacy and your data</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/terms">Terms of use</Link></li>
            <li><Link className="inline-flex min-h-[32px] items-center hover:text-charcoal" href="/#faq">FAQ</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-cream-200 px-4 py-6 sm:px-6">
        <p className="mx-auto max-w-6xl text-xs leading-relaxed text-charcoal-500">
          Independent student concept built for the Swiggy Food for Thought 2.0 challenge. Not affiliated with, endorsed
          by, or operated by Swiggy. Venues, slots, bookings and payments are fictional demo data. Staple grocery prices are
          Department of Consumer Affairs all-India averages on the date shown; other prices are estimates. All
          illustrations are original. Nothing here is a live integration unless the Evaluator View says so.
        </p>
      </div>
    </footer>
  );
}
