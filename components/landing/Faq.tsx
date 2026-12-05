import { ChevronDown } from 'lucide-react';
import { PRICE_AS_OF, PRICE_SOURCE_LABEL } from '@/data/catalogue';

export const FAQ = [
  {
    q: 'Where do the kitchens come from?',
    a: 'From food businesses that already have a licensed kitchen near campus and leave it idle part of the day: hostel messes between services, canteens after close, cafés between shifts, teaching kitchens outside class. Nothing new has to be built.',
  },
  {
    q: 'Why would a mess owner rent their kitchen to students?',
    a: 'The gas line, vessels and caretaker are paid for whether the kitchen is used or not. A prepaid booking with cleanup time built in turns a few dead hours a week into income, and the owner sets the rules, the menu limits and the windows.',
  },
  {
    q: 'Who cleans up, and what if something breaks?',
    a: 'Cleanup time sits inside every slot, and the group gets the owner’s handover checklist. In a pilot, a refundable deposit and a photo of the counter at handover would cover disputes. This is a design proposal, not yet tested with a venue.',
  },
  {
    q: 'Are the prices real?',
    a: `Staples like rice, dal, onion, tomato, potato, oil, sugar and salt are priced from the ${PRICE_SOURCE_LABEL} all-India average retail prices as on ${PRICE_AS_OF}. Meat, spices and herbs have no government series, so they are labelled estimates. Kitchen rates are illustrative.`,
  },
  {
    q: 'Do I have to buy groceries through Swiggy?',
    a: 'No. Every ingredient can be marked as “have” or “bring”, and the basket recalculates. On a campus without grocery delivery the flow switches to bring-your-own automatically.',
  },
  {
    q: 'Is this a live service?',
    a: 'Not yet. It is a working prototype for Swiggy Food for Thought 2.0. Venues and campuses are fictional, payments are simulated, and bookings live only in your browser.',
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
      <p className="label text-center">Questions</p>
      <h2 id="faq-title" className="mt-2 text-center text-3xl font-semibold leading-[1.1] sm:text-4xl">
        The things a judge — or a mess owner — <span className="accent text-saffron">asks first</span>
      </h2>
      <div className="mt-10 grid gap-3">
        {FAQ.map((f) => (
          <details key={f.q} className="group card overflow-hidden p-0 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
              {f.q}
              <ChevronDown aria-hidden className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-5 text-[15px] leading-relaxed text-charcoal-700">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
