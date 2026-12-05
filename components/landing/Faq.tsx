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
    a: 'Cleanup time is part of every slot, and the group gets the owner’s handover checklist. In a pilot, a refundable deposit and a photo of the counter at handover would settle disputes. This hasn’t been tested with a real venue yet.',
  },
  {
    q: 'Are the prices real?',
    a: `Staples like rice, dal, onion, tomato, potato, oil, sugar and salt are priced from the ${PRICE_SOURCE_LABEL} all-India average retail prices as on ${PRICE_AS_OF}. Meat, spices and herbs have no government series, so they are labelled estimates. Kitchen rates are illustrative.`,
  },
  {
    q: 'Do I have to buy groceries through Swiggy?',
    a: 'No. Mark any ingredient as “have” or “bring” and the basket updates. On a campus without grocery delivery the flow switches to bring-your-own automatically.',
  },
  {
    q: 'Is this a live service?',
    a: 'Not yet. It is a working prototype for Swiggy Food for Thought 2.0. Venues and campuses are fictional, payments are simulated, and bookings live only in your browser.',
  },
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <h2 id="faq-title" className="text-[2.4rem] leading-[0.98] sm:text-[3.2rem]">
        Questions people ask first
      </h2>
      <div className="mt-8 border-t border-wall-line">
        {FAQ.map((f) => (
          <details key={f.q} className="group border-b border-wall-line [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[18px] font-semibold">
              {f.q}
              <ChevronDown aria-hidden className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <p className="max-w-[68ch] pb-6 text-[16px] leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
