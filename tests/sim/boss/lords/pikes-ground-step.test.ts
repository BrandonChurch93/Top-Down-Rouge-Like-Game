// THE KNIGHT'S OWN GROUND STEP AGAINST A STANDING PIKE ROW, ON THE REAL LOOP (the lead's row of Dec 5, 2026,
// 8:26 PM MT: "a made scene with the real riders ground step against a standing pike row on the real loop,
// tests alone: can he pass through a row, be held in it, be pushed through the rings wall, or stand inside a
// row when it is raised; at todays view and at start value 0.75 if the view touches it at all").
//
// game-plan/ENEMIES-lords.md l.88 (V3 Pike Wall, Strike): "Upright pikes block but do not hurt. If the rider
// occupies a pike segment as it locks, do not move or pin the rider: that segment stays non-solid to the rider
// until they leave its footprint once. All others block normally." l.91: "use the clean middle if crossing the
// yard". l.27: "The rim is solid and harmless". game-plan/BALANCE-feel.md l.330: "Riding diagonally into a
// pillar or wall preserves the full tangential velocity component so the mount glides past without snagging".
//
// THE SCENE: Castellan Vane's fight of LA1.10 in the real loop, `createSim` with `buildModules()` (union-ride.ts:
// the built rider, field, boss and loop, none a stand-in), hit once to his first gate, so that Phase II opens
// with V3. The knight is PUT at a place (a test's lever: his place, his last place and his speed written, as
// rideTo of helpers.ts does) on the first tick of V3's tell, or of its strike, and from there he is moved by
// the loop alone, by `steer` inputs: the rider's step 5 against the field's own barriers.
// Each scene is a ride of its own, ridden once. One clause, one test.
//
// WHAT EVERY TICK OF EVERY RIDE IS HELD TO, from the rows' raise to the tick they sink (`faults`):
//  - a row he does not pass he is never under, and his step never crosses its spine;
//  - a row he passes is one he was under at its raise and has not once been clear of since; it never comes back;
//  - he is inside the ring's wall;
//  - no step of his is longer than twice his own stride (he is thrown nowhere).
// PICK (the row's "pushed" names no measure; BALANCE-feel.md l.330 gives the slide off a shape: a step that
// ends in a solid is put straight out of it, src/sim/rider/index.ts slideOffSolids): the most a step can be is
// his stride and the way out of what that stride entered, which is no deeper than the stride: twice his
// stride, far under a row's width. MEASURED before this bound was set: held to his stride alone, the ride
// round a row's round end was red by 0.09 of a hundredth of the stride (0.06672803 L for 0.06666667 L): put
// straight out of a round end past its apex, he ends a hair farther on than his stride. It is the slide of
// every round solid and no throw; the greatest step of all rides is printed by clause 3. To undo: the bound
// in `faults`.
//
// No number of the game is typed here: the card's numbers are the plan's own lines (plan-lords.ts), the rows
// are read from the field as it raised them, the sizes and the speeds are settings and the state's own. The
// hairs, the counts of strides and the shares of the rows' standing are the tests' own.
import { describe, expect, it, vi } from 'vitest';
import { RIDER_PASSING, STEER_GRID, fieldZoomChoices, fieldZoomStart, solidGap } from '../../../../src/sim/contract/index';
import type { Barrier, SolidShape, Vec } from '../../../../src/sim/contract/index';
import { firstRideStart } from '../../../../src/sim/index';
import { VANE_LAND } from '../../../../src/sim/boss/lords/vane';
import { take } from './plan-lords';
import { data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000): each rides the real loop. Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V3 = 'V3. Pike Wall, Castellan Vane';
const [gap] = take(V3, 'When', 'leaving a NUM L gap at the center');
const [, , wide] = take(V3, 'Strike', '^NUM s, Heavy once at NUM s when the pike tips breach inside the two NUM L wide segments');

/** The hair of a place's rounding, in L. A test's own number. */
const EDGE = 1e-9;
/** A hair a place is set off an edge by, so that it lies on one side of it for sure. A test's own number. */
const HAIR = 1e-6;
/** How far off a steered-at place lies, in ring radii: far enough that the way to it does not turn. A test's own number. */
const FAR = 4;
/** The share of the rows' standing a ride's first leg takes. A test's own number. */
const IN_SHARE = 0.6;
/** The strides a ride from rest starts off a row's edge, the farther start. A test's own number. */
const RUN_UP = 5;
/** The ticks more than the way to the lock that the rides across the lock start off the edge by. A test's own number. */
const LOCK_SPARE = 4;

const body = data.number('rider_body_radius_L');
const today = fieldZoomStart(firstRideStart(data), data);

/** A row as the field raised it, in its own frame: `u` from the gap out to the rim, `n` square to it. */
interface Row { id: number; shape: SolidShape; c: Vec; u: Vec; n: Vec; half: number; r: number }

/** What a scout's ride learned of the scene: the rows, the ring, his stride and the ticks of the card. */
interface Ground {
  rows: Row[];
  ring: { x: number; y: number; r: number };
  /** His stride of a tick at full speed, in L. */
  stride: number;
  /** The steered ticks after which his speed is whole. */
  accel: number;
  /** The ticks from the tell's first tick, and from the strike's, to the tick of the raise; the ticks the rows stand. */
  tellToRaise: number;
  strikeToRaise: number;
  stand: number;
}

type Dir = Vec | null;

interface Scene {
  name: string;
  /** Where he is put, and on the first tick of which step of V3. */
  at: Vec;
  putAt: 'tell' | 'strike';
  /** How he is steered from the put to the raise (null: he stands). */
  before: Dir;
  /** How he is steered from the raise on: each leg its ticks; the last runs to the tick the rows sink. A place is steered straight at. */
  legs: { ticks: number; dir: Dir; to?: Vec }[];
}

interface Tick {
  leg: number;
  /** The unit way he was steered on this tick, as the input's grid gave it; null: no input. */
  dir: Dir;
  /** The ticks in a row he has been steered, this one counted. */
  steered: number;
  from: Vec;
  to: Vec;
  /** Each row: whether he passed it as the tick began, and at its end; his circle's gap to it at the end. */
  passedFrom: boolean[];
  passed: boolean[];
  gap: number[];
  /** Whether the rows stood at the tick's end. */
  standing: boolean;
}

interface Trace {
  scene: Scene;
  /** His place at the end of the raise's tick, his gap to each row there, and whether the field noted him as passing. */
  atRaise: Vec;
  gapAtRaise: number[];
  passedAtRaise: boolean[];
  ticks: Tick[];
  hits: number;
  /** The view's zoom on the tick of the lord's lock and on the tick of the raise, and the rectangle shown at the raise. */
  view: { atLock: number; zoom: number; w: number; h: number };
}

const add = (a: Vec, b: Vec, k = 1): Vec => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const dot = (a: Vec, b: Vec): number => a.x * b.x + a.y * b.y;
const len = (a: Vec): number => Math.hypot(a.x, a.y);
const turned = (d: Vec, angle: number): Vec => ({ x: d.x * Math.cos(angle) - d.y * Math.sin(angle), y: d.x * Math.sin(angle) + d.y * Math.cos(angle) });
const neg = (d: Vec): Vec => ({ x: 0 - d.x, y: 0 - d.y });

const barriers = (r: LordRide): Barrier[] => r.state.field.barriers ?? [];

function rowsOf(r: LordRide): Row[] {
  return [...barriers(r)].sort((a, b) => a.id - b.id).map((b) => {
    const s = b.shape;
    if (s.kind !== 'capsule') throw new Error('a pike row that is no capsule');
    const half = Math.hypot(s.hx, s.hy);
    const u = { x: s.hx / half, y: s.hy / half };
    return { id: b.id, shape: { ...s }, c: { x: s.x, y: s.y }, u, n: { x: 0 - u.y, y: u.x }, half, r: s.r };
  });
}

/** The view's zoom of a ride on the tick of the lord's lock. */
const lockZoom = new WeakMap<LordRide, number>();

/** A lord's fight of LA1.10 at the first tick of V3's tell in Phase II, at a start value of the field's zoom. */
function toTell(start: number): LordRide {
  const r = lordRide(VANE_LAND, 1, {}, 'lock', start === today ? {} : { fieldZoomStart: start });
  // The ride's own start value is the one asked, by the contract's reader of it.
  expect(fieldZoomStart(r.state.meta.start, data)).toBe(start);
  lockZoom.set(r, r.state.view.zoom);
  r.strike();
  r.until(() => r.own().phase === 2 && r.own().step === 'tell', 'the first tell of Phase II');
  expect(r.own().card).toBe('V3');
  return r;
}

let scouted: Ground | null = null;
/** The scout: one ride with a knight who stands in the clean middle. */
function ground(): Ground {
  if (scouted) return scouted;
  const r = toTell(today);
  const tellAt = r.state.clock.tick;
  r.until(() => r.own().step === 'strike', 'the strike of V3');
  const strikeAt = r.state.clock.tick;
  r.until(() => barriers(r).length > 0, 'the rows are raised');
  const raiseAt = r.state.clock.tick;
  const rows = rowsOf(r);
  const ring = r.state.boss!.ring!;
  const kept = { x: ring.x, y: ring.y, r: ring.r };
  const stride = r.state.build.derived.mountSpeed / data.stepHz;
  const stand = r.until(() => barriers(r).length === 0, 'the rows sink');
  const found: Ground = { rows, ring: kept, stride, accel: r.ctx.ticks(data.number('rider_accel_s')), tellToRaise: raiseAt - tellAt, strikeToRaise: raiseAt - strikeAt, stand };
  scouted = found;
  return found;
}

/** A place in a row's frame: `a` along its spine from its middle (toward the rim), `v` across it. */
function place(row: Row, a: number, v: number): Vec {
  return add(add(row.c, row.u, a), row.n, v);
}

/** The place itself where his circle lies inside the ring's wall there; else the place on that line a hair inside the wall. */
function legal(g: Ground, p: Vec): Vec {
  const most = g.ring.r - body - HAIR;
  const d = { x: p.x - g.ring.x, y: p.y - g.ring.y };
  const out = len(d);
  return out <= most ? p : { x: g.ring.x + (d.x / out) * most, y: g.ring.y + (d.y / out) * most };
}

/** The unit way a `steer` input carries for a way asked: the grid's rounding, as the loop takes it (union-ride.ts, step). */
function gridded(d: Vec): Vec {
  const l = len(d);
  const x = Math.round((d.x / l) * STEER_GRID) + 0;
  const y = Math.round((d.y / l) * STEER_GRID) + 0;
  const m = Math.hypot(x, y);
  return { x: x / m, y: y / m };
}

function ride(g: Ground, scene: Scene, start = today): Trace {
  const r = toTell(start);
  const k = r.state.rider;
  const farOff = g.ring.r * FAR;
  const stepBy = (dir: Dir, to?: Vec): Dir => {
    const way = to ?? (dir === null ? null : add(k.pos, dir, farOff));
    if (way === null) {
      r.step('still');
      return null;
    }
    const d = gridded({ x: way.x - k.pos.x, y: way.y - k.pos.y });
    r.step(way);
    return d;
  };
  if (scene.putAt === 'strike') r.until(() => r.own().step === 'strike', 'the strike of V3');
  k.pos = { ...scene.at };
  k.prev = { ...scene.at };
  k.vel = { x: 0, y: 0 };
  let steered = 0;
  const rode = scene.putAt === 'tell' ? g.tellToRaise : g.strikeToRaise;
  for (let i = 0; i < rode; i++) {
    expect(barriers(r)).toHaveLength(0);
    steered = stepBy(scene.before) === null ? 0 : steered + 1;
  }
  // The raise: the same two rows as the scout's, and the field's note of who stood under one.
  const rows = rowsOf(r);
  expect(rows.map((row) => row.shape)).toEqual(g.rows.map((row) => row.shape));
  expect(barriers(r).every((b) => b.what === 'pikes' && b.passUntilClear === true)).toBe(true);
  const passes = (): boolean[] => g.rows.map((_, i) => barriers(r).find((b) => b.id === rows[i]!.id)?.passing?.includes(RIDER_PASSING) ?? false);
  const gaps = (p: Vec): number[] => g.rows.map((row) => solidGap(row.shape, p.x, p.y, body));
  const trace: Trace = {
    scene, atRaise: { ...k.pos }, gapAtRaise: gaps(k.pos), passedAtRaise: passes(), ticks: [], hits: 0,
    view: { atLock: lockZoom.get(r)!, zoom: r.state.view.zoom, w: r.state.view.w, h: r.state.view.h },
  };
  let leg = 0;
  let inLeg = 0;
  let was = trace.passedAtRaise;
  while (barriers(r).length > 0) {
    while (leg < scene.legs.length - 1 && inLeg >= scene.legs[leg]!.ticks) {
      leg += 1;
      inLeg = 0;
    }
    const from = { ...k.pos };
    const dir = stepBy(scene.legs[leg]!.dir, scene.legs[leg]!.to);
    steered = dir === null ? 0 : steered + 1;
    inLeg += 1;
    const standing = barriers(r).length > 0;
    const now = standing ? passes() : was.map(() => false);
    trace.ticks.push({ leg, dir, steered, from, to: { ...k.pos }, passedFrom: was, passed: now, gap: gaps(k.pos), standing });
    was = now;
  }
  expect(trace.ticks).toHaveLength(g.stand);
  trace.hits = r.events.filter((e) => e.type === 'riderHit').length;
  return trace;
}

/** True where the step from `p` to `q` crosses a row's spine. */
function crosses(row: Row, p: Vec, q: Vec): boolean {
  const side = (z: Vec): number => dot({ x: z.x - row.c.x, y: z.y - row.c.y }, row.n);
  const sp = side(p);
  const sq = side(q);
  if (!(sp * sq < 0)) return false;
  const t = sp / (sp - sq);
  const at = add(p, { x: q.x - p.x, y: q.y - p.y }, t);
  return Math.abs(dot({ x: at.x - row.c.x, y: at.y - row.c.y }, row.u)) <= row.half;
}

/** How far his centre is from the ring's wall as it holds him: above 0, inside it. */
function inWall(g: Ground, p: Vec): number {
  return g.ring.r - body - Math.hypot(p.x - g.ring.x, p.y - g.ring.y);
}

/** What every tick of every ride is held to (the file's head). The lines of what broke; none where all holds. */
function faults(g: Ground, t: Trace): string[] {
  const out: string[] = [];
  const say = (i: number, what: string): void => {
    if (out.length < 5) out.push(`${t.scene.name}, tick ${i} of the rows: ${what}`);
  };
  g.rows.forEach((_, k) => {
    if (t.passedAtRaise[k] !== (t.gapAtRaise[k]! < 0)) out.push(`${t.scene.name}: row ${k} at the raise: passing ${t.passedAtRaise[k]} at a gap of ${t.gapAtRaise[k]}`);
  });
  t.ticks.forEach((x, i) => {
    g.rows.forEach((row, k) => {
      if (!x.passedFrom[k]) {
        if (x.gap[k]! < 0 - EDGE) say(i, `under row ${k}, which he does not pass, by ${0 - x.gap[k]!}`);
        if (crosses(row, x.from, x.to)) say(i, `his step crosses the spine of row ${k}, which he does not pass`);
        if (x.passed[k]) say(i, `row ${k} is passed again`);
      } else if (x.standing && x.passed[k] !== (x.gap[k]! < 0)) say(i, `row ${k}: passing ${x.passed[k]} at a gap of ${x.gap[k]}`);
    });
    if (inWall(g, x.to) < 0 - EDGE) say(i, `through the ring's wall by ${0 - inWall(g, x.to)}`);
    const step = Math.hypot(x.to.x - x.from.x, x.to.y - x.from.y);
    if (step > g.stride + g.stride + EDGE) say(i, `a step of ${step}, longer than twice his stride ${g.stride}`);
  });
  return out;
}

/** True on a tick where nothing but a row he passes could have cut his step: his speed whole, and at the tick's end clear of the wall and of every row he does not pass. */
function free(g: Ground, x: Tick): boolean {
  if (x.dir === null || x.steered < g.accel) return false;
  if (inWall(g, x.to) <= EDGE) return false;
  return x.gap.every((gapTo, k) => x.passedFrom[k] || gapTo > EDGE);
}

const stepOf = (x: Tick): number => Math.hypot(x.to.x - x.from.x, x.to.y - x.from.y);

const kept = new Map<string, Trace[]>();
/** The rides of a group, ridden once. */
function group(name: string, scenes: (g: Ground) => Scene[]): Trace[] {
  const had = kept.get(name);
  if (had) return had;
  const g = ground();
  const rides = scenes(g).map((scene) => ride(g, scene));
  kept.set(name, rides);
  return rides;
}

const SIDES = [1, -1];
const SLANTS = [0, Math.PI / 4, 0 - Math.PI / 4];
/** The stations along a row's spine: the middle of its inner end, half way in, its middle, half way out, the middle of its end at the rim. */
const stations = (row: Row): number[] => [0 - row.half, 0 - row.half / 2, 0, row.half / 2, row.half];
const legsOf = (g: Ground): number => Math.ceil(g.stand * IN_SHARE);

/**
 * 1. FROM REST AT A STANDING ROW: he stands clear of a row by a hair or by a run-up as it is raised, at each
 * station along it, on each side of each row, and from the raise is ridden at it, square and slanted each
 * way, to the tick it sinks; and at each row's inner end, from the clean middle, along its spine.
 */
function fromRest(g: Ground): Scene[] {
  const scenes: Scene[] = [];
  g.rows.forEach((row, k) => {
    for (const off of [HAIR, RUN_UP * g.stride]) {
      for (const slant of SLANTS) {
        for (const side of SIDES) {
          stations(row).forEach((a, s) => {
            scenes.push({
              name: `row ${k}, side ${side}, station ${s}, ${off === HAIR ? 'a hair' : 'a run-up'} off, slant ${Math.round((slant * 180) / Math.PI)}`,
              at: legal(g, place(row, a, side * (row.r + body + off))), putAt: 'tell', before: null,
              legs: [{ ticks: g.stand, dir: turned({ x: row.n.x * (0 - side), y: row.n.y * (0 - side) }, slant) }],
            });
          });
        }
        scenes.push({
          name: `row ${k}, at its inner end from the middle, ${off === HAIR ? 'a hair' : 'a run-up'} off, slant ${Math.round((slant * 180) / Math.PI)}`,
          at: place(row, 0 - row.half - row.r - body - off, 0), putAt: 'tell', before: null,
          legs: [{ ticks: g.stand, dir: turned(row.u, slant) }],
        });
      }
    }
  });
  return scenes;
}

/**
 * 2. ACROSS THE LOCK: he is ridden square at a row's middle from the first tick of the strike, from each half
 * stride of start between the row's edge and a few strides more than the way he makes by the lock: so the row
 * locks over him at every depth, and a hair before him. Past the lock he rides on, then back.
 */
function acrossLock(g: Ground): Scene[] {
  const scenes: Scene[] = [];
  const most = (g.strikeToRaise + LOCK_SPARE) * 2;
  g.rows.forEach((row, k) => {
    const side = k === 0 ? 1 : -1;
    const into = { x: row.n.x * (0 - side), y: row.n.y * (0 - side) };
    for (let j = 0; j <= most; j++) {
      scenes.push({
        name: `row ${k}, side ${side}, ${j} half strides off at the strike`,
        at: place(row, 0, side * (row.r + body + (j * g.stride) / 2)), putAt: 'strike', before: into,
        legs: [{ ticks: legsOf(g), dir: into }, { ticks: g.stand, dir: neg(into) }],
      });
    }
  });
  return scenes;
}

/** The places across a row at which he stands as it is raised: on its spine, his centre on each edge, a hair under each edge, a hair clear of each. */
const acrossPlaces = (row: Row): number[] => [0, row.r, 0 - row.r, row.r + body - HAIR, 0 - (row.r + body - HAIR), row.r + body + HAIR, 0 - (row.r + body + HAIR)];

/** 3. HE STANDS AS A ROW IS RAISED, with no input from the tell to the tick it sinks: under it, on its edge, a hair clear of it. */
function standing(g: Ground): Scene[] {
  const scenes: Scene[] = [];
  g.rows.forEach((row, k) => {
    for (const a of [0 - row.half, 0, row.half]) {
      for (const v of acrossPlaces(row)) {
        scenes.push({ name: `row ${k}, standing ${a} along and ${v} across`, at: legal(g, place(row, a, v)), putAt: 'tell', before: null, legs: [{ ticks: g.stand, dir: null }] });
      }
    }
  });
  return scenes;
}

/** The eight ways of a row's frame: along it, across it and between. */
function eightWays(row: Row): Vec[] {
  const ways: Vec[] = [];
  for (let i = 0; i < 8; i++) ways.push(turned(row.u, (i * Math.PI) / 4));
  return ways;
}

/**
 * 4. RIDDEN OUT OF A ROW RAISED OVER HIM: he stands on a row's spine or with his centre on its edge, at its
 * middle and at its end by the rim, as it is raised; from the raise he is ridden each of eight ways, then back.
 */
function riddenOut(g: Ground): Scene[] {
  const scenes: Scene[] = [];
  g.rows.forEach((row, k) => {
    for (const a of [0, row.half]) {
      for (const v of [0, row.r]) {
        eightWays(row).forEach((way, w) => {
          scenes.push({
            name: `row ${k}, under it ${a} along and ${v} across, ridden way ${w}`,
            at: legal(g, place(row, a, v)), putAt: 'tell', before: null,
            legs: [{ ticks: legsOf(g), dir: way }, { ticks: g.stand, dir: neg(way) }],
          });
        });
      }
    }
  });
  return scenes;
}

/** The corner between a row's side and the ring's wall: the place his circle touches both. */
function corner(g: Ground, row: Row, side: number): Vec {
  const v = side * (row.r + body);
  const most = g.ring.r - body;
  // Along the row's own line from the ring's middle (its spine runs through it): where the two meet.
  const rel = { x: row.c.x - g.ring.x, y: row.c.y - g.ring.y };
  const v0 = dot(rel, row.n) + v;
  return add(add({ x: g.ring.x, y: g.ring.y }, row.n, v0), row.u, Math.sqrt(most * most - v0 * v0));
}

/**
 * 5. THE CORNER OF A ROW AND THE RING'S WALL: he is ridden into it along the row, along the wall and from the
 * open floor, held in it, and then ridden straight at the middle of that half of the ring.
 */
function wedge(g: Ground): Scene[] {
  const scenes: Scene[] = [];
  g.rows.forEach((row, k) => {
    for (const side of SIDES) {
      const at = corner(g, row, side);
      const away = add({ x: g.ring.x, y: g.ring.y }, row.n, (side * g.ring.r) / 2);
      const back = add(at, row.u, 0 - RUN_UP * g.stride);
      const starts: [string, Vec][] = [
        ['along the row', add(back, row.n, side * HAIR)],
        ['along the wall', legal(g, add(at, row.n, side * RUN_UP * g.stride))],
        ['from the open floor', add(back, row.n, side * RUN_UP * g.stride)],
      ];
      for (const [how, start] of starts) {
        scenes.push({
          name: `row ${k}, side ${side}, into the corner ${how}`,
          at: start, putAt: 'tell', before: null,
          legs: [{ ticks: legsOf(g), dir: { x: at.x - start.x, y: at.y - start.y } }, { ticks: g.stand, dir: null, to: away }],
        });
      }
    }
  });
  return scenes;
}

/** 6. THE CLEAN MIDDLE: he is ridden through the gap from the back's half and from the gate's, on its middle line and a hair off each row's end. */
function middle(g: Ground): Scene[] {
  const scenes: Scene[] = [];
  const row = g.rows[0]!;
  const reach = (g.stand * g.stride) / 2;
  for (const side of SIDES) {
    for (const off of [0, gap! / 2 - body - HAIR, 0 - (gap! / 2 - body - HAIR)]) {
      const from = add(add({ x: g.ring.x, y: g.ring.y }, row.n, side * reach), row.u, off);
      scenes.push({ name: `through the gap from side ${side}, ${off} off its middle`, at: from, putAt: 'tell', before: null, legs: [{ ticks: g.stand, dir: { x: row.n.x * (0 - side), y: row.n.y * (0 - side) } }] });
    }
  }
  return scenes;
}

const GROUPS: [string, (g: Ground) => Scene[]][] = [
  ['from rest', fromRest], ['across the lock', acrossLock], ['standing', standing], ['ridden out', riddenOut], ['the corner', wedge], ['the middle', middle],
];
const groupOf = (name: string): Trace[] => group(name, GROUPS.find(([n]) => n === name)![1]);
const all = (): Trace[] => GROUPS.flatMap(([name]) => groupOf(name));

describe('the knight\'s own ground step against a standing pike row, on the real loop (the lead\'s row of Dec 5, 2026, 8:26 PM MT)', () => {
  it('0. the scene is the card\'s: two rows of the plan\'s width, stood for a time, the clean middle between them', () => {
    const g = ground();
    expect(g.rows).toHaveLength(2);
    for (const row of g.rows) {
      expect(row.r + row.r).toBe(wide);
      // Its spine runs through the ring's middle, and its inner end lies half the gap from it.
      const rel = { x: row.c.x - g.ring.x, y: row.c.y - g.ring.y };
      expect(Math.abs(dot(rel, row.n))).toBeLessThan(EDGE);
      expect(dot(rel, row.u) - row.half - row.r).toBeCloseTo(gap! / 2, 9);
      expect(dot(rel, row.u) + row.half + row.r).toBeCloseTo(g.ring.r, 9);
    }
    expect(g.stand).toBeGreaterThan(g.accel);
    expect(g.stride).toBeGreaterThan(0);
    expect(g.stride).toBeLessThan(wide!);
  });

  it('1. he cannot pass through a row: one he does not pass he is never under, his step never crosses its spine, and ridden square at it he stands against it', () => {
    const g = ground();
    const rides = [...groupOf('from rest'), ...groupOf('across the lock')];
    expect(rides.flatMap((t) => faults(g, t))).toEqual([]);
    let stopped = 0;
    let glided = 0;
    let least = Infinity;
    for (const t of groupOf('from rest')) {
      // He stood clear of both rows at the raise: both are solid to him from it.
      expect(t.passedAtRaise, t.scene.name).toEqual([false, false]);
      for (const x of t.ticks) for (const gapTo of x.gap) least = Math.min(least, gapTo);
      const k = g.rows.findIndex((_, i) => t.scene.name.startsWith(`row ${i}`));
      const row = g.rows[k]!;
      const along = (p: Vec): number => dot({ x: p.x - row.c.x, y: p.y - row.c.y }, row.u);
      const across = (p: Vec): number => dot({ x: p.x - row.c.x, y: p.y - row.c.y }, row.n);
      const flat = (p: Vec): boolean => Math.abs(along(p)) < row.half - g.stride;
      const last = t.ticks[t.ticks.length - 1]!;
      if (t.scene.name.includes('slant 0') && t.scene.name.includes('station') && flat(t.atRaise)) {
        // Square at a row's flat side: he ends against it, on the side he came from, where he met it.
        expect(Math.abs(last.gap[k]!), t.scene.name).toBeLessThan(EDGE);
        expect(across(last.to) * across(t.atRaise), t.scene.name).toBeGreaterThan(0);
        expect(Math.abs(along(last.to) - along(t.atRaise)), t.scene.name).toBeLessThan(EDGE);
        stopped += 1;
      }
      // "the mount glides past without snagging" (BALANCE-feel.md l.330): against a row's flat side his step
      // along it is the whole part of his stride that lies along it.
      for (const x of t.ticks) {
        if (x.dir === null || x.steered < g.accel || !flat(x.from) || !flat(x.to)) continue;
        if (Math.abs(solidGap(row.shape, x.from.x, x.from.y, body)) > EDGE || Math.abs(x.gap[k]!) > EDGE) continue;
        expect(Math.abs(along(x.to) - along(x.from) - g.stride * dot(x.dir, row.u)), `${t.scene.name}: the glide`).toBeLessThan(EDGE);
        glided += 1;
      }
    }
    expect(stopped).toBeGreaterThan(0);
    expect(glided).toBeGreaterThan(0);
    // Across the lock: a row that locked a hair before him holds him out; one that locked over him he rides through.
    const held = groupOf('across the lock').filter((t) => !t.passedAtRaise.some(Boolean));
    const through = groupOf('across the lock').filter((t) => t.passedAtRaise.some(Boolean));
    expect(held.length).toBeGreaterThan(0);
    expect(through.length).toBeGreaterThan(0);
    for (const t of held) {
      const k = g.rows.findIndex((_, i) => t.scene.name.startsWith(`row ${i}`));
      const row = g.rows[k]!;
      const across = (p: Vec): number => dot({ x: p.x - row.c.x, y: p.y - row.c.y }, row.n);
      for (const x of t.ticks) expect(across(x.to) * across(t.atRaise), t.scene.name).toBeGreaterThan(0);
    }
    console.log(`PIKES GROUND STEP 1: ${rides.length} rides, ${rides.length * g.stand} ticks of the rows; from rest ${groupOf('from rest').length} (stood against a flat side ${stopped}, glide ticks ${glided}, least gap to a row ${least}); across the lock ${held.length} held out, ${through.length} locked over him`);
  });

  it('2. he is not held in a row raised over him: he rides out of it at his whole stride, and once clear of it it is solid to him', () => {
    const g = ground();
    const rides = [...groupOf('ridden out'), ...groupOf('across the lock').filter((t) => t.passedAtRaise.some(Boolean))];
    expect(rides.flatMap((t) => faults(g, t))).toEqual([]);
    let whole = 0;
    let cleared = 0;
    let heldOut = 0;
    for (const t of rides) {
      expect(t.passedAtRaise.filter(Boolean), t.scene.name).toHaveLength(1);
      const k = t.passedAtRaise.indexOf(true);
      let clearAt = -1;
      t.ticks.forEach((x, i) => {
        // Under the row he passes, his step is his stride: the row slows and turns nothing.
        if (x.passedFrom[k] && free(g, x)) {
          expect(Math.abs(stepOf(x) - g.stride), `${t.scene.name}, tick ${i}`).toBeLessThan(EDGE);
          whole += 1;
        }
        if (clearAt < 0 && x.passedFrom[k] && !x.passed[k] && x.standing) clearAt = i;
        // Once clear, ridden back at it: he is against it and no farther.
        if (clearAt >= 0 && i > clearAt && Math.abs(x.gap[k]!) < EDGE) heldOut += 1;
      });
      if (clearAt >= 0) cleared += 1;
    }
    expect(whole).toBeGreaterThan(0);
    expect(cleared).toBeGreaterThan(0);
    expect(heldOut).toBeGreaterThan(0);
    console.log(`PIKES GROUND STEP 2: ${rides.length} rides under a row at its raise; ${whole} ticks of a whole stride under it; ${cleared} rides came clear of it, ${heldOut} ticks then held against it`);
  });

  it('3. he is not pushed through the ring\'s wall, and the corner of a row and the wall does not pin him', () => {
    const g = ground();
    const rides = all();
    expect(rides.flatMap((t) => faults(g, t))).toEqual([]);
    let atWall = 0;
    let least = Infinity;
    let longest = 0;
    for (const t of rides) for (const x of t.ticks) {
      least = Math.min(least, inWall(g, x.to));
      longest = Math.max(longest, stepOf(x));
      if (Math.abs(inWall(g, x.to)) < EDGE) atWall += 1;
    }
    expect(atWall).toBeGreaterThan(0);
    let inCorner = 0;
    let rodeOut = 0;
    for (const t of groupOf('the corner')) {
      const k = g.rows.findIndex((_, i) => t.scene.name.startsWith(`row ${i}`));
      const lastIn = [...t.ticks].reverse().find((x) => x.leg === 0)!;
      // Held in the corner: against the row and against the wall, both to a stride.
      expect(Math.abs(lastIn.gap[k]!), t.scene.name).toBeLessThan(g.stride);
      expect(Math.abs(inWall(g, lastIn.to)), t.scene.name).toBeLessThan(g.stride);
      inCorner += 1;
      // Ridden away: from his first step away his stride is whole.
      const out = t.ticks.filter((x) => x.leg === 1);
      expect(out.length, t.scene.name).toBeGreaterThan(g.accel);
      for (const x of out) {
        expect(Math.abs(stepOf(x) - g.stride), `${t.scene.name}: a step away`).toBeLessThan(EDGE);
        rodeOut += 1;
      }
    }
    console.log(`PIKES GROUND STEP 3: ${rides.length} rides, ${rides.length * g.stand} ticks of the rows; ${atWall} ticks against the ring's wall, the farthest out ${0 - least} past it; ${inCorner} rides held in a corner, ${rodeOut} whole strides away; the longest step of all ${longest} for a stride of ${g.stride}`);
  });

  it('4. he stands as a row is raised over him and is neither moved nor pinned: his place to the bit, the row his to pass, the other solid', () => {
    const g = ground();
    const rides = groupOf('standing');
    expect(rides.flatMap((t) => faults(g, t))).toEqual([]);
    let under = 0;
    let clear = 0;
    for (const t of rides) {
      expect(t.atRaise, t.scene.name).toEqual(t.scene.at);
      for (const x of t.ticks) expect(x.to, t.scene.name).toEqual(t.scene.at);
      const inside = t.gapAtRaise.map((gapTo) => gapTo < 0);
      expect(t.passedAtRaise, t.scene.name).toEqual(inside);
      expect(inside.filter(Boolean).length, t.scene.name).toBeLessThanOrEqual(1);
      // The row over him is his to pass on every tick it stands; a row he is clear of never is.
      for (const x of t.ticks) if (x.standing) expect(x.passed, t.scene.name).toEqual(inside);
      // "Heavy once" (l.88): the tips land on him no more than once.
      expect(t.hits, t.scene.name).toBeLessThanOrEqual(1);
      if (inside.some(Boolean)) under += 1;
      else clear += 1;
    }
    expect(under).toBeGreaterThan(0);
    expect(clear).toBeGreaterThan(0);
    console.log(`PIKES GROUND STEP 4: ${rides.length} rides of a knight who stands: ${under} under a row at its raise, ${clear} a hair clear of it; none moved`);
  });

  it('5. the clean middle is free: through the gap his stride is whole on every tick', () => {
    const g = ground();
    const rides = groupOf('the middle');
    expect(rides.flatMap((t) => faults(g, t))).toEqual([]);
    let whole = 0;
    for (const t of rides) {
      expect(t.passedAtRaise, t.scene.name).toEqual([false, false]);
      const row = g.rows[0]!;
      const across = (p: Vec): number => dot({ x: p.x - row.c.x, y: p.y - row.c.y }, row.n);
      // He crosses the rows' line while they stand.
      expect(across(t.atRaise) * across(t.ticks[t.ticks.length - 1]!.to), t.scene.name).toBeLessThan(0);
      for (const x of t.ticks) {
        if (x.steered < g.accel) continue;
        expect(Math.abs(stepOf(x) - g.stride), t.scene.name).toBeLessThan(EDGE);
        whole += 1;
      }
    }
    console.log(`PIKES GROUND STEP 5: ${rides.length} rides through the gap, ${whole} whole strides`);
  });

  it('6. the view does not touch it: at every start value of the field\'s zoom the same rows and the same places, to the bit', () => {
    const g = ground();
    const others = fieldZoomChoices(data).filter((row) => row !== today);
    expect(others.length).toBeGreaterThan(0);
    // One ride in so many of every group, the first of each among them. A test's own count.
    const EVERY = 9;
    const picked = GROUPS.flatMap(([name]) => groupOf(name).filter((_, i) => i % EVERY === 0));
    // What the view was (printed, held by nothing here: the camera is the rider's own): on the first tick the
    // lord's body is on the field, at his lock and at the raise.
    const entered = (start: number): number => lordRide(VANE_LAND, 1, {}, 'entrance', start === today ? {} : { fieldZoomStart: start }).state.view.zoom;
    const seen = (t: Trace, start: number): string => `zoom ${entered(start)} as the lord enters, ${t.view.atLock} at his lock, ${t.view.zoom} at the raise (${t.view.w} by ${t.view.h})`;
    const views = [`${today}: ${seen(picked[0]!, today)}`];
    let same = 0;
    for (const start of others) {
      const twins = picked.map((t) => ride(g, t.scene, start));
      expect(twins.flatMap((t) => faults(g, t))).toEqual([]);
      twins.forEach((twin, i) => {
        const t = picked[i]!;
        expect(twin.atRaise, t.scene.name).toEqual(t.atRaise);
        expect(twin.passedAtRaise, t.scene.name).toEqual(t.passedAtRaise);
        expect(twin.ticks.map((x) => [x.to, x.passed]), `${t.scene.name} at ${start}`).toEqual(t.ticks.map((x) => [x.to, x.passed]));
        expect(twin.hits, t.scene.name).toBe(t.hits);
        same += 1;
      });
      views.push(`${start}: ${seen(twins[0]!, start)}`);
    }
    console.log(`PIKES GROUND STEP 6: ${picked.length} scenes at each of ${others.length} other start values (${others.join(', ')}), ${same} rides equal to today's (${today}) to the bit; the view: ${views.join('; ')}`);
  });
});
