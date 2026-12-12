// THE LINES OF src/sim/weapons/longbow.ts THAT NO TEST OF THIS FOLDER HELD, EACH HELD HERE BY A TEST OF ITS OWN.
// Tests alone: no line of the rules is changed. Found by a cut probe of longbow.ts (94 hand-made changes of
// l.34 to l.131, one at a time, the folder's files and the files outside it that name the weapon run): where a
// wrong line stayed green, or was red only by a file outside tests/sim/weapons, the clause it breaks has a test
// here.
//
// (A) longbow.ts l.73, `- 1` (the Quiver's pairs of the shot before are kept): game-plan/BALANCE-build.md l.24
//     ("On a single target, `quiver_extra_same_target_cap` = 1 Quiver hit per weapon cycle, in spawn order;
//     unused extras can still hit other enemies"). Under the most Attack speed a build holds the next shot
//     starts while the arrows of the shot before are still on their way (longbow_clauses.test.ts holds that as
//     a premise of its own). A Quiver arrow that the cap passed by stays inside a big body for more than a tick
//     and asks the cap again on each: the cap is its own cycle's, so the start of the next cycle does not open
//     it to an arrow of the cycle before.
//     THE REACH OF THE LINE, held as a premise: l.73 keeps the pairs of two shots, this one and the one before.
//     That is all the cap can ask for while no arrow is alive when the second shot after its own starts. The
//     premise is asked of every row under the most Attack speed a build holds; if the data moves so that three
//     shots fly at once, the premise goes red and names the line.
// (B) longbow.ts l.100, `until: f.now`: src/sim/contract/types.ts l.531 ("`from`, `until`: the tick it began
//     and the last tick it is live") and l.536 to l.538 (a shot in flight is a thing that stands, "which the
//     rules may list again with a later `until`"). An arrow is listed anew on every tick of its flight: its
//     `from` is the tick it left on every one of them, its `until` the tick it is listed on.
// (C) longbow.ts l.85 to l.90 (a barrier that stops shots): src/sim/contract/types.ts, Barrier.stopsShots
//     ("true ends the weapons' straight floor-level shots and the enemies' shots at its near edge";
//     game-plan/ENEMIES-behaviours.md l.564: "Straight floor-level projectiles from either side, including the
//     rider's arrows, terminate at the near edge"). contract3.test.ts holds the arrow's end on a way along one axis, where l.88 (`a.y = stop.y`) moves
//     nothing; here the way lies off both axes, so the end is held in x and in y. l.89 (`a.left = 0`): the
//     arrow has ended there, and is listed on no tick after the one it met the barrier on.
// (D) longbow.ts l.62 and l.63 (`animScale`, `* scale`): game-plan/BALANCE-weapons.md l.79
//     (`weapon_anim_scale_rule`: "the attack animation (wind-up, hit span, end) keeps its authored length unless
//     the period is shorter than the end time; then every timing of that attack is multiplied by period divided
//     by the end time") and l.127 (the Longbow's row: "Draw 0.15 s, the arrow leaves at 0.15 s"), UNDER A RATE
//     LAID BY HAND. WHY THE RATE IS LAID: no build of the data brings the period of longbow.ts under
//     `w_longbow_anim_s` (the premise of (D) holds that), so l.79 scales no time of a build on this weapon.
//     PICK of this file (as pyre_nova_anim_scale.test.ts and frostfire_maelstrom_anim_scale.test.ts): the bed
//     lays `attackRateMult` past every build, the row's cooldown over `cooldown_min_s`, so that the period is
//     `cooldown_min_s` (BALANCE-build.md l.35), and says so. To undo: delete the tests of (D).
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost); no
// test here reads the view. Every loop is a count of ticks. No number of the game is typed: every time, length
// and count is read from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidCircle, stepSeconds } from '../../../src/sim/contract/index';
import type { BarrierAsk, Enemy, Vec } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';
import { builtMost } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). The tests run the
// weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'longbow';
const rows = checkRows(ID);
const reach = settingNumber('aim_reach_nearest_L');
const range = settingNumber('w_longbow_range_L');
const body = settingNumber('rider_body_radius_L');

/** The test's own nudge inside a limit, a share of the limit. No number of the game. */
const HAIR = 1 / 16;
/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** Where the aimed foe stands along the way, a share of the reach. The test's own. */
const NEAR = 1 / 4;
/** The shots a ride under the laid rate is watched for. The test's own count. */
const WATCH = 3;
/**
 * The body of (A): the setting of a body's size that holds the premises of (A) on every row (the arrows are
 * inside it on the tick the next shot starts). The premises are asked in the test itself: a body the arrows
 * are through before that tick shows nothing of l.73, and the test says so by a red premise, not by a pass.
 */
const BIG = 'enemy_lord_hurt_radius_L';
/** A way off both axes, of length one (the test's own: no direction of the game). */
const SLANT_ALONG = 3 / 5;
const SLANT_ACROSS = 4 / 5;

interface Bed {
  fx: WeaponFixture;
  /** The period in seconds and in ticks, one shot's start to the next (BALANCE-build.md l.35), and the ticks of the draw (BALANCE-weapons.md l.79, l.127). */
  period: number;
  gap: number;
  draw: number;
  /** The arrow's stretch of one tick, in L, and its hit radius under the build's Area. */
  step: number;
  radius: number;
  /** The row's own arrows a shot, and the Quiver's. */
  own: number;
  extra: number;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow): Bed {
  const d = fx.state.build.derived;
  const period = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_longbow_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_longbow_anim_s');
  return {
    fx, period,
    gap: fx.ctx.ticks(period),
    draw: fx.ctx.ticks(settingNumber('w_longbow_windup_s') * (period < anim ? period / anim : 1)),
    step: rowSetting('w_longbow_speed_L_s', r) * d.flightSpeedMult * stepSeconds(),
    radius: settingNumber('w_longbow_arrow_radius_L') * d.areaMult,
    own: rowSetting('w_longbow_count', r),
    extra: d.extraCount,
  };
}

/** The bed of a row under the most Attack speed a build holds (most_build.ts) and, where asked, the Quiver at its last rank laid the same way. */
function fastest(r: CheckRow, quiver: boolean): Bed {
  const fx = builtMost(ID, r, 'speed');
  if (quiver) {
    fx.state.build.relics.push({ item: 'relic_quiver', rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
    fx.state.build.mutation = {};
  }
  return laid(fx, r);
}

/** The bed of a row under a rate laid by hand past every build: the period is `cooldown_min_s` (the header, (D)). */
function hurried(r: CheckRow): Bed {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = rowSetting('w_longbow_cooldown_s', r) / settingNumber('cooldown_min_s');
  return laid(fx, r);
}

/** A place `along` the knight's way forward and `across` it, as an offset from him. */
function off(fx: WeaponFixture, along: number, across = 0): Vec {
  const way = forward(fx);
  return { x: way.x * along - way.y * across, y: way.y * along + way.x * across };
}

/** A still body `along` the way and `across` it from the knight. */
function foe(fx: WeaponFixture, along: number, across = 0, form: Enemy['form'] = 'regular'): Enemy {
  const o = off(fx, along, across);
  return still(fx, o.x, o.y, form);
}

interface Listed { id: number; from: number; until: number; phase: string; x0: number; y0: number; x1: number; y1: number; r: number }

/** The arrows the weapon lists in flight on the tick just run. */
function flying(fx: WeaponFixture): Listed[] {
  const out: Listed[] = [];
  for (const s of fx.state.shapes) {
    if (s.weapon === ID && s.flight === true && s.shape.kind === 'capsule') {
      out.push({ id: s.id, from: s.from, until: s.until, phase: s.phase, x0: s.shape.x0, y0: s.shape.y0, x1: s.shape.x1, y1: s.shape.y1, r: s.shape.r });
    }
  }
  return out;
}

/** The ticks an arrow that meets nothing is in flight: its range over its stretch of a tick, a whole count of ticks. */
const aloftTicks = (b: Bed): number => Math.ceil(range / b.step);

describe('longbow.ts l.73: the reach of the line, as the data stands', () => {
  for (const r of rows) {
    it(`${r.label}, the most Attack speed a build holds: the next shot starts while an arrow of the shot before is alive, and no arrow is alive when the second shot after its own starts`, () => {
      const b = fastest(r, true);
      // The arrows leave `draw` ticks after their shot's start and are alive `aloftTicks` ticks at the most.
      expect(b.draw + aloftTicks(b)).toBeGreaterThan(b.gap);
      expect(b.draw + aloftTicks(b)).toBeLessThanOrEqual(b.gap + b.gap);
    });
  }
});

for (const r of rows) {
  describe(`the Quiver's cap across the start of the next shot, ${r.label} (BALANCE-build.md l.24; longbow.ts l.73)`, () => {
    it(`with the most Attack speed a build holds and the Quiver at its last rank, a body of \`${BIG}\` the Quiver's arrows are inside on the tick the next shot starts takes of them as many hits as \`quiver_extra_same_target_cap\`, and one of each of the row's own`, () => {
      const b = fastest(r, true);
      const cap = settingNumber('quiver_extra_same_target_cap');
      const half = settingNumber(BIG);
      // The body stands where an arrow's head is on the tick before the next shot starts, or as far as the aim reaches.
      const far = Math.min(reach * (1 - HAIR), (b.gap - b.draw) * b.step);
      const big = foe(b.fx, far, 0, 'boss');
      big.hurtRadius = half;
      // The premises: the Quiver gives more arrows than its cap lets hit; the arrows' path has reached the body
      // by the tick before the next shot starts, and has not left it on the tick that shot starts.
      expect(b.extra).toBeGreaterThan(cap);
      expect(far - half - b.radius).toBeLessThan((b.gap - b.draw) * b.step);
      expect(far + half + b.radius).toBeGreaterThan((b.gap - b.draw) * b.step);
      // Ridden to the tick before the next shot's arrows leave: every hit is of the first shot's arrows.
      const first = b.fx.state.clock.tick;
      run(b.fx, b.gap + b.draw);
      const hits = b.fx.hits.filter((h) => h.enemyId === big.id);
      // They landed before the next shot started (the cap was full when that shot began), and none after.
      expect(hits.filter((h) => h.tick < first + b.gap).length).toBe(b.own + cap);
      expect(hits.length).toBe(b.own + cap);
    });
  });

  describe(`the Longbow's arrow as it is listed, ${r.label} (src/sim/contract/types.ts l.531; longbow.ts l.100)`, () => {
    it('on every tick of its flight an arrow says the tick it left as its `from` and the tick it is listed on as its `until`, and is live', () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const b = laid(fx, r);
      // A foe to shoot at: every row's arrow pierces it and flies on.
      foe(fx, reach * NEAR);
      const first = fx.state.clock.tick;
      const left = first + b.draw;
      const seen = new Map<number, number>();
      // Watched from the first tick until the first shot's arrows have flown out, and no further than the next shot's.
      const ticks = Math.min(b.draw + aloftTicks(b) + 1, b.draw + b.gap);
      for (let n = 0; n < ticks; n++) {
        run(fx, 1);
        const tick = first + n;
        for (const a of flying(fx)) {
          expect(tick, `an arrow is listed on tick ${n}`).toBeGreaterThanOrEqual(left);
          expect(a.from, `from, on tick ${n}`).toBe(left);
          expect(a.until, `until, on tick ${n}`).toBe(tick);
          expect(a.phase, `phase, on tick ${n}`).toBe('live');
          seen.set(a.id, (seen.get(a.id) ?? 0) + 1);
        }
      }
      // The witness: every arrow of the shot was listed, and on more ticks than one.
      expect(seen.size).toBe(b.own);
      for (const [id, count] of seen) expect(count, `arrow ${id}`).toBeGreaterThan(1);
    });
  });

  describe(`the Longbow's arrow at a barrier that stops shots, on a way off both axes, ${r.label} (Barrier.stopsShots; ENEMIES-behaviours.md l.564; longbow.ts l.85 to l.90)`, () => {
    it('the arrow ends where its edge meets the barrier, in x and in y, and is listed on no tick after the one it met it on', () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const b = laid(fx, r);
      const at = { ...fx.state.rider.pos };
      // The way: off both axes, of length one. The aimed foe stands on it, before the barrier.
      const way = off(fx, SLANT_ALONG, SLANT_ACROSS);
      expect(way.x).not.toBe(0);
      expect(way.y).not.toBe(0);
      expect(Math.hypot(way.x, way.y)).toBeCloseTo(1, DIGITS);
      const near = foe(fx, reach * NEAR * SLANT_ALONG, reach * NEAR * SLANT_ACROSS);
      // A round barrier of the knight's own width on the arrow's way, half the reach off; it does not touch the foe.
      const mid = reach / 2;
      expect(mid - reach * NEAR).toBeGreaterThan(body + near.hurtRadius);
      const span = b.draw + aloftTicks(b) + 1;
      const ask: BarrierAsk = { shape: solidCircle(at.x + mid * way.x, at.y + mid * way.y, body), until: fx.state.clock.tick + span, owner: 'enemies', stopsShots: true };
      fx.modules.field.raise!(fx.state, fx.ctx, ask);
      // The arrow's middle is the barrier's radius and its own short of the barrier's middle when its edge meets it.
      const stop = mid - body - b.radius;
      // The premise: the arrow meets the barrier in flight, not on the tick it leaves.
      expect(stop).toBeGreaterThan(b.step);
      const first = fx.state.clock.tick;
      const ends = new Map<number, { tick: number; x: number; y: number }>();
      // Watched until the first shot's arrows would have flown out, and no further than the next shot's.
      const ticks = Math.min(span, b.draw + b.gap);
      for (let n = 0; n < ticks; n++) {
        run(fx, 1);
        for (const a of flying(fx)) ends.set(a.id, { tick: first + n, x: a.x1, y: a.y1 });
      }
      expect(ends.size).toBe(b.own);
      // The tick the arrow's path first reaches the place it stops at: the last it is listed on.
      const met = first + b.draw + Math.ceil(stop / b.step) - 1;
      for (const [id, end] of ends) {
        expect(end.x, `arrow ${id}, x`).toBeCloseTo(at.x + stop * way.x, DIGITS);
        expect(end.y, `arrow ${id}, y`).toBeCloseTo(at.y + stop * way.y, DIGITS);
        expect(end.tick, `arrow ${id}, its last tick`).toBe(met);
      }
    });
  });

  describe(`the Longbow's draw under a rate laid past every build, ${r.label} (BALANCE-weapons.md l.79, l.127; longbow.ts l.62, l.63)`, () => {
    it('the premise: no build of the data brings the period under `w_longbow_anim_s`; under the laid rate the period is `cooldown_min_s`, under `w_longbow_anim_s`, and the draw is shorter in ticks than the row\'s own', () => {
      const anim = settingNumber('w_longbow_anim_s');
      const most = fastest(r, false);
      expect(most.period).toBeGreaterThanOrEqual(anim);
      const b = hurried(r);
      expect(b.period).toBe(settingNumber('cooldown_min_s'));
      expect(b.period).toBeLessThan(anim);
      expect(b.draw).toBeLessThan(laid(weaponFixture(ID, r.rank, r.form), r).draw);
      expect(b.draw).toBeLessThan(b.gap);
    });

    it(`the arrows of ${WATCH} shots each leave ticks(\`w_longbow_windup_s\` x period / \`w_longbow_anim_s\`) after their shot's start, the shots a period apart, and none on a tick between`, () => {
      const b = hurried(r);
      foe(b.fx, reach * NEAR);
      const first = b.fx.state.clock.tick;
      const born = new Map<number, number>();
      const ticks = b.draw + WATCH * b.gap;
      for (let n = 0; n < ticks; n++) {
        run(b.fx, 1);
        for (const a of flying(b.fx)) if (!born.has(a.id)) born.set(a.id, first + n);
      }
      const leaves = [...new Set(born.values())].sort((p, q) => p - q);
      const asked: number[] = [];
      for (let shot = 0; shot < WATCH; shot++) asked.push(first + shot * b.gap + b.draw);
      expect(leaves).toEqual(asked);
      for (const tick of asked) expect([...born.values()].filter((t) => t === tick).length, `the arrows that left on tick ${tick - first}`).toBe(b.own);
    });
  });
}
