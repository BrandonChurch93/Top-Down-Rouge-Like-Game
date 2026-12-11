// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1 (the keeper's row O3041; the lead's br192 of Dec 11, 2026):
// what the sweep found held by no test, held here. Tests alone; no line of src.
//
// 1. THE LINES OF SIGHT PAST A PROP (game-plan/ENEMIES-bosses.md l.144: the knight gets out "by a path clear
//    of the ring wall, map walls, solid blocks and every mark live then"; game-plan/BALANCE-feel.md l.326:
//    "boss way-out checks treat pillars as solid so an attack's only safe gap never hides behind one"). A prop
//    that stands between the knight and the edge of the giant's Warcry shuts his straight way out. Where a
//    way past it is there in time, the place he rides to lies on the line from him that touches the prop
//    (the module's sightLines of src/sim/boss/index.ts): with that line laid wrong the check found no way
//    and swapped the cry for the Hook, and no test said so (the sweep's change of the line's turn, `Math.min`
//    to `Math.max`, stood through the lists; these scenes turn red with it, MEASURED, see the record).
//    The way out is found here by a search over a grid of places, as tests/sim/boss/solids.test.ts finds it,
//    not by the module's own arithmetic: a test file hands nothing out, so the search is written again here.
//    WHAT IS ASKED, and what is not. (a) Where the search finds no way at all, by the straight line or
//    round the prop, the cry is not told. A way round the prop is counted as short as a line drawn taut
//    round the prop grown by his body, which no ride of his is shorter than: so "no way" here is no path at
//    all, steered how he will (the boss builder's line of Dec 11, 2026, 4:52 AM MT: a ride steered at a place
//    and slid by the solid loses the part of each stride that is not along its edge, and a knight steered
//    along the edge loses none; the search that slid him called eight scenes shut that a steered ride
//    opens). (b) Where the search finds a place he reaches by a STRAIGHT line clear for his body, the cry is
//    told: that is the line of sight. (c) Where only a way round the prop gets him out, nothing is asked:
//    the module tries the ride to its own few places and is shy of the search in some of these scenes,
//    always to the Hook's side; that is the keeper's row O3090, its cure the module's owner's, and no
//    number here is set to pass over it.
//    The scenes lie on a line turned off the axes (TILT), so that both parts of every place count: on the
//    axis the sweep's change of one sign in the line of sight (`c.y - from.y` to `+`) stood, for there that
//    part was nothing.
//
// 2. THE TURN ROUND A PROP IS ONE OF THREE (game-plan/ENEMIES-behaviours.md l.25: a ground body "keeps the
//    nearer free side of a solid object until the goal opens"). The walk's kept turn is one side, the other
//    or none: the sweep's change of a product by it into a division stood, and it changes nothing while the
//    turn is one of those three. That fact is held here on every tick of a walk round each class of prop.
//
// No number of the game is typed: each is read by name from the data. The steps, turns and gaps of the
// scenes are the test's own grid.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, bossBody, bossFixture, enter, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import { boss } from '../../../src/sim/boss/index';
import { proseNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { Solid, SolidShape, Vec } from '../../../src/sim/contract/index';

/** The limit of a test that searches the grid many times, in ms: a loaded machine's, no number of the game. */
const SEARCH_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: SEARCH_LIMIT_MS });

/** The grid of the search: the step of a test between two places; no number of the game. */
const GRID_L = 1 / 32;
/** What the search may be off by: a few steps of its grid. */
const SLACK_L = GRID_L * 4;
/** The scenes' own grid: the knight's places between the two ends, the prop's turn off his line and its gap from his body. */
const RIDER_STEPS = 12;
const RIDER_FIRST = 6;
const TURNS = [0, 1, -1, 2, -2] as const;
const TURN_STEP = 1 / 8;
const SIDE_STEP_L = 1 / 4;
const GAPS = [0, 1, 2, 4] as const;
const GAP_STEP_L = 1 / 8;
/** The turn of the scenes' line off the x axis, in radians: no quarter, no eighth of a turn. The test's own. */
const TILT = 5 / 16;
/** The points of a prop's outline the taut line is drawn round. The test's own. */
const OUTLINE = 96;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

type Kind = 'small' | 'medium' | 'long across';
const KINDS: readonly Kind[] = ['small', 'medium', 'long across'];

/** Half the prop's depth on the line from the knight: its radius, or half the Long solid's depth. */
function halfDepth(f: BossFixture, kind: Kind): number {
  if (kind === 'small') return f.data.number('prop_small_radius_L');
  if (kind === 'medium') return f.data.number('prop_medium_radius_L');
  return proseNumber('prop_long_depth_L') / 2;
}

/**
 * Where a prop of a scene stands: its near edge `gap` from the knight's body. A round prop on the line turned
 * off his way out by `turn` steps; the Long solid across his way out, moved `turn` steps to a side.
 */
function propAt(f: BossFixture, kind: Kind, riderAt: Vec, turn: number, gap: number): Vec {
  const off = f.data.number('rider_body_radius_L') + halfDepth(f, kind) + gap;
  if (kind === 'long across') return at(at(riderAt, TILT, off), TILT + Math.PI / 2, turn * SIDE_STEP_L);
  return at(riderAt, TILT + turn * TURN_STEP, off);
}

function prop(f: BossFixture, kind: Kind, c: Vec): Solid {
  if (kind === 'small') return { id: 1, class: 'small', shape: solidCircle(c.x, c.y, f.data.number('prop_small_radius_L')) };
  if (kind === 'medium') return { id: 1, class: 'medium', shape: solidCircle(c.x, c.y, f.data.number('prop_medium_radius_L')) };
  return { id: 1, class: 'long', shape: solidCapsule(c.x, c.y, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), TILT + Math.PI / 2) };
}

/** The clear ground between a body and the nearest solid of the list; Infinity with none. */
function clearOf(f: BossFixture, pos: Vec, radius: number): number {
  return Math.min(Infinity, ...solidsOf(f.state).map((s) => solidGap(s.shape, pos.x, pos.y, radius)));
}

/** The giant on the last tick of the rest before the Warcry of its second loop (plain tells). */
function giantBeforeCry(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  until(f, () => own(f).loop === 1 && own(f).phase === 'rest' && own(f).step === 1, 'the rest before the Warcry');
  until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
  return f;
}

/** Place the boss and the rider, and take one tick: the tick the next place of the loop is tried on. */
function lock(f: BossFixture, bossAt: Vec, riderAt: Vec): void {
  const b = bossBody(f);
  b.pos = { ...bossAt };
  b.prev = { ...bossAt };
  rideTo(f, riderAt);
  rideTo(f, riderAt);
  tick(f);
}

/** How far the rider may ride in a tell before its strike. */
function reach(f: BossFixture, tellS: number): number {
  return (tellS - f.data.number('boss_reach_margin_s')) * f.data.number('knight_ride_speed_L_s');
}

/** True when the straight line between two places is clear of every solid for a body: a walk along it in steps of the grid. */
function lineClear(f: BossFixture, from: Vec, to: Vec, body: number): boolean {
  const n = Math.ceil(away(from, to) / (GRID_L / 2));
  for (let i = 0; i <= n; i++) {
    const p = { x: from.x + ((to.x - from.x) * i) / Math.max(1, n), y: from.y + ((to.y - from.y) * i) / Math.max(1, n) };
    // The line may graze a solid he leans on: the search's own width is forgiven.
    if (clearOf(f, p, body) < -NEAR * NEAR) return false;
  }
  return true;
}

/**
 * The outline of a solid grown by a body's radius: points ON its edge, counter-clockwise, with the length of
 * the outline from the first to each. The many-sided shape they make lies inside the grown solid, so a line
 * drawn taut round it is no longer than any path round the solid.
 */
function outlineOf(shape: SolidShape, by: number): { pts: Vec[]; upTo: number[]; whole: number } {
  const hx = shape.kind === 'capsule' ? shape.hx : 0;
  const hy = shape.kind === 'capsule' ? shape.hy : 0;
  const long = Math.hypot(hx, hy);
  // Along the spine and square to it; a round solid has no spine and any pair will do.
  const e = long > 0 ? { x: hx / long, y: hy / long } : { x: 1, y: 0 };
  const n = { x: -e.y, y: e.x };
  const r = shape.r + by;
  const pts: Vec[] = [];
  for (let i = 0; i < OUTLINE; i++) {
    // The half of the outline round the spine's far end, then the half round its near end.
    const end = i < OUTLINE / 2 ? 1 : -1;
    const t = -Math.PI / 2 + (2 * Math.PI * (i + 1 / 2)) / OUTLINE;
    pts.push({ x: shape.x + end * hx + r * (e.x * Math.cos(t) + n.x * Math.sin(t)), y: shape.y + end * hy + r * (e.y * Math.cos(t) + n.y * Math.sin(t)) });
  }
  const upTo = [0];
  for (let i = 1; i < pts.length; i++) upTo.push(upTo[i - 1]! + away(pts[i - 1]!, pts[i]!));
  return { pts, upTo, whole: upTo[pts.length - 1]! + away(pts[pts.length - 1]!, pts[0]!) };
}

/** The two points of an outline a line from a place touches: the one furthest round to the left of the view from it, and to the right. */
function touchOf(pts: readonly Vec[], from: Vec): { left: number; right: number } {
  const turn = (i: number, k: number): number => (pts[i]!.x - from.x) * (pts[k]!.y - from.y) - (pts[i]!.y - from.y) * (pts[k]!.x - from.x);
  let left = 0;
  let right = 0;
  for (let k = 1; k < pts.length; k++) {
    if (turn(left, k) > 0) left = k;
    if (turn(right, k) < 0) right = k;
  }
  return { left, right };
}

/** The length of the shorter line drawn taut from a place round an outline to another, by either side. */
function tautRound(o: { pts: Vec[]; upTo: number[]; whole: number }, from: Vec, fromTouch: { left: number; right: number }, to: Vec): number {
  const toTouch = touchOf(o.pts, to);
  // The outline's length counter-clockwise from one of its points to another.
  const along = (i: number, k: number): number => (((o.upTo[k]! - o.upTo[i]!) % o.whole) + o.whole) % o.whole;
  // Past its left side as he sees it the line runs clockwise along the outline to the right side as the place sees it; and the other way about.
  const byLeft = away(from, o.pts[fromTouch.left]!) + along(toTouch.right, fromTouch.left) + away(o.pts[toTouch.right]!, to);
  const byRight = away(from, o.pts[fromTouch.right]!) + along(fromTouch.right, toTouch.left) + away(o.pts[toTouch.left]!, to);
  return Math.min(byLeft, byRight);
}

/**
 * True when the grid holds a way out for a rider: a place clear of the mark, on the floor (way_out_clear_L / 2
 * or more from the ring's wall), way_out_clear_L / 2 or more from every solid's edge, that his pivot gets
 * within way_out_clear_L / 2 of in the tell less boss_reach_margin_s: by the straight line, clear for his
 * body, or round the one solid of the scene by a way as short as the line drawn taut round it. `slack` makes
 * the search more willing (above nothing) or less (below). With `straightOnly` the way round is not tried.
 */
function wayOutOnGrid(f: BossFixture, from: Vec, tellS: number, clearOfMark: (p: Vec) => boolean, slack: number, straightOnly: boolean): boolean {
  const ring = ringOf(f);
  const half = f.data.number('way_out_clear_L') / 2;
  const body = f.data.number('rider_body_radius_L');
  const can = reach(f, tellS) + slack;
  const span = Math.ceil((can + half) / GRID_L);
  const rides: Vec[] = [];
  for (let i = -span; i <= span; i++) {
    for (let k = -span; k <= span; k++) {
      const p = { x: from.x + i * GRID_L, y: from.y + k * GRID_L };
      if (away(p, from) - half > can) continue;
      if (away(p, ring) > ring.r - half) continue;
      if (!clearOfMark(p)) continue;
      if (clearOf(f, p, 0) < half) continue;
      if (lineClear(f, from, p, body)) return true;
      rides.push(p);
    }
  }
  if (straightOnly) return false;
  // The places the solid stands before: the way round it.
  const solids = solidsOf(f.state);
  expect(solids.length, 'the scenes of this search hold one solid').toBe(1);
  const outline = outlineOf(solids[0]!.shape, body);
  const fromTouch = touchOf(outline.pts, from);
  return rides.some((p) => tautRound(outline, from, fromTouch, p) - half <= can);
}

/** What the search says: true or false when it says so by more than its own width, null on the edge between the two. */
function seen(f: BossFixture, from: Vec, tellS: number, clearOfMark: (p: Vec) => boolean, straightOnly = false): boolean | null {
  const willing = wayOutOnGrid(f, from, tellS, clearOfMark, SLACK_L, straightOnly);
  const strict = wayOutOnGrid(f, from, tellS, clearOfMark, -SLACK_L, straightOnly);
  return willing === strict ? willing : null;
}

describe("the giant's Warcry and a prop between the knight and the cry's edge (ENEMIES-bosses.md l.144; BALANCE-feel.md l.326)", () => {
  it('a prop shuts his straight way out: where the search finds a place he reaches by another straight line, clear for his body, the cry is told; where it finds no way at all, straight or round the prop, the cry is not told: three classes of prop, on his line and off it, leaning on him and apart', () => {
    const f = giantBeforeCry();
    const ring = ringOf(f);
    const centre = { x: ring.x, y: ring.y };
    const cry = planNumber('giant.warcry.radius_L');
    const tellS = planNumber('giant.warcry.tell_s');
    const fromDamage = f.data.number('boss_safe_gap_L') / 2;
    const half = f.data.number('way_out_clear_L') / 2;
    const body = f.data.number('rider_body_radius_L');
    const clearOfCry = (p: Vec): boolean => away(p, centre) >= cry + fromDamage;
    // From this far out the rider gets clear of the cry in an open ring (wayout.test.ts).
    const least = cry + fromDamage - reach(f, tellS) - half;
    expect(least).toBeGreaterThan(0);
    // The nearest place clear of the cry: straight out.
    const straightOut = at(centre, TILT, cry + fromDamage);
    const snap = structuredClone(f.state);
    const said = { told: 0, notTold: 0, noWay: 0, roundOnly: 0 };
    const pastBy: Record<Kind, number> = { small: 0, medium: 0, 'long across': 0 };
    for (let i = 1; i <= RIDER_FIRST; i++) {
      // The rider between the nearest place that gets him out in the open ring and the cry's edge.
      const riderAt = at(centre, TILT, least + ((cry - least) * i) / (RIDER_STEPS + 1));
      for (const kind of KINDS) {
        for (const turn of TURNS) {
          for (const gap of GAPS) {
            f.state = structuredClone(snap);
            const solid = prop(f, kind, propAt(f, kind, riderAt, turn, gap * GAP_STEP_L));
            f.state.field.solids = [solid];
            const what = `rider ${i}, a ${kind} prop, turn ${turn}, gap ${gap}`;
            // The scene is one of the game: his body is not in the prop.
            expect(solidGap(solid.shape, riderAt.x, riderAt.y, body), what).toBeGreaterThan(-NEAR * NEAR);
            const straight = seen(f, riderAt, tellS, clearOfCry, true);
            const way = straight === true ? true : seen(f, riderAt, tellS, clearOfCry);
            // The scene is what it says: the prop shuts his straight way out of the cry.
            expect(lineClear(f, riderAt, straightOut, body), what).toBe(false);
            lock(f, centre, riderAt);
            const told = own(f).phase === 'tell' && own(f).attack === 'warcry';
            if (told) said.told += 1;
            else said.notTold += 1;
            if (way === false) {
              // (a) No way at all: the cry is not told.
              expect(told, what).toBe(false);
              said.noWay += 1;
            }
            if (straight === true) {
              // (b) A place by a straight clear line: the cry is told.
              expect(told, what).toBe(true);
              pastBy[kind] += 1;
            } else if (way === true) {
              // (c) By a way round the prop alone: counted, nothing asked.
              said.roundOnly += 1;
            }
          }
        }
      }
    }
    // Both were seen, a scene with no way at all, and one with a way round the prop alone.
    expect(said.told).toBeGreaterThan(0);
    expect(said.notTold).toBeGreaterThan(0);
    expect(said.noWay).toBeGreaterThan(0);
    expect(said.roundOnly).toBeGreaterThan(0);
    // The cry was told past a prop of each class.
    for (const kind of KINDS) expect(pastBy[kind], `told past a ${kind} prop`).toBeGreaterThan(0);
  });
});

describe("the giant's kept turn round a prop (ENEMIES-behaviours.md l.25; BALANCE-feel.md l.331)", () => {
  it('on every tick of a walk round a prop of each class the kept turn is one side, the other or none, and it was a side on the way', () => {
    for (const kind of KINDS) {
      const f = bossFixture();
      enter(f, 0);
      // The rest of a Rise again, laid in the fight: the giant walks at the knight through it.
      untilPhase(f, 'tell');
      boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
      const ring = ringOf(f);
      const b = bossBody(f);
      const from = at(ring, Math.PI, ring.r / 2);
      b.pos = { ...from };
      b.prev = { ...from };
      rideTo(f, at(ring, 0, ring.r / 2));
      // A little off its line, so that one side is the nearer way round.
      f.state.field.solids = [prop(f, kind, at(ring, Math.PI / 2, f.data.number('rider_body_radius_L')))];
      // The ticks a body takes across the whole ring at the giant's walk: long enough for a walk round a prop.
      const across = f.ctx.ticks((2 * ring.r) / (f.data.number('speed_walk') * f.data.number('knight_ride_speed_L_s')));
      let sides = 0;
      for (let i = 0; i < across; i++) {
        if (own(f).phase !== 'rest' || own(f).until - f.state.clock.tick <= 1) boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
        tick(f);
        expect([-1, 0, 1], `a ${kind} prop, tick ${i}`).toContain(own(f).round);
        if (own(f).round !== 0) sides += 1;
      }
      expect(sides, `a ${kind} prop`).toBeGreaterThan(0);
    }
  });
});
