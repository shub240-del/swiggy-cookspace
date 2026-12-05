/** Shared domain types for Cookspace. All money is integer paise. */

export type Paise = number;

export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'piece' | 'tsp' | 'tbsp';

export type EquipmentId =
  | 'burner'
  | 'pressure_cooker'
  | 'large_pan'
  | 'kadai'
  | 'fridge'
  | 'utensils'
  | 'mixer'
  | 'oven';

export type DietTag = 'veg' | 'non-veg' | 'egg' | 'contains-dairy' | 'vegan-adaptable' | 'gluten-aware';

export type SourceMode = 'demo-catalogue' | 'live-mcp';

/* ------------------------------------------------------------------ catalogue */

export interface CatalogueItem {
  id: string;
  name: string;
  /** Unit the recipe measures this item in. */
  unit: Unit;
  /** Purchasable pack size expressed in `unit`. */
  packSize: number;
  packPricePaise: Paise;
  category: 'produce' | 'protein' | 'staple' | 'spice' | 'dairy' | 'oil' | 'other';
  /** When false the catalogue has no price for it and the UI must say so. */
  priced: boolean;
  source: SourceMode;
  /**
   * When set, the pack price is derived from the Department of Consumer
   * Affairs all-India average retail price on `asOf` (₹ per kg or litre).
   * Items without it are estimates.
   */
  govRef?: { perUnitRupees: number; per: 'kg' | 'litre'; commodity: string; asOf: string };
  /** Items some campuses simply cannot get. */
  unavailableInCampuses?: string[];
}

/* -------------------------------------------------------------------- recipes */

export type IngredientRole = 'core' | 'spice' | 'optional' | 'garnish';

export interface RecipeIngredient {
  /** Stable id within the recipe. */
  id: string;
  catalogueId: string;
  label: string;
  /** Quantity for ONE serving, in the catalogue item's unit. */
  perServing: number;
  unit: Unit;
  role: IngredientRole;
  /** Pantry staples students usually already own. */
  commonlyOwned?: boolean;
  substitutions?: { label: string; note: string }[];
}

export interface RecipeStage {
  id: string;
  title: string;
  /** Minutes at the base serving count. */
  minutes: number;
  /** Equipment occupied during this stage. */
  uses: EquipmentId[];
  /** Can this stage run at the same time as the previous one? */
  parallelisable: boolean;
  blurb: string;
}

export interface Recipe {
  id: string;
  name: string;
  region: string;
  regionNote: string;
  cultural: string;
  servingsBase: number;
  dietTags: DietTag[];
  difficulty: 'easy' | 'medium' | 'involved';
  prepMin: number;
  cookMin: number;
  /** Minutes that do not scale with servings (searing batches etc. do). */
  fixedMin: number;
  requiredEquipment: EquipmentId[];
  optionalEquipment: EquipmentId[];
  minBurners: number;
  techniqueNotes: string[];
  steps: string[];
  ingredients: RecipeIngredient[];
  stages: RecipeStage[];
  /** Cook Lab depth: 'rich' recipes have per-recipe calibrated rules. */
  labDepth: 'rich' | 'standard';
  heroImage: string;
  /** Honest labelling for the image asset. */
  imageCredit: string;
  estimate?: boolean;
}

/* ------------------------------------------------------------------- kitchens */

export interface KitchenSlotTemplate {
  id: string;
  /** Days ahead of the demo base day. */
  dayOffset: number;
  /** Minutes from midnight, IST. */
  startMin: number;
  durationMin: number;
  pricePaise: Paise;
  /** Pre-seeded as taken so the explorer has honest unavailability. */
  preBooked?: boolean;
}

export interface Kitchen {
  id: string;
  name: string;
  campusId: string;
  kind: 'community' | 'cafe-kitchen' | 'campus-partner' | 'culinary-school';
  address: string;
  distanceKm: number;
  walkMin: number;
  capacity: number;
  burners: number;
  equipment: EquipmentId[];
  nonVegAllowed: boolean;
  /** Minutes the venue needs for cleanup inside the booked slot. */
  cleanupBufferMin: number;
  included: string[];
  rules: string[];
  slots: KitchenSlotTemplate[];
  photo: string;
  photoCredit: string;
  blurb: string;
  partnerPricing?: { label: string; note: string };
  /** Who runs the kitchen day to day and why they rent its idle hours. */
  operator?: KitchenOperator;
}

export interface KitchenOperator {
  /** e.g. "Hostel mess", "College canteen". */
  type: string;
  /** When the kitchen is busy with its own service. */
  ownService: string;
  /** The idle window Cookspace rents. */
  idleWindow: string;
  /** The operator's reason for renting, in plain words. */
  why: string;
  /** Licence the kitchen already operates under (fictional venue). */
  licence: string;
}

export interface Campus {
  id: string;
  name: string;
  kind: 'town' | 'semi-rural';
  blurb: string;
  /** When false the Instamart basket is unavailable and bring-your-own is the path. */
  groceryAvailable: boolean;
  groceryNote: string;
}

/* ---------------------------------------------------------------------- plan */

export type IngredientChoice = 'buy' | 'bring' | 'have' | 'skip';

export interface GroupMember {
  id: string;
  name: string;
  rsvp: 'in' | 'maybe' | 'out';
  /** Recipe ingredient ids this member agreed to bring. */
  claims: string[];
  organizer?: boolean;
}

export interface PlanAdjustment {
  id: string;
  label: string;
  detail: string;
  appliedAt: number;
  /** Enough information to reverse the change. */
  undo: Partial<Plan>;
}

export interface Plan {
  recipeId: string;
  servings: number;
  campusId: string;
  perPersonBudgetPaise: Paise;
  choices: Record<string, IngredientChoice>;
  /** Manual overrides of computed purchase quantity, in catalogue units. */
  qtyOverrides: Record<string, number>;
  members: GroupMember[];
  selectedKitchenId: string | null;
  selectedSlotId: string | null;
  /** Burners the group believes they will have; null = use the venue's. */
  burnerConstraint: number | null;
  /** Cook Lab outcome folded back into the plan. */
  labDelta: LabDelta | null;
  mode: 'guided' | 'blank';
  notes: string;
  history: PlanAdjustment[];
  /** Set when the plan came from an AI estimate rather than a curated recipe. */
  estimated: boolean;
  source: 'demo-planner' | 'gemini';
}

/* ------------------------------------------------------------------- cook lab */

export interface FlavourProfile {
  heat: number;
  richness: number;
  tang: number;
  roasted: number;
}

export interface LabDelta {
  recipeId: string;
  extraMinutes: number;
  flavour: FlavourProfile;
  /** Extra or changed quantities, in catalogue units for the whole dish. */
  extraQty: Record<string, number>;
  addedIngredients: { catalogueId: string; label: string; qty: number; unit: Unit }[];
  addedEquipment: EquipmentId[];
  sequential: boolean;
  notes: string[];
  choiceIds: string[];
}

/* -------------------------------------------------------------------- pricing */

export interface BasketLine {
  ingredientId: string;
  catalogueId: string;
  label: string;
  choice: IngredientChoice;
  /** What the recipe needs, in catalogue units. */
  needQty: number;
  unit: Unit;
  /** Packs the group must buy to cover `needQty`. */
  packs: number;
  packSize: number;
  buyQty: number;
  packPricePaise: Paise;
  linePaise: Paise;
  priced: boolean;
  claimedBy?: string;
  note?: string;
}

export interface Quote {
  basket: BasketLine[];
  groceryPaise: Paise;
  kitchenPaise: Paise;
  feesPaise: Paise;
  feeLabel: string;
  totalPaise: Paise;
  payingHeads: number;
  perPersonPaise: Paise;
  /** Deterministic rounding allocation; sums to totalPaise. */
  shares: { memberId: string; name: string; sharePaise: Paise }[];
  budgetPaise: Paise;
  overBudgetPerPersonPaise: Paise;
  unpricedLabels: string[];
  groceryAvailable: boolean;
  sourceMode: SourceMode;
}

/* ------------------------------------------------------------------- matching */

export type MatchState = 'fits' | 'fits-with-change' | 'unavailable';

export type MatchReasonKind =
  | 'capacity'
  | 'equipment'
  | 'burners'
  | 'policy'
  | 'time'
  | 'availability'
  | 'budget'
  | 'grocery';

export interface MatchReason {
  kind: MatchReasonKind;
  severity: 'blocker' | 'change' | 'info';
  message: string;
  /** A concrete, applicable edit. */
  fix?: { label: string; action: FixAction };
}

export type FixAction =
  | { type: 'switch-recipe'; recipeId: string }
  | { type: 'switch-slot'; kitchenId: string; slotId: string }
  | { type: 'switch-kitchen'; kitchenId: string; slotId: string }
  | { type: 'set-servings'; servings: number }
  | { type: 'bring-everything' }
  | { type: 'buy-missing-only' }
  | { type: 'drop-optional' }
  | { type: 'raise-budget'; perPersonPaise: Paise }
  | { type: 'sequential-off' };

export interface MatchResult {
  kitchenId: string;
  slotId: string | null;
  state: MatchState;
  reasons: MatchReason[];
  requiredMinutes: number;
  slotMinutes: number;
  pricePaise: Paise;
}

/* -------------------------------------------------------------------- booking */

export type SlotLifecycle = 'available' | 'held' | 'confirmed' | 'cancelled' | 'expired';

export interface Booking {
  id: string;
  checkInCode: string;
  createdAt: number;
  status: 'held' | 'confirmed' | 'cancelled';
  kitchenId: string;
  slotId: string;
  recipeId: string;
  servings: number;
  campusId: string;
  quote: Quote;
  plan: Plan;
  payment: { method: 'demo-upi'; state: 'pending' | 'failed' | 'paid'; attempts: number };
  /** Proposed revisions from Cook Lab, not yet confirmed. */
  proposedRevision: { labDelta: LabDelta; quote: Quote; note: string } | null;
  simulated: true;
}
