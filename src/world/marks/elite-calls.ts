import type { WorldItem, WorldSink } from '../../contracts/world';
import { callLA1 } from './call-la1';
import { callLA2, hexerRoots } from './call-la2';
import { callLA3 } from './call-la3';
import { callLA5 } from './call-la5';
import { callLA6 } from './call-la6';
import { callLA7 } from './call-la7';
import { REDUCE_MOTION_BIT } from './numbers';

const calls = new Map<string, typeof callLA1>([
  ['Kennel Call, Houndmaster', callLA1],
  ['Briar Ring Call, Elder Briar Witch', callLA2],
  ['Drowned Toll, Coven Mire-Witch', callLA3],
  ['Drift Summon, Blizzard Caller', callLA5],
  ['Cinder Muster, Brimstone Warlock', callLA6],
  ['Fairy Ring Snare, Armillary Countess', callLA7],
]);

// Highdawn's inlaid star and square gate inside each neutral birth rim.
// Four strokes close clockwise from the corners, never filling the floor.
export function gateSeal(sink: WorldSink, x: number, y: number, r: number, t: number): void {
  const half = .42 * r;
  const length = half * (1 + Math.min(1, t * 1.25));
  const ink = 0x211b38, gold = 0xffda79;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    const u = length / 2 - half;
    const cx = x + Math.cos(a) * u + Math.sin(a) * half;
    const cy = y + Math.sin(a) * u - Math.cos(a) * half;
    sink.add('box', cx, cy, length + .13 * r, .15 * r, a, ink, 1);
    sink.add('box', cx, cy, length + .06 * r, .072 * r, a, gold, 1);
  }
  for (const a of [0, Math.PI / 2]) {
    sink.add('diamond', x, y, .67 * r, .26 * r, a, ink, 1);
    sink.add('diamond', x, y, .5 * r, .15 * r, a, gold, 1);
  }
}

/** Each spot is a separate accepted landing, not the caster's area of effect. */
export function eliteCall(it: WorldItem, sink: WorldSink): void {
  if (it.form !== 'tell' || it.mark !== 'spot') return;
  if (it.state === 'hexerRaise') return hexerRoots(sink, it.x, it.y, it.size, it.flags & REDUCE_MOTION_BIT ? .5 : it.t);
  if (it.state === 'gateRaise') gateSeal(sink, it.x, it.y, it.size, it.flags & REDUCE_MOTION_BIT ? 1 : it.t);
  else if (it.card) calls.get(it.card)?.(sink, it.x, it.y, it.size, it.flags & REDUCE_MOTION_BIT ? .5 : it.t);
}
