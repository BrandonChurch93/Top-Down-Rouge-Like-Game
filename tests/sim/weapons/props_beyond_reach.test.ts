// EVERY `strikeProps` CALL OF src/sim/weapons/: A PROP BEYOND THE REACH OF EVERY SHAPE A WEAPON LISTS IS NOT
// GIVEN TO THE FIELD.
//
// WHY THIS FILE: a probe of the 26 `strikeProps(f, ...)` calls of the 22 weapons' files that hold one, each
// call's test cut to `() => true` (every prop on the field given, wherever it lies) and put back
// (work/reports/weapons_builder.md, the section of this file). With the cut laid, 15 of the 26 left every
// test of this folder that was run green: cathedral_of_dawn.ts l.29 and l.78, censer.ts l.50,
// frostfire_maelstrom.ts l.62, iron_bulwark.ts l.78, iron_snares.ts l.128, plague_mire.ts l.81,
// rune_stones.ts l.215, saints_ray.ts l.94, storm_falcons.ts l.140, stormward_snares.ts l.65,
// the_wild_hunt.ts l.131, thunder_bell.ts l.106, unbroken_charge.ts l.100 and l.136.
// tests/sim/weapons/revision.test.ts lays its props at the places of the foes hit, and one prop behind
// frost_horn.ts; tests/sim/weapons/greatsword_props.test.ts holds greatsword.ts l.107.
//
// THE CLAUSE: src/sim/contract/modules.ts l.433 to l.436 (`hitProp`): "a weapon's hit reached a breakable prop
// (by its id in state.field.props; the weapon tests its own shape against the prop's pos and radius) ... `by`
// is the weapon's data id."
//
// WHAT IS HELD, for every weapon of the registry in each of its forms (base and evolved; a fusion's one form),
// carried alone at the rank cap on a bed of still bodies about the knight, one clause a test:
//  1. no prop that lies beyond the farthest reach of every shape the weapon lists in the ride is given to
//     the field;
//  2. a weapon whose own file calls `strikeProps` gives the field a prop that lies at a body's place, under
//     its own id: the bed reaches the call.
//     The weapons are named in a list of this file (STRIKERS), so that a call cut out of a file turns its
//     test red and does not take the test away; a file that calls it and is not named fails a test of its own.
// HOW "BEYOND" IS READ, with no length typed: the bed is ridden once with no prop beyond; the farthest reach
// is the most, over every tick and every shape of state.shapes, of the shape's farthest point from the knight
// (a bound from above: a circle's middle and radius, a ring's or sector's outer radius, a capsule's two ends
// and radius, a box's middle and its half length and half width). The bed is then ridden again, the same but
// for a ring of props, each a point, laid past that reach by the rider's own body radius (the data's). The
// second ride's farthest reach is held equal to the first's: the props beyond moved nothing.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count. No number of the game is typed: the rank is the data's cap, the lattice's step
// and the room past the reach are the rider's own body radius; the bed's own sizes are named below.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { AnyShape, DataId, FieldModule, Vec } from '../../../src/sim/contract/index';
import { TURN } from '../../../src/sim/weapons/frame';
import type { WeaponDef } from '../../../src/sim/weapons/frame';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { ROOT, run, still, weaponFixture } from './helper';
import type { Form } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads a file). The tests run the weapons' own step on a bed, not the real
// loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The bed: bodies stand on a square lattice of this many cells to each side of the knight (as tests/sim/weapons/reads.test.ts). */
const CELLS_ASIDE = 4;
/** The bed runs this many seconds of step 7 (a bed's length, no number of the game). */
const SPAN_S = 10;
/** The props beyond the reach stand in a ring of this many, a whole turn shared evenly. The test's own count. */
const RING = 8;
/** A prop beyond the reach is a point: its own size reaches back over no edge. The test's own. */
const POINT = 0;

const REGISTRY: WeaponDef[] = Object.values(WEAPONS);
const formsOf = (def: WeaponDef): Form[] => (def.prefix === 'f' ? ['fusion'] : ['base', 'evolved']);
/** Whether a weapon's own file calls `strikeProps`: its text, comments taken out. */
function callsStrikeProps(def: WeaponDef): boolean {
  const text = readFileSync(join(ROOT, 'src/sim/weapons', `${def.id}.ts`), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
  return /\bstrikeProps\(/.test(text);
}

/**
 * AS BUILT, BY NAME: the weapons whose own file calls `strikeProps`. A reading of a file's text alone holds no
 * call against being cut out (with the call of plague_mire.ts cut out, clause 2 was not laid for it and the
 * file stayed green): so clause 2 is laid for every name of this list, whatever its file's text says, and a
 * file that calls `strikeProps` and is not named here fails the first test below. A new caller is added here.
 */
const STRIKERS: readonly string[] = [
  'cathedral_of_dawn',
  'censer',
  'cinder_hatchets',
  'fireball',
  'frost_horn',
  'frostfire_maelstrom',
  'greatsword',
  'iron_bulwark',
  'iron_snares',
  'knight_lance',
  'longbow',
  'plague_mire',
  'pyre_nova',
  'rime_glaive',
  'rune_stones',
  'saints_ray',
  'spiked_flail',
  'storm_falcons',
  'stormward_snares',
  'the_wild_hunt',
  'thunder_bell',
  'unbroken_charge',
];

/** A prop given to the field: its id, the weapon it is given under, the tick. */
interface Given { id: number; by: DataId; tick: number }
/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(given: Given[]): FieldModule {
  return {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      given.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
}

const far = (a: Vec, x: number, y: number): number => Math.hypot(x - a.x, y - a.y);
/** No nearer than a shape's farthest point from `at`: a bound from above. */
function reachOf(shape: AnyShape, at: Vec): number {
  switch (shape.kind) {
    case 'circle': return far(at, shape.x, shape.y) + shape.r;
    case 'ring': return far(at, shape.x, shape.y) + shape.rOuter;
    case 'sector': return far(at, shape.x, shape.y) + shape.rOuter;
    case 'capsule': return Math.max(far(at, shape.x0, shape.y0), far(at, shape.x1, shape.y1)) + shape.r;
    case 'box': return far(at, shape.x, shape.y) + Math.hypot(shape.hx, shape.hy) + shape.w;
  }
}

/** What a ride of the bed told: the farthest reach of the shapes listed, the props given at a body's place, the props given beyond. */
interface Told { reach: number; shapes: number; near: Given[]; beyond: Given[]; hits: number }
/**
 * One ride of the bed of a weapon in a form: the weapon alone at the rank cap, still bodies on the lattice,
 * a prop of each body's size at each body's place, and, where `past` is given, the ring of points that far
 * from the knight.
 */
function ride(def: WeaponDef, form: Form, past?: number): Told {
  const given: Given[] = [];
  const fx = weaponFixture(def.id, settingNumber('rank_cap'), form, { modules: { field: fieldOf(given) } });
  const at = { ...fx.state.rider.pos };
  const step = settingNumber('rider_body_radius_L');
  const near = new Set<number>();
  for (let a = -CELLS_ASIDE; a <= CELLS_ASIDE; a++) for (let b = -CELLS_ASIDE; b <= CELLS_ASIDE; b++) {
    const e = still(fx, a * step, b * step);
    const id = fx.state.nextId.prop++;
    fx.state.field.props.push({ id, pos: { ...e.pos }, kind: 'standard', hp: 1, radius: e.hurtRadius });
    near.add(id);
  }
  if (past !== undefined) for (let k = 0; k < RING; k++) {
    const turned = (k * TURN) / RING;
    fx.state.field.props.push({ id: fx.state.nextId.prop++, pos: { x: at.x + Math.cos(turned) * past, y: at.y + Math.sin(turned) * past }, kind: 'standard', hp: 1, radius: POINT });
  }
  let reach = 0;
  let shapes = 0;
  const ticks = fx.ctx.ticks(SPAN_S);
  for (let t = 0; t < ticks; t++) {
    run(fx, 1);
    for (const s of fx.state.shapes) { reach = Math.max(reach, reachOf(s.shape, at)); shapes += 1; }
  }
  expect(fx.state.rider.pos, 'the knight stands for the whole ride').toEqual(at);
  return { reach, shapes, near: given.filter((g) => near.has(g.id)), beyond: given.filter((g) => !near.has(g.id)), hits: fx.hits.length };
}

/** The two rides of a weapon in a form: with no prop beyond, then with the ring past the first ride's reach. */
interface Pair { first: Told; second: Told; past: number }
const pairs = new Map<string, Pair>();
function pair(def: WeaponDef, form: Form): Pair {
  const name = `${def.id} ${form}`;
  if (!pairs.has(name)) {
    const first = ride(def, form);
    const past = first.reach + settingNumber('rider_body_radius_L');
    pairs.set(name, { first, second: ride(def, form, past), past });
  }
  return pairs.get(name)!;
}

describe('every strikeProps call of src/sim/weapons/: a prop beyond the reach of every shape a weapon lists is not given to the field (src/sim/contract/modules.ts l.433 to l.436)', () => {
  it('the registry holds weapons, and files of it call strikeProps', () => {
    expect(REGISTRY.length).toBeGreaterThan(0);
    expect(REGISTRY.filter(callsStrikeProps).length).toBeGreaterThan(0);
  });

  it('the list by name: every name of it is a weapon of the registry, once, and every weapon whose file calls strikeProps is named in it', () => {
    expect(STRIKERS.length).toBeGreaterThan(0);
    expect(new Set(STRIKERS).size).toBe(STRIKERS.length);
    const ids = REGISTRY.map((def) => def.id as string);
    expect(STRIKERS.filter((name) => !ids.includes(name))).toEqual([]);
    expect(REGISTRY.filter(callsStrikeProps).map((def) => def.id as string).filter((id) => !STRIKERS.includes(id))).toEqual([]);
  });

  for (const def of REGISTRY) for (const form of formsOf(def)) {
    it(`${def.id}.ts, ${form}, 1: no prop beyond the farthest reach of the shapes it lists in the ride is given to the field`, () => {
      const { first, second, past } = pair(def, form);
      expect(first.hits, 'the weapon lands a hit on the bed').toBeGreaterThan(0);
      expect(second.reach, 'the props beyond moved nothing: the second ride reaches as far as the first').toBe(first.reach);
      expect(second.shapes, 'and lists as many shapes').toBe(first.shapes);
      expect(first.beyond, 'the first ride lays no prop beyond').toEqual([]);
      expect(second.beyond, `a prop ${past} from the knight, past the farthest reach ${first.reach} of the shapes listed`).toEqual([]);
    });

    if (STRIKERS.includes(def.id)) {
      it(`${def.id}.ts, ${form}, 2: the bed reaches the call: a prop at a body's place is given to the field under ${def.id}`, () => {
        const { second } = pair(def, form);
        expect(second.near.length).toBeGreaterThan(0);
        expect(second.near.every((g) => g.by === def.id)).toBe(true);
      });
    }
  }
});
