// THE LINES OF src/sim/weapons/cathedral_of_dawn.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A TEST
// OF ITS OWN (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a rule ...
// for the live ones write the tests that hold them, tests alone"). Tests alone: no line of src is changed.
// Found by 90 one-line changes of cathedral_of_dawn.ts l.23 to l.95, each ridden against the 15 test files that
// went red with a throw laid in the weapon's step (of 81 ridden so, each alone): 69 were caught, 21 were not.
// Fifteen of the 21 change an outcome and are held here (l.23, l.25, l.29 twice, l.48, l.49, l.57 three times,
// l.61 twice, l.62, l.74 twice, l.78); six change none as the game stands and are named in the builder's record
// with the reason of each (l.30, l.32, l.42, l.75 twice, l.85).
// The plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-build.md l.36 (Area: each length; a radius round the knight is held to the greater of
//     the row's own and a share of the window's short side).
//   game-plan/BALANCE-weapons.md l.1129 (the smoke, the star, its beams by count, step, length and width),
//     l.120 (an angle is positive to the knight's left), l.1239 (the smoke takes the stats as censer.ts, the
//     beams as saints_ray.ts), l.859 (`w_ray_length_cap_L`).
//   src/sim/contract/modules.ts l.433 to l.436 (`hitProp`: a weapon's hit that reaches a breakable prop).
//   The lead's ruling of Dec 6, 2026, 5:41 PM MT (the tell: one show in the place and shape the strike takes).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). One test lays the window by
// hand and says so. Every loop is a count. No number of the game is typed: every length, time and count is
// read from the data or from the build the game made; a setting moved in memory is put back in `finally`.
import { describe, expect, it, vi } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { dataTableNumbers, settingNumber, settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { BoxShape, DataId, Enemy, FieldModule, Tick } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT, TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'cathedral_of_dawn';
const r = fusionRow(ID);
const smokeRadius = settingNumber('f_cathedral_smoke_radius_L');
const tickS = settingNumber('f_cathedral_tick_s');
const beams = settingNumber('f_cathedral_beams');
const length = settingNumber('f_cathedral_beam_length_L');
const width = settingNumber('f_cathedral_beam_width_L');
const flashS = settingNumber('f_cathedral_beam_cooldown_s');
const step = settingNumber('f_cathedral_beam_step_deg') * DEG;

/** The test's own nudge either side of a limit, a share of a length; a half. No number of the game. */
const HAIR = 1 / 16;
const HALF = 1 / 2;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** One tick of the weapons' step; the smoke's ticks a ride of the props is ridden over. The test's own counts. */
const A_TICK = 1;
const SMOKE_TICKS = 3;
/** A prop of a test is a point: its own size reaches over no edge. The test's own. */
const POINT = 0;

/** A prop given to the field: its id, the weapon it is given under, the tick. */
interface Given { id: number; by: DataId; tick: Tick }
/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). As props_beyond_reach.test.ts. */
function fieldOf(given: Given[]): FieldModule {
  return {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      given.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
}

/**
 * The fusion alone on its row, with the field's `hitProp` noted in `given`; with `most`, in a build that holds
 * the most Area the data can give, laid as most_build.ts lays it (every rank the forge sells of up_area, the
 * Grimoire at its last rank, the build made again by the game): builtMost itself takes no module of a test.
 */
function bed(most: boolean, given: Given[] = []): WeaponFixture {
  const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
  if (!most) return fx;
  fx.state.meta.start.permanentRanks = { ...fx.state.meta.start.permanentRanks, up_area: dataTableNumbers('upgrades', 'up_area', 'Rank 1 to 5 prices').length };
  fx.state.build.relics = [{ item: 'relic_grimoire', rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} }];
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  fx.state.build.mutation = {};
  return fx;
}

/** The angle of the star's beam `b` (0 the facing), `turn` radians further to the knight's left (BALANCE-weapons.md l.120). */
const angleOf = (fx: WeaponFixture, b: number, turn = 0): number => facingAngle(fx.state) + LEFT * (b * step + turn);
/** The offset from the knight of the place `away` L from him on that angle. */
const offset = (fx: WeaponFixture, b: number, away: number, turn = 0): [number, number] => [cos(angleOf(fx, b, turn)) * away, sin(angleOf(fx, b, turn)) * away];
/** A still body half way between beam `b` and the next, whose near edge (its place less its own radius) is `edge` L from the knight. */
function between(fx: WeaponFixture, b: number, edge: number): Enemy {
  const e = still(fx, ...offset(fx, b, edge, step * HALF));
  const [dx, dy] = offset(fx, b, edge + e.hurtRadius, step * HALF);
  e.pos.x = fx.state.rider.pos.x + dx;
  e.pos.y = fx.state.rider.pos.y + dy;
  return e;
}
/** A prop that is a point, `away` L from the knight on beam `b`, `turn` radians further to his left: its id. */
function propAt(fx: WeaponFixture, b: number, away: number, turn = 0): number {
  const [dx, dy] = offset(fx, b, away, turn);
  const id = fx.state.nextId.prop++;
  fx.state.field.props.push({ id, pos: { x: fx.state.rider.pos.x + dx, y: fx.state.rider.pos.y + dy }, kind: 'standard', hp: 1, radius: POINT });
  return id;
}

const areaHits = (fx: WeaponFixture, e: Enemy): number => fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'area').length;
const directHits = (fx: WeaponFixture, e: Enemy): number => fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'direct').length;
/** The smoke's circle as the weapon lists it on the tick last run: its radius. */
function smokeShown(fx: WeaponFixture): number {
  const circles = fx.state.shapes.flatMap((s) => (s.weapon === ID && s.shape.kind === 'circle' ? [s.shape.r] : []));
  expect(circles.length).toBe(1);
  return circles[0]!;
}
interface Beam { box: BoxShape; from: Tick; until: Tick }
/** The beams the weapon lists on the tick last run, in the order it says them: a flash's (`show`) or a tell's. */
const beamsShown = (fx: WeaponFixture, phase: 'tell' | 'live'): Beam[] => fx.state.shapes.flatMap((s) => (s.weapon === ID && s.shape.kind === 'box' && s.phase === phase ? [{ box: s.shape, from: s.from, until: s.until }] : []));

/** The radius the plan holds a radius round the knight to, over the row's own (BALANCE-build.md l.36): the share of the window's short side. */
const hold = (fx: WeaponFixture): number => settingNumber('area_local_short_side_share') * Math.min(fx.state.view.base.w, fx.state.view.base.h);
/** By the test's hand: the window made smaller, both sides by one share, so that the hold lies midway between the row's smoke radius and that radius under the build. */
function windowLaid(fx: WeaponFixture): { held: number; sized: number } {
  const sized = smokeRadius * fx.state.build.derived.areaMult;
  const window = fx.state.view.base;
  const share = ((smokeRadius + sized) * HALF) / hold(fx);
  window.w *= share;
  window.h *= share;
  const held = hold(fx);
  expect(held).toBeGreaterThan(smokeRadius * (1 + HAIR));
  expect(held * (1 + HAIR)).toBeLessThan(sized);
  return { held, sized };
}

/** A setting that is one number, moved in memory for one asking and put back. */
function moved<T>(name: string, to: number, ask: () => T): T {
  const s = (settings as Record<string, Setting | undefined>)[name];
  if (!s || typeof s.value !== 'number') throw new Error(`The data holds no one number ${name}`);
  const kept = s.value;
  s.value = to;
  try {
    return ask();
  } finally {
    s.value = kept;
  }
}

describe('cathedral_of_dawn.ts, the smoke: the lines a one-line change left green (BALANCE-build.md l.36; modules.ts l.433 to l.436)', () => {
  it('BALANCE-build.md l.36 and cathedral_of_dawn.ts l.23, the most Area a build holds, with the window laid by hand so that `area_local_short_side_share` of its short side lies between the row\'s smoke radius and that radius under the build: the smoke is a radius round the knight and reaches as far as that share and no further', () => {
    const fx = bed(true);
    expect(fx.state.build.derived.areaMult).toBeGreaterThan(1);
    const { held, sized } = windowLaid(fx);
    const inside = between(fx, 0, (smokeRadius + held) * HALF);
    const past = between(fx, 1, (held + sized) * HALF);
    run(fx, A_TICK);
    expect(areaHits(fx, inside)).toBe(1);
    expect(areaHits(fx, past)).toBe(0);
  });

  it('cathedral_of_dawn.ts l.25 (contract 3, W1: the shape a weapon lists is the shape its hits take), the most Area a build holds: the circle listed for the smoke has the radius under the build, and with the window laid by hand as above the radius the share holds it to', () => {
    const plain = bed(true);
    const sized = smokeRadius * plain.state.build.derived.areaMult;
    expect(sized).toBeGreaterThan(smokeRadius * (1 + HAIR));
    expect(sized).toBeLessThanOrEqual(hold(plain));
    run(plain, A_TICK);
    expect(smokeShown(plain)).toBeCloseTo(sized, DIGITS);
    const fx = bed(true);
    const { held } = windowLaid(fx);
    run(fx, A_TICK);
    expect(smokeShown(fx)).toBeCloseTo(held, DIGITS);
  });

  it('modules.ts l.433 to l.436 and cathedral_of_dawn.ts l.29: a prop inside the smoke that no beam crosses is given to the field under the fusion\'s id on every tick of the smoke', () => {
    const given: Given[] = [];
    const fx = bed(false, given);
    const away = smokeRadius - width;
    // The premise: half way between two beams, that far out, the prop lies clear of both beams' edges.
    expect(away * sin(step * HALF)).toBeGreaterThan(width * HALF * (1 + HAIR));
    const prop = propAt(fx, 0, away, step * HALF);
    const first = fx.state.clock.tick;
    const every = fx.ctx.ticks(tickS);
    // The premise: the smoke's ticks of this ride after the first fall on no flash of the star.
    expect((SMOKE_TICKS - 1) * every).toBeLessThan(fx.ctx.ticks(flashS));
    run(fx, (SMOKE_TICKS - 1) * every + A_TICK);
    const ticks: Tick[] = [];
    for (let i = 0; i < SMOKE_TICKS; i++) ticks.push(first + i * every);
    expect(given).toEqual(ticks.map((tick) => ({ id: prop, by: ID, tick })));
  });

  it('BALANCE-build.md l.36 and cathedral_of_dawn.ts l.29, the most Area a build holds: a prop no beam crosses, further out than the row\'s smoke radius and inside that radius under the build, is given to the field on the smoke\'s tick', () => {
    const given: Given[] = [];
    const fx = bed(true, given);
    const area = fx.state.build.derived.areaMult;
    const sized = smokeRadius * area;
    expect(sized).toBeLessThanOrEqual(hold(fx));
    const away = (smokeRadius + sized) * HALF;
    expect(away).toBeGreaterThan(smokeRadius * (1 + HAIR));
    expect(away * (1 + HAIR)).toBeLessThan(sized);
    // The premise: that far out, half way between two beams, the prop lies clear of both beams' edges under the build.
    expect(away * sin(step * HALF)).toBeGreaterThan(width * area * HALF * (1 + HAIR));
    const prop = propAt(fx, 0, away, step * HALF);
    const first = fx.state.clock.tick;
    run(fx, A_TICK);
    expect(given).toEqual([{ id: prop, by: ID, tick: first }]);
  });
});

describe('cathedral_of_dawn.ts, the star: the lines a one-line change left green (BALANCE-weapons.md l.1129, l.120, l.1239; BALANCE-build.md l.36)', () => {
  it('BALANCE-build.md l.36 ("cap ... to max(authored ...") and cathedral_of_dawn.ts l.48, `w_ray_length_cap_L` moved in memory to half the row\'s beam length: a beam keeps the row\'s own length, and a foe on it past the moved cap is crossed', () => {
    const cap = length * HALF;
    const hits = moved('w_ray_length_cap_L', cap, () => {
      const fx = bed(false);
      const foe = still(fx, ...offset(fx, 1, (cap + length) * HALF));
      // The premise: the foe's own edge lies past the moved cap and its middle short of the row's length.
      expect((cap + length) * HALF - foe.hurtRadius).toBeGreaterThan(cap * (1 + HAIR));
      run(fx, A_TICK);
      const shown = beamsShown(fx, 'live');
      expect(shown.length).toBe(beams);
      for (const b of shown) expect(Math.hypot(b.box.hx, b.box.hy) / HALF).toBeCloseTo(length, DIGITS);
      return directHits(fx, foe);
    });
    expect(hits).toBe(1);
  });

  it('BALANCE-weapons.md l.1239 ("as the Saint\'s Ray"), l.871 ("length and width") and cathedral_of_dawn.ts l.49, the most Area a build holds: a foe beside a beam whose near edge lies past half the row\'s width and inside half that width under the build is crossed', () => {
    const fx = bed(true);
    const area = fx.state.build.derived.areaMult;
    expect(area).toBeGreaterThan(1 + HAIR);
    // Past the smoke under the build, on beam 1; then set aside, to the beam's left, by the test's hand.
    const away = (smokeRadius * area + Math.min(length * area, settingNumber('w_ray_length_cap_L'))) * HALF;
    const foe = still(fx, ...offset(fx, 1, away));
    const aside = (width * HALF + width * area * HALF) * HALF + foe.hurtRadius;
    const a = angleOf(fx, 1);
    foe.pos.x += -sin(a) * aside;
    foe.pos.y += cos(a) * aside;
    // The premise: beside beam 1 it lies on no other beam: further from the next beam's middle line than from this one's.
    expect(away * sin(step) - aside).toBeGreaterThan(aside);
    run(fx, A_TICK);
    expect(directHits(fx, foe)).toBe(1);
  });

  it('BALANCE-weapons.md l.1129 ("one on the facing and then every 60 deg"), l.120 ("positive to the knight\'s left") and cathedral_of_dawn.ts l.61: the beams of a flash are listed by their count, the first along the facing, each the row\'s step further to the knight\'s left than the one before', () => {
    const fx = bed(false);
    run(fx, A_TICK);
    const shown = beamsShown(fx, 'live');
    expect(shown.length).toBe(beams);
    for (let b = 0; b < beams; b++) {
      const a = angleOf(fx, b);
      expect(shown[b]!.box.hx, `beam ${b}`).toBeCloseTo(cos(a) * length * HALF, DIGITS);
      expect(shown[b]!.box.hy, `beam ${b}`).toBeCloseTo(sin(a) * length * HALF, DIGITS);
    }
  });

  it('BALANCE-weapons.md l.1129 (the beams\' width) and cathedral_of_dawn.ts l.62: every beam of a flash is listed half the row\'s width to each side of its middle line, and with the most Area a build holds half that width under the build', () => {
    const plain = bed(false);
    run(plain, A_TICK);
    const shown = beamsShown(plain, 'live');
    expect(shown.length).toBe(beams);
    for (const b of shown) expect(b.box.w).toBeCloseTo(width * HALF, DIGITS);
    const fx = bed(true);
    run(fx, A_TICK);
    const wide = beamsShown(fx, 'live');
    expect(wide.length).toBe(beams);
    for (const b of wide) expect(b.box.w).toBeCloseTo(width * fx.state.build.derived.areaMult * HALF, DIGITS);
  });

  it('BALANCE-weapons.md l.1129, l.120 and cathedral_of_dawn.ts l.57, `f_cathedral_beams` moved in memory to half the row\'s count, a fan that is no whole star: a foe on the beam one step to the knight\'s LEFT of the facing is crossed; a foe as far to his right, and a foe one step past the last beam, are not', () => {
    const few = beams * HALF;
    expect(Number.isInteger(few)).toBe(true);
    expect(few).toBeGreaterThan(1);
    // The premise: the fan and its mirror share the facing's beam alone, and one step past the last beam lies no beam.
    expect(few * step).toBeLessThan(TURN * (1 - HAIR));
    const hits = moved('f_cathedral_beams', few, () => {
      const fx = bed(false);
      const away = (smokeRadius + length) * HALF;
      const left = still(fx, ...offset(fx, 1, away));
      const right = still(fx, ...offset(fx, -1, away));
      const past = still(fx, ...offset(fx, few, away));
      // The premise: a body on one beam's middle line lies clear of the beam a step from it.
      expect(away * Math.abs(sin(step)) - left.hurtRadius).toBeGreaterThan(width * HALF * (1 + HAIR));
      run(fx, A_TICK);
      expect(beamsShown(fx, 'live').length).toBe(few);
      return [directHits(fx, left), directHits(fx, right), directHits(fx, past)];
    });
    expect(hits).toEqual([1, 0, 0]);
  });

  it('modules.ts l.433 to l.436 and cathedral_of_dawn.ts l.78: a prop on a beam past the smoke is given to the field under the fusion\'s id on the tick of a flash, and on no tick between two flashes', () => {
    const given: Given[] = [];
    const fx = bed(false, given);
    const prop = propAt(fx, 1, (smokeRadius + length) * HALF);
    const first = fx.state.clock.tick;
    const every = fx.ctx.ticks(flashS);
    run(fx, every);
    expect(given).toEqual([{ id: prop, by: ID, tick: first }]);
    run(fx, A_TICK);
    expect(given).toEqual([{ id: prop, by: ID, tick: first }, { id: prop, by: ID, tick: first + every }]);
  });

  it('the lead\'s ruling of Dec 6, 2026, 5:41 PM MT and cathedral_of_dawn.ts l.74, `w_ray_windup_s` moved in memory to twice the row\'s flash cooldown: the tell of the next flash stands from the tick after the flash before it and never from sooner, on every tick up to the one before the next flash', () => {
    moved('w_ray_windup_s', flashS + flashS, () => {
      const fx = bed(false);
      const first = fx.state.clock.tick;
      const every = fx.ctx.ticks(flashS);
      // The flash's own tick lists no tell.
      run(fx, A_TICK);
      expect(beamsShown(fx, 'live').length).toBe(beams);
      expect(beamsShown(fx, 'tell').length).toBe(0);
      for (let t = first + A_TICK; t < first + every; t++) {
        run(fx, A_TICK);
        const tells = beamsShown(fx, 'tell');
        expect(tells.length, `tick ${t}`).toBe(beams);
        for (const b of tells) {
          expect(b.from, `tick ${t}`).toBe(first + A_TICK);
          expect(b.until, `tick ${t}`).toBe(first + every - A_TICK);
        }
      }
      run(fx, A_TICK);
      expect(beamsShown(fx, 'live').length).toBe(beams);
      expect(beamsShown(fx, 'tell').length).toBe(0);
    });
  });
});
