// THE KNIGHT'S PERMANENT RANKS OF HEALTH, ARMOUR AND HEALING, MEASURED IN PLAY against the plan's own table.
//
// tests/data/first-level-end-in-play.test.ts and three-fight-level-in-play.test.ts ask the account of the
// knight's health (tests/data/knight-asked.ts) of a knight of the game's first start, whose build holds no
// Armour and no regeneration: the plan's formula of a hit is asked there with nothing to take off, and the
// regeneration with nothing to give. This test rides the knight the plan sells: the three permanent kinds of
// his health at the table's full rank (game-plan/BALANCE.md l.99 to l.104, "Permanent upgrades"; the data's
// table `upgrades`):
//   the full rank is the one the table's own header names ("Full (rank <n>)"), and each kind has as many
//     prices as that;
//   at every rank from none to the full one the build holds the kind's worth times the rank
//     (game-plan/BALANCE-build.md l.40: "`max_HP = knight_health x (1 + p_health + Heart max HP)`; `regen =
//     knight_regen_per_s + p_healing + Heart regen`"; l.41: "`p_armour + Barding`"), and at the full rank what
//     the table's own column says: the maximum health in the brackets of "+50% (150)", the Armour "3.0", the
//     regeneration "+0.5 per second"; each within its cap;
//   in play, a knight of the full ranks who can fall (not kept alive): from the first step on he is whole at
//     the table's maximum; every hit takes what the plan's formula gives on his Armour, some by his Armour off
//     the hit and some by the plan's share where the Armour would take more ("a hit never does less than half
//     its size", BALANCE.md l.74); every step of the wave clock on which he lacks health mends him by one
//     step's regeneration to the number and no step skips it (BALANCE-build.md l.40: "Regen adds after damage
//     and healing events for the tick and never exceeds missing HP"); he falls by a hit, at nothing.
//
// THE BED: the game's own first start (`firstRideStart`) with the three ranks laid on it
// (RunStart.permanentRanks, by the kind's setting name: the game's own PICK, src/sim/weapons/stats.ts,
// `permanent`), not kept alive, the real modules. He gives no steer; an overlay is answered as the test
// bed's rider does (tests/sim/integration/bed.ts, EveryTickRider). A few seeds, the test's own.
//
// NOT held here, printed by the test: how long he lasts beside a knight of no rank on the same seed (the
// plan lays no number on it). NOT exercised by these rides, and said so: a regeneration that fills the last
// of what he lacks (he does not come back to whole), a Crushing hit, food, a weapon's heal, the Revive. A
// relic's part of the three (Troll's Heart, Barding) is met only where a ride's hands give him one: the test
// prints each ride's rises of his maximum and forces none.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { dataTable, dataTableNumber, dataTableNumbers, dataTableRow, settingNumber } from '../../src/data/index';
import { buildData, firstRideStart } from '../../src/sim/contract/index';
import type { EndRoute, RunEnd, RunStart } from '../../src/sim/contract/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import { buildModules, createSim } from '../../src/sim/index';
import { EveryTickRider } from '../sim/integration/bed';
import { KnightWatch, askKnight, knightTold } from './knight-asked';
import type { KnightTally } from './knight-asked';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This runs the game's own loop.
const RUNS_THE_LOOP_MS = 240_000;
/** The seeds ridden: the test's own, no number of the game. */
const SEEDS = [1, 2, 3, 4];
/** The three kinds of his health, by the plan's own names (BALANCE.md l.102 to l.104). */
const HEALTH = 'up_health';
const ARMOUR = 'up_armour';
const HEALING = 'up_healing';
/** The table's header for a kind's worth at the full rank, with the place of the rank. */
const FULL_WORDS = /^Full \(rank (\d+)\)$/;
/** The table's cell of the full health: the share, and in brackets the health it comes to. */
const FULL_HEALTH_WORDS = /^\+\d+(?:\.\d+)?% \((\d+(?:\.\d+)?)\)$/;
/** The contract's word for a run a fall ended (src/sim/contract/types.ts, EndRoute): tsc holds it to that list. */
const FELL: EndRoute = 'death';
/** How near a number stands to what is asked: for a product of a rank and a worth. */
const NEAR = 1e-9;

describe('the knight\'s permanent ranks of health, Armour and healing come to what the plan\'s table says, in play', () => {
  const data = buildData();
  const table = dataTable('upgrades');
  const [, fullColumn, , pricesColumn] = table.header.slice(1) as [string, string, string, string];
  /** The full rank, from the table's own header. Stops by name where the header no longer names it. */
  const top = ((): number => {
    const m = FULL_WORDS.exec(fullColumn ?? '');
    if (!m) throw new Error(`${table.file}: the table of the permanent upgrades no longer heads a column "Full (rank <n>)"; it reads "${fullColumn}"`);
    return Number(m[1]);
  })();
  /** The table's maximum health at the full rank, from the brackets of the kind's own cell. */
  const fullHealth = ((): number => {
    const raw = dataTableRow('upgrades', HEALTH).cells[fullColumn]?.raw ?? '';
    const m = FULL_HEALTH_WORDS.exec(raw);
    if (!m) throw new Error(`${table.file}: the full worth of \`${HEALTH}\` no longer reads "+<n>% (<health>)"; it reads "${raw}"`);
    return Number(m[1]);
  })();
  const startOf = (ranks: Record<string, number>, keptAlive = false): RunStart => ({ ...firstRideStart(data), permanentRanks: ranks, ...(keptAlive ? { keptAlive } : {}) }) as RunStart;
  /** Health must already be correct for the opening frame, before the first step. */
  const built = (ranks: Record<string, number>): { maxHp: number; armour: number; regenPerS: number; hp: number; riderMax: number } => {
    const sim = createSim(startOf(ranks), SEEDS[0]!, 'computer', buildModules());
    const initialMax = sim.state.build.derived.maxHp;
    expect(sim.state.rider.maxHp).toBe(initialMax);
    expect(sim.state.rider.hp).toBe(initialMax);
    sim.step([{ type: 'steer', x: 0, y: 0 }]);
    const d = sim.state.build.derived;
    expect(d.maxHp).toBe(initialMax);
    return { maxHp: d.maxHp, armour: d.armour, regenPerS: d.regenPerS, hp: sim.state.rider.hp, riderMax: sim.state.rider.maxHp };
  };

  interface Ride { seed: number; end: RunEnd | null; wave: number; knight: KnightWatch; tally: KnightTally | null }
  const ridden = new Map<string, Ride[]>();
  function rides(name: string, ranks: Record<string, number>): Ride[] {
    const have = ridden.get(name);
    if (have) return have;
    const all = SEEDS.map((seed) => {
      const start = startOf(ranks);
      const sim = createSim(start, seed, 'computer', buildModules());
      const state = sim.state;
      const answers = new EveryTickRider(seed);
      const knight = new KnightWatch(state);
      // The cap: a knight who never falls clears the level, and the steps never outrun its length threefold.
      const cap = ticksOf(data.level(start.level).lengthS) * 3;
      for (let steps = 0; state.run.end === null && steps < cap; steps += 1) {
        knight.before();
        const report = sim.step(state.run.overlay !== null ? answers.inputs(state) : [{ type: 'steer', x: 0, y: 0 }]);
        knight.after(report.events);
      }
      return { seed, end: state.run.end, wave: state.clock.wave, knight, tally: null };
    });
    ridden.set(name, all);
    return all;
  }
  const full = { [HEALTH]: top, [ARMOUR]: top, [HEALING]: top };

  it('reads the full rank from the table\'s own header, and each of the three kinds has as many prices', () => {
    expect(top).toBeGreaterThan(0);
    for (const kind of [HEALTH, ARMOUR, HEALING] as const) expect(dataTableNumbers('upgrades', kind, pricesColumn).length, kind).toBe(top);
  }, RUNS_THE_LOOP_MS);

  it('holds at every rank the kind\'s worth times the rank, and at the full rank what the table\'s own column says, each within its cap', () => {
    const base = settingNumber('knight_health');
    const none = built({});
    expect(none.maxHp).toBe(base);
    expect(none.armour).toBe(0);
    expect(none.regenPerS).toBe(settingNumber('knight_regen_per_s'));
    for (let rank = 1; rank <= top; rank += 1) {
      const health = built({ [HEALTH]: rank });
      expect(Math.abs(health.maxHp - base * (1 + rank * settingNumber(HEALTH))), `${HEALTH} at rank ${rank}: ${health.maxHp}`).toBeLessThan(NEAR);
      // He is whole at the larger maximum from the first step on, and the other two stand as with no rank.
      expect(health.riderMax, `${HEALTH} at rank ${rank}`).toBe(health.maxHp);
      expect(health.hp, `${HEALTH} at rank ${rank}`).toBe(health.maxHp);
      expect(health.armour).toBe(none.armour);
      expect(health.regenPerS).toBe(none.regenPerS);
      const armour = built({ [ARMOUR]: rank });
      expect(Math.abs(armour.armour - rank * settingNumber(ARMOUR)), `${ARMOUR} at rank ${rank}: ${armour.armour}`).toBeLessThan(NEAR);
      expect(armour.maxHp).toBe(none.maxHp);
      expect(armour.regenPerS).toBe(none.regenPerS);
      const healing = built({ [HEALING]: rank });
      expect(Math.abs(healing.regenPerS - (settingNumber('knight_regen_per_s') + rank * settingNumber(HEALING))), `${HEALING} at rank ${rank}: ${healing.regenPerS}`).toBeLessThan(NEAR);
      expect(healing.maxHp).toBe(none.maxHp);
      expect(healing.armour).toBe(none.armour);
    }
    const all = built(full);
    expect(Math.abs(all.maxHp - fullHealth), `the full maximum health: ${all.maxHp}; the table says ${fullHealth}`).toBeLessThan(NEAR);
    expect(Math.abs(all.armour - dataTableNumber('upgrades', ARMOUR, fullColumn)), `the full Armour: ${all.armour}`).toBeLessThan(NEAR);
    expect(Math.abs(all.regenPerS - (settingNumber('knight_regen_per_s') + dataTableNumber('upgrades', HEALING, fullColumn))), `the full regeneration: ${all.regenPerS}`).toBeLessThan(NEAR);
    expect(all.maxHp).toBeLessThanOrEqual(base * settingNumber('max_health_mult_cap'));
    expect(all.armour).toBeLessThanOrEqual(settingNumber('armour_cap'));
    expect(all.regenPerS).toBeLessThanOrEqual(settingNumber('regen_cap_per_s'));
    // The ranks do something: a table whose full worth were nothing would pass every line above.
    expect(all.maxHp).toBeGreaterThan(none.maxHp);
    expect(all.armour).toBeGreaterThan(none.armour);
    expect(all.regenPerS).toBeGreaterThan(none.regenPerS);
    console.log(`the full rank ${top}: maximum health ${all.maxHp} (the table: ${fullHealth}), Armour ${all.armour}, regeneration ${all.regenPerS} a second; with no rank ${none.maxHp}, ${none.armour}, ${none.regenPerS}`);
  }, RUNS_THE_LOOP_MS);

  it('takes of every hit what the plan\'s formula gives on his Armour, mends him by one step\'s regeneration on every step he lacks health, and fells him by a hit', () => {
    const base = settingNumber('knight_health');
    let lessened = 0;
    let shared = 0;
    let mended = 0;
    let fell = 0;
    let rises = 0;
    const told: string[] = [];
    for (const r of rides('full', full)) {
      // The account is asked by tests/data/knight-asked.ts (askKnight); this knight is not kept alive.
      const tally = askKnight(r.knight, false);
      r.tally = tally;
      // From the first step on he is whole at the table's maximum: the first rise of the ride, by as much as
      // the ranks give. A later rise is a relic's, where his hands give him one (asked as every rise is).
      expect(Math.abs(tally.startedUnder - (fullHealth - base)), `seed ${r.seed}`).toBeLessThan(NEAR);
      expect(tally.raised, `seed ${r.seed}`).toBeGreaterThanOrEqual(1);
      rises += tally.raised;
      expect(r.knight.afterFirst?.max, `seed ${r.seed}`).toBe(fullHealth);
      expect(tally.hits, `seed ${r.seed}`).toBeGreaterThan(0);
      // Every hit met his Armour: none took all it carried.
      expect(tally.lessened, `seed ${r.seed}`).toBe(tally.hits);
      lessened += tally.lessened;
      shared += tally.shared;
      mended += tally.regenExact;
      // No step gave more than one step's regeneration of the most his build held, and that within the cap.
      const most = Math.max(...r.knight.steps.map((s) => s.regenPerS));
      expect(most, `seed ${r.seed}`).toBeLessThanOrEqual(settingNumber('regen_cap_per_s') + NEAR);
      expect(tally.regenMost, `seed ${r.seed}`).toBeLessThanOrEqual(most / ticksOf(1) + NEAR);
      if (r.end?.route === FELL) {
        fell += 1;
        const last = r.knight.steps[r.knight.steps.length - 1]!;
        expect(last.tick, `seed ${r.seed}`).toBe(r.end.tick);
        expect(last.hpAfter, `seed ${r.seed}`).toBe(0);
        expect(last.told[last.told.length - 1]?.kind, `seed ${r.seed}`).toBe('hit');
      } else {
        expect(tally.least, `seed ${r.seed}`).toBeGreaterThan(0);
      }
      const maxes = [...new Set(r.knight.steps.map((s) => s.maxAfter))];
      told.push(`seed ${r.seed}: ${r.end?.route} at ${(r.wave / ticksOf(1)).toFixed(1)} s, ${tally.hits} hits, ${tally.raised} rises (his maximum stood at ${maxes.join(', then ')}; his regeneration at the most ${most})`);
      if (r.seed === SEEDS[0]) console.log(`first level, the full ranks, a knight who stands and can fall, seed ${r.seed}: ${knightTold(tally)}`);
    }
    console.log(`the full ranks: ${told.join('; ')}; ${lessened} hits lessened by Armour, ${shared} of them to the plan's share; ${mended} steps mended to the number; ${rises} rises of his maximum`);
    // Both arms of the formula were met, and the regeneration was asked to the number: else the ask is of nothing.
    expect(shared).toBeGreaterThan(0);
    expect(lessened - shared).toBeGreaterThan(0);
    expect(mended).toBeGreaterThan(0);
    expect(fell).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('prints how long he lasts beside a knight of no rank on the same seeds (seen, not asked)', () => {
    const bare = rides('none', {});
    const ranked = rides('full', full);
    for (const r of bare) expect(askKnight(r.knight, false).hits, `seed ${r.seed}`).toBeGreaterThan(0);
    console.log(`a knight who stands, the first level: ${SEEDS.map((seed, i) => `seed ${seed}: no rank ${bare[i]!.end?.route} at ${(bare[i]!.wave / ticksOf(1)).toFixed(1)} s, the full ranks ${ranked[i]!.end?.route} at ${(ranked[i]!.wave / ticksOf(1)).toFixed(1)} s`).join('; ')}`);
  }, RUNS_THE_LOOP_MS);
});
