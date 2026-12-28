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
  for (let i = 0; i < 24; i++) {
    sink.add('sector', rim.x, rim.y, outer, outer, i * step, NEUTRAL.outer, 1, step * 0.32, 1 - width / outer);
    sink.add('sector', rim.x, rim.y, pale, pale, i * step, NEUTRAL.inner, 1, step * 0.28, 1 - width * 0.4 / pale);
  }
}
