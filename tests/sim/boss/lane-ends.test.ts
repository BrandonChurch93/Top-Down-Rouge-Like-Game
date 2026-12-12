/**
 * BUILD-36 (the manager's word of Dec 3, 2026, 4:54 PM MT; the lead's mail of 5:01 PM MT): "nothing of a
 * lane hurts beyond its card's rectangle". One test a card of the five roles whose mark is a lane or a line
 * with a length and a width: on every tick its hazard is told or hurts, no part of the shape lies behind the
 * line's start, beyond its end, or wider than the card; where the card's mark is a lane's (not a Bolt's
 * track, whose ends are painted round: rulings/LR490.md l.45), the hazard's mark carries the card's rectangle
 * as a box for the paint (the lead's words of Dec 3, 2026, 5:25 and 5:27 PM MT).
 *
 * The card's line is read where the role keeps it: the line (x0, y0, x1, y1) of the role's bag that the told
 * shape's middle line lies on, on the tick the hazard is first seen.
 */
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { wholeOf } from '../../../src/sim/contract/index';
import type { HazardShape, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { runner } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { unitOf } from '../../../src/sim/boss/role';
import { NEAR, rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type Line = { x0: number; y0: number; x1: number; y1: number };

/** Every line a JSON-safe bag holds, at any depth. */
function linesOf(bag: unknown, out: Line[] = []): Line[] {
  if (Array.isArray(bag)) bag.forEach((v) => linesOf(v, out));
  else if (bag && typeof bag === 'object') {
    const o = bag as Record<string, unknown>;
    if (['x0', 'y0', 'x1', 'y1'].every((k) => typeof o[k] === 'number')) out.push({ x0: o.x0 as number, y0: o.y0 as number, x1: o.x1 as number, y1: o.y1 as number });
    Object.values(o).forEach((v) => linesOf(v, out));
  }
  return out;
}

const lengthOf = (l: Line): number => Math.sqrt((l.x1 - l.x0) * (l.x1 - l.x0) + (l.y1 - l.y0) * (l.y1 - l.y0));

/** The outermost points of a lane's shape: a capsule's two ends with its radius, a box's four corners. */
function rim(told: HazardShape): { points: Vec[]; r: number } | null {
  // How far the shape reaches: a holed one is read whole (wholeOf).
  const shape = wholeOf(told);
  if (shape.kind === 'capsule') return { points: [{ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 }], r: shape.r };
  if (shape.kind === 'box') {
    const half = Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy);
    const nx = half > 0 ? -shape.hy / half : 0;
    const ny = half > 0 ? shape.hx / half : 0;
    const points: Vec[] = [];
    for (const a of [1, -1]) for (const b of [1, -1]) points.push({ x: shape.x + a * shape.hx + b * nx * shape.w, y: shape.y + a * shape.hy + b * ny * shape.w });
    return { points, r: 0 };
  }
  return null;
}

/** The shortest line of the bag that the told shape's middle line lies on: the card's own line. */
function lineUnder(f: RoleFixture, told: HazardShape): Line | null {
  // What the shape is, its middle line: a holed one is read whole (wholeOf).
  const shape = wholeOf(told);
  const ends = shape.kind === 'capsule' ? [{ x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 }]
    : shape.kind === 'box' ? [{ x: shape.x - shape.hx, y: shape.y - shape.hy }, { x: shape.x + shape.hx, y: shape.y + shape.hy }] : null;
  if (!ends) return null;
  let best: Line | null = null;
  for (const l of linesOf(f.fight.own)) {
    const length = lengthOf(l);
    if (!(length > 0)) continue;
    const ux = (l.x1 - l.x0) / length;
    const uy = (l.y1 - l.y0) / length;
    const on = ends.every((p) => {
      const along = (p.x - l.x0) * ux + (p.y - l.y0) * uy;
      const off = Math.abs((p.x - l.x0) * uy - (p.y - l.y0) * ux);
      return off < NEAR && along > -NEAR && along < length + NEAR;
    });
    if (on && (!best || length < lengthOf(best))) best = l;
  }
  return best;
}

interface Seen { hazards: number; liveTicks: number; behind: number; beyond: number; beside: number; toldBehind: number; toldBeyond: number; boxes: number; boxOff: number }

/**
 * A fight of a role alone, ridden for many loops; of every hazard of the named attack that is a lane's shape:
 * how far what hurts reached behind its line's start, beyond its end and to its side, the largest of each.
 * `chase` keeps the rider that far from the boss (the Runner strikes a rider who is near).
 */
function ride(f: RoleFixture, attack: string, wideL: number, boxed: boolean, chase = 0): Seen {
  const lines = new Map<number, Line | null>();
  const seen: Seen = { hazards: 0, liveTicks: 0, behind: -Infinity, beyond: -Infinity, beside: -Infinity, toldBehind: -Infinity, toldBeyond: -Infinity, boxes: 0, boxOff: 0 };
  // Long enough for many loops: a limit of the test, no number of the game.
  for (let t = 0; t < 9000; t++) {
    if (chase > 0) {
      const ring = f.fight.ring!;
      const dx = ring.x - f.body.pos.x;
      const dy = ring.y - f.body.pos.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      rideTo(f, { x: f.body.pos.x + (dx / d) * chase, y: f.body.pos.y + (dy / d) * chase });
    }
    tick(f);
    for (const h of f.state.hazards) {
      if (h.owner !== 'boss' || h.attack !== attack) continue;
      const edge = rim(h.shape);
      if (!edge) continue;
      if (!lines.has(h.id)) {
        const line = lineUnder(f, h.shape);
        lines.set(h.id, line);
        if (line) seen.hazards += 1;
      }
      const line = lines.get(h.id);
      if (!line || h.phase === 'spent') continue;
      const length = lengthOf(line);
      const ux = (line.x1 - line.x0) / length;
      const uy = (line.y1 - line.y0) / length;
      const live = h.phase === 'live';
      if (live) seen.liveTicks += 1;
      for (const p of edge.points) {
        const along = (p.x - line.x0) * ux + (p.y - line.y0) * uy;
        const off = Math.abs((p.x - line.x0) * uy - (p.y - line.y0) * ux);
        if (live) {
          seen.behind = Math.max(seen.behind, edge.r - along);
          seen.beyond = Math.max(seen.beyond, along + edge.r - length);
        } else {
          seen.toldBehind = Math.max(seen.toldBehind, edge.r - along);
          seen.toldBeyond = Math.max(seen.toldBeyond, along + edge.r - length);
        }
        seen.beside = Math.max(seen.beside, off + edge.r);
      }
      // The card's rectangle in the mark: a box whose long side's middle line is the card's line, end to end.
      const mark = h.mark?.shape;
      if (mark && mark.kind === 'box') {
        seen.boxes += 1;
        seen.boxOff = Math.max(
          seen.boxOff,
          Math.abs(mark.x - mark.hx - line.x0), Math.abs(mark.y - mark.hy - line.y0),
          Math.abs(mark.x + mark.hx - line.x1), Math.abs(mark.y + mark.hy - line.y1),
          Math.abs(mark.w - wideL / 2),
        );
      } else if (boxed) seen.boxOff = Infinity;
    }
  }
  return seen;
}

/**
 * What a card's test asks of a ride: it was laid, told and hurt; it hurt and told nothing beyond the card's
 * rectangle; and a lane's mark carried that rectangle as a box on every tick (a Bolt's track carries none).
 */
function inItsCard(seen: Seen, wideL: number, boxed: boolean): void {
  expect(seen.hazards).toBeGreaterThan(0);
  expect(seen.liveTicks).toBeGreaterThan(0);
  expect(seen.behind).toBeLessThanOrEqual(NEAR);
  expect(seen.beyond).toBeLessThanOrEqual(NEAR);
  expect(seen.toldBehind).toBeLessThanOrEqual(NEAR);
  expect(seen.toldBeyond).toBeLessThanOrEqual(NEAR);
  expect(seen.beside).toBeLessThanOrEqual(wideL / 2 + NEAR);
  if (boxed) {
    expect(seen.boxes).toBeGreaterThan(0);
    expect(seen.boxOff).toBeLessThanOrEqual(NEAR);
  } else expect(seen.boxes).toBe(0);
}

/** A lane's card: its mark carries the box. */
const LANE = true;
/** A Bolt's track: round ends in the paint, no box in the mark. */
const TRACK = false;

/** The rider's place for the Runner's cards: near enough that it strikes; a condition of the test. */
const CLOSE = 2.5;
/** The land whose block rolls (LA4-scorched-wastes.md l.123). */
const DRUM_LAND = 4;

describe('BUILD-36: nothing of a lane hurts beyond its card\'s rectangle', () => {
  it('S1 Swoop: the leading part never lies behind the wall the lane starts at, nor beyond its far end', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord');
    inItsCard(ride(f, f.kit.swoop.name, f.kit.swoop.wideL, LANE), f.kit.swoop.wideL, LANE);
  });

  it('S4 Cross Swoop: both dives, as the Swoop', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord', true);
    inItsCard(ride(f, f.kit.cross.name, f.kit.cross.wideL, LANE), f.kit.cross.wideL, LANE);
  });

  it('S2 Block Drop in the land whose block rolls: the drum hurts on its lane and nowhere behind or beyond it', () => {
    const f = roleFixture<SkylordKit>(skylord, 'Skylord', false, DRUM_LAND);
    expect(f.kit.drop.roll).not.toBeNull();
    inItsCard(ride(f, f.kit.drop.name, f.kit.drop.roll!.wideL, LANE), f.kit.drop.roll!.wideL, LANE);
  });

  it('M1 Fan Volley: a bolt hurts on its line, from the bow to the wall and no farther', () => {
    const f = roleFixture<MarksmanKit>(marksman, 'Marksman');
    inItsCard(ride(f, f.kit.fan.name, f.kit.fan.wideL, TRACK), f.kit.fan.wideL, TRACK);
  });

  it('M2 Tracking Burst: as the Fan Volley\'s bolts', () => {
    const f = roleFixture<MarksmanKit>(marksman, 'Marksman');
    inItsCard(ride(f, f.kit.burst.name, f.kit.burst.wideL, TRACK), f.kit.burst.wideL, TRACK);
  });

  it('M4 Bolt Wall: as the Fan Volley\'s bolts', () => {
    const f = roleFixture<MarksmanKit>(marksman, 'Marksman', true);
    inItsCard(ride(f, f.kit.wall.name, f.kit.wall.wideL, TRACK), f.kit.wall.wideL, TRACK);
  });

  it('R2 Knife Flick: a knife hurts on its line, from the body\'s edge to the first wall and no farther', () => {
    const f = roleFixture<RunnerKit>(runner, 'Runner');
    inItsCard(ride(f, f.kit.flick.name, f.kit.flick.wideL, TRACK, CLOSE), f.kit.flick.wideL, TRACK);
  });

  it('R3 Wheel and Gore: the leading edge never lies behind the lane\'s start, over the boar\'s own place', () => {
    const f = roleFixture<RunnerKit>(runner, 'Runner');
    inItsCard(ride(f, f.kit.gore.name, f.kit.gore.wideL, LANE, CLOSE), f.kit.gore.wideL, LANE);
  });

  // TURNED by the lead's ruling of Dec 8, 2026, 6:12 AM MT (ENEMIES-bosses.md l.522 "reaches from wall to
  // wall of the ring wherever it stands"): "the stand-in capsule's far tip on the wall on the row's middle
  // line, at both ends. THIS CHANGES MY WORD of 5:25 PM under BUILD-36 (the capsule drawn in at both ends):
  // as built it was wrong against l.522". Before it this row held that no part of the band lay beyond the
  // round wall, the band's round end touching the wall from inside, so the row hurt short of the wall on
  // its middle line and a guard near the wall stood clear of it.
  // TURNED AGAIN by the lead's order br196 of Dec 11, 2026, 7:54 AM MT (the keeper's row O2045; l.524 "The
  // row hurts (Hit) along its whole length"): "the Muster row is laid as a box from the aisle's edge to the
  // wall". A box that holds the row's whole floor ends square, and its far end's middle lies beyond the
  // round wall wherever the row's middle line is not its longest. Now this row holds: the band is a box
  // across the march; its far end lies no farther out than the round wall on the row's line nearest the
  // ring's middle, where its floor is longest, and that end's corner on that line lies on the wall, not
  // beyond it; its near end lies on the aisle's edge and no nearer the gap's middle; it is the card's depth
  // deep. The rest of the far end lies beyond the round wall, where no body stands. BUILD-36 (one),
  // "nothing hurts beyond the row where a body can stand", is held place by place in
  // tests/sim/boss/warlord-muster-row.test.ts (clause 4), and the row's whole floor in its clause 6.
  it('W4 Muster Line: the row hurts from the aisle\'s edge to the ring\'s wall on its longest line and no farther, nothing in the aisle', () => {
    const f = roleFixture<WarlordKit>(warlord, 'Warlord', true);
    const ring = f.fight.ring!;
    let live = 0;
    let beyond = -Infinity;
    let cornerOut = -Infinity;
    let cornerIn = -Infinity;
    let intoAisle = -Infinity;
    let deepest = 0;
    let points = 0;
    let onFloor = -Infinity;
    // Long enough for many loops: a limit of the test, no number of the game.
    for (let t = 0; t < 9000; t++) {
      tick(f);
      const own = warlordOwn(f.fight);
      const u = unitOf(own.aim);
      for (const h of f.state.hazards) {
        if (h.owner !== 'boss' || h.attack !== f.kit.muster.name || h.phase !== 'live') continue;
        const s = h.shape;
        // Across the march from the ring's middle (to the march's left or right alike), and along it.
        const acrossOf = (p: { x: number; y: number }): number => (p.x - ring.x) * u.y - (p.y - ring.y) * u.x;
        const alongOf = (p: { x: number; y: number }): number => (p.x - ring.x) * u.x + (p.y - ring.y) * u.y;
        if (s.kind === 'capsule') {
          // A side with no floor between the aisle's edge and the wall on this tick is a point without
          // size, at or beyond the wall: it lies on no floor and covers none (warlord.ts, rowOf).
          expect(s.r, 'a capsule of the row is the point of a side with no floor').toBe(0);
          points += 1;
          const at = { x: s.x0, y: s.y0 };
          onFloor = Math.max(onFloor, Math.sqrt(Math.max(0, ring.r * ring.r - alongOf(at) * alongOf(at))) - Math.abs(acrossOf(at)));
          continue;
        }
        expect(s.kind, 'the row on a side with floor').toBe('box');
        if (s.kind !== 'box') continue;
        live += 1;
        // The wall on the row's line nearest the ring's middle: where its floor between the walls is longest.
        const line = alongOf(s);
        const inner = Math.min(Math.max(0, line - s.w), line + s.w);
        const widest = Math.sqrt(Math.max(0, ring.r * ring.r - inner * inner));
        const ends = [{ x: s.x - s.hx, y: s.y - s.hy }, { x: s.x + s.hx, y: s.y + s.hy }];
        for (const p of ends) {
          // It lies across the march, and no end farther out than the wall on that line.
          expect(alongOf(p)).toBeCloseTo(line, 9);
          beyond = Math.max(beyond, Math.abs(acrossOf(p)) - widest);
          intoAisle = Math.max(intoAisle, f.kit.muster.gapL / 2 - Math.abs(acrossOf(p) - own.gap));
        }
        // The far end's corner on that line: on the round wall, neither beyond it nor short of it.
        const corner = Math.sqrt(inner * inner + acrossOf(ends[1]!) * acrossOf(ends[1]!)) - ring.r;
        cornerOut = Math.max(cornerOut, corner);
        cornerIn = Math.max(cornerIn, -corner);
        deepest = Math.max(deepest, 2 * s.w);
      }
    }
    expect(live).toBeGreaterThan(0);
    expect(beyond, 'an end of the band beyond the wall on the row\'s line nearest the ring\'s middle').toBeLessThanOrEqual(NEAR);
    expect(cornerOut, 'the far end\'s corner on that line, beyond the round wall').toBeLessThanOrEqual(NEAR);
    expect(cornerIn, 'the far end\'s corner on that line, short of the round wall').toBeLessThanOrEqual(NEAR);
    if (points > 0) expect(onFloor).toBeLessThanOrEqual(NEAR);
    expect(intoAisle).toBeLessThanOrEqual(NEAR);
    // Mid ring the row is as deep as the card says, and nowhere deeper.
    expect(deepest).toBeCloseTo(f.kit.muster.deepL, 9);
  });

  it('Bo2 Fuse Roll: the keg\'s leading edge never lies behind the lane\'s start, over the Bombardier', () => {
    const f = roleFixture<BombardierKit>(bombardier, 'Bombardier');
    inItsCard(ride(f, f.kit.roll.name, f.kit.roll.wideL, LANE), f.kit.roll.wideL, LANE);
  });
});
