import type { Campus, Kitchen, KitchenSlotTemplate } from '@/lib/types';
import { rupees } from '@/lib/money';

/**
 * Fictional campuses and venues. Nothing here maps to a real address, venue or
 * commercial agreement — it is demo data for the prototype.
 *
 * Supply model: Cookspace rents the hours a food business's own kitchen sits
 * idle — a hostel mess between services, a canteen after close, a café between
 * shifts, a teaching lab outside class. Each venue says when it is busy, which
 * window it rents, and why the operator bothers.
 */
export const CAMPUSES: Campus[] = [
  {
    id: 'nandipur',
    name: 'Nandipur Tech Campus',
    kind: 'town',
    blurb: 'Small-town campus. Four venues within a 4 km ring, grocery delivery works.',
    groceryAvailable: true,
    groceryNote: 'Demo grocery catalogue available. Packs reflect normal retail sizes.',
  },
  {
    id: 'kesarpur',
    name: 'Kesarpur Agri Campus',
    kind: 'semi-rural',
    blurb: 'Semi-rural campus. The nearest community kitchen is 11 km out; the on-campus partner is close but limited.',
    groceryAvailable: false,
    groceryNote:
      'No grocery delivery at this pincode in the demo data. The flow switches to bring-your-own and the basket is disabled.',
  },
];

export function getCampus(id: string): Campus {
  return CAMPUSES.find((c) => c.id === id) ?? CAMPUSES[0];
}

/** 10:00 => 600 */
const at = (h: number, m = 0) => h * 60 + m;

function slot(
  id: string,
  dayOffset: number,
  startMin: number,
  durationMin: number,
  priceRupees: number,
  preBooked = false,
): KitchenSlotTemplate {
  return { id, dayOffset, startMin, durationMin, pricePaise: rupees(priceRupees), preBooked };
}

export const KITCHENS: Kitchen[] = [
  {
    id: 'hostel-lane-community',
    name: 'Hostel Lane Community Kitchen',
    campusId: 'nandipur',
    kind: 'community',
    address: 'Behind H-Block, Hostel Lane, Nandipur (demo address)',
    distanceKm: 0.4,
    walkMin: 5,
    capacity: 6,
    burners: 1,
    equipment: ['burner', 'kadai', 'utensils', 'fridge'],
    nonVegAllowed: true,
    cleanupBufferMin: 20,
    included: ['One induction burner', 'Kadai and one stock pot', 'Basic knives and boards', 'Shared fridge shelf'],
    rules: ['Clear the counter before you leave', 'No overnight storage', 'Two people at the counter at a time'],
    blurb: "The hostel's own pantry kitchen, open to residents when the mess isn't using it. One burner, short slots — fine for simple food.",
    photo: '/images/kitchen-hostel-lane.svg',
    photoCredit: 'Original Cookspace illustration.',
    operator: {
      type: "Hostel mess pantry",
      ownService: "Breakfast 7–9:30 am, dinner prep from 4 pm",
      idleWindow: "Early morning and after 8 pm",
      why: "The warden wants the pantry used and kept clean; a small fee covers gas and the caretaker's overtime.",
      licence: "Covered by the hostel mess FSSAI registration (fictional)",
    },
    slots: [
      slot('hl-d0-a', 0, at(7), 60, 180),
      slot('hl-d0-b', 0, at(20), 60, 240),
      slot('hl-d1-a', 1, at(18, 30), 60, 300),
      slot('hl-d1-b', 1, at(20), 60, 300, true),
      slot('hl-d2-a', 2, at(19), 60, 300),
      slot('hl-d3-a', 3, at(18, 30), 90, 420),
    ],
  },
  {
    id: 'chaithanya-mess-annexe',
    name: 'Chaithanya Mess Annexe',
    campusId: 'nandipur',
    kind: 'campus-partner',
    address: 'Mess Annexe, Gate 2 Road, Nandipur (demo address)',
    distanceKm: 1.2,
    walkMin: 14,
    capacity: 8,
    burners: 3,
    equipment: ['burner', 'kadai', 'pressure_cooker', 'large_pan', 'utensils', 'fridge'],
    nonVegAllowed: true,
    cleanupBufferMin: 25,
    included: [
      'Three gas burners',
      '5 L pressure cooker',
      'Kadai, two pots and a tawa',
      'Plates and cutlery for 8',
      'Cleaning kit, water and gas',
    ],
    rules: ['Non-veg allowed in the marked pan set', 'Hand the gas key back at the counter', 'Slot includes 25 min cleanup'],
    blurb: "A private mess that serves lunch and dinner and rents its annexe kitchen in between. Three burners, a cooker, and slots long enough for a curry.",
    photo: '/images/kitchen-chaithanya.svg',
    photoCredit: 'Original Cookspace illustration.',
    operator: {
      type: "Private student mess",
      ownService: "Lunch 12–2:30 pm and dinner 7:30–10 pm, in the main kitchen",
      idleWindow: "Annexe free most afternoons and evenings",
      why: "The annexe was built for bulk orders that come a few times a month. Renting it the rest of the week pays for the gas connection and one helper.",
      licence: "Operates under its own FSSAI licence (fictional)",
    },
    partnerPricing: {
      label: 'Illustrative campus-partner rate',
      note: 'Shown as a scenario for the pilot design. No agreement exists with any venue.',
    },
    slots: [
      slot('ch-d0-a', 0, at(11), 150, 600),
      slot('ch-d0-b', 0, at(19), 150, 700),
      slot('ch-d1-a', 1, at(12), 150, 650),
      slot('ch-d1-b', 1, at(18, 30), 150, 700),
      slot('ch-d1-c', 1, at(21), 120, 600, true),
      slot('ch-d2-a', 2, at(18, 30), 150, 700),
      slot('ch-d2-b', 2, at(12), 180, 780),
      slot('ch-d3-a', 3, at(19), 150, 700),
      slot('ch-d4-a', 4, at(18), 180, 780),
    ],
  },
  {
    id: 'greenleaf-kitchen-cafe',
    name: 'Greenleaf Kitchen Café',
    campusId: 'nandipur',
    kind: 'cafe-kitchen',
    address: '2nd Cross, Market Road, Nandipur (demo address)',
    distanceKm: 2.1,
    walkMin: 26,
    capacity: 6,
    burners: 2,
    equipment: ['burner', 'kadai', 'large_pan', 'utensils', 'fridge', 'mixer'],
    nonVegAllowed: false,
    cleanupBufferMin: 20,
    included: ['Two burners', 'Mixer-grinder', 'Kadai and pans', 'Crockery for 6'],
    rules: ['Vegetarian cooking only — café policy', 'No pressure cooker on site', 'Café closes at 10 pm'],
    blurb: "A café kitchen rented out in the dead hours between lunch and the evening rush. Good gear, but vegetarian only and no cooker.",
    photo: '/images/kitchen-greenleaf.svg',
    photoCredit: 'Original Cookspace illustration.',
    operator: {
      type: "Vegetarian café",
      ownService: "Breakfast and lunch until 2:30 pm, evening snacks from 6 pm",
      idleWindow: "3 – 6 pm",
      why: "Three quiet hours a day with staff already on shift. The owner would rather earn from them than switch the kitchen off.",
      licence: "Operates under its own FSSAI licence (fictional)",
    },
    slots: [
      slot('gl-d1-a', 1, at(15), 120, 550),
      slot('gl-d2-a', 2, at(15), 120, 550),
      slot('gl-d2-b', 2, at(18), 120, 600, true),
      slot('gl-d3-a', 3, at(15, 30), 120, 550),
    ],
  },
  {
    id: 'saffron-culinary-lab',
    name: 'Saffron Culinary Lab',
    campusId: 'nandipur',
    kind: 'culinary-school',
    address: 'Saffron Institute of Hotel Management, Ring Road, Nandipur (demo address)',
    distanceKm: 3.6,
    walkMin: 45,
    capacity: 12,
    burners: 4,
    equipment: ['burner', 'kadai', 'pressure_cooker', 'large_pan', 'utensils', 'fridge', 'mixer', 'oven'],
    nonVegAllowed: true,
    cleanupBufferMin: 30,
    included: [
      'Four-burner range and an oven',
      'Two pressure cookers',
      'Full pan and utensil set',
      'Chef supervision on request',
      'Housekeeping handles cleanup',
    ],
    rules: ['Closed footwear required', 'Student ID at the desk', 'Supervisor present for the whole slot'],
    blurb: "A hotel-management teaching kitchen rented outside class hours. Everything works and nothing is missing — you pay for that.",
    photo: '/images/kitchen-saffron.svg',
    photoCredit: 'Original Cookspace illustration.',
    operator: {
      type: "Teaching kitchen",
      ownService: "Classes 9 am – 4 pm on weekdays",
      idleWindow: "Evenings and Saturday mornings",
      why: "The institute recovers part of the lab's running cost and its trainee supervisors get real hours.",
      licence: "Institutional kitchen, inspected with the institute (fictional)",
    },
    slots: [
      slot('sf-d1-a', 1, at(17), 180, 1500),
      slot('sf-d2-a', 2, at(17), 180, 1500),
      slot('sf-d2-b', 2, at(10), 180, 1350),
      slot('sf-d4-a', 4, at(17), 180, 1500),
    ],
  },
  {
    id: 'krishi-bhavan-shared',
    name: 'Krishi Bhavan Shared Kitchen',
    campusId: 'kesarpur',
    kind: 'community',
    address: 'Krishi Bhavan, Kesarpur Road, 11 km from campus gate (demo address)',
    distanceKm: 11.4,
    walkMin: 0,
    capacity: 10,
    burners: 2,
    equipment: ['burner', 'kadai', 'pressure_cooker', 'utensils'],
    nonVegAllowed: true,
    cleanupBufferMin: 30,
    included: ['Two LPG burners', 'Pressure cooker', 'Large vessels', 'Well water, no RO'],
    rules: ['Bring your own ingredients — no grocery delivery here', 'Caretaker locks up at 9 pm', 'Shared bus or auto: ~35 min each way'],
    blurb: "A panchayat function kitchen used a few days a month. Big, cheap and far — budget 35 minutes each way and carry everything in.",
    photo: '/images/kitchen-krishi.svg',
    photoCredit: 'Original Cookspace illustration.',
    operator: {
      type: "Community function kitchen",
      ownService: "Weddings and village functions, a few days a month",
      idleWindow: "Most afternoons",
      why: "The caretaker committee charges a small fee that goes into upkeep of the hall.",
      licence: "Panchayat-run facility (fictional)",
    },
    slots: [
      slot('kb-d1-a', 1, at(16), 180, 400),
      slot('kb-d2-a', 2, at(16), 180, 400),
      slot('kb-d3-a', 3, at(11), 240, 500),
    ],
  },
  {
    id: 'vidya-niketan-canteen',
    name: 'Vidya Niketan Canteen Kitchen',
    campusId: 'kesarpur',
    kind: 'campus-partner',
    address: 'Canteen block, Kesarpur Agri Campus (demo address)',
    distanceKm: 0.8,
    walkMin: 10,
    capacity: 6,
    burners: 2,
    equipment: ['burner', 'kadai', 'utensils'],
    nonVegAllowed: false,
    cleanupBufferMin: 20,
    included: ['Two burners after canteen hours', 'Kadai and two pots', 'Steel plates for 6'],
    rules: ['Vegetarian only — canteen is a shared facility', 'Two evening slots a week in the demo data', 'Caretaker signs you in'],
    blurb: "The campus canteen kitchen after it shuts for the day. Close enough to walk, but vegetarian only, no cooker, and very few slots.",
    photo: '/images/kitchen-vidya.svg',
    photoCredit: 'Original Cookspace illustration.',
    operator: {
      type: "College canteen",
      ownService: "Breakfast to 5 pm on class days",
      idleWindow: "Two evenings a week",
      why: "The canteen contractor earns a little extra, and students cook on campus instead of on hostel hot plates.",
      licence: "Covered by the canteen contractor's FSSAI licence (fictional)",
    },
    partnerPricing: {
      label: 'Illustrative pilot rate',
      note: 'A low partner rate is what a first pilot would likely need. Hypothetical, not agreed.',
    },
    slots: [
      slot('vn-d2-a', 2, at(18, 30), 90, 250),
      slot('vn-d4-a', 4, at(18, 30), 90, 250),
    ],
  },
];

const BY_ID = new Map(KITCHENS.map((k) => [k.id, k]));
export function getKitchen(id: string): Kitchen | undefined {
  return BY_ID.get(id);
}
export function kitchensForCampus(campusId: string): Kitchen[] {
  return KITCHENS.filter((k) => k.campusId === campusId);
}
export function findSlot(kitchenId: string, slotId: string) {
  return getKitchen(kitchenId)?.slots.find((s) => s.id === slotId);
}
