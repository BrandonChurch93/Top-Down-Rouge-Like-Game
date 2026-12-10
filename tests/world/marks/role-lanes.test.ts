// The Stampede's mark as the boss roles hand it (the lead's mail of Dec 3, 2026, 5:49 PM MT: "the Stampede's
// mark with the roles' agent ... red test first"). The Skylord's dives (card S1 Swoop, both lanes of card S4
// Cross Swoop) carry the printed footprint of the kind `stampede` (src/sim/boss/skylord.ts, laneMark); the
// roles' other lanes with a rectangle of their own (the Skylord's rolling drum of land 4, the Runner's card
// R3 Wheel and Gore, the Bombardier's card Bo2 Fuse Roll) carry the kind `lane` and are held to the same.
// BUILD-36 (the manager, Dec 3, 2026, 4:54 PM MT; the lead's mail of 5:01 PM MT): "the paint is the card's
// rectangle grown by 0.47 L as a true offset with round corners"; "the paint at no time shows less than what
// hurts".
//
// The whole chain, with no part of it written again here: the role's own fight on the roles' test frame
// (tests/sim/boss/role-helpers.ts, roleFixture), the scene's own model (src/scenes/level/model.ts) that
// lists the hazard's row, and the marks' painter of that row. What is asked of each picture:
//   - in the tell, and of a preview: the paint is the card's rectangle grown by the outset, round at its four
//     corners: paint on every place inside it, none outside it;
//   - in the strike: all that hurts is under paint, and no paint lies outside the card's grown rectangle.
// The card's rectangle is read where the role keeps the card's line: the line of the role's bag that the told
// shape's middle line lies on (as tests/sim/boss/lane-ends.test.ts of the roles' agent reads it), as wide as
// the card's `wideL`. Every length here but the card's is the test's own and reaches no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import { isHoled, shapeBox, shapeHoled, touchesHoled, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, Hazard, HazardShape } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import type { Frame, Role, RoleKit } from '../../../src/sim/boss/role';
import { runner } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { SceneModel } from '../../../src/scenes/level/model';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { rideTo, roleFixture, tick } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { count, recorder } from './raster';
import type { Part } from './raster';
import { RIDE_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const o = paintNumbers().outsetL;
// The test's own: how near the grown outline a place is left unasked, the lattice's step, how far past the
// paint the lattice reaches, how near a line a shape's middle must lie to be on it.
const EPS = 0.004;
const STEP = 0.083;
const PAST = 0.3;
const ON = 1 / 1000;
// A place of the lattice is a point: it has no radius, and a hole holds it where it lies in the hole.
const PLACE_R = 0;
// Long enough for a loop of the role and more: a limit of the test, no number of the game.
const TICKS = 6000;
// How many lanes of an attack are held to it, and which ticks of a lane's strike (besides its first and its
// last) and of its tell.
const LANES = 3;
const EVERY = 5;
const EVERY_TELL = 40;

interface Line { x0: number; y0: number; x1: number; y1: number }

/** Every line a JSON-safe bag holds, at any depth. */
function linesOf(bag: unknown, out: Line[] = []): Line[] {
  if (Array.isArray(bag)) bag.forEach((v) => linesOf(v, out));
  else if (bag && typeof bag === 'object') {
    const b = bag as Record<string, unknown>;
    if (['x0', 'y0', 'x1', 'y1'].every((k) => typeof b[k] === 'number')) out.push({ x0: b['x0'] as number, y0: b['y0'] as number, x1: b['x1'] as number, y1: b['y1'] as number });
    Object.values(b).forEach((v) => linesOf(v, out));
  }
  return out;
}
const lengthOf = (l: Line): number => Math.hypot(l.x1 - l.x0, l.y1 - l.y0);

/**
 * The two ends of a lane's shape on its middle line: a capsule's two, a box's two short sides' middles.
 * A shape with a hole is read whole (wholeOf): a hole moves no end of the lane it is cut from.
 */
function endsOf(shape: HazardShape): [number, number][] | null {
  const s = wholeOf(shape);
  if (s.kind === 'capsule') return [[s.x0, s.y0], [s.x1, s.y1]];
  if (s.kind === 'box') return [[s.x - s.hx, s.y - s.hy], [s.x + s.hx, s.y + s.hy]];
  return null;
}

/**
 * The outermost places of a lane's shape: a capsule's two ends with its radius about them, a box's four
 * corners. A shape with a hole is read whole (wholeOf): its outermost places are those of the shape it is cut from.
 */
function rimOf(shape: HazardShape): { points: [number, number][]; r: number } {
  const s = wholeOf(shape);
  if (s.kind === 'capsule') return { points: [[s.x0, s.y0], [s.x1, s.y1]], r: s.r };
  if (s.kind !== 'box') throw new Error(`the test reads no rim of a "${s.kind}"`);
  const half = Math.hypot(s.hx, s.hy);
  const nx = half > 0 ? -s.hy / half : 0;
  const ny = half > 0 ? s.hx / half : 0;
  const points: [number, number][] = [];
  for (const a of [1, -1]) for (const b of [1, -1]) points.push([s.x + a * s.hx + b * nx * s.w, s.y + a * s.hy + b * ny * s.w]);
  return { points, r: 0 };
}

/**
 * The card's line of a lane: the shortest line of the role's bag that the shape's middle line lies on.
 * A shape with a hole is read whole (endsOf fills it): the card's line is that of the lane the hole is cut from.
 */
function cardLine(f: RoleFixture, s: HazardShape): Line | null {
  const ends = endsOf(s);
  if (!ends) return null;
  let best: Line | null = null;
  for (const l of linesOf(f.fight.own)) {
    const len = lengthOf(l);
    if (!(len > 0)) continue;
    const ux = (l.x1 - l.x0) / len;
    const uy = (l.y1 - l.y0) / len;
    const on = ends.every(([x, y]) => {
      const along = (x - l.x0) * ux + (y - l.y0) * uy;
      return Math.abs((x - l.x0) * uy - (y - l.y0) * ux) < ON && along > -ON && along < len + ON;
    });
    if (on && (!best || len < lengthOf(best))) best = l;
  }
  return best;
}

/** How far a place lies from the card's rectangle: above 0 outside it, below 0 inside it. The true distance. */
function fromCard(l: Line, half: number, x: number, y: number): number {
  const len = lengthOf(l);
  const ux = (l.x1 - l.x0) / len;
  const uy = (l.y1 - l.y0) / len;
  const along = (x - l.x0) * ux + (y - l.y0) * uy;
  const across = Math.abs(-(x - l.x0) * uy + (y - l.y0) * ux);
  const a = Math.max(-along, along - len);
  const b = across - half;
  return a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b);
}

/**
 * Whether a place lies in what hurts: a capsule or a box, by its own geometry; of a shape with a hole, a
 * place of the shape it is cut from that the hole does not hold (touchesHoled: the hole is tested, not filled).
 */
function hurts(s: HazardShape, x: number, y: number): boolean {
  return isHoled(s) ? touchesHoled(s, x, y, PLACE_R, (whole) => hurtsWhole(whole, x, y)) : hurtsWhole(s, x, y);
}
function hurtsWhole(s: AnyShape, x: number, y: number): boolean {
  if (s.kind === 'capsule') {
    const vx = s.x1 - s.x0;
    const vy = s.y1 - s.y0;
    const len2 = vx * vx + vy * vy;
    const t = len2 > 0 ? Math.min(1, Math.max(0, ((x - s.x0) * vx + (y - s.y0) * vy) / len2)) : 0;
    return Math.hypot(x - s.x0 - vx * t, y - s.y0 - vy * t) <= s.r;
  }
  if (s.kind === 'box') {
    const half = Math.hypot(s.hx, s.hy);
    if (!(half > 0)) return false;
    const ux = s.hx / half;
    const uy = s.hy / half;
    return Math.abs((x - s.x) * ux + (y - s.y) * uy) <= half && Math.abs(-(x - s.x) * uy + (y - s.y) * ux) <= s.w;
  }
  throw new Error(`the test reads no hurting shape "${s.kind}"`);
}

/** The places of the test's lattice about a card's rectangle, laid along it, as far out as the paint and a little more. */
function* lattice(l: Line, half: number): Generator<[number, number]> {
  const len = lengthOf(l);
  const ux = (l.x1 - l.x0) / len;
  const uy = (l.y1 - l.y0) / len;
  const r = o + PAST;
  for (let b = -half - r; b <= half + r; b += STEP) {
    for (let a = -r; a <= len + r; a += STEP) yield [l.x0 + ux * a - uy * b, l.y0 + uy * a + ux * b];
  }
}

interface Seen { lanes: number; previews: number; tells: number; strikes: number; inside: number; hurting: number; faults: string[] }

/** A card of a role whose lane is held to it: where its fight is, its name and width, its footprint's kind. */
interface Asked<K extends RoleKit> {
  make: (frame: Frame) => Role<K>;
  role: Parameters<typeof roleFixture>[1];
  strong: boolean;
  /** The land of the fight where the card is a land's own; the data's first fight of the role otherwise. */
  land?: number;
  card: (kit: K) => { name: string; wideL: number };
  footprint: string;
  /** How far from the boss the rider is kept, where the role strikes a rider who is near; 0: he stands. */
  near: number;
}

/**
 * A fight of a role alone on the roles' frame; of the first lanes of the named attack, the pictures of
 * their tells and strikes as the scene's model lists them and the marks' painter lays them, held to the
 * card. The faults are gathered, a line a kind for a lane's phase, and none is wanted.
 */
function ride<K extends RoleKit>(asked: Asked<K>): Seen {
  const f = roleFixture<K>(asked.make, asked.role, asked.strong, asked.land);
  const card = asked.card(f.kit);
  const half = card.wideL / 2;
  const model = new SceneModel();
  const lines = new Map<number, Line | null>();
  const phaseTicks = new Map<string, number>();
  const seen: Seen = { lanes: 0, previews: 0, tells: 0, strikes: 0, inside: 0, hurting: 0, faults: [] };
  // A fault is said once for a lane's phase, with the most it was by where it has a size.
  const most = new Map<string, number>();
  const fault = (h: Hazard, what: string, by = 0): void => {
    const line = `${card.name}, hazard ${h.id}, ${h.mark?.preview === true ? 'preview' : h.phase}: ${what}`;
    most.set(line, Math.max(most.get(line) ?? 0, by));
  };
  for (let t = 0; t < TICKS; t++) {
    if (asked.near > 0) {
      const ring = f.fight.ring!;
      const dx = ring.x - f.body.pos.x;
      const dy = ring.y - f.body.pos.y;
      const d = Math.hypot(dx, dy) || 1;
      rideTo(f, { x: f.body.pos.x + (dx / d) * asked.near, y: f.body.pos.y + (dy / d) * asked.near });
    }
    tick(f);
    model.tick(f.state, []);
    const mine = f.state.hazards.filter((h) => h.owner === 'boss' && h.attack === card.name && h.phase !== 'spent' && endsOf(h.shape) !== null);
    if (mine.length === 0) {
      // The lanes asked have all been ridden out.
      if (seen.lanes === LANES) break;
      continue;
    }
    // The picture of this tick, whole (the capture's still: alpha 1).
    const rows = model.list(f.state, 1);
    for (const h of mine) {
      if (!lines.has(h.id)) {
        lines.set(h.id, lines.size < LANES ? cardLine(f, h.mark ? h.mark.shape : h.shape) : null);
        if (lines.get(h.id)) seen.lanes += 1;
      }
      const line = lines.get(h.id);
      if (!line) continue;
      const live = h.phase === 'live';
      // The ticks of this phase the lane has been seen in, this one not counted.
      const key = `${h.id} ${h.mark?.preview === true ? 'preview' : h.phase}`;
      const nth = phaseTicks.get(key) ?? 0;
      phaseTicks.set(key, nth + 1);
      // A strike: its first tick, one in EVERY and its last. A tell and a preview ask the same of every
      // tick's picture: the first and one in EVERY_TELL.
      if (live ? nth % EVERY !== 0 && h.endAt - f.state.clock.tick > 1 : nth % EVERY_TELL !== 0) continue;
      const row = rows.find((r) => r.id === h.id && (r.kind === 'hazard' || r.kind === 'warning' || r.kind === 'shot'));
      if (!row) {
        fault(h, 'the scene lists no row of it');
        continue;
      }
      if (row.kind !== 'hazard') fault(h, `its row is "${row.kind}", not a hazard's`);
      if (row.mark !== asked.footprint) fault(h, `its row says the footprint "${row.mark}", not "${asked.footprint}"`);
      const rec = recorder(1 / 32, f.state.clock.tick + 1);
      // THE WHOLE MARK, bared of the scene's cut: a dive's lane that passes a locked ring's face is listed
      // with the ring (the scene builder's e0eec44b, Dec 6, 2026, 12:02 PM MT) and painted no farther than
      // the face (MARKS 22; cross-swoop.test.ts and ring-fence-wired.test.ts hold that); this file asks the
      // card's whole rectangle of the painter (RED on the joined head, Dec 6, 2026, 12:04 PM MT: 2 failed,
      // "a place of the card's grown rectangle has no paint").
      const { paintCut: _cut, ...bare } = row as unknown as WorldItem;
      hazard(bare as WorldItem, rec.sink);
      const parts: Part[] = rec.parts;
      if (h.mark?.preview === true) seen.previews += 1;
      else if (live) seen.strikes += 1;
      else seen.tells += 1;
      for (const [x, y] of lattice(line, half)) {
        const d = fromCard(line, half, x, y);
        if (Math.abs(d - o) < EPS) continue;
        const c = count(parts, x, y);
        if (d > o) {
          if (c > 0) fault(h, 'paint outside the card\'s rectangle grown by the outset, as far out as the lattice reaches', d - o);
          continue;
        }
        if (live) {
          if (!hurts(h.shape, x, y)) continue;
          seen.hurting += 1;
          if (c === 0) fault(h, 'a place that hurts has no paint');
        } else {
          seen.inside += 1;
          if (c === 0) fault(h, 'a place of the card\'s grown rectangle has no paint');
        }
      }
      // What hurts lies in the card's rectangle: the rules' own order (BUILD-36), asked here so that a
      // place that hurts outside the lattice cannot pass unseen.
      if (live) {
        const rim = rimOf(h.shape);
        for (const [x, y] of rim.points) {
          const d = fromCard(line, half, x, y) + rim.r;
          if (d > ON) fault(h, 'what hurts lies outside the card\'s rectangle', d);
        }
      }
    }
  }
  for (const [line, by] of most) seen.faults.push(by > 0 ? `${line} (by ${by.toFixed(3)} L at the most)` : line);
  return seen;
}

/** The rider's place for the Runner's card: near enough that it strikes (as the roles' own test keeps him). */
const CLOSE = 2.5;
/** The land whose block rolls (LA4-scorched-wastes.md l.123). */
const DRUM_LAND = 4;

function held(seen: Seen): void {
  expect(seen.faults).toEqual([]);
  expect(seen.lanes).toBe(LANES);
  expect(seen.tells).toBeGreaterThanOrEqual(LANES);
  expect(seen.strikes).toBeGreaterThan(LANES);
  expect(seen.inside).toBeGreaterThan(1000);
  expect(seen.hurting).toBeGreaterThan(100);
}

describe('the Stampede\'s mark of the Skylord\'s dives is the card\'s rectangle grown by the outset (BUILD-36)', () => {
  it('S1 Swoop: its tell is the card\'s lane grown with round corners, and its strike is never painted less than it hurts', () => {
    held(ride<SkylordKit>({ make: skylord, role: 'Skylord', strong: false, card: (kit) => kit.swoop, footprint: 'stampede', near: 0 }));
  });

  it('S4 Cross Swoop: both lanes, the second a preview until its fill starts, as the Swoop', () => {
    const seen = ride<SkylordKit>({ make: skylord, role: 'Skylord', strong: true, card: (kit) => kit.cross, footprint: 'stampede', near: 0 });
    held(seen);
    expect(seen.previews).toBeGreaterThan(0);
  });
});

describe('the other lanes of the boss roles, of the kind `lane`, are held to their cards as the Stampede is', () => {
  it('S2 Block Drop in the land whose block rolls: the drum\'s lane', () => {
    held(ride<SkylordKit>({
      make: skylord, role: 'Skylord', strong: false, land: DRUM_LAND,
      card: (kit) => {
        expect(kit.drop.roll).not.toBeNull();
        return { name: kit.drop.name, wideL: kit.drop.roll!.wideL };
      },
      footprint: 'lane', near: 0,
    }));
  });

  it('R3 Wheel and Gore: the boar\'s lane', () => {
    held(ride<RunnerKit>({ make: runner, role: 'Runner', strong: false, card: (kit) => kit.gore, footprint: 'lane', near: CLOSE }));
  });

  it('Bo2 Fuse Roll: the keg\'s lane', () => {
    held(ride<BombardierKit>({ make: bombardier, role: 'Bombardier', strong: false, card: (kit) => kit.roll, footprint: 'lane', near: 0 }));
  });
});

// The contract's flip of Hazard.shape to HazardShape (the contract's mail of Dec 4, 2026, 1:55 AM MT; J's
// hole, LA7-gloaming-glade.md l.53, l.54): a lane with a hole cut in it. No role lays one yet, so the
// helpers above are asked here with a holed lane of the test's own; every length is the test's own.
describe('the test\'s readers of a lane read one with a hole', () => {
  const HALF = 1;
  const lane = shapeBox(0, 0, 10, 0, HALF);
  const hole = shapeBox(4, 0, 6, 0, HALF / 2);
  const holed = shapeHoled(lane, hole);
  it('its ends and its rim are those of the lane the hole is cut from', () => {
    expect(endsOf(holed)).toEqual(endsOf(lane));
    expect(rimOf(holed)).toEqual(rimOf(lane));
    expect(endsOf(lane)).toEqual([[0, 0], [10, 0]]);
  });
  it('a place in the hole does not hurt; a place of the lane outside the hole does; a place outside the lane does not', () => {
    expect(hurts(lane, 5, 0)).toBe(true);
    expect(hurts(holed, 5, 0)).toBe(false);
    expect(hurts(holed, 2, 0)).toBe(true);
    // Beside the hole, across the lane: in the lane, out of the hole.
    expect(hurts(holed, 5, HALF * 0.75)).toBe(true);
    expect(hurts(holed, 5, HALF * 2)).toBe(false);
    expect(hurts(holed, 12, 0)).toBe(false);
  });
});
