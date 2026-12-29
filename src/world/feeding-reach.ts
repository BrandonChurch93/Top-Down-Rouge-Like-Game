import type { WorldSink } from '../contracts/world';
import { skylordOwn } from '../sim/boss/skylord';
import { FEEDING_REACH, FEEDING_REACH_KEY } from '../sim/boss/skylord-la3';
import type { State } from '../sim/contract/index';
import { NEUTRAL } from './marks/numbers';

/** The Queen senses the rider's centre, even on a side dodge clear of the needle.
 * Use the neutral circle locked about her body, not the offset apex of the Hit cone. */
export function feedingReach(state: Pick<State, 'boss'>, sink: Pick<WorldSink, 'add' | 'pointL'>): void {
  const fight = state.boss;
  if (fight?.stage !== 'fight' || !fight.own[FEEDING_REACH_KEY]) return;
  const beat = skylordOwn(fight)?.inter;
  if (beat?.name !== FEEDING_REACH || (beat.part !== 'tell' && beat.part !== 'strike')) return;
  const rim = beat.neutral.find(shape => shape.kind === 'circle');
  if (!rim || rim.kind !== 'circle' || !(rim.r > 0)) return;

  // Still and unfilled through the entire pulse. The danger painter lays the cone above it.
  const width = Math.min(0.14, Math.max(0.085, (sink.pointL ?? 0) * 4));
  const step = Math.PI * 2 / 24;
  const outer = rim.r + width / 2;
  const pale = rim.r + width / 5;
  // The locked arena fits inside the rails. Intersect the outside edge of
  // the ink with it, keeping the dash cadence fixed even across angle zero.
  const wall = fight.ring;
  const d = wall?.locked ? Math.hypot(wall.x - rim.x, wall.y - rim.y) : 0;
  let lo = -step / 2, hi = 2 * Math.PI - step / 2;
  if (wall?.locked && d + outer > wall.r) {
    if (d + wall.r <= outer) return;
    const inward = Math.atan2(wall.y - rim.y, wall.x - rim.x);
    const arc = Math.acos((d * d + outer * outer - wall.r * wall.r) / (2 * d * outer));
    lo = inward - arc;
    hi = inward + arc;
  }
  for (let i = Math.round(lo / step); i <= Math.round(hi / step); i++) {
    const a = i * step;
    const start = Math.max(lo, a - step * .32), end = Math.min(hi, a + step * .32);
    if (end <= start) continue;
    sink.add('sector', rim.x, rim.y, outer, outer, (start + end) / 2, NEUTRAL.outer, 1, (end - start) / 2, 1 - width / outer);
    const left = Math.max(lo, a - step * .28), right = Math.min(hi, a + step * .28);
    if (right > left) sink.add('sector', rim.x, rim.y, pale, pale, (left + right) / 2, NEUTRAL.inner, 1, (right - left) / 2, 1 - width * .4 / pale);
  }
}
