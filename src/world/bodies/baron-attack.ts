import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { lineNumber } from './plan';

const base = 'field-la3/enemy_la3_the_drowned_baron';
const gateKey = ticksOf(lineNumber('lord_gate_key_every_s'));
const toll = 'B5. The Toll Returns, The Drowned Baron';
const stamp = ticksOf(enemyCardNumber('B1. Anchor Fall, The Drowned Baron', 'Keys', 'time_s'));
const lift = ticksOf(lordNumber(toll, 'outEnd_s'));
const torque = ticksOf(lordNumber(toll, 'backAt_s'));
const clamp = (t: number): number => Math.max(0, Math.min(1, t));

function beat(it: WorldItem, sink: WorldSink, key: string, standing = false) {
  if (it.deadAt !== undefined || it.flags & (FLAG.stunned | FLAG.leaving | FLAG.open)) return;
  const fall = it.card === 'B1';
  const basin = it.card === 'B6' && it.basinArm === 'stem';
  if (!fall && !basin && it.card !== 'B5') return;
  const strike = it.state === 'strike';
  if (!strike && it.state !== 'tell') return;
  if (standing) {
    if (!fall || key !== base || 'field-la3/' + it.look !== base || (it.picture ?? 1) !== 1 ||
        it.kind !== 'enemy' || (it.form !== 'boss' && it.form !== 'lord') ||
        it.pale !== undefined || it.glamour || it.flags & FLAG.untargetable) return;
  } else if (key !== base + (fall ? '' : '_phase3') + (strike ? '_strike' : '_tell')) return;
  if (it.stateSince === undefined || it.until === undefined || sink.now === undefined) return;
  const t = sink.now - it.stateSince, span = it.until - it.stateSince;
  if (t < 0 || t >= span) return;
  return { fall, basin, strike, t, span, p: t / span };
}

// Hinge the rows of the actual painted iron. No second shaft, shadow or
// silhouette. The low anchor is on the strike in I and the tell in III.
export function baronBend(it: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (it.flags & FLAG.reduceMotion) return;
  const b = beat(it, sink, key, key === base);
  if (!b || b.basin) return; // lordBendLA3 owns the B6 knee, bow and lift.
  const { fall, strike, t, span, p } = b;
  if (key === base) {
    if (!w || !h) return;
    // Standing iron is behind the shoulder: the ordinary forward lean
    // lifts it on impact. Work in the 320x223 painting around the boots.
    const drive = strike ? clamp(t / stamp) ** 2 : 0;
    const hoist = strike ? 1 - drive : clamp((p - .16) / .48);
    const slam = drive * (1 - clamp((t - stamp) / Math.max(1, span - stamp)));
    const reach = strike ? hoist : clamp(p / .16);
    const c = Math.cos(rot), s = Math.sin(rot), scale = Math.abs(w) / 320;
    const cols = [0, 40, 105, 210, 296, 320];
    const points = [0, 49, 100, 172, 223].flatMap(row => cols.map(col => {
      const iron = clamp((210 - col) / 105), hand = clamp((col - 210) / 86);
      const upper = clamp((210 - row) / 110);
      const dx = upper * (18 * hand * reach - 9 * hoist + (16 + 12 * iron) * slam);
      const dy = upper * ((18 + 23 * iron) * slam - (5 + 29 * iron) * hoist);
      const x = (col - 160 + dx) * w / 320, y = (row - 223 + dy) * scale;
      const u = col / 320, v = row / 223;
      return { u, v, du: (c*x + s*y)/w - (u - .5), dv: (c*y - s*x)/h - (v - 1) };
    }));
    return { from: 0, to: 0, dx: 0, dy: 0, pins: { columns: cols.length, points } };
  }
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
  // The Baron may be well off the central plug. Keep the high water on
  // his knees until the flukes land, then drain with the floor's seal.
  if (it.state === 'break' && key === base + '_phase3' && it.stateSince !== undefined && sink.now !== undefined) {
    const t = sink.now - it.stateSince;
    const drain = t < gateKey ? 0 : it.flags & FLAG.reduceMotion ? 1 : clamp((t - gateKey) / gateKey);
    if (drain === 1) return;
    const depth = h * (.44 - .35 * drain);
    const width = h * (1.42 - .48 * drain);
    const fade = 1 - drain * drain;
    sink.picture('floor-la3/pool_2', x, y - depth * .27, width, depth * 1.65, 0,
      0xbdd6cf, .94 * fade, .5, .5);
    // Broken glints across the iron and cloth, not a closed hazard rim.
    for (const side of [-1, 1]) {
      const px = x + side * width * .16;
      const py = y - depth * (side < 0 ? .79 : .73);
      sink.add('disc', px, py, width * .12, h * .018, -.04 * side, 0x94b29a, .64 * fade);
      sink.add('disc', px + width * .05, py + h * .038, width * .052, h * .01,
        .03 * side, 0xdee4c6, .72 * fade);
    }
    return;
  }
  const b = beat(it, sink, key);
  if (!b || (!b.strike && !b.basin)) return;
  if (b.basin) {
    // As the gutter reaches its join, split the water on the low iron.
    // The same two streams crest on the lifted flukes at strike zero.
    const still = (it.flags & FLAG.reduceMotion) !== 0;
    const split = b.strike ? 1 : clamp((b.p - 5/8) / (3/8));
    if (!split) return;
    const p = still ? .4 : b.strike ? b.p : split;
    const reach = b.strike ? .22 + .16 * Math.sin(Math.PI * p) : .22 * p;
    const fade = b.strike ? clamp((1 - p) * 6) : p;
    const v = ((b.strike ? 49 : 194) / 223 - 1) * h;
    const k = painted && painted.from !== painted.to ? clamp((v - painted.from) / (painted.to - painted.from)) : 0;
    // Assign the two ends of the locked crossbar to the nearest painted
    // flukes. On a north/south stem a left-facing grip swaps those ends.
    const across = it.angle + Math.PI / 2;
    const swap = w * Math.cos(across - rot) < 0 ? -1 : 1;
    for (const side of [-1, 1]) {
      const u = ((b.strike ? 145 + 45 * side : 62 + 39 * side) / 320 - .5) * w;
      const fx = x + u * Math.cos(rot) - v * Math.sin(rot) + k * (painted?.dx ?? 0);
      const fy = y + u * Math.sin(rot) + v * Math.cos(rot) + k * (painted?.dy ?? 0);
      const a = side === swap ? across : across + Math.PI;
      for (let i = 0; i < 3; i++) {
        const d = h * reach * (.28 + .32 * i);
        const px = fx + Math.cos(a) * d;
        const py = fy + Math.sin(a) * d + h * (.018 * i * i - .045 * i);
        const r = h * (.034 - .006 * i);
        sink.add('disc', px, py, 1.9*r, r, a, 0x172a25, fade);
        sink.add('disc', px, py, 1.55*r, .64*r, a, 0x94b29a, fade);
        sink.add('disc', px, py - .18*r, .92*r, .29*r, a, 0xdee4c6, fade);
      }
    }
    return;
  }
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
