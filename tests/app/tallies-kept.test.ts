// OWED O354, THE TALLIES OF A RIDE THAT WAS SAVED, AND OF A CLEAR: what tests/app/tallies-settled.test.ts
// (floor reader 4's red) leaves to the builder, each clause its own test, red before its line.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.99 (G4: "Enemy types recorded in the Bestiary add one slain
// count per true kill"; "Longest survived keeps the greater of the saved best and this run's wave-clock
// time"); l.101 (G5: "... on every terminal route"); l.103 (G6, a saved ride abandoned is settled); l.125 (H4:
// a ride resumed is the ride that was saved); l.127 (H5: "Commit the receipt, wallet, tallies ... together").
// The rules' state holds no kill by body, so the page's count of a ride must outlive the page: it rides in
// the ride's record (tests/app/save/run-tallies.test.ts) and is the count of the checkpoint the store holds.
//
// The store is the save's own door of memory: what a second save reads from it is what a page loaded again
// would read. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, knownIds, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { levelId } from '../../src/sim/contract/data';
import { killKind } from '../../src/sim/contract/state';
import type { Modules } from '../../src/sim/index';
import { ACTION } from '../../src/ui/binders/abandon_confirm';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON, RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { LANDS } from '../../src/ui/binders/world_map';
import { handLimit, quietField, SEED, toDefeat, windowOf } from './helpers';

const PAUSE = 'pause';
const RESUME_PLAY = 'run.pause.resume';
const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const END = 'run.pause.leave_end_btn';
/** Victory's way to Main (tests/app/mount-road.test.ts presses the same). */
const MAIN = 'run.result.main_menu';

type Count = Record<string, number>;
interface Page { saves: Saves; core: Core; map: Map<string, string>; slain: Count; atCheckpoint: Count }
/** A page on a store, and this file's own count of what the rules tell it: the true kills of the Bestiary's bodies, and that count as it stood at the last checkpoint told. */
async function page(map: Map<string, string> = new Map(), modules?: () => Modules): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, ...(modules === undefined ? {} : { modules }) });
  const at: Page = { saves, core, map, slain: {}, atCheckpoint: {} };
  const entries = knownIds().bestiary;
  core.onStep = (_state, events) => {
    for (const event of events) {
      if (event.type !== 'enemyKilled' || killKind(event) !== 'kill' || !entries.has(event.body)) continue;
      at.slain[event.body] = (at.slain[event.body] ?? 0) + 1;
    }
    if (events.some((event) => event.type === 'checkpoint')) at.atCheckpoint = { ...at.slain };
  };
  return at;
}
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const total = (count: Count): number => Object.values(count).reduce((sum, n) => sum + n, 0);
const sum = (a: Count, b: Count): Count => {
  const all: Count = { ...a };
  for (const [body, n] of Object.entries(b)) all[body] = (all[body] ?? 0) + n;
  return all;
};
const bestiary = (saves: Saves): Count => saves.account().records.bestiary;
const longest = (saves: Saves): Count => saves.account().records.longest;

const FIRST = LANDS[0]!;
const FIRST_LEVEL = levelId({ land: FIRST.number, level: FIRST.levels[0]!.level });
/** A ride stepped until the rules have told one true kill more: the first ride from the Title, the ride on hand, or a ride of the first level where one has ended. */
function rideToKills(at: Page, more = 1): void {
  if (at.core.screen().id === 'title') expect(at.core.act(RIDE)).toBe('screen');
  else if (at.core.state() === null || at.core.state()!.run.end !== null) at.core.rideAt(FIRST_LEVEL, true);
  const from = total(at.slain);
  for (let n = 0; total(at.slain) < from + more && at.core.state()!.run.end === null && n < handLimit(); n += 1) at.core.step();
  expect(total(at.slain), 'the rules told a true kill of a body of the Bestiary').toBeGreaterThanOrEqual(from + more);
  expect(at.core.state()!.run.end, 'the ride stands').toBeNull();
}
/** Pause, where none stands. */
function pause(core: Core): void {
  if (core.screen().id === PAUSE) return;
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
}
/** Pause's Leave, then Save and leave: Main stands with the card, and the ride is in the store. */
async function saveAndLeave(at: Page): Promise<void> {
  pause(at.core);
  expect(at.core.act(LEAVE)).toBe('input');
  at.core.step();
  expect(at.core.act(SAVE_AND_LEAVE)).not.toBe('none');
  await settled(at.saves);
  at.core.step();
  expect(at.core.screen().id).toBe('main_menu');
  expect(Object.keys(at.saves.account().receipts), 'nothing is settled by leaving').toHaveLength(0);
}
/** The ride ended from its Pause by End the run: Main stands, and the settlement is in the store. */
async function endToMain(at: Page): Promise<void> {
  pause(at.core);
  for (const id of [LEAVE, END, END]) { expect(at.core.act(id), id).toBe('input'); at.core.step(); }
  expect(at.core.screen().id).toBe('main_menu');
  await settled(at.saves);
}
/** A page loaded again on a copy of the store, at the Resume panel. */
async function loadedAgain(from: Page): Promise<Page> {
  const at = await page(new Map(from.map));
  expect(at.core.act(TO_MAIN)).toBe('screen');
  expect(at.core.act(RESUME_CARD)).toBe('screen');
  expect(at.core.screen().id).toBe('resume_panel');
  return at;
}

describe('OWED O354, G4 l.99, H4 l.125: the Bestiary\'s count of a ride outlives the page that counted it', () => {
  it('a ride saved and left, taken up by a page loaded again and ended there, tallies the kills of both pages', async () => {
    const first = await page();
    rideToKills(first);
    await saveAndLeave(first);
    const before = { ...first.slain };
    const again = await loadedAgain(first);
    expect(again.core.act(RESUME)).toBe('screen');
    again.core.step();
    expect(bestiary(again.saves), 'nothing is tallied before the ride is settled').toEqual({});
    await endToMain(again);
    expect(bestiary(again.saves)).toEqual(sum(before, again.slain));
  });

  it('G6 l.103: a saved ride abandoned from the panel tallies what the same ride taken up and ended at once tallies: its kills and its Longest survived', async () => {
    const first = await page();
    rideToKills(first);
    await saveAndLeave(first);
    const ended = await loadedAgain(first);
    expect(ended.core.act(RESUME)).toBe('screen');
    await endToMain(ended);
    expect(total(ended.slain), 'no kill was told on the page that ended it').toBe(0);
    const abandoned = await loadedAgain(first);
    expect(abandoned.core.act(ABANDON)).toBe('screen');
    expect(abandoned.core.act(ACTION)).toBe('screen');
    await settled(abandoned.saves);
    expect(Object.keys(abandoned.saves.account().receipts), 'the ride is settled, once').toHaveLength(1);
    expect(bestiary(abandoned.saves)).toEqual(first.slain);
    expect(bestiary(abandoned.saves)).toEqual(bestiary(ended.saves));
    expect(Object.keys(longest(abandoned.saves))).toHaveLength(1);
    expect(longest(abandoned.saves)).toEqual(longest(ended.saves));
  });

  it('H2 l.121: the count the store holds is the count of the checkpoint it holds, not the page\'s count since', async () => {
    const at = await page();
    // A kill, a Pause (a checkpoint), play again, and a kill more.
    rideToKills(at);
    pause(at.core);
    expect(total(at.atCheckpoint), 'a checkpoint was told after a kill').toBeGreaterThan(0);
    expect(at.core.act(RESUME_PLAY)).toBe('input');
    rideToKills(at);
    expect(total(at.slain), 'and a kill after the last checkpoint').toBeGreaterThan(total(at.atCheckpoint));
    await settled(at.saves);
    const read = at.saves.run();
    if (read.kind !== 'ready') throw new Error(`No ride is offered: ${read.kind}.`);
    expect(read.tallies.slain).toEqual(at.atCheckpoint);
    // The page closed there: a page loaded again takes the ride up from that checkpoint and ends it.
    const again = await loadedAgain(at);
    expect(again.core.act(RESUME)).toBe('screen');
    await endToMain(again);
    expect(bestiary(again.saves)).toEqual(sum(at.atCheckpoint, again.slain));
  });

  it('a second ride of the same page begins with no count: two rides tally each kill once', async () => {
    const at = await page();
    rideToKills(at);
    await endToMain(at);
    const first = { ...at.slain };
    expect(bestiary(at.saves)).toEqual(first);
    rideToKills(at);
    await endToMain(at);
    expect(Object.keys(at.saves.account().receipts)).toHaveLength(2);
    expect(bestiary(at.saves)).toEqual(at.slain);
    expect(total(at.slain)).toBeGreaterThan(total(first));
  });

  it('J18 l.224: a death tallies the true kills too', async () => {
    const at = await page();
    rideToKills(at);
    toDefeat(at.core);
    expect(at.core.state()!.run.end, 'the ride ended').not.toBeNull();
    expect(at.core.state()!.run.end?.route, 'by no Clear').not.toBe(CLEAR);
    await settled(at.saves);
    expect(bestiary(at.saves)).toEqual(at.slain);
  });
});

describe('OWED O354, G4 l.99: what is no true kill of a body of the Bestiary is no slain count', () => {
  /**
   * A quiet field whose enemies tell, once, four leavings as the rules word them (src/sim/contract/events.ts,
   * `enemyKilled`): a true kill of a body of the Bestiary, its removal (no credit: the far removal, a Runner
   * gone), a boss helper's death, and a true kill of a body the Bestiary does not record.
   */
  const BODY = [...knownIds().bestiary][0]!;
  const UNRECORDED = `${BODY} (a body of no entry)`;
  const told = (): Modules => {
    const quiet = quietField();
    let done = false;
    return {
      ...quiet,
      enemies: {
        ...quiet.enemies,
        move(state, ctx) {
          quiet.enemies.move(state, ctx);
          if (done) return;
          done = true;
          const pos = { x: state.rider.pos.x, y: state.rider.pos.y };
          ctx.emit({ type: 'enemyKilled', id: 0, body: BODY, form: 'regular', weapon: null, credit: true, pos });
          ctx.emit({ type: 'enemyKilled', id: 0, body: BODY, form: 'regular', weapon: null, credit: false, pos });
          ctx.emit({ type: 'enemyKilled', id: 0, body: BODY, form: 'helper', weapon: null, credit: true, helper: true, pos });
          ctx.emit({ type: 'enemyKilled', id: 0, body: UNRECORDED, form: 'regular', weapon: null, credit: true, pos });
        },
      },
    };
  };

  it('"Boss helper deaths count ... not lifetime kills, Bestiary"; a removal is no kill; a body of no entry is counted nowhere', async () => {
    expect(knownIds().bestiary.has(UNRECORDED)).toBe(false);
    const at = await page(new Map(), told);
    expect(at.core.act(RIDE)).toBe('screen');
    let heard = 0;
    const count = at.core.onStep;
    at.core.onStep = (state, events) => { count?.(state, events); heard += events.filter((event) => event.type === 'enemyKilled').length; };
    for (let n = 0; heard === 0 && n < handLimit(); n += 1) at.core.step();
    expect(heard, 'the four leavings were told').toBe(4);
    await endToMain(at);
    expect(bestiary(at.saves)).toEqual({ [BODY]: 1 });
  });
});

describe('OWED O354, G5 l.101, "on every terminal route": a Clear records Longest survived too', () => {
  it('a level won leaves its Longest survived beside its clear, in the receipt\'s commit', async () => {
    const at = await page(new Map(), quietField);
    const land = FIRST;
    const level = FIRST_LEVEL;
    at.core.rideAt(level, true);
    const limit = at.core.data.level(level).lengthS * at.core.data.stepHz * 2;
    for (let n = 0; at.core.state()!.run.end === null && n < limit; n += 1) if (!at.core.step()) break;
    expect(at.core.state()!.run.end?.route).toBe(CLEAR);
    await settled(at.saves);
    expect(at.saves.account().clears[land.code]).toEqual([land.levels[0]!.level]);
    expect(Object.keys(longest(at.saves))).toEqual([String(at.core.state()!.meta.start.level)]);
    expect(Object.values(longest(at.saves))[0]).toBeGreaterThan(0);
    const again = createSaves({ door: memoryDoor(at.map) });
    await again.open();
    expect(longest(again)).toEqual(longest(at.saves));
    expect(at.core.act(MAIN)).not.toBe('none');
  });
});
