import type { LabDelta, Recipe } from '@/lib/types';

export interface Timeline {
  prepMin: number;
  cookMin: number;
  /** Hands-on + unattended time, before the venue's cleanup buffer. */
  totalMin: number;
  /** True when a parallel stage really can run alongside the rest. */
  cooksInParallel: boolean;
  scale: number;
  parallelStageMin: number;
  serialStageMin: number;
  labExtraMin: number;
}

/**
 * Serving count moves the clock, but not linearly — chopping twice as much
 * onion is not twice the work, and a bigger pot simply takes a bit longer.
 */
export function servingScale(recipe: Recipe, servings: number): number {
  const delta = servings - recipe.servingsBase;
  return Math.min(1.6, Math.max(0.75, 1 + 0.05 * delta));
}

/**
 * Estimated timeline for a recipe at a given serving count and burner count.
 * `sequential` forces one-thing-at-a-time even when burners are available
 * (the Cook Lab lets a group choose this).
 */
export function estimateTimeline(
  recipe: Recipe,
  servings: number,
  burnersAvailable: number,
  opts: { sequential?: boolean; labDelta?: LabDelta | null } = {},
): Timeline {
  const scale = servingScale(recipe, servings);
  const serialStageMin = recipe.stages.filter((s) => !s.parallelisable).reduce((a, s) => a + s.minutes, 0);
  const parallelStageMin = recipe.stages.filter((s) => s.parallelisable).reduce((a, s) => a + s.minutes, 0);

  const sequential = opts.sequential ?? opts.labDelta?.sequential ?? false;
  const cooksInParallel = burnersAvailable >= recipe.minBurners && !sequential;

  const rawMin = cooksInParallel
    ? Math.max(serialStageMin, parallelStageMin)
    : serialStageMin + parallelStageMin;

  const labExtraMin = opts.labDelta?.extraMinutes ?? 0;
  const totalMin = Math.round(rawMin * scale) + labExtraMin;

  // Split the estimate back into prep and cook for display.
  const prepShare = recipe.prepMin / Math.max(1, recipe.prepMin + recipe.cookMin);
  const prepMin = Math.round(totalMin * prepShare);

  return {
    prepMin,
    cookMin: totalMin - prepMin,
    totalMin,
    cooksInParallel,
    scale,
    parallelStageMin,
    serialStageMin,
    labExtraMin,
  };
}

/** Required equipment including anything the Cook Lab added. */
export function requiredEquipment(recipe: Recipe, labDelta?: LabDelta | null) {
  const set = new Set(recipe.requiredEquipment);
  labDelta?.addedEquipment.forEach((e) => set.add(e));
  return [...set];
}
