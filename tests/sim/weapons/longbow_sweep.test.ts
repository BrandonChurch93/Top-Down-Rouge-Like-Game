// THE SWEEP OF src/sim/weapons/longbow.ts (the keeper's LOT SG of Dec 12, 2026, 1:22 AM MT, under the weapons'
// builder's LOT PV; a head over e6621f0f): WHAT THE SWEEP FOUND HELD BY NO TEST, HELD HERE. Tests alone: no
// line of src is changed. The file was changed by hand one line at a time (155 changes of l.33 to l.131) and
// each change ridden against the test files that run it; a change every one of them let by is held here
// where an outcome moves by it. tests/data/longbow-spare-in-play, longbow.test, longbow_each_line,
// longbow_chill_note, longbow_clauses and longbow_wall hold the plan's clauses and are not said again.
//
// WHAT IS HELD, each a reading of longbow.ts as built, none of them a number:
//   (1) AN ARROW AT A FOE ON THE KNIGHT'S VERY PLACE LEAVES ON THE FACING (longbow.ts l.42 to l.45: "A foe on
//       the knight himself: the arrow leaves on the facing, the direction last ridden"). The tests with a foe
//       on the knight read that an arrow left and hit it, not which way it flew on: a body past the aim's
//       reach ahead of him is hit by every arrow of the row, a body as far behind him by none.
//   (2) AN ARROW THAT QUIVER ADDED, PAST THE CAP ON ONE FOE, HITS THE NEXT IN ITS PATH (game-plan/
//       BALANCE-build.md l.24; longbow.ts l.106 to l.109). The tests had no foe past a capped one in such an
//       arrow's stretch.
// AND THE PREMISE, said from the data, by which a change of l.118 moves no outcome:
//   (a) every row of the Longbow holds a pierce above nought (longbow.ts l.144: "every row of the file holds
//       a pierce of 1 or more"), so the word a guard reads is the same with and without Fletching's.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW). The knight stands still in
// every bed. Every loop is a count of ticks or of a list. No number of the game is typed: every time, length
// and count is read from the data, from the build the game made, or from the arrow as the weapon keeps it.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, forward, rowSetting, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** A share of a length. The test's own. */
const HALF = 1 / 2;
/** The share of an amount two reckonings may differ by and be one. The test's own. */
const TINY = 1e-9;
/** The ticks a ride is watched past a thing's reckoned tick. The test's own. */
const SPARE = 2;
/** No length, no count: the word for nothing. No number of the game. */
const NOUGHT = 0;
/** The arrows of Quiver the test's hand adds past the cap on one foe. The test's own count. */
const ONE_MORE = 1;

const ID = 'longbow';
const rows = checkRows(ID);
const first = rows[0]!;
const cooldown = (r: CheckRow) => rowSetting('w_longbow_cooldown_s', r);
const count = (r: CheckRow) => rowSetting('w_longbow_count', r);
/** The arrow's flight of one tick on the bed (the row's speed; the bed's build has no flight speed of its own). */
const stride = (r: CheckRow) => rowSetting('w_longbow_speed_L_s', r) * stepSeconds();
const radius = settingNumber('w_longbow_arrow_radius_L');
const reach = settingNumber('aim_reach_nearest_L');
const range = settingNumber('w_longbow_range_L');
const sameCap = settingNumber('quiver_extra_same_target_cap');
const quiverShare = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;

/** An arrow as the weapon keeps it (longbow.ts, Arrow): what the tests read of it. */
interface Arrow { dx: number; dy: number; step: number; radius: number; extra: boolean }

const arrows = (fx: WeaponFixture) => (fx.slot.own['arrows'] ?? []) as unknown as Arrow[];
const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind !== 'status');
const same = (a: number, b: number) => Math.abs(a - b) <= Math.abs(b) * TINY;
const along = (at: Vec, way: Vec, by: number): Vec => ({ x: at.x + way.x * by, y: at.y + way.y * by });

/** One tick of step 7 alone (helper.ts, `run`): the tick it was. */
function tick(fx: WeaponFixture): number {
  fx.ctx.takeEvents();
  weapons.fire(fx.state, fx.ctx);
  const at = fx.state.clock.tick;
  fx.state.clock.tick += 1;
  return at;
}

/**
 * One shot, loosed by the weapon: step 7 until its arrows lie in the slot, at most a cooldown's ticks; then
 * the next shot is put off for good (frame.ts, cycle: the slot's own `nextAt`). The bed and the tick the
 * arrows left on.
 */
function loosed(r: CheckRow, lay: (fx: WeaponFixture) => void): { fx: WeaponFixture; cast: number } {
  const fx = weaponFixture(ID, r.rank, r.form);
  lay(fx);
  let cast: number | undefined;
  for (let i = fx.ctx.ticks(cooldown(r)); i > 0 && arrows(fx).length === 0; i--) cast = tick(fx);
  if (cast === undefined || arrows(fx).length === 0) throw new Error('no arrow left inside a cooldown');
  fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
  return { fx, cast };
}

/** A body at a place of the field that cannot die in a test (helper.ts, `still`). */
function body(fx: WeaponFixture, at: Vec): Enemy {
  return fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'regular', pos: { x: at.x, y: at.y }, hpMult: 1, hp: Number.MAX_SAFE_INTEGER, slot: -1 });
}

describe('longbow.ts, the sweep: the premise, from the data', () => {
  it('l.118: every row of the Longbow holds a pierce above nought', () => {
    expect(rows.length).toBeGreaterThan(NOUGHT);
    for (const r of rows) expect(rowSetting('w_longbow_pierce', r)).toBeGreaterThan(NOUGHT);
  });
});

describe('longbow.ts, the sweep: a foe on the knight\'s very place (longbow.ts l.42 to l.45)', () => {
  it.each(rows)('$label: one body on the knight, one past the aim\'s reach ahead of him, one as far behind him: every arrow of the row leaves on the facing and hits the one ahead, none the one behind', (r) => {
    // The premise: an arrow flies further than the aim reaches, so a body between the two is aimed at by none
    // and stands in the flight of an arrow that passes it.
    expect(range).toBeGreaterThan(reach);
    const far = (reach + range) * HALF;
    let ahead: Enemy | undefined;
    let behind: Enemy | undefined;
    let way: Vec | undefined;
    const { fx } = loosed(r, (bed) => {
      const at = bed.state.rider.pos;
      way = forward(bed);
      // The one foe in reach: on the knight himself. Every arrow of the row is aimed at it (the spare ones too).
      body(bed, at);
      ahead = body(bed, along(at, way, far));
      behind = body(bed, along(at, way, -far));
    });
    const list = arrows(fx);
    expect(list.length).toBe(count(r));
    for (const a of list) {
      expect(same(a.dx, way!.x) || a.dx === way!.x).toBe(true);
      expect(same(a.dy, way!.y) || a.dy === way!.y).toBe(true);
      // The premise: the arrows fly as the test reckons (the row's step, no gain of the build).
      expect(same(a.step, stride(r))).toBe(true);
    }
    // The flight to its end: the range in strides, and the test's spare ticks.
    for (let i = Math.ceil(range / stride(r)) + SPARE; i > 0; i--) tick(fx);
    expect(arrows(fx)).toEqual([]);
    expect(hitsOn(fx, ahead!).length).toBe(count(r));
    expect(hitsOn(fx, behind!).length).toBe(NOUGHT);
  });
});

describe('longbow.ts, the sweep: Quiver\'s arrow past the cap on one foe (longbow.ts l.106 to l.109)', () => {
  it('a body on the knight, bodies near him behind, a last one abreast of him just past an arrow\'s touch of his place; Quiver adds one arrow more than `quiver_extra_same_target_cap`: on the tick of the shot the last of Quiver\'s, loosed at the last body, passes the capped ones and hits it', () => {
    // The arrows of the shot: the row's own, Quiver's up to the cap on one foe, and one more.
    const all = count(first) + sameCap + ONE_MORE;
    let near: Enemy | undefined;
    let last: Enemy | undefined;
    const { fx, cast } = loosed(first, (bed) => {
      // Laid by the test's hand: Quiver's arrows and their share of the hit.
      bed.state.build.derived.extraCount = sameCap + ONE_MORE;
      bed.state.build.derived.more['quiverHitShare'] = quiverShare;
      const at = bed.state.rider.pos;
      const f = forward(bed);
      // The nearest, on the knight himself: every arrow touches it where it leaves the bow.
      near = body(bed, at);
      const touch = radius + near.hurtRadius;
      // The last in the order of the aim: abreast of the knight, past the touch of an arrow that stands on his
      // place and inside the first step of an arrow loosed at it. The ones between: behind him, each nearer.
      const far = touch + stride(first) * HALF;
      for (let k = 1; k < all - 1; k++) body(bed, along(at, f, -far * (k / (all - 1))));
      last = body(bed, along(at, { x: -f.y, y: f.x }, far));
    });
    // The premises: an arrow is left in flight, and the arrows fly as the test reckoned (the row's step and
    // radius, no gain of the build).
    const list = arrows(fx);
    expect(list.length).toBeGreaterThan(NOUGHT);
    expect(list.every((a) => same(a.step, stride(first)) && same(a.radius, radius))).toBe(true);
    const got = hitsOn(fx, last!).filter((h) => h.tick === cast);
    const own = hitsOn(fx, near!).filter((h) => h.tick === cast);
    // The nearest took the row's arrows and Quiver's up to the cap.
    expect(own.length).toBe(count(first) + sameCap);
    // The premise: Quiver's hit is not the row's own.
    expect(same(own[0]!.amount * quiverShare, own[0]!.amount)).toBe(false);
    expect(got.length).toBe(1);
    expect(same(got[0]!.amount, own[0]!.amount * quiverShare)).toBe(true);
  });
});
