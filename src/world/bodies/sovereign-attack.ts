import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const KING = 'field-la5/enemy_la5_the_winter_sovereign';
const RIME = 'F7. Crown of Rime, The Winter Sovereign';
const ink = 0x0a1021, steel = 0x344a68, silver = 0x95bddc;
const clamp = (t: number) => Math.max(0, Math.min(1, t));

/** The six 320 × 272 finale cuts share a foot line. Move the painted
 * pieces, not the lord's footprint or any of the cancelled floor strikes. */
export function sovereignFall(key: string, age: number): PictureBend {
  const beat = Number(key.slice(-1));
  const t = clamp(age - (beat - 1));
  const settle = t * t * (3 - 2 * t);
  const xs = [0, .2, .38, .58, .72, .84, 1];
  const points = [0, .24, .42, .64, .82, 1].flatMap(v => xs.map(u => {
    let du = 0, dv = 0;
    if (beat === 1 && u >= .84) {
      // The loose staff turns upright and drives its heel into the snow.
      du = (.18 * v - .047) * t;
      dv = .085 * t * t;
    } else if (beat === 2 && u <= .2 && v <= .64) {
      // The two free diamonds rise to a stop; the pinned staff stays put.
      dv = -.105 * settle;
    } else if (beat >= 3 && beat <= 5 && u >= .38 && u <= .72 && v < .82) {
      // The crown bows, dims and sinks with the mantle into the powder.
      dv = (beat === 3 ? .045 : beat === 4 ? .11 : .23) * t * t * (1 - v / .82);
    } else if (beat === 6 && u >= .38 && u <= .58 && v < .82) {
      // The last suspended crystal rings once and settles before cleanup.
      dv = -.084 * Math.sin(Math.PI * t);
    }
    return { u, v, du, dv };
  }));
  return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: xs.length, points } };
}

/** EN25 canvas: 509 x 432 with a shared boot anchor. Only the trailing
 * gauntlet and loose ice move here. The live sweep owns its staff tip. */
export function sovereignAttack(it: WorldItem, sink: WorldSink, key: string, x: number, y: number,
  w: number, h: number, rot: number, bend?: PictureBend): void {
  const rime = it.card === 'F7';
  if (!rime && it.card !== 'F1') return;
  if (it.deadAt !== undefined || it.pale !== undefined || it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable)) return;
  const tell = it.state === 'tell', strike = it.state === 'strike';
  const brace = rime && (it.state === 'recovery' || it.state === 'recover') && (it.flags & FLAG.open) !== 0;
  if (!tell && !strike && !brace) return;
  if (key !== KING + (rime ? '_phase3' : '') + (tell ? '_tell' : strike ? '_strike' : '_open')) return;
  const start = it.stateSince, end = it.until, now = sink.now;
  if (start === undefined || end === undefined || now === undefined || now < start || now >= end) return;
  const age = now - start, t = age / (end - start);
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const c = Math.cos(rot), s = Math.sin(rot), unit = h / 432, face = Math.sign(w);
  function piece(shape: 'diamond' | 'box' | 'disc', u: number, v: number, sx: number, sy: number, a: number, rgb: number,
    shiftX = 0, shiftY = 0) {
    const dx = (u / 509 - 0.5) * w, dy = (v / 432 - 1) * h;
    sink.add(shape, x + c * dx - s * dy + shiftX, y + s * dx + c * dy + shiftY, sx * unit, sy * unit, rot + face * a, rgb, 1);
  }
  function crystal(u: number, v: number, a: number, size: number) {
    piece('diamond', u, v, 0.61 * size, size, a, ink);
    piece('diamond', u, v, 0.47 * size, 0.86 * size, a, 0x2785bf);
    piece('diamond', u, v, 0.28 * size, 0.78 * size, a, 0x84edff);
    piece('diamond', u - Math.sin(a) * size * 0.15, v + Math.cos(a) * size * 0.15,
      0.14 * size, 0.47 * size, a, 0xf5ffff);
  }
  // Four articulated fingers close over the existing haft, never a second shaft.
  function grip(u: number, v: number, tilt: number, spread: number) {
    // The haft contact carries the whole hand, even when fingertips cross the hinge.
    const row = (v / 432 - 1) * h;
    const share = bend && bend.to !== bend.from ? clamp((row - bend.from) / (bend.to - bend.from)) : 0;
    const shiftX = share * (bend?.dx ?? 0), shiftY = share * (bend?.dy ?? 0);
    for (let i = 0; i < 4; i++) {
      const offset = i - 1.5, a = tilt + offset * 0.29 * spread;
      const len = 23 + (i === 0 ? 12 : 20) * spread;
      const px = u + offset * 10 * Math.cos(tilt) + Math.sin(a) * len * 0.32;
      const py = v + offset * 10 * Math.sin(tilt) - Math.cos(a) * len * 0.32;
      piece('box', px, py, 14, len, a, ink, shiftX, shiftY);
      piece('box', px, py, 9, len - 5, a, steel, shiftX, shiftY);
      piece('diamond', px, py, 10, len - 7, a, silver, shiftX, shiftY);
    }
  }
  if (!rime) {
    // F1 opens its free hand, then locks against the shaft for the last
    // two wind-up keys. Use the full act including the first-loop extension.
    if (tell) {
      const spread = quiet ? 0.8 : clamp((t * 5 - 0.6) * 1.5) * clamp(3.7 - t * 5);
      grip(202, 162, -0.19, spread);
    } else {
      const follow = quiet ? 0 : 18 * Math.sin(Math.PI * t);
      grip(236 + follow, 249 - follow * 0.04, -0.04, 0);
    }
    return;
  }
  if (brace) {
    // The open painting already lowers both hands. Release, settle, breathe.
    const breath = quiet ? 0 : Math.sin(Math.PI * t) * 6;
    grip(265 + breath, 282 + breath * 0.3, 0.29, quiet ? 0 : clamp(1 - 3 * t));
    return;
  }
  if (tell) {
    // Lift from the mantle, spread, then tip in toward the bowed crown.
    const beat = quiet ? 4 : t * 6;
    const lift = clamp(beat / 2), spread = clamp(beat - 1), bow = clamp((beat - 4) / 2);
    for (const side of [-1, 1]) {
      crystal(245 + side * (66 + 46 * spread), 200 - 117 * lift + 50 * bow,
        side * (0.45 + 0.57 * spread - 0.75 * bow), 44 + 22 * clamp(beat - 2));
    }
    grip(383, 202 - 9 * lift + 8 * bow, -1.28, 0);
    return;
  }
  // Same tick boundaries as crownOfRime: outer snap, empty interval, inner
  // plant. Reduced motion holds each readable pose without sliding between.
  const recoil = ticksOf(lordNumber(RIME, 'outerOff_s'));
  const plant = ticksOf(lordNumber(RIME, 'innerOn_s'));
  const outer = age < recoil, inner = age >= plant;
  const slide = outer ? 0 : inner ? 1 : quiet ? 0.45 : (age - recoil) / (plant - recoil);
  const hand = outer ? 235 : inner ? 286 : 198 + 68 * slide;
  grip(hand, 224 + (hand - 140) * 0.22, 0.22, 0);
  for (const side of [-1, 1]) {
    if (outer) {
      const dive = quiet ? 0.55 : clamp(age / recoil);
      crystal(258 + side * (118 - 23 * dive), 120 + 190 * dive, side * 0.15, 65 - 17 * dive);
    } else if (!inner) {
      crystal(229 + side * (59 - 29 * slide), 302 - 76 * slide, side * (1.3 - slide), 48);
    } else {
      const settle = quiet ? 1 : clamp((age - plant) / 7);
      crystal(284 + side * 45, 255 + 41 * settle + side * 10, side * 0.37, 60 - 15 * settle);
    }
  }
}
