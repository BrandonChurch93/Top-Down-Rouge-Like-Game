// THE EDGE OF EVERY `strikeProps` CALL THAT NO *_clauses FILE HOLDS: A PROP A HAIR INSIDE THE SHAPE A WEAPON
// STRIKES WITH IS GIVEN TO THE FIELD, A PROP A HAIR OUTSIDE IT IS NOT (the keeper's row O2809).
//
// WHY THIS FILE: the 22 weapons' files of src/sim/weapons/ call `strikeProps(f, ...)` (frame.ts) 26 times;
// greatsword.ts l.107 is one. Of the other 25 a *_clauses file of this folder lays a prop a hair past the
// edge of 8 (cinder_hatchets.ts l.80 and l.131, fireball.ts l.75, frost_horn.ts l.44, longbow.ts l.103,
// pyre_nova.ts l.67, rime_glaive.ts l.145, spiked_flail.ts l.47). The 17 calls of 14 files held here are the rest,
// each named in CALLS below with the line it stands on in main 57b00891 (a name, not a claim: the first test
// holds the COUNT of calls in each file, so a call that comes new to one of these files is red here until it
// is named). tests/sim/weapons/revision.test.ts lays its props at the places of the foes hit and
// tests/sim/weapons/sunderlance_burst.test.ts one prop inside the Sunderlance's burst: neither lays a prop a
// hair past an edge.
//
// THE CLAUSE: src/sim/contract/modules.ts l.433 to l.436 (`hitProp`): "a weapon's hit reached a breakable prop
// (by its id in state.field.props; the weapon tests its own shape against the prop's pos and radius) ... `by`
// is the weapon's data id." Its own shape is read here as the shape the weapon lists on the tick
// (state.shapes; src/sim/contract/types.ts, WeaponShape: "the wave's front as it stands on this tick" and the
// like in each weapon's file). WHAT THIS FILE DOES NOT HOLD: that the shape listed has the plan's size. A
// change that moves the shape listed and the reach together is not red here.
//
// HOW AN EDGE IS HELD, with no length typed. A weapon in a form is carried alone at the rank cap on a bed of
// still bodies about the knight and ridden twice, the same but for the props:
//  - the first ride lays no prop and keeps, for every tick, the shapes the weapon lists;
//  - for every tick and every shape of the call listed on it, PAIRS of props are worked out at the shape's
//    edges of that tick: one a hair inside the edge, one a hair outside it, each a point. A pair is kept only
//    where BOTH its props lie outside every other shape the weapon lists on that tick (so that the edge of
//    the call's own shape alone lies between them; a shape of the call that is the very same shape on that
//    tick is no other);
//  - the second ride lays every pair kept and notes each prop given to the field with its tick.
// Three clauses a call and a form:
//  1. no prop a hair OUTSIDE an edge of a tick is given on that tick;
//  2. every shape of the call that has pairs has a tick on which the prop a hair INSIDE its edge of that tick
//     is given on that tick (a shape need not strike on every tick it is listed: a pool ticks, a smoke burns
//     on its own beat);
//  3. on a tick where one inside prop of a shape is given, every inside prop of that shape and tick is: the
//     strike reaches the whole edge, on every side a pair stands on.
// A HAIR is a share of the shape's own smallest size (a circle's or a capsule's radius, a ring's band, a box's
// half width).
//
// WHERE A WEAPON REACHES FURTHER THAN THE SHAPE IT LISTS (as built, READ in each file), pairs are laid only
// where the listed shape's edge is the reach's edge:
//  - a shot listed as a circle where it is now (rune_stones.ts l.376) strikes along its step, from where it
//    was to where it is (l.213): its pairs stand ahead of it and to its two sides, never behind, on ticks
//    where it was listed the tick before, and only on ticks where no shot of that kind began or ended (one
//    that ends strikes on that tick and is not listed on it);
//  - a beam that turns (saints_ray.ts l.92 to l.94) strikes all it turned over in the tick: its pairs stand
//    at its two ends and on the side it turns TO, never on the side it leaves, on ticks where it was listed
//    the tick before, and the prop outside lies outside the beam of the tick before too.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count. No number of the game is typed: the rank is the data's cap, the lattice's step
// is the rider's own body radius; the bed's own sizes and the hair are named below.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { AnyShape, FieldModule, Fixture, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { ROOT, forward, rideStraight, run, still, weaponFixture } from './helper';
import type { Form } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads a file). The tests run the weapons' own step on a bed, not the real
// loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The bed: bodies stand on a square lattice of this many cells to each side of the knight. The test's own count. */
const CELLS_ASIDE = 6;
/** The bed runs this many seconds of step 7 (a bed's length, no number of the game). */
const SPAN_S = 10;
/** The test's own nudge of a prop either side of an edge: a share of the shape's smallest size. No number of the game. */
const HAIR = 1 / 16;
/** The sides of a round shape a pair stands on: this many, a whole turn shared evenly. The test's own count. */
const SIDES = 4;
/** A prop of a pair is a point: its own size reaches over no edge (frame.ts, inCircle and the like add a prop's radius to the reach). */
const POINT = 0;

/** One `strikeProps` call: its file, the line it stands on in main 57b00891, and the shape of the weapon's list it strikes with. */
interface Call {
  file: string;
  line: number;
  /** The call's shape, in words, for the test's name. */
  what: string;
  /** Whether a shape of the weapon's list is the call's (as built, READ beside the call). */
  is: (s: WeaponShape) => boolean;
  /** The forms it is held on, where not every form of the weapon reaches it. */
  forms?: Form[];
  /** True where the call is reached only by a knight who rides (knight_lance.ts l.110, `couched`). */
  rides?: true;
  /** The bed's bodies, where the lattice about the knight leaves the call's shape no edge of its own. */
  bed?: (fx: Fixture) => void;
}

const live = (s: WeaponShape, kind: AnyShape['kind']): boolean => s.phase === 'live' && s.shape.kind === kind;
/** A shape that stands (no shot in flight, no show of one step). */
const stands = (s: WeaponShape): boolean => s.flight !== true && s.show !== true;

/** The lattice: still bodies on a square lattice about the knight, a rider's body radius apart. */
function lattice(fx: Fixture): void {
  const step = settingNumber('rider_body_radius_L');
  for (let a = -CELLS_ASIDE; a <= CELLS_ASIDE; a++) for (let b = -CELLS_ASIDE; b <= CELLS_ASIDE; b++) still(fx, a * step, b * step);
}

/**
 * THE BED OF THE STORMWARD BOLT. A bolt lands on the body that sprang its snare (stormward_snares.ts, `call`),
 * on the ticks the snare's own snap circle is live, and a body of no size that touches a snare's trigger
 * circle stands inside its snap circle: on the lattice the bolt's whole circle lies inside the snap's, and no
 * edge of the bolt is an edge of the reach. So one still body alone stands straight behind the knight, a
 * quarter of the view's short side off, with a hurt circle LAID BY HAND as wide as that way: it touches every
 * snare of the line behind him, and the bolts it draws land at its middle, clear of the snaps (one bolt a
 * snare, all on the one spot: the same circle). The view's size is the bed's; no number of the game.
 */
function oneWideBodyBehind(fx: Fixture): void {
  const off = Math.min(fx.state.view.w, fx.state.view.h) / 4;
  const way = forward(fx);
  still(fx, -way.x * off, -way.y * off).hurtRadius = off;
}

const CALLS: Call[] = [
  { file: 'iron_bulwark', line: 78, what: 'the wave\'s front, a circle that grows', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'the_wild_hunt', line: 131, what: 'an arrow\'s step, a capsule', is: (s) => live(s, 'capsule') && s.flight === true },
  { file: 'storm_falcons', line: 140, what: 'a dive\'s strike circle', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'thunder_bell', line: 106, what: 'a bolt\'s strike circle', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'saints_ray', line: 94, what: 'a beam that turns, a box', is: (s) => live(s, 'box') && stands(s) },
  { file: 'iron_snares', line: 128, what: 'a sprung snare\'s snap circle', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'plague_mire', line: 81, what: 'a pool, a circle that grows', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'censer', line: 50, what: 'the smoke\'s circle', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'stormward_snares', line: 65, what: 'a bolt\'s strike circle', is: (s) => live(s, 'circle') && stands(s) && s.what === 'bolt', bed: oneWideBodyBehind },
  { file: 'rune_stones', line: 215, what: 'a stone\'s step, listed as a circle where it is', is: (s) => live(s, 'circle') && s.flight === true },
  { file: 'unbroken_charge', line: 100, what: 'the thrust\'s lane, a capsule', is: (s) => live(s, 'capsule') && stands(s) },
  { file: 'unbroken_charge', line: 136, what: 'the wave\'s circle', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'cathedral_of_dawn', line: 29, what: 'the smoke\'s circle', is: (s) => live(s, 'circle') && stands(s) },
  { file: 'cathedral_of_dawn', line: 78, what: 'a beam of the flash, a box of one step', is: (s) => live(s, 'box') && s.show === true },
  { file: 'frostfire_maelstrom', line: 62, what: 'a ring\'s band', is: (s) => live(s, 'ring') && stands(s) },
  { file: 'knight_lance', line: 109, what: 'the thrust\'s lane, a capsule', is: (s) => live(s, 'capsule') && stands(s) },
  { file: 'knight_lance', line: 127, what: 'the Sunderlance\'s burst, a circle of one step', is: (s) => live(s, 'circle') && s.show === true, forms: ['evolved'], rides: true },
];

const formsOf = (c: Call): Form[] => c.forms ?? (WEAPONS[c.file]!.prefix === 'f' ? ['fusion'] : ['base', 'evolved']);

/** How many times a weapon's own file calls `strikeProps`: its text, comments taken out. */
function callsIn(file: string): number {
  const text = readFileSync(join(ROOT, 'src/sim/weapons', `${file}.ts`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
  return (text.match(/\bstrikeProps\(/g) ?? []).length;
}

// ---------------------------------------------------------------------------------------------------
// The test's own geometry: whether a point lies in a shape, and the pairs at a shape's edges.

const add = (a: Vec, u: Vec, by: number): Vec => ({ x: a.x + u.x * by, y: a.y + u.y * by });
const left = (u: Vec): Vec => ({ x: -u.y, y: u.x });
const back = (u: Vec): Vec => ({ x: -u.x, y: -u.y });
/** The direction from a to b, of length 1; null where they are one place. */
function toward(a: Vec, b: Vec): Vec | null {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return d > 0 ? { x: (b.x - a.x) / d, y: (b.y - a.y) / d } : null;
}
/** How far a point lies from the stretch between two places. */
function fromStretch(p: Vec, a: Vec, b: Vec): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** Whether a point lies in a shape, its edge counted in (src/sim/contract/types.ts, Shape and BoxShape). */
function within(shape: AnyShape, p: Vec): boolean {
  switch (shape.kind) {
    case 'circle': return Math.hypot(p.x - shape.x, p.y - shape.y) <= shape.r;
    case 'ring': {
      const d = Math.hypot(p.x - shape.x, p.y - shape.y);
      return d >= shape.rInner && d <= shape.rOuter;
    }
    case 'sector': {
      const d = Math.hypot(p.x - shape.x, p.y - shape.y);
      if (d < shape.rInner || d > shape.rOuter) return false;
      const off = Math.atan2(p.y - shape.y, p.x - shape.x) - shape.dir;
      return Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) <= shape.halfAngle;
    }
    case 'capsule': return fromStretch(p, { x: shape.x0, y: shape.y0 }, { x: shape.x1, y: shape.y1 }) <= shape.r;
    case 'box': {
      const half = Math.hypot(shape.hx, shape.hy);
      const u = half > 0 ? { x: shape.hx / half, y: shape.hy / half } : { x: 1, y: 0 };
      const along = (p.x - shape.x) * u.x + (p.y - shape.y) * u.y;
      const across = (p.y - shape.y) * u.x - (p.x - shape.x) * u.y;
      return Math.abs(along) <= half && Math.abs(across) <= shape.w;
    }
  }
}

/** One edge of a shape on a tick: a place a hair inside it and a place a hair outside it. */
interface Edge { name: string; inside: Vec; outside: Vec }

/** `at` moved along `u` to a hair short of `far` and a hair past it. */
const astride = (name: string, at: Vec, u: Vec, far: number, hair: number): Edge => ({ name, inside: add(at, u, far - hair), outside: add(at, u, far + hair) });

/**
 * The edges of a shape of a call on a tick. `before` is the same shape as it was listed the tick before
 * (the frame keeps a shape's id for its life), where it was.
 */
function edgesOf(s: WeaponShape, before: WeaponShape | undefined): Edge[] {
  const shape = s.shape;
  const out: Edge[] = [];
  switch (shape.kind) {
    case 'circle': {
      const at = { x: shape.x, y: shape.y };
      const hair = shape.r * HAIR;
      if (s.flight === true) {
        // A shot listed where it is: it strikes along its step. Ahead of it and to its two sides the
        // circle's edge is the step's edge; behind it the step reaches on.
        if (before === undefined || before.shape.kind !== 'circle') return [];
        const ahead = toward({ x: before.shape.x, y: before.shape.y }, at);
        if (ahead === null) return [];
        out.push(astride('ahead', at, ahead, shape.r, hair), astride('to its left', at, left(ahead), shape.r, hair), astride('to its right', at, back(left(ahead)), shape.r, hair));
        return out;
      }
      for (let k = 0; k < SIDES; k++) {
        const a = (k * TURN) / SIDES;
        out.push(astride(`side ${k} of ${SIDES}`, at, { x: Math.cos(a), y: Math.sin(a) }, shape.r, hair));
      }
      return out;
    }
    case 'ring': {
      const at = { x: shape.x, y: shape.y };
      const hair = (shape.rOuter - shape.rInner) * HAIR;
      for (let k = 0; k < SIDES; k++) {
        const a = (k * TURN) / SIDES;
        const u = { x: Math.cos(a), y: Math.sin(a) };
        out.push(astride(`outer edge, side ${k} of ${SIDES}`, at, u, shape.rOuter, hair));
        // The inner edge: inside the band is further out.
        if (shape.rInner - hair > 0) out.push({ name: `inner edge, side ${k} of ${SIDES}`, inside: add(at, u, shape.rInner + hair), outside: add(at, u, shape.rInner - hair) });
      }
      return out;
    }
    case 'capsule': {
      const from = { x: shape.x0, y: shape.y0 };
      const to = { x: shape.x1, y: shape.y1 };
      const u = toward(from, to);
      if (u === null) return [];
      const hair = shape.r * HAIR;
      const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      out.push(astride('far end', to, u, shape.r, hair), astride('near end', from, back(u), shape.r, hair));
      out.push(astride('left side', mid, left(u), shape.r, hair), astride('right side', mid, back(left(u)), shape.r, hair));
      return out;
    }
    case 'box': {
      const half = Math.hypot(shape.hx, shape.hy);
      if (half === 0) return [];
      const mid = { x: shape.x, y: shape.y };
      const u = { x: shape.hx / half, y: shape.hy / half };
      const hair = shape.w * HAIR;
      out.push(astride('far end', mid, u, half, hair), astride('near end', mid, back(u), half, hair));
      if (s.show === true) {
        // A beam of one step does not turn: both its sides are edges.
        out.push(astride('left side', mid, left(u), shape.w, hair), astride('right side', mid, back(left(u)), shape.w, hair));
        return out;
      }
      // A beam that stands may turn: it strikes all it turned over, so the side it leaves is no edge.
      if (before === undefined || before.shape.kind !== 'box') return [];
      const was = Math.hypot(before.shape.hx, before.shape.hy);
      const turned = was > 0 ? (before.shape.hx * shape.hy - before.shape.hy * shape.hx) / (was * half) : 0;
      if (turned >= 0) out.push(astride('left side', mid, left(u), shape.w, hair));
      if (turned <= 0) out.push(astride('right side', mid, back(left(u)), shape.w, hair));
      // The prop outside lies outside the beam of the tick before too.
      return out.filter((e) => !within(before.shape, e.outside));
    }
    case 'sector': return [];
  }
}

// ---------------------------------------------------------------------------------------------------
// The two rides.

/** A pair of props at an edge of a shape on a tick. */
interface Pair { tick: number; shape: number; edge: string; inside: Vec; outside: Vec }
/** A pair as laid in the second ride: the ids of its two props. */
interface Laid extends Pair { in: number; out: number }
/** One tick of a ride: the shapes the weapon lists after it, and how far the knight has ridden from his start. */
interface Tick { shapes: WeaponShape[]; ridden: Vec }
/** A prop given to the field, with the tick. */
interface Given { id: number; by: string; tick: number }

/** He rides straight on his way, and every body and every prop of the bed rides with him (as tests/sim/weapons/sunderlance_burst.test.ts). */
function rideOn(fx: Fixture): void {
  const before = { ...fx.state.rider.pos };
  rideStraight(fx);
  const dx = fx.state.rider.pos.x - before.x;
  const dy = fx.state.rider.pos.y - before.y;
  for (const p of fx.state.field.props) {
    p.pos.x += dx;
    p.pos.y += dy;
  }
}

/**
 * One ride of the bed of a call's weapon in a form: the weapon alone at the rank cap, the bed's still bodies
 * (the lattice about the knight, or the call's own bed) and the pairs given, each prop a point. A pair's places are of its own tick: on a
 * bed that rides they are laid as far back as the knight will have ridden by then (`first`, the ride before).
 */
function ride(c: Call, form: Form, pairs: Pair[], first?: Tick[]): { ticks: Tick[]; given: Given[]; laid: Laid[] } {
  const given: Given[] = [];
  const field: FieldModule = {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      given.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
  const fx = weaponFixture(c.file, settingNumber('rank_cap'), form, { modules: { field } });
  const start = { ...fx.state.rider.pos };
  (c.bed ?? lattice)(fx);
  const point = (at: Vec, tick: number): number => {
    const id = fx.state.nextId.prop++;
    const by = first?.[tick]?.ridden ?? { x: 0, y: 0 };
    fx.state.field.props.push({ id, pos: { x: at.x - by.x, y: at.y - by.y }, kind: 'standard', hp: 1, radius: POINT });
    return id;
  };
  const laid = pairs.map((p) => ({ ...p, in: point(p.inside, p.tick), out: point(p.outside, p.tick) }));
  const ticks: Tick[] = [];
  const most = fx.ctx.ticks(SPAN_S);
  for (let t = 0; t < most; t++) {
    const now = fx.state.clock.tick;
    run(fx, 1, c.rides ? rideOn : undefined);
    // A tick's shapes are kept under the tick the step ran on, the tick a prop given in it is noted under.
    ticks[now] = {
      shapes: fx.state.shapes.filter((s) => s.phase !== 'tell').map((s) => ({ ...s, shape: { ...s.shape } })),
      ridden: { x: fx.state.rider.pos.x - start.x, y: fx.state.rider.pos.y - start.y },
    };
  }
  return { ticks, given, laid };
}

/** The ids of the shots listed as circles on a tick: the shots that strike along a step no shape lists. */
const shots = (t: Tick | undefined): string => (t?.shapes ?? []).filter((s) => s.flight === true && s.shape.kind === 'circle').map((s) => s.id).sort((a, b) => a - b).join(' ');

/** Whether a place lies in what another shape of a tick may reach: the shape, and for a shot listed as a circle its step from where it was. */
function reachedBy(o: WeaponShape, was: WeaponShape | undefined, p: Vec): boolean {
  if (within(o.shape, p)) return true;
  if (o.flight === true && o.shape.kind === 'circle' && was !== undefined && was.shape.kind === 'circle') {
    return fromStretch(p, { x: was.shape.x, y: was.shape.y }, { x: o.shape.x, y: o.shape.y }) <= o.shape.r;
  }
  return false;
}

/** The pairs of a call on a ride's ticks: at every edge of every shape of the call, where both props lie outside every other shape of the tick. */
function pairsOf(c: Call, ticks: Tick[]): Pair[] {
  const out: Pair[] = [];
  for (let t = 0; t < ticks.length; t++) {
    const now = ticks[t];
    if (now === undefined) continue;
    const then = t > 0 ? ticks[t - 1] : undefined;
    // A shot that began or ended on this tick struck along a step that no shape of the tick lists.
    if (shots(now) !== shots(then)) continue;
    const was = (id: number) => then?.shapes.find((s) => s.id === id);
    for (const s of now.shapes) {
      if (s.weapon !== c.file || !c.is(s)) continue;
      // A shape of the call that is the very same shape on this tick is no other: bolts on one spot have one edge.
      const others = now.shapes.filter((o) => o.id !== s.id && !(c.is(o) && JSON.stringify(o.shape) === JSON.stringify(s.shape)));
      for (const e of edgesOf(s, was(s.id))) {
        if (others.some((o) => reachedBy(o, was(o.id), e.inside) || reachedBy(o, was(o.id), e.outside))) continue;
        out.push({ tick: t, shape: s.id, edge: e.name, inside: e.inside, outside: e.outside });
      }
    }
  }
  return out;
}

/** The two rides of a call in a form: with no prop, then with the pairs of the first ride laid. */
interface Told { first: Tick[]; second: Tick[]; laid: Laid[]; given: Given[] }
const told = new Map<string, Told>();
function rides(c: Call, form: Form): Told {
  const name = `${c.file} ${c.line} ${form}`;
  if (!told.has(name)) {
    const first = ride(c, form, []).ticks;
    const second = ride(c, form, pairsOf(c, first), first);
    told.set(name, { first, second: second.ticks, laid: second.laid, given: second.given });
  }
  return told.get(name)!;
}

const givenOn = (r: Told, id: number, tick: number): boolean => r.given.some((g) => g.id === id && g.tick === tick);
const said = (p: Laid): string => `tick ${p.tick}, shape ${p.shape}, ${p.edge}`;

describe('the edges of the strikeProps calls no *_clauses file holds (src/sim/contract/modules.ts l.433 to l.436; frame.ts, strikeProps)', () => {
  it('each of the 14 files calls strikeProps as often as this file names a call of it: no call of them is unheld', () => {
    for (const file of new Set(CALLS.map((c) => c.file))) {
      expect(callsIn(file), `${file}.ts`).toBe(CALLS.filter((c) => c.file === file).length);
    }
  });

  for (const c of CALLS) for (const form of formsOf(c)) {
    describe(`${c.file}.ts l.${c.line}, ${form}: ${c.what}`, () => {
      it('the bed reaches the call: pairs of props stand at its edges, and the props laid move no shape of the ride', () => {
        const r = rides(c, form);
        expect(r.laid.length).toBeGreaterThan(0);
        expect(r.second).toEqual(r.first);
        expect(r.given.every((g) => g.by === c.file)).toBe(true);
      });

      it('1. no prop a hair outside an edge of a tick is given to the field on that tick', () => {
        const r = rides(c, form);
        expect(r.laid.filter((p) => givenOn(r, p.out, p.tick)).map(said)).toEqual([]);
      });

      it('2. every shape of the call with pairs has a tick on which the prop a hair inside its edge is given on that tick', () => {
        const r = rides(c, form);
        const shapes = [...new Set(r.laid.map((p) => p.shape))];
        expect(shapes.length).toBeGreaterThan(0);
        expect(shapes.filter((id) => !r.laid.some((p) => p.shape === id && givenOn(r, p.in, p.tick)))).toEqual([]);
      });

      it('3. on a tick where one inside prop of a shape is given, every inside prop of that shape and tick is given', () => {
        const r = rides(c, form);
        const struck = new Set(r.laid.filter((p) => givenOn(r, p.in, p.tick)).map((p) => `${p.shape}@${p.tick}`));
        expect(struck.size).toBeGreaterThan(0);
        expect(r.laid.filter((p) => struck.has(`${p.shape}@${p.tick}`) && !givenOn(r, p.in, p.tick)).map(said)).toEqual([]);
      });
    });
  }
});
