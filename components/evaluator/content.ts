/** Evaluator copy kept out of the component so it reads as a document. */

export const CASE_SECTIONS = [
  {
    id: 'campus-insight',
    heading: 'Campus Insight',
    title: 'Who has this problem and what they do today',
    body: [
      'Groups of four to six students living in hostels or PGs, who want to cook a proper meal together and have no kitchen they are allowed to use at that scale. The demo is set on a fictional small-town campus, with a semi-rural campus preset to show what changes when venues are farther away and grocery delivery does not reach.',
      'What they do today: cook something minimal on a kettle or a hidden induction plate, use a friend\'s flat if someone has one, or give up and order in. The decision usually dies in the group chat, not at the stove — because finding a venue is only the first of four decisions, and the other three are about equipment, quantities and money.',
    ],
    pending: [
      'How often a group actually wants to cook together, rather than saying they do',
      'Whether students will pay a real venue price rather than only a token one',
      'What a workable slot length and time of day looks like on a real campus',
      'Whether warden, mess or canteen rules allow outside groups at all',
    ],
  },
  {
    id: 'proposed-solution',
    heading: 'Proposed Solution',
    title: 'Match a real cooking plan to a kitchen, a slot and a budget',
    body: [
      'Cookspace is proposed as an in-app entry point — "Find a kitchen near me" — that leads into a planner. The student describes the meal, or picks a venue and asks what the group can cook there. Both paths converge.',
      'The planner produces scaled quantities, a timeline that accounts for how many burners are available, an equipment list, and an itemised cost. A deterministic matcher then checks that plan against every venue and slot: capacity, equipment, venue policy, cooking time plus the venue\'s cleanup buffer, slot availability, and per-head budget. Groceries are optional throughout — a group can bring everything and still book.',
    ],
    pending: [],
  },
  {
    id: 'user-journey',
    heading: 'User Journey',
    title: 'Six friends, one burner, and a decision to make',
    body: [
      'The guided scenario is deliberately a failure first. Six students pick chicken curry and rice at ₹250 a head. The nearest kitchen is forty seconds from the hostel and has one burner and a one-hour slot. The matcher says no, and says why: two burners needed, and about 95 minutes required against a 60-minute slot.',
      'From there the product offers two routes that both actually work — keep the dish and move to the campus-partner kitchen, or keep the short slot and cook poha instead. Choosing either one updates the plan, the basket, the matching results and the price. The group then marks rice and spices as already owned, assigns a couple of items to friends, books the slot with a clearly simulated payment, and gets a check-in code.',
    ],
    pending: [],
  },
  {
    id: 'business-impact',
    heading: 'Business Impact',
    title: 'Two revenue hypotheses, neither proven',
    body: [
      'First, a booking take-rate on a kitchen slot. Second, an incremental Instamart basket attached to a planned group cook — quantity-aware, tied to a specific hour.',
      'The grocery occasion is the more interesting one and the less certain one: a planned cook basket may simply substitute an order the group would have placed anyway. That is the first thing a pilot has to measure, and it is why the attach-rate figure below is written as an assumption rather than a projection.',
    ],
    pending: [],
  },
  {
    id: 'execution-plan',
    heading: 'Execution Plan',
    title: 'One catchment, one venue, a handful of slots',
    body: [
      'Start with a single hostel cluster and one partner venue — a culinary teaching space or a campus-approved mess annexe — offering a few evening slots a week. Run it manually: verify the equipment in person, agree cleanup, sit in on the first few bookings.',
      'Expand only once the same group books twice at a real price. Everything in this prototype that would need an operations team — venue onboarding, cleanup verification, support when a group turns up and the gas is off — is listed as a dependency rather than assumed away.',
    ],
    pending: [],
  },
] as const;

export const PILOT_DEPENDENCIES = [
  'Venue equipment verified in person, not from a listing',
  'Who owns cleanup, and whether the slot price covers it',
  'Kitchen rules: non-veg, late hours, outside groups, ID requirements',
  'Real slot availability around canteen and mess operations',
  'Support cover for the hour a booking is live',
  'Student willingness to pay the price the venue actually needs',
];

export const METRICS = [
  { label: 'Plan-to-booking conversion', why: 'Whether the planner is useful or just interesting.' },
  { label: 'Paid bookings per week', why: 'The only number that shows real intent.' },
  { label: 'Repeat paid bookings', why: 'One cook is a novelty; the second is a habit.' },
  { label: 'Contribution per slot', why: 'Price minus venue payout minus cleanup and support.' },
  { label: 'Venue utilisation', why: 'Whether a venue would keep offering slots.' },
  { label: 'Grocery attachment rate', why: 'How often a booking carries a basket at all.' },
  { label: 'Cancellation rate', why: 'Groups falling apart is the obvious failure mode.' },
  { label: 'Match accuracy', why: 'How often a venue the matcher approved actually worked on the night.' },
];

export const RESEARCH_CHECKLIST = [
  { item: 'Student interviews on cooking together', status: 'Campus validation pending' },
  { item: 'Willingness to pay at a real slot price', status: 'Campus validation pending' },
  { item: 'Venue conversations about slots and rules', status: 'Campus validation pending' },
  { item: 'Observed group-cook frequency', status: 'Campus validation pending' },
  { item: 'Grocery substitution vs incremental basket', status: 'Campus validation pending' },
  { item: 'Warden / mess policy on outside groups', status: 'Campus validation pending' },
];

export const RESEARCH_PROMPTS = [
  'Walk me through the last time your group cooked together. What went wrong?',
  'When you decided not to cook, what made you stop?',
  'What would you expect to pay, each, for two hours in a kitchen that has everything?',
  'Who usually pays, and how does the money get settled afterwards?',
  'Show me where you would cook for six people right now.',
];

export const BUSINESS_MODEL = {
  assumptions: [
    'Student-facing slot price: ₹700 for a 150-minute slot (the demo price at the campus-partner venue)',
    'Venue payout: ₹500 per slot',
    'Cleaning and on-call support: ₹120 per slot',
    'Disclosed booking fee: ₹29 per booking',
  ],
  rows: [
    { label: 'Student pays for the slot', value: 700 },
    { label: 'Disclosed booking fee', value: 29 },
    { label: 'Venue payout', value: -500 },
    { label: 'Cleaning and support', value: -120 },
  ],
  note:
    'Contribution per slot on these assumptions is ₹109. At six people that is about ₹18 a head of platform contribution on a roughly ₹186-a-head evening (guided scenario, 5 Dec 2026 grocery prices). Grocery value is deliberately excluded from this table — attach rate is unknown, so including it would turn an assumption into a forecast.',
};

export const WALKTHROUGH = [
  { t: '0:00', say: 'Six friends want to cook chicken curry for ₹250 a head. The nearest kitchen has one burner.', click: 'Open /evaluator, press "Dinner for six, one burner in the way"' },
  { t: '0:12', say: 'The matcher rejects the nearest venue and says exactly why — burners and slot length, not a vague error.', click: 'Point at the red reasons in the Kitchen match panel' },
  { t: '0:25', say: 'Two real ways out. Keep the dish and move, or keep the slot and change the menu.', click: 'Press "Switch to Poha", then Undo, then "Switch venue"' },
  { t: '0:45', say: 'Rice and spices are already in the room, so they leave the amount due but stay on the checklist.', click: 'In Ingredients, set Rice to "Have" and watch the subtotal move' },
  { t: '1:00', say: 'The split is part of the booking, not an afterthought.', click: 'Set one person to "Out" and watch per-head and the shares recompute' },
  { t: '1:15', say: 'Booking carries the full lifecycle, including a failure.', click: 'Review and book → Hold this slot → set outcome to Failure → Pay → Retry with Success' },
  { t: '1:35', say: 'And the Cook Lab is where the food gets interesting — choices move flavour, time and cost.', click: 'Open the Cook Lab for this booking → apply "Three more green chillies" and "Toast the powders first"' },
  { t: '1:50', say: 'Applying that against a confirmed booking is a proposal, not a silent change.', click: 'Press "Propose this to the booking", then open the booking' },
];
