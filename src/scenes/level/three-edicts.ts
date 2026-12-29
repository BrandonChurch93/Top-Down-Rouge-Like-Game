import { lordNumber } from '../../data/index';
import type { Hazard } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import type { DrawItem } from './kinds';

const edicts = 'R5. The Three Edicts, The Dawn Archon';
const beat = (key: Parameters<typeof lordNumber>[1]) => ticksOf(lordNumber(edicts, key));
const windows = [
  [0, beat('firstOff_s')],
  [beat('secondOn_s'), beat('secondOff_s')],
  [beat('thirdOn_s'), beat('thirdOff_s')],
] as const;

/** All three sides are printed together, but each train arrives at its own ignition. */
export function edictClock(it: DrawItem, h: Hazard, now?: number): void {
  const side = h.own['side'];
  if (side !== 0 && side !== 1 && side !== 2) return;
  it.strikeBeat = side + 1;
  const [on, off] = windows[side];
  it.liveAt = h.liveAt + on;
  it.endAt = h.liveAt + off;
  const from = h.mark?.from ?? h.tellAt;
  if (h.phase === 'tell' && now !== undefined && from !== undefined && it.liveAt > from) {
    it.t = Math.max(0, Math.min(1, (now - from) / (it.liveAt - from)));
  }
}
