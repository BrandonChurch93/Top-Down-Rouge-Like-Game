// LAND 4, THE TWO SUN-MIRRORS OF THE JACKAL SUN-ARCHER DO NOT SAY WHAT THEY ARE (the team of Land 4; the gap
// was READ and named to this team by the team of Land 2, whose stake has the same: their D5).
// game-plan/boss-cards/LA4-scorched-wastes.md l.70, the signature's Sees: "Two large bronze-framed sun-mirrors
// (1.0 L wide, 0.3 L thick, polished gold front face, dark matte slate back) stand 3.5 L left and right of
// arena centre ... The mirrors are solid to the knight and to helpers on the ground".
// src/sim/contract/types.ts, T49 (the lead's yes of Dec 5, 2026, 11:11 AM MT: "ONE optional word on Barrier
// saying WHAT it is"; l.1848 to l.1859 on main 988badfc): "what a raised solid is, for the scene (it hands the
// word on as the item's `what`, src/contracts/world.ts) and the painters. A closed list ... 'stake', 'mirror',
// the Marksman's lands' (marksman-la2, marksman-la4)". And on Barrier.what: "said by its maker in the ask
// (BarrierAsk.what) and copied by the field. Absent: unsaid, and the barrier is drawn as before the word."
// So a mirror that says no word is drawn as a nameless solid: the scene and the painters cannot tell it from
// a ridge or a block.
// THE CLAUSES HELD, two, a test each:
//   1. the fight stands its mirrors as barriers of the field, the boss's own (l.70);
//   2. each of them says the word 'mirror' (T49).
// Clause 2 is red on the day it was written (Dec 9, 2026): src/sim/boss/marksman-la4.ts, `stand`, asks the
// field for the solid with no `what`. Clause 1 holds on this ride and stands for the cure.
// THE RIDE (the way of sandkhan-outriders.test.ts beside it): createSim with every real module, the first
// level of the data that holds the Sun-Archer's fight, from one tick before the fight's mark; the knight
// stands, carries no weapon, and his health is made whole before every step. The mirrors are read on the
// first tick the fight stands.
// No number of the game is typed: the card is named by the plan's words, the level, the fight and the
// warning's length are the data's, the word is the contract's own list's.
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47 of Dec 9, 2026, 3:41 PM MT: "a land head rides a round only
// green. Each difference is an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it is):
// what it holds"; its row stands in tests/tools/skips.list.ts). The clause asserts what the contract asks and
// fails FOR ITS OWN REASON. THE OWNER OF THE CURE takes the mark and the row out in the sha of the cure: write
// `it` for `it.fails`; vitest reds the expected fail once the cure has made the clause hold.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { mirrorOwn } from '../../../src/sim/boss/marksman-la4';
import { BARRIER_WHATS } from '../../../src/sim/contract/types';
import type { Barrier } from '../../../src/sim/contract/types';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';

/** The limit of one test of this file, of its own (the lead's rule (1) of Dec 4, 2026: a ride of the real loop). */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const data = buildData();
/** A seed of this file: any whole number. */
const SEED = 20261209;
const NONE = 0;
/** The warnings the ride may wait for the fight to stand, a count of the test's own bound. */
const WARNINGS = 4;

/** The fight's card, by its shown name (LA4-scorched-wastes.md l.51). */
const ARCHER = 'Jackal Sun-Archer';
/** The contract's word for a sun-mirror (T49). */
const MIRROR = BARRIER_WHATS.find((w) => w === 'mirror');

interface Seen {
  id: LevelId;
  /** Whether the fight stood within the ride's bound. */
  stood: boolean;
  /** The mirrors the signature keeps, by the count of its own state. */
  kept: number;
  /** The barriers of the field that are those mirrors. */
  solids: Barrier[];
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

let rode: Seen | null = null;

/** One ride, read by both tests: the mirrors on the first tick the fight stands. */
function ride(): Seen {
  if (rode !== null) return rode;
  const level = fightOf(ARCHER);
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, SEED, 'computer', modules);
  const { state, ctx } = sim;
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const cap = WARNINGS * ctx.ticks(data.number('boss_warning_s'));
  const out: Seen = { id: level.id, stood: false, kept: NONE, solids: [] };
  for (let i = NONE; i < cap; i++) {
    state.rider.hp = state.rider.maxHp;
    sim.step([]);
    const fight = state.boss;
    if (fight === null || fight.stage !== 'fight') continue;
    out.stood = true;
    const mirrors = mirrorOwn(fight).mirrors ?? [];
    out.kept = mirrors.length;
    const ids = mirrors.map((m) => m.solid).filter((id): id is number => id !== undefined);
    out.solids = (state.field.barriers ?? []).filter((b) => ids.includes(b.id));
    break;
  }
  rode = out;
  return out;
}

const told = (s: Seen): string =>
  `${ARCHER} on ${s.id}: ${s.kept} mirrors kept by the signature, ${s.solids.length} of them barriers of the field; they say [${s.solids.map((b) => String(b.what)).join(', ')}]`;

describe('LA4: the sun-mirrors of the Jackal Sun-Archer (boss-cards/LA4-scorched-wastes.md l.70; the contract\'s T49)', () => {
  it('the fight stands its mirrors as barriers of the field, the boss\'s own (l.70)', () => {
    const s = ride();
    const says = told(s);
    console.log(`  ${says}`);
    expect(s.stood, says).toBe(true);
    expect(s.kept, says).toBeGreaterThan(NONE);
    expect(s.solids.length, says).toBe(s.kept);
    expect(s.solids.filter((b) => b.owner !== 'boss'), says).toEqual([]);
  });

  it.fails('EXPECTED FAIL D5 (src/sim/contract/types.ts T49, l.1848 to l.1859; game-plan/boss-cards/LA4-scorched-wastes.md l.70; the cure is of the Land 4 team, src/sim/boss/marksman-la4.ts): every mirror of the Sun-Mirror Flank says to the field what it is, the word mirror', () => {
    const s = ride();
    const says = told(s);
    expect(MIRROR, 'the contract names the word').toBeDefined();
    expect(s.solids.length, says).toBeGreaterThan(NONE);
    expect(s.solids.filter((b) => b.what !== MIRROR).length, says).toBe(NONE);
  });
});
