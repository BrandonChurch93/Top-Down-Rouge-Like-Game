import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const base = 'field-la3/enemy_la3_the_drowned_baron';
const toll = 'B5. The Toll Returns, The Drowned Baron';
const stamp = ticksOf(enemyCardNumber('B1. Anchor Fall, The Drowned Baron', 'Keys', 'time_s'));
const lift = ticksOf(lordNumber(toll, 'outEnd_s'));
const torque = ticksOf(lordNumber(toll, 'backAt_s'));
const clamp = (t: number): number => Math.max(0, Math.min(1, t));

function beat(it: WorldItem, sink: WorldSink, key: string) {
  if (it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving | FLAG.open)) return;
  const fall = it.card === 'B1';
  if (!fall && it.card !== 'B5') return;
  const strike = it.state === 'strike';
  if (!strike && it.state !== 'tell') return;
  if (key !== base + (fall ? '' : '_phase3') + (strike ? '_strike' : '_tell')) return;
  if (it.stateSince === undefined || it.until === undefined || sink.now === undefined) return;
  const t = sink.now - it.stateSince, span = it.until - it.stateSince;
  if (t < 0 || t >= span) return;
  return { fall, strike, t, span, p: t / span };
}

// Hinge the rows of the actual painted iron. No second shaft, shadow or
// silhouette. The low anchor is on the strike in I and the tell in III.
export function baronBend(it: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (it.flags & FLAG.reduceMotion) return;
  const b = beat(it, sink, key);
  if (!b) return;
  const { fall, strike, t, span, p } = b;
  const low = fall === strike;
  let dx: number, dy: number;
  if (fall) {
    // B1: reach, roll the shoulder back over the crown, hang, then drive
    // down the locked bearing. Strike zero is NOT the moment of impact.
    const aim = Math.cos(it.angle - rot) * Math.sign(w);
    if (!strike) {
      const raise = clamp((p - .16) / .48);
      dx = .056 * aim * clamp(p / .16) - .115 * raise + .04 * clamp((p - .64) / .16);
      dy = .042 - .134 * raise;
    } else {
      const down = clamp(t / stamp) ** 2;
      const recoil = Math.sin(Math.PI * clamp((t - stamp) / (span - stamp)));
      dx = -.095 + .158 * down - .03 * recoil;
      dy = -.115 + .144 * down - .047 * recoil;
    }
  } else if (!strike) {
    // Two short taps on the paving, then brace square over the exposed seal.
    const tap = Math.max(0, 1 - Math.abs(p - .24) / .16, 1 - Math.abs(p - .68) / .16);
    dx = -.067 * Math.sin(Math.PI * p) + .045 * tap;
    dy = -.058 + .102 * tap + .044 * clamp((p - .8) / .2);
  } else {
    // B5's dry axis lives on the locked mark, not act.dir. The shoulder
    // rises in the harmless lull; the eye twists back on the inward beat.
    const up = clamp((t - lift) / (torque - lift));
    const turn = clamp((t - torque) / (span - torque));
    dx = .105 - .08 * clamp(t / lift) - .135 * turn;
    dy = .093 - .06 * clamp(t / lift) - .102 * up + .132 * turn;
  }
  const u = dx * h * Math.sign(w), v = dy * h, c = Math.cos(rot), s = Math.sin(rot);
  return { from: (low ? -.035 : -.32) * h, to: (low ? -.31 : -.79) * h,
    dx: u * c - v * s, dy: u * s + v * c };
}

export function baronAttack(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, painted?: PictureBend): void {
  const b = beat(it, sink, key);
  if (!b || !b.strike) return;
  const { fall, t, span } = b;
  if (fall ? t < stamp : t >= lift && t < torque) return;
  const back = !fall && t >= torque;
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const age = fall ? (t - stamp) / (span - stamp) : back ? (t - torque) / (span - torque) : t / lift;
  const p = quiet ? .33 : age;
  // The painted bend already includes the attack as well as any flinch.
  const bend = painted ?? baronBend(it, sink, key, x, y, w, h, rot);
  const c = Math.cos(rot), s = Math.sin(rot);
  // Strike-cut fluke sockets, measured in the 320 x 223 canvases. The
  // Baron hoists the wet anchor on the return; reverse the shed droplets.
  for (const side of [-1, 1]) {
    const u = ((fall ? side < 0 ? 230 : 304 : side < 0 ? 100 : 190) / 320 - .5) * w;
    const v = ((fall ? 190 : 49) / 223 - 1) * h;
    const weight = bend && bend.from !== bend.to ? clamp((v - bend.from) / (bend.to - bend.from)) : 0;
    const fx = x + u * c - v * s + weight * (bend?.dx ?? 0);
    const fy = y + u * s + v * c + weight * (bend?.dy ?? 0);
    for (let i = 0; i < 3; i++) {
      const a = rot + (fall ? -1 : 1) * Math.PI / 2 + Math.sign(w) * side * (.24 + i * .39);
      const d = (.035 + (back ? 1 - p : p) * (.16 - i * .035)) * h;
      const px = fx + Math.cos(a) * d, py = fy + Math.sin(a) * d;
      const r = (.026 - i * .004) * h, alpha = quiet ? 1 : 1 - p * p;
      sink.add('disc', px, py, r * 1.85, r, a, 0x102426, alpha);
      sink.add('disc', px, py, r * 1.54, r * .68, a, 0x68b8ad, alpha);
      sink.add('disc', px, py - r * .22, r * .84, r * .32, a, 0xe5f4d5, alpha);
    }
  }
}
