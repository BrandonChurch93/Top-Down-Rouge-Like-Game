import { regularMovePoseRatePerS } from '../../data/index';

// PICK: the LA8 card (lines 96–99) gives the slow pendulum no period. One pass
// from side to side takes a Walk stride (ENEMIES-behaviours.md:624; the gait
// used by world/bodies/big/plan.ts, bossMovePoseRate). It keeps that pace at
// rest. Change the stride here to retime both the hand layer and its moment.
const STRIDE = ['near step', 'rise', 'far step', 'drop'] as const;

/**
 * Age is the unheld time since this rest began (tick minus act.since in the
 * picture). Start at centre. The hand's signed excursion is sin(pi * sweeps);
 * each half-integer is an extreme. Count turns with an integer boundary on
 * sim ticks, not the sign of a sampled velocity or the rate of the display.
 */
export function censerPhase(age: number, stepHz: number): { sweeps: number; turns: number } {
  const poses = age * regularMovePoseRatePerS('Walk');
  const stride = STRIDE.length * stepHz;
  return { sweeps: poses / stride, turns: Math.floor((2 * poses + stride) / (2 * stride)) };
}
