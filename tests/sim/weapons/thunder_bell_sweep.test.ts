// THE SWEEP OF src/sim/weapons/thunder_bell.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the
// weapons' builder's LOT PV; main e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests alone: no
// line of src is changed. The file was changed by hand one line at a time (138 changes of l.35 to l.135) and
// each change ridden against the test files that run the file's own functions; a change every one of them let
// by is held here where an outcome moves by it. tests/sim/weapons/thunder_bell_clauses.test.ts and
// tests/sim/weapons/thunder_bell.test.ts hold the plan's clauses of the file and are not said again.
//
// WHAT IS HELD, each a reading or a PICK of thunder_bell.ts as built, none of them a number:
//   (1) A BOLT THAT STRUCK NOTHING RETURNS NOTHING (game-plan/BALANCE-weapons.md l.103, a return is "of the
//       damage this strike's first hit dealt to the body they land on"; thunder_bell.ts l.24, l.53 `first: -1`,
//       l.79, l.80 `b.first >= 0`). On every bed the tests had, a bolt whose body stands at its jump had hit
//       that body on the tick it landed, so the guard of l.80 and the word of l.53 moved nothing. Here the
//       body is taken out of aim by its own module on the first hit it takes (the contract's word
//       Enemy.targetable, laid by the test's own stand-in of the enemies' damage): the bolts after the first
//       land on its place and strike nothing, the body still stands at their jump, and they send it nothing
//       and say no beat.
//   (2) A BOLT'S OWN BODY IS HIT FIRST INSIDE ITS STRIKE CIRCLE (thunder_bell.ts l.107, l.110, as built).
//       On every bed the tests had, the bolt's body was also the first by the order of the ties (the nearer to
//       the circle's centre, then the older; game-plan/GAME-PLAN-systems.md l.99), so the first term of l.110
//       moved nothing. Here two bodies stand on one place: the second bolt's body is the younger of the two,
//       and that bolt hits it before the older.
//   AND TWO PREMISES that say why four more of the sweep's changes move nothing (thunder_bell.ts l.68, l.98):
//   no bolt of a peal is live on the tick the next peal starts, and a bolt's jump is on the last tick of its
//   strike circle or later, after that tick's pass of the circle.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW; most_build.ts, builtMost). One
// bed lays a rate by hand past every build (the period at `cooldown_min_s`) and says so. Every loop is a count
// of ticks or rows. No number of the game is typed: every time, length and count is read from the data or from
// the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { EnemiesModule } from '../../../src/sim/contract/index';
import { checkRows, rowSetting, run, still, testEnemies, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';
import { builtMost } from './most_build';
import type { Most } from './most_build';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'thunder_bell';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;

/** Where bodies stand, a share of a reach. The test's own. */
const NEAR = 1 / 4;
/** The decimal places two amounts are held equal to. The test's own. */
const DIGITS = 9;
/** The ticks a ride is watched past a thing's reckoned tick. The test's own. */
const SPARE = 2;
/** One bolt, one hit, one beat, one tick: the test's own count. */
const ONE = 1;

const reach = settingNumber('aim_reach_nearest_L');
const loneShare = settingNumber('w_bell_lone_return_total_share');

interface Bed {
  fx: WeaponFixture;
  /** Every hit sent to the enemies' damage on this bed, in order. */
  hits: Landed[];
  /** The ticks from one peal's start to the next (BALANCE-build.md l.35). */
  period: number;
  /** The ticks of the toll and of a bolt's strike circle (BALANCE-weapons.md l.135, l.79), and of the jump's gap (l.102). */
  toll: number;
  live: number;
  gap: number;
  /** The row's bolts (l.660 to l.667). */
  own: number;
  /** The row's hit, and the build's Damage as the bed was made. */
  rowHit: number;
  gain: number;
}

/** What the plan gives a build of a row: read from the data and the build the game made, never from the weapon. */
function laid(fx: WeaponFixture, r: CheckRow, hits: Landed[] = fx.hits): Bed {
  const d = fx.state.build.derived;
  const seconds = Math.max(settingNumber('cooldown_min_s'), rowSetting('w_bell_cooldown_s', r) / d.attackRateMult);
  const anim = settingNumber('w_bell_anim_s');
  const scale = seconds < anim ? seconds / anim : 1;
  return {
    fx,
    hits,
    period: fx.ctx.ticks(seconds),
    toll: fx.ctx.ticks(settingNumber('w_bell_windup_s') * scale),
    live: fx.ctx.ticks(settingNumber('w_bell_hit_s') * scale),
    gap: fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s')),
    own: rowSetting('w_bell_count', r),
    rowHit: rowSetting('w_bell_damage', r),
    gain: d.damageMult,
  };
}

const bed = (r: CheckRow, ...most: Most[]): Bed => laid(builtMost(ID, r, ...most), r);
/** The bed of a row with a rate laid by hand: the row's cooldown over `cooldown_min_s`. No build of the game holds it. */
function fast(r: CheckRow): Bed {
  const fx = weaponFixture(ID, r.rank, r.form);
  fx.state.build.derived.attackRateMult = rowSetting('w_bell_cooldown_s', r) / settingNumber('cooldown_min_s');
  return laid(fx, r);
}

/**
 * The enemies' damage of helper.ts (testEnemies), and after every hit it takes the body is out of aim: the
 * contract's word Enemy.targetable, laid by this stand-in as a body's own module may lay it. The body is not
 * gone and its health is not at nothing.
 */
function outOfAimOnceHit(hits: Landed[]): EnemiesModule {
  const base = testEnemies(hits);
  return {
    ...base,
    damage(state, ctx, hit) {
      const result = base.damage(state, ctx, hit);
      const e = state.enemies.find((b) => b.id === hit.enemyId);
      if (e) e.targetable = false;
      return result;
    },
  };
}

/** The beats `jump` the weapon said since the events were last taken. */
function jumpsSaid(b: Bed): number {
  let n = 0;
  for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'jump') n += 1;
  return n;
}

/** Rides tick by tick until the first hit is sent, `ticks` ticks at most: the tick the bolts landed, or -1. */
function landing(b: Bed, ticks: number): number {
  for (let i = 0; i < ticks; i++) {
    const n = b.fx.state.clock.tick;
    run(b.fx, ONE);
    if (b.hits.length > 0) return n;
  }
  return -1;
}

describe('thunder_bell.ts, the sweep: the premise of these tests, and why four changes of the sweep move nothing', () => {
  it('the last row alone chains, and every row lays more than one bolt', () => {
    expect(rows.map((r) => r.form)).toEqual([...Array.from({ length: settingNumber('rank_cap') }, () => 'base'), 'evolved']);
    for (const r of rows) expect(bed(r).own, r.label).toBeGreaterThan(ONE);
  });

  it('thunder_bell.ts l.98: on every row, with no gain, under the most Attack speed a build holds and at the rate laid by hand, the toll and the strike circle are over by the next peal\'s start: no bolt of a peal is live on a tick of the next, so the pairs of the peal before are never read', () => {
    for (const r of rows) {
      for (const b of [bed(r), bed(r, 'speed'), fast(r)]) {
        expect(b.toll + b.live, r.label).toBeLessThanOrEqual(b.period);
      }
    }
  });

  it('thunder_bell.ts l.68, l.103, l.124: on the row that chains, under each of those rates, the jump is on the last tick of the bolt\'s strike circle or later, and the circle\'s pass of a tick is before the jump of that tick: the bolt\'s list of bodies is not read after its jump', () => {
    for (const b of [bed(evolved), bed(evolved, 'speed'), fast(evolved)]) {
      expect(b.live - b.gap).toBeLessThanOrEqual(ONE);
    }
  });
});

describe(`thunder_bell.ts, ${evolved.label}, the sweep: the return (BALANCE-weapons.md l.103; thunder_bell.ts l.53, l.80)`, () => {
  it('a lone body that its own module takes out of aim on the first hit it takes, and that still stands: the first bolt hits it and returns to it for `w_bell_lone_return_total_share` of that hit; the bolts after it struck nothing, send nothing and say no beat', () => {
    const hits: Landed[] = [];
    const fx = weaponFixture(ID, evolved.rank, evolved.form, { modules: { enemies: outOfAimOnceHit(hits) } });
    const b = laid(fx, evolved, hits);
    const body = still(fx, reach * NEAR, 0);
    fx.ctx.takeEvents();
    const landed = landing(b, b.toll + SPARE);
    expect(landed).toBeGreaterThanOrEqual(0);
    // The first bolt alone struck it: one hit, the row's under the build.
    expect(hits).toHaveLength(ONE);
    expect(hits[0]!.amount).toBeCloseTo(b.rowHit * b.gain, DIGITS);
    expect(body.targetable).toBe(false);
    expect(jumpsSaid(b)).toBe(0);
    run(fx, b.gap + SPARE);
    // It still stands, so the first bolt's one unused jump returns to it; the others have no first hit.
    expect(body.gone).toBe(false);
    expect(hits).toHaveLength(ONE + ONE);
    expect(hits[1]!.enemyId).toBe(body.id);
    expect(hits[1]!.tick).toBe(landed + b.gap);
    expect(hits[1]!.amount).toBeCloseTo(hits[0]!.amount * loneShare, DIGITS);
    expect(jumpsSaid(b)).toBe(ONE);
  });
});

for (const r of rows) {
  describe(`thunder_bell.ts, ${r.label}, the sweep: a bolt's own body first inside its strike circle (thunder_bell.ts l.107, l.110, as built)`, () => {
    it('two bodies on one place, the older laid first: the first bolt is on the older and hits it, then the younger; the second bolt is on the younger and hits it before the older', () => {
      const b = bed(r);
      const older = still(b.fx, reach * NEAR, 0);
      const younger = still(b.fx, reach * NEAR, 0);
      expect(older.id).toBeLessThan(younger.id);
      expect(younger.pos).toEqual(older.pos);
      const landed = landing(b, b.toll + SPARE);
      expect(landed).toBeGreaterThanOrEqual(0);
      // The tick's pass takes the bolts in the order they landed: the first two bolts' hits lead it, two each.
      const lead = [older.id, younger.id, younger.id, older.id];
      expect(b.hits.filter((h) => h.tick === landed).slice(0, lead.length).map((h) => h.enemyId)).toEqual(lead);
    });
  });
}
