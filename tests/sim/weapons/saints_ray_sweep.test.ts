// THE LINES OF src/sim/weapons/saints_ray.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A TEST OF ITS
// OWN (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a rule ... for the
// live ones write the tests that hold them, tests alone"). Tests alone: no line of src is changed.
// Found by 129 one-line changes of saints_ray.ts l.31 to l.115, each ridden against the 22 test files that run
// the weapon's step or `inBeam`: 94 were caught, 35 were not. 24 of them change an outcome and are held
// here; the others change none as the contract and the data stand and are named in the builder's record.
// The plan and the contract by file and line (the words stand there):
//   game-plan/BALANCE-weapons.md l.79 (`weapon_anim_scale_rule`), l.139 (the Ray's timing), l.846 (the beam and
//     its circle), l.858 (`w_ray_width_L`), l.859 (`w_ray_length_cap_L`), l.871 (what attack speed shortens).
//   src/sim/contract/state.ts l.465 (`shapeBox`: a box of its middle, its half-length vector and its half
//     width `w`); src/sim/contract/types.ts l.577 to l.590 (`WeaponShape`).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks. No number of the game is typed: every time, length and count is read
// from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { cos, hypot, sin } from '../../../src/core/math';
import { settingNumber, settings } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { CLOCKWISE, stubField } from '../../../src/sim/contract/index';
import type { DataId, Enemy, FieldModule, SimEvent, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { inBeam } from '../../../src/sim/weapons/saints_ray';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'saints_ray';
const rows = checkRows(ID);

/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
const HALF = 1 / 2;
/** The angle of the beam `inBeam` is asked of: along the field's width, where a place along it is its x. The test's own. */
const AXIS = 0;
/** The share of the circle's time a short period is made: the test's own probe (under 1, so the rule scales). */
const SHORT = 1 / 2;
/** The bodies of a ring round the knight: the field's own count, no number of the game. */
const RING = 24;
/** A share of the ring's step the ring stands off his facing by: no body stands on a line a beam starts on. */
const OFF = (Math.sqrt(5) - 1) / 2;
/** A prop that is a point: its own size reaches over no edge. The test's own. */
const POINT = 0;

const cooldown = (r: CheckRow): number => rowSetting('w_ray_cooldown_s', r);
const sweep = (r: CheckRow): number => rowSetting('w_ray_sweep_s', r);
const length = (r: CheckRow): number => rowSetting('w_ray_length_L', r);
const beams = (r: CheckRow): number => rowSetting('w_ray_beams', r);
const windup = settingNumber('w_ray_windup_s');
const width = settingNumber('w_ray_width_L');
const cap = settingNumber('w_ray_length_cap_L');
const mostArea = settingNumber('area_mult_cap');
const floor = settingNumber('cooldown_min_s');

/** The sizes the plan gives a weapon hit radius (game-plan/BALANCE-feel.md l.488 to l.502): the rows `enemy_<size>_hurt_radius_L`. */
const HURT = /^enemy_([a-z]+)_hurt_radius_L$/;
const hurtRows = (Object.keys(settings) as SettingName[]).filter((name) => HURT.test(name));

type Box = Extract<WeaponShape['shape'], { kind: 'box' }>;
const boxes = (fx: WeaponFixture, phase: WeaponShape['phase']): (WeaponShape & { shape: Box })[] =>
  fx.state.shapes.filter((s): s is WeaponShape & { shape: Box } => s.weapon === ID && s.phase === phase && s.shape.kind === 'box');
/** The length of a box along its middle line: twice its half-length vector. */
const long = (b: Box): number => hypot(b.hx + b.hx, b.hy + b.hy);
/** The first tick the body was hit; -1 where it never was. */
const firstHit = (fx: WeaponFixture, body: Enemy): number => fx.hits.find((h) => h.enemyId === body.id)?.tick ?? -1;

/** A still body at a distance from the knight, at a turn clockwise from his way forward (a share of a full turn). */
function at(fx: WeaponFixture, far: number, turn: number): Enemy {
  const a = facingAngle(fx.state) + CLOCKWISE * turn * TURN;
  return still(fx, cos(a) * far, sin(a) * far);
}

/** The plan's l.79 written out: the scale of an attack's times at a period, against the time the attack ends. */
const scaleOf = (period: number, endS: number): number => (period < endS ? period / endS : 1);
/** The attack rate that makes the row's period the SHORT share of its circle's time, and that period (BALANCE-build.md l.35). */
function short(r: CheckRow): { rate: number; period: number; scale: number } {
  const rate = cooldown(r) / (sweep(r) * SHORT);
  const period = Math.max(floor, cooldown(r) / rate);
  return { rate, period, scale: scaleOf(period, sweep(r)) };
}

describe('saints_ray.ts l.33: `inBeam`, the strip a beam is (read also by cathedral_of_dawn.ts l.57)', () => {
  const r = rows[0]!;
  const root: Vec = { x: 0, y: 0 };
  const half = width * HALF;
  const body = (x: number, y: number, hurtRadius: number) => ({ pos: { x, y }, hurtRadius });
  const ask = (x: number, y: number, hurt: number): boolean => inBeam(body(x, y, hurt), root, AXIS, length(r), half);

  it('the bed: the plan names sizes with a weapon hit radius, and along the test\'s axis a place\'s x is its way along the beam', () => {
    expect(hurtRows.length).toBeGreaterThan(0);
    for (const name of hurtRows) expect(settingNumber(name), name).toBeGreaterThan(0);
    expect(cos(AXIS)).toBe(1);
    expect(sin(AXIS)).toBe(0);
    expect(HAIR).toBeLessThan(1);
  });

  for (const name of hurtRows) {
    const hurt = settingNumber(name);

    it(`${name}, l.33 \`along >= -e.hurtRadius\`: a body BEHIND the beam's root is met while its hurt circle reaches the root, and not from farther back`, () => {
      expect(ask(-hurt * (1 - HAIR), 0, hurt)).toBe(true);
      expect(ask(-hurt * (1 + HAIR), 0, hurt)).toBe(false);
    });

    it(`${name}, l.33 \`>=\`: a body whose hurt circle only touches the root from behind is met (PICK AL22, as built)`, () => {
      expect(ask(-hurt, 0, hurt)).toBe(true);
    });

    it(`${name}, l.33 \`along <= length + e.hurtRadius\`: a body PAST the beam's far end is met while its hurt circle reaches the end, and not from farther out`, () => {
      expect(ask(length(r) + hurt * (1 - HAIR), 0, hurt)).toBe(true);
      expect(ask(length(r) + hurt * (1 + HAIR), 0, hurt)).toBe(false);
    });

    it(`${name}, l.33 \`<=\` of the length: a body whose hurt circle only touches the far end is met (PICK AL22, as built)`, () => {
      expect(ask(length(r) + hurt, 0, hurt)).toBe(true);
    });

    it(`${name}, l.33 \`<=\` of the half width: a body whose hurt circle only touches the beam's side is met, on either side (PICK AL22, as built)`, () => {
      expect(ask(length(r) * HALF, half + hurt, hurt)).toBe(true);
      expect(ask(length(r) * HALF, -(half + hurt), hurt)).toBe(true);
      expect(ask(length(r) * HALF, (half + hurt) * (1 + HAIR), hurt)).toBe(false);
    });
  }
});

describe('saints_ray.ts l.44, l.46: a period shorter than the circle scales the wind-up and the circle (BALANCE-weapons.md l.79, l.871)', () => {
  it('the bed: the short period is under every row\'s circle and over the floor of a period, and the scaled wind-up is whole ticks fewer', () => {
    expect(SHORT).toBeLessThan(1);
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const s = short(r);
      expect(s.period, r.label).toBeGreaterThan(floor);
      expect(s.period, r.label).toBeLessThan(sweep(r));
      expect(s.scale, r.label).toBeLessThan(1);
      expect(fx.ctx.ticks(windup * s.scale), r.label).toBeLessThan(fx.ctx.ticks(windup));
      expect(fx.ctx.ticks(sweep(r) * s.scale), r.label).toBeLessThan(fx.ctx.ticks(sweep(r)));
    }
  });

  for (const r of rows) {
    it(`${r.label}, l.44 \`animScale(periodS(f, cooldown), sweepS)\` and l.46 \`num('w_ray_windup_s') * scale\`: at a period of ${SHORT} of the circle's time the beam appears, and hits a foe ahead, after the wind-up times period / circle`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const s = short(r);
      fx.state.build.derived.attackRateMult = s.rate;
      const ahead = at(fx, length(r) * HALF, 0);
      const appears = fx.ctx.ticks(windup * s.scale);
      run(fx, appears);
      // Every tick of the scaled wind-up is a tell's; no beam stands yet and nothing has landed.
      expect(fx.hits.length).toBe(0);
      expect(boxes(fx, 'live').length).toBe(0);
      expect(boxes(fx, 'tell').length).toBe(beams(r));
      run(fx, 1);
      expect(firstHit(fx, ahead)).toBe(appears);
      expect(boxes(fx, 'live').map((b) => b.from)).toEqual(Array.from({ length: beams(r) }, () => appears));
    });

    it(`${r.label}, l.44, l.46 \`f.ctx.ticks(sweepS * scale)\` and l.92 \`until: s.from + s.ticks - 1\`: at that period the beam's whole circle takes the circle's time times period / circle: its shape's last tick, and the last tick it is listed`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const s = short(r);
      fx.state.build.derived.attackRateMult = s.rate;
      const appears = fx.ctx.ticks(windup * s.scale);
      const circle = fx.ctx.ticks(sweep(r) * s.scale);
      const last = appears + circle - 1;
      run(fx, appears + 1);
      const first = boxes(fx, 'live').filter((b) => b.from === appears);
      expect(first.length).toBe(beams(r));
      for (const b of first) expect(b.until).toBe(last);
      run(fx, circle - 1);
      // On its last tick the cast's beams are listed; a tick later they are not.
      expect(fx.state.clock.tick - 1).toBe(last);
      expect(boxes(fx, 'live').filter((b) => b.from === appears).length).toBe(beams(r));
      run(fx, 1);
      expect(boxes(fx, 'live').filter((b) => b.from === appears).length).toBe(0);
    });
  }
});

describe('saints_ray.ts l.54: the length under Area is held to the Ray\'s cap (BALANCE-weapons.md l.859)', () => {
  it('the bed: with the most Area every row\'s length would pass the cap, and no row\'s own length is over the cap (red the day the data moves: l.54\'s `Math.max(authored, ...)` is then owed a test)', () => {
    for (const r of rows) {
      expect(length(r) * mostArea, r.label).toBeGreaterThan(cap);
      expect(length(r), r.label).toBeLessThanOrEqual(cap);
    }
  });

  for (const r of rows) {
    it(`${r.label}, l.54 \`Math.min(sized(f, authored), ...)\`: with the most Area the beam told to the scene is the cap long, and a foe between the cap and the length Area alone would give is not hit`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mostArea;
      const between = at(fx, (cap + length(r) * mostArea) * HALF, HALF * HALF);
      const inside = at(fx, (length(r) + cap) * HALF, HALF * HALF);
      expect(between.hurtRadius).toBe(0);
      run(fx, fx.ctx.ticks(windup) + 1);
      const live = boxes(fx, 'live');
      expect(live.length).toBe(beams(r));
      for (const b of live) expect(long(b.shape)).toBeCloseTo(cap, DIGITS);
      run(fx, fx.ctx.ticks(cooldown(r)) - fx.ctx.ticks(windup) - 1);
      expect(firstHit(fx, inside)).toBeGreaterThanOrEqual(0);
      expect(firstHit(fx, between)).toBe(-1);
    });
  }
});

describe('saints_ray.ts l.55: Area scales the beam\'s width (BALANCE-weapons.md l.858)', () => {
  it('the bed: the most Area is over 1, so a place stands between half the plain width and half the scaled width', () => {
    expect(mostArea).toBeGreaterThan(1);
    expect(width).toBeGreaterThan(0);
  });

  for (const r of rows) {
    it(`${r.label}, l.55 \`sized(f, num('w_ray_width_L')) / 2\`: with the most Area the beam told to the scene is half the width times Area to each side, and a foe beside the beam where it appears, past half the plain width and inside half the scaled, is hit on the tick it appears`, () => {
      const beside = (fx: WeaponFixture): Enemy => {
        const d = forward(fx);
        // The side the beam turns away from (tests/data/ray-beam-width.test.ts l.63): against the clock.
        const side = { x: CLOCKWISE * d.y, y: -CLOCKWISE * d.x };
        const across = (width * HALF + width * mostArea * HALF) * HALF;
        return still(fx, d.x * length(r) * HALF + side.x * across, d.y * length(r) * HALF + side.y * across);
      };
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mostArea;
      const foe = beside(fx);
      expect(foe.hurtRadius).toBe(0);
      const appears = fx.ctx.ticks(windup);
      run(fx, appears + 1);
      const live = boxes(fx, 'live');
      expect(live.length).toBe(beams(r));
      for (const b of live) expect(b.shape.w).toBeCloseTo(width * mostArea * HALF, DIGITS);
      expect(firstHit(fx, foe)).toBe(appears);
      // The spot tells the two widths apart: with no Area the same foe is not under the beam on that tick.
      const plain = weaponFixture(ID, r.rank, r.form);
      const out = beside(plain);
      run(plain, appears + 1);
      for (const b of boxes(plain, 'live')) expect(b.shape.w).toBeCloseTo(width * HALF, DIGITS);
      expect(firstHit(plain, out)).not.toBe(appears);
    });
  }
});

describe('saints_ray.ts l.92: the beam told to the scene (contract 3, W1; src/sim/contract/types.ts l.577 to l.590)', () => {
  /** The live box of the list whose half-length vector lies nearest a wanted one. */
  const nearest = (live: (WeaponShape & { shape: Box })[], hx: number, hy: number): WeaponShape & { shape: Box } =>
    live.reduce((best, b) => (hypot(b.shape.hx - hx, b.shape.hy - hy) < hypot(best.shape.hx - hx, best.shape.hy - hy) ? b : best));

  for (const r of rows) {
    it(`${r.label}, l.92 \`cos(after + turn) * length\`: on every tick of a circle each beam's shape runs from the knight to where that beam stands at the END of the tick's turn, the beams a full turn / the count of beams apart`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const appears = fx.ctx.ticks(windup);
      const circle = fx.ctx.ticks(sweep(r));
      const start = facingAngle(fx.state);
      const me = { x: fx.state.rider.pos.x, y: fx.state.rider.pos.y };
      run(fx, appears);
      for (let turned = 1; turned <= circle; turned++) {
        run(fx, 1);
        const live = boxes(fx, 'live');
        expect(live.length, `after ${turned} turns`).toBe(beams(r));
        for (let b = 0; b < beams(r); b++) {
          const a = start + (CLOCKWISE * TURN * turned) / circle + (b * TURN) / beams(r);
          const hx = cos(a) * length(r) * HALF;
          const hy = sin(a) * length(r) * HALF;
          const box = nearest(live, hx, hy).shape;
          expect(box.hx, `beam ${b} after ${turned} turns`).toBeCloseTo(hx, DIGITS);
          expect(box.hy, `beam ${b} after ${turned} turns`).toBeCloseTo(hy, DIGITS);
          // Its long side's middle line starts at the knight.
          expect(box.x - box.hx).toBeCloseTo(me.x, DIGITS);
          expect(box.y - box.hy).toBeCloseTo(me.y, DIGITS);
        }
      }
    });

    it(`${r.label}, l.92 \`beam\${b}@\${s.from}\`: at a period of ${SHORT} of the circle's time, where a cast's beam appears on the tick after the last tick of the beam before it, it is a shape of its own (src/sim/weapons/frame.ts, \`writeShapes\`: a name said on the next tick keeps its id): none of its ids is an id of the cast before`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const s = short(r);
      fx.state.build.derived.attackRateMult = s.rate;
      const appears = fx.ctx.ticks(windup * s.scale);
      const circle = fx.ctx.ticks(sweep(r) * s.scale);
      run(fx, appears + circle);
      const first = boxes(fx, 'live');
      expect(first.length).toBe(beams(r));
      for (const b of first) expect(b.from).toBe(appears);
      run(fx, 1);
      // The bed bites: the next cast's beams stand on the very next tick, and the first cast's no more.
      const second = boxes(fx, 'live');
      expect(second.length).toBe(beams(r));
      for (const b of second) expect(b.from).toBe(appears + circle);
      const ids = new Set(first.map((b) => b.id));
      expect(second.filter((b) => ids.has(b.id))).toEqual([]);
    });
  }
});

describe('saints_ray.ts l.83, l.86, l.87, l.93: a beam hits what it crosses on this tick\'s turn, from where it stood to where it stands (BALANCE-weapons.md l.139, l.846)', () => {
  it('the bed: the build of the bed has no Area, and the floor of a period is under every row\'s circle', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      expect(fx.state.build.derived.areaMult, r.label).toBe(1);
      expect(floor, r.label).toBeLessThan(sweep(r));
    }
  });

  for (const r of rows) {
    it(`${r.label}, l.83 \`before\`: on the last tick of a circle a body laid BEHIND where the beam stood, past the beam's own half width, is not hit on that tick; one laid as far AHEAD of where it stood is`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const s = short(r);
      fx.state.build.derived.attackRateMult = s.rate;
      const appears = fx.ctx.ticks(windup * s.scale);
      const circle = fx.ctx.ticks(sweep(r) * s.scale);
      // The last turn of the circle begins where the beam stood after all its turns but one.
      const turns = circle - 1;
      const stood = (TURN * turns) / circle;
      const far = length(r) * (1 - HAIR);
      // The angle the beam's own strip reaches to its side at that distance, and the angle the test stands off by:
      // between it and one turn of a circle of one tick more, which is under one turn of this circle.
      const strip = Math.asin((width * HALF) / far);
      const most = stood - (TURN * turns) / (circle + 1);
      expect(most).toBeGreaterThan(strip);
      expect(most).toBeLessThan(TURN / circle);
      const off = (strip + most) * HALF;
      const start = facingAngle(fx.state);
      run(fx, appears + turns);
      const place = (turn: number): Enemy => {
        const a = start + CLOCKWISE * turn;
        return still(fx, cos(a) * far, sin(a) * far);
      };
      const behind = place(stood - off);
      const ahead = place(stood + off);
      run(fx, 1);
      const last = appears + turns;
      expect(fx.state.clock.tick - 1).toBe(last);
      expect(firstHit(fx, ahead)).toBe(last);
      expect(fx.hits.filter((h) => h.enemyId === behind.id && h.tick === last)).toEqual([]);
    });

    it(`${r.label}, l.86 \`lo\`, l.87 \`hi\`, l.93 \`inSector(body, at.x, at.y, length, lo + turn, hi + turn)\`: at a period at the floor, where one tick's turn is wider than the beam, every body of a ring at half the length is hit once a beam in the circle: none between where the beam stood and where it stands is skipped`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // A rate laid by hand past every build: the period at `cooldown_min_s` (BALANCE-build.md l.35).
      fx.state.build.derived.attackRateMult = cooldown(r) / floor;
      const scale = scaleOf(floor, sweep(r));
      const appears = fx.ctx.ticks(windup * scale);
      const circle = fx.ctx.ticks(sweep(r) * scale);
      const far = length(r) * HALF;
      // The bed bites: one tick's turn is wider than the two strips, where it stood and where it stands, reach at that distance.
      expect(TURN / circle).toBeGreaterThan((1 + 1) * Math.asin((width * HALF) / far));
      const ring: Enemy[] = [];
      for (let i = 0; i < RING; i++) ring.push(at(fx, far, (i + OFF) / RING));
      run(fx, appears + circle);
      for (const body of ring) {
        const hits = fx.hits.filter((h) => h.enemyId === body.id && h.tick >= appears && h.tick < appears + circle);
        expect(hits.length, `the body ${ring.indexOf(body)} of the ring`).toBe(beams(r));
      }
    });
  }
});

describe('saints_ray.ts l.94: a prop a beam crosses (src/sim/contract/modules.ts l.433 to l.437)', () => {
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
  /** A prop that is a point on the knight's way forward, `far` from him. */
  function prop(fx: WeaponFixture, far: number): number {
    const me = fx.state.rider.pos;
    const a = facingAngle(fx.state);
    const id = fx.state.nextId.prop++;
    fx.state.field.props.push({ id, pos: { x: me.x + cos(a) * far, y: me.y + sin(a) * far }, kind: 'standard', hp: 1, radius: POINT });
    return id;
  }

  for (const r of rows) {
    it(`${r.label}, l.94 \`strikeProps(f, reaches)\`: a prop that is a point on his way forward at half the length is given to the field under the weapon once on the tick the beam appears, and not in the wind-up; one a hair past the length is given on no tick of the circle`, () => {
      const given: Given[] = [];
      const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
      const inside = prop(fx, length(r) * HALF);
      const outside = prop(fx, length(r) * (1 + HAIR));
      const appears = fx.ctx.ticks(windup);
      const circle = fx.ctx.ticks(sweep(r));
      run(fx, appears);
      expect(given).toEqual([]);
      run(fx, 1);
      expect(given.filter((g) => g.id === inside)).toEqual([{ id: inside, by: ID, tick: appears }]);
      run(fx, circle - 1);
      expect(fx.state.clock.tick).toBe(appears + circle);
      expect(given.filter((g) => g.id === outside)).toEqual([]);
    });
  }
});

describe('saints_ray.ts l.109: the beat `end` of a circle and its `last` (game-plan/SOUND.md l.326; contract 3, V8)', () => {
  type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
  /** The beats `end` the weapon said since the events were last taken: the tick and the word `last` of each. */
  const ends = (fx: WeaponFixture): { tick: number; last: boolean | undefined; pos: Vec }[] =>
    fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === ID && e.beat === 'end').map((e) => ({ tick: e.tick, last: e.last, pos: e.pos }));

  for (const r of rows) {
    it(`${r.label}, l.109 \`kept.length === 0\`: at the row's own period, where the circle is done before the next cast, its one \`end\` on its last tick says \`last\` true; at a period of ${SHORT} of the circle's time, where the next cast is winding up as the circle ends, it says \`last\` false`, () => {
      const alone = weaponFixture(ID, r.rank, r.form);
      const appears = alone.ctx.ticks(windup);
      const circle = alone.ctx.ticks(sweep(r));
      // The bed: the row's circle is done before its next cast.
      expect(alone.ctx.ticks(cooldown(r))).toBeGreaterThan(appears + circle);
      alone.ctx.takeEvents();
      run(alone, appears + circle);
      expect(ends(alone).map((e) => ({ tick: e.tick, last: e.last }))).toEqual([{ tick: appears + circle - 1, last: true }]);

      const fx = weaponFixture(ID, r.rank, r.form);
      const s = short(r);
      fx.state.build.derived.attackRateMult = s.rate;
      const soon = fx.ctx.ticks(windup * s.scale);
      const round = fx.ctx.ticks(sweep(r) * s.scale);
      // The bed bites: the next cast starts on or before the circle's last tick, and its beam is not yet out.
      expect(fx.ctx.ticks(s.period)).toBeLessThanOrEqual(soon + round - 1);
      expect(fx.ctx.ticks(s.period) + soon).toBeGreaterThan(soon + round - 1);
      fx.ctx.takeEvents();
      run(fx, soon + round);
      expect(ends(fx).map((e) => ({ tick: e.tick, last: e.last }))).toEqual([{ tick: soon + round - 1, last: false }]);
    });

    it(`${r.label}, l.109 \`beat(f, 'end', at, ...)\`: the \`end\` of a circle is said at the knight's place, where he stands off the field's own middle`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // The knight laid by the test's hand off the place the bed gives him, by the row's own length: the bed bites.
      const me = fx.state.rider.pos;
      me.x += length(r);
      me.y += length(r) * HALF;
      expect(me.x).not.toBe(0);
      expect(me.y).not.toBe(0);
      fx.ctx.takeEvents();
      run(fx, fx.ctx.ticks(windup) + fx.ctx.ticks(sweep(r)));
      expect(ends(fx).map((e) => e.pos)).toEqual([{ x: me.x, y: me.y }]);
    });
  }
});
