// THE CLAUSES OF THE PLAN'S LINES OF WEAPON 10 (src/sim/weapons/iron_bulwark.ts), EACH HELD HERE BY A TEST OF
// ITS OWN WHERE NO TEST OF tests/sim/weapons HELD IT. Tests alone: no line of src is changed. Found by changing
// iron_bulwark.ts a line at a time (95 changes of l.25 to l.132) and running the 24 light files of the folder
// that name the weapon or ride every weapon: where a changed line stayed green, its clause had no test seen,
// and has one here. tests/sim/weapons/iron_bulwark.test.ts holds the rest (the check's columns, the push by
// class, the Bleed, the block's wave) and is not said again. The plan by file and line (the words stand in
// the plan):
//   game-plan/BALANCE-weapons.md l.133 (the timing table, the row `bulwark`: `w_bulwark_windup_s`,
//     `w_bulwark_hit_s`, `w_bulwark_anim_s`, the column of the notes, the last column).
//   l.565 to l.570 (the rows); l.572 `w_bulwark_block_rule`; l.573 `w_bulwark_block_gap_s`; l.576; l.586.
//   l.74 (an attack on every period with no body near); l.79 `weapon_anim_scale_rule`; l.85.
//   game-plan/BALANCE-build.md l.35 (the period), l.36 (Area; the hold of a radial attack round the knight).
//   game-plan/SOUND.md l.299 (W025), l.300 (W026), l.301 (W027).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of iron_bulwark.ts, none of them
// the plan's own words): the tell (iron_bulwark.ts l.59 to l.66); the front grows evenly and stands on the
// row's radius on the hit span's last tick (l.70 to l.75); the recharge is scaled as a period is (l.107,
// l.108); a prop inside the front is given to the field (l.78); the facts of contract 2 on a hit (l.83); the
// slot's own words `waves`, `charges`, `blocks` (l.39, l.46, l.90, l.118, l.120).
// l.576 AGAINST l.572 AT RANK 1 TO 5: l.576 counts 1 wave at once on a row of 1 charge; as built a block
// inside a pulse's wave sends its own wave at once (l.572), so 2 stand at once on every row. Held as built.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). Two
// blocks lay a rate by hand past every build (the period at `cooldown_min_s`) and say so: they are about
// l.79, which no build of the data reaches on this weapon. Every loop is a count of ticks, rows or pulses. No
// number of the game is typed: every time, length and count is read from the data or from the build the game
// made.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { DamageClass, Enemy, FieldModule, RiderHit, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { bulwarkBlock } from '../../../src/sim/weapons/iron_bulwark';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'iron_bulwark';
const rows = checkRows(ID);

/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
/** The pulses a ride is watched for. The test's own count. */
const WATCH = 3;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** The ticks a ride is watched past a wave's reckoned end. The test's own. */
const SPARE = 2;
/** Where still bodies stand, shares of the wave's radius. The test's own. */
const NEAR = 1 / 4;
const HALF = 1 / 2;
const MID = 3 / 4;
/** How far from the field's own start the knight is laid, in radii of the wave. The test's own. */
const FAR = 4;
/** A prop that is a point. The test's own. */
const POINT = 0;
/** Three ways round the knight: units, no number of the game. */
const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
/** The classes of a hit on the knight: the contract's words (src/sim/contract/types.ts, DamageClass). */
const CLASSES: DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

type Relic = 'relic_quiver' | 'relic_fletching' | 'relic_reliquary';
interface Build { name: string; most: Most[]; relics: Relic[] }
const NONE: Build = { name: 'no gain of the build', most: [], relics: [] };
const SPEED: Build = { name: 'the most Attack speed a build holds', most: ['speed'], relics: [] };
const AREA: Build = { name: 'the most Area a build holds', most: ['area'], relics: [] };
const DAMAGE: Build = { name: 'the most Damage a build holds', most: ['damage'], relics: [] };
const QUIVER: Build = { name: 'the Quiver at its last rank', most: [], relics: ['relic_quiver'] };
const FLETCHING: Build = { name: 'Fletching at its last rank', most: [], relics: ['relic_fletching'] };
const RELIQUARY: Build = { name: 'the Reliquary at its last rank', most: [], relics: ['relic_reliquary'] };

interface Bed {
  fx: WeaponFixture;
  /** The ticks from one pulse's start to the next (BALANCE-build.md l.35). */
  gap: number;
  /** The ticks of the wind-up and of the hit span (l.133, l.79). */
  wind: number;
  span: number;
  /** Where the front starts (l.133, the notes) and the wave's radius under the build (BALANCE-build.md l.36). */
  start: number;
  radius: number;
  /** The hit of the build, the row's push, its charges, and the ticks of a recharge under the build (l.586). */
  damage: number;
  reach: number;
  charges: number;
  recharge: number;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const floor = settingNumber('cooldown_min_s');
  const period = Math.max(floor, rowSetting('w_bulwark_pulse_s', r) / d.attackRateMult);
  const anim = settingNumber('w_bulwark_anim_s');
  const scale = period < anim ? period / anim : 1;
  const authored = rowSetting('w_bulwark_radius_L', r);
  const window = fx.state.view.base;
  // BALANCE-build.md l.36: the Area's length, held to the larger of the row's radius and the window's share.
  const hold = Math.max(authored, settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
  return {
    fx,
    gap: fx.ctx.ticks(period),
    wind: fx.ctx.ticks(settingNumber('w_bulwark_windup_s') * scale),
    span: fx.ctx.ticks(settingNumber('w_bulwark_hit_s') * scale),
    start: proseNumber('w_bulwark_wave_from_L'),
    radius: Math.min(authored * d.areaMult, hold),
    damage: rowSetting('w_bulwark_damage', r) * d.damageMult,
    reach: rowSetting('w_bulwark_push_L', r),
    charges: rowSetting('w_bulwark_charges', r),
    recharge: fx.ctx.ticks(Math.max(floor, rowSetting('w_bulwark_recharge_s', r) / d.attackRateMult)),
  };
}

/** A fixture under a build: the forge's ranks and the relics of most_build.ts, and the relics named here laid the same way. */
function built(r: CheckRow, build: Build): WeaponFixture {
  const fx = builtMost(ID, r, ...build.most);
  if (build.relics.length > 0) {
    // As most_build.ts lays a relic: at the last rank (rank_cap), the build made again by the game's own rebuild.
    for (const item of build.relics) fx.state.build.relics.push({ item, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
  }
  return fx;
}

const bed = (r: CheckRow, build: Build = NONE): Bed => laid(built(r, build), r);
/** The bed of a row with a rate laid by hand: the row's pulse over `cooldown_min_s`. No build of the game holds it. */
const fastRate = (r: CheckRow): number => rowSetting('w_bulwark_pulse_s', r) / settingNumber('cooldown_min_s');
function fast(r: CheckRow): Bed {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = fastRate(r);
  return laid(fx, r);
}

/** The front on live tick `k` of a wave (from 0), as built (iron_bulwark.ts l.70 to l.75): even, on the radius on the last. */
const frontAt = (b: Bed, k: number): number => b.start + ((b.radius - b.start) * (k + 1)) / b.span;
/** The first live tick of a wave whose front holds a point `dist` from the knight; a count of the hit span. */
function reached(b: Bed, dist: number): number {
  for (let k = 0; k < b.span; k++) if (frontAt(b, k) >= dist) return k;
  throw new Error(`no front of ${b.span} ticks reaches ${dist} L`);
}

interface Round { id: number; x: number; y: number; r: number; from: number; until: number; phase: string }
interface Said { beat: string; pos: Vec }
interface Tick { n: number; at: Vec; tells: Round[]; waves: Round[]; said: Said[] }

/**
 * Rides `ticks` ticks, `each(n)` before tick n's fire: of every tick the knight's place, the circles the weapon
 * shows (those of the phase tell apart) and the beats it said.
 */
function ride(b: Bed, ticks: number, each?: (n: number) => void): Tick[] {
  const out: Tick[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.(n);
    const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
    run(b.fx, 1);
    const tick: Tick = { n, at, tells: [], waves: [], said: [] };
    for (const s of b.fx.state.shapes) {
      if (s.weapon !== ID || s.shape.kind !== 'circle') continue;
      const round: Round = { id: s.id, x: s.shape.x, y: s.shape.y, r: s.shape.r, from: s.from, until: s.until, phase: s.phase };
      (s.phase === 'tell' ? tick.tells : tick.waves).push(round);
    }
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) tick.said.push({ beat: e.beat, pos: e.pos });
    out.push(tick);
  }
  return out;
}

const life = (s: { from: number; until: number }): string => `${s.from} to ${s.until}`;
/** The hits a body took of the weapon's wave. */
const hitsOn = (b: Bed, e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
/** That a circle shown lies on a place. */
function lies(s: Round, at: Vec, note: string): void {
  expect(s.x, note).toBeCloseTo(at.x, DIGITS);
  expect(s.y, note).toBeCloseTo(at.y, DIGITS);
}
/** The knight laid off the field's own start, by the test's hand. */
function away(b: Bed): Vec {
  b.fx.state.rider.pos.x += b.radius * FAR;
  b.fx.state.rider.pos.y -= b.radius * FAR * HALF;
  return { ...b.fx.state.rider.pos };
}
/** A still body `share` of the radius from the knight along a way. */
const foe = (b: Bed, way: Vec, share: number): Enemy => still(b.fx, way.x * b.radius * share, way.y * b.radius * share);
const hitOf = (klass: DamageClass, raw: number, from: number): RiderHit => ({ class: klass, raw, attack: 'contact', from, contact: true });

/** A prop given to the field: its id, the weapon it is given under, the tick. */
interface Given { id: number; by: string; tick: number }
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

describe('iron_bulwark.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    for (const build of [NONE, SPEED, AREA]) {
      it(`${r.label}, ${build.name}: one wave ends before the next pulse; the wind-up and the hit span are each more than ${SPARE} ticks; the radius is past \`w_bulwark_wave_from_L\` (so iron_bulwark.ts l.74 takes the view's length on every row); the period is not under \`w_bulwark_anim_s\`, so l.79 scales no time of this row; a recharge outlasts the gaps of its charges`, () => {
        const b = bed(r, build);
        const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_bulwark_pulse_s', r) / b.fx.state.build.derived.attackRateMult);
        expect(period).toBeGreaterThanOrEqual(settingNumber('w_bulwark_anim_s'));
        expect(b.gap).toBeGreaterThan(b.wind + b.span + SPARE);
        expect(b.wind).toBeGreaterThan(SPARE);
        expect(b.span).toBeGreaterThan(SPARE);
        expect(b.radius * NEAR).toBeGreaterThan(b.start * (1 + HAIR));
        expect(b.damage).toBeGreaterThan(0);
        expect(b.reach).toBeGreaterThan(0);
        expect(b.reach).toBeLessThanOrEqual(settingNumber('control_push_cap_L'));
        expect(b.charges).toBeGreaterThanOrEqual(1);
        expect(b.recharge).toBeGreaterThan(b.charges * b.fx.ctx.ticks(settingNumber('w_bulwark_block_gap_s')) + b.wind + b.span);
      });
    }
  }

  it('the rows of l.565 to l.570 in the data: the row of more than 1 charge is the Evolved row alone', () => {
    expect(rows.filter((r) => bed(r).charges > 1).map((r) => r.form)).toEqual(['evolved']);
  });

  it('the most Attack speed, the most Area, the most Damage, the Quiver, Fletching and the Reliquary each give a build more than none', () => {
    const r = rows[0]!;
    const none = bed(r);
    const derived = (build: Build) => bed(r, build).fx.state.build.derived;
    expect(bed(r, SPEED).gap).toBeLessThan(none.gap);
    expect(bed(r, SPEED).recharge).toBeLessThan(none.recharge);
    expect(bed(r, AREA).radius * (1 - HAIR)).toBeGreaterThan(none.radius);
    expect(bed(r, DAMAGE).damage).toBeGreaterThan(none.damage);
    expect(derived(QUIVER).extraCount).toBeGreaterThan(derived(NONE).extraCount);
    expect(derived(FLETCHING).flightSpeedMult).toBeGreaterThan(derived(NONE).flightSpeedMult);
    expect(derived(FLETCHING).extraPierce).toBeGreaterThan(derived(NONE).extraPierce);
    expect(derived(RELIQUARY).durationMult).toBeGreaterThan(derived(NONE).durationMult);
  });
});

for (const r of rows) {
  describe(`iron_bulwark.ts, ${r.label}: the wave round the knight (BALANCE-weapons.md l.133, l.586, l.74, l.85; BALANCE-build.md l.35, l.36)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`l.133 \`w_bulwark_windup_s\`, \`w_bulwark_hit_s\`, the last column; l.586 and l.74 with 0 bodies on the field; ${build.name}: on every tick of ${WATCH} pulses, with the knight moved on every tick, the tell due stands for the wind-up's ticks and the wave due for the hit span's ticks, each on the knight's place of that tick; the tell is the radius, the wave's front grows evenly from \`w_bulwark_wave_from_L\` and is the radius on the span's last tick; ${WATCH} ids of each`, () => {
        const b = bed(r, build);
        away(b);
        const stride = b.radius * HAIR;
        const log = ride(b, WATCH * b.gap, () => {
          b.fx.state.rider.pos.x -= stride;
          b.fx.state.rider.pos.y += stride * HALF;
        });
        const pulses = Array.from({ length: WATCH }, (_, n) => n * b.gap);
        for (const t of log) {
          const told = pulses.filter((from) => from <= t.n && t.n < from + b.wind);
          const due = pulses.filter((from) => from + b.wind <= t.n && t.n < from + b.wind + b.span);
          expect(t.tells.map(life), `tick ${t.n}, the tell`).toEqual(told.map((from) => life({ from, until: from + b.wind - 1 })));
          expect(t.waves.map(life), `tick ${t.n}, the wave`).toEqual(due.map((from) => life({ from: from + b.wind, until: from + b.wind + b.span - 1 })));
          for (const s of t.tells) {
            lies(s, t.at, `tick ${t.n}, the tell`);
            expect(s.r, `tick ${t.n}, the tell`).toBeCloseTo(b.radius, DIGITS);
          }
          for (const s of t.waves) {
            lies(s, t.at, `tick ${t.n}, the wave`);
            expect(s.phase).toBe('live');
            expect(s.r, `tick ${t.n}, the front`).toBeCloseTo(frontAt(b, t.n - s.from), DIGITS);
            if (t.n === s.until) expect(s.r, `tick ${t.n}, the span's last`).toBeCloseTo(b.radius, DIGITS);
            else expect(s.r, `tick ${t.n}, before the span's last`).toBeLessThan(b.radius);
          }
        }
        expect(new Set(log.flatMap((t) => t.tells.map((s) => s.id))).size).toBe(WATCH);
        expect(new Set(log.flatMap((t) => t.waves.map((s) => s.id))).size).toBe(WATCH);
      });
    }

    it('l.586, l.85 and iron_bulwark.ts l.78, l.83, l.84, with the knight laid off the field\'s start: a body is hit on the tick the front holds it, the nearer first, once, a body past the radius on no tick; each hit is an area hit from the knight\'s place; each push is the row\'s `w_bulwark_push_L` along the line from the knight; a prop at a body\'s place is given to the field first on the tick that body is hit, a prop past the radius on no tick', () => {
      const given: Given[] = [];
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } }), r);
      const at = away(b);
      const near = foe(b, WAYS[0]!, NEAR);
      const mid = foe(b, WAYS[1]!, MID);
      const out = foe(b, WAYS[2]!, 1 + HAIR);
      const props = [mid, out].map((e) => {
        const id = b.fx.state.nextId.prop++;
        b.fx.state.field.props.push({ id, pos: { ...e.pos }, kind: 'standard', hp: 1, radius: POINT });
        return id;
      });
      ride(b, b.wind + b.span + SPARE);
      const nearAt = b.wind + reached(b, b.radius * NEAR);
      const midAt = b.wind + reached(b, b.radius * MID);
      expect(nearAt).toBeLessThan(midAt);
      expect(hitsOn(b, near).map((h) => h.tick)).toEqual([nearAt]);
      expect(hitsOn(b, mid).map((h) => h.tick)).toEqual([midAt]);
      expect(hitsOn(b, out)).toEqual([]);
      for (const h of [...hitsOn(b, near), ...hitsOn(b, mid)]) {
        expect(h.kind).toBe('area');
        expect(h.from).toEqual(at);
        expect(h.amount).toBeCloseTo(b.damage, DIGITS);
      }
      const asked = (e: Enemy) => e.status['push'] as { x: number; y: number; tick: number };
      expect(asked(near).x).toBeCloseTo(WAYS[0]!.x * b.reach, DIGITS);
      expect(asked(near).y).toBeCloseTo(WAYS[0]!.y * b.reach, DIGITS);
      expect(asked(mid).x).toBeCloseTo(WAYS[1]!.x * b.reach, DIGITS);
      expect(asked(mid).y).toBeCloseTo(WAYS[1]!.y * b.reach, DIGITS);
      expect(out.status['push']).toBeUndefined();
      const ofMid = given.filter((g) => g.id === props[0]);
      expect(ofMid[0]).toEqual({ id: props[0], by: ID, tick: midAt });
      expect(given.filter((g) => g.id === props[1])).toEqual([]);
    });

    it('iron_bulwark.ts l.39, l.90: the slot\'s own list `waves` holds the wave to the tick before its hit span\'s last and is empty after the last', () => {
      const b = bed(r);
      run(b.fx, b.wind + b.span - 1);
      expect((b.fx.slot.own['waves'] as unknown[]).length).toBe(1);
      run(b.fx, 1);
      expect(b.fx.slot.own['waves']).toEqual([]);
    });

    it('l.576 against l.572, as built: a block before the fire of the tick after a pulse\'s start sends a wave of its own at once, so 2 tells and then 2 waves stand at once, each with its own id, life and front, and a body in both is hit once by each', () => {
      const b = bed(r);
      const e = foe(b, WAYS[0]!, HALF);
      run(b.fx, 1);
      const second = b.fx.state.clock.tick;
      expect(bulwarkBlock(b.fx.state, b.fx.ctx)).toBe(true);
      const log = ride(b, b.wind + b.span + SPARE);
      const starts = [0, second];
      let both = 0;
      for (const t of log) {
        const told = starts.filter((from) => from <= t.n && t.n < from + b.wind);
        const due = starts.filter((from) => from + b.wind <= t.n && t.n < from + b.wind + b.span);
        expect(t.tells.map(life), `tick ${t.n}, the tells`).toEqual(told.map((from) => life({ from, until: from + b.wind - 1 })));
        expect(t.waves.map(life), `tick ${t.n}, the waves`).toEqual(due.map((from) => life({ from: from + b.wind, until: from + b.wind + b.span - 1 })));
        for (const s of t.waves) expect(s.r, `tick ${t.n}, the front`).toBeCloseTo(frontAt(b, t.n - s.from), DIGITS);
        expect(new Set([...t.tells, ...t.waves].map((s) => s.id)).size).toBe(told.length + due.length);
        if (due.length === starts.length) both += 1;
      }
      expect(both).toBe(b.span - second);
      expect(log.filter((t) => t.tells.length === starts.length).length).toBe(b.wind - second);
      const k = reached(b, b.radius * HALF);
      expect(hitsOn(b, e).map((h) => h.tick)).toEqual(starts.map((from) => from + b.wind + k));
    });
  });
}

describe('iron_bulwark.ts: BALANCE-weapons.md l.79 `weapon_anim_scale_rule`, with a rate laid on the bed by hand past every build, so that the period is `cooldown_min_s` (BALANCE-build.md l.35) and under `w_bulwark_anim_s`', () => {
  for (const r of rows) {
    it(`${r.label}: the premise: the period is under \`w_bulwark_anim_s\`; the wind-up and the hit span are each fewer ticks than the row's unscaled ones and each at least 1; the wave ends no later than the next pulse starts`, () => {
      const b = fast(r);
      const slow = bed(r);
      expect(settingNumber('cooldown_min_s')).toBeLessThan(settingNumber('w_bulwark_anim_s'));
      expect(b.gap).toBe(b.fx.ctx.ticks(settingNumber('cooldown_min_s')));
      expect(b.wind).toBeLessThan(slow.wind);
      expect(b.span).toBeLessThan(slow.span);
      expect(b.wind).toBeGreaterThanOrEqual(1);
      expect(b.span).toBeGreaterThanOrEqual(1);
      expect(b.gap).toBeGreaterThanOrEqual(b.wind + b.span);
    });

    it(`${r.label}: over ${WATCH} periods the tell stands for the scaled wind-up's ticks and the wave for the scaled hit span's ticks, each said with that life, ${WATCH} ids of each; a body at half the radius is hit once a pulse, on the tick the scaled front holds it`, () => {
      const b = fast(r);
      const e = foe(b, WAYS[0]!, HALF);
      const log = ride(b, WATCH * b.gap);
      const pulses = Array.from({ length: WATCH }, (_, n) => n * b.gap);
      for (const t of log) {
        const told = pulses.filter((from) => from <= t.n && t.n < from + b.wind);
        const due = pulses.filter((from) => from + b.wind <= t.n && t.n < from + b.wind + b.span);
        expect(t.tells.map(life), `tick ${t.n}, the tell`).toEqual(told.map((from) => life({ from, until: from + b.wind - 1 })));
        expect(t.waves.map(life), `tick ${t.n}, the wave`).toEqual(due.map((from) => life({ from: from + b.wind, until: from + b.wind + b.span - 1 })));
        for (const s of t.waves) expect(s.r, `tick ${t.n}, the front`).toBeCloseTo(frontAt(b, t.n - s.from), DIGITS);
      }
      expect(new Set(log.flatMap((t) => t.tells.map((s) => s.id))).size).toBe(WATCH);
      expect(new Set(log.flatMap((t) => t.waves.map((s) => s.id))).size).toBe(WATCH);
      const k = reached(b, b.radius * HALF);
      expect(hitsOn(b, e).map((h) => h.tick)).toEqual(pulses.map((from) => from + b.wind + k));
    });

    it(`${r.label}, iron_bulwark.ts l.69: the rate laid by hand in the middle of a wave, so that the wave's ticks so far are its whole scaled life: on the next ticks no circle of the weapon is wider than the radius, a body past the radius is hit on no tick, and the slot's list \`waves\` is empty`, () => {
      const b = bed(r);
      const quick = fast(r);
      const past = foe(b, WAYS[0]!, 1 + HAIR);
      // The ticks ridden before the rate is laid: into the unscaled hit span, and the scaled wave's whole life.
      const before = Math.max(b.wind + 1, quick.wind + quick.span);
      run(b.fx, before);
      // The premise: on the next tick the wave is past its scaled life, and a front grown on by the scaled span would hold the body.
      const into = before - quick.wind;
      expect(into).toBeGreaterThanOrEqual(quick.span);
      expect(before).toBeLessThan(b.wind + b.span - 1);
      expect(b.start + ((b.radius - b.start) * (into + 1)) / quick.span).toBeGreaterThan(b.radius * (1 + HAIR));
      b.fx.state.build.derived.attackRateMult = fastRate(r);
      const log = ride(b, SPARE);
      for (const t of log) for (const s of [...t.tells, ...t.waves]) expect(s.r, `tick ${t.n}`).toBeLessThanOrEqual(b.radius * (1 + HAIR * HAIR));
      expect(hitsOn(b, past)).toEqual([]);
      expect(b.fx.slot.own['waves']).toEqual([]);
    });
  }
});

describe('iron_bulwark.ts: the block (BALANCE-weapons.md l.572 `w_bulwark_block_rule`, l.573 `w_bulwark_block_gap_s`, l.586; SOUND.md l.299 to l.301)', () => {
  for (const r of rows) {
    it(`${r.label}, l.572 "any class" and l.586 "the block itself is not damage", "a boss or lord hit too": a charged shield turns a hit of each of the ${CLASSES.length} classes, and a hit that names a boss; the slot's word \`charges\` is one fewer and \`blocks\` one more at once, before any tick; no hit is sent to a body by the block; the beats \`block\` then \`fire\` are said at the knight's place`, () => {
      for (const klass of CLASSES) {
        const b = bed(r);
        const at = away(b);
        const boss = still(b.fx, b.radius * HALF, 0, 'boss');
        run(b.fx, b.wind + b.span);
        const sent = b.fx.hits.length;
        b.fx.ctx.takeEvents();
        expect(b.fx.slot.own['charges']).toBe(b.charges);
        expect(weapons.block?.(b.fx.state, b.fx.ctx, hitOf(klass, b.fx.state.rider.maxHp, boss.id)), klass).toBe(true);
        expect(b.fx.slot.own['charges']).toBe(b.charges - 1);
        expect(b.fx.slot.own['blocks']).toBe(1);
        expect(b.fx.hits.length).toBe(sent);
        const said = b.fx.ctx.takeEvents().flatMap((e) => (e.type === 'weaponFired' && e.weapon === ID ? [{ beat: e.beat, pos: e.pos }] : []));
        expect(said).toEqual([{ beat: 'block', pos: at }, { beat: 'fire', pos: at }]);
      }
    });

    for (const build of [NONE, SPEED]) {
      it(`${r.label}, l.572 and l.586 "Attack speed shortens pulse and recharge", ${build.name}: after the last block the next pulse starts one period of the build later; the first charge spent is whole again one recharge of the build after its block, not a tick sooner; the beat \`ready\` (SOUND.md l.301) is said once for it, on that tick, at the knight's place`, () => {
        const b = bed(r, build);
        const at = away(b);
        const gate = b.fx.ctx.ticks(settingNumber('w_bulwark_block_gap_s'));
        run(b.fx, b.wind + b.span);
        const first = b.fx.state.clock.tick;
        let last = first;
        for (let i = 0; i < b.charges; i++) {
          if (i > 0) run(b.fx, gate);
          last = b.fx.state.clock.tick;
          expect(bulwarkBlock(b.fx.state, b.fx.ctx)).toBe(true);
        }
        expect(b.fx.slot.own['charges']).toBe(0);
        expect(b.fx.slot.own['nextAt']).toBe(last + b.gap);
        const whole = first + b.recharge;
        const log = ride(b, whole - 1 - b.fx.state.clock.tick);
        expect(log.flatMap((t) => t.said).filter((s) => s.beat === 'ready')).toEqual([]);
        expect(bulwarkBlock(b.fx.state, b.fx.ctx)).toBe(false);
        expect(b.fx.state.clock.tick).toBe(whole - 1);
        const [before, on] = ride(b, 1 + 1);
        expect(before!.said.filter((s) => s.beat === 'ready')).toEqual([]);
        expect(on!.n).toBe(whole);
        expect(on!.said.filter((s) => s.beat === 'ready')).toEqual([{ beat: 'ready', pos: at }]);
        expect(b.fx.slot.own['charges']).toBe(1);
        expect(bulwarkBlock(b.fx.state, b.fx.ctx)).toBe(true);
      });
    }
  }

  for (const r of rows.filter((x) => bed(x).charges > 1)) {
    it(`${r.label}, l.573 \`w_bulwark_block_gap_s\`: after a block the second charge blocks on no tick inside the gap, and on the gap's first tick after it`, () => {
      const b = bed(r);
      const gate = b.fx.ctx.ticks(settingNumber('w_bulwark_block_gap_s'));
      expect(gate).toBeGreaterThan(SPARE);
      expect(bulwarkBlock(b.fx.state, b.fx.ctx)).toBe(true);
      for (let k = 1; k < gate; k++) {
        run(b.fx, 1);
        expect(bulwarkBlock(b.fx.state, b.fx.ctx), `${k} ticks after the block`).toBe(false);
        expect(b.fx.slot.own['blocks']).toBe(1);
      }
      run(b.fx, 1);
      expect(bulwarkBlock(b.fx.state, b.fx.ctx)).toBe(true);
      expect(b.fx.slot.own['blocks']).toBe(1 + 1);
    });
  }
});

describe('iron_bulwark.ts: what a build changes (BALANCE-weapons.md l.586; BALANCE-build.md l.36)', () => {
  /** The hits on a body at half the radius and the lives of the circles shown, over the watched pulses. */
  function told(r: CheckRow, build: Build): { hits: string[]; lives: string[]; radius: number } {
    const b = bed(r, build);
    const e = foe(bed(r), WAYS[0]!, HALF);
    const mine = still(b.fx, e.pos.x - b.fx.state.rider.pos.x, e.pos.y - b.fx.state.rider.pos.y);
    const log = ride(b, WATCH * b.gap);
    return {
      hits: hitsOn(b, mine).map((h) => `${h.tick}: ${h.amount}`),
      lives: log.flatMap((t) => [...t.tells, ...t.waves].map((s) => `${t.n}: ${s.phase} ${life(s)} ${s.r}`)),
      radius: b.radius,
    };
  }

  for (const r of rows) {
    it(`${r.label}, "Damage": under ${DAMAGE.name} each wave hit is the row's \`w_bulwark_damage\` times the build's damage`, () => {
      const b = bed(r, DAMAGE);
      const e = foe(b, WAYS[0]!, HALF);
      run(b.fx, b.wind + b.span);
      expect(b.damage).toBeGreaterThan(bed(r).damage);
      expect(hitsOn(b, e).map((h) => h.amount)).toEqual([b.damage]);
    });

    it(`${r.label}, "Area scales the wave", ${AREA.name}: a body between the row's radius and the build's is hit under that build and not under none`, () => {
      const none = bed(r);
      const wide = bed(r, AREA);
      const share = (none.radius + wide.radius) / (1 + 1) / wide.radius;
      const reachedWide = foe(wide, WAYS[0]!, share);
      const missed = still(none.fx, reachedWide.pos.x - wide.fx.state.rider.pos.x, 0);
      run(wide.fx, wide.wind + wide.span);
      run(none.fx, none.wind + none.span);
      expect(hitsOn(wide, reachedWide).length).toBe(1);
      expect(hitsOn(none, missed)).toEqual([]);
    });

    for (const build of [QUIVER, FLETCHING, RELIQUARY]) {
      it(`${r.label}, "Projectile count, Duration, Projectile speed, pierce do nothing", ${build.name}: the hits on a body, the lives and the sizes of the circles shown over ${WATCH} pulses are those of no gain`, () => {
        const none = told(r, NONE);
        expect(none.hits.length).toBe(WATCH);
        expect(told(r, build)).toEqual(none);
      });
    }
  }
});
