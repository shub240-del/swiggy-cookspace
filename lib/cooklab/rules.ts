import { recipeOrThrow } from '@/data/recipes';
import type { EquipmentId, FlavourProfile, LabDelta, Unit } from '@/lib/types';

export interface LabEffect {
  flavour?: Partial<FlavourProfile>;
  minutes?: number;
  /** Extra quantity of an existing recipe ingredient, keyed by ingredient id. */
  extraQty?: Record<string, number>;
  /** Something the recipe did not have at all. */
  add?: { catalogueId: string; label: string; qty: number; unit: Unit };
  equipment?: EquipmentId[];
  sequential?: boolean;
}

export interface LabChoice {
  id: string;
  label: string;
  kind: 'ingredient' | 'technique';
  blurb: string;
  /** What this does, in plain language, shown after it is applied. */
  consequence: string;
  effect: LabEffect;
  /** Mutually exclusive within the stage. */
  exclusiveGroup?: string;
  dietaryNote?: string;
}

export interface LabStage {
  stageId: string;
  choices: LabChoice[];
}

/** Starting flavour reading for each dish, before any Cook Lab choices. */
export const BASE_FLAVOUR: Record<string, FlavourProfile> = {
  'chicken-curry-rice': { heat: 4, richness: 4, tang: 3, roasted: 3 },
  'kala-mutton': { heat: 5, richness: 6, tang: 2, roasted: 7 },
  dalma: { heat: 2, richness: 3, tang: 2, roasted: 3 },
  'chole-jeera-rice': { heat: 4, richness: 4, tang: 4, roasted: 3 },
  'sambar-rice': { heat: 3, richness: 2, tang: 6, roasted: 2 },
  poha: { heat: 2, richness: 2, tang: 4, roasted: 2 },
};

/**
 * Per-recipe calibration. The same idea (more chilli, more roasting) is worth
 * a different amount in each dish, so a single ingredient does not produce an
 * identical effect everywhere.
 */
export const LAB_RULES: Record<string, LabStage[]> = {
  'chicken-curry-rice': [
    {
      stageId: 'bhuna',
      choices: [
        {
          id: 'deep-brown-onions',
          label: 'Take the onions properly dark',
          kind: 'technique',
          blurb: 'Six more minutes on a medium flame until the onions go past golden.',
          consequence: 'Deeper colour and a rounder base. Costs you six minutes of slot time.',
          effect: { flavour: { roasted: 2, richness: 1 }, minutes: 6 },
          exclusiveGroup: 'onion',
        },
        {
          id: 'quick-onions',
          label: 'Rush the onions',
          kind: 'technique',
          blurb: 'Pale onions, three minutes saved.',
          consequence: 'Thinner, sharper gravy. Saves three minutes and tastes like it.',
          effect: { flavour: { roasted: -1, richness: -1 }, minutes: -3 },
          exclusiveGroup: 'onion',
        },
      ],
    },
    {
      stageId: 'sear',
      choices: [
        {
          id: 'extra-chilli',
          label: 'Three more green chillies',
          kind: 'ingredient',
          blurb: 'Slit and thrown in with the chicken.',
          consequence: 'Noticeably hotter. Pushes the chilli quantity past one pack, so the basket moves.',
          effect: { flavour: { heat: 3 }, extraQty: { 'green-chilli': 45 } },
        },
        {
          id: 'toast-spices',
          label: 'Toast the powders first',
          kind: 'technique',
          blurb: 'Dry pan, thirty seconds, then into the gravy.',
          consequence: 'Adds a roasted edge the basic version does not have. Four minutes more.',
          effect: { flavour: { roasted: 2, heat: 1 }, minutes: 4 },
        },
      ],
    },
    {
      stageId: 'simmer',
      choices: [
        {
          id: 'curd-finish',
          label: 'Finish with curd',
          kind: 'ingredient',
          blurb: 'Whisked curd folded in off the heat.',
          consequence: 'Rounder and milder, slightly tangy. Adds a 200 g curd pack to the basket.',
          effect: { flavour: { richness: 3, tang: 1, heat: -1 }, add: { catalogueId: 'curd', label: 'Curd', qty: 150, unit: 'g' } },
          exclusiveGroup: 'body',
          dietaryNote: 'Contains dairy — check with anyone avoiding it.',
        },
        {
          id: 'coconut-body',
          label: 'Ground roasted coconut',
          kind: 'ingredient',
          blurb: 'Dry coconut roasted and ground into the gravy.',
          consequence: 'Thicker and nuttier — closer to a coastal style than a plain home curry. Adds dry coconut.',
          effect: {
            flavour: { richness: 2, roasted: 2 },
            minutes: 5,
            add: { catalogueId: 'dry-coconut', label: 'Dry coconut', qty: 60, unit: 'g' },
            equipment: ['mixer'],
          },
          exclusiveGroup: 'body',
          dietaryNote: 'Coconut is a common allergen for some people — worth asking the group.',
        },
        {
          id: 'thin-gravy',
          label: 'Keep the gravy thin',
          kind: 'technique',
          blurb: 'More water, shorter simmer.',
          consequence: 'Lighter and faster, less body. Five minutes back in your pocket.',
          effect: { flavour: { richness: -2 }, minutes: -5 },
          exclusiveGroup: 'body',
        },
      ],
    },
    {
      stageId: 'rice',
      choices: [
        {
          id: 'sequential-cooking',
          label: 'One burner, one pot at a time',
          kind: 'technique',
          blurb: 'Rice first, then the curry — the way it goes in most hostel kitchens.',
          consequence: 'Adds the rice time to the total instead of hiding it. This is what breaks short slots.',
          effect: { sequential: true },
        },
      ],
    },
  ],

  'kala-mutton': [
    {
      stageId: 'roast',
      choices: [
        {
          id: 'dark-roast-coconut',
          label: 'Roast the coconut until it is almost too dark',
          kind: 'technique',
          blurb: 'The line between black masala and burnt masala.',
          consequence: 'This is where the dish gets its name. Five minutes more and a much heavier roasted note.',
          effect: { flavour: { roasted: 3, richness: 1 }, minutes: 5 },
          exclusiveGroup: 'roast',
        },
        {
          id: 'skip-roast',
          label: 'Skip the dry roasting',
          kind: 'technique',
          blurb: 'Coconut and masala straight into the pan.',
          consequence: 'Six minutes faster, and honestly not kala mutton any more — the colour stays red.',
          effect: { flavour: { roasted: -4 }, minutes: -6 },
          exclusiveGroup: 'roast',
        },
      ],
    },
    {
      stageId: 'bhuna',
      choices: [
        {
          id: 'extra-kala-masala',
          label: 'A heavier hand with the kala masala',
          kind: 'ingredient',
          blurb: 'Another 24 g across the pot.',
          consequence: 'Hotter and much more roasted. Needs a second masala pack, so the basket jumps.',
          effect: { flavour: { heat: 2, roasted: 2 }, extraQty: { 'kala-masala': 60 } },
        },
        {
          id: 'tomato-in-bhuna',
          label: 'Add tomato to the bhuna',
          kind: 'ingredient',
          blurb: 'Not traditional in every household version, but common.',
          consequence: 'Brighter and tangier, slightly thinner. Adds tomato to the basket.',
          effect: {
            flavour: { tang: 3, richness: -1 },
            minutes: 4,
            add: { catalogueId: 'tomato', label: 'Tomato', qty: 250, unit: 'g' },
          },
        },
      ],
    },
    {
      stageId: 'pressure',
      choices: [
        {
          id: 'long-pressure',
          label: 'Two extra whistles',
          kind: 'technique',
          blurb: 'Softer mutton, more collapsed gravy.',
          consequence: 'Twelve minutes more. Worth it for older meat, and it can push you past a tight slot.',
          effect: { flavour: { richness: 1 }, minutes: 12 },
          exclusiveGroup: 'tenderise',
        },
        {
          id: 'open-pot',
          label: 'No cooker — open pot instead',
          kind: 'technique',
          blurb: 'The way it is done when the cooker is missing.',
          consequence: 'Adds thirty minutes and forces everything to run in sequence. Most slots will not take this.',
          effect: { minutes: 30, sequential: true },
          exclusiveGroup: 'tenderise',
        },
      ],
    },
    {
      stageId: 'reduce',
      choices: [
        {
          id: 'kokum-finish',
          label: 'Finish with kokum',
          kind: 'ingredient',
          blurb: 'Dried kokum for a fruity sourness.',
          consequence: 'Sharper finish. Kokum has no price in the demo catalogue, so the basket shows it as unpriced.',
          effect: { flavour: { tang: 3 }, extraQty: { kokum: 6 } },
        },
      ],
    },
  ],

  dalma: [
    {
      stageId: 'temper',
      choices: [
        {
          id: 'ghee-heavy',
          label: 'Double the ghee in the tempering',
          kind: 'ingredient',
          blurb: 'Panch phoron popped in a generous spoon of ghee.',
          consequence: 'Rounder and nuttier. Adds ghee to the basket — and ghee is the expensive line here.',
          effect: { flavour: { richness: 3, roasted: 1 }, extraQty: { ghee: 50 } },
          dietaryNote: 'Ghee is dairy — swap to oil to keep this vegan.',
        },
        {
          id: 'oil-temper',
          label: 'Oil instead of ghee',
          kind: 'ingredient',
          blurb: 'Keeps the dish vegan.',
          consequence: 'Vegan, cheaper, and flatter. The panch phoron has to do all the work.',
          effect: { flavour: { richness: -2 }, extraQty: { ghee: -40 } },
        },
      ],
    },
    {
      stageId: 'cook',
      choices: [
        {
          id: 'more-veg',
          label: 'More pumpkin, fewer lentils',
          kind: 'ingredient',
          blurb: 'Pumpkin-forward, the way some households make it.',
          consequence: 'Sweeter and lighter. Cheap change — pumpkin is the least expensive thing in the basket.',
          effect: { flavour: { richness: -1, tang: -1 }, extraQty: { pumpkin: 200, 'toor-dal': -60 } },
        },
      ],
    },
  ],

  'chole-jeera-rice': [
    {
      stageId: 'masala',
      choices: [
        {
          id: 'dark-chole',
          label: 'Cook the masala down until it is dark',
          kind: 'technique',
          blurb: 'Patience until the oil separates properly.',
          consequence: 'Dhaba-style depth. Eight minutes more on the clock.',
          effect: { flavour: { roasted: 2, richness: 1 }, minutes: 8 },
        },
        {
          id: 'extra-tang',
          label: 'More lemon at the end',
          kind: 'ingredient',
          blurb: 'Half a lemon over the finished chole.',
          consequence: 'Sharper and fresher. Adds a lemon or two to the basket.',
          effect: { flavour: { tang: 3 }, extraQty: { lemon: 1.5 } },
        },
      ],
    },
    {
      stageId: 'finish',
      choices: [
        {
          id: 'mash-chana',
          label: 'Mash a bigger handful of chana',
          kind: 'technique',
          blurb: 'Thickens the gravy without any cream.',
          consequence: 'Thicker, with no extra cost. Three minutes.',
          effect: { flavour: { richness: 2 }, minutes: 3 },
        },
      ],
    },
  ],

  'sambar-rice': [
    {
      stageId: 'simmer',
      choices: [
        {
          id: 'more-tamarind',
          label: 'A stronger tamarind extract',
          kind: 'ingredient',
          blurb: 'Double the pulp, soaked longer.',
          consequence: 'Much sharper — this is the knob that defines sambar. Adds tamarind.',
          effect: { flavour: { tang: 3 }, extraQty: { tamarind: 30 } },
        },
        {
          id: 'extra-powder',
          label: 'Extra sambar powder',
          kind: 'ingredient',
          blurb: 'Another spoon into the simmer.',
          consequence: 'Hotter and more aromatic. Pushes the powder past one pack.',
          effect: { flavour: { heat: 2, roasted: 1 }, extraQty: { 'sambar-powder': 50 } },
        },
      ],
    },
    {
      stageId: 'temper',
      choices: [
        {
          id: 'ghee-temper',
          label: 'Temper in ghee',
          kind: 'ingredient',
          blurb: 'Instead of oil.',
          consequence: 'Richer finish. Adds a ghee pack, which is a real jump for a cheap dish.',
          effect: {
            flavour: { richness: 3 },
            add: { catalogueId: 'ghee', label: 'Ghee', qty: 60, unit: 'ml' },
          },
          dietaryNote: 'Ghee is dairy.',
        },
      ],
    },
  ],

  poha: [
    {
      stageId: 'temper',
      choices: [
        {
          id: 'more-peanuts',
          label: 'A proper handful of peanuts',
          kind: 'ingredient',
          blurb: 'Fried separately so they stay crisp.',
          consequence: 'Crunchier and nuttier. Peanuts go past one pack.',
          effect: { flavour: { roasted: 2, richness: 1 }, extraQty: { 'peanuts-raw': 150 } },
          dietaryNote: 'Peanut allergy is common — ask before you commit.',
        },
        {
          id: 'indori-style',
          label: 'Indori style — sweeter, with sev',
          kind: 'ingredient',
          blurb: 'More sugar, sev on top.',
          consequence: 'Sweeter and milder, a different regional style. Adds sev to the basket.',
          effect: {
            flavour: { tang: -1, heat: -1 },
            add: { catalogueId: 'sev-thin', label: 'Sev', qty: 60, unit: 'g' },
          },
        },
      ],
    },
    {
      stageId: 'cook',
      choices: [
        {
          id: 'longer-steam',
          label: 'Steam it a little longer',
          kind: 'technique',
          blurb: 'Lid on, lowest flame.',
          consequence: 'Softer and more even. Four minutes, no cost.',
          effect: { minutes: 4, flavour: { richness: 1 } },
        },
      ],
    },
  ],
};

export function labStagesFor(recipeId: string): LabStage[] {
  return LAB_RULES[recipeId] ?? [];
}

export function labChoice(recipeId: string, choiceId: string): LabChoice | undefined {
  for (const stage of labStagesFor(recipeId)) {
    const found = stage.choices.find((c) => c.id === choiceId);
    if (found) return found;
  }
  return undefined;
}

const clampFlavour = (n: number) => Math.max(0, Math.min(10, Math.round(n * 10) / 10));

/** Fold a set of Cook Lab choices into a single delta the plan can carry. */
export function buildLabDelta(recipeId: string, choiceIds: string[]): LabDelta {
  const recipe = recipeOrThrow(recipeId);
  const base = BASE_FLAVOUR[recipeId] ?? { heat: 3, richness: 3, tang: 3, roasted: 3 };
  const flavour: FlavourProfile = { ...base };
  const extraQty: Record<string, number> = {};
  const added: LabDelta['addedIngredients'] = [];
  const addedEquipment: LabDelta['addedEquipment'] = [];
  const notes: string[] = [];
  let extraMinutes = 0;
  let sequential = false;

  for (const id of choiceIds) {
    const choice = labChoice(recipeId, id);
    if (!choice) continue;
    const e = choice.effect;
    if (e.flavour) {
      for (const k of Object.keys(e.flavour) as (keyof FlavourProfile)[]) {
        flavour[k] = clampFlavour(flavour[k] + (e.flavour[k] ?? 0));
      }
    }
    extraMinutes += e.minutes ?? 0;
    if (e.extraQty) {
      for (const [ingId, qty] of Object.entries(e.extraQty)) {
        extraQty[ingId] = (extraQty[ingId] ?? 0) + qty;
      }
    }
    if (e.add) {
      const existing = recipe.ingredients.find((i) => i.catalogueId === e.add!.catalogueId);
      if (existing) {
        extraQty[existing.id] = (extraQty[existing.id] ?? 0) + e.add.qty;
      } else {
        const dup = added.find((a) => a.catalogueId === e.add!.catalogueId);
        if (dup) dup.qty += e.add.qty;
        else added.push({ ...e.add });
      }
    }
    e.equipment?.forEach((eq) => {
      if (!addedEquipment.includes(eq)) addedEquipment.push(eq);
    });
    if (e.sequential) sequential = true;
    notes.push(`${choice.label} — ${choice.consequence}`);
    if (choice.dietaryNote) notes.push(choice.dietaryNote);
  }

  return {
    recipeId,
    extraMinutes,
    flavour,
    extraQty,
    addedIngredients: added,
    addedEquipment,
    sequential,
    notes,
    choiceIds: [...choiceIds],
  };
}

/** Choices in the same exclusive group replace each other. */
export function toggleChoice(recipeId: string, current: string[], choiceId: string): string[] {
  const choice = labChoice(recipeId, choiceId);
  if (!choice) return current;
  if (current.includes(choiceId)) return current.filter((c) => c !== choiceId);
  let next = [...current, choiceId];
  if (choice.exclusiveGroup) {
    next = next.filter((id) => {
      if (id === choiceId) return true;
      const other = labChoice(recipeId, id);
      return other?.exclusiveGroup !== choice.exclusiveGroup;
    });
  }
  return next;
}

export const FLAVOUR_LABELS: { key: keyof FlavourProfile; label: string }[] = [
  { key: 'heat', label: 'Heat' },
  { key: 'richness', label: 'Richness' },
  { key: 'tang', label: 'Tang' },
  { key: 'roasted', label: 'Roasted notes' },
];
