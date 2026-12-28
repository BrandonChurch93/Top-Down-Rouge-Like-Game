import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';

// Stamp, punch, lean through, drop the lower corner. The bearer stays planted.
const keys = [
  [.55, 0, .19], [.69, 0, .06], [.74, 0, -.09], [.68, .065, -.23],
] as const;

export function bracedShove(it: WorldItem, card: Card, sink: WorldSink): void {
  const { liveAt, endAt } = it, now = sink.now;
  if (it.card !== 'Braced Shove, elite Heavy Shieldbearer' || it.kind !== 'hazard' ||
    it.form !== 'live' || it.line || it.edges || it.seen || it.lordMark ||
    card.kind !== 'wedge' || card.hole !== 0 || !(card.r > 0 && card.half >= Math.PI / 4) ||
    liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  const { x, y, r, dir } = card;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  const [push, drop, tilt] = keys[Math.min(3, Math.floor(t * 4))]!;
  // Mirror across the charge axis so the reinforced heel stays low in either facing.
  const u = Math.cos(dir), v = Math.sin(dir), side = u < 0 ? -1 : 1;
  const cx = x + r * (u * push - v * side * drop), cy = y + r * (v * push + u * side * drop);
  const turn = dir + side * tilt, c = Math.cos(turn), s = Math.sin(turn);
  function plate(a: number, b: number, w: number, h: number, colour: number, angle = 0): void {
    sink.add('box', cx + r * (c*a - s*b*side), cy + r * (s*a + c*b*side),
      r*w, r*h, turn + side * angle, colour, 1);
  }
  // EN1 Ogre-Knight: bound planks, ochre chevron, rivets in both straps.
  const ink = 0x160f0c;
  plate(0, 0, .30, .57, ink);
  plate(0, 0, .26, .53, 0x756456);
  plate(0, -.009, .222, .394, 0x75482a);
  plate(.044, -.009, .097, .394, 0xa66f45);
  plate(.116, -.01, .028, .48, 0xd6bf9c);
  for (const sign of [-1, 1]) {
    plate(.054 * sign, -.041, .149, .069, ink, .69 * sign);
    plate(.054 * sign, -.058, .143, .047, 0xf0b348, .69 * sign);
    plate(.079 * sign, -.232, .036, .034, ink);
    plate(.079 * sign, .224, .042, .041, ink);
  }
  plate(0, .253, .26, .025, 0xe1cba9);
}
