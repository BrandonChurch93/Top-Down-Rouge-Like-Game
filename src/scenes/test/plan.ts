// The values of the plan that the test scene reads. None is typed: each comes from
// plan-values.json, which tools/plan-values.mjs makes from game-plan/ with file and line.
// The lead swaps this file's source for src/data/ when the pipeline lands.
import values from './plan-values.json';
import type { CapRow, CapRule, ViewRule } from '../../core/window';

export interface PlanValue { value: number; file: string; line: number }

function v(name: keyof typeof values.values): PlanValue {
  return values.values[name];
}

export const PLAN_COMMIT: string = values.planCommit;

export const viewRule: ViewRule = {
  areaL2: v('view_area_L2').value,
  minAspect: v('view_min_aspect').value,
  maxAspect: v('view_max_aspect').value,
};
export const capRule: CapRule = { ipadMinShortSidePt: v('cap_row_ipad_min_short_side_pt').value };

export const caps: Record<CapRow, { ordinary: PlanValue; event: PlanValue }> = {
  phone: { ordinary: v('cap_phone'), event: v('cap_event_phone') },
  ipad: { ordinary: v('cap_ipad'), event: v('cap_event_ipad') },
  computer: { ordinary: v('cap_computer'), event: v('cap_event_computer') },
};

export const frameRate: PlanValue = v('frame_cap');
export const simStepHz: PlanValue = v('sim_step_hz');
export const knightRideSpeed: PlanValue = v('knight_ride_speed_L_s');

/** The reference shape of a window of the config: its device scale, whether it is touch, the knight's sprite. */
export const referenceShapes = values.windows as Record<string, {
  shape: string; widthPx: number; heightPx: number; deviceScale: number; touch: boolean;
  visibleWidthL: number; visibleHeightL: number; pxPerL: number; knightSpritePx: number[]; file: string; line: number;
}>;

export const enemyClasses = values.enemyClasses as Record<'Fodder' | 'Light' | 'Medium' | 'Heavy' | 'Elite', {
  drawnLengthL: number; bodyRadiusL: number; hurtRadiusL: number; file: string; line: number;
}>;
export type EnemyClass = keyof typeof enemyClasses;
export const ENEMY_CLASS_NAMES = Object.keys(values.enemyClasses) as EnemyClass[];

/** Every value above with where it came from, for `info()`. */
export const planSources = values.values as Record<string, PlanValue & { unit?: string; note?: string }>;
