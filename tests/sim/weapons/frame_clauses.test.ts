// The clauses of src/sim/weapons/frame.ts l.95 to l.911 that no test seen held, found by a probe of hand-made
// changes of that file, one at a time (work/reports/weapons_builder.md). Tests alone: frame.ts is not touched.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). Every loop is a count of
// ticks or of a list. No number of the game is typed: every name, time, length and place is read from the
// data, from the level's own walls or from the build the game made. A test that lays a thing by hand no build
// of the game reaches says so.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber, settings, weapons as weaponRows } from '../../../src/data/index';
import { WEAPON_BEATS, stubField } from '../../../src/sim/contract/index';
import type { AnyShape, Bounds, DataId, Enemy, EnemyHit, FieldModule, Vec } from '../../../src/sim/contract/index';
import {
  PERCENT, TURN, addRot, addShock, aimable, beat, beatWay, bossSteps, cycle, deal, densestSpot, dist, facingAngle, guardFacts, hit, inCapsule, inRing,
  inSector, killsForHalo, killsNoted, mutationId, nearest, nearestFirst, num, nums, openBooks, periodS, row, rowFlag, rowHas, send, show, spotsNear,
  stepped, strikeProps, takeKills, toViewEdge, wallStop, wrap, writeShapes,
} from '../../../src/sim/weapons/frame';
import type { Body, Books, Fire } from '../../../src/sim/weapons/frame';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { ridden, run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';
import { SIDES, fixtureOn, walledLevels } from './wall_bed';
import type { Side } from './wall_bed';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests read the data and ask the frame's own functions on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const cap = settingNumber('rank_cap');
const all = Object.entries(settings as Record<string, { value: unknown }>).map(([name, s]) => ({ name, value: s.value }));
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
/** The weapons of the pool that have rows of their own. */
const bases = pool.filter((id) => weaponRows[id] !== undefined);

/** The test's own factors and shares. No number of the game. */
const TWICE = 2;
const HALF = 1 / 2;
const THIRD = 1 / 3;
const FIFTH = 1 / 5;
const SEVENTH = 1 / 7;
const QUARTER = 1 / 4;
/** The test's own nudge over or under a limit, a share of a length. */
const HAIR = 1 / 16;
/** The decimal places two places are held equal to. The test's own. */
const DIGITS = 9;
/** One (a rank, a tick, an event), and none. */
const ONE = 1;
const NONE = 0;
/** The rank under the first and the rank over the last: no build of the game carries either. */
const UNDER = ONE - ONE;
const OVER = cap + ONE;
/** A stat no row of the data names. The test's own word. */
const NO_ROW = 'no_row_of_this_name';
const EVOLVED = '_evolved';

/** What the weapons' step hands a weapon for the tick that stands (src/sim/weapons/index.ts l.17). */
function fireOf(fx: WeaponFixture): Fire {
  const def = WEAPONS[fx.slot.item]!;
  return {
    state: fx.state, ctx: fx.ctx, slot: fx.slot, own: fx.slot.own, id: fx.slot.item, key: def.key, prefix: def.prefix,
    now: fx.state.clock.tick, d: fx.state.build.derived, evolved: fx.slot.form !== 'base',
  };
}

/** A weapon's settings by its key (w_<key>_<stat>): the stat's name and its value, the longest key first so a key that begins another takes none of its rows. */
const keys = bases.map((id) => ({ id, head: `${WEAPONS[id]!.prefix}_${WEAPONS[id]!.key}_` })).sort((a, b) => b.head.length - a.head.length);
interface Stat { id: string; stat: string; name: string; value: unknown }
const stats: Stat[] = all.flatMap((s) => {
  const k = keys.find((x) => s.name.startsWith(x.head));
  return k ? [{ id: k.id, stat: s.name.slice(k.head.length), name: s.name, value: s.value }] : [];
});
const isNumbers = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => typeof x === 'number');
const isFlags = (v: unknown): v is boolean[] => Array.isArray(v) && v.length > NONE && v.every((x) => typeof x === 'boolean');
const bed = (id: string, rank: number, form: Form = 'base'): Fire => fireOf(weaponFixture(id, rank, form));

describe('frame.ts l.95 to l.107: a setting by a name built in code is the kind it is asked as', () => {
  it('l.97: num of a setting that is not one number throws with the setting\'s name, for every such setting of the data', () => {
    const others = all.filter((s) => typeof s.value !== 'number');
    expect(others.length).toBeGreaterThan(NONE);
    for (const s of others) expect(() => num(s.name), s.name).toThrow(`The setting ${s.name} is not one number`);
    // And a name the data does not hold.
    expect(() => num(NO_ROW)).toThrow(`The setting ${NO_ROW} is not one number`);
  });

  it('l.104: nums of a setting that is one number, or a list that holds a thing that is no number, throws with the setting\'s name, for every such setting of the data', () => {
    const single = all.filter((s) => !Array.isArray(s.value));
    const mixed = all.filter((s) => Array.isArray(s.value) && !isNumbers(s.value));
    expect(single.length).toBeGreaterThan(NONE);
    expect(mixed.length).toBeGreaterThan(NONE);
    for (const s of [...single, ...mixed]) expect(() => nums(s.name), s.name).toThrow(`The setting ${s.name} is no list of numbers`);
    // The keep: a list of numbers is given as the data holds it.
    const lists = all.filter((s) => isNumbers(s.value));
    expect(lists.length).toBeGreaterThan(NONE);
    for (const s of lists) expect(nums(s.name), s.name).toEqual(s.value);
  });
});

describe('frame.ts l.113 to l.144: a weapon\'s row for its rank', () => {
  /** The rows of a weapon that hold one number a rank. */
  const ranked = stats.filter((s) => isNumbers(s.value) && s.value.length === cap && !s.stat.endsWith(EVOLVED));

  it('l.123, AS BUILT, laid by hand (no build carries a rank under 1 or over rank_cap): a rank over the rows reads the last rank\'s number and a rank under them the first rank\'s', () => {
    expect(ranked.length).toBeGreaterThan(NONE);
    // The case bites: a row whose first and last numbers differ.
    expect(ranked.some((s) => (s.value as number[])[NONE] !== (s.value as number[])[cap - ONE])).toBe(true);
    for (const id of bases) {
      const over = bed(id, OVER);
      const under = bed(id, UNDER);
      for (const s of ranked.filter((x) => x.id === id)) {
        const list = s.value as number[];
        expect(row(over, s.stat), s.name).toBe(list[cap - ONE]);
        expect(row(under, s.stat), s.name).toBe(list[NONE]);
      }
    }
  });

  it('l.132: row throws, with the weapon, the stat, the rank and the form, for a stat no row names and for a row that is a yes or no', () => {
    const flags = stats.filter((s) => isFlags(s.value) && s.value.length === cap);
    expect(flags.length).toBeGreaterThan(NONE);
    for (const id of bases) {
      for (let rank = ONE; rank <= cap; rank++) {
        const f = bed(id, rank);
        expect(() => row(f, NO_ROW), id).toThrow(`The row of ${id} holds no number ${NO_ROW} (rank ${rank}, base)`);
        for (const s of flags.filter((x) => x.id === id)) expect(() => row(f, s.stat), s.name).toThrow(`The row of ${id} holds no number ${s.stat} (rank ${rank}, base)`);
      }
    }
  });

  it('l.138, l.143: a row that is a yes or no is no number: rowHas says no at every rank and in the evolved form, where rowFlag says what the data holds', () => {
    const flags = stats.filter((s) => isFlags(s.value) && s.value.length === cap);
    const evolved = stats.filter((s) => typeof s.value === 'boolean' && s.stat.endsWith(EVOLVED));
    expect(flags.some((s) => (s.value as boolean[]).includes(true))).toBe(true);
    expect(evolved.some((s) => s.value === true)).toBe(true);
    for (const s of flags) {
      const list = s.value as boolean[];
      for (let rank = ONE; rank <= cap; rank++) {
        const f = bed(s.id, rank);
        expect(rowFlag(f, s.stat), `${s.name} rank ${rank}`).toBe(list[rank - ONE]);
        expect(rowHas(f, s.stat), `${s.name} rank ${rank}`).toBe(false);
      }
    }
    for (const s of evolved) {
      const stat = s.stat.slice(NONE, -EVOLVED.length);
      const f = bed(s.id, cap, 'evolved');
      expect(rowFlag(f, stat), s.name).toBe(s.value);
      expect(rowHas(f, stat), s.name).toBe(false);
    }
    // The keep: a row that holds a number a rank is one, and a stat no row names is none.
    const numbered = stats.find((s) => isNumbers(s.value) && s.value.length === cap && !s.stat.endsWith(EVOLVED))!;
    expect(rowHas(bed(numbered.id, ONE), numbered.stat)).toBe(true);
    expect(rowHas(bed(numbered.id, ONE), NO_ROW)).toBe(false);
    expect(rowFlag(bed(numbered.id, ONE), NO_ROW)).toBe(false);
  });
});

describe('frame.ts l.150 to l.180: the period and the cooldown', () => {
  const min = settingNumber('cooldown_min_s');
  /** A row's period of the test's own: twice the least period (seconds of the setting, no number of the game). */
  const rowS = min * TWICE;
  /** The first weapon of the pool: the clauses are the frame's, the same for every weapon. */
  const any = (): WeaponFixture => weaponFixture(bases[NONE]!, ONE);

  it('l.151 (game-plan/BALANCE-build.md l.35): a row\'s period over an attack rate that brings it under cooldown_min_s is cooldown_min_s; at it or over it, the row\'s over the rate (the rate laid by hand)', () => {
    const fx = any();
    const f = fireOf(fx);
    const at = (rate: number): number => {
      fx.state.build.derived.attackRateMult = rate;
      return periodS(f, rowS);
    };
    expect(at(ONE)).toBe(rowS);
    expect(at(TWICE)).toBe(min);
    // The case: the row over this rate is under the least period.
    expect(rowS / (TWICE * TWICE)).toBeLessThan(min);
    expect(at(TWICE * TWICE)).toBe(min);
    expect(at(TWICE * TWICE * TWICE)).toBe(min);
  });

  it('l.151, l.172: the attacks of a cooldown brought under cooldown_min_s start cooldown_min_s apart, in whole ticks', () => {
    const fx = any();
    fx.state.build.derived.attackRateMult = TWICE * TWICE;
    const every = fx.ctx.ticks(min);
    // The case: the row over the rate would start them sooner.
    expect(fx.ctx.ticks(rowS / fx.state.build.derived.attackRateMult)).toBeLessThan(every);
    const first = fx.state.clock.tick;
    const starts: number[] = [];
    for (let i = NONE; i <= TWICE * every; i++) {
      if (cycle(fireOf(fx), rowS)) starts.push(fx.state.clock.tick);
      fx.state.clock.tick += ONE;
    }
    expect(starts).toEqual([first, first + every, first + TWICE * every]);
  });

  it('l.178: the beat of an attack\'s start is said at the place the knight stands on that tick, off his start', () => {
    const fx = any();
    const r = fx.state.rider;
    const start = { ...r.pos };
    // He stands a second's ride off his start along x and half of it back along y (the build's own speed).
    const ride = fx.state.build.derived.mountSpeed;
    r.pos = { x: start.x + ride, y: start.y - ride * HALF };
    r.prev = { ...r.pos };
    expect(r.pos).not.toEqual(start);
    fx.ctx.takeEvents();
    expect(cycle(fireOf(fx), rowS)).toBe(true);
    const said = fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired');
    expect(said.length).toBe(ONE);
    expect(said[NONE]).toMatchObject({ weapon: fx.slot.item, beat: 'fire', pos: { x: start.x + ride, y: start.y - ride * HALF } });
  });

  it('l.167, l.178: a weapon that names its own beat for its clock\'s start has that beat said and no other, for every beat of the contract; one that names none has none said', () => {
    for (const name of WEAPON_BEATS) {
      const fx = any();
      fx.ctx.takeEvents();
      expect(cycle(fireOf(fx), rowS, true, name), name).toBe(true);
      const said = fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired');
      expect(said.map((e) => (e.type === 'weaponFired' ? e.beat : null)), name).toEqual([name]);
    }
    const fx = any();
    fx.ctx.takeEvents();
    expect(cycle(fireOf(fx), rowS, true, null)).toBe(true);
    expect(fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired').length).toBe(NONE);
  });
});

describe('frame.ts l.233 to l.255: where a shot\'s middle ends on a wall of the map', () => {
  /** The first walled level of the data whose four sides have a wall, and a weapon's bed on it. */
  const walled = (): { f: Fire; b: Bounds } => {
    for (const w of walledLevels()) {
      const fx = fixtureOn(bases[NONE]!, { label: '', rank: ONE, form: 'base', one: NONE, crowd: NONE, unit: NONE }, w.level);
      if (SIDES.every((s) => s.face(fx.bounds) !== null)) return { f: fireOf(fx), b: fx.bounds };
    }
    throw new Error('no level of the data has a wall on all four sides');
  };
  const xSides = SIDES.filter((s) => s.way.x !== NONE);
  const ySides = SIDES.filter((s) => s.way.y !== NONE);
  /** The middle of the walls, and the lesser of the two spans between facing walls: the test's lengths are shares of it. */
  const middle = (b: Bounds): Vec => ({ x: (b.x0! + b.x1!) * HALF, y: (b.y0! + b.y1!) * HALF });
  const span = (b: Bounds): number => Math.min(b.x1! - b.x0!, b.y1! - b.y0!);
  /** The shares of the span the test's places lie off a face: uneven fractions, so the place on a face is no round sum. */
  const OFFS = [THIRD, FIFTH, SEVENTH];

  it('l.238, l.245: a stretch that ends exactly on a face, or on two in a corner, ends nowhere short of its end (null), as one that ends inside the walls', () => {
    const { f, b } = walled();
    const m = middle(b);
    for (const s of SIDES) {
      const face = s.face(b)!;
      const end = s.way.x !== NONE ? { x: face, y: m.y + span(b) * FIFTH } : { x: m.x + span(b) * FIFTH, y: face };
      expect(wallStop(f, m.x, m.y, end.x, end.y), s.name).toBeNull();
    }
    for (const sx of xSides) for (const sy of ySides) expect(wallStop(f, m.x, m.y, sx.face(b)!, sy.face(b)!), `${sx.name} ${sy.name}`).toBeNull();
    expect(wallStop(f, m.x, m.y, m.x + span(b) * FIFTH, m.y - span(b) * SEVENTH)).toBeNull();
  });

  /** A stretch along both axes that passes the face of `first` and, farther on, the face of `then`: where its middle meets the first. */
  const passes = (b: Bounds, first: Side, then: Side, near: number, far: number): { from: Vec; to: Vec; at: Vec } => {
    const sx = first.way.x !== NONE ? first : then;
    const sy = first.way.x !== NONE ? then : first;
    const offX = (sx === first ? near : far) * span(b);
    const offY = (sy === first ? near : far) * span(b);
    const from = { x: sx.face(b)! - sx.way.x * offX, y: sy.face(b)! - sy.way.y * offY };
    // It flies as far along each axis: twice the farther face's distance, so its end lies past both faces.
    const fly = TWICE * far * span(b);
    const to = { x: from.x + sx.way.x * fly, y: from.y + sy.way.y * fly };
    // As far along each axis, so at the nearer face it has gone the nearer face's distance along the other.
    const gone = near * span(b);
    const at = sx === first ? { x: sx.face(b)!, y: from.y + sy.way.y * gone } : { x: from.x + sx.way.x * gone, y: sy.face(b)! };
    return { from, to, at };
  };

  it('l.248 to l.254: a stretch that passes one face and, farther on, the next ends on the first: on the face itself along that axis, and along the other where it then is, short of the corner; toward each corner, either face first', () => {
    const { f, b } = walled();
    for (const sx of xSides) {
      for (const sy of ySides) {
        for (const [first, then] of [[sx, sy], [sy, sx]] as [Side, Side][]) {
          for (let i = NONE; i < OFFS.length - ONE; i++) {
            const near = OFFS[i + ONE]!;
            const far = OFFS[i]!;
            expect(near).toBeLessThan(far);
            const { from, to, at } = passes(b, first, then, near, far);
            const end = wallStop(f, from.x, from.y, to.x, to.y)!;
            const label = `${first.name} then ${then.name}, ${i}`;
            expect(end, label).not.toBeNull();
            if (first.way.x !== NONE) {
              // The face itself, to the last bit; the other axis by the test's own sum, and short of its face.
              expect(end.x, label).toBe(first.face(b));
              expect(end.y, label).toBeCloseTo(at.y, DIGITS);
              expect((then.face(b)! - end.y) * then.way.y, label).toBeGreaterThan(NONE);
            } else {
              expect(end.y, label).toBe(first.face(b));
              expect(end.x, label).toBeCloseTo(at.x, DIGITS);
              expect((then.face(b)! - end.x) * then.way.x, label).toBeGreaterThan(NONE);
            }
          }
        }
      }
    }
  });

  it('l.248: a stretch that meets two faces at once, in their corner, ends in the corner', () => {
    const { f, b } = walled();
    for (const sx of xSides) {
      for (const sy of ySides) {
        for (const off of OFFS) {
          const d = off * span(b);
          const from = { x: sx.face(b)! - sx.way.x * d, y: sy.face(b)! - sy.way.y * d };
          const end = wallStop(f, from.x, from.y, from.x + sx.way.x * TWICE * d, from.y + sy.way.y * TWICE * d)!;
          expect(end, `${sx.name} ${sy.name}`).not.toBeNull();
          expect(end.x, `${sx.name} ${sy.name}`).toBeCloseTo(sx.face(b)!, DIGITS);
          expect(end.y, `${sx.name} ${sy.name}`).toBeCloseTo(sy.face(b)!, DIGITS);
        }
      }
    }
  });

  it('l.239, l.251, l.254, AS BUILT, laid by hand (frame.ts l.231: none does today): a stretch that begins past one face and flies on outward, slanted, its end inside the walls along the other axis, ends where it began', () => {
    const { f, b } = walled();
    const m = middle(b);
    for (const s of SIDES) {
      const out = span(b) * FIFTH;
      const slant = span(b) * SEVENTH;
      const face = s.face(b)!;
      const from = s.way.x !== NONE ? { x: face + s.way.x * out, y: m.y } : { x: m.x, y: face + s.way.y * out };
      const to = s.way.x !== NONE ? { x: from.x + s.way.x * out, y: from.y + slant } : { x: from.x - slant, y: from.y + s.way.y * out };
      expect(wallStop(f, from.x, from.y, to.x, to.y), s.name).toEqual(from);
    }
  });
});

describe('frame.ts l.278 to l.291: a named moment', () => {
  const any = (): WeaponFixture => weaponFixture(bases[NONE]!, ONE);
  const said = (fx: WeaponFixture) => fx.ctx.takeEvents().filter((e) => e.type === 'weaponFired');

  it('l.280: a beat said with no `last` holds no key `last`; one said with it holds what was said, yes or no', () => {
    const fx = any();
    fx.ctx.takeEvents();
    const at = fx.state.rider.pos;
    beat(fireOf(fx), 'fire', at);
    beat(fireOf(fx), 'end', at, true);
    beat(fireOf(fx), 'end', at, false);
    const got = said(fx);
    expect(got.length).toBe(ONE + TWICE);
    expect(Object.keys(got[NONE]!)).not.toContain('last');
    expect(got.slice(ONE).map((e) => (e as { last?: boolean }).last)).toEqual([true, false]);
  });

  it('l.279, l.290: the place of a beat is the place as it was when said: the thing moves on after it and the beat\'s place stays, for a beat and for one that turns', () => {
    const fx = any();
    fx.ctx.takeEvents();
    const ride = fx.state.build.derived.mountSpeed;
    const at = { x: fx.state.rider.pos.x + ride, y: fx.state.rider.pos.y - ride * HALF };
    const was = { ...at };
    beat(fireOf(fx), 'fire', at);
    beatWay(fireOf(fx), 'bounce', at, ride, ride);
    at.x += ride;
    at.y += ride;
    expect(said(fx).map((e) => (e as { pos: Vec }).pos)).toEqual([was, was]);
  });
});

describe('frame.ts l.326 to l.391: the shapes of a tick and their ids', () => {
  const any = (): WeaponFixture => weaponFixture(bases[NONE]!, ONE);
  /** A shape of the test's own: a circle about the knight, a length of the data its radius (none typed). */
  const circle = (fx: WeaponFixture, r: number): AnyShape => ({ kind: 'circle', x: fx.state.rider.pos.x, y: fx.state.rider.pos.y, r });
  const unit = settingNumber('aim_view_margin_L');
  const stands = (fx: WeaponFixture) => ({ from: fx.state.clock.tick, until: fx.state.clock.tick });
  const A = 'a';
  const B = 'b';

  it('l.365: a shape said before the weapons\' step of a tick is not of that tick: the step begins with nothing said', () => {
    const fx = any();
    const mine = circle(fx, unit);
    show(fireOf(fx), A, mine, stands(fx));
    run(fx, ONE);
    expect(fx.state.shapes.some((s) => s.shape === mine)).toBe(false);
  });

  it('l.386: the shapes are written whole: after a writing with a shape, a writing with nothing said holds none', () => {
    const fx = any();
    const mine = circle(fx, unit);
    show(fireOf(fx), A, mine, stands(fx));
    writeShapes(fx.state);
    expect(fx.state.shapes.map((s) => s.shape)).toEqual([mine]);
    writeShapes(fx.state);
    expect(fx.state.shapes).toEqual([]);
  });

  it('l.381: a shape said twice on a tick under one name stands once, as it was first said', () => {
    const fx = any();
    const first = circle(fx, unit);
    const second = circle(fx, unit * TWICE);
    const other = circle(fx, unit * HALF);
    show(fireOf(fx), A, first, stands(fx));
    show(fireOf(fx), B, other, stands(fx));
    show(fireOf(fx), A, second, stands(fx));
    writeShapes(fx.state);
    expect(fx.state.shapes.map((s) => s.shape)).toEqual([first, other]);
    expect(new Set(fx.state.shapes.map((s) => s.id)).size).toBe(TWICE);
  });

  it('l.389: a shape not said on a tick loses its id, also when no shape at all stands on that tick: said again under its name it takes an id never given', () => {
    const fx = any();
    const say = (): number => {
      show(fireOf(fx), A, circle(fx, unit), stands(fx));
      writeShapes(fx.state);
      expect(fx.state.shapes.length).toBe(ONE);
      return fx.state.shapes[NONE]!.id;
    };
    const first = say();
    // The keep: said on the next tick too, it keeps its id.
    expect(say()).toBe(first);
    writeShapes(fx.state);
    expect(fx.state.shapes).toEqual([]);
    expect(say()).toBeGreaterThan(first);
  });

  it('l.388 to l.390, AS BUILT: the build\'s own bag holds the ids of the shapes that stand only while one stands, and the count of the ids given only once one is given', () => {
    const fx = any();
    const own = fx.state.build.own;
    writeShapes(fx.state);
    expect(Object.keys(own)).not.toContain('shapeIds');
    expect(Object.keys(own)).not.toContain('shapeNext');
    show(fireOf(fx), A, circle(fx, unit), stands(fx));
    writeShapes(fx.state);
    const id = fx.state.shapes[NONE]!.id;
    expect(own['shapeIds']).toEqual({ [`${fx.slot.item}|${A}`]: id });
    expect(own['shapeNext']).toBe(id);
    writeShapes(fx.state);
    expect(Object.keys(own)).not.toContain('shapeIds');
    expect(own['shapeNext']).toBe(id);
  });
});

describe('frame.ts l.402 to l.502: the aim', () => {
  const any = (): WeaponFixture => weaponFixture(bases[NONE]!, ONE);
  const margin = settingNumber('aim_view_margin_L');
  const grid = settingNumber('aim_densest_grid_L');
  const reach = settingNumber('aim_reach_densest_L');
  /** The knight and his window stand at the field's own zero, so a place a length off him is that length off, to the last bit. */
  const atZero = (fx: WeaponFixture): void => {
    fx.state.rider.pos = { x: NONE, y: NONE };
    fx.state.rider.prev = { x: NONE, y: NONE };
    fx.state.view.x = NONE;
    fx.state.view.y = NONE;
  };

  it('l.411: a body whose middle lies exactly on the edge of the view plus aim_view_margin_L is aimed at, on each of the four edges; a hair past it, not', () => {
    const fx = any();
    atZero(fx);
    const hw = fx.state.view.w * HALF + margin;
    const hh = fx.state.view.h * HALF + margin;
    const on = [still(fx, hw, NONE), still(fx, -hw, NONE), still(fx, NONE, hh), still(fx, NONE, -hh)];
    const past = [still(fx, hw + margin * HAIR, NONE), still(fx, NONE, -hh - margin * HAIR)];
    expect(Math.abs(on[NONE]!.pos.x - fx.state.view.x)).toBe(hw);
    expect(Math.abs(on[TWICE]!.pos.y - fx.state.view.y)).toBe(hh);
    const ids = aimable(fx.state).map((e) => e.id);
    expect(ids).toEqual(on.map((e) => e.id));
    for (const e of past) expect(ids).not.toContain(e.id);
  });

  it('l.420 (game-plan/GAME-PLAN-systems.md l.99), the ages laid by hand: of two foes as near, the older comes first where it holds the higher id', () => {
    const fx = any();
    const low = still(fx, margin, NONE);
    const high = still(fx, -margin, NONE);
    expect(low.id).toBeLessThan(high.id);
    // By hand: the body of the higher id is the older by a tick.
    low.spawnTick = high.spawnTick + ONE;
    expect(nearestFirst(fx.state.enemies, fx.state.rider.pos, margin).map((e) => e.id)).toEqual([high.id, low.id]);
    expect(nearest(fx.state.enemies, fx.state.rider.pos, margin)!.id).toBe(high.id);
  });

  it('l.471: the densest search counts a foe whose middle lies exactly its radius from a spot: one foe a grid step from the knight, the radius a grid step, the spot is the knight\'s own (the nearer of the two that hold it)', () => {
    const fx = any();
    atZero(fx);
    const foe = still(fx, grid, NONE);
    expect(dist(foe.pos, fx.state.rider.pos)).toBe(grid);
    expect(densestSpot(fireOf(fx), grid)).toEqual({ x: NONE, y: NONE });
  });

  it('l.479: of two spots that hold as many and lie as near, the spot of the older foe is taken, whichever the search comes to first', () => {
    for (const side of [ONE, -ONE]) {
      const fx = any();
      atZero(fx);
      const older = still(fx, side * grid, NONE);
      fx.state.clock.tick += ONE;
      const younger = still(fx, -side * grid, NONE);
      expect(older.spawnTick).toBeLessThan(younger.spawnTick);
      // Half a grid step: each spot holds the foe that stands on it and no other.
      expect(densestSpot(fireOf(fx), grid * HALF), `${side}`).toEqual({ x: side * grid, y: NONE });
    }
  });

  it('l.473: the age of a spot is that of the oldest foe it holds, wherever that foe stands in the list: of two spots of two foes each, as near, the spot that holds the oldest of the four', () => {
    for (const side of [ONE, -ONE]) {
      const fx = any();
      atZero(fx);
      // In the order they come to the field: the oldest and the youngest stand on one spot, the two between on the other.
      const places = [side, -side, -side, side];
      const four = places.map((p) => {
        const e = still(fx, p * grid, NONE);
        fx.state.clock.tick += ONE;
        return e;
      });
      expect(four.map((e) => e.spawnTick)).toEqual([...four.map((e) => e.spawnTick)].sort((a, b) => a - b));
      expect(new Set(four.map((e) => e.spawnTick)).size).toBe(four.length);
      expect(densestSpot(fireOf(fx), grid * HALF), `${side}`).toEqual({ x: side * grid, y: NONE });
    }
  });

  it('l.500: a spot exactly `gap` from a spot taken is not near it: with the knight\'s own spot taken and a gap of one grid step, the spots near are that one alone; a hair over the step, it and the four beside it', () => {
    const fx = any();
    atZero(fx);
    const own = { x: NONE, y: NONE };
    expect(reach).toBeGreaterThanOrEqual(grid);
    expect(spotsNear(fireOf(fx), [own], grid)).toEqual([own]);
    const wider = spotsNear(fireOf(fx), [own], grid + grid * HAIR);
    expect(wider.length).toBe(ONE + TWICE * TWICE);
    for (const s of wider) expect(dist(s, own)).toBeLessThanOrEqual(grid);
  });
});

describe('frame.ts l.518 to l.544: the facing as an angle, the view\'s edge, an angle brought into one turn', () => {
  const any = (): WeaponFixture => weaponFixture(bases[NONE]!, ONE);

  it('l.520: a way along the field\'s width is 0 or half a turn, to the last bit, also where its y is a nothing under zero', () => {
    const fx = any();
    const under = -NONE;
    expect(Object.is(under, NONE)).toBe(false);
    ridden(fx, -ONE, under);
    expect(facingAngle(fx.state)).toBe(Math.PI);
    ridden(fx, ONE, under);
    expect(facingAngle(fx.state)).toBe(NONE);
    ridden(fx, -ONE, NONE);
    expect(facingAngle(fx.state)).toBe(Math.PI);
    ridden(fx, ONE, NONE);
    expect(facingAngle(fx.state)).toBe(NONE);
  });

  it('l.530, l.531: the way to the view\'s edge is from the place asked, not from the view\'s middle: from a place a quarter of the view off its middle, along each of the four ways', () => {
    const fx = any();
    const v = fx.state.view;
    const off = { x: v.w * QUARTER, y: -v.h * QUARTER };
    const from = { x: v.x + off.x, y: v.y + off.y };
    expect(toViewEdge(fx.state, from, { x: ONE, y: NONE })).toBeCloseTo(v.w * HALF - off.x, DIGITS);
    expect(toViewEdge(fx.state, from, { x: -ONE, y: NONE })).toBeCloseTo(v.w * HALF + off.x, DIGITS);
    expect(toViewEdge(fx.state, from, { x: NONE, y: ONE })).toBeCloseTo(v.h * HALF - off.y, DIGITS);
    expect(toViewEdge(fx.state, from, { x: NONE, y: -ONE })).toBeCloseTo(v.h * HALF + off.y, DIGITS);
    // The case: the four differ, so none is the view's half from its middle.
    expect(v.w * HALF - off.x).not.toBeCloseTo(v.w * HALF, DIGITS);
    expect(v.h * HALF - off.y).not.toBeCloseTo(v.h * HALF, DIGITS);
  });

  it('l.539 to l.543: half a turn stays half a turn, and half a turn back is half a turn (the angle lies in (-pi, pi])', () => {
    expect(wrap(Math.PI)).toBe(Math.PI);
    expect(wrap(-Math.PI)).toBe(Math.PI);
    expect(wrap(TURN * HALF + TURN)).toBe(Math.PI);
    expect(wrap(NONE)).toBe(NONE);
  });
});

describe('frame.ts l.549 to l.585: a hit\'s shape against a body\'s hurt radius (game-plan/BALANCE-weapons.md l.83)', () => {
  /** The test's own lengths, shares of a length of the data (none typed): a shape's reach and a body's hurt radius. */
  const r = settingNumber('aim_view_margin_L');
  const hurt = r * QUARTER;
  const body = (x: number, y: number): Body => ({ pos: { x, y }, hurtRadius: hurt });

  it('l.556: a band between two radii holds a body whose middle lies inside the inner radius by less than its hurt radius, and none that lies inside it by more', () => {
    const inner = r;
    const outer = r * TWICE;
    expect(inRing(body(inner - hurt * HALF, NONE), NONE, NONE, inner, outer)).toBe(true);
    expect(inRing(body(inner - hurt, NONE), NONE, NONE, inner, outer)).toBe(true);
    expect(inRing(body(inner - hurt - hurt * HAIR, NONE), NONE, NONE, inner, outer)).toBe(false);
  });

  it('l.569: a lane holds a body whose middle lies exactly its half-width and the body\'s hurt radius off its line; a hair farther, not', () => {
    expect(inCapsule(body(r * HALF, r + hurt), NONE, NONE, r, NONE, r)).toBe(true);
    expect(inCapsule(body(r * HALF, -(r + hurt)), NONE, NONE, r, NONE, r)).toBe(true);
    expect(inCapsule(body(r * HALF, r + hurt + hurt * HAIR), NONE, NONE, r, NONE, r)).toBe(false);
  });

  it('l.577: a sector holds a body between its edges whose middle lies exactly its radius and the body\'s hurt radius off its point; a hair farther, not', () => {
    const half = TURN * QUARTER * HALF;
    expect(inSector(body(r + hurt, NONE), NONE, NONE, r, -half, half)).toBe(true);
    expect(inSector(body(r + hurt + hurt * HAIR, NONE), NONE, NONE, r, -half, half)).toBe(false);
  });

  it('l.583: a sector holds a body whose middle lies outside its two edges and whose hurt circle just touches one; a hair farther off the edge, not', () => {
    // The sector turns from the +x axis a quarter turn: its first edge lies on the axis; the body lies under it.
    const to = TURN * QUARTER;
    expect(inSector(body(r * HALF, -hurt), NONE, NONE, r, NONE, to)).toBe(true);
    expect(inSector(body(r * HALF, -hurt - hurt * HAIR), NONE, NONE, r, NONE, to)).toBe(false);
    // The keep: a point's width inside the edge it is held by the angle.
    expect(inSector(body(r * HALF, hurt), NONE, NONE, r, NONE, to)).toBe(true);
  });
});

describe('frame.ts l.592 to l.597: the breakable props a hit\'s shape reaches', () => {
  interface Given { id: number; by: string }
  /** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
  const fieldOf = (given: Given[]): FieldModule => ({
    ...stubField,
    hitProp(_state, _ctx, id, by) {
      given.push({ id, by });
      return true;
    },
  });
  const unit = settingNumber('aim_view_margin_L');
  /** Three props, each with a radius of its own and a place of its own; their ids are given in the order laid. */
  const bed = (given: Given[]): WeaponFixture => {
    const fx = weaponFixture(bases[NONE]!, ONE, 'base', { modules: { field: fieldOf(given) } });
    const at = fx.state.rider.pos;
    for (const share of [HALF, QUARTER, THIRD]) {
      const id = fx.state.nextId.prop++;
      fx.state.field.props.push({ id, pos: { x: at.x + unit * share, y: at.y - unit * share }, kind: 'standard', hp: ONE, radius: unit * share });
    }
    return fx;
  };

  it('l.595: a prop is tested by its own place and its own radius: the shape is asked of each prop with them', () => {
    const fx = bed([]);
    const asked: Body[] = [];
    strikeProps(fireOf(fx), (b) => {
      asked.push({ pos: { ...b.pos }, hurtRadius: b.hurtRadius });
      return false;
    });
    expect(fx.state.field.props.every((p) => p.radius > NONE)).toBe(true);
    expect(asked).toEqual(fx.state.field.props.map((p) => ({ pos: p.pos, hurtRadius: p.radius })));
  });

  it('l.595, l.596, the list turned by hand: the props a shape reaches are given to the field in the order of their ids, under the weapon\'s id, and none it does not reach', () => {
    const given: Given[] = [];
    const fx = bed(given);
    const ids = fx.state.field.props.map((p) => p.id);
    expect(ids).toEqual([...ids].sort((a, b) => a - b));
    fx.state.field.props.reverse();
    const out = ids[ONE]!;
    strikeProps(fireOf(fx), (b) => b.hurtRadius !== fx.state.field.props.find((p) => p.id === out)!.radius);
    expect(given).toEqual(ids.filter((id) => id !== out).map((id) => ({ id, by: fx.slot.item })));
  });
});

describe('frame.ts l.633 to l.911: the hit, the kill effects, one damage event under the marks and the ledgers', () => {
  const any = (): WeaponFixture => weaponFixture(bases[NONE]!, ONE);
  const far = settingNumber('aim_view_margin_L');
  const shockBonus = settingNumber('status_shock_bonus');
  const rotBonus = settingNumber('status_rot_damage_taken');
  const rotS = settingNumber('status_rot_s');
  /** The lines of the mount by their ids: the elements of the pool's weapons, in the pool's order. */
  const lines = [...new Set(bases.map((id) => factsOf(id)!.element.toLowerCase()))].map((name) => mutationId(name));
  const [X, Y, Z] = [lines[NONE]!, lines[ONE]!, lines[TWICE]!];
  /** An amount of the test's own: the knight's full health, a number the build made (none typed). */
  const amountOf = (fx: WeaponFixture): number => fx.state.rider.maxHp;
  /** A body with a health of its own, so that a blow can take it. */
  const mortal = (fx: WeaponFixture, hp: number, form: Enemy['form'] = 'regular'): Enemy => {
    const e = still(fx, far, NONE, form);
    e.maxHp = hp;
    e.hp = hp;
    return e;
  };
  /** A direct hit as a weapon or a line sends it to `deal`, before Shock and Rot. */
  const sentOf = (e: Enemy, weapon: DataId, amount: number, kind: EnemyHit['kind'] = 'direct'): EnemyHit => ({ enemyId: e.id, amount, weapon, crit: false, kind });
  /** A firing under another id: a line of the mount lays a mark as a weapon does, under its own id. */
  const as = (fx: WeaponFixture, id: DataId): Fire => ({ ...fireOf(fx), id });

  /** The ledgers of a test: the room each id is given (all there is where none is named), and what was asked and written. */
  interface Ledgers extends Books { asked: [DataId, number | undefined][]; written: [DataId, number][] }
  const ledgers = (rooms: Record<string, number> = {}): Ledgers => {
    const out: Ledgers = {
      asked: [], written: [],
      room(weapon, held) {
        out.asked.push([weapon, held]);
        return rooms[weapon] ?? Infinity;
      },
      paid(weapon, dealt) {
        out.written.push([weapon, dealt]);
      },
    };
    openBooks(out);
    return out;
  };
  // Nothing of a test lives into the next: the ledgers are shut and the kill effects taken.
  afterEach(() => {
    openBooks(undefined);
    takeKills();
  });
  const near = (got: [DataId, number | undefined][], want: [DataId, number | undefined][]): void => {
    expect(got.map((g) => g[NONE])).toEqual(want.map((w) => w[NONE]));
    for (let i = NONE; i < want.length; i++) {
      if (want[i]![ONE] === undefined) expect(got[i]![ONE], `${i}`).toBeUndefined();
      else expect(got[i]![ONE], `${i}`).toBeCloseTo(want[i]![ONE]!, DIGITS);
    }
  };

  it('l.635: a hit that says nothing of where it comes from comes from the knight\'s place, as it stands off his start; one that says no place carries none', () => {
    const fx = any();
    const r = fx.state.rider;
    const ride = fx.state.build.derived.mountSpeed;
    r.pos = { x: r.pos.x + ride, y: r.pos.y - ride * HALF };
    const e = still(fx, far, NONE);
    hit(fireOf(fx), e, amountOf(fx));
    hit(fireOf(fx), e, amountOf(fx), { from: null });
    expect(fx.hits.length).toBe(TWICE);
    expect(fx.hits[NONE]!.from).toEqual(r.pos);
    expect(fx.hits[NONE]!.from).not.toBe(r.pos);
    expect(Object.keys(fx.hits[ONE]!)).not.toContain('from');
    expect(guardFacts(fx.state, {})).toEqual({ kind: 'direct', from: r.pos });
  });

  it('l.706 to l.723: Halo is asked for each kill effect once: a second asking on a tick gives the kills since the first, and the count begins anew when the kills are taken', () => {
    const fx = any();
    const blow = amountOf(fx);
    const kill = (): void => {
      expect(send(fireOf(fx), mortal(fx, blow * HALF), blow).killed).toBe(true);
    };
    takeKills();
    kill();
    expect(killsForHalo()).toBe(ONE);
    expect(killsForHalo()).toBe(NONE);
    kill();
    kill();
    expect(killsForHalo()).toBe(TWICE);
    expect(takeKills().length).toBe(ONE + TWICE);
    kill();
    expect(killsForHalo()).toBe(ONE);
  });

  it('l.715: the kill effects noted so far are given as a list of the asker\'s own: emptied by him, the frame\'s stand', () => {
    const fx = any();
    const blow = amountOf(fx);
    takeKills();
    send(fireOf(fx), mortal(fx, blow * HALF), blow);
    const mine = killsNoted();
    expect(mine.length).toBe(ONE);
    mine.length = NONE;
    expect(killsNoted().length).toBe(ONE);
    expect(takeKills().length).toBe(ONE);
  });

  it('l.740: a health under nothing counts as nothing left: the steps of a boss at such a health are those of its whole bar', () => {
    const fx = any();
    const boss = mortal(fx, amountOf(fx), 'boss');
    const all = bossSteps(boss, NONE);
    expect(all).toBeGreaterThan(NONE);
    expect(bossSteps(boss, -boss.maxHp)).toBe(all);
    expect(bossSteps(boss, -boss.maxHp * HALF)).toBe(all);
  });

  it('l.753, AS BUILT, laid by hand (the boss\'s frame names a part or the boss itself in the fight\'s list): a body of the boss module that is no part, no boss and no giant goes by no health steps, though the fight\'s list names it', () => {
    const fx = any();
    const boss = mortal(fx, amountOf(fx), 'boss');
    const other = mortal(fx, amountOf(fx), 'elite');
    other.owner = 'boss';
    const now = fx.state.clock.tick;
    fx.state.boss = {
      fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: boss.id, stage: 'fight', warningUntil: now, ring: null,
      open: false, openUntil: now, own: {}, enemyIds: [boss.id, other.id],
    };
    expect(stepped(other, fx.state)).toBe(false);
    expect(stepped(boss, fx.state)).toBe(true);
  });

  it('l.789: one blow that takes a boss from its whole bar to nothing notes every step of the bar, and its death on the last alone', () => {
    const fx = any();
    const boss = mortal(fx, amountOf(fx), 'boss');
    const all = bossSteps(boss, NONE);
    expect(all).toBeGreaterThan(ONE);
    takeKills();
    expect(send(fireOf(fx), boss, boss.maxHp).killed).toBe(true);
    const noted = takeKills();
    expect(noted.length).toBe(all);
    expect(noted.map((k) => k.died)).toEqual(noted.map((_, i) => i === all - ONE));
  });

  it('l.807 to l.824, AS BUILT, laid by hand (no weapon says `plain` today): a plain hit rolls no crit at a crit chance of the whole, takes no Smite on an elite, no Shock and no Rot, leaves the Shock on the body, is counted under the weapon and its kill is noted, rotted', () => {
    const fx = any();
    fx.state.build.derived.critChancePct = PERCENT;
    const blow = amountOf(fx);
    const e = mortal(fx, blow * HALF, 'elite');
    addShock(fireOf(fx), e);
    addRot(fireOf(fx), e, rotS);
    fx.ctx.takeEvents();
    takeKills();
    const before = fx.state.stats.damageByWeapon[fx.slot.item] ?? NONE;
    const got = hit(fireOf(fx), e, blow, { plain: true, smite: true });
    const basis = blow * fx.state.build.derived.damageMult;
    expect(got).toEqual({ dealt: blow * HALF, killed: true, basis, amount: basis, crit: false });
    expect(fx.hits.length).toBe(ONE);
    expect(fx.hits[NONE]!.amount).toBe(basis);
    expect(fx.hits[NONE]!.crit).toBe(false);
    expect(Object.keys(fx.hits[NONE]!)).not.toContain('smite');
    expect(Object.keys(fx.hits[NONE]!)).not.toContain('shockSpent');
    expect((e.status as Record<string, unknown>)['shock']).toBeDefined();
    expect(fx.state.stats.damageByWeapon[fx.slot.item]).toBe(before + blow * HALF);
    expect(takeKills()).toEqual([{ id: e.id, x: e.pos.x, y: e.pos.y, rotted: true, died: true }]);
  });

  it('l.808, the draw laid by hand: at a crit chance of nothing no hit crits, also on a draw of nothing; at any chance over nothing that draw crits', () => {
    const fx = any();
    (fx.ctx as { stream: unknown }).stream = () => ({ next: () => NONE });
    const e = still(fx, far, NONE);
    fx.state.build.derived.critChancePct = NONE;
    expect(hit(fireOf(fx), e, amountOf(fx)).crit).toBe(false);
    fx.state.build.derived.critChancePct = PERCENT * HAIR;
    expect(hit(fireOf(fx), e, amountOf(fx)).crit).toBe(true);
  });

  it('l.906: a body that stood rotted and falls to an amount sent as it stands is noted rotted', () => {
    const fx = any();
    const blow = amountOf(fx);
    const e = mortal(fx, blow * HALF);
    addRot(fireOf(fx), e, rotS);
    takeKills();
    expect(send(fireOf(fx), e, blow).killed).toBe(true);
    expect(takeKills().map((k) => k.rotted)).toEqual([true]);
    const clean = mortal(fx, blow * HALF);
    send(fireOf(fx), clean, blow);
    expect(takeKills().map((k) => k.rotted)).toEqual([false]);
  });

  it('l.849 to l.852 (game-plan/BALANCE-build.md l.198): a weapon\'s Shock is a factor of the hit itself: a line\'s own event that takes it asks its own ledger alone, for the whole, and is written there whole; a weapon\'s hit that takes it likewise', () => {
    for (const own of [X, bases[NONE]!]) {
      const fx = any();
      const e = still(fx, far, NONE);
      const books = ledgers();
      const sent = sentOf(e, own, amountOf(fx));
      const whole = amountOf(fx) * (ONE + shockBonus);
      expect(deal(fx.state, fx.ctx, e, sent, { share: ONE }).dealt).toBe(whole);
      expect(sent.amount).toBe(whole);
      expect(books.asked).toEqual([[own, undefined]]);
      expect(books.written).toEqual([[own, whole]]);
    }
  });

  /** A line's Shock of half the bonus, a weapon's Rot and a line's Rot of twice it on a body: the parts of one event of `amount`. */
  const marked = (fx: WeaponFixture, e: Enemy) => {
    addRot(fireOf(fx), e, rotS);
    addRot(as(fx, Z), e, rotS, rotBonus * TWICE);
    const shockMult = ONE + shockBonus * HALF;
    const under = amountOf(fx) * (ONE + rotBonus);
    const byShock = under * (shockMult - ONE);
    const byRot = ((under + byShock) * (rotBonus * TWICE - rotBonus)) / (ONE + rotBonus);
    return { charge: { share: HALF, weapon: Y }, under, byShock, byRot, whole: amountOf(fx) * shockMult * (ONE + rotBonus * TWICE) };
  };

  it('l.859 to l.871: each ledger is asked with what the same event holds already: a line\'s own event its own amount, then the Shock\'s gain over it; a weapon\'s hit nothing, then the Shock\'s gain; and each part is written to its own', () => {
    for (const own of [X, bases[NONE]!]) {
      const fx = any();
      const e = still(fx, far, NONE);
      const m = marked(fx, e);
      const books = ledgers();
      const sent = sentOf(e, own, amountOf(fx));
      deal(fx.state, fx.ctx, e, sent, m.charge);
      const held = own === X ? m.under : NONE;
      near(books.asked, [[own, undefined], [Y, held], [Z, held + m.byShock]]);
      near(books.written, [[own, m.under], [Y, m.byShock], [Z, m.byRot]]);
      // No ledger clips it: the hit is the whole, Shock then the stronger Rot, to the last bit.
      expect(sent.amount).toBe(m.whole);
      expect(m.under + m.byShock + m.byRot).toBeCloseTo(m.whole, DIGITS);
    }
  });

  it('l.862, l.875: a line\'s own event its ledger has room for half of lands that half, and the Shock\'s gain over that half: not the whole', () => {
    const fx = any();
    const e = still(fx, far, NONE);
    const amount = amountOf(fx);
    const books = ledgers({ [X]: amount * HALF });
    const sent = sentOf(e, X, amount);
    deal(fx.state, fx.ctx, e, sent, { share: HALF, weapon: Y });
    const gain = amount * HALF * shockBonus * HALF;
    expect(sent.amount).toBeCloseTo(amount * HALF + gain, DIGITS);
    near(books.written, [[X, amount * HALF], [Y, gain]]);
  });

  it('l.865, l.866, l.875 (BALANCE-build.md l.198, "clip just the bonus and still land the underlying hit"): a line\'s Shock whose ledger has room for half its gain adds that half to a weapon\'s hit, which lands whole under it', () => {
    const fx = any();
    const e = still(fx, far, NONE);
    const amount = amountOf(fx);
    const want = amount * shockBonus * HALF;
    const books = ledgers({ [Y]: want * HALF });
    const sent = sentOf(e, bases[NONE]!, amount);
    deal(fx.state, fx.ctx, e, sent, { share: HALF, weapon: Y });
    expect(sent.amount).toBeCloseTo(amount + want * HALF, DIGITS);
    expect(sent.shockSpent).toBe(true);
    near(books.written, [[bases[NONE]!, amount], [Y, want * HALF]]);
  });

  it('l.871, l.872, l.875: a line\'s Rot whose ledger has room for half its gain adds that half to a weapon\'s hit; with room for none, the hit lands as with no Rot', () => {
    for (const share of [HALF, NONE]) {
      const fx = any();
      const e = still(fx, far, NONE);
      addRot(as(fx, Z), e, rotS, rotBonus);
      const amount = amountOf(fx);
      const want = amount * rotBonus;
      const books = ledgers({ [Z]: want * share });
      const sent = sentOf(e, bases[NONE]!, amount);
      deal(fx.state, fx.ctx, e, sent);
      expect(sent.amount).toBeCloseTo(amount + want * share, DIGITS);
      near(books.asked, [[bases[NONE]!, undefined], [Z, NONE]]);
    }
  });

  it('l.869 (BALANCE-build.md l.171): under a weapon\'s Rot that is the stronger, a line\'s Rot adds nothing and its ledger is not asked: the hit gains the weapon\'s Rot alone', () => {
    const fx = any();
    const e = still(fx, far, NONE);
    addRot(fireOf(fx), e, rotS, rotBonus * TWICE);
    addRot(as(fx, Z), e, rotS, rotBonus);
    const books = ledgers();
    const sent = sentOf(e, bases[NONE]!, amountOf(fx));
    deal(fx.state, fx.ctx, e, sent);
    expect(sent.amount).toBe(amountOf(fx) * (ONE + rotBonus * TWICE));
    expect(books.asked).toEqual([[bases[NONE]!, undefined]]);
    expect(books.written).toEqual([[bases[NONE]!, sent.amount]]);
  });

  it('l.877: a line\'s own event its ledger has no room for is not sent, nor a status\'s tick that comes to nothing; a weapon\'s hit of nothing is sent', () => {
    const fx = any();
    const e = still(fx, far, NONE);
    const books = ledgers({ [X]: NONE });
    expect(deal(fx.state, fx.ctx, e, sentOf(e, X, amountOf(fx)))).toEqual({ dealt: NONE, killed: false });
    expect(deal(fx.state, fx.ctx, e, sentOf(e, bases[NONE]!, NONE, 'status'))).toEqual({ dealt: NONE, killed: false });
    expect(fx.hits.length).toBe(NONE);
    expect(books.written).toEqual([]);
    expect(deal(fx.state, fx.ctx, e, sentOf(e, bases[NONE]!, NONE))).toEqual({ dealt: NONE, killed: false });
    expect(fx.hits.length).toBe(ONE);
  });

  it('l.885: an event the body took nothing of is written in no ledger', () => {
    const fx = any();
    const e = still(fx, far, NONE);
    e.gone = true;
    const books = ledgers();
    expect(deal(fx.state, fx.ctx, e, sentOf(e, X, amountOf(fx)), { share: HALF, weapon: Y })).toEqual({ dealt: NONE, killed: false });
    expect(books.written).toEqual([]);
  });

  it('l.886 to l.892 (frame.ts l.843, the PICK): of an event the body took half of, each part is written in its ledger by half; an event of no mark is written by what the body took', () => {
    const fx = any();
    const e = still(fx, far, NONE);
    const m = marked(fx, e);
    e.hp = m.whole * HALF;
    const books = ledgers();
    const sent = sentOf(e, X, amountOf(fx));
    expect(deal(fx.state, fx.ctx, e, sent, m.charge)).toEqual({ dealt: m.whole * HALF, killed: true });
    near(books.written, [[X, m.under * HALF], [Y, m.byShock * HALF], [Z, m.byRot * HALF]]);

    const plain = any();
    const third = amountOf(plain) * THIRD;
    const body = mortal(plain, third);
    const other = ledgers();
    deal(plain.state, plain.ctx, body, sentOf(body, X, amountOf(plain)));
    expect(other.written).toEqual([[X, third]]);
  });
});
