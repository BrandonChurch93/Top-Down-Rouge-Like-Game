// LAND 4, THE SAND-KHAN'S OUTRIDER SUMMONS BRINGS ONE JACKAL RAIDER, NOT TWO, AND AN OUTRIDER MAY BE NO
// JACKAL RAIDER (the team of Land 4).
// game-plan/boss-cards/LA4-scorched-wastes.md l.148, the Outrider Summons (W1), its strike: "thrusts khopesh
// forward as two linked Jackal Outriders and up to two regular guards (Sand Skitterer or Sandstone Golem,
// cap 6) burst out at the V-fork marks (no damage)".
// l.157, the signature's Sees: "Each arm delivers one named **Jackal Outrider** (a Jackal Raider carrying a
// small bronze pennant linked to the Khan's sun-disc standard by a thin, harmless gold tether-ribbon that
// sags between them) plus one regular guard within `boss_helper_cap` = 6."
// THE CLAUSES HELD, two, a test each:
//   1. every Outrider of a fork that stands is a Jackal Raider (l.157);
//   2. the guards a call brings beside its Outriders are Sand Skitterers or Sandstone Golems (l.148).
// Clause 1 is red on the day it was written (Dec 9, 2026); clause 2 holds on this ride and stands for the cure.
// CURED (Dec 11, 2026, the boss roles' builder, by the lead's ruling br202 (4) of 3:50 PM MT, which gave him
// the cure; the keeper's row O2379; in the sha of the cure): src/sim/boss/warlord-la4.ts answers the role's
// seam `guardAt` (src/sim/boss/warlord.ts): at the first mark of each arm a Jackal Raider, at the others a
// Sand Skitterer or a Sandstone Golem, and names as Outrider the Jackal Raider that came by each arm. Clause 1
// is a plain test since, its mark and its row of tests/tools/skips.list.ts out (R47). The same clauses for
// seeds, on every level of the Khan and on the role's fixture: tests/sim/boss/khan-outrider-bodies.test.ts.
// WHY THEY ARE ASKED: the rides of LA4.4 and LA4.6 (tests/lands/la4/rides/read-LA4.4.json, read-LA4.6.json,
// STATED) held 3 calls with 6 Sand Skitterers, 3 Jackal Raiders, 3 Sandstone Golems and 5 calls with 10, 5
// and 5: a call of the role brings its guards by the kit's rule (ENEMIES-bosses.md l.105 "one of each kind
// comes before a second of any, in the order Swarmer, Pack Flanker, Heavy"; src/sim/boss/warlord.ts, GUARDS,
// whose head says it WAITS "for the data to name a land card's own helpers, where one does"), and the
// signature names as Outrider the first guard that came by each arm, whatever its body
// (src/sim/boss/warlord-la4.ts, tick, its PICK).
// THE RIDE (the way of tests/sim/enemies/formation.giant.loop.test.ts): createSim with every real module, the
// first level of the data that holds the Sand-Khan's fight, from one tick before the fight's mark; the knight
// stands, carries no weapon, and his health is made whole before every step, so that the fight goes on and
// no guard falls. A call is read on the first tick the signature's own state holds its Outriders.
// No number of the game is typed: the bodies are named by the plan's words, the level, the fight and the
// warning's length are the data's.
// WAS CARRIED AS AN EXPECTED FAIL UNTIL THE CURE (the lead's rule R47 of Dec 9, 2026, 3:41 PM MT: "a land head rides a round only
// green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it is):
// what it holds"; its row stands in tests/tools/skips.list.ts). The clause asserts what the plan asks and fails
// FOR ITS OWN REASON; no expect is loosened. THE OWNER OF THE CURE takes the mark and the row out in the sha of
// the cure: write `it` for `it.fails`; vitest reds the expected fail once the cure has made the clause hold.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { forkOwn, OUTRIDER_FORK_KEY } from '../../../src/sim/boss/warlord-la4';
import { rosterBody } from '../../../src/sim/enemies/bodies';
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

/** The fight's card, by its shown name (LA4-scorched-wastes.md l.138). */
const KHAN = 'Sand-Khan of the Jackals';
/** The body of an Outrider (l.157 "a Jackal Raider carrying a small bronze pennant"). */
const OUTRIDER = 'Jackal Raider';
/** The bodies of the regular guards (l.148 "Sand Skitterer or Sandstone Golem"). */
const GUARDS: readonly string[] = ['Sand Skitterer', 'Sandstone Golem'];

interface Call {
  /** The shown names of the fork's Outriders. */
  riders: string[];
  /** The shown names of the call's other guards. */
  guards: string[];
}

function fightOf(card: string): { id: LevelId; fight: number } {
  for (const land of levels) {
    for (const lv of land.levels) {
      const fight = lv.fights.findIndex((x) => x.cardName === card);
      if (fight >= NONE) return { id: `LA${land.number}.${lv.level}` as LevelId, fight };
    }
  }
  throw new Error(`The data holds no fight of the ${card}`);
}

let rode: { id: LevelId; calls: Call[] } | null = null;

/** One ride, read by both tests: every call of the fight with the bodies it brought. */
function ride(): { id: LevelId; calls: Call[] } {
  if (rode !== null) return rode;
  const level = fightOf(KHAN);
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const span = ctx.ticks(SPAN_S);
  const cap = WARNINGS * ctx.ticks(data.number('boss_warning_s')) + span;
  const nameOf = (id: number): string => {
    const e = state.enemies.find((x) => x.id === id);
    return e ? rosterBody(ctx.data, e.body).name : `no body ${id}`;
  };
  const calls: Call[] = [];
  let last = -1;
  let fought = NONE;
  for (let i = NONE; i < cap && fought < span; i++) {
    state.rider.hp = state.rider.maxHp;
    sim.step([]);
    const fight = state.boss;
    if (fight === null || fight.stage !== 'fight') {
      if (fought > NONE) break;
      continue;
    }
    fought += 1;
    if (fight.own[OUTRIDER_FORK_KEY] === undefined) continue;
    const own = forkOwn(fight);
    if (own.from === last || own.riders.length === NONE) continue;
    last = own.from;
    calls.push({
      riders: own.riders.map(nameOf),
      guards: own.flank.map((g) => g.id).filter((id) => !own.riders.includes(id)).map(nameOf),
    });
  }
  rode = { id: level.id, calls };
  return rode;
}

const told = (r: { id: LevelId; calls: Call[] }): string =>
  `${KHAN} on ${r.id}, ${r.calls.length} calls: ${r.calls.map((c, i) => `call ${i + 1} Outriders [${c.riders.join(', ')}], guards [${c.guards.join(', ')}]`).join('; ')}`;

describe('LA4: the Outrider Summons of the Sand-Khan of the Jackals (boss-cards/LA4-scorched-wastes.md l.148, l.157)', () => {
  it('every Outrider of a fork that stands is a Jackal Raider (l.157; D4 of the Land 4 team, the keeper\'s row O2379, cured)', () => {
    const r = ride();
    const says = told(r);
    console.log(`  ${says}`);
    expect(r.calls.length, says).toBeGreaterThan(NONE);
    const other = r.calls.flatMap((c) => c.riders).filter((name) => name !== OUTRIDER);
    expect(other, says).toEqual([]);
  });

  it('the guards a call brings beside its Outriders are Sand Skitterers or Sandstone Golems (l.148)', () => {
    const r = ride();
    const says = told(r);
    expect(r.calls.length, says).toBeGreaterThan(NONE);
    const other = r.calls.flatMap((c) => c.guards).filter((name) => !GUARDS.includes(name));
    expect(other, says).toEqual([]);
  });
});
