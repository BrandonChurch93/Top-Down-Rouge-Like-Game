// THE WALL OF A BOSS'S RING, LAND 1: its stakes, its torn blue banners and a Runner's two gates, laid from the
// pictures of the walls' part (assets-src/walls-la1/ring.py through make.py; look.ts, RING_WALL).
//
// THE PLAN: "Above the band a low wall of the land's own material rises in 0.5 s at the end of the warning:
// Borderland Keep, sharpened stakes and torn blue banners" (game-plan/ENEMIES-bosses.md l.83); "When the boss
// dies the wall breaks apart into experience gems that scatter inward ... and the band fades" (l.86); a
// Runner's ring has "two gates on opposite sides, at the top and the bottom of the ring (LR277), drawn as
// barred gaps in the wall" (l.540), and "The gate farthest from the knight unbars" (l.542).
//
// THE ITEM (behind the seam until the contract holds the kind and the scene lists it, the scene's round T48;
// the lead's yes of Dec 5, 2026, 4:59 AM MT): a kind of its own for the wall, `RING_WALL_KIND`, at the ring's
// place; `size` the ring's radius; while the ring is locked the flag FLAG.set and `t` the share of the rise
// that has run; the boss dead, the form 'dead' and `t` the share of the band's fade that has run; `gates` the
// list of the rules (BossFight.ring.gates: the angle `dir` from the ring's middle and whether it stands open),
// absent on a ring with none. All of it is what the arena's item carries today, and the gates. The band
// itself stays the marks' painter's.
//
// HOW IT IS LAID:
//   1. The ground is flat to the screen (LR230): the ring is a true circle and every stake stands upright, a
//      picture of its own with its foot on the ground, never scaled and never turned.
//   2. THE WALL STANDS IN THE BAND AND HIDES NO FLOOR OF THE RING: on the upper half and at the sides a foot
//      stands in the band and the stake rises up the screen, away from the ring; on the lower half the foot
//      stands lower by the sine of its place, so that at the lowest point the stake's tip lies in the band and
//      the stake hangs down the screen. No px of any piece lies inside the solid edge (a test holds it by
//      every laid picture's whole box, rising, standing and broken).
//   3. The stakes are walked along that foot line at one pitch; a hash of the place's count picks which of
//      the twelve stands there and HOW FAR IT IS SUNK INTO THE GROUND: a whole number of device px down the
//      screen (the sink's `pixelL`), so the tips are uneven and no picture is scaled. WHAT IS SUNK IS CUT FROM
//      ITS FOOT (`cutFoot`, the twelfth number of `WorldSink.picture`; the lead's ruling of Dec 5, 2026,
//      9:15 AM MT on the twenty-ninth sheet's fault "the feet are as uneven as the tips"): the foot of what
//      is drawn stands on the foot line under every stake, level. Laid from the highest to the lowest, so
//      that a lower one lies over a higher one.
//   4. The torn banners hang to each side of the highest and of the lowest point, each with its spar on the
//      tips' line.
//   5. A Runner's gates are read off the item's list: a gate whose `dir` points up the screen stands at the
//      top, else at the bottom; barred, one picture between the two posts' feet; open, its two posts, the
//      bars leaning outside. No stake and no banner stands in a gate's way.
//   6. THE RISE AND THE BREAK run by the item's share alone (look.ts, RING_WALL.rise and .fall). THE RISE IS
//      NO SQUASH (the same ruling; the sheet's fault "while it rises each stake is its picture squashed from
//      the foot"): a stake and a gate come up OUT OF THE GROUND, laid lower by what is still hidden and that
//      much cut from the foot, so the foot of what is drawn never moves; a banner hangs where it hangs and is
//      shown from its spar down, the rest cut. What is hidden is a whole number of device px. A sink that
//      leaves `cutFoot` unread draws the frame whole (the contract's word): the scene's sink of the draw
//      reads it from its T48 on. IN THE BREAK A BANNER FALLS WITH ITS STAKES (the lead's ruling of Dec 5, 2026,
//      5:23 PM MT, on the forty-first sheet's fault "the banners thin in place, they do not fall"): from a
//      moment of its own it comes down from where it hung, faster as it goes, at its whole strength: laid
//      lower by what has come down and that much cut from its foot (whole device px), so its lower edge
//      never passes where it hung to and no px of it comes inside the solid edge; all are down by the share
//      the last stake breaks by.
//   7. IT KEEPS OFF THE FOOT OF A SOLID OF THE MAP THAT STANDS IN THE BAND (row (c) of the lead's ruling of
//      Dec 6, 2026, 12:49 AM MT, on the forty-seventh sheet, where the stakes ran through things of the map:
//      "a solid that cannot break (a pillar, a stone, a wall of the map) keeps its place, and there, alone,
//      the pieces of the ring are not laid over its foot: that last is yours, by the list of the scene").
//      THE LIST (the contract's word since its e05eb983, `WorldItem.solids` on this kind alone; the scene fills it):
//      `solids` on the wall's item, each a standing solid's own five numbers (its middle `x`, `y`, its radius
//      `size`, its half spine `x2`, `y2`; 0, 0: round). Which of them stand in the band the wall reads itself,
//      by the field's own word for it (src/sim/field/index.ts, THE BAND OF A RING IS CLEAR: from the ring's
//      radius to it and boss_arena_band_L, a thing in it "where any part of its circle lies between the two
//      reaches"), so the scene may list more than those. PICK (the ruling's "not laid over its foot"): a
//      stake is left out where the box of its picture as it stands risen, or of its shade, meets such a foot;
//      it is the same stake all through the rise, and in the break the broken picture of its place is not
//      laid either, nor one of a place beside it that would lie over the foot; a banner is left out where its
//      whole box meets a foot. Everything else of the wall is laid as without the solid. PICK: a gate of a
//      Runner's ring is laid whatever stands at it: its picture says what the rules hold there, a barred way.
//   8. A GATE AT THE RING'S LEFT OR RIGHT (the lead's bb59 of Dec 10, 2026, his working pick on the keeper's row
//      O2683: "where no spot the lock may take has a top or a bottom gate to leave by without a pocket more for
//      the knight, the two gates lie left and right. Everywhere else LR277 stands"). A gate whose `dir` lies
//      nearer a side than the top or the bottom is a side gate. No stake and no banner is laid whose picture,
//      as it stands whole, lies on that side of the ring and reaches into the gap's rows (RING_GATE.widthL and
//      the two posts, about the ring's middle); the top and the bottom stand as a closed ring's.
//      Turn the Keep's timber gate onto the band, tips outward. The open halves start at the two
//      jambs, with the entire clear way between them. Stakes and banners stay upright.
// It reads the item and the sink's px, asks no clock, changes nothing and keeps nothing between two pictures.
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../contracts/world';
import { mix32 } from '../../core/rng';
import { proseNumber } from '../../data/views';
import { ANY, FLAG, frameInfo, paint, register, unregister } from '../index';
import type { FrameInfo } from '../index';
import { LANDS } from './index';
import { PACK } from './layout';
import { RING_GATE, RING_WALL } from './look';
import { ringGate } from './ring-gate';

/** The kind of the wall's item: the contract's own word. */
export const RING_WALL_KIND: WorldKind = 'arenaWall';

/** A solid of the map that cannot break, as the scene lists it on the wall's item: the contract's own form, its item's five numbers (see 7). */
type Stood = NonNullable<WorldItem['solids']>[number];

const TURN = Math.PI * 2;
const WHITE = 0xffffff;
const F = RING_WALL.frames;
const named = (frame: string): string => `${RING_WALL.part}/${frame}`;
const clamp01 = (v: number): number => (v > 0 ? (v < 1 ? v : 1) : 0);

interface Piece {
  frame: string; f: FrameInfo; x: number; y: number; key: number;
  /** The share of its frame cut from its foot (`cutFoot`), and how strong it is drawn. */
  cut: number; alpha: number;
  /** A stake: a shade lies at its foot on the foot line, `shadeY`, as strong as the stake stands (`up`). */
  shade: boolean; shadeY: number; up: number;
}

/** How near the ring's middle the box of a picture laid at (x, y) comes. */
function nearest(f: FrameInfo, x: number, y: number, cx: number, cy: number): number {
  const x0 = x - f.ax * f.wL, y0 = y - f.ay * f.hL;
  return Math.hypot(Math.max(x0 - cx, 0, cx - (x0 + f.wL)), Math.max(y0 - cy, 0, cy - (y0 + f.hL)));
}

/** How near the point (px, py) comes to the box from (x0, y0) to (x1, y1): 0 inside it. */
const toBox = (px: number, py: number, x0: number, y0: number, x1: number, y1: number): number =>
  Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1));

/** How near the point (px, py) comes to the stretch from (ax, ay) to (bx, by). */
function toStretch(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
  const u = len > 0 ? clamp01(((px - ax) * dx + (py - ay) * dy) / len) : 0;
  return Math.hypot(px - ax - dx * u, py - ay - dy * u);
}

/**
 * How near the box from (x0, y0) to (x1, y1) comes to a solid's spine: 0 where the spine enters the box. Two
 * shapes with no hollow that do not meet are nearest at a corner of one: an end of the spine, or a corner of the box.
 */
function boxToSpine(x0: number, y0: number, x1: number, y1: number, s: Stood): number {
  const ax = s.x - s.x2, ay = s.y - s.y2, bx = s.x + s.x2, by = s.y + s.y2;
  let near = Math.min(toBox(ax, ay, x0, y0, x1, y1), toBox(bx, by, x0, y0, x1, y1));
  if (near === 0 || (s.x2 === 0 && s.y2 === 0)) return near;
  // The share of the spine that lies in the box, cut side by side: any left, and the spine enters the box.
  const dx = bx - ax, dy = by - ay;
  let u0 = 0, u1 = 1;
  for (const [d, lo, hi] of [[dx, x0 - ax, x1 - ax], [dy, y0 - ay, y1 - ay]] as const) {
    if (d === 0) { if (lo > 0 || hi < 0) u1 = -1; continue; }
    const p = lo / d, q = hi / d;
    u0 = Math.max(u0, Math.min(p, q));
    u1 = Math.min(u1, Math.max(p, q));
  }
  if (u0 <= u1) return 0;
  near = Math.min(near, toStretch(x0, y0, ax, ay, bx, by), toStretch(x1, y0, ax, ay, bx, by), toStretch(x0, y1, ax, ay, bx, by), toStretch(x1, y1, ax, ay, bx, by));
  return near;
}

interface Rim {
  upright: string[];
  broken: string[];
}

export const paintRingWall: WorldPainter = (item, sink) => drawRing(item, sink);

/** The original palisade and the later rims share the same rise, solid holes and break. */
function drawRing(item: WorldItem, sink: WorldSink, rim?: Rim): void {
  const dead = item.form === 'dead';
  if (!dead && (item.flags & FLAG.set) === 0) return;
  const t = clamp01(item.t);
  if (dead && t >= 1) return;
  const stakes: FrameInfo[] = [];
  let tall = 0, wide = 0;
  const variants = rim?.upright.length ?? RING_WALL.stakes;
  const stakeKey = (i: number): string => rim ? rim.upright[i]! : named(`${F.stake}${i}`);
  for (let i = 0; i < variants; i++) {
    const f = frameInfo(stakeKey(i));
    if (f === null) return;
    stakes.push(f);
    tall = Math.max(tall, f.hL);
    wide += f.wL / variants;
  }
  const cx = item.x, cy = item.y, r = item.size;
  const bandL = proseNumber('boss_arena_band_L');
  const foot = r + bandL * RING_WALL.footInBand;
  const low = r + bandL * RING_WALL.tipInBand;
  /** The foot of a thing `h` tall at the place `a` of the ring (see 2). */
  const footOf = (a: number, h: number): { x: number; y: number } => {
    const s = Math.sin(a);
    if (rim) {
      // Project the inward corner of the upright sprite onto the radius.
      // Even on the lower diagonals its top must not cover a warning.
      const c = Math.cos(a);
      const inset = Math.abs(c) * wide / 2 + Math.max(0, s) * h;
      const d = Math.max(foot, r + inset + bandL * RING_WALL.tipInBand);
      return { x: cx + c * d, y: cy + s * d };
    }
    const d = s > 0 ? foot + (low + h - foot) * s : foot;
    return { x: cx + Math.cos(a) * d, y: cy + s * d };
  };
  // The foot line's length, from the top, clockwise on the screen.
  const n = RING_WALL.fine;
  const along = new Float64Array(n + 1);
  let before = footOf(-TURN / 4, tall);
  for (let i = 1; i <= n; i++) {
    const at = footOf(-TURN / 4 + (i / n) * TURN, tall);
    along[i] = along[i - 1]! + Math.hypot(at.x - before.x, at.y - before.y);
    before = at;
  }
  const whole = along[n]!;
  const count = Math.max(1, Math.round(whole / (wide * (rim ? 0.7 : RING_WALL.pitchShare))));

  // The gates, each read off its own angle: one nearer the top or the bottom than a side is the sheet's picture
  // there (LR277); one nearer a side is a SIDE gate (see 8).
  const gates = item.gates ?? [];
  const barred = rim ? null : frameInfo(named(F.barred));
  const openLeft = frameInfo(named(F.openLeft));
  const openRight = frameInfo(named(F.openRight));
  const upDown = (dir: number): boolean => Math.abs(Math.sin(dir)) >= Math.abs(Math.cos(dir));
  const gateTop = !rim && barred === null ? undefined : gates.find((g) => upDown(g.dir) && Math.sin(g.dir) < 0);
  const gateBottom = !rim && barred === null ? undefined : gates.find((g) => upDown(g.dir) && Math.sin(g.dir) >= 0);
  const sideGates = gates.filter((g) => !upDown(g.dir));
  // A side gate's rows: the clear way and the two posts, up and down the screen from the ring's middle.
  const sideHalf = RING_GATE.widthL / 2 + RING_GATE.post.alongL;
  /** Whether what is drawn from (x0, y0) to (x1, y1) lies on a side gate's side of the ring and reaches into its rows. */
  const inSideGate = (x0: number, y0: number, x1: number, y1: number): boolean => {
    if (!(y1 > cy - sideHalf && y0 < cy + sideHalf)) return false;
    for (const g of sideGates) if (Math.cos(g.dir) * ((x0 + x1) / 2 - cx) > 0) return true;
    return false;
  };
  // How far to each side of a gate's middle no stake stands: half the clear way, a post, and a little.
  const post = barred === null ? 0 : (barred.wL - RING_GATE.widthL) / 2;
  const free = rim ? sideHalf : RING_GATE.widthL / 2 + post + wide * RING_WALL.gateGap;
  // The solids of the map that stand in the band (see 7): any part of the foot between the ring's radius and the band's outer reach.
  const listed = item.solids;
  const stood = listed === undefined ? [] : listed.filter((s) => {
    const far = Math.max(Math.hypot(s.x - s.x2 - cx, s.y - s.y2 - cy), Math.hypot(s.x + s.x2 - cx, s.y + s.y2 - cy)) + s.size;
    return far > r && toStretch(cx, cy, s.x - s.x2, s.y - s.y2, s.x + s.x2, s.y + s.y2) - s.size < r + bandL;
  });
  /** Whether the box from (x0, y0) to (x1, y1) lies over the foot of one of them. */
  const overFoot = (x0: number, y0: number, x1: number, y1: number): boolean => {
    for (const s of stood) if (boxToSpine(x0, y0, x1, y1, s) < s.size) return true;
    return false;
  };
  /** Whether the frame `f`, laid whole with its anchor at (x, y), lies over one. */
  const frameOverFoot = (f: FrameInfo, x: number, y: number): boolean => {
    if (stood.length === 0) return false;
    const x0 = x - f.ax * f.wL, y0 = y - f.ay * f.hL;
    return overFoot(x0, y0, x0 + f.wL, y0 + f.hL);
  };
  const sh = RING_WALL.shade;
  /** Whether a stake `f` with its foot at (x, y), sunk by `sunk`, lies over one as it stands risen, by its picture or by its shade. */
  const stakeOverFoot = (f: FrameInfo, x: number, y: number, sunk: number): boolean => {
    if (stood.length === 0) return false;
    // risen, it is laid lower by what is sunk and that much is cut from its foot: its top lies lower, its foot where it was
    const x0 = x - f.ax * f.wL, y0 = y - f.ay * f.hL;
    return overFoot(x0, y0 + sunk, x0 + f.wL, y0 + f.hL) || overFoot(x - wide * sh.wide, y - wide * sh.deep, x + wide * sh.wide, y + wide * sh.deep);
  };

  /** Whether a thing `w` wide at `x` on the upper (`up`) or the lower half stands in a gate's way. */
  const inGate = (x: number, w: number, up: boolean): boolean => (up ? gateTop : gateBottom) !== undefined && Math.abs(x - cx) < free + w / 2;

  // THE RISE: the highest point first, the lowest last; a thing at the place `a` starts at `startOf(a)` of the share.
  const rise = RING_WALL.rise, fall = RING_WALL.fall;
  const startOf = (a: number): number => ((1 + Math.sin(a)) / 2) * (1 - rise.each);
  const eased = (p: number): number => 1 - (1 - p) * (1 - p);
  const risen = (a: number): number => (dead ? 1 : eased(clamp01((t - startOf(a)) / rise.each)));
  // THE BREAK: what lies and the gates fade from `fadeFrom` on; a banner falls with its stakes, all down by `by`.
  const lying = dead ? 1 - clamp01((t - fall.fadeFrom) / (1 - fall.fadeFrom)) : 1;

  // The sink of a stake: whole device px, as many steps as lie in the look's sink.
  const px = sink.pixelL !== undefined && sink.pixelL > 0 ? sink.pixelL : 0;
  const steps = px > 0 ? Math.floor(RING_WALL.sinkL / px + 1e-9) : 0;
  /** What is hidden of a thing `h` tall that stands `up` of the way, `sunk` of it in the ground for good: whole device px. */
  const hiddenOf = (h: number, up: number, sunk: number): number => {
    const hid = h - up * (h - sunk);
    return px > 0 ? Math.min(h, Math.max(sunk, Math.round(hid / px) * px)) : hid;
  };

  const pieces: Piece[] = [];
  let j = 0;
  for (let k = 0; k < count; k++) {
    const want = ((k + 0.5) / count) * whole;
    while (j < n && along[j + 1]! < want) j++;
    const a = -TURN / 4 + ((j + (want - along[j]!) / Math.max(along[j + 1]! - along[j]!, 1e-9)) / n) * TURN;
    const which = mix32(k + 1) >>> 0;
    const i = which % variants;
    const f = stakes[i]!;
    const at = footOf(a, tall);
    if (inGate(at.x, f.wL, Math.sin(a) < 0)) continue;
    // Two more numbers of the same hash, each 0 to 1: how far the foot is sunk, and when the stake breaks.
    const u = ((which >>> 8) & 0xff) / 0xff, v = ((which >>> 16) & 0xff) / 0xff;
    const sunk = Math.round(u * steps) * px;
    const y = at.y + sunk;
    // A solid of the map stands in the band here (see 7): no stake, whole, rising or broken.
    if (stakeOverFoot(f, at.x, at.y, sunk)) continue;
    // A side gate's way (see 8): no stake whose picture, as it stands whole, reaches into the gap's rows.
    if (sideGates.length > 0) {
      const down = hiddenOf(f.hL, 1, sunk);
      const x0 = at.x - f.ax * f.wL, y0 = at.y + down - f.ay * f.hL;
      if (inSideGate(x0, y0, x0 + f.wL, y0 + f.hL - down)) continue;
    }
    if (dead && t > v * fall.by) {
      // Broken: the first of the three pictures, from the hash on, whose whole box lies outside the solid edge.
      const broken = rim?.broken ?? F.broken;
      for (let b = 0; b < broken.length; b++) {
        const key = broken[(which + b) % broken.length]!;
        const frame = rim ? key : named(key);
        const bf = frameInfo(frame);
        if (bf === null || nearest(bf, at.x, y, cx, cy) < r) continue;
        // (the one that would lie without the solid, or none: nothing of the wall changes for a solid but what is left out)
        if (!frameOverFoot(bf, at.x, y)) pieces.push({ frame, f: bf, x: at.x, y, key: y, cut: 0, alpha: lying, shade: false, shadeY: y, up: 1 });
        break;
      }
      continue;
    }
    // Standing: laid lower by what is hidden (what is sunk, and while it rises what has not come up) and
    // that much cut from the foot: the foot of what is drawn stands on the foot line. Sorted as it stands whole.
    const up = risen(a);
    const hidden = hiddenOf(f.hL, up, sunk);
    if (up > 0 && hidden < f.hL) pieces.push({ frame: stakeKey(i), f, x: at.x, y: at.y + hidden, key: y, cut: hidden / f.hL, alpha: 1, shade: true, shadeY: at.y, up });
  }
  // The banners: each with its spar on the tips' line at its place, laid after the stakes it hangs on; it
  // unrolls from the spar once its stakes are half up: it hangs where it hangs, what has not unrolled cut.
  for (let b = 0; !rim && b < RING_WALL.bannerAt.length; b++) {
    const frame = named(`${F.blue}${b % RING_WALL.blues}`);
    const f = frameInfo(frame);
    if (f === null) continue;
    const a = RING_WALL.bannerAt[b]! * TURN;
    const at = footOf(a, tall);
    const lower = Math.sin(a) > 0;
    if (inGate(at.x, f.wL, !lower)) continue;
    // The corner of the picture nearest the ring's middle is kept outside the solid edge (see 2).
    const near = Math.max(0, Math.abs(at.x - cx) - f.wL / 2);
    const keep = lower ? low : r + bandL * RING_WALL.bannerInBand;
    const reach = Math.sqrt(Math.max(0, keep * keep - near * near));
    const y = lower ? Math.max(at.y - tall, cy + reach) : Math.min(at.y - tall, cy - reach - f.hL);
    // Unrolling, hanging or falling it lies inside its whole box where it hangs: over a solid's foot it is not hung (see 7).
    if (frameOverFoot(f, at.x, y)) continue;
    // Nor in a side gate's way (see 8).
    if (sideGates.length > 0 && inSideGate(at.x - f.ax * f.wL, y - f.ay * f.hL, at.x - f.ax * f.wL + f.wL, y - f.ay * f.hL + f.hL)) continue;
    if (dead) {
      // THE FALL: its own number of the hash (as a stake's, past the stakes' own) says when it lets go, so that
      // it is down by `by`; it comes down over `fall.banner` of the share, faster as it goes.
      const v = ((mix32(count + b + 1) >>> 16) & 0xff) / 0xff;
      const p = clamp01((t - v * (fall.by - fall.banner)) / fall.banner);
      const fallen = px > 0 ? Math.round((p * p * f.hL) / px) * px : p * p * f.hL;
      if (p < 1 && fallen < f.hL) pieces.push({ frame, f, x: at.x, y: y + fallen, key: at.y + f.wL, cut: fallen / f.hL, alpha: 1, shade: false, shadeY: y, up: 1 });
      continue;
    }
    const from = Math.min(startOf(a) + rise.each / 2, 1 - rise.banner);
    const up = eased(clamp01((t - from) / rise.banner));
    const rolled = hiddenOf(f.hL, up, 0);
    if (up > 0 && rolled < f.hL) pieces.push({ frame, f, x: at.x, y, key: at.y + f.wL, cut: rolled / f.hL, alpha: 1, shade: false, shadeY: y, up });
  }
  // The gates of a Runner's ring (LR277): they rise with the wall at their place and fade with what lies.
  for (const [gate, top] of [[gateTop, true], [gateBottom, false]] as const) {
    if (gate === undefined || barred === null) continue;
    const up = risen(top ? -TURN / 4 : TURN / 4);
    if (up <= 0) continue;
    const list = gate.open ? [[F.openLeft, -RING_GATE.widthL / 2, openLeft], [F.openRight, RING_GATE.widthL / 2, openRight]] as const : [[F.barred, 0, barred]] as const;
    for (const [frame, dx, f] of list) {
      if (f === null) continue;
      const y = top ? cy - foot : cy + low + f.hL;
      const hidden = hiddenOf(f.hL, up, 0);
      if (hidden < f.hL) pieces.push({ frame: named(frame), f, x: cx + dx, y: y + hidden, key: y, cut: hidden / f.hL, alpha: lying, shade: false, shadeY: y, up });
    }
  }
  // The side gates (see 8), flat on the ground under every shade and stake: as strong as the wall stands at
  // their place while it rises, fading with what lies once the boss is dead.
  for (const g of sideGates) {
    if (rim) break;
    const share = risen(g.dir) * lying;
    if (share <= 0) continue;
    const side = Math.cos(g.dir), turn = g.dir + TURN / 4;
    const x = cx + side * low;
    if (g.open && openLeft && openRight) {
      const half = RING_GATE.widthL / 2;
      sink.picture(named(F.openLeft), x, cy - side * half, openLeft.wL, openLeft.hL, turn, WHITE, share, 1, 1);
      sink.picture(named(F.openRight), x, cy + side * half, openRight.wL, openRight.hL, turn, WHITE, share, 0, 1);
      continue;
    }
    if (!g.open && barred) {
      sink.picture(named(F.barred), x, cy, barred.wL, barred.hL, turn, WHITE, share, barred.ax, 1);
      continue;
    }
    const faded: Pick<WorldSink, 'add'> = share >= 1 ? sink : { add: (shape, x, y, sx, sy, rot, colour, alpha, ...more) => sink.add(shape, x, y, sx, sy, rot, colour, alpha * share, ...more) };
    ringGate(faded, { x: cx, y: cy, r }, g);
  }
  pieces.sort((p, q) => p.key - q.key || p.x - q.x);
  for (const p of pieces) if (p.shade) sink.add('disc', p.x, p.shadeY, wide * sh.wide, wide * sh.deep, 0, sh.colour, sh.alpha * p.up);
  // Every piece is its picture at its own size, always: what does not stand yet, and what is sunk, is cut from its foot.
  for (const p of pieces) sink.picture(p.frame, p.x, p.y, p.f.wL, p.f.hL, 0, WHITE, p.alpha, p.f.ax, p.f.ay, false, p.cut);
}

// Paint the exits independently: a missing rim must not hide a Runner's gate.
function landRingPainter(pack: string): WorldPainter {
  const key = (i: number): string => 'arena-' + pack + '/rim_' + i;
  const rim: Rim = {
    upright: Array.from({ length: 8 }, (_, i) => key(i)),
    broken: [8, 9, 10].map(key),
  };
  const frame = 'walls-' + pack + '/gate';
  const width = RING_GATE.widthL;
  const band = proseNumber('boss_arena_band_L');
  return (item, sink) => {
    if (!(item.size > 0)) return;
    drawRing(item, sink, rim);
    if (!item.gates?.length) return;
    const dead = item.form === 'dead';
    if (!dead && !(item.flags & FLAG.set)) return;
    const fade = RING_WALL.fall.fadeFrom;
    const alpha = dead ? 1 - clamp01((item.t - fade) / (1 - fade)) : clamp01(item.t);
    if (!alpha || !frameInfo(frame)) return;
    for (const gate of item.gates) {
      const dx = Math.cos(gate.dir), dy = Math.sin(gate.dir);
      const mid = item.size + band / 2;
      if (!gate.open) {
        sink.picture(frame, item.x + mid * dx, item.y + mid * dy, width + 2 * RING_GATE.post.alongL,
          band + 2 * RING_GATE.post.overL, gate.dir + TURN / 4, WHITE, alpha, 0.5, 0.5);
        continue;
      }
      // Hinge at the curved band's centre line. Both leaves extend away
      // from the ring and their inner edges stop at the full clear width.
      const jamb = width / 2 + band / 2;
      const along = Math.sqrt(Math.max(0, mid * mid - jamb * jamb));
      for (const side of [-1, 1]) {
        sink.picture(frame, item.x + along * dx - side * jamb * dy, item.y + along * dy + side * jamb * dx,
          width / 2 * RING_GATE.leaf.share, band, gate.dir, WHITE, alpha, 0, 0.5);
      }
    }
  };
}

/**
 * Name the wall's painter for the rings of its own land (index.ts, LANDS), for as long as the pack that holds
 * its pictures stands. Called by the floors' one call (index.ts, paintFloors).
 */
export function paintRingWalls(): void {
  for (const land of LANDS) paint(PACK, RING_WALL_KIND, land, ANY, paintRingWall);
  for (const pack of ['la2', 'la3', 'la4', 'la5', 'la6', 'la7', 'la8']) {
    paint(pack, RING_WALL_KIND, '', ANY, landRingPainter(pack));
  }
}

/** Name it outright, with no pack (a test, a dev page). */
export function registerRingWall(): void {
  for (const land of LANDS) register(RING_WALL_KIND, land, ANY, paintRingWall);
}

/** Take it back (a test, a dev page). */
export function unregisterRingWall(): void {
  for (const land of LANDS) unregister(RING_WALL_KIND, land, ANY);
}
