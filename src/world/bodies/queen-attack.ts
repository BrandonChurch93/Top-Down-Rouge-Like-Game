import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { lordNumber } from '../../data/views';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

const queen = 'field-la7/enemy_la7_the_gloaming_queen';
const court = 'G8. Last Court, The Gloaming Queen';
const firstOff = ticksOf(lordNumber(court, 'firstOff_s'));
const secondOn = ticksOf(lordNumber(court, 'secondOn_s'));
const ink = 0x100f19, silver = 0xe6d9c1, bronze = 0xbd8341, cloth = 0x22505a;
type Point = readonly [number, number];

// The standing veil holds the wand high on the left for both beats.
const standing = [[80, 120], [62, 46], [179, 125], [189, 96]] as const;

// Grip, bud, mirror wrist and glass centre on the six field cuts, measured
// on the same 206 x 320 canvas. The first veil's wand actually changes sides.
const sockets = [
  [[48, 204], [8, 253], [179, 162], [189, 151]],
  [[157, 209], [190, 288], [171, 144], [185, 130]],
  [[87, 114], [61, 49], [181, 87], [193, 70]],
  [[60, 107], [24, 48], [179, 83], [191, 60]],
  [[80, 99], [56, 43], [186, 90], [194, 57]],
  [[69, 95], [82, 35], [182, 109], [195, 96]],
] as const;

export function queenAttack(it: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, bend?: PictureBend): void {
  const last = it.card === 'G8';
  const courtLine = it.card === 'G2' && it.picture !== 2;
  const throughGlass = it.card === 'G6' && it.picture === 2;
  if ((!last && !courtLine && !throughGlass && it.card !== 'G1') || it.pale !== undefined || it.deadAt !== undefined ||
      it.flags & (FLAG.stunned | FLAG.leaving | FLAG.untargetable | FLAG.open)) return;
  const strike = it.state === 'strike';
  if ((!strike && it.state !== 'tell') || it.stateSince === undefined || it.until === undefined) return;
  const phase = it.picture === 3 ? 3 : it.picture === 2 ? 2 : 1;
  if (last && phase !== 3) return;
  const primary = key === queen && it.card === 'G1' && !it.glamour;
  if (!primary && key !== queen + (phase === 1 ? '' : '_phase' + phase) + (strike ? '_strike' : '_tell')) return;
  const duration = it.until - it.stateSince, t = (sink.now ?? it.stateSince) - it.stateSince;
  if (t < 0 || t >= duration) return;
  const quiet = (it.flags & FLAG.reduceMotion) !== 0;
  const [grip, bud, wrist, glass] = primary ? standing : sockets[2 * (phase - 1) + Number(strike)]!;
  const c = Math.cos(rot), s = Math.sin(rot);
  const unit = h / 320;
  function place([u, v]: Point): Point {
    const dx = (u / 206 - 0.5) * w, dy = (v - 320) * unit;
    // Sample the unturned row; the hit vector is already in world space.
    const share = bend ? Math.max(0, Math.min(1, (dy - bend.from) / (bend.to - bend.from))) : 0;
    return [x + c * dx - s * dy + share * (bend?.dx ?? 0),
      y + s * dx + c * dy + share * (bend?.dy ?? 0)];
  }
  function stroke(a: Point, b: Point, width: number, colour: number) {
    const [ax, ay] = place(a), [bx, by] = place(b);
    const len = Math.hypot(bx - ax, by - ay), angle = Math.atan2(by - ay, bx - ax);
    sink.add('box', (ax + bx) / 2, (ay + by) / 2, len + 3 * unit, (width + 4) * unit, angle, ink, 1);
    sink.add('box', (ax + bx) / 2, (ay + by) / 2, len + unit, width * unit, angle, colour, 1);
  }
  function leaf(p: Point, angle: number, length: number, width: number, colour: number) {
    const [px, py] = place(p), turn = rot + Math.atan2(Math.sin(angle), Math.sign(w) * Math.cos(angle));
    sink.add('diamond', px, py, (length + 9) * unit, (width + 5) * unit, turn, ink, 1);
    sink.add('diamond', px, py, length * unit, width * unit, turn, colour, 1);
  }

  // Mirror Court: the true wand alone grows a glass thorn along the
  // locked bearing. Its root changes hands on the first veil's release;
  // follow that cut, never the rider or the running floor spear.
  if (courtLine) {
    const [bx, by] = place(bud);
    const p = t / duration;
    const drive = quiet ? 1 : strike ? 1.35 - .95 * Math.min(1, 2 * p)
      : .35 + .65 * Math.min(1, p * 1.5);
    const length = 46 * unit * drive;
    const ux = Math.cos(it.angle), uy = Math.sin(it.angle);
    const cx = bx + .5 * length * ux, cy = by + .5 * length * uy;
    sink.add('diamond', cx, cy, length + 8 * unit, 18 * unit, it.angle, ink, 1);
    sink.add('diamond', cx, cy, length, 12 * unit, it.angle, 0x52777a, 1);
    sink.add('diamond', cx - 2 * unit * uy, cy + 2 * unit * ux, length, 5 * unit, it.angle, 0xf0fffc, 1);
    return;
  }

  // Thorn Through Glass: roll the light on the real mirror, then twist
  // the matching wand bud at release. The full lane belongs to glassStrike.
  if (throughGlass) {
    const progress = quiet ? .5 : t / duration;
    if (!strike) {
      const key = Math.floor(5 * progress);
      leaf(glass, -.9 + .27 * key, 13 + 5 * key, 6, silver);
      return;
    }
    const twist = Math.min(1, progress * 2);
    const draw = Math.max(0, progress * 2 - 1);
    const ripple = quiet ? 0 : Math.sin(progress * Math.PI * 8) * .18;
    leaf(bud, -.85 + twist * 1.6, 32 - draw * 14, 9, 0xffdda1);
    leaf(glass, .26 + ripple, 42 - draw * 24, 9, silver);
    leaf(glass, .26 + ripple + Math.PI / 2, 55 - draw * 30, 8, 0xf0fffc);
    return;
  }

  // The bud opens on the wand itself; no ground thorns or fan borrowed
  // from the mark. The lower two sockets curl back up, clear of the feet.
  function thorn(open: number) {
    const [u, v] = bud;
    const up = phase === 1 && !primary ? -1 : 1;
    for (const side of [-1, 1]) {
      const elbow: Point = [u + side * (9 + 14 * open), v + up * 9];
      const tip: Point = [u + side * (6 + 27 * open), v - up * (9 + 8 * open)];
      stroke(bud, elbow, 5, bronze);
      stroke(elbow, tip, 3, silver);
      leaf(tip, side * up * 0.92, 22, 8, bronze);
    }
    leaf(bud, -1.32, 30, 12, 0xffdda1);
  }
  if (!last) {
    const pose = quiet ? 2 : Math.floor(4 * t / duration);
    const open = (strike ? [1, 0.85, 0.48, 0.18] : [0.06, 0.23, 0.5, 0.78])[pose]!;
    thorn(open);
    if (!strike && pose > 0) leaf(glass, 0.08, 23, 6, silver);
    return;
  }

  // Last Court: the real wrists lift pleated teal sleeves on silver birch
  // threads. The axes belong to the rosette, NOT the body's act.dir.
  function sleeve(hand: Point, side: number, lift: number) {
    const fold: Point = [hand[0] + side * (9 + 36 * lift), hand[1] + 74 - 58 * lift];
    // The tell's outer pleat ends in a free, silver-edged point. Seat its
    // broad end inside the cuff and swing only the point with the bow.
    const out: WorldSink & Pick<PictureSink, 'part'> = sink;
    const cut = queen + '_phase3_tell';
    const art = out.part && frameInfo(cut);
    if (out.part && art?.w === 206 && art.h === 320) {
      const [ax, ay] = place([hand[0] - side * 7, hand[1] + 11]);
      const [bx, by] = place(fold);
      const sign = -side * Math.sign(w);
      const scale = sign * Math.hypot(bx - ax, by - ay) / 56;
      const turn = Math.atan2(by - ay, bx - ax) - (sign > 0 ? Math.PI : 0);
      const edge = ax - 60 * scale;
      out.part(cut, ax, ay, art.w * scale, art.h * unit, turn, 0xffffff, 1,
        66 / art.w, 133 / art.h, false, Math.min(ax, edge), ay - 19 * unit,
        Math.max(ax, edge), ay + 18 * unit);
      return;
    }
    const seam: Point = [hand[0] - side * 14, hand[1] + 33];
    stroke(seam, fold, 15, cloth);
    stroke(hand, fold, 3, silver);
    leaf(fold, side * (0.4 + lift), 31, 13, silver);
  }
  if (!strike) {
    const pose = quiet ? 5 : Math.floor(6 * t / duration);
    sleeve(grip, -1, [0.15, 0.52, 0.85, 1, 0.55, 1][pose]!);
    sleeve(wrist, 1, [0.15, 0.52, 0.85, 1, 1, 0.32][pose]!);
    if (pose >= 4) leaf(glass, -1.34, 39, pose === 4 ? 6 : 14, silver);
    if (pose === 5) thorn(0.66);
    return;
  }
  // The gap is a folded sleeve, not another launch. Hold each beat still
  // under Reduce Motion but never suppress the hand change or its cutoff.
  const first = t < firstOff, second = t >= secondOn;
  const share = first ? t / firstOff : second ? (t - secondOn) / (duration - secondOn) : 0;
  const lift = quiet ? 1 : 1 - 0.73 * share * share;
  sleeve(grip, -1, first ? lift : 0);
  sleeve(wrist, 1, second ? lift : 0);
  if (first) thorn(lift);
  if (second) leaf(glass, -1.24, 44, 14 * lift, silver);
}
