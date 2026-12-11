// greatsword.ts l.107 (`strikeProps(f, (b) => inSector(b, at.x, at.y, radius, lo, hi))`): THE PROPS A CUT GIVES
// THE FIELD ARE THOSE INSIDE THAT CUT, ON THE TICKS OF ITS OWN WINDOW.
//
// WHY THIS FILE: a probe of 59 hand-made changes of src/sim/weapons/greatsword.ts, each put back
// (work/reports/weapons_builder.md, the section of this file). With `lo, hi` of l.107 changed to
// `lo, lo + TURN` (every prop within reach given by every cut, whatever its side) no test of this folder
// went red: tests/sim/weapons/revision.test.ts lays its props ahead of the knight only.
//
// THE CLAUSES:
//  - src/sim/contract/modules.ts l.433 to l.436 (`hitProp`): "a weapon's hit reached a breakable prop (by its
//    id in state.field.props; the weapon tests its own shape against the prop's pos and radius) ... `by` is the
//    weapon's data id."
//  - game-plan/BALANCE-weapons.md l.124: "Cut 1 (left side) sweeps from (arc minus 10) deg left of facing to
//    10 deg right ...; cut 2 (right side) mirrors it"; the evolved row's third cut, "a full circle"; each cut's
//    window ("hit from ... to ... s"); angles "positive to the knight's left" (l.120).
//  - game-plan/SOUND.md l.1472 (P013): "A weapon breaks a prop".
//
// WHAT IS HELD, one clause a test, on every row of the plan's check (ranks 1 to 5 and the evolved row):
//  1. on every tick of a side cut's window the field is given the props inside that cut's two edges and the
//     row's radius, under the weapon's id, and no other prop;
//  2. on every tick of the circle's window (the evolved row) the field is given every prop inside the row's
//     radius, whatever its angle, and none beyond it;
//  3. on a tick of no cut's window (a wind-up, the rest of the period) the field is given no prop.
//
// The bed stands on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks. No number of the game is typed: every angle, length and time is read
// from the data. The field is the contract's stub with `hitProp` noted: the prop stays, so a cut gives it on
// every tick it reaches it.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber, settings } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { DataId, FieldModule } from '../../../src/sim/contract/index';
import { DEG, LEFT, TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting, run, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'greatsword';
const rows = checkRows(ID);
/** The attacks a ride is watched for: the first, and the one a period after it. The test's own count. */
const ATTACKS = 2;
/** The test's own placing: the middle of a length or of an angle. No number of the game. */
const half = (whole: number) => whole / 2;
/** A prop of this bed is a point, so that an edge is the cut's own and no size of a prop reaches over it. The test's own. */
const POINT = 0;

const cooldown = (r: CheckRow) => rowSetting('w_greatsword_cooldown_s', r);
const reach = (r: CheckRow) => rowSetting('w_greatsword_radius_L', r);
const arc = (r: CheckRow) => rowSetting('w_greatsword_arc_deg', r) * DEG;
const sideCuts = settingNumber('w_greatsword_cuts');
const circleOf = (r: CheckRow) => (r.form === 'evolved' && settings['w_greatsword_circle_cut_evolved'].value === true ? 1 : 0);
const cutsOf = (r: CheckRow) => sideCuts + circleOf(r);

/** The window of cut `i` (from 0) at its authored length, in seconds from the attack's start (l.124). */
const WINDOWS = [
  ['w_greatsword_cut1_hit_from_s', 'w_greatsword_cut1_hit_to_s'],
  ['w_greatsword_cut2_hit_from_s', 'w_greatsword_cut2_hit_to_s'],
  ['w_greatsword_cut3_hit_from_s', 'w_greatsword_cut3_hit_to_s'],
] as const;
const windowOf = (i: number): [number, number] => [proseNumber(WINDOWS[i]![0]), proseNumber(WINDOWS[i]![1])];
/** The attack's end at its authored length: the side cuts' own, or the circle's where the row has it (l.124). */
const endOf = (r: CheckRow) => (circleOf(r) ? proseNumber('w_greatsword_cut3_end_s') : settingNumber('w_greatsword_anim_s'));
/** How far cut 1 reaches past the facing to the right, and how far short of its arc to the left (l.124), in the state's unit. */
const toRight = proseNumber('w_greatsword_cut1_to_right_deg') * DEG;
const arcMinus = proseNumber('w_greatsword_cut1_arc_minus_deg') * DEG;

/** The period of a row at an attack rate, in seconds (BALANCE-build.md l.35). */
const periodOf = (r: CheckRow, rate: number) => Math.max(settingNumber('cooldown_min_s'), cooldown(r) / rate);
/** The plan's scale of a row's attack at an attack rate (BALANCE-weapons.md l.79). */
function scaleOf(r: CheckRow, rate: number): number {
  const period = periodOf(r, rate);
  const end = endOf(r);
  return period < end ? period / end : 1;
}

/** A prop of the bed: where it lies by the plan's angle from the facing (positive to the knight's left, l.120) and how far from the knight. */
interface Laid { id: number; name: string; angle: number; far: number }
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

/** Whether the plan's angle `a` lies inside side cut `i` (from 0): cut 1 by l.124, cut 2 its mirror; the angle is taken into the half turn either side of the facing. */
function inSide(r: CheckRow, i: number, a: number): boolean {
  const side = i % 2 === 0 ? 1 : -1;
  const own = (((a * side) % TURN) + TURN + half(TURN)) % TURN - half(TURN);
  return own >= -toRight && own <= arc(r) - arcMinus;
}

/**
 * The bed of a row: the greatsword alone, no foe, and six props, each a point. Four stand inside the row's
 * radius (three quarters of it: nearer the edge than the middle): in the middle of cut 1's own side past the
 * crossing, in the middle of cut 2's, on the facing (in the crossing) and behind the knight. Two stand as far
 * again past the radius as the middle is short of it: on cut 1's own side and behind the knight.
 */
function bed(r: CheckRow): { fx: WeaponFixture; given: Given[]; props: Laid[] } {
  const given: Given[] = [];
  const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
  const props: Laid[] = [];
  const lay = (name: string, angle: number, far: number): void => {
    const turned = facingAngle(fx.state) + angle * LEFT;
    const id = fx.state.nextId.prop++;
    fx.state.field.props.push({ id, pos: { x: fx.state.rider.pos.x + Math.cos(turned) * far, y: fx.state.rider.pos.y + Math.sin(turned) * far }, kind: 'standard', hp: 1, radius: POINT });
    props.push({ id, name, angle, far });
  };
  const ownSide = half(toRight + arc(r) - arcMinus);
  const inside = reach(r) - half(half(reach(r)));
  const beyond = reach(r) + half(reach(r));
  lay('on cut 1\'s side', ownSide, inside);
  lay('on cut 2\'s side', -ownSide, inside);
  lay('on the facing', 0, inside);
  lay('behind', half(TURN), inside);
  lay('on cut 1\'s side, beyond the radius', ownSide, beyond);
  lay('behind, beyond the radius', half(TURN), beyond);
  return { fx, given, props };
}

/** What a ride of ATTACKS attacks gave the field on each tick, and what the plan's lines give: the names of the props, sorted. */
interface Tick { tick: number; cuts: number[]; got: string[]; by: DataId[]; want: string[] }
function ride(r: CheckRow): Tick[] {
  const { fx, given, props } = bed(r);
  const rate = fx.state.build.derived.attackRateMult;
  const scale = scaleOf(r, rate);
  const period = fx.ctx.ticks(periodOf(r, rate));
  // The attack is over inside its period, so one attack's cuts never stand beside the next one's.
  expect(fx.ctx.ticks(windowOf(cutsOf(r) - 1)[1] * scale)).toBeLessThanOrEqual(period);
  const out: Tick[] = [];
  for (let t = 0; t < period * ATTACKS; t++) {
    run(fx, 1);
    const start = t - (t % period);
    const cuts: number[] = [];
    for (let i = 0; i < cutsOf(r); i++) {
      const [from, to] = windowOf(i);
      if (t >= start + fx.ctx.ticks(from * scale) && t < start + fx.ctx.ticks(to * scale)) cuts.push(i);
    }
    const reached = props.filter((p) => p.far <= reach(r) && cuts.some((i) => i >= sideCuts || inSide(r, i, p.angle)));
    const now = given.filter((g) => g.tick === t);
    out.push({
      tick: t, cuts,
      got: now.map((g) => props.find((p) => p.id === g.id)!.name).sort(),
      by: now.map((g) => g.by),
      want: reached.map((p) => p.name).sort(),
    });
  }
  return out;
}
/** Each row is ridden once and read by its tests. */
const rides = new Map<string, Tick[]>();
function ridden(r: CheckRow): Tick[] {
  if (!rides.has(r.label)) rides.set(r.label, ride(r));
  return rides.get(r.label)!;
}

describe('greatsword.ts l.107: the props a cut gives the field (src/sim/contract/modules.ts l.433 to l.436; BALANCE-weapons.md l.120, l.124)', () => {
  it('the bed tells the two sides apart: by l.124 the prop on cut 1\'s side lies in cut 1 alone, the prop on cut 2\'s side in cut 2 alone, the prop on the facing in both, the prop behind in neither', () => {
    for (const r of rows) {
      const ownSide = half(toRight + arc(r) - arcMinus);
      expect([inSide(r, 0, ownSide), inSide(r, 1, ownSide)], r.label).toEqual([true, false]);
      expect([inSide(r, 0, -ownSide), inSide(r, 1, -ownSide)], r.label).toEqual([false, true]);
      expect([inSide(r, 0, 0), inSide(r, 1, 0)], r.label).toEqual([true, true]);
      expect([inSide(r, 0, half(TURN)), inSide(r, 1, half(TURN))], r.label).toEqual([false, false]);
    }
  });

  for (const r of rows) {
    it(`${r.label}, 1: on every tick of a side cut's window the field is given the props inside that cut's two edges and the row's radius, under the weapon's id, and no other`, () => {
      const ticks = ridden(r).filter((t) => t.cuts.some((i) => i < sideCuts));
      expect(new Set(ticks.flatMap((t) => t.cuts)).size, 'each side cut has ticks of its own in the ride').toBeGreaterThanOrEqual(sideCuts);
      for (const t of ticks) {
        expect(t.got, `tick ${t.tick}, cut ${t.cuts.map((i) => i + 1).join(' and ')}`).toEqual(t.want);
        expect(t.by.every((by) => by === ID), `tick ${t.tick}: every prop is given under ${ID}`).toBe(true);
      }
      expect(ticks.some((t) => t.want.length > 0), 'a side cut reaches a prop of the bed').toBe(true);
    });

    if (circleOf(r)) {
      it(`${r.label}, 2: on every tick of the circle's window the field is given every prop inside the row's radius, whatever its angle, and none beyond it`, () => {
        const ticks = ridden(r).filter((t) => t.cuts.some((i) => i >= sideCuts));
        expect(ticks.length, 'the circle has ticks of its own in the ride').toBeGreaterThan(0);
        for (const t of ticks) {
          expect(t.got, `tick ${t.tick}`).toEqual(t.want);
          expect(t.by.every((by) => by === ID), `tick ${t.tick}: every prop is given under ${ID}`).toBe(true);
        }
        expect(ticks.every((t) => t.want.includes('behind') && !t.want.includes('behind, beyond the radius')), 'the bed: the prop behind is the circle\'s, the one beyond the radius is not').toBe(true);
      });
    }

    it(`${r.label}, 3: on a tick of no cut's window the field is given no prop`, () => {
      const ticks = ridden(r).filter((t) => t.cuts.length === 0);
      expect(ticks.length, 'the ride has ticks outside every window').toBeGreaterThan(0);
      for (const t of ticks) expect(t.got, `tick ${t.tick}`).toEqual([]);
    });
  }

  it('the data reaches clause 2: a row of the check has the circle', () => {
    expect(rows.some((r) => circleOf(r) > 0)).toBe(true);
  });
});
