import { recipeOrThrow } from '@/data/recipes';
import { defaultChoice } from '@/lib/pricing/quote';
import { rupees } from '@/lib/money';
import type { GroupMember, Plan } from '@/lib/types';

export interface Scenario {
  id: string;
  title: string;
  kicker: string;
  summary: string;
  expect: string;
  plan: Plan;
}

function members(names: string[]): GroupMember[] {
  return names.map((name, i) => ({
    id: `m${i + 1}`,
    name,
    rsvp: i === 0 ? 'in' : i < 5 ? 'in' : 'in',
    claims: [],
    organizer: i === 0,
  }));
}

const CREW = ['Shreya', 'Imran', 'Nikhil', 'Divya', 'Rohit', 'Tara'];

export function basePlan(recipeId: string, overrides: Partial<Plan> = {}): Plan {
  const recipe = recipeOrThrow(recipeId);
  const choices = Object.fromEntries(
    recipe.ingredients.map((i) => [i.id, defaultChoice(i.role, i.commonlyOwned)]),
  );
  return {
    recipeId,
    servings: 6,
    campusId: 'nandipur',
    perPersonBudgetPaise: rupees(250),
    choices,
    qtyOverrides: {},
    members: members(CREW),
    selectedKitchenId: null,
    selectedSlotId: null,
    burnerConstraint: null,
    labDelta: null,
    mode: 'guided',
    notes: '',
    history: [],
    estimated: false,
    source: 'demo-planner',
    ...overrides,
  };
}

export function blankPlan(): Plan {
  return basePlan('chicken-curry-rice', {
    mode: 'blank',
    members: members(CREW.slice(0, 4)),
    servings: 4,
    selectedKitchenId: null,
    selectedSlotId: null,
  });
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'hero',
    title: 'Dinner for six, one burner in the way',
    kicker: 'The main demo',
    summary:
      'Six friends, chicken curry and rice, ₹250 a head, rice and spices already in the room. The nearest kitchen is picked by default and cannot take the plan.',
    expect:
      'Hostel Lane fails on burners and slot length. Two working alternatives appear: move venue, or keep the slot and change the dish.',
    plan: basePlan('chicken-curry-rice', {
      selectedKitchenId: 'hostel-lane-community',
      selectedSlotId: 'hl-d1-a',
    }),
  },
  {
    id: 'good-match',
    title: 'A clean match',
    kicker: 'Happy path',
    summary: 'The same dinner, already pointed at the campus-partner kitchen with a long enough slot.',
    expect: 'Fits your plan, about ₹192 a head, straight into the booking stepper.',
    plan: basePlan('chicken-curry-rice', {
      selectedKitchenId: 'chaithanya-mess-annexe',
      selectedSlotId: 'ch-d1-b',
    }),
  },
  {
    id: 'tight-budget',
    title: 'Over budget by a real amount',
    kicker: 'Budget pressure',
    summary: 'The same six people, but the budget is ₹150 a head and the teaching kitchen is selected.',
    expect:
      'The venue is physically fine and still fails on money. The shortfall is shown as a number with ways to close it.',
    plan: basePlan('chicken-curry-rice', {
      perPersonBudgetPaise: rupees(150),
      selectedKitchenId: 'saffron-culinary-lab',
      selectedSlotId: 'sf-d1-a',
    }),
  },
  {
    id: 'semi-rural',
    title: 'Semi-rural campus, nothing gets delivered',
    kicker: 'Bring your own',
    summary: 'Kesarpur campus, Dalma for six. The close venue is vegetarian with no cooker; the one with a cooker is 11 km out.',
    expect: 'The basket is disabled, the plan switches to bring-your-own, and the booking still completes.',
    plan: basePlan('dalma', {
      campusId: 'kesarpur',
      perPersonBudgetPaise: rupees(200),
      selectedKitchenId: 'krishi-bhavan-shared',
      selectedSlotId: 'kb-d1-a',
    }),
  },
  {
    id: 'kala-mutton',
    title: 'Kala Mutton in the Cook Lab',
    kicker: 'Regional cooking',
    summary: 'A Maharashtra-inspired black masala mutton at the teaching kitchen, with the deepest Cook Lab rules.',
    expect: 'Roasting, coconut and chilli choices move flavour, time and cost, and can be applied back to the plan.',
    plan: basePlan('kala-mutton', {
      perPersonBudgetPaise: rupees(400),
      selectedKitchenId: 'saffron-culinary-lab',
      selectedSlotId: 'sf-d2-a',
    }),
  },
];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
