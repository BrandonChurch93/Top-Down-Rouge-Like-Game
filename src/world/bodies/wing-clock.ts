import type { WorldItem } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import { APART_SHARE } from './clip';
import { flierClipTable, stepHz } from './plan';

const clips = flierClipTable();
const travel = stepHz() * clips.moveKeys / clips.movePoseRate.Walk!;
const hover = stepHz() * clips.idleKeys / clips.idlePoseRate;
const grace = ticksOf(clips.arrivalS);

/** The cut and its wing hinges read the same simulation clock. Both advance
 * even at rest, but time spent frozen never advances the stroke or entry. */
export function wingBeat(item: WorldItem, now: number): { cycle: number; arrival: number } {
  const age = Math.max(0, now - (item.since ?? 0) - (item.heldTicks ?? 0));
  const period = (item.speed ?? 0) > 0 ? travel : hover;
  const phase = (item.id * APART_SHARE) % 1 + age / period;
  return { cycle: phase - Math.floor(phase),
    arrival: item.since === undefined ? 1 : Math.min(1, age / grace) };
}
