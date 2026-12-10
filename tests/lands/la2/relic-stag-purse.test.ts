// LAND 2, a difference of the build from the plan, D8 (found on the way of the keeper's row O2397, "the Relic
// Stag's ... gold spill ... not read"): A KILLED GOLD RUNNER LEAVES NO PURSE.
//
// The plan: game-plan/BALANCE.md l.197 (the Plunderer's row: "its gem plus a purse of 50 gold x the land's
// gold factor if killed, no chest ...; nothing if it escapes"), l.398 ("Gold runner's purse, if caught | 50 |
// `purse`"); game-plan/BALANCE-build.md l.127 ("Coin / pouch / purse ... one elite pouch, caught ordinary gold
// runner purse"); game-plan/ENEMIES-behaviours.md l.488 ("Escape pays nothing; a kill drops its ordinary class
// experience gem and a gold pile, never an upgrade chest"). The Relic Stag is Land 2's Plunderer
// (game-plan/ENEMIES-rosters.md l.226).
//
// The build as it stands: what a body leaves is the field's `drop` (src/sim/field/index.ts: "an ordinary
// body: one gem of xp_<its health class>, and its coin if it carries one; an elite: one gem of xp_elite and
// its pouch"); it names the gold line `purse` (LINE.purse) and lays none, and no other file of src/sim lays a
// coin of that line (READ, and MEASURED below). So a caught Stag pays its gem and no gold of its own. No ride
// of the Land 2 team shows it, since neither rider of the bed kills a Stag (MEASURED on the rides of LA2.6
// and LA2.10: every runner left with its health whole or nearly, and no purse lay): this test kills one.
// It is no fault of Land 2 alone: the rule is the field's, for every land's Plunderer.
// THE CURE is in the field's folder (src/sim/field/, rider_field_builder), or in the enemies' if the purse is
// theirs to hand to the field's `place`: whose it is is the two owners' to say; the row names the field's.
//
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47: "a land head rides a round only green. Each difference is
// an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it is): what it holds ...; each
// place has its row in tests/tools/skips.list.ts in the same sha ... The owner of the cure takes mark and row
// out in the sha of the cure"). It fails for its own reason: it asserts what the plan asks, and the test
// beside it holds that the kill itself is a true kill that leaves its gem. TO LIFT IT: write `it` for
// `it.fails`, take EXPECTED FAIL and its brackets out of the name, and take its row out of the kept list.
// LIFTED (Dec 10, 2026, at the join of round C, asked by the landing builder at 2:57 AM MT): the cure is the
// rider and field builder's dca60c03 ("D8 (O2465): a caught gold runner leaves its purse"), whose own tree did
// not hold this file; the mark and its row are out here. What is written above of the build is how it stood
// before that cure.
//
// The bed is the real loop (createSim) with the real enemies and the real field and a rider that stands, as
// tests/sim/enemies/under-ground-death.test.ts lays it; the kill is a made hit of the body's whole health,
// as a weapon sends one. The test is not about the view: its bed lies at a view of one by name (ZOOM_NONE).
// No number of the game is typed: the purse and the gem are the data's by name.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { firstRideStart, levelId, stubModules } from '../../../src/sim/contract/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { goldLessonLevel, goldRunner } from '../../../src/sim/director/plan-of-level';
import { enemies } from '../../../src/sim/enemies/index';
import { LINE, field } from '../../../src/sim/field/index';
import { createSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';
import { ZOOM_NONE } from '../../../src/sim/index';
import { data } from '../../sim/integration/bed';
import { RUNNER_ROLE, land, levelAt } from './ride';

/** The time limit of a test of this file, in the machine's milliseconds: it makes the real loop; no number of the game. */
const LIMIT_MS = 240_000;
/** Counts of the tests, no number of the game. */
const NONE = 0;
/** The first place of the land's list of levels, counted from nought. */
const FIRST = 0;
const ONE = 1;
/** How far from the rider the Stag is put, in parts of the view's width: inside the view, a count of the test. */
const VIEW_PART = 4;

interface Bed { sim: Sim; e: Enemy }

/** The loop on the level of Land 2 that first meets its gold runner, with one Stag standing in the rider's view. */
function bed(): Bed {
  const stubs = stubModules();
  const lesson = goldLessonLevel(data, levelAt(FIRST).landCode);
  if (lesson === null) throw new Error('the land has no gold runner');
  const sim = createSim({ ...firstRideStart(), fieldZoomStart: ZOOM_NONE, level: levelId({ land: land.number, level: lesson }) }, ONE, 'computer', { ...stubs, enemies, field });
  const runner = goldRunner(sim.data, sim.data.level(sim.state.meta.start.level));
  if (runner === null) throw new Error('the level has no gold runner');
  const rider = sim.state.rider.pos;
  const e = enemies.spawn(sim.state, sim.ctx, { body: runner.id, form: 'regular', pos: { x: rider.x + sim.state.view.w / VIEW_PART, y: rider.y }, hpMult: ONE, hp: null, slot: -ONE });
  return { sim, e };
}

/** The Stag killed by one made hit of its whole health, as a weapon sends one; what the field held before. */
function kill(b: Bed): { gems: number; purses: number; kills: number; killed: boolean } {
  const { sim, e } = b;
  const before = { gems: sim.state.field.gems.length, purses: sim.state.field.coins.filter((c) => c.line === LINE.purse).length, kills: sim.state.stats.kills };
  const got = enemies.damage(sim.state, sim.ctx, { enemyId: e.id, amount: e.hp, crit: false, weapon: sim.state.meta.start.loadout.starter as DataId });
  return { ...before, killed: got.killed };
}

describe('Land 2: a caught Relic Stag pays its gem and its purse (BALANCE.md l.197, l.398; the keeper\'s row O2397)', () => {
  it('the Stag is the land\'s Plunderer; killed by a hit, it is a true kill and leaves one gem of its own class', { timeout: LIMIT_MS }, () => {
    const b = bed();
    expect([b.e.role, b.e.form, b.e.gone]).toEqual([RUNNER_ROLE, 'regular', false]);
    const was = kill(b);
    expect([was.killed, b.e.gone]).toEqual([true, true]);
    expect(b.sim.state.stats.kills).toBe(was.kills + ONE);
    const gems = b.sim.state.field.gems;
    expect(gems.length).toBe(was.gems + ONE);
    expect(gems[gems.length - ONE]!.xp).toBe(settingNumber(`xp_${b.e.hpClass.toLowerCase()}` as SettingName));
  });

  it('killed by a hit, the Stag leaves one coin of the line purse on the ground, holding the purse of the data (game-plan/BALANCE.md l.197, l.398, BALANCE-build.md l.127, ENEMIES-behaviours.md l.488)', { timeout: LIMIT_MS }, () => {
    const b = bed();
    const was = kill(b);
    expect(was.killed).toBe(true);
    expect(was.purses).toBe(NONE);
    const purses = b.sim.state.field.coins.filter((c) => c.line === LINE.purse);
    expect(purses.map((c) => c.gold)).toEqual([settingNumber('purse')]);
  });
});
