// LAND 4, THE TWO GIANTS THAT CARRY SAND RIDGES RAISE THEM (the team of Land 4; the rule's file,
// src/sim/enemies/ridges.ts, is the land's own, so the cure is this team's).
// game-plan/ENEMIES-bosses.md l.612, LR74: "a giant has no signature. It is a regular made large, so in lands
// 2 to 8 it also carries its land's rule wherever its regular carries it ... These giants carry it: ... Giant
// Jackal Raider and Giant Sandstone Golem (Sand Ridges)".
// game-plan/boss-cards/LA4-scorched-wastes.md l.233, the Giant Jackal Raider's Giant Cut-in: "carries LA4
// **Sand Ridges** per LR74, raising a 0.70 s warned, 2.00 s solid crosswise sand crest at the strike endpoint
// as in `game-plan/ENEMIES-behaviours.md`"; l.254, the Giant Sandstone Golem's Giant Shield Shove: the same
// words. game-plan/ENEMIES-behaviours.md l.561: "Once after a completed Jackal Raider Cut-in, Sandstone Golem
// Shield Shove or Dune Scorpion Ram"; l.568: "No giant or boss inherits it unless its own card explicitly
// calls for it" (these two cards call for it).
// THE CLAUSE HELD, one: in the fight of each of the two giants, on the real loop, a Sand Ridge is told for
// the giant's body after its inherited attack ended.
// WHY IT IS ASKED: the rides of LA4.1 and LA4.4 before the cure (tests/lands/la4/rides/read-LA4.1.json,
// read-LA4.4.json, STATED) held 8 Giant Cut-ins and 7 Giant Shield Shoves and no ridge of either giant. The
// boss says each end of the inherited attack to the land's rules (EnemiesModule.landRuleEnded), and the rule
// then answered for a regular and an elite alone (ridges.ts, carriesRidges, by landrule.ts, carries).
// THE RIDE (the way of tests/sim/enemies/formation.giant.loop.test.ts): createSim with every real module, the
// level of the data whose fight is the giant's, from one tick before the fight's mark; the knight stands,
// carries no weapon, and his health is made whole before every step, so that the fight goes on. The end of
// the inherited attack is heard by a wrap of the door that hands every word on.
// No number of the game is typed: the giants are named by the plan's words, their levels and fights are the
// data's, the warning's length is the data's, the ridge is known by the rule's own names.
// CURED (Dec 9, 2026, the team of Land 4, in src/sim/enemies/ridges.ts by the loan of its owner, the lords
// builder: RIDGE_GIANTS, carriesRidges; the rule's own clauses of a giant stand in
// tests/sim/enemies/giants.ridges.test.ts). It was carried as EXPECTED FAIL D3 by the lead's rule R47 of 3:41 PM
// MT; mark and row are out in the sha of the cure, and no expect of this file moved.
// MENDED (Dec 11, 2026, row O3282, the tools' builder by the keeper's lot OY): the wrap of the door is taken off
// at the ride's end; no expect, no clause and no step of the ride moved.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { RIDGE, RIDGE_RULE } from '../../../src/sim/enemies/ridges';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';

/** The limit of one test of this file, of its own (the lead's rule (1) of Dec 4, 2026: a ride of the real loop). */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const data = buildData();
/** A seed of this file: any whole number. */
const SEED = 20261209;
const NONE = 0;
/** The length of a ride from the fight's first tick, in seconds: a length of the test's own, no number of the game. */
const SPAN_S = 60;
/** The warnings the ride may wait for the fight to stand, a count of the test's own bound. */
const WARNINGS = 4;

/** The giants of the land that the plan names as carriers of Sand Ridges (ENEMIES-bosses.md l.612), by their shown names. */
const GIANTS = ['Giant Jackal Raider', 'Giant Sandstone Golem'] as const;

/** The first level of the data that holds a fight of this card. */
function fightOf(card: string): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.cardName === card);
      if (fight >= NONE) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`The data holds no fight of the ${card}`);
}

interface Seen {
  id: LevelId;
  /** True when the fight stood with its body on the field. */
  reached: boolean;
  /** Ends of the giant's inherited attack the boss said to the land's rules. */
  ends: number;
  /** Sand Ridges told for the giant's body. */
  ridges: number;
}

function ride(card: string): Seen {
  const level = fightOf(card);
  const row = data.level(level.id);
  const modules = buildModules();
  const out: Seen = { id: level.id, reached: false, ends: NONE, ridges: NONE };
  let giant = -1;
  const door = modules.enemies.landRuleEnded!;
  modules.enemies.landRuleEnded = (s, c, b, end) => {
    if (b.id === giant) out.ends += 1;
    door.call(modules.enemies, s, c, b, end);
  };
  // The wrap comes off with the ride, whatever its end (row O3282): buildModules() hands the rules' own module
  // objects, the same to every file of a worker, so a wrap left on would be heard by the next ride.
  try {
    const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
    const { state, ctx } = sim;
    state.build.weapons = [];
    modules.weapons.rebuild(state, ctx);
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
    state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
    const span = ctx.ticks(SPAN_S);
    const cap = WARNINGS * ctx.ticks(data.number('boss_warning_s')) + span;
    const seen = new Set<number>();
    let fought = NONE;
    for (let i = NONE; i < cap && fought < span; i++) {
      state.rider.hp = state.rider.maxHp;
      const fight = state.boss;
      const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
      if (out.reached && body === undefined) break;
      if (body !== undefined) giant = body.id;
      sim.step([]);
      if (fight === null || body === undefined) continue;
      out.reached = true;
      fought += 1;
      for (const h of state.hazards) {
        if (seen.has(h.id) || h.ownerId !== body.id || h.attack !== RIDGE_RULE || h.own['hand'] !== RIDGE) continue;
        seen.add(h.id);
        out.ridges += 1;
      }
    }
  } finally {
    modules.enemies.landRuleEnded = door;
  }
  return out;
}

describe('LA4: the giants that carry Sand Ridges raise a ridge after their inherited attack (ENEMIES-bosses.md l.612, LR74; boss-cards/LA4-scorched-wastes.md l.233, l.254)', () => {
  for (const card of GIANTS) {
    it(`D3, cured (game-plan/ENEMIES-bosses.md l.612, LR74; game-plan/boss-cards/LA4-scorched-wastes.md l.233, l.254): the ${card}: a Sand Ridge is told for its body after its inherited attack ended`, () => {
      const seen = ride(card);
      const says = `${card} on ${seen.id}: ${seen.ends} ends of its inherited attack said to the land's rules, ${seen.ridges} Sand Ridges told for its body`;
      console.log(`  ${says}`);
      expect(seen.reached, says).toBe(true);
      expect(seen.ends, says).toBeGreaterThan(NONE);
      expect(seen.ridges, says).toBeGreaterThan(NONE);
    });
  }
});
