// O3495, H4: THE BOSS SAYS, ON THE FIGHT A TAKE-UP MAKES ANEW, THAT ITS FIELD WAS CLEARED BEFORE THE WARNING
// (game-plan/GAME-PLAN-exact-rules.md l.125, H4: "On resuming live play, replay its full warning ... Do not
// run field clearing or pay warning loot a second time"; the contract's word BossFight.clearedBefore of
// src/sim/contract/types.ts, the contract builder's door of Dec 12, 2026, 10:09 PM MT: "WRITTEN by the boss
// module alone, beside `warningUntil`, and only where a take-up from the store ... makes anew a fight whose
// field was cleared before the save. Never in a warning of play ... It stands to the fight's end; a later
// take-up of the same fight writes it again"; the lead's bb113 (4) of Dec 12, 2026, 10:08 PM MT; the
// keeper's row O3495 and his PICK 1723 of Dec 12, 2026, 10:03 PM MT: the first tick of the warning laid anew
// is held too).
//
// WHY THIS FILE: the boss keeps its own word of the clearing in its bag (`cleared`), which nobody outside
// the boss reads. Whoever clears something of its own in a warning (the enemies: their shots, effects,
// broods and blasts) counts back from `warningUntil`, and in a warning laid anew that count comes round a
// second time. The contract gives one key for it and one reading (src/sim/contract/cleared.ts,
// clearedBeforeOf, clearedBeforeStrays); this file holds that the boss writes it. What a reader does with it
// is the reader's own test.
//
// HELD, for the data's first fight of a giant, of the Breaker and of a role that is no lord's, each alone,
// on the boss's fixture, the door called as the loop calls it (`boss.resumed(state, ctx)`):
//   (A) THE CONTROL, a fight of play: through its first warning, its clearing and into the fight it says no
//       key.
//   (B) A FIGHT UNDER WAY TAKEN UP: the key stands on the tick of the take-up, before a step of the warning
//       laid anew, on every tick of that warning, and at the fight's start.
//   (C) A TAKE-UP INSIDE THE WARNING, AFTER ITS CLEARING: as (B).
//   (D) A TAKE-UP INSIDE THE WARNING, BEFORE ITS CLEARING: no key, on no tick: the clearing is still owed
//       and runs in the warning laid anew (the boss's pick in takenUp).
//   (E) A LATER TAKE-UP of the same fight writes it again, and the key is plain data: a save keeps it.
// In every clause the key's form is asked of the contract's guard on every tick read: it is `true` or absent.
//
// PICK of this file (the keeper's PICK 1723, as I read it): "the first tick" is the state the door leaves,
// read before any step of the warning laid anew. To undo: the two lines marked THE FIRST TICK.
//
// NOT HELD here: what the enemies do with the key (theirs); a lord's fight (the contract: "A lord's frame is
// not owed the key"); what else the door does (tests/sim/boss/resumed.test.ts).
// No number of the game is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { boss } from '../../../src/sim/boss/index';
import { clearedBeforeOf, clearedBeforeStrays } from '../../../src/sim/contract/cleared';
import type { LevelId } from '../../../src/sim/contract/index';
import { bossFixture, enter, own, tick, until, warn } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. No number of the game. */
const FIXTURE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const RULES = readFileSync(join(__dirname, '..', '..', '..', 'game-plan', 'GAME-PLAN-exact-rules.md'), 'utf8');
/** The key, by its name in the contract. */
const KEY = 'clearedBefore';

type Row = { id: LevelId; fight: number; what: string };

/** The built data, as every fixture holds it. */
const DATA = bossFixture().data;

/** The data's first fight that `is` holds of, by the level's own rows (as tests/sim/boss/resumed.test.ts picks them). */
function first(what: string, is: (row: { giantOf?: string[]; role?: string; lord?: boolean }) => boolean): Row {
  for (const land of levels) {
    for (const lv of land.levels) {
      const id = `LA${land.number}.${lv.level}` as LevelId;
      const fights = DATA.level(id).fights;
      const fight = fights.findIndex((f) => is(f.row));
      if (fight >= 0) return { id, fight, what: `${what} (${fights[fight]!.card}, ${id})` };
    }
  }
  throw new Error(`the data holds no fight of ${what}`);
}

const BREAKER = 'Breaker';
const ROWS: Row[] = [
  first('a giant', (r) => r.giantOf !== undefined),
  first('the Breaker', (r) => r.giantOf === undefined && r.lord !== true && r.role === BREAKER),
  first('a role', (r) => r.giantOf === undefined && r.lord !== true && r.role !== undefined && r.role !== BREAKER),
];

/** The door, as the loop's resumeRide calls it. */
function takeUp(f: BossFixture): void {
  expect(typeof boss.resumed, 'the boss holds the door').toBe('function');
  boss.resumed!(f.state, f.ctx);
}

/** Whether the fight carries the key at all, whatever it says. */
function carries(f: BossFixture): boolean {
  const fight = f.state.boss;
  return fight !== null && KEY in fight;
}

/** A warning walked to the fight's start: its ticks, on how many the key was read true, the guard's faults, and what stood at the start. */
interface Walk {
  warning: number;
  said: number;
  carried: number;
  faults: string[];
  atFight: boolean;
}
function walk(f: BossFixture): Walk {
  const out: Walk = { warning: 0, said: 0, carried: 0, faults: [], atFight: false };
  // A limit of the test, as the fixture's own `until` takes it: no number of the game.
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit; i += 1) {
    const fight = f.state.boss;
    if (fight === null || fight.stage !== 'warning') break;
    out.warning += 1;
    if (clearedBeforeOf(fight)) out.said += 1;
    if (carries(f)) out.carried += 1;
    out.faults.push(...clearedBeforeStrays(fight));
    tick(f);
  }
  const at = f.state.boss;
  expect(at === null ? '' : at.stage, 'the warning ends in the fight').toBe('fight');
  out.atFight = clearedBeforeOf(at);
  out.faults.push(...clearedBeforeStrays(at));
  return out;
}

describe('O3495, exact-rules l.125, H4: the plan\'s words', () => {
  it('the plan forbids a second clearing at a take-up', () => {
    expect(RULES).toContain('Do not run field clearing or pay warning loot a second time');
  });
});

describe('O3495: the boss says on the fight a take-up makes anew that its field was cleared before', () => {
  for (const row of ROWS) {
    describe(row.what, () => {
      it('(A) the control, a fight of play: through its first warning, its clearing and into the fight it says no key', () => {
        const f = bossFixture({ level: row.id });
        warn(f, row.fight);
        expect(carries(f)).toBe(false);
        const w = walk(f);
        console.info(`[taken up says cleared before] (A) ${row.what}: ${w.warning} ticks of a first warning, the key read true on ${w.said}, carried on ${w.carried}`);
        expect(w.warning).toBeGreaterThan(0);
        expect(own(f).cleared, 'not idle: the clearing ran in it').toBe(true);
        expect(w.said).toBe(0);
        expect(w.carried).toBe(0);
        expect(w.atFight).toBe(false);
        expect(carries(f)).toBe(false);
        expect(w.faults).toEqual([]);
      });

      it('(B) a fight under way taken up: the key stands from the first tick of the warning laid anew to the fight\'s start', () => {
        const f = bossFixture({ level: row.id });
        enter(f, row.fight);
        expect(own(f).cleared, 'not idle: the field was cleared before the take-up').toBe(true);
        expect(carries(f), 'a fight of play').toBe(false);
        takeUp(f);
        expect(f.state.boss!.stage).toBe('warning');
        expect(own(f).cleared, 'the boss\'s own word: the clearing is done').toBe(true);
        // THE FIRST TICK: what the door leaves, before a step of the warning laid anew.
        expect(clearedBeforeOf(f.state.boss), 'on the tick of the take-up').toBe(true);
        const w = walk(f);
        console.info(`[taken up says cleared before] (B) ${row.what}: ${w.warning} ticks of the warning laid anew, the key read true on ${w.said}`);
        expect(w.warning).toBeGreaterThan(0);
        expect(w.said, 'every tick of the warning laid anew').toBe(w.warning);
        expect(w.atFight, 'it stands at the fight\'s start').toBe(true);
        expect(w.faults).toEqual([]);
      });

      it('(C) a take-up inside the warning, after its clearing: the key stands from the first tick of the warning laid anew to the fight\'s start', () => {
        const f = bossFixture({ level: row.id });
        warn(f, row.fight);
        until(f, () => own(f).cleared, 'the field is cleared');
        expect(f.state.boss!.stage, 'not idle: still in the first warning').toBe('warning');
        expect(carries(f), 'a warning of play').toBe(false);
        takeUp(f);
        expect(f.state.boss!.stage).toBe('warning');
        // THE FIRST TICK: what the door leaves, before a step of the warning laid anew.
        expect(clearedBeforeOf(f.state.boss), 'on the tick of the take-up').toBe(true);
        const w = walk(f);
        console.info(`[taken up says cleared before] (C) ${row.what}: ${w.warning} ticks of the warning laid anew, the key read true on ${w.said}`);
        expect(w.warning).toBeGreaterThan(0);
        expect(w.said, 'every tick of the warning laid anew').toBe(w.warning);
        expect(w.atFight, 'it stands at the fight\'s start').toBe(true);
        expect(w.faults).toEqual([]);
      });

      it('(D) a take-up inside the warning, before its clearing: no key on any tick, and the clearing still runs', () => {
        const f = bossFixture({ level: row.id });
        warn(f, row.fight);
        tick(f);
        expect(own(f).cleared, 'not idle: the field is not yet cleared').toBe(false);
        takeUp(f);
        expect(f.state.boss!.stage).toBe('warning');
        expect(own(f).cleared).toBe(false);
        expect(carries(f), 'on the tick of the take-up').toBe(false);
        const w = walk(f);
        console.info(`[taken up says cleared before] (D) ${row.what}: ${w.warning} ticks of the warning laid anew, the key read true on ${w.said}, carried on ${w.carried}`);
        expect(w.warning).toBeGreaterThan(0);
        expect(own(f).cleared, 'the clearing owed ran in the warning laid anew').toBe(true);
        expect(w.said).toBe(0);
        expect(w.carried).toBe(0);
        expect(w.atFight).toBe(false);
        expect(carries(f)).toBe(false);
        expect(w.faults).toEqual([]);
      });

      it('(E) a later take-up of the same fight writes the key again, and a save keeps it', () => {
        const f = bossFixture({ level: row.id });
        enter(f, row.fight);
        takeUp(f);
        tick(f);
        expect(f.state.boss!.stage, 'not idle: inside the warning laid anew').toBe('warning');
        takeUp(f);
        expect(f.state.boss!.stage).toBe('warning');
        expect(clearedBeforeOf(f.state.boss), 'after the second take-up').toBe(true);
        expect(clearedBeforeStrays(f.state.boss)).toEqual([]);
        const saved = JSON.parse(JSON.stringify(f.state.boss)) as typeof f.state.boss;
        expect(clearedBeforeOf(saved), 'read from a save').toBe(true);
        expect(clearedBeforeStrays(saved)).toEqual([]);
      });
    });
  }
});
