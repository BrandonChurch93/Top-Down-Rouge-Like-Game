// What the knight's mutations leave on the ground and in the air (kit/03-METHOD.md l.103: "A line that leaves
// something on the ground or in the air (a trail, a breath, a halo) is an effect, made as Weapons and their
// effects says"), each on the shape the rules lay for it (src/sim/weapons/mutation.ts) under the scene's kind
// `shape`, look = the mutation's id of the data:
//   mutation_fire   a capsule a stamp of the trail, from one place of the rear hoof to the next, r half the
//                   trail's width, for the patch's life (l.295): the painted trail, one length a capsule;
//   mutation_frost  a sector at the knight for ONE tick, r the breath's length (l.368): the Frost Horn's gust;
//   mutation_steel  a circle at the knight for ONE tick, r the pulse's radius (l.265): the Iron Bulwark's wave.
// The breath and the pulse get no painted piece of their own: the look sample holds a gust of frost and a
// wave of iron already, and one piece on two shapes is one look (a PICK, said in work/reports).
//
// Every painter is a function of its item and of the sink's `now`: no clock of the wall, no random number.
// The trail alone also reads what it has laid before IN THE SAME PICTURE (`passOf`), and nothing older: the
// plan caps what the ground may carry at every place (game-plan/BALANCE-weapons.md l.1211: ground effects
// "never draw above this opacity anywhere, so a ground danger mark under them reads"), and two stamps that
// lie on each other must hold that cap together, as one.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import type { FrameBook, SettingsOf } from './steel';

/** The part of assets-src/ and of the pack (assets-src/fx-trail/part.json). */
export const TRAIL_PART = 'fx-trail';
/** The mutations' ids of the data, as the rules name their shapes (mutation.ts: `weapon`). */
export const MUTATION_FIRE = 'mutation_fire';
export const MUTATION_FROST = 'mutation_frost';
export const MUTATION_STEEL = 'mutation_steel';

const WHITE = 0xffffff;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// PICKS of the trail's look, every one a share: no length or time of the game stands here.
export const TRAIL = {
  /** Of the most the ground may carry, the share laid as paint and the share laid as light: together 1, so the two never pass the cap. */
  body: 0.6,
  glow: 0.4,
  /** A stamp burns whole until this share of its life, then dies down to `endTo` of itself on its last tick: embers. */
  fadeFrom: 0.35,
  endTo: 0.3,
} as const;

/** The arithmetic's own slack, in L and in opacity: no length of the game. A shared edge is not a shared place. */
const SLACK = 1e-9;

/**
 * One length of trail laid in a picture, as the rectangle its picture fills (the pack trims a frame to its
 * paint, so outside it nothing is painted): its middle, the way it runs, its half length, its half height,
 * and the opacity laid in it (paint and light together).
 */
export interface LaidLength { cx: number; cy: number; dx: number; dy: number; halfLong: number; halfHigh: number; alpha: number }
/** What the trail has laid in the picture being made. */
interface Pass { now: number; seen: Set<string>; laid: LaidLength[] }

// The picture being made, by the sink it is made into. A picture is over, and its lengths forgotten, when
// the sink's `now` is another or when a stamp comes that this picture has laid already (the same list drawn
// again at the same moment, as on a paused field). So what is laid is a function of the picture's own list
// in its order, and of nothing drawn before it.
const passes = new WeakMap<object, Pass>();
function passOf(sink: WorldSink, key: string): Pass {
  const now = sink.now ?? 0;
  let pass = passes.get(sink);
  if (!pass || pass.now !== now || pass.seen.has(key)) {
    pass = { now, seen: new Set(), laid: [] };
    passes.set(sink, pass);
  }
  pass.seen.add(key);
  return pass;
}

/** One side of the box a polygon is cut to: keeps the points whose `axis` (0: along, 1: across) lies on the `keep` side of `at`. */
function cutTo(poly: number[][], axis: 0 | 1, at: number, keep: 1 | -1): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const ia = (a[axis]! - at) * keep >= 0, ib = (b[axis]! - at) * keep >= 0;
    if (ia) out.push(a);
    if (ia !== ib) {
      const k = (at - a[axis]!) / (b[axis]! - a[axis]!);
      out.push([a[0]! + (b[0]! - a[0]!) * k, a[1]! + (b[1]! - a[1]!) * k]);
    }
  }
  return out;
}

/** A stamp as the trail lays it: from its start, along the unit way (dx, dy) for `way`, its picture from `lo` to `hi` across (to the right of the way; `lo` is negative). */
export interface StampLine { x: number; y: number; dx: number; dy: number; way: number; lo: number; hi: number }

/**
 * Where along a stamp (from 0 at its start to `way` at its end) a length laid before shares a place with it:
 * the stretch of the stamp whose lines across meet that length's rectangle, or null where the two share no
 * place (a shared edge is none). Both are rectangles, so the stretch is one.
 */
function sharedStretch(e: LaidLength, s: StampLine): [number, number] | null {
  let poly: number[][] = [];
  for (const [sl, sh] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    const px = e.cx + e.dx * e.halfLong * sl - e.dy * e.halfHigh * sh - s.x;
    const py = e.cy + e.dy * e.halfLong * sl + e.dx * e.halfHigh * sh - s.y;
    poly.push([px * s.dx + py * s.dy, -px * s.dy + py * s.dx]);
  }
  poly = cutTo(poly, 0, 0, 1);
  poly = cutTo(poly, 0, s.way, -1);
  poly = cutTo(poly, 1, s.lo, 1);
  poly = cutTo(poly, 1, s.hi, -1);
  if (poly.length < 3) return null;
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const q of poly) {
    u0 = Math.min(u0, q[0]!); u1 = Math.max(u1, q[0]!);
    v0 = Math.min(v0, q[1]!); v1 = Math.max(v1, q[1]!);
  }
  return u1 - u0 > SLACK && v1 - v0 > SLACK ? [u0, u1] : null;
}

/** A stretch of a stamp and the opacity it may still lay there. */
export interface TrailStretch { from: number; to: number; alpha: number }

/**
 * A stamp cut into the stretches it is laid in, so that the trail is capped AS ONE: where lengths laid
 * before in this picture share a place with it, the stamp lays only what its own opacity is over theirs
 * (nothing where they are as strong as it), so that at every place the trail's lengths together are never
 * more than the strongest of them alone, and that one is never over the cap. Stretches of the same opacity
 * that touch are one; a stretch that may lay nothing is left out.
 */
export function trailStretches(before: readonly LaidLength[], stamp: StampLine, own: number): TrailStretch[] {
  const under: TrailStretch[] = [];
  for (const e of before) {
    const st = sharedStretch(e, stamp);
    if (st) under.push({ from: st[0], to: st[1], alpha: e.alpha });
  }
  const marks = [0, stamp.way];
  for (const u of under) marks.push(u.from, u.to);
  marks.sort((a, b) => a - b);
  const out: TrailStretch[] = [];
  for (let i = 0; i + 1 < marks.length; i++) {
    const from = marks[i]!, to = marks[i + 1]!;
    if (!(to - from > SLACK)) continue;
    const mid = (from + to) / 2;
    let below = 0;
    for (const u of under) if (u.from < mid && mid < u.to) below += u.alpha;
    const alpha = Math.max(0, own - below);
    const last = out[out.length - 1];
    if (last && from - last.to <= SLACK && Math.abs(last.alpha - alpha) <= SLACK) last.to = to;
    else out.push({ from, to, alpha });
  }
  return out.filter((st) => st.alpha > SLACK);
}

/**
 * The fire line's trail. It reads: x, y and x2, y2 = the two places of the rear hoof the stamp runs between;
 * size = half the trail's width; t = the share of the stamp's life; until = its last tick; id.
 * One length of the painted band is laid from the one place to the other, turned along the way and made as
 * long as the way is, its band of fire as wide as the rules' capsule (the picture is sized to the shape,
 * kit/03-METHOD.md l.109): `bandL` is the width of the band in the picture as the pack holds it (the part's
 * size, assets-src/fx-trail/part.json: the widest trail of the plan, read by name in index.ts), and the
 * frame is the pack's own, trimmed to its paint, its anchor on the white-hot middle of the band.
 * Every other stamp is laid end for end (`stampTicks`: the ticks between two stamps, by which the stamps are
 * told apart), so that where two meet the same end of the picture meets itself and the fire runs on. A
 * stamp of no length (the first of a run) lays nothing.
 * `mostAlpha`: `weapon_ground_alpha_max`; paint and light together never pass it, at any brightness, at any
 * place: the stamps of one picture are capped as one (`trailStretches`). A stamp that shares a place with
 * what was laid before it is laid in stretches, each the whole length of the picture drawn as short as the
 * stretch is, end for end again so that the fire runs on, and each at the opacity left to it there.
 * `asOne`: false lays every stamp whole, as if alone (the test's control; the game never asks it).
 * It is drawn only while the rules list it: fire that hurts no more is not shown.
 */
export function trailFire(book: FrameBook, settings: SettingsOf, mostAlpha: number, stampTicks: number, bandL: number, asOne = true): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.endAt !== undefined || !(item.size > 0) || !(bandL > 0)) return;
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const way = Math.hypot(dx, dy);
    if (!(way > 0)) return;
    const f = book(`${TRAIL_PART}/trail`);
    if (!f) return;
    const { brightness } = settings(sink);
    const most = clamp01(mostAlpha) * clamp01(brightness);
    const late = clamp01((clamp01(item.t) - TRAIL.fadeFrom) / (1 - TRAIL.fadeFrom));
    const alpha = most * (1 - late * (1 - TRAIL.endTo));
    if (alpha <= 0) return;
    const turned = stampTicks > 0 && Math.floor((item.until ?? 0) / stampTicks) % 2 !== 0;
    const high = f.hL * ((2 * item.size) / bandL), rot = Math.atan2(dy, dx);
    const line: StampLine = { x: item.x, y: item.y, dx: dx / way, dy: dy / way, way, lo: -f.ay * high, hi: (1 - f.ay) * high };
    let stretches: TrailStretch[] = [{ from: 0, to: way, alpha }];
    let pass: Pass | null = null;
    if (asOne) {
      pass = passOf(sink, `${item.id}:${item.x}:${item.y}:${item.x2}:${item.y2}:${item.until ?? ''}`);
      stretches = trailStretches(pass.laid, line, alpha);
    }
    for (let i = 0; i < stretches.length; i++) {
      const st = stretches[i]!, len = st.to - st.from;
      // end for end from both ends of the stamp inward: its first and its last stretch meet its neighbours as the whole stamp would
      const over = turned !== (Math.min(i, stretches.length - 1 - i) % 2 !== 0);
      // the anchor's place along the way, so that the picture fills the stretch and nothing else
      const at = st.from + (over ? 1 - f.ax : f.ax) * len;
      const x = item.x + line.dx * at, y = item.y + line.dy * at;
      sink.picture(`${TRAIL_PART}/trail`, x, y, over ? -len : len, high, rot, WHITE, st.alpha * TRAIL.body, f.ax, f.ay, false);
      sink.picture(`${TRAIL_PART}/trail`, x, y, over ? -len : len, high, rot, WHITE, st.alpha * TRAIL.glow, f.ax, f.ay, true);
      if (pass) {
        const along = (st.from + st.to) / 2, across = (line.lo + line.hi) / 2;
        pass.laid.push({ cx: item.x + line.dx * along - line.dy * across, cy: item.y + line.dy * along + line.dx * across, dx: line.dx, dy: line.dy, halfLong: len / 2, halfHigh: high / 2, alpha: st.alpha });
      }
    }
  };
}

// PICKS of the fit of the two shapes of one tick: shares.
export const FLASH = {
  /** The pulse's wave is this share of the rules' radius on the tick it is laid and whole at the end of its shown life. */
  pulseFrom: 0.35,
} as const;

/** The numbers of the data the fit reads, by name in index.ts. */
export interface MutationFacts {
  /**
   * The ticks a shape of ONE tick is shown from the tick it was laid. The rules list the breath and the pulse
   * for one tick and the scene lists them on for a short time of its own with `endAt`: as the Sunder's burst
   * (weapons.ts, `lanceOf`), their picture's life is counted from `stateSince` over the shortest time a hit
   * of the data lasts (index.ts, `sunderLifeTicks`), the one time of the data the scene's keeping covers.
   */
  flashLifeTicks: number;
}

/** The share of a one-tick shape's shown life at this picture, or -1 where it is over or cannot be told. */
function flashT(item: WorldItem, sink: Pick<WorldSink, 'now'>, facts: MutationFacts): number {
  if (!(facts.flashLifeTicks > 0)) return -1;
  const laid = item.stateSince ?? item.endAt;
  if (laid === undefined) return -1;
  const t = ((sink.now ?? laid) - laid) / facts.flashLifeTicks;
  return t < 1 ? (t < 0 ? 0 : t) : -1;
}

/** The frost line's breath: the gust's painter (open.ts, `hornGust`: x, y, size, angle, arc, t) on the rules' sector, its `t` counted as `flashT` says. */
export function breathOf(gust: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'sector') return;
    const t = flashT(item, sink, facts);
    if (t >= 0) gust({ ...item, t }, sink);
  };
}

/**
 * The steel line's pulse: the wave's painter (open.ts, `bulwarkWave`: x, y, size = the front NOW, t) on the
 * rules' circle. The rules lay the whole radius at once, so the front is run out to it here, fast at first,
 * from `FLASH.pulseFrom` of it; it never passes the rules' radius.
 */
export function pulseOf(wave: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'circle') return;
    const t = flashT(item, sink, facts);
    if (t < 0) return;
    const u = 1 - t;
    wave({ ...item, size: item.size * (FLASH.pulseFrom + (1 - FLASH.pulseFrom) * (1 - u * u * u)), t }, sink);
  };
}

/** The painters the fit names, as index.ts builds them. */
export interface MutationPainters {
  trail(settings: SettingsOf): WorldPainter;
  gust(settings: SettingsOf): WorldPainter;
  wave(settings: SettingsOf): WorldPainter;
}

/** The lines of the register: the three mutations of the look sample that lay a shape, in every form. */
export function mutationShapeLines(of: MutationPainters, settings: SettingsOf, facts: MutationFacts): { look: string; painter: WorldPainter }[] {
  const trail = of.trail(settings);
  return [
    { look: MUTATION_FIRE, painter: (item, sink): void => { if (item.shape === 'capsule') trail(item, sink); } },
    { look: MUTATION_FROST, painter: breathOf(of.gust(settings), facts) },
    { look: MUTATION_STEEL, painter: pulseOf(of.wave(settings), facts) },
  ];
}
