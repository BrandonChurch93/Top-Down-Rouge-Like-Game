import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const queen = 'enemy_la7_the_gloaming_queen';
// Rows down the 206 x 320 paintings: fixed ribs, moving crown, recoil in
// source pixels. Stay above the low wand in I and the rosette in III.
type Hinge = readonly [fixed: number, crown: number, pull: number];
const cuts: Record<string, readonly [Hinge, Hinge, Hinge]> = {
  stand:  [[144, 61, 7], [155, 55, 7], [147, 53, 6]],
  tell:   [[163, 90, 5], [150, 62, 5], [139, 60, 4]],
  strike: [[151, 74, 5], [145, 58, 4], [147, 62, 5]],
  open:   [[158, 76, 4], [160, 70, 4], [174, 97, 4]],
};

function ease(t: number): number {
  const p = Math.max(0, Math.min(1, t));
  return p * p * (3 - 2 * p);
}

export function lordHitLA7(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || (item.form !== 'boss' && item.form !== 'lord') || item.look !== queen ||
      !(progress >= 0 && progress < 1) || item.pale !== undefined || item.glamour ||
      item.heldSince !== undefined || item.deadAt !== undefined ||
      item.state === 'entry' || item.state === 'break' || item.state === 'dying' || item.state === 'death' ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion)) return;
  const phase = item.picture ?? 1;
  if (phase !== 1 && phase !== 2 && phase !== 3) return;
  const base = 'field-la7/' + queen + (phase === 1 ? '' : '_phase' + phase);
  // The painted cut, not the current card, owns the hinge during release holds.
  const cut = key === base ? 'stand' : key === base + '_tell' ? 'tell' :
    key === base + '_strike' ? 'strike' : key === base + '_open' ? 'open' : undefined;
  if (!cut) return;
  const [fixed, crown, pull] = cuts[cut]![phase - 1]!;
  // Check the crown, catch the weight at the shoulders, then counter-brace.
  const catchUp = ease(3 * progress), brace = ease(3 * progress - 1), rest = 1 - ease(3 * progress - 2);
  const x = w * pull / 206 * (-1 + .43 * catchUp + .76 * brace) * rest;
  const y = h * (cut === 'open' ? 3 : 5) / 320 * (-.3 + 1.3 * catchUp - .8 * brace) * rest;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: (fixed / 320 - 1) * h, to: (crown / 320 - 1) * h,
    dx: x * c - y * s, dy: x * s + y * c };
}
