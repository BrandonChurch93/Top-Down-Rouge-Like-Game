import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { lineNumber } from './plan';

const base = 'field-la3/enemy_la3_the_drowned_baron';
const breath = 'B3. Mire Breath, The Drowned Baron';
const nearEnd = ticksOf(lordNumber(breath, 'nearEnd_s'));
const farAt = ticksOf(enemyCardNumber(breath, 'Keys', 'time_s'));
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const gateKey = ticksOf(lineNumber('lord_gate_key_every_s'));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function lordBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const card = item.card;
  if (item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.open | FLAG.leaving | FLAG.reduceMotion) ||
    sink.now === undefined || item.stateSince === undefined || item.until === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const p = t / span;
  if (!card && (item.state === 'entry' || item.state === 'break')) {
    if (!(item.flags & FLAG.untargetable) || item.pale !== undefined || item.form !== 'boss') return;
    let from: number, to: number, reach: number, drop: number;
    if (item.state === 'entry') {
      if (key !== base || (item.picture ?? 1) !== 1) return;
      // Draw the shouldered iron out of the water and take its weight.
      from = .15; to = .8;
      const rise = ease(p / .52), seat = ease((p - .52) / .14), rest = ease((p - .66) / .34);
      reach = -.09 * (1 - rise) + .04 * (seat - rest);
      drop = .22 - .27 * rise + .13 * seat - .08 * rest;
    } else {
      // The new standing cut is already on screen at gate zero.
      if ((item.picture !== 2 && item.picture !== 3) || key !== base + '_phase' + item.picture) return;
      const first = ease(t / gateKey), second = ease((t - gateKey) / gateKey);
      const settle = ease((t - 2 * gateKey) / (span - 2 * gateKey));
      if (item.picture === 2) {
        // Slip the long trailing arm down to the hips, then drag it back up.
        from = .045; to = .59;
        reach = .09 - .19 * first + .14 * second - .04 * settle;
        drop = -.09 + .36 * first - .31 * second + .04 * settle;
      } else {
        // Brace over the low flukes as the seal gives, then straighten
        // above the newly exposed knee. Never move the planted iron.
        from = .31; to = .84;
        reach = -.06 + .16 * first - .13 * second + .03 * settle;
        drop = -.11 + .28 * first - .23 * second + .06 * settle;
      }
    }
    const x = reach * Math.sign(w), c = Math.cos(rot), s = Math.sin(rot);
    return { from: -from * h, to: -to * h, dx: h * (x * c - drop * s), dy: h * (x * s + drop * c) };
  }
  if (card !== 'B2' && card !== 'B3' && card !== 'B4' && card !== 'B6') return;
  const tell = item.state === 'tell';
  if (!tell && item.state !== 'strike') return;
  const phase = item.picture === 3 ? 3 : item.picture === 2 ? 2 : 1;
  if (card !== 'B3' && phase !== (card === 'B6' ? 3 : 2)) return;
  if (key !== base + (phase === 1 ? '' : '_phase' + phase) + '_' + item.state) return;
  let from = 0.22, to = 0.59, reach: number, drop: number;
  switch (card) {
    case 'B2': {
      // Sweep the low iron past his hip, then push the free palm out.
      // Draw it back with the closing wall, not toward the rider.
      const sweep = Math.sin(Math.PI * clamp(p / 0.76));
      reach = tell ? -0.15 * sweep : 0.17 - 0.24 * p;
      drop = tell ? 0.08 * sweep - 0.08 * clamp((p - 0.5) * 3) : -0.06 + 0.14 * p;
      break;
    }
    case 'B3': {
      // The fist opens between jets. Even a clipped second ring keeps the
      // wrist gesture; only the simulation decides whether it hits.
      if (tell) {
        reach = -0.11 * clamp(p * 3) + 0.07 * clamp((p - 0.52) * 3);
        drop = 0.14 * Math.sin(Math.PI * p) - 0.06 * p;
      } else if (t < nearEnd) {
        reach = 0.04;
        drop = -0.15 + 0.11 * t / nearEnd;
      } else if (t < farAt) {
        reach = 0.04 - 0.1 * (t - nearEnd) / (farAt - nearEnd);
        drop = 0.035;
      } else {
        const release = (t - farAt) / (span - farAt);
        reach = 0.17 - 0.13 * release;
        drop = -0.08 + 0.17 * release;
      }
      break;
    }
    case 'B4': {
      // Fold the cape to the boot line without moving the body anchor.
      // The act ends at the later clipped wake, not the maximum travel time.
      from = 0.055; to = 0.65;
      const sinkIn = clamp(p / 0.65);
      reach = tell ? -0.1 * clamp((p - 0.72) / 0.2) : 0.08 * (1 - p);
      drop = tell ? 0.28 * sinkIn : 0.19 - 0.27 * clamp(p * 3) + 0.14 * clamp((p - 0.68) / 0.32);
      break;
    }
    case 'B6': {
      // Phase III swaps the low flukes for an overhead grip at upwell.
      from = tell ? 0.08 : 0.32; to = tell ? 0.47 : 0.79;
      reach = tell ? -0.12 * Math.sin(Math.PI * p) : 0.08 * clamp(p * 3);
      drop = tell ? 0.12 * clamp((p - 0.54) * 3) : -0.13 + 0.15 * clamp((p - 0.75) * 4);
      break;
    }
  }
  const x = reach * Math.sign(w), c = Math.cos(rot), s = Math.sin(rot);
  return { from: -from * h, to: -to * h, dx: h * (x * c - drop * s), dy: h * (x * s + drop * c) };
}
