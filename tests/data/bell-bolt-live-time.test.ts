// THE THUNDER BELL'S BOLT, MEASURED IN PLAY against the time its strike circle is live (`w_bell_hit_s`).
//
// THE PLAN: game-plan/BALANCE-weapons.md l.1364, "`w_bell_hit_s` | 0.1 | s | bell: how long one hit shape is
// live"; l.1365, "`w_bell_anim_s` ... bell: attack animation end; scales down only when the period is
// shorter"; l.658, "Each peal drops its bolts on the nearest foes, one bolt per foe, working outward from
// the knight; spare bolts strike the nearest again"; l.669, "`w_bell_strike_radius_L` ...: a bolt hits its
// target and any foe inside this circle".
//
// WHY THIS TEST: the setting was named in no test. The Bell's own test (tests/sim/weapons/thunder_bell.test.ts)
// lays still foes and counts what a peal lands on them on the tick it lands: that holds whether the circle
// is live for the setting's time, for one tick or for a second.
//
// WHAT IS ASKED, of every row of the plan's check of the Thunder Bell (ranks and the evolved form), at its
// first peal and at its second: one still foe stands in reach, so that every bolt of the peal lands on it
// (the spare bolts "strike the nearest again"); a second foe is kept far out of reach and laid on the
// bolts' place for ONE tick, some ticks after the peal landed:
//   1. laid there on any tick sooner than the setting's time after the landing, it is hit, once by each
//      bolt of the peal (the row's count);
//   2. laid there on any tick later than the setting's time after the landing (up to twice that time), it
//      is not hit at all;
//   3. the foe that stands under the bolts for the whole of their time is hit once by each bolt, on the
//      tick they land, and (a row with no chain) by nothing more before the next peal: a bolt does not hit
//      one foe on every tick it is live.
// The tick exactly the setting's time after the landing is printed and not asked: whether that last tick is
// in or out is the weapon's own reading of "how long".
// The check's rows toll slower than the Bell's animation lasts (asked below), so the time is not scaled.
// NOT asked: the time scaled down by a period shorter than the animation (l.1365; no row of the check is
// that fast); the windup (`w_bell_windup_s`); the Doom Bell's jump, which is no strike circle; Quiver's
// bolts; the Bell's fusions.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import type { Enemy } from '../../src/sim/contract/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow, WeaponFixture } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapon's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const BELL = 'thunder_bell';
const LIVE = 'w_bell_hit_s';
const ANIM = 'w_bell_anim_s';
const COOLDOWN = 'w_bell_cooldown_s';
const COUNT = 'w_bell_count';
const REACH = 'aim_reach_nearest_L';
/** The contract's word for a hit that is no burst, no field and no status (src/sim/contract/modules.ts, HitKind). */
const DIRECT = 'direct';
/** The peals asked of each row: the first and the one after it. */
const PEALS = 2;
/** How many times the Bell's reach the second foe is kept from the knight while it is not laid under a bolt. */
const REACHES_AWAY = 4;

const rows = checkRows(BELL);

interface Bed { fx: WeaponFixture; near: Enemy; far: Enemy; away: { x: number; y: number } }

/** A fixture of the row with one still foe in reach and a second far out of it. */
function bed(row: CheckRow): Bed {
  const fx = weaponFixture(BELL, row.rank, row.form);
  const reach = settingNumber(REACH);
  // Half the reach away: well inside it, and many strike circles from the knight.
  const near = still(fx, reach / 2, 0);
  const far = still(fx, -reach * REACHES_AWAY, 0);
  return { fx, near, far, away: { ...far.pos } };
}

const hitsOn = (fx: WeaponFixture, body: Enemy): { tick: number; amount: number }[] =>
  fx.hits.filter((h) => h.enemyId === body.id && h.kind === DIRECT).map((h) => ({ tick: h.tick, amount: h.amount }));

/** The ticks of a period of the row, in the bed's own ticks. */
const periodTicks = (fx: WeaponFixture, row: CheckRow): number => fx.ctx.ticks(rowSetting(COOLDOWN, row));

/** The ticks on which the row's first peals landed on the foe in reach: a reference run with nothing laid in. */
function landings(row: CheckRow): number[] {
  const b = bed(row);
  run(b.fx, periodTicks(b.fx, row) * (PEALS + 1));
  const ticks = [...new Set(hitsOn(b.fx, b.near).map((h) => h.tick))];
  // A landing is a tick with a hit of each bolt on it: the Doom Bell's return to a lone foe is one hit a bolt
  // too, a jump's gap later; the landings are the ticks a whole period apart from the first.
  const first = ticks[0];
  if (first === undefined) throw new Error(`${row.label}: no peal landed on the foe in reach`);
  const out = ticks.filter((t) => (t - first) % periodTicks(b.fx, row) === 0).slice(0, PEALS);
  if (out.length < PEALS) throw new Error(`${row.label}: fewer than ${PEALS} peals landed (${ticks.join(', ')})`);
  return out;
}

/** Runs the row with the far foe laid on the bolts' place for the one tick `at`; what it took. */
function laidFor(row: CheckRow, at: number): { tick: number; amount: number }[] {
  const b = bed(row);
  run(b.fx, at + 2, (fx) => {
    const on = fx.state.clock.tick === at;
    b.far.pos.x = on ? b.near.pos.x : b.away.x;
    b.far.pos.y = on ? b.near.pos.y : b.away.y;
  });
  return hitsOn(b.fx, b.far);
}

describe('the Thunder Bell\'s strike circle is live for the plan\'s time, in play', () => {
  it('the plan sets a time of more than two ticks, and no row of the check tolls faster than its animation', () => {
    const fx = weaponFixture(BELL, rows[0]!.rank, rows[0]!.form);
    expect(settingNumber(LIVE)).toBeGreaterThan(0);
    // Else "sooner than the time" would name no tick after the landing, and the asks below would be empty.
    expect(fx.ctx.ticks(settingNumber(LIVE))).toBeGreaterThan(2);
    expect(rows.length).toBeGreaterThan(1);
    // The scale of the attack's times is one while the period is not shorter than the animation (l.1365).
    for (const row of rows) expect(rowSetting(COOLDOWN, row), row.label).toBeGreaterThanOrEqual(settingNumber(ANIM));
    // The far foe is out of the Bell's reach, so that no bolt is dropped on it.
    expect(REACHES_AWAY).toBeGreaterThan(1);
  }, RUNS_THE_LOOP_MS);

  for (const row of rows) {
    it(`${row.label}: a foe laid under the bolts sooner than the setting's time after they land is hit once by each, and later than it by none`, () => {
      const fx = weaponFixture(BELL, row.rank, row.form);
      const live = fx.ctx.ticks(settingNumber(LIVE));
      const count = rowSetting(COUNT, row);
      expect(count).toBeGreaterThan(0);
      const lands = landings(row);
      const edge: string[] = [];
      for (const [i, land] of lands.entries()) {
        // Sooner than the time: every tick after the landing and before the time has run.
        for (let k = 1; k < live; k++) {
          const took = laidFor(row, land + k);
          expect(took.map((h) => h.tick), `${row.label}, peal ${i + 1}, laid ${k} ticks after the landing`).toEqual(Array.from({ length: count }, () => land + k));
        }
        // Later than the time, up to twice the time: nothing.
        for (let k = live + 1; k <= live * 2; k++) {
          expect(laidFor(row, land + k), `${row.label}, peal ${i + 1}, laid ${k} ticks after the landing`).toEqual([]);
        }
        edge.push(`peal ${i + 1} (landed on tick ${land}): laid exactly ${live} ticks after, ${laidFor(row, land + live).length} hits`);
      }
      console.log(`[bell-bolt-live-time] ${row.label}: ${LIVE} is ${live} ticks, ${count} bolts a peal; ${edge.join('; ')} (not asked)`);
    }, RUNS_THE_LOOP_MS);

    it(`${row.label}: a foe that stands under the bolts for all their time is hit once by each, on the tick they land`, () => {
      const b = bed(row);
      const count = rowSetting(COUNT, row);
      const lands = landings(row);
      run(b.fx, lands[lands.length - 1]! + periodTicks(b.fx, row));
      const took = hitsOn(b.fx, b.near);
      for (const land of lands) expect(took.filter((h) => h.tick === land).length, `${row.label}, the peal landed on tick ${land}`).toBe(count);
      // A row with no chain: nothing between the peals. (The Doom Bell's bolts return to a lone foe: not asked.)
      if (row.form !== 'evolved') expect(took.filter((h) => !lands.includes(h.tick)), row.label).toEqual([]);
      // The far foe was never under a bolt and never in reach.
      expect(hitsOn(b.fx, b.far)).toEqual([]);
    }, RUNS_THE_LOOP_MS);
  }
});
