import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FEEDING_REACH } from '../../sim/boss/skylord-la3';
import { FLAG } from '../sheets/words';

const jarGap = kitNumber('Bo1', 'Tell', 'gap_s');
const second = ticksOf(jarGap), third = ticksOf(2 * jarGap);
const snap = ticksOf(0.16);
const queen = '/enemy_la3_bloodfen_mosquito_queen';
const toad = '/enemy_la3_toadback_smuggler';
const pole = '/enemy_la3_marsh_gas_ferryman';

// The painted sac swings from below the wing in the tell to above it
// in the strike. Pump only those segments, not the eye or the needle.
function feedingSac(tell: boolean, pressure: number): PictureBend['pins'] {
  const points = [];
  const rows = tell ? [0, 68, 83, 109, 134, 149, 206] : [0, 15, 41, 69, 82, 206];
  for (const y of rows) {
    for (const x of [0, 36, 84, 118, 141, 320]) {
      const weight = (x === 36 || x === 84 ? 1 : x === 118 ? .55 : 0) * pressure;
      const active = tell ? y >= 83 && y <= 134 : y >= 15 && y <= 69;
      const du = active && x === 36 ? -.026 * weight : 0;
      const dv = active ? (y - (tell ? 109 : 41)) * .29 * weight / 206 : 0;
      points.push({ u: x / 320, v: y / 206, du, dv });
    }
  }
  return { columns: 6, points };
}

// The lock moves with the painted lid. Work in the original 320x292 cut,
// before the rider's bend and facing; leave the eye, saddle and rear trunk fixed.
export function strongbox(left: number, top: number, right: number, lift: number, pitch: number) {
  const points = [];
  for (const y of [0, top - 36, top, top + 29, top + 54, 292]) {
    for (const x of [0, left - 30, left, right, right + 29, 320]) {
      const box = (x === left || x === right) && (y === top || y === top + 29);
      points.push({ u: x / 320, v: y / 292,
        du: box ? (y - top - 29) * pitch / 320 : 0,
        dv: box ? -(lift + (x - left) * pitch) / 292 : 0 });
    }
  }
  return { columns: 6, points };
}

export function releaseBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pose === 'out' || item.pose === 'under' ||
    item.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.reduceMotion) ||
    sink.now === undefined || item.stateSince === undefined || item.until === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const state = item.state, card = item.card;
  const air = item.pose === 'air';
  const age = sink.now - (item.poseSince ?? -Infinity);
  // A dive ends at a perch, not at a fixed fraction of a lane. The grounded
  // open cut takes the weight; a second bank out of view never lands.
  if (state === 'perch' && key.endsWith(queen + '_open') && !air && t < snap)
    return { from: -0.12 * h, to: -0.6 * h, dx: 0, dy: 0.1 * h * (1 - t / snap) };
  if (item.flags & FLAG.open) return;
  if (air && age >= 0 && age < snap && (state === 'rest' || state === 'beat') && key.endsWith(queen)) {
    // The field already lifts the cut; ease into that exact height from the shadow.
    return { from: h, to: 0, dx: 0, dy: (item.y - y) * (1 - age / snap) ** 2 };
  }
  const tell = state === 'tell', strike = state === 'strike';
  const p = t / span, load = Math.min(1, 1.4 * p), kick = Math.max(0, 1 - t / snap);
  const cut = key.endsWith('_tell') ? '_tell' : key.endsWith('_strike') ? '_strike' : '';
  if (tell ? cut !== '_tell' : strike ? cut !== '_strike' : cut === '_tell') return;
  let reach: number, drop: number, u: number, v: number, base: number;
  let pins: PictureBend['pins'];
  if (key.endsWith(pole + cut)) {
    // Bend above the planted pole heel through the throwing elbow.
    u = 0.14; v = 0.54; base = 0.18;
    if (state === 'windup') {
      reach = -0.08 * load; drop = -0.07 * load;
    } else if (card === 'Bo1' && tell) {
      // Each jar leaves as its ring begins telling. Strike is the burst,
      // not the throw; the detached jar owns all of its own travel.
      const at = t >= third ? third : t >= second ? second : 0;
      const cast = Math.max(0, 1 - (t - at) / snap);
      reach = 0.2 * cast - 0.065; drop = 0.1 * cast - 0.045;
    } else if (card === 'Bo1' && strike) {
      reach = -0.045 * (1 - p); drop = 0.05 * p;
    } else if (card === 'Bo2' && (tell || strike)) {
      reach = tell ? -0.11 * load : 0.16 * kick;
      drop = tell ? 0.09 * load : 0.075 * kick;
    } else if ((card === 'Bo3' || card === 'Bo4') && (tell || strike)) {
      reach = card === 'Bo4' ? -0.13 : 0.05;
      drop = tell ? -0.07 * load : 0.12 * kick;
    } else return;
  } else if (key.endsWith(toad + cut)) {
    // Rider over the saddle for the rear fan; involve the haunches only
    // on the wheel. The actual dash, stop and turn all belong to the lane.
    const wheel = card === 'R3';
    u = 0.05; v = wheel ? 0.4 : 0.65; base = wheel ? 0.08 : 0.38;
    if (state === 'spilled' && t < snap) {
      reach = 0; drop = -0.09 * kick;
    } else if (card === 'R1' && tell) {
      reach = -0.13 * load; drop = 0.07 * load;
    } else if (card === 'R2' && (tell || strike)) {
      reach = tell ? -0.1 * load : 0.18 * kick;
      drop = tell ? -0.06 * load : 0.04 * kick;
      pins = tell ? strongbox(178, 94, 224, -4 * load, -.07 * load)
        : strongbox(183, 82, 231, 4 * kick, .08 * kick);
    } else if (wheel && (tell || strike)) {
      reach = tell ? -0.09 * load : 0.14 * (1 - p);
      drop = tell ? 0.13 * load : -0.09 * Math.sin(Math.PI * p);
      if (item.liveAt !== undefined) pins = tell ? strongbox(178, 94, 224, 10 * load, .09 * load)
        : strongbox(183, 82, 231, 10 - 6 * p, .09 * (1 - p));
    } else if (card === 'R4' && (tell || strike)) {
      reach = tell ? -0.1 * load : 0.16 * Math.sin(Math.PI * p);
      drop = tell ? -0.06 * load : 0.13 * p - 0.06;
    } else return;
  } else if (key.endsWith(queen + cut)) {
    u = 0.13; v = 0.55; base = 0.12;
    if ((card === 'S1' || card === 'S4') && strike && air) {
      reach = 0.11 + 0.06 * kick; drop = 0.09 * p;
    } else if (card === 'S2' && air && (tell || strike)) {
      reach = 0; drop = tell ? 0.1 * load : -0.11 * kick;
    } else if (card === FEEDING_REACH && air && (tell || strike)) {
      pins = feedingSac(tell, tell ? load : .35 + .65 * Math.cos(4 * Math.PI * p));
      // Translate the entire airborne thrust along the locked cone. A
      // feet-anchored bend would leave the low needle tip behind the eye.
      const thrust = (tell ? -.08 * load : .12) * h;
      return { from: h, to: 0, pins,
        dx: thrust * Math.cos(item.angle), dy: thrust * Math.sin(item.angle) };
    } else if (card === 'S3' && !air && (tell || strike || state === 'recovery')) {
      reach = tell ? -0.08 * load : strike ? 0.09 * kick : 0;
      drop = tell ? -0.09 * load : strike ? 0.14 * kick : -0.08 * p;
    } else return;
  } else return;

  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -base * h, to: -v * h,
    ...(pins && { pins }),
    dx: reach * h * Math.cos(item.angle) + u * w * (1 - c) - v * h * s,
    dy: (drop + reach * 0.4 * Math.sin(item.angle)) * h - v * h * (1 - c) - u * w * s };
}
