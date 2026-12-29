import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';
import { shoveLA2 } from './shove-la2';
import { shoveLA3 } from './shove-la3';
import { shoveLA4 } from './shove-la4';
import { shoveLA7 } from './shove-la7';

const shield = 'body-la1-ogre-knight-elite/strike-3';
const faces = {
  LA5: ['field-la5/enemy_la5_icebound_huskarl_strike', 189, 123, 38, 66, 100],
  LA6: ['field-la6/enemy_la6_obsidian_knight_strike', 176, 121, 34, 47, 108],
  LA8: ['field-la8/enemy_la8_marble_praetor_strike', 141, 94, 68, 38, 75],
} as const;

// Stamp, punch, lean through, drop the lower corner. The bearer stays planted.
const keys = [
  [.55, 0, .19], [.69, 0, .06], [.74, 0, -.09], [.68, .065, -.23],
] as const;

export function bracedShove(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>): void {
  const { liveAt, endAt } = it, now = sink.now;
  if (it.card !== 'Braced Shove, elite Heavy Shieldbearer' || it.kind !== 'hazard' ||
    it.form !== 'live' || it.line || it.edges || it.seen || it.lordMark ||
    card.kind !== 'wedge' || card.hole !== 0 || !(card.r > 0 && card.half >= Math.PI / 4) ||
    liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  const { x, y, r, dir } = card;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  const beat = Math.min(3, Math.floor(t * 4));
  const [push, drop, tilt] = keys[beat]!;
  // Mirror across the charge axis so the reinforced heel stays low in either facing.
  const u = Math.cos(dir), v = Math.sin(dir), side = u < 0 ? -1 : 1;
  const cx = x + r * (u * push - v * side * drop), cy = y + r * (v * push + u * side * drop);
  const turn = dir + side * tilt, c = Math.cos(turn), s = Math.sin(turn);
  // These four giants carry the same shields as their elite counterparts.
  // Reuse just the face at elite scale, never the giant's travel or mark.
  switch (it.contactLand) {
    case 'LA2': return shoveLA2(sink, cx, cy, turn, r * .61, beat / 3);
    case 'LA3': return shoveLA3(sink, cx, cy, turn, r * .57, beat / 3);
    case 'LA4': return shoveLA4(sink, cx, cy, turn, r * .51, beat / 3);
    case 'LA7': return shoveLA7(sink, cx, cy, turn, r * .61, beat / 3);
  }
  function plate(a: number, b: number, w: number, h: number, colour: number, angle = 0): void {
    sink.add('box', cx + r * (c*a - s*b*side), cy + r * (s*a + c*b*side),
      r*w, r*h, turn + side * angle, colour, 1);
  }
  const ink = 0x160f0c;
  function painted(land: keyof typeof faces): boolean {
    const [key, width, left, top, sw, sh] = faces[land];
    const art = sink.part && frameInfo(key);
    if (!sink.part || !art || art.w !== width || art.h !== 192 || cutting(sink, cx, cy, .32*r)) return false;
    const round = land === 'LA5';
    const w = r * (round ? .162 : .133), h = r * (round ? .256 : .207);
    const sx = 2*w/sw, sy = 2*h/sh;
    const ax = (left + sw/2)/width, ay = (top + sh/2)/art.h;
    // The Huskarl's helmet intrudes into the top-left of the round crop.
    // Split off the crown of frost, reversing its strip with the heel.
    if (round) {
      const split = cy + side*(16*sy - h);
      sink.part(key, cx, cy, width*sx, side*art.h*sy, turn, 0xffffff, 1, ax, ay, false,
        cx-w+13*sx, side > 0 ? cy-h : split, cx+w, side > 0 ? split : cy+h);
      sink.part(key, cx, cy, width*sx, side*art.h*sy, turn, 0xffffff, 1, ax, ay, false,
        cx-w, side > 0 ? split : cy-h, cx+w, side > 0 ? cy+h : split);
    } else {
      sink.part(key, cx, cy, width*sx, side*art.h*sy, turn, 0xffffff, 1, ax, ay, false,
        cx-w, cy-h, cx+w, cy+h);
    }
    return true;
  }
  if (it.contactLand === 'LA5') {
    // Huskarl: frost clings to the round timber rim, not the iron boss.
    function round(w: number, h: number, colour: number): void {
      sink.add('disc', cx, cy, r*w, r*h, turn, colour, 1);
    }
    round(.179, .276, ink);
    if (painted('LA5')) return;
    round(.16, .257, 0x80a4b9);
    round(.137, .223, 0xd7f4f8);
    round(.119, .201, 0x644636);
    for (const sign of [-1, 1]) {
      plate(.054 * sign, 0, .018, .334, 0x342427);
      plate(.128 * sign, -.087, .038, .089, 0xf2ffff, .24 * sign);
    }
    round(.06, .084, ink);
    round(.043, .065, 0xae9781);
    return;
  }
  if (it.contactLand === 'LA6' || it.contactLand === 'LA8') {
    const ash = it.contactLand === 'LA6';
    function tower(w: number, h: number, tip: number, colour: number): void {
      plate(0, 0, w, h, colour);
      for (const sign of [-1, 1]) {
        const dy = side * sign * (h / 2 + tip / 2 - .008);
        sink.add('tri', cx - r*s*dy, cy + r*c*dy, r*tip, r*w, turn + side*sign*Math.PI/2, colour, 1);
      }
    }
    tower(.306, .452, .072, ink);
    tower(.273, .42, .064, ash ? 0x967660 : 0xc29157);
    if (painted(it.contactLand)) return;
    tower(.211, .364, .052, ash ? 0x29252d : 0x39313a);
    if (ash) {
      // Narrow molten fissures, no wash on the surrounding ground.
      plate(-.048, -.069, .146, .025, 0xf69d3e, -.57);
      plate(.058, -.087, .109, .022, 0xffcc6a, .34);
      plate(.025, -.008, .021, .187, 0xf29c3b, -.14);
      plate(-.021, .123, .146, .026, 0xfac457, -.69);
    } else {
      // Praetor: recessed four-point star in dark bronze.
      for (const sign of [-1, 1]) {
        const gold = sign < 0 ? 0xf1ce8a : 0x9c6e3e;
        const dy = side * sign * .078, dx = sign * .051;
        sink.add('tri', cx - r*s*dy, cy + r*c*dy, .156*r, .082*r, turn + side*sign*Math.PI/2, gold, 1);
        sink.add('tri', cx + r*c*dx, cy + r*s*dx, .102*r, .082*r, turn + (sign < 0 ? Math.PI : 0), gold, 1);
      }
    }
    return;
  }
  // EN1 Ogre-Knight: bound planks, ochre chevron, rivets in both straps.
  plate(0, 0, .30, .57, ink);
  const face = it.contactLand === 'LA1' && sink.part && frameInfo(shield);
  if (sink.part && face && face.w === 171 && face.h === 120 && !cutting(sink, cx, cy, .30*r)) {
    // Beyond the knuckles, (132,10)..(171,110). Keep the heel down
    // when the lane turns left, matching the four mirrored plate poses.
    const w = .13*r, h = .265*r;
    sink.part(shield, cx, cy, face.w*2*w/39, side*face.h*2*h/100, turn, 0xffffff, 1,
      151.5/face.w, 60/face.h, false, cx-w, cy-h, cx+w, cy+h);
    return;
  }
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
