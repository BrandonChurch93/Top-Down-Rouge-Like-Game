import type { WorldSink } from '../contracts/world';
import { settingNumber } from '../data/settings';
import { CLOCKWISE, rightOf, type BossFight } from '../sim/contract/index';
import { rad } from '../sim/boss/kit';
import { SKYLORD_KEY, skylordOwn } from '../sim/boss/skylord';
import { KEEP_THE_HEAD_KEY, headOwn } from '../sim/boss/skylord-la8';
import { paintMarbleHead } from './seraph-carry';

type Spot = { x: number; y: number; r: number };
export type SeraphHead = {
  ring: Spot;
  hand: number | null;
  head: (Spot & { guard: number }) | null;
};

/** At release the falling cut takes over. The block itself decides when
 * the head is lifted or reforms, including a successful guard and a reset. */
export function seraphHeadOut(fight: BossFight): boolean {
  if (fight.stage !== 'fight' || !fight.own[KEEP_THE_HEAD_KEY] || !fight.own[SKYLORD_KEY]) return false;
  const role = skylordOwn(fight);
  return (role.attack === 'drop' && role.phase === 'strike') || role.blocks.length > 0;
}

/** The clock advances only on a flown dive. The block stays behind even
 * after a successful guard, but staying near it cannot earn a second reach. */
export function seraphHead(fight: BossFight): SeraphHead | undefined {
  if (fight.stage !== 'fight' || !fight.ring || !fight.own[KEEP_THE_HEAD_KEY] || !fight.own[SKYLORD_KEY]) return;
  const role = skylordOwn(fight);
  const own = headOwn(fight);
  // The role can start a tell after the signature has ticked this step.
  const dive = role.attack === 'swoop' || role.attack === 'cross';
  const hand = dive && (role.phase === 'tell' || role.phase === 'strike') ? null : own.hand;
  const block = role.blocks[0];
  if (!block && hand === null) return;
  const { x, y, r } = fight.ring;
  return {
    ring: { x, y, r },
    hand: hand === null ? null : rightOf(0) + CLOCKWISE * hand * rad(settingNumber('seraph.dive_step_deg')),
    head: block ? {
      x: block.x, y: block.y, r: block.r,
      guard: block.id > own.reached ? settingNumber('seraph.guard_range_L') : 0,
    } : null,
  };
}

const INK = 0x211825, GOLD = 0xe9b655, MARBLE = 0xfff2d8, SHADE = 0xa59994;

/** Neutral floor inlay below the actual damage marks. */
export function paintSeraphHead(cue: SeraphHead, sink: WorldSink, drawHead = true): void {
  const { ring, hand, head } = cue;
  const stroke = Math.max(.025, 1.4 * (sink.pixelL ?? 0));
  if (hand !== null) {
    const dx = Math.cos(hand), dy = Math.sin(hand);
    sink.add('box', ring.x, ring.y, 2*ring.r, stroke*2, hand, INK, .72);
    sink.add('box', ring.x, ring.y, 2*ring.r, stroke, hand, GOLD, .92);
    // Small brass pointer on the destination half of the diameter.
    for (const dark of [true, false]) {
      const size = dark ? .16 : .11;
      sink.add('tri', ring.x + dx*ring.r*.73, ring.y + dy*ring.r*.73,
        size*2.8, size*1.5, hand, dark ? INK : GOLD, 1);
    }
  }
  if (!head) return;
  const { x, y, r, guard } = head;
  if (guard > 0) {
    // Broken ivory ticks, never a filled landing ring. Omit segments that
    // would invite the rider outside the wall on an off-centre drop.
    const length = guard * .21;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      const u = x + guard*Math.cos(a), v = y + guard*Math.sin(a);
      if (Math.hypot(u-ring.x, v-ring.y) + length/2 + stroke > ring.r) continue;
      sink.add('box', u, v, 3*stroke, length, a, INK, .9);
      sink.add('box', u, v, 1.6*stroke, length*.85, a, MARBLE, 1);
    }
  }
  if (!drawHead) return;
  sink.add('disc', x, y, r, r*.89, 0, INK, .66);
  statueFace(sink, x, y, r, 1, 1, false);
}

/** Tip the closed-eyed face onto its cheek as the head falls. The contact
 * shadow belongs to the caller, never to the face in flight. */
export function statueFace(sink: WorldSink, x: number, y: number, r: number,
  fall: number, alpha: number, cracked: boolean): void {
  const tilt = -.42 * fall * fall, c = Math.cos(tilt), s = Math.sin(tilt);
  function cut(shape: 'disc' | 'box' | 'tri', u: number, v: number, w: number, h: number,
    colour: number, angle = 0): void {
    sink.add(shape, x + r*(c*u - s*v), y + r*(s*u + c*v), r*w, r*h, tilt + angle, colour, alpha);
  }
  if (!paintMarbleHead(sink, x, y, r, fall, alpha)) fallbackFace(cut);
  if (cracked) {
    cut('box', .46, -.48, .085, .39, INK, .68);
    cut('box', .39, -.24, .08, .24, INK, -.47);
    cut('box', .36, -.085, .065, .2, INK, .91);
  }
}

function fallbackFace(cut: (shape: 'disc' | 'box' | 'tri', u: number, v: number, w: number,
  h: number, colour: number, angle?: number) => void): void {
  cut('disc', 0, .02, .81, .98, INK);
  cut('disc', 0, .02, .73, .9, SHADE);
  cut('disc', .09, .09, .63, .81, MARBLE);
  for (let i = -2; i <= 2; i++) {
    const u = i*.31, v = -.77 + i*i*.094;
    cut('disc', u, v, .24, .24, INK);
    cut('disc', u, v, .18, .18, SHADE);
    cut('disc', u+.035, v-.045, .114, .1, MARBLE);
  }
  for (const side of [-1, 1]) cut('disc', .08 + side*.31, .06, .17, .06, INK, side*-.21);
  cut('tri', .12, .21, .36, .25, SHADE, -Math.PI/2);
  cut('disc', .1, .51, .16, .045, INK);
  for (const [u, v, a] of [[-.28, -.56, -.63], [-.25, -.32, .48], [-.23, -.12, -.7]] as const) {
    cut('box', u, v, .13, .34, 0x75451e, a);
    cut('box', u, v, .075, .34, GOLD, a);
  }
}
