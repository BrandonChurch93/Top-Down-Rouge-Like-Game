// The order of a tick (work/PHASE-1-MAP.md, section 2; ruling O11) as one ordered table. The loop runs the
// world steps in this order and in no other; tests/sim/contract/steps.test.ts holds it to the map.
//
// `calls` names the functions of the registry run in the step, in order, as "<module>.<function>"; "loop"
// is the loop's own work.

export interface StepRow {
  /** The step's number in the map's table. */
  n: number;
  name: string;
  /** What runs in it, in order. */
  calls: readonly string[];
  /** True when the step is skipped once the level is cleared in step 8 (the map: "steps 10 to 14 do not run"). */
  skippedAfterClear: boolean;
}

export const STEPS = [
  { n: 0, name: 'gate', calls: ['loop.gate', 'cards.overlayInput', 'chests.overlayInput', 'rider.overlayInput'], skippedAfterClear: false },
  { n: 1, name: 'inputs', calls: ['loop.takeInputs', 'rider.steer'], skippedAfterClear: false },
  { n: 2, name: 'clocks', calls: ['loop.clocks'], skippedAfterClear: false },
  { n: 3, name: 'schedule', calls: ['loop.schedule', 'field.quarter'], skippedAfterClear: false },
  { n: 4, name: 'director', calls: ['director.spawn'], skippedAfterClear: false },
  { n: 5, name: 'riderMoves', calls: ['rider.move'], skippedAfterClear: false },
  { n: 6, name: 'enemiesMove', calls: ['enemies.move', 'boss.move'], skippedAfterClear: false },
  { n: 7, name: 'weapons', calls: ['weapons.fire'], skippedAfterClear: false },
  { n: 8, name: 'clear', calls: ['loop.clear', 'field.beginClear'], skippedAfterClear: false },
  { n: 9, name: 'pickups', calls: ['field.collect'], skippedAfterClear: false },
  { n: 10, name: 'enemyDamage', calls: ['rider.takeHits'], skippedAfterClear: true },
  { n: 11, name: 'healing', calls: ['rider.regen'], skippedAfterClear: true },
  { n: 12, name: 'death', calls: ['rider.death'], skippedAfterClear: true },
  { n: 13, name: 'rewards', calls: ['loop.openRewards', 'chests.open', 'boss.falling', 'cards.openHand'], skippedAfterClear: true },
  { n: 14, name: 'bossWarning', calls: ['boss.warning'], skippedAfterClear: true },
  { n: 15, name: 'cleanUp', calls: ['enemies.cleanUp', 'field.cleanUp', 'loop.checkpoint'], skippedAfterClear: false },
] as const satisfies readonly StepRow[];

export type StepName = (typeof STEPS)[number]['name'];

/** The step of a name. */
export function stepNumber(name: StepName): number {
  return STEPS.find((s) => s.name === name)!.n;
}
