import { BUSINESS_MODEL } from '@/components/evaluator/content';

/**
 * Inputs for the kitchen-owner earnings calculator.
 *
 * The owner's share mirrors the Evaluator View's per-slot model (venue payout
 * over student slot price), so the two pages never disagree. Gas is priced
 * from the published 19-kg commercial LPG refill price.
 */
const slotPrice = BUSINESS_MODEL.rows.find((r) => r.label === 'Student pays for the slot')!.value;
const payout = -BUSINESS_MODEL.rows.find((r) => r.label === 'Venue payout')!.value;

export const OWNER_SHARE = payout / slotPrice;

export const LPG = {
  cylinderRupees: 2840,
  cylinderKg: 19,
  city: 'Delhi',
  asOf: '1 Dec 2026',
  source: 'Indian Oil 19-kg commercial LPG refill price, as reported on 1 Dec 2026',
};
export const LPG_PER_KG = LPG.cylinderRupees / LPG.cylinderKg;

export const WEEKS_PER_MONTH = 52 / 12;

export const OWNER_PRESETS = [
  { id: 'mess', label: 'Hostel or private mess', slotsPerWeek: 6, slotPrice: 700, gasKg: 1.0, booked: 50 },
  { id: 'canteen', label: 'College canteen', slotsPerWeek: 3, slotPrice: 450, gasKg: 0.8, booked: 60 },
  { id: 'cafe', label: 'Café between shifts', slotsPerWeek: 5, slotPrice: 600, gasKg: 0.7, booked: 40 },
] as const;

export interface OwnerInputs {
  slotsPerWeek: number;
  slotPrice: number;
  gasKg: number;
  /** Percent of listed slots that actually get booked. */
  booked: number;
}

export function ownerEarnings(i: OwnerInputs) {
  const bookingsPerMonth = i.slotsPerWeek * WEEKS_PER_MONTH * (i.booked / 100);
  const payoutPerSlot = i.slotPrice * OWNER_SHARE;
  const gasPerSlot = i.gasKg * LPG_PER_KG;
  const netPerSlot = payoutPerSlot - gasPerSlot;
  return {
    bookingsPerMonth,
    payoutPerSlot,
    gasPerSlot,
    netPerSlot,
    grossPerMonth: bookingsPerMonth * payoutPerSlot,
    gasPerMonth: bookingsPerMonth * gasPerSlot,
    netPerMonth: bookingsPerMonth * netPerSlot,
  };
}

export const OWNER_CONTROLS = [
  { title: 'Your windows', body: 'Only the hours you list are bookable. Block a day for a function in one tap.' },
  { title: 'Your menu limits', body: 'Veg only, no deep frying, no meat in the main pans. The matcher turns away plans that break them.' },
  { title: 'Your group size', body: 'Cap the headcount per slot. A growing group that goes over is blocked before it books.' },
  { title: 'Your cleanup time', body: 'Set the minutes you need. They come out of the slot, not out of your evening.' },
  { title: 'Your deposit', body: 'A refundable deposit is held on every booking and released after the handover photo.' },
  { title: 'Your say', body: 'Flag a group after a bad handover and they can’t book your kitchen again.' },
];

export const ONBOARDING = [
  { title: 'A ten-minute call', body: 'Which hours sit idle, what you cook, and what you would never allow.' },
  { title: 'One kitchen walkthrough', body: 'Burners, vessels, gas safety and your food licence checked in person, with photos for the listing.' },
  { title: 'Set windows and rules', body: 'Your slots, prices within a suggested range, menu limits and cleanup minutes.' },
  { title: 'First booking, hosted', body: 'A Cookspace host is present for the first group so nothing is left to chance.' },
];

/** Sample data for the dashboard preview. Clearly labelled as such in the UI. */
export const SAMPLE_WEEK = [
  { day: 'Mon', time: '3:00 – 5:30 pm', group: 'Shreya + 5', dish: 'Chicken curry & rice', status: 'Paid' },
  { day: 'Wed', time: '3:00 – 5:30 pm', group: 'Arjun + 3', dish: 'Chole & jeera rice', status: 'Held' },
  { day: 'Thu', time: '10:00 – 11:30 pm', group: '—', dish: 'Open', status: 'Open' },
  { day: 'Sat', time: '3:00 – 6:00 pm', group: 'Meera + 7', dish: 'Sambar & rice', status: 'Paid' },
] as const;
