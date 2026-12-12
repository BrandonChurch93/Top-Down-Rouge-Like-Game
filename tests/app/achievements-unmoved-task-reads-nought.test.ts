// A RED TEST ALONE (the lead's fr3h; floor reader 3's pick 52, named to the keeper at 7:36 PM MT, Dec 11, 2026;
// no file of src touched): ON A PLAYER'S OWN SAVE THE CODEX'S ACHIEVEMENTS SHOW A DASH FOR EVERY TASK THAT HAS
// NOT YET MOVED, WHERE THE PLAN SHOWS ITS COUNT, 0.
// AS MAIN c8fa7029 STANDS (READ, and MEASURED by a probe of mine through the core, Dec 11, 2026, on the computer
// and the upright phone): a new save holds no figure of any task (src/app/save/account.ts, `achievements: {}`);
// the settlement writes a task's figure only when it rose (src/app/deeds.ts `layDeeds`, `if (now > held)`), so a
// task at nought stays unwritten; and the Achievements' binder writes the mark of no value where the account
// holds no figure (src/ui/binders/codex_achievements.ts, `done === undefined ? NO_VALUE : count(done)`). After a
// new save's first ride (one foe slain, the rider fallen) the page read: `– of 80`, `– of 9`, `– of 8`,
// `– of 18`, `– of 6`, `– of 1`, `– of 6`, and `1 of 250,000`, `1 of 176` for the two tasks the ride moved.
// The Store and the Outfitter read the same record of the same account as 0 (src/ui/binders/store.ts `deedDone`,
// src/ui/binders/outfitter.ts: `view.deeds[...] ?? 0`): two pages of one game say two things of one task.
// THE PLAN:
//  - game-plan/GAME-PLAN-exact-rules.md I3: "When Codex opens, Achievements shows tasks and progress before the
//    first achievement."
//  - game-plan/LEAD-RULINGS.md LR139: "Every count shown to the player reads `{done} of {count}`."
//  - game-plan/SCREENS-menus.md (Save sample notes; quoted in LR449): "Rider of Every Beast is 0 of 9 in A and
//    pre-clear B; show 1 of 9 only when the B branch records a first lord Clear ridden on Destrier."
//  - game-plan/SCREENS-menus.md, Achievements, row 3 of the reference: "empty bar, `0/1`".
//  - game-plan/SCREENS-run.md, Pause: "Runtime always reads its actual counters, including zero."
// The keeper's row O1725 (closed on the walk's made-up dash) names this beside itself and says it is not that
// row: "the achievements' binder can write a dash of its own where a task has no figure".
// WHAT IS HELD HERE, through the core alone and off the composed page alone, in the four windows:
//  (1) CONTROL, green today: an account whose record holds a nought for every task reads `0 of {count}` for each;
//  (2) RED: an account with no figure of any task (a new save's record) shows the same page as (1);
//  (3) CONTROL, green today: a task that moved reads its own figure; RED: the others beside it read 0;
//  (4) RED, a true save through the save's own door: after a new save's first ride (a foe slain, the rider
//      fallen, the settlement laid) every task the settlement left unwritten reads 0, and (CONTROL, green) each
//      task it wrote reads the figure the save holds.
// The door: a first ride that falls before its first boss does not earn the Codex (exact rules I3), so (4) lays
// the Codex's door on the save by the save's own `changeAccount`; that stands in for the first boss kill and for
// nothing else. In (1) to (3) the account names the earned doors itself, as tests/app/codex-own-account.test.ts does.
// Two tasks of the catalogue share one target; a line is told by its words, so those two are judged as one.
// The head's count of the tasks granted reads as the tally of a task whose target is the count of the tasks;
// for such a task the reading of 0 is weak, and the reading of no dash holds it.
// No number of the game is typed: every target is the catalogue's own, read by the binder's `targetOf`; the
// figure of a task moved is one under its own target; nought is the count of a thing that has not happened.
// THE CURE IS ITS OWNER'S (the binder's reading of a missing figure, or the record's own start); none is laid here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { NO_VALUE, count } from '../../src/ui/bind';
import { achievementIds, targetOf } from '../../src/ui/binders/codex_achievements';
import { TABS } from '../../src/ui/binders/codex_armoury';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, makeCore, SEED, toDefeat, windowOf, WINDOW_NAMES } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TO_MAIN = 'menu.title.main_menu';
const TO_CODEX = 'menu.main.codex';
const RIDE = 'menu.title.ride';
const RESULT_TO_MAIN = 'run.result.main_menu';
const CODEX_DOOR = 'codex';
const ACHIEVEMENTS = 'codex_achievements';
/** The control of the Codex's tab that opens the Achievements. */
const TAB = Object.entries(TABS).find(([, screen]) => screen === ACHIEVEMENTS)![0];
/** The count of a thing that has not happened. */
const NOUGHT = 0;
const TASKS = achievementIds();

/** The line a task's tally reads with a figure, and with the mark of no value. */
const tally = (id: string, done: number): string => words('menu.achievements.progress', { done: count(done), count: count(targetOf(id)) });
const dashed = (id: string): string => words('menu.achievements.progress', { done: NO_VALUE, count: count(targetOf(id)) });

/** The account of a player who has earned Main's doors, with the record of tasks named. */
const own = (achievements: Record<string, number>): Kept => ({ ...emptyKept(), doors: [...EARNED], records: { ...emptyKept().records, achievements } });

/**
 * Every word the Achievements show, the list brought through its whole window: read at the list's top, at its
 * foot and at each half window between (a row longer than half a window is whole in one of them).
 */
function shown(core: Core): string[] {
  const out = new Set<string>();
  const read = (scroll?: Record<string, number>): void => {
    for (const item of composed(core, scroll).items) if (item.kind === 'text') out.add(item.text);
  };
  read();
  for (const list of composed(core).scrolls) {
    const step = list.rect.height / 2;
    for (let at = 0; at < list.over; at += step) read({ [list.name]: at });
    read({ [list.name]: list.over });
  }
  return [...out];
}
/** The tasks of a list whose line the page shows. */
const tasksWith = (texts: readonly string[], line: (id: string) => string): string[] => TASKS.filter((id) => texts.some((text) => text.includes(line(id)))).map((id) => nameOf(id));

/** Open the Achievements from Main. */
function toAchievements(core: Core): Core {
  expect(core.screen().id).toBe('main_menu');
  expect(core.act(TO_CODEX), 'the Codex opens to an account whose door is earned').toBe('screen');
  core.step();
  if (core.screen().id !== ACHIEVEMENTS) { expect(core.act(TAB)).toBe('screen'); core.step(); }
  expect(core.screen().id).toBe(ACHIEVEMENTS);
  return core;
}
/** A core of an account handed in, standing on its Achievements. */
function onAchievements(window: string, account: Kept): Core {
  const core = makeCore(window, undefined, undefined, account);
  core.openScreen('title', 'returning_main');
  expect(core.act(TO_MAIN)).toBe('screen');
  return toAchievements(core);
}

describe.each(WINDOWS)('the Achievements of a player\'s own save, %s: a task that has not moved reads 0 of its count, never a dash', (window) => {
  const noughts = Object.fromEntries(TASKS.map((id) => [id, NOUGHT]));
  /** The first task of the catalogue with room to move and not be done: its figure, one under its target, is no nought. */
  const moved = TASKS.find((id) => targetOf(id) - 1 > NOUGHT)!;

  it('CONTROL: an account whose record holds a nought for every task reads 0 of its count for each, and no dash', () => {
    const texts = shown(onAchievements(window, own(noughts)));
    expect(tasksWith(texts, (id) => tally(id, NOUGHT))).toEqual(TASKS.map((id) => nameOf(id)));
    expect(tasksWith(texts, dashed)).toEqual([]);
  });

  it('an account with no figure of any task, as a new save holds it, shows no task with a dash', () => {
    const texts = shown(onAchievements(window, own({})));
    expect(tasksWith(texts, dashed), 'the tasks whose tally reads the mark of no value').toEqual([]);
  });

  it('the same account shows every task at 0 of its count: the page of the record of noughts', () => {
    const texts = shown(onAchievements(window, own({})));
    expect(tasksWith(texts, (id) => tally(id, NOUGHT))).toEqual(TASKS.map((id) => nameOf(id)));
    expect([...texts].sort()).toEqual([...shown(onAchievements(window, own(noughts)))].sort());
  });

  it('CONTROL: a task that moved reads its own figure', () => {
    const texts = shown(onAchievements(window, own({ [moved]: targetOf(moved) - 1 })));
    expect(texts.some((text) => text.includes(tally(moved, targetOf(moved) - 1)))).toBe(true);
  });

  it('beside a task that moved, the tasks that did not read 0 of their count and no dash', () => {
    const texts = shown(onAchievements(window, own({ [moved]: targetOf(moved) - 1 })));
    const still = TASKS.filter((id) => id !== moved);
    expect(still.filter((id) => texts.some((text) => text.includes(dashed(id)))).map((id) => nameOf(id)), 'the tasks whose tally reads the mark of no value').toEqual([]);
    expect(still.filter((id) => !texts.some((text) => text.includes(tally(id, NOUGHT)))).map((id) => nameOf(id)), 'the tasks that do not read 0 of their count').toEqual([]);
  });

  describe('a true save, after its first ride', () => {
    /** A new save rides its first ride, slays a foe and falls; the settlement is laid; the Codex's door is laid on the save; the Achievements are opened. */
    async function afterFirstRide(): Promise<{ texts: string[]; record: Record<string, number> }> {
      const saves = createSaves({ door: memoryDoor(new Map()) });
      await saves.open();
      const core = createCore({ window: windowOf(window), seed: SEED, saves });
      let kills = 0;
      core.onStep = (_state, events) => { for (const event of events) if (event.type === 'enemyKilled') kills += 1; };
      expect(core.act(RIDE)).toBe('screen');
      for (let n = 0; kills === 0 && core.state()!.run.end === null && n < handLimit(); n += 1) core.step();
      expect(kills, 'the ride slew a foe').toBeGreaterThan(NOUGHT);
      toDefeat(core);
      await saves.retry();
      for (let n = 0; core.screen().id !== 'defeat' && n < handLimit(); n += 1) core.step();
      expect(core.screen().id).toBe('defeat');
      await saves.changeAccount((draft) => { if (!draft.doors.includes(CODEX_DOOR)) draft.doors.push(CODEX_DOOR); });
      expect(core.act(RESULT_TO_MAIN)).toBe('screen');
      core.step();
      const texts = shown(toAchievements(core));
      return { texts, record: { ...saves.account().records.achievements } };
    }

    it('CONTROL: the settlement wrote the tasks the ride moved, and each reads the figure the save holds', async () => {
      const { texts, record } = await afterFirstRide();
      const written = TASKS.filter((id) => record[id] !== undefined);
      expect(written.length, 'the ride moved a task').toBeGreaterThan(NOUGHT);
      expect(written.length, 'the ride left a task unmoved').toBeLessThan(TASKS.length);
      expect(written.filter((id) => !texts.some((text) => text.includes(tally(id, record[id]!)))).map((id) => nameOf(id))).toEqual([]);
    });

    it('every task the settlement left unwritten reads 0 of its count and no dash', async () => {
      const { texts, record } = await afterFirstRide();
      const unwritten = TASKS.filter((id) => record[id] === undefined);
      expect(unwritten.filter((id) => texts.some((text) => text.includes(dashed(id)))).map((id) => nameOf(id)), 'the tasks whose tally reads the mark of no value').toEqual([]);
      expect(unwritten.filter((id) => !texts.some((text) => text.includes(tally(id, NOUGHT)))).map((id) => nameOf(id)), 'the tasks that do not read 0 of their count').toEqual([]);
    });
  });
});
