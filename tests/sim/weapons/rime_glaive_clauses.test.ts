// THE CLAUSES OF THE PLAN'S LINES OF WEAPON 9 (src/sim/weapons/rime_glaive.ts), EACH HELD HERE BY A TEST OF ITS
// OWN. Tests alone: no line of src is changed. Found by changing rime_glaive.ts a line at a time and running the
// tests that name the weapon or ride every weapon: where a changed line stayed green, its clause had no test
// seen, and has one here. The other clauses of the same lines stand beside them, so the lines are whole in one
// file. The plan by file and line (the words stand in the plan):
//   game-plan/BALANCE-weapons.md l.132 (the timing table, the row `glaive`: `w_glaive_windup_s`,
//     `w_glaive_anim_s`, the column of the path, the last column).
//   l.519 to l.524 (the rows: `w_glaive_damage`, `w_glaive_cooldown_s`, `w_glaive_throw_L`,
//     `w_glaive_speed_L_s`, `w_glaive_chill`, `w_glaive_count`, `w_glaive_second_throw_L`).
//   l.526 `w_glaive_radius_L`; l.527 `w_glaive_pierce`; l.528; l.529; l.537; l.539; l.541.
//   l.68 `aim_reach_nearest_L`; l.71 `aim_view_margin_L`; l.75 `aim_hold_when_empty`; l.79; l.80.
//   game-plan/BALANCE-build.md l.24 (`quiver_extra_same_target_cap`, the status of a Quiver's shot), l.30 (hit,
//     speed and shape taken at the launch), l.35 (the period), l.87 (`status_chill_s`).
//   game-plan/SOUND.md l.295 (W021), l.297 (W023), l.298 (W024).
//
// AS BUILT, held as built and named where it is held (each a reading or a PICK of rime_glaive.ts, none of them
// the plan's own words): the glaive flies its first step on the tick of the throw; the place a hit says it
// came from (rime_glaive.ts l.153 to l.155); a spare glaive of the Quiver flies at the nearest again
// (rime_glaive.ts l.58, l.59); a prop in the path is given to the field (rime_glaive.ts l.145); who is hit is
// read of every body on the field, in view or not, the nearer to the stretch's start first (rime_glaive.ts
// l.146); the pairs of the Quiver's cap are kept while a glaive of their throw flies (rime_glaive.ts l.85 to
// l.88); the word `last` is said with the beat end alone (frame.ts l.275 to l.277).
//
// NOT HELD HERE, and why: BALANCE-build.md l.30 has the hit taken at the launch; the row's part of the hit is
// (held here), the build's gain of Damage is read by the frame on the tick of the pass (frame.ts, hit), for
// every weapon: named to the lead, no test of it as built.
//
// NOT SAID AGAIN HERE: a map's wall and a barrier that stops shots (tests/sim/weapons/rime_glaive_wall.test.ts),
// the word `sinceTurn` (rime_glaive_since_turn.test.ts), a foe on the knight himself
// (rime_glaive_facing.test.ts), the check's columns (rime_glaive.test.ts).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). The
// tests of the view's margin lay the view by hand, narrower than the aim's reach or the throw, and say so; no
// other test reads the view. The tests of l.79 and of the Quiver's cap by the throw lay a rate by hand that no
// build holds (the function `fast`), and say so. Every loop is a count of ticks, rows, bodies or throws. No number of the game is typed: every
// time, length and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds, stubField } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Vec } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'rime_glaive';
const rows = checkRows(ID);
const reach = settingNumber('aim_reach_nearest_L');

/** A whole turn, in radians. */
const TURN = 2 * Math.PI;
/** A hair of a length or of a step: the test's own share, no number of the game. */
const HAIR = 1 / 16;
/** The throws a test watches. The test's own count. */
const WATCH = 3;
/** The digits two reckonings of one place agree to. */
const DIGITS = 9;
/** A share of a tick under which two reckonings of one tick count as one (the same digits). */
const EDGE = Math.pow(10, -DIGITS);
/** Shares of a throw and of the reach at which a test lays a body. The test's own. */
const NEAR = 1 / 2;
const SHARES = [1 / 4, 1 / 2, 3 / 4];
/** How far a body or the knight is moved a tick by the test's hand, a share of the glaive's step. The test's own. */
const DRIFT = 1 / 2;
/** The turn between two bodies a test lays round the knight, a share of a whole turn. The test's own. */
const SPREAD = 1 / 16;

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
  /** The way forward of the knight's weapons as the bed was laid, as an angle. */
  face: number;
  /** The ticks from one throw's start to the next (BALANCE-build.md l.35). */
  gap: number;
  /** The ticks of the wind-up (l.132, l.79). */
  wind: number;
  /** The glaive's stretch of one tick, in L: the row's speed by the build's flight speed (l.539). */
  step: number;
  /** The glaive's hit radius under the build's Area (l.526). */
  radius: number;
  /** The row's own glaives a throw (l.524), and all of a throw with the Quiver's (l.539). */
  own: number;
  glaives: number;
  /** The throw of the row's first glaive and of its second (l.519 to l.524, l.537), in L. */
  throwL: number;
  secondL: number;
  /** The hit of a pass under the build, and whether the row's hit lays Chill (l.519 to l.524). */
  damage: number;
  chill: boolean;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_glaive_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_glaive_anim_s');
  const way = forward(fx);
  const own = rowSetting('w_glaive_count', r);
  return {
    fx,
    face: Math.atan2(way.y, way.x),
    gap: fx.ctx.ticks(period),
    wind: fx.ctx.ticks(settingNumber('w_glaive_windup_s') * (period < anim ? period / anim : 1)),
    step: rowSetting('w_glaive_speed_L_s', r) * d.flightSpeedMult * stepSeconds(),
    radius: settingNumber('w_glaive_radius_L') * d.areaMult,
    own, glaives: own + d.extraCount,
    throwL: rowSetting('w_glaive_throw_L', r),
    secondL: own > 1 ? settingNumber('w_glaive_second_throw_L_evolved') : 0,
    damage: rowSetting('w_glaive_damage', r) * d.damageMult,
    chill: (rowSetting('w_glaive_chill', r) as unknown as boolean) === true,
  };
}

/** The bed of a row under a build: the forge's ranks and the relics of most_build.ts, and the relics named here laid the same way. */
function bed(r: CheckRow, build: Build = NONE): Bed {
  const fx = builtMost(ID, r, ...build.most);
  if (build.relics.length > 0) {
    // As most_build.ts lays a relic: at the last rank (rank_cap), the build made again by the game's own rebuild.
    for (const item of build.relics) fx.state.build.relics.push({ item, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
  }
  return laid(fx, r);
}

/**
 * The bed of a row under a build with a rate laid on it by hand past every build: the row's cooldown over
 * `cooldown_min_s`, so that the period is `cooldown_min_s` (BALANCE-build.md l.35). No build of the game holds
 * it. PICK of this file (as PICK F2 of frost_horn_clauses.test.ts): BALANCE-weapons.md l.79 scales no time of a
 * build of the data on this weapon, and the throws of a build lie over one another on some rows only, so the
 * tests of l.79 and of the Quiver's cap by the throw lay the rate and say so. To undo: delete those tests.
 */
function fast(r: CheckRow, build: Build = NONE): Bed {
  const fx = bed(r, build).fx;
  fx.state.build.derived.attackRateMult = rowSetting('w_glaive_cooldown_s', r) / settingNumber('cooldown_min_s');
  return laid(fx, r);
}

/** A place `at` L from a point, `turn` radians to the left of the bed's way forward. */
const place = (b: Bed, from: Vec, turn: number, at: number): Vec => ({ x: from.x + Math.cos(b.face + turn) * at, y: from.y + Math.sin(b.face + turn) * at });

/** A still body `at` L from the knight, `turn` radians to the left of his way forward as the bed was laid. */
function foe(b: Bed, turn: number, at: number, form: Enemy['form'] = 'regular'): Enemy {
  return still(b.fx, Math.cos(b.face + turn) * at, Math.sin(b.face + turn) * at, form);
}

interface Seen { id: number; x: number; y: number; r: number; from: number; until: number }
/** A beat as it was said: `last` is the contract's word of the event, or null where the event says none. */
interface Said { beat: string; pos: Vec; last: boolean | null }
interface Tick { n: number; at: Vec; seen: Seen[]; said: Said[] }

/**
 * Rides `ticks` ticks, `each(n)` before tick n's fire: of every tick the knight's place, the glaives the weapon
 * shows in flight and the beats it said.
 */
function ride(b: Bed, ticks: number, each?: (n: number) => void): Tick[] {
  const out: Tick[] = [];
  b.fx.ctx.takeEvents();
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    each?.(n);
    const at = { x: b.fx.state.rider.pos.x, y: b.fx.state.rider.pos.y };
    run(b.fx, 1);
    const tick: Tick = { n, at, seen: [], said: [] };
    for (const s of b.fx.state.shapes) {
      if (s.weapon === ID && s.flight === true && s.shape.kind === 'circle') tick.seen.push({ id: s.id, x: s.shape.x, y: s.shape.y, r: s.shape.r, from: s.from, until: s.until });
    }
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) tick.said.push({ beat: e.beat, pos: e.pos, last: e.last ?? null });
    out.push(tick);
  }
  return out;
}

const apart = (p: Vec, q: Vec): number => Math.hypot(p.x - q.x, p.y - q.y);
/** The way from one place to another, as an angle. */
const wayTo = (from: Vec, to: Vec): number => Math.atan2(to.y - from.y, to.x - from.x);
/** How far two ways are apart, as an angle brought to within half a turn of none. */
function turned(a: number, c: number): number {
  let x = (a - c) % TURN;
  if (x > TURN / 2) x -= TURN;
  if (x <= -TURN / 2) x += TURN;
  return Math.abs(x);
}

/** The ticks of the beat `fire` in a log, and of the beat `catch`. */
const ticksOf = (log: Tick[], beat: string): number[] => log.flatMap((t) => t.said.filter((s) => s.beat === beat).map(() => t.n));
/** The ids of the glaives a log shows, in the order they were first shown (the order they were thrown in). */
const idsOf = (log: Tick[]): number[] => [...new Set(log.flatMap((t) => t.seen.map((s) => s.id)))];
/** One glaive's places in a log, with their ticks. */
const pathOf = (log: Tick[], id: number): { n: number; at: Vec; pos: Vec; r: number }[] =>
  log.flatMap((t) => t.seen.filter((s) => s.id === id).map((s) => ({ n: t.n, at: t.at, pos: { x: s.x, y: s.y }, r: s.r })));

/** How far from the place of its throw a glaive of a throw `throwL` long is after `k` ticks of flight, the knight still. */
const out = (b: Bed, throwL: number, k: number): number => (k * b.step <= throwL ? k * b.step : throwL + throwL - k * b.step);
/** The ticks of flight after which a glaive of a throw `throwL` long is back at a still knight: the last it is shown on, and the one of the catch. */
const flight = (b: Bed, throwL: number): { low: number; high: number } => {
  const ticks = (throwL + throwL) / b.step;
  return { low: Math.ceil(ticks - EDGE), high: Math.ceil(ticks + EDGE) };
};
/** The ticks from a throw's start to the tick after its longest glaive is caught, at the latest. */
const whole = (b: Bed): number => b.wind + flight(b, b.throwL).high + 1;

/** The hits a body took of the weapon, in order. */
const hitsOn = (b: Bed, e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
const chillOf = (e: Enemy): number[] => (e.status['chill'] as number[] | undefined) ?? [];

describe('rime_glaive.ts: the premise of these tests, the data and the test\'s own counts agree', () => {
  for (const r of rows) {
    for (const build of [NONE, AREA, FLETCHING, QUIVER]) {
      it(`${r.label}, ${build.name}: l.529, a throw's glaives are caught before the next throw starts; the period is not under \`w_glaive_anim_s\`, so l.79 scales no time of this row; the wind-up is more than 1 tick; a throw is more than 2 steps and the radius is under a throw`, () => {
        const b = bed(r, build);
        const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_glaive_cooldown_s', r) / b.fx.state.build.derived.attackRateMult);
        expect(period).toBeGreaterThanOrEqual(settingNumber('w_glaive_anim_s'));
        expect(b.gap).toBeGreaterThan(whole(b));
        expect(b.wind).toBeGreaterThan(1);
        expect(b.throwL).toBeGreaterThan(b.step + b.step);
        expect(b.radius).toBeLessThan(b.throwL);
        expect(b.throwL + b.radius).toBeLessThan(reach);
        if (b.own > 1) {
          expect(b.secondL).toBeGreaterThan(b.step + b.step);
          expect(b.secondL).toBeLessThan(b.throwL);
        }
      });
    }

    it(`${r.label}, the most Attack speed a build holds: the period is not under \`w_glaive_anim_s\`, and the wind-up is the row's whole wind-up`, () => {
      const b = bed(r, SPEED);
      const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_glaive_cooldown_s', r) / b.fx.state.build.derived.attackRateMult);
      expect(period).toBeGreaterThanOrEqual(settingNumber('w_glaive_anim_s'));
      expect(b.wind).toBe(bed(r).wind);
    });
  }

  it('the rows of l.519 to l.524 in the data: one glaive on every row but the evolved, which has 2 and a second throw; Chill on some rows and not on others', () => {
    expect(rows.map((r) => rowSetting('w_glaive_count', r) > 1)).toEqual(rows.map((r) => r.form === 'evolved'));
    expect(rows.some((r) => bed(r).chill)).toBe(true);
    expect(rows.some((r) => !bed(r).chill)).toBe(true);
  });

  it('the most Attack speed, the most Area, the most Damage, the Quiver, Fletching and the Reliquary each give a build more than none', () => {
    const r = rows[0]!;
    const none = bed(r);
    const derived = (build: Build) => bed(r, build).fx.state.build.derived;
    expect(bed(r, SPEED).gap).toBeLessThan(none.gap);
    expect(bed(r, AREA).radius * (1 - HAIR)).toBeGreaterThan(none.radius);
    expect(bed(r, DAMAGE).damage).toBeGreaterThan(none.damage);
    expect(bed(r, QUIVER).glaives).toBeGreaterThan(none.glaives + 1);
    expect(bed(r, FLETCHING).step).toBeGreaterThan(none.step);
    expect(derived(FLETCHING).extraPierce).toBeGreaterThan(derived(NONE).extraPierce);
    expect(derived(RELIQUARY).durationMult).toBeGreaterThan(derived(NONE).durationMult);
  });
});

for (const r of rows) {
  describe(`rime_glaive.ts, ${r.label}: the times (BALANCE-weapons.md l.132, l.75, l.539; BALANCE-build.md l.35; SOUND.md l.295, l.297, l.298)`, () => {
    for (const build of [NONE, SPEED]) {
      it(`l.132 \`w_glaive_windup_s\`, BALANCE-build.md l.35, SOUND.md ${r.form === 'evolved' ? 'l.298' : 'l.295'}, ${build.name}: with a body in reach the beat fire is said on each period's first tick at the knight's place, ${WATCH} times in ${WATCH} periods; the row's glaives are first shown on the tick the wind-up ends and on no other, each one step from the knight's place`, () => {
        const b = bed(r, build);
        foe(b, 0, b.throwL * NEAR);
        const log = ride(b, WATCH * b.gap);
        const starts = Array.from({ length: WATCH }, (_, n) => n * b.gap);
        expect(ticksOf(log, 'fire')).toEqual(starts);
        for (const t of log) for (const s of t.said) if (s.beat === 'fire') expect(apart(s.pos, t.at)).toBeCloseTo(0, DIGITS);
        const first = idsOf(log).map((id) => pathOf(log, id)[0]!);
        expect(first.map((p) => p.n)).toEqual(starts.flatMap((from) => Array.from({ length: b.own }, () => from + b.wind)));
        for (const p of first) expect(apart(p.pos, p.at)).toBeCloseTo(b.step, DIGITS);
        // The shape says its own life: from the tick of the throw.
        for (const t of log) for (const s of t.seen) expect([s.from <= t.n, s.until]).toEqual([true, t.n]);
        expect(new Set(log.flatMap((t) => t.seen.map((s) => s.from)))).toEqual(new Set(starts.map((from) => from + b.wind)));
      });
    }

    it(`SOUND.md l.297: the beat catch is said once a glaive, on the tick after the last it is shown on, at the knight's place: ${WATCH} throws`, () => {
      const b = bed(r);
      foe(b, 0, b.throwL * NEAR);
      const log = ride(b, WATCH * b.gap);
      const ids = idsOf(log);
      expect(ids.length).toBe(WATCH * b.own);
      expect(ticksOf(log, 'catch').sort((p, q) => p - q)).toEqual(ids.map((id) => pathOf(log, id).at(-1)!.n + 1).sort((p, q) => p - q));
      for (const t of log) for (const s of t.said) if (s.beat === 'catch') expect(apart(s.pos, t.at)).toBeCloseTo(0, DIGITS);
      expect(ticksOf(log, 'end')).toEqual([]);
    });

    it(`l.79 \`weapon_anim_scale_rule\`, with a rate laid on the bed by hand past every build (the period is \`cooldown_min_s\`, BALANCE-build.md l.35, under \`w_glaive_anim_s\`): the wind-up is \`w_glaive_windup_s\` by the period over \`w_glaive_anim_s\`, fewer ticks than the row's whole wind-up; the beat fire is said every period, ${WATCH} times, and each throw's glaives are first shown that wind-up later`, () => {
      const b = fast(r);
      // The premise: the period is the least a weapon has, under the attack's whole length, and the wind-up is shorter by it.
      expect(settingNumber('cooldown_min_s')).toBeLessThan(settingNumber('w_glaive_anim_s'));
      expect(b.gap).toBe(b.fx.ctx.ticks(settingNumber('cooldown_min_s')));
      expect(b.wind).toBeLessThan(bed(r).wind);
      expect(b.wind).toBeGreaterThan(0);
      expect(b.wind).toBeLessThan(b.gap);
      foe(b, 0, b.throwL * NEAR);
      const log = ride(b, WATCH * b.gap);
      const starts = Array.from({ length: WATCH }, (_, n) => n * b.gap);
      expect(ticksOf(log, 'fire')).toEqual(starts);
      expect(idsOf(log).map((id) => pathOf(log, id)[0]!.n)).toEqual(starts.flatMap((from) => Array.from({ length: b.own }, () => from + b.wind)));
    });

    it(`the contract's word \`last\` (as built: frame.ts l.275 to l.277, given with the beat end alone): of ${WATCH} throws no beat fire and no beat catch says it`, () => {
      const b = bed(r);
      foe(b, 0, b.throwL * NEAR);
      const said = ride(b, WATCH * b.gap).flatMap((t) => t.said);
      expect(said.filter((s) => s.beat === 'fire').length).toBe(WATCH);
      expect(said.filter((s) => s.beat === 'catch').length).toBe(WATCH * b.own);
      expect(said.map((s) => s.last)).toEqual(said.map(() => null));
    });
  });

  describe(`rime_glaive.ts, ${r.label}: the path (BALANCE-weapons.md l.132, l.519 to l.524, l.537, l.539, l.541, l.80)`, () => {
    for (const build of [NONE, SPEED, AREA, FLETCHING, RELIQUARY]) {
      it(`l.132, the column of the path, with the knight still, ${build.name}: on every tick of its flight the first glaive lies on the line from the place of the throw to the place the body stood, the row's speed by the build's flight speed a tick out to \`w_glaive_throw_L\` and back; it is caught when it has flown twice the throw${r.form === 'evolved' ? '; the second glaive the same on the opposite way, `w_glaive_second_throw_L` long (l.537, l.541)' : ''}; the circle shown is \`w_glaive_radius_L\` by the build's Area`, () => {
        const b = bed(r, build);
        const target = foe(b, SPREAD * TURN, b.throwL * NEAR);
        const from = { ...b.fx.state.rider.pos };
        const log = ride(b, whole(b) + 1);
        // The glaives of the first throw: those first shown on the tick its wind-up ends.
        const ids = idsOf(log).filter((id) => pathOf(log, id)[0]!.n === b.wind);
        expect(ids.length).toBe(b.own);
        ids.forEach((id, i) => {
          const throwL = i === 0 ? b.throwL : b.secondL;
          const way = wayTo(from, target.pos) + (i === 0 ? 0 : TURN / 2);
          const path = pathOf(log, id);
          const home = flight(b, throwL);
          expect(path.length + 1, `glaive ${i}, the ticks of its flight`).toBeGreaterThanOrEqual(home.low);
          expect(path.length + 1, `glaive ${i}, the ticks of its flight`).toBeLessThanOrEqual(home.high);
          path.forEach((p, at) => {
            const k = at + 1;
            expect(p.n).toBe(b.wind + at);
            const due = place(b, from, way - b.face, out(b, throwL, k));
            expect(apart(p.pos, due), `glaive ${i}, tick ${k} of its flight`).toBeCloseTo(0, DIGITS);
            expect(p.r).toBeCloseTo(b.radius, DIGITS);
          });
          expect(ticksOf(log, 'catch')).toContain(b.wind + path.length);
        });
      });
    }

    it('l.132, "toward the target\'s position": the glaive leaves on the line to the place the body stands on the tick of the throw: not where it stood when the wind-up began, and not ahead of it', () => {
      const b = bed(r);
      const target = foe(b, 0, b.throwL * NEAR);
      const began = { ...target.pos };
      const side = place(b, { x: 0, y: 0 }, TURN / 4, b.step * DRIFT);
      // The body goes across the way through the whole wind-up; the test moves it before each tick is run.
      const log = ride(b, b.wind + 1, () => {
        target.prev = { ...target.pos };
        target.pos = { x: target.pos.x + side.x, y: target.pos.y + side.y };
      });
      const last = log.at(-1)!;
      expect(last.seen.length).toBe(b.own);
      const first = last.seen[0]!;
      // The premise: the place at the throw, the place a tick before and the place the wind-up began at are three ways apart.
      expect(turned(wayTo(last.at, target.pos), wayTo(last.at, began))).toBeGreaterThan(turned(wayTo(last.at, target.pos), wayTo(last.at, target.prev)));
      expect(turned(wayTo(last.at, target.pos), wayTo(last.at, target.prev))).toBeGreaterThan(0);
      expect(turned(wayTo(last.at, first), wayTo(last.at, target.pos))).toBeCloseTo(0, DIGITS);
    });

    it('l.132, the throw: the glaive leaves from the place the knight stands on the tick of the throw, on the line from there to the body: not from, and not aimed from, where he was a tick before', () => {
      const b = bed(r);
      const target = foe(b, 0, b.throwL * NEAR);
      const rider = b.fx.state.rider;
      const side = place(b, { x: 0, y: 0 }, TURN / 4, b.step * DRIFT);
      // The knight goes across the way through the whole wind-up; the test moves him before each tick is run.
      const log = ride(b, b.wind + 1, () => {
        rider.prev = { ...rider.pos };
        rider.pos = { x: rider.pos.x + side.x, y: rider.pos.y + side.y };
      });
      const last = log.at(-1)!;
      const first = last.seen[0]!;
      expect(turned(wayTo(last.at, target.pos), wayTo(rider.prev, target.pos))).toBeGreaterThan(0);
      expect(apart(first, last.at)).toBeCloseTo(b.step, DIGITS);
      expect(turned(wayTo(last.at, first), wayTo(last.at, target.pos))).toBeCloseTo(0, DIGITS);
    });

    it('l.132, "flies straight out its throw distance": the knight rides off across the way and the body is moved while the glaive is out: on every tick of the out leg it lies on the line of the throw, one step farther from the place of the throw', () => {
      const b = bed(r);
      const target = foe(b, 0, b.throwL * NEAR);
      const rider = b.fx.state.rider;
      const from = { ...rider.pos };
      const aimed = { ...target.pos };
      const side = place(b, { x: 0, y: 0 }, TURN / 4, b.step * DRIFT);
      const legOut = Math.floor(b.throwL / b.step - EDGE);
      const log = ride(b, b.wind + legOut, (n) => {
        if (n <= b.wind) return;
        rider.prev = { ...rider.pos };
        rider.pos = { x: rider.pos.x + side.x, y: rider.pos.y + side.y };
        target.prev = { ...target.pos };
        target.pos = { x: target.pos.x - side.x, y: target.pos.y - side.y };
      });
      const path = pathOf(log, idsOf(log)[0]!);
      expect(path.length).toBe(legOut);
      path.forEach((p, at) => expect(apart(p.pos, place(b, from, wayTo(from, aimed) - b.face, (at + 1) * b.step)), `tick ${at + 1} of its flight`).toBeCloseTo(0, DIGITS));
    });

    it('l.132, "then flies back toward the knight\'s current position at the same speed", and its last column: the knight rides off across the way once the glaive is out: on every tick after the turn the glaive is one step nearer along the line to the place he stands on that tick; the beat catch is said at his place of its tick', () => {
      const b = bed(r);
      foe(b, 0, b.throwL * NEAR);
      const rider = b.fx.state.rider;
      const side = place(b, { x: 0, y: 0 }, TURN / 4, b.step * DRIFT);
      const turnAt = b.wind + Math.ceil(b.throwL / b.step + EDGE);
      // He rides slower than the glaive flies, so it comes home: the bound is twice a still knight's flight.
      const log = ride(b, b.wind + flight(b, b.throwL).high + flight(b, b.throwL).high, (n) => {
        if (n <= b.wind) return;
        rider.prev = { ...rider.pos };
        rider.pos = { x: rider.pos.x + side.x, y: rider.pos.y + side.y };
      });
      const path = pathOf(log, idsOf(log)[0]!);
      const back = path.filter((p) => p.n > turnAt);
      // The premise: the back leg is longer than a still knight's, and over before the watch is.
      expect(back.length).toBeGreaterThan(flight(b, b.throwL).high - Math.floor(b.throwL / b.step));
      expect(path.at(-1)!.n).toBeLessThan(log.at(-1)!.n);
      back.forEach((p) => {
        const before = path.find((q) => q.n === p.n - 1)!;
        expect(apart(p.pos, before.pos), `tick ${p.n}`).toBeCloseTo(b.step, DIGITS);
        expect(turned(wayTo(before.pos, p.pos), wayTo(before.pos, p.at)), `tick ${p.n}`).toBeCloseTo(0, DIGITS);
      });
      const caught = log.find((t) => t.n === path.at(-1)!.n + 1)!;
      const beats = caught.said.filter((s) => s.beat === 'catch');
      expect(beats.length).toBe(1);
      expect(apart(beats[0]!.pos, caught.at)).toBeCloseTo(0, DIGITS);
      // It was within a step of him when he caught it.
      expect(apart(path.at(-1)!.pos, caught.at)).toBeLessThanOrEqual(b.step * (1 + EDGE));
    });
  });

  describe(`rime_glaive.ts, ${r.label}: who is hit (BALANCE-weapons.md l.526, l.527, l.539)`, () => {
    for (const build of [NONE, FLETCHING]) {
      it(`l.527 \`w_glaive_pierce\`, once per leg, and l.539 (pierce does nothing), ${build.name}: ${SHARES.length} bodies on the line of the throw each take 2 hits a throw, the first in the order out from the knight and the second in the order back; the next throw hits each again`, () => {
        const b = bed(r, build);
        const line = SHARES.map((share) => foe(b, 0, b.throwL * share));
        ride(b, b.gap + whole(b));
        const first = line.map((e) => hitsOn(b, e).filter((h) => h.tick < b.gap));
        for (const hits of first) expect(hits.length).toBe(2);
        const outLeg = first.map((hits) => hits[0]!.tick);
        const backLeg = first.map((hits) => hits[1]!.tick);
        expect(outLeg).toEqual([...outLeg].sort((p, q) => p - q));
        expect(backLeg).toEqual([...backLeg].sort((p, q) => q - p));
        expect(new Set(outLeg).size).toBe(SHARES.length);
        expect(Math.max(...outLeg)).toBeLessThan(Math.min(...backLeg));
        for (const e of line) expect(hitsOn(b, e).filter((h) => h.tick >= b.gap).length).toBe(2);
      });
    }

    it('l.132, on contact: a body on the line is hit on the out leg on the tick the glaive\'s edge first comes to its centre, and on the back leg on the tick its edge first comes to it again', () => {
      const b = bed(r);
      const at = b.throwL * NEAR;
      const e = foe(b, 0, at);
      ride(b, whole(b));
      const outK = Math.ceil((at - b.radius) / b.step - EDGE);
      const backK = Math.ceil((b.throwL + b.throwL - at - b.radius) / b.step - EDGE);
      const ticks = hitsOn(b, e).map((h) => h.tick - b.wind + 1);
      expect(ticks.length).toBe(2);
      expect(Math.abs(ticks[0]! - outK)).toBeLessThanOrEqual(Math.ceil((at - b.radius) / b.step + EDGE) - outK);
      expect(Math.abs(ticks[1]! - backK)).toBeLessThanOrEqual(Math.ceil((b.throwL + b.throwL - at - b.radius) / b.step + EDGE) - backK);
    });

    for (const build of [NONE, AREA]) {
      it(`l.519 to l.524 \`w_glaive_throw_L\`, l.526 \`w_glaive_radius_L\` and l.539 (Area: the size, not the throw), ${build.name}: a body a hair inside the throw and the radius on the line is hit on each leg and one a hair past it 0 times; a body a hair inside the radius beside the line is hit on each leg and one a hair outside it 0 times${r.form === 'evolved' ? '; the same behind the knight by `w_glaive_second_throw_L`' : '; a body behind the knight 0 times'}`, () => {
        const b = bed(r, build);
        // The aimed body is the nearest: the others stand farther out.
        const aimed = foe(b, 0, b.throwL * NEAR * NEAR);
        const inside = [foe(b, 0, b.throwL + b.radius * (1 - HAIR)), still(b.fx, ...across(b, b.throwL * NEAR, b.radius * (1 - HAIR))), still(b.fx, ...across(b, b.throwL * NEAR, -b.radius * (1 - HAIR)))];
        const outside = [foe(b, 0, b.throwL + b.radius * (1 + HAIR)), still(b.fx, ...across(b, b.throwL * NEAR, b.radius * (1 + HAIR))), still(b.fx, ...across(b, b.throwL * NEAR, -b.radius * (1 + HAIR)))];
        const behindIn = foe(b, TURN / 2, b.secondL > 0 ? b.secondL + b.radius * (1 - HAIR) : b.throwL * NEAR + b.radius);
        const behindOut = foe(b, TURN / 2, (b.secondL > 0 ? b.secondL : b.throwL * NEAR + b.radius) + b.radius * (1 + HAIR));
        ride(b, whole(b));
        expect(hitsOn(b, aimed).length).toBe(2);
        inside.forEach((e, i) => expect(hitsOn(b, e).length, `inside ${i}`).toBe(2));
        outside.forEach((e, i) => expect(hitsOn(b, e).length, `outside ${i}`).toBe(0));
        expect(hitsOn(b, behindIn).length).toBe(b.own > 1 ? 2 : 0);
        expect(hitsOn(b, behindOut).length).toBe(0);
      });
    }

    for (const kind of ['elite', 'giant', 'boss', 'lord'] as const) {
      it(`l.539, Big targets: a lone ${kind} takes the out pass and the back pass of every throw, each the row's hit in full`, () => {
        const b = bed(r);
        // A lord: form boss with the class Lord (src/sim/contract/types.ts l.678).
        const big = foe(b, 0, b.throwL * NEAR, kind === 'lord' ? 'boss' : kind);
        if (kind === 'lord') big.hpClass = 'Lord';
        ride(b, b.gap + whole(b));
        const hits = hitsOn(b, big);
        expect(hits.length).toBe(2 + 2);
        for (const h of hits) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
      });
    }

    it('l.527, once per leg: a body of a size the glaive is inside for more than a tick on each leg takes 2 hits a throw', () => {
      const b = bed(r);
      const big = foe(b, 0, b.throwL * NEAR, 'boss');
      // The test's own size of a body: more than two steps of the glaive, and short of the knight.
      big.hurtRadius = b.step + b.step + b.step;
      expect(big.hurtRadius + b.radius).toBeLessThan(b.throwL * NEAR);
      ride(b, whole(b));
      expect(hitsOn(b, big).length).toBe(2);
    });

    it('l.526 `w_glaive_radius_L`, on contact with a body of a size: a body whose own radius is laid by hand is hit on each leg where its edge is a hair inside the glaive\'s radius of the line, and 0 times where its edge is a hair outside it', () => {
      const b = bed(r);
      // The aimed body is the nearest: the others stand farther out.
      const aimed = foe(b, 0, b.throwL * NEAR * NEAR);
      // The test's own size of a body: the glaive's radius.
      const size = b.radius;
      const inside = still(b.fx, ...across(b, b.throwL * NEAR, b.radius + size * (1 - HAIR)));
      const outside = still(b.fx, ...across(b, b.throwL * NEAR, -(b.radius + size * (1 + HAIR))));
      inside.hurtRadius = size;
      outside.hurtRadius = size;
      ride(b, whole(b));
      expect(hitsOn(b, aimed).length).toBe(2);
      expect(hitsOn(b, inside).length).toBe(2);
      expect(hitsOn(b, outside).length).toBe(0);
    });

    it('as built (rime_glaive.ts l.146; frame.ts, foes), the view laid by hand narrower than the throw: a body on the line of the throw whose centre is outside the view and its margin starts no throw alone, and is hit on each leg of a throw at a body in view', () => {
      const margin = settingNumber('aim_view_margin_L');
      const narrow = () => {
        const b = bed(r);
        // The half of the view with its margin: half a throw, or the margin alone where that is more.
        const half = Math.max(margin, b.throwL * NEAR);
        b.fx.state.view.w = (half - margin) * 2;
        b.fx.state.view.h = (half - margin) * 2;
        // The premise: a place between the view's margin and the throw's end.
        expect(half).toBeLessThan(b.throwL);
        return { b, half, far: half + (b.throwL - half) * NEAR };
      };
      const alone = narrow();
      foe(alone.b, 0, alone.far);
      expect(ticksOf(ride(alone.b, alone.b.gap), 'fire')).toEqual([]);

      const { b, half, far } = narrow();
      const aimed = foe(b, 0, half * NEAR);
      const unseen = foe(b, 0, far);
      ride(b, whole(b));
      expect(hitsOn(b, aimed).length).toBe(2);
      expect(hitsOn(b, unseen).length).toBe(2);
    });

    it('as built (rime_glaive.ts l.146; frame.ts, byNearThenOld): two bodies inside the first tick\'s stretch are both hit on the tick of the throw by each glaive of it, the nearer to the knight first, whichever was laid first', () => {
      for (const nearFirst of [true, false]) {
        const b = bed(r);
        const spots = [b.step * NEAR * NEAR, b.step * NEAR];
        if (!nearFirst) spots.reverse();
        const bodies = spots.map((at) => foe(b, 0, at));
        const nearer = bodies[nearFirst ? 0 : 1]!;
        const farther = bodies[nearFirst ? 1 : 0]!;
        ride(b, b.wind + 1);
        const hits = b.fx.hits.filter((h) => h.kind !== 'status').map((h) => [h.enemyId, h.tick]);
        expect(hits, `the nearer laid ${nearFirst ? 'first' : 'second'}`).toEqual(Array.from({ length: b.own }, () => [[nearer.id, b.wind], [farther.id, b.wind]]).flat());
      }
    });

    it('l.132, the path ends at the knight: he is moved by hand a share of a step up the line on the tick after the throw, so the last stretch of the back leg is shorter than a step; a body laid behind him, past the glaive\'s radius by less than what that stretch is short of a step, takes 0 hits on the tick of the last catch', () => {
      const moved = (past: number | null) => {
        const b = bed(r);
        foe(b, 0, b.throwL * NEAR);
        const rider = b.fx.state.rider;
        let behind: Enemy | null = null;
        const log = ride(b, whole(b), (n) => {
          if (n !== b.wind + 1) return;
          rider.prev = { ...rider.pos };
          rider.pos = place(b, rider.pos, 0, b.step * DRIFT);
          if (past !== null) behind = foe(b, TURN / 2, b.radius + past);
        });
        return { b, log, behind: behind as Enemy | null };
      };
      const first = moved(null);
      const catches = ticksOf(first.log, 'catch');
      expect(catches.length).toBe(first.b.own);
      const lastCatch = Math.max(...catches);
      // The glaive thrown at the body ahead is the first of the throw; what its last stretch is short of a step.
      const shown = pathOf(first.log, idsOf(first.log)[0]!).at(-1)!;
      expect(shown.n).toBe(lastCatch - 1);
      const short = first.b.step - apart(shown.pos, first.b.fx.state.rider.pos);
      // The premise: the last stretch is short of a step by more than a hair of one.
      expect(short).toBeGreaterThan(first.b.step * HAIR);
      const second = moved(short * NEAR);
      expect(ticksOf(second.log, 'catch')).toEqual(catches);
      expect(second.behind).not.toBeNull();
      expect(hitsOn(second.b, second.behind!).filter((h) => h.tick === lastCatch).length).toBe(0);
    });
  });

  describe(`rime_glaive.ts, ${r.label}: the hit (BALANCE-weapons.md l.519 to l.524, l.528, l.539; BALANCE-build.md l.30, l.87)`, () => {
    it('l.519 to l.524 `w_glaive_damage`, l.539 Damage, and the facts of contract 2 (as built: src/sim/contract/modules.ts, EnemyHit; rime_glaive.ts l.153 to l.155): with the most Damage a build holds every pass is the row\'s damage by the build\'s gain, a direct hit that says it pierces, from a place on the line of the throw no farther than a step and the radius from the body, with no crit at a chance of 0', () => {
      const b = bed(r, DAMAGE);
      const e = foe(b, 0, b.throwL * NEAR);
      const from = { ...b.fx.state.rider.pos };
      ride(b, whole(b));
      const hits = hitsOn(b, e);
      expect(hits.length).toBe(2);
      for (const h of hits) {
        expect(h.amount).toBeCloseTo(b.damage, DIGITS);
        expect([h.kind, h.pierces, h.crit]).toEqual(['direct', true, false]);
        expect(turned(wayTo(from, h.from!), wayTo(from, e.pos))).toBeCloseTo(0, DIGITS);
        expect(apart(h.from!, e.pos)).toBeLessThanOrEqual(b.step + b.radius);
      }
      // The out pass says a place nearer the knight than the body, the back pass one farther.
      expect(apart(hits[0]!.from!, from)).toBeLessThan(apart(e.pos, from));
      expect(apart(hits[1]!.from!, from)).toBeGreaterThan(apart(e.pos, from));
    });

    it('l.539, Critical hits: with the build\'s crit chance at the whole every pass on every body is a crit, the same hit of a ride with none by `crit_damage_mult`', () => {
      const hitsAt = (critChancePct: number) => {
        const b = bed(r);
        b.fx.state.build.derived.critChancePct = critChancePct;
        for (const share of SHARES) foe(b, 0, b.throwL * share);
        ride(b, whole(b));
        return b.fx.hits.filter((h) => h.kind !== 'status');
      };
      const plain = hitsAt(0);
      const crit = hitsAt(PERCENT);
      expect(plain.length).toBe(SHARES.length * 2);
      expect(crit.length).toBe(plain.length);
      expect(settingNumber('crit_damage_mult')).toBeGreaterThan(1);
      crit.forEach((h, i) => {
        const twin = plain[i]!;
        expect([h.enemyId, h.tick, h.kind, h.crit, twin.crit]).toEqual([twin.enemyId, twin.tick, twin.kind, true, false]);
        expect(h.amount).toBeCloseTo(twin.amount * settingNumber('crit_damage_mult'), DIGITS);
      });
    });

    it(`l.539, Critical hits per pass: with the build's crit chance at half the whole, among the ${WATCH} throws on ${SHARES.length} bodies there is a throw of which one pass on a body is a crit and the other pass on that body is not; each crit is the plain hit by \`crit_damage_mult\``, () => {
      const b = bed(r);
      b.fx.state.build.derived.critChancePct = PERCENT * NEAR;
      const line = SHARES.map((share) => foe(b, 0, b.throwL * share));
      ride(b, WATCH * b.gap);
      let mixed = 0;
      for (const e of line) {
        const hits = hitsOn(b, e);
        expect(hits.length).toBe(WATCH * 2);
        for (const h of hits) expect(h.amount).toBeCloseTo(b.damage * (h.crit ? settingNumber('crit_damage_mult') : 1), DIGITS);
        for (let n = 0; n < WATCH; n++) if (hits[n + n]!.crit !== hits[n + n + 1]!.crit) mixed += 1;
      }
      expect(mixed).toBeGreaterThan(0);
    });

    it(`l.523 \`w_glaive_chill\`, l.528 and BALANCE-build.md l.87: ${bedChill(r) ? 'each pass lays 1 stack of Chill for `status_chill_s` from the tick of its hit: 2 stacks after one throw' : 'a pass lays 0 stacks of Chill'}`, () => {
      const b = bed(r);
      const e = foe(b, 0, b.throwL * NEAR);
      ride(b, whole(b));
      const hits = hitsOn(b, e);
      expect(hits.length).toBe(2);
      expect(chillOf(e)).toEqual(b.chill ? hits.map((h) => h.tick + b.fx.ctx.ticks(settingNumber('status_chill_s'))) : []);
      expect(settingNumber('status_chill_stacks_to_freeze')).toBeGreaterThan(2);
    });

    it('BALANCE-build.md l.30, speed and shape taken at the launch: the build\'s flight speed and Area are raised by hand on the tick after the throw: the glaive in flight keeps its step and its size to the catch, and is hit-wide as it is shown: a body a hair outside the radius of the throw beside the line takes 0 hits', () => {
      const b = bed(r);
      const e = foe(b, 0, b.throwL * NEAR * NEAR);
      const beside = still(b.fx, ...across(b, b.throwL * NEAR, b.radius * (1 + HAIR)));
      const d = b.fx.state.build.derived;
      const more = { speed: bed(r, FLETCHING).fx.state.build.derived.flightSpeedMult, area: bed(r, AREA).fx.state.build.derived.areaMult };
      expect([more.speed > d.flightSpeedMult, b.radius * more.area > b.radius * (1 + HAIR)]).toEqual([true, true]);
      const from = { ...b.fx.state.rider.pos };
      const log = ride(b, whole(b), (n) => {
        if (n !== b.wind + 1) return;
        d.flightSpeedMult = more.speed;
        d.areaMult = more.area;
      });
      const path = pathOf(log, idsOf(log)[0]!);
      expect(path.length + 1).toBeGreaterThanOrEqual(flight(b, b.throwL).low);
      path.forEach((p, at) => {
        expect(apart(p.pos, from), `tick ${at + 1} of its flight`).toBeCloseTo(out(b, b.throwL, at + 1), DIGITS);
        expect(p.r).toBeCloseTo(b.radius, DIGITS);
      });
      expect(hitsOn(b, e).length).toBe(2);
      expect(hitsOn(b, beside).length).toBe(0);
    });

    it('l.539, Attack speed, and l.519 to l.524 `w_glaive_damage`: with the most Attack speed a build holds every pass is the row\'s damage, the hit of a build without it', () => {
      const b = bed(r, SPEED);
      const none = bed(r);
      expect(b.fx.state.build.derived.attackRateMult).toBeGreaterThan(none.fx.state.build.derived.attackRateMult);
      expect(b.damage).toBeCloseTo(none.damage, DIGITS);
      const e = foe(b, 0, b.throwL * NEAR);
      ride(b, whole(b));
      const hits = hitsOn(b, e);
      expect(hits.length).toBeGreaterThanOrEqual(2);
      for (const h of hits) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
    });

    it('as built (rime_glaive.ts l.153 to l.155): each pass says the place the glaive stood on at the end of the tick before, where the stretch of the pass\'s tick began', () => {
      const b = bed(r);
      const e = foe(b, 0, b.throwL * NEAR);
      const log = ride(b, whole(b));
      const path = pathOf(log, idsOf(log)[0]!);
      const hits = hitsOn(b, e);
      expect(hits.length).toBe(2);
      for (const h of hits) {
        const before = path.find((p) => p.n === h.tick - 1);
        // The premise: neither pass is on the tick of the throw.
        expect(before).toBeDefined();
        expect(apart(h.from!, before!.pos)).toBeCloseTo(0, DIGITS);
        expect(apart(h.from!, e.pos)).toBeGreaterThan(0);
      }
    });

    it('BALANCE-build.md l.30, the hit taken at the launch: the slot is laid by hand to another row of the weapon, of another damage and the other word of `w_glaive_chill`, on the tick after the throw: each pass of the glaive in flight is the hit of the row it was thrown on, and lays that row\'s Chill or none', () => {
      const b = bed(r);
      const other = rows.find((o) => bed(o).chill !== b.chill && bed(o).damage !== b.damage);
      expect(other).toBeDefined();
      const e = foe(b, 0, b.throwL * NEAR);
      ride(b, whole(b), (n) => {
        if (n !== b.wind + 1) return;
        b.fx.slot.rank = other!.rank;
        b.fx.slot.form = other!.form;
      });
      const hits = hitsOn(b, e);
      expect(hits.length).toBe(2);
      for (const h of hits) expect(h.amount).toBeCloseTo(b.damage, DIGITS);
      expect(chillOf(e).length).toBe(b.chill ? hits.length : 0);
    });
  });

  describe(`rime_glaive.ts, ${r.label}: the aim (BALANCE-weapons.md l.68, l.71, l.75, l.539)`, () => {
    it('l.539 and l.68 `aim_reach_nearest_L`: with a body a hair inside the reach a glaive is thrown; with one a hair past it the beat fire is said 0 times and 0 glaives are shown', () => {
      const inside = bed(r);
      foe(inside, 0, reach * (1 - HAIR));
      const thrown = ride(inside, inside.wind + 1);
      expect(ticksOf(thrown, 'fire')).toEqual([0]);
      expect(thrown.at(-1)!.seen.length).toBe(inside.own);
      const outside = bed(r);
      foe(outside, 0, reach * (1 + HAIR));
      const held = ride(outside, WATCH * outside.gap);
      expect(ticksOf(held, 'fire')).toEqual([]);
      expect(idsOf(held)).toEqual([]);
    });

    it('l.75 `aim_hold_when_empty`: the cooldown is kept full while nothing is in reach: a body comes into reach after a period and a half, the beat fire is said on that tick and the glaive is first shown a wind-up later; the next throw starts one period after that tick', () => {
      const b = bed(r);
      const target = foe(b, 0, reach * (1 + HAIR));
      const wait = b.gap + Math.floor(b.gap * NEAR);
      const log = ride(b, wait + b.gap + b.wind + 1, (n) => {
        if (n !== wait) return;
        // The test moves it into reach before this tick is run.
        target.prev = { ...target.pos };
        target.pos = place(b, b.fx.state.rider.pos, 0, b.throwL * NEAR);
      });
      expect(ticksOf(log, 'fire')).toEqual([wait, wait + b.gap]);
      expect([...new Set(idsOf(log).map((id) => pathOf(log, id)[0]!.n))]).toEqual([wait + b.wind, wait + b.gap + b.wind]);
    });

    it('l.539, Nearest: of two bodies in reach the glaive leaves at the nearer, whichever was laid first', () => {
      for (const nearFirst of [true, false]) {
        const b = bed(r);
        const spots: [number, number][] = [[0, b.throwL * NEAR], [SPREAD * TURN, b.throwL * NEAR * (1 + HAIR)]];
        if (!nearFirst) spots.reverse();
        const bodies = spots.map(([turn, at]) => foe(b, turn, at));
        const nearer = bodies[nearFirst ? 0 : 1]!;
        const last = ride(b, b.wind + 1).at(-1)!;
        expect(last.seen.length).toBe(b.own);
        expect(turned(wayTo(last.at, last.seen[0]!), wayTo(last.at, nearer.pos)), `the nearer laid ${nearFirst ? 'first' : 'second'}`).toBeCloseTo(0, DIGITS);
      }
    });

    it('l.71 `aim_view_margin_L`, the view laid by hand narrower than the reach: a body in reach whose centre is outside the view and its margin starts no throw; with a body in view farther off the glaive leaves at the one in view', () => {
      const alone = bed(r);
      alone.fx.state.view.w = reach;
      alone.fx.state.view.h = reach;
      const outL = reach * NEAR + settingNumber('aim_view_margin_L') * (1 + HAIR);
      const inL = reach * NEAR + settingNumber('aim_view_margin_L') * (1 - HAIR);
      // The premise: outside the view and its margin, and inside the reach.
      expect(outL).toBeLessThan(reach);
      still(alone.fx, ...across(alone, 0, outL));
      const held = ride(alone, alone.gap);
      expect(ticksOf(held, 'fire')).toEqual([]);
      expect(idsOf(held)).toEqual([]);

      const b = bed(r);
      b.fx.state.view.w = reach;
      b.fx.state.view.h = reach;
      still(b.fx, ...across(b, 0, outL));
      const seen = still(b.fx, ...across(b, inL, -outL * HAIR));
      const last = ride(b, b.wind + 1).at(-1)!;
      expect(last.seen.length).toBe(b.own);
      expect(turned(wayTo(last.at, last.seen[0]!), wayTo(last.at, seen.pos))).toBeCloseTo(0, DIGITS);
    });

    it('l.68 `aim_reach_nearest_L` on the tick of the throw: a body in reach when the attack starts is moved by hand a hair past the reach before the wind-up ends: the beat fire was said once and 0 glaives are shown in the period', () => {
      const b = bed(r);
      const target = foe(b, 0, b.throwL * NEAR);
      const log = ride(b, b.gap, (n) => {
        if (n !== b.wind) return;
        // The test moves it out of reach before the tick of the throw is run.
        target.prev = { ...target.pos };
        target.pos = place(b, b.fx.state.rider.pos, 0, reach * (1 + HAIR));
      });
      expect(ticksOf(log, 'fire')).toEqual([0]);
      expect(idsOf(log)).toEqual([]);
    });

    it('l.75 `aim_hold_when_empty` on the tick of the throw: a body in reach when the attack starts is moved by hand a hair past the reach before the wind-up ends and back into reach, on the next tick or half a period later: no cooldown was spent on the throw that did not leave: the beat fire is said anew on the tick the body is back in reach, the glaive is first shown a wind-up later, and the next throw starts one period after that start', () => {
      const laidBed = bed(r);
      for (const back of [laidBed.wind + 1, laidBed.wind + Math.floor(laidBed.gap * NEAR)]) {
        const b = bed(r);
        const rider = b.fx.state.rider;
        const target = foe(b, 0, b.throwL * NEAR);
        const stood = { ...target.pos };
        // The premise: it is back in reach before the period of the first start is over.
        expect(back).toBeLessThan(b.gap);
        const log = ride(b, back + b.gap + b.wind + 1, (n) => {
          if (n !== b.wind && n !== back) return;
          // The test moves it before the tick is run: out of reach, then back to where it stood.
          target.prev = { ...target.pos };
          target.pos = n === back ? { ...stood } : place(b, rider.pos, 0, reach * (1 + HAIR));
        });
        expect(ticksOf(log, 'fire'), `back on tick ${back}`).toEqual([0, back, back + b.gap]);
        expect([...new Set(idsOf(log).map((id) => pathOf(log, id)[0]!.n))], `back on tick ${back}`).toEqual([back + b.wind, back + b.gap + b.wind]);
      }
    });

    it('l.71 `aim_view_margin_L` on the tick of the throw, the view laid by hand narrower than the reach: of two bodies in reach, the nearer outside the view and its margin and the farther inside them, the glaive leaves at the farther', () => {
      const b = bed(r);
      const view = b.fx.state.view;
      view.w = reach;
      view.h = reach;
      const margin = settingNumber('aim_view_margin_L');
      const unseen = still(b.fx, ...across(b, 0, reach * NEAR + margin * (1 + HAIR)));
      const inner = reach * NEAR + margin * (1 - HAIR);
      const seen = still(b.fx, ...across(b, inner, -inner));
      const from = b.fx.state.rider.pos;
      // The premise: both in reach; the nearer outside the view and its margin, the farther inside them.
      expect(apart(unseen.pos, from)).toBeLessThan(apart(seen.pos, from));
      expect(apart(seen.pos, from)).toBeLessThan(reach);
      const off = (e: Enemy): number => Math.max(Math.abs(e.pos.x - view.x) - view.w * NEAR, Math.abs(e.pos.y - view.y) - view.h * NEAR);
      expect(off(unseen)).toBeGreaterThan(margin);
      expect(off(seen)).toBeLessThan(margin);
      const last = ride(b, b.wind + 1).at(-1)!;
      expect(last.seen.length).toBe(b.own);
      expect(turned(wayTo(last.at, last.seen[0]!), wayTo(last.at, seen.pos))).toBeCloseTo(0, DIGITS);
    });
  });

  describe(`rime_glaive.ts, ${r.label}: the Quiver and the stats that do nothing (BALANCE-weapons.md l.529, l.539)`, () => {
    it('l.539, Projectile count, and l.529: with the Quiver at its last rank a throw is the row\'s glaives and the Quiver\'s; the row\'s first leaves at the nearest, the Quiver\'s each at the next nearest in turn; no more are shown on one tick than that count', () => {
      const b = bed(r, QUIVER);
      const extra = b.glaives - b.own;
      // One body more than the Quiver's glaives, each farther out and a turn on from the last.
      const bodies = Array.from({ length: extra + 1 }, (_, i) => foe(b, (i + 1) * SPREAD * TURN, b.throwL * NEAR * (1 + i * HAIR)));
      const log = ride(b, b.gap);
      const ids = idsOf(log);
      expect(ids.length).toBe(b.glaives);
      const first = ids.map((id) => pathOf(log, id)[0]!);
      for (const p of first) expect(p.n).toBe(b.wind);
      const from = first[0]!.at;
      expect(turned(wayTo(from, first[0]!.pos), wayTo(from, bodies[0]!.pos))).toBeCloseTo(0, DIGITS);
      for (let i = 1; i < b.own; i++) expect(turned(wayTo(from, first[i]!.pos), wayTo(from, bodies[0]!.pos) + TURN / 2), `the row's glaive ${i}`).toBeCloseTo(0, DIGITS);
      for (let i = 0; i < extra; i++) expect(turned(wayTo(from, first[b.own + i]!.pos), wayTo(from, bodies[i + 1]!.pos)), `the Quiver's glaive ${i}`).toBeCloseTo(0, DIGITS);
      expect(Math.max(...log.map((t) => t.seen.length))).toBe(b.glaives);
    });

    it('l.539, Projectile count, fewer bodies than glaives (as built: rime_glaive.ts l.58, l.59): of two bodies the farther draws the Quiver\'s first glaive and the nearer every other glaive of the Quiver', () => {
      const b = bed(r, QUIVER);
      const extra = b.glaives - b.own;
      const nearer = foe(b, 0, b.throwL * NEAR);
      const farther = foe(b, SPREAD * TURN, b.throwL * NEAR * (1 + HAIR));
      const last = ride(b, b.wind + 1).at(-1)!;
      expect(last.seen.length).toBe(b.glaives);
      const ways = last.seen.slice(b.own).map((s) => wayTo(last.at, s));
      expect(turned(ways[0]!, wayTo(last.at, farther.pos))).toBeCloseTo(0, DIGITS);
      for (let i = 1; i < extra; i++) expect(turned(ways[i]!, wayTo(last.at, nearer.pos)), `the Quiver's glaive ${i}`).toBeCloseTo(0, DIGITS);
    });

    it('l.539, Projectile count, on one body: the row\'s glaive at it deals the full hit on each leg, and of the Quiver\'s glaives as many passes as `quiver_extra_same_target_cap` deal the Quiver\'s share, a throw; the next throw\'s the same again', () => {
      const b = bed(r, QUIVER);
      const e = foe(b, 0, b.throwL * NEAR);
      const share = b.fx.state.build.derived.more['quiverHitShare']!;
      // The premise: the Quiver's hit is not the full hit.
      expect(share).toBeLessThan(1);
      ride(b, b.gap + whole(b));
      const cap = settingNumber('quiver_extra_same_target_cap');
      for (const n of [0, 1]) {
        const amounts = hitsOn(b, e).filter((h) => h.tick >= n * b.gap && h.tick < (n + 1) * b.gap).map((h) => h.amount).sort((p, q) => q - p);
        expect(amounts.length, `throw ${n}`).toBe(2 + cap);
        for (let i = 0; i < 2; i++) expect(amounts[i]!).toBeCloseTo(b.damage, DIGITS);
        for (let i = 2; i < amounts.length; i++) expect(amounts[i]!).toBeCloseTo(b.damage * share, DIGITS);
      }
    });

    it(`l.529: with no gain of the build the most glaives shown on one tick of ${WATCH} periods is the row's count, and that many are`, () => {
      const b = bed(r);
      foe(b, 0, b.throwL * NEAR);
      const log = ride(b, WATCH * b.gap);
      expect(Math.max(...log.map((t) => t.seen.length))).toBe(b.own);
    });

    it(`l.529 against the rows, the most Attack speed a build holds (the rows hold, no cap is built, as the lead ruled on longbow.ts l.302): over ${WATCH + WATCH} periods the most glaives shown on one tick is what the row's throw, speed and period give: each throw's glaives fly their two legs, and a throw starts every period`, () => {
      const b = bed(r, SPEED);
      foe(b, 0, b.throwL * NEAR);
      const log = ride(b, (WATCH + WATCH) * b.gap);
      // The glaives in flight at once, by the ticks a glaive is shown for (one fewer than the tick of its catch).
      const alive = (shownFirst: number, shownSecond: number): number => {
        let most = 0;
        for (const t of log) {
          let n = 0;
          for (let a = 0; a * b.gap <= t.n; a++) {
            const into = t.n - (a * b.gap + b.wind);
            if (into >= 0 && into < shownFirst) n += 1;
            if (b.own > 1 && into >= 0 && into < shownSecond) n += b.own - 1;
          }
          most = Math.max(most, n);
        }
        return most;
      };
      const most = Math.max(...log.map((t) => t.seen.length));
      expect(most).toBeGreaterThanOrEqual(alive(flight(b, b.throwL).low - 1, flight(b, b.secondL).low - 1));
      expect(most).toBeLessThanOrEqual(alive(flight(b, b.throwL).high - 1, flight(b, b.secondL).high - 1));
    });

    it(`l.539, Duration does nothing: with the Reliquary at its last rank the glaives shown, the beats, the hits and the Chill of ${WATCH} throws are those of a build without it, tick for tick`, () => {
      const seen = (build: Build) => {
        const b = bed(r, build);
        const line = SHARES.map((share) => foe(b, 0, b.throwL * share));
        const held: unknown[] = [];
        const log = ride(b, WATCH * b.gap, () => held.push(line.map((e) => [chillOf(e), e.stunUntil, e.slowMult])));
        return {
          log: log.map((t) => ({ ...t, seen: t.seen.map((s) => ({ ...s, id: 0 })) })),
          hits: b.fx.hits.map((h) => [h.tick, h.enemyId, h.kind, h.amount]),
          held: JSON.stringify(held),
        };
      };
      const none = seen(NONE);
      expect(none.hits.length).toBeGreaterThanOrEqual(SHARES.length * WATCH * 2);
      expect(seen(RELIQUARY)).toEqual(none);
    });

    it(`BALANCE-build.md l.24 \`quiver_extra_same_target_cap\`, by the body: with the Quiver at its last rank ${SHARES.length} bodies on the line of the throw each take the row's glaive's 2 passes in full and as many passes of the Quiver's share as the cap, a throw`, () => {
      const b = bed(r, QUIVER);
      const line = SHARES.map((share) => foe(b, 0, b.throwL * share));
      const share = b.fx.state.build.derived.more['quiverHitShare']!;
      const cap = settingNumber('quiver_extra_same_target_cap');
      // The premise: the Quiver's hit is not the full hit, and the Quiver's glaives are not fewer than the cap.
      expect(share).toBeLessThan(1);
      expect(b.glaives - b.own).toBeGreaterThanOrEqual(cap);
      ride(b, whole(b));
      line.forEach((e, i) => {
        const amounts = hitsOn(b, e).map((h) => h.amount).sort((p, q) => q - p);
        expect(amounts.length, `body ${i}`).toBe(2 + cap);
        for (let k = 0; k < 2; k++) expect(amounts[k]!).toBeCloseTo(b.damage, DIGITS);
        for (let k = 2; k < amounts.length; k++) expect(amounts[k]!).toBeCloseTo(b.damage * share, DIGITS);
      });
    });

    it(`BALANCE-build.md l.24 \`quiver_extra_same_target_cap\`, by the throw, with a rate laid on the bed by hand past every build so that a throw leaves while the glaives of the last are out: on one body every throw's Quiver passes are counted anew: as many passes of the Quiver's share as the cap on the tick of each throw's out pass, a period apart, ${WATCH} throws and more`, () => {
      const b = fast(r, QUIVER);
      const e = foe(b, 0, b.throwL * NEAR);
      const share = b.fx.state.build.derived.more['quiverHitShare']!;
      const cap = settingNumber('quiver_extra_same_target_cap');
      // The premise: a throw leaves before the last is caught; the Quiver's hit is not the full hit; the
      // Quiver's glaives are not fewer than the cap, so the cap is spent on the out pass.
      expect(b.gap).toBeLessThan(flight(b, b.throwL).low);
      expect(share).toBeLessThan(1);
      expect(b.glaives - b.own).toBeGreaterThanOrEqual(cap);
      ride(b, WATCH * b.gap + whole(b));
      const quiver = hitsOn(b, e).filter((h) => Math.abs(h.amount - b.damage * share) < Math.abs(h.amount - b.damage)).map((h) => h.tick);
      const ticks = [...new Set(quiver)];
      expect(ticks.length).toBeGreaterThanOrEqual(WATCH);
      expect(ticks).toEqual(ticks.map((_, n) => ticks[0]! + n * b.gap));
      for (const tick of ticks) expect(quiver.filter((t) => t === tick).length).toBe(cap);
    });

    it('BALANCE-build.md l.24 (the status of a Quiver\'s shot) and BALANCE-weapons.md l.528: a body that a glaive of the Quiver alone passes takes the Quiver\'s share and ' + (bedChill(r) ? '1 stack of Chill a pass that is counted' : '0 stacks of Chill'), () => {
      const b = bed(r, QUIVER);
      foe(b, 0, b.throwL * NEAR);
      // The second nearest, a turn aside: the Quiver's first glaive flies at it, and no other glaive passes it.
      const aside = foe(b, SPREAD * TURN, b.throwL * NEAR * (1 + HAIR));
      const share = b.fx.state.build.derived.more['quiverHitShare']!;
      expect(share).toBeLessThan(1);
      ride(b, whole(b));
      const hits = hitsOn(b, aside);
      expect(hits.length).toBe(Math.min(2, settingNumber('quiver_extra_same_target_cap')));
      for (const h of hits) expect(h.amount).toBeCloseTo(b.damage * share, DIGITS);
      expect(chillOf(aside)).toEqual(b.chill ? hits.map((h) => h.tick + b.fx.ctx.ticks(settingNumber('status_chill_s'))) : []);
    });

    if (r.form === 'evolved') {
      it('l.537 and BALANCE-build.md l.24, the Quiver at its last rank: the row\'s second glaive, thrown the opposite way, deals the row\'s hit in full on each leg to a body behind the knight; the Quiver\'s glaive at that body deals the Quiver\'s share', () => {
        const b = bed(r, QUIVER);
        // The premise: this row throws a second glaive of its own.
        expect(b.own).toBeGreaterThan(1);
        // The nearest ahead, the second nearest right behind: the Quiver's first glaive flies at the second nearest.
        foe(b, 0, b.secondL * NEAR * NEAR);
        const behind = foe(b, TURN / 2, b.secondL * NEAR);
        const share = b.fx.state.build.derived.more['quiverHitShare']!;
        expect(share).toBeLessThan(1);
        ride(b, whole(b));
        const amounts = hitsOn(b, behind).map((h) => h.amount).sort((p, q) => q - p);
        expect(amounts.length).toBe(2 + Math.min(2, settingNumber('quiver_extra_same_target_cap')));
        for (let k = 0; k < 2; k++) expect(amounts[k]!).toBeCloseTo(b.damage, DIGITS);
        for (let k = 2; k < amounts.length; k++) expect(amounts[k]!).toBeCloseTo(b.damage * share, DIGITS);
      });
    }

    it('as built (rime_glaive.ts l.85 to l.88): the pairs of throw and body that the Quiver\'s cap counts are kept in the slot while a glaive of that throw flies, and none of them after its last catch', () => {
      const b = bed(r, QUIVER);
      foe(b, 0, b.throwL * NEAR);
      const pairs = (): number => ((b.fx.slot.own['quiver'] as unknown[] | undefined) ?? []).length;
      let most = 0;
      const log = ride(b, whole(b) + 1, () => { most = Math.max(most, pairs()); });
      expect(ticksOf(log, 'catch').length).toBe(b.glaives);
      expect(most).toBe(settingNumber('quiver_extra_same_target_cap'));
      expect(pairs()).toBe(0);
    });
  });

  describe(`rime_glaive.ts, ${r.label}: props (as built: rime_glaive.ts l.145; frame.ts, strikeProps)`, () => {
    it('a breakable prop a hair inside the radius beside the line of the throw is given to the field; one a hair outside it and one a hair past the throw and the radius 0 times', () => {
      const given: number[] = [];
      const field: FieldModule = {
        ...stubField,
        hitProp(_state, _ctx, id) {
          given.push(id);
          return true;
        },
      };
      const b = laid(weaponFixture(ID, r.rank, r.form, { modules: { field } }), r);
      const prop = (far: number, side: number): number => {
        const id = b.fx.state.nextId.prop++;
        const o = across(b, far, side);
        const at = b.fx.state.rider.pos;
        b.fx.state.field.props.push({ id, pos: { x: at.x + o[0], y: at.y + o[1] }, kind: 'standard', hp: 1, radius: 0 });
        return id;
      };
      const inside = [prop(b.throwL * NEAR * NEAR, b.radius * (1 - HAIR)), prop(b.throwL * NEAR * NEAR, -b.radius * (1 - HAIR))];
      const outside = [prop(b.throwL * NEAR * NEAR, b.radius * (1 + HAIR)), prop(b.throwL * NEAR * NEAR, -b.radius * (1 + HAIR)), prop(b.throwL + b.radius * (1 + HAIR), 0)];
      const e = foe(b, 0, b.throwL * NEAR);
      ride(b, whole(b));
      for (const id of inside) expect(given).toContain(id);
      for (const id of outside) expect(given).not.toContain(id);
      expect(hitsOn(b, e).length).toBe(2);
    });
  });
}

/** An offset from the knight `far` L along the bed's way forward and `side` L to its left. */
function across(b: Bed, far: number, side: number): [number, number] {
  return [Math.cos(b.face) * far - Math.sin(b.face) * side, Math.sin(b.face) * far + Math.cos(b.face) * side];
}

/** Whether the row's hit lays Chill: for a test's name. */
function bedChill(r: CheckRow): boolean {
  return (rowSetting('w_glaive_chill', r) as unknown as boolean) === true;
}
