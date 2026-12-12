// OWED O2618, THE APP'S HALF: Main's dark Resume card of a ride this build cannot read, on the road of
// src/app/core.ts over the save. A FAILING TEST ALONE (no file of src is written here).
//
// THE PLAN: game-plan/SCREENS-menus.md l.578 (LR390 with LR490 (15)): "a saved run this build cannot read
// (Exact Rules H9) keeps its Resume card where it was, drawn dark ...: the heading `RESUME`
// (`menu.title.resume`), the `warning` icon and the reason line (`menu.resume.incompatible`); no land, level,
// clock or build strip ...; it can be pressed and can take the focus. ... Opening it shows the panel with
// `RESUME` dimmed and one reason line under it". game-plan/GAME-PLAN-exact-rules.md l.135 (H9): "no invented
// run value".
//
// WHAT STANDS: the card is composed and bound (src/ui/binders/main_menu.ts, `MainView.unread`, the moment
// `saved_unreadable`; a3f292e863), and the core still tells the menus no ride where the ride cannot be read
// (src/app/core.ts `account()`: `run: told === UNREADABLE ? null : told`, by its own note a PICK "until the card
// is composed ... Undone by handing `toldRun()` whole in `account`"). SEEN on the built page of trial/t65
// 48134a75 (Dec 11, 2026, 3:33 AM MT, wide window, real clicks): with the kept ride made one of a newer
// version, Main is `main_menu/early_locked` with no Resume card; the dark card is drawn only behind the panel
// that RIDE OUT of the Loadout opens. tests/app/resume-road.test.ts ("Main tells no ride and no value of one,
// and holds no card to press") asks the PICK and is its owner's to turn with the cure.
//
// The store is the save's own door of memory, as tests/app/resume-road.test.ts lays it; the ride is read as
// newer by a save whose rules name a ride version one under the stored one's. No number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { SaveRules, Saves } from '../../src/app/save/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import type { MainView } from '../../src/ui/binders/main_menu';
import { DISCARD, RESUME, UNREADABLE } from '../../src/ui/binders/resume_panel';
import type { ResumeView } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const LEAVE = 'run.pause.leave';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const END = 'run.pause.leave_end_btn';
/** The card's heading and its reason line, by their keys (SCREENS-menus.md l.578). */
const HEAD = words('menu.title.resume');
const REASON = words('menu.resume.incompatible');

interface Page { saves: Saves; core: Core; map: Map<string, string> }
async function page(map: Map<string, string>, rules?: SaveRules): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map), ...(rules === undefined ? {} : { rules }) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField }) };
}
/** Everything asked of the store so far has been answered. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text.replace(/\s+/g, ' ')] : []));
const controls = (core: Core) => composed(core).controls;
async function bytes(at: Page): Promise<string> {
  await settled(at.saves);
  return JSON.stringify([...at.map.entries()]);
}

/** A ride saved and left by its own presses, then the page of a build that reads that ride as newer, on its Main. */
async function unread(): Promise<{ at: Page; gold: string[] }> {
  const first = await page(new Map());
  expect(first.core.act(RIDE)).toBe('screen');
  first.core.step();
  expect(first.core.act('pause')).toBe('input');
  first.core.step();
  expect(first.core.screen().id).toBe('pause');
  await settled(first.saves);
  expect(first.core.act(LEAVE)).toBe('input');
  first.core.step();
  expect(first.core.act(SAVE_AND_LEAVE)).not.toBe('none');
  await settled(first.saves);
  first.core.step();
  expect(first.core.screen()).toEqual({ id: 'main_menu', moment: 'saved' });
  // What the gold card of the readable ride says beyond its heading: the land, the level, the clock.
  const gold = texts(first.core);
  const rules = readSaveRules();
  const at = await page(new Map(first.map), { ...rules, runVersion: rules.runVersion - 1 });
  expect(at.saves.run().kind).toBe('newer');
  expect(at.core.act(TO_MAIN)).toBe('screen');
  expect(at.core.screen().id).toBe('main_menu');
  return { at, gold };
}

/** A Main with no ride kept: a first ride ended on purpose by its own presses (tests/app/end-run-main.test.ts walks the same). */
async function ended(): Promise<Core> {
  const { core, saves } = await page(new Map());
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  for (const id of ['pause', LEAVE, END, END]) { core.act(id); core.step(); }
  await settled(saves);
  core.step();
  expect(core.screen().id).toBe('main_menu');
  expect((core.view() as MainView).run).toBe(false);
  return core;
}

describe('OWED O2618, SCREENS-menus.md l.578 (LR390, LR490 (15)): Main keeps the Resume card of a ride this build cannot read, drawn dark', () => {
  it('"keeps its Resume card where it was": Main is told the ride as one it cannot read, and stands on its dark card', async () => {
    const { at } = await unread();
    const main = at.core.view() as MainView;
    expect(main.unread, 'Main is told the ride cannot be read').toBe(true);
    expect(at.core.screen()).toEqual({ id: 'main_menu', moment: 'saved_unreadable' });
  });

  it('"the heading `RESUME` ... and the reason line": both stand on Main, and H9, "no invented run value": no land, level or clock of a ride stands with them', async () => {
    const { at, gold } = await unread();
    const said = texts(at.core);
    expect(said, 'the heading').toContain(HEAD);
    expect(said, 'the reason line').toContain(REASON);
    // The lines the gold card held of the ride itself (all it said that a Main with no ride does not say).
    const bare = texts(await ended());
    const ofTheRide = gold.filter((line) => line !== HEAD && !bare.includes(line));
    expect(ofTheRide.length, 'the gold card said something of the ride').toBeGreaterThan(0);
    for (const line of ofTheRide) expect(said, `no value of the ride: ${line}`).not.toContain(line);
  });

  it('"it can be pressed": the card is a live control, its press opens the panel on its reason with RESUME dimmed and DISCARD RUN live, and the store holds what it held', async () => {
    const { at } = await unread();
    const before = await bytes(at);
    const card = controls(at.core).find((c) => c.id === RESUME_CARD);
    expect(card, 'the card stands on Main').toBeDefined();
    expect(card!.enabled, 'the card can be pressed').toBe(true);
    expect(at.core.act(RESUME_CARD)).toBe('screen');
    expect(at.core.screen()).toEqual({ id: 'resume_panel', moment: 'incompatible' });
    expect((at.core.view() as ResumeView).run).toBe(UNREADABLE);
    const live = controls(at.core).filter((c) => c.enabled).map((c) => c.id);
    expect(live).toContain(DISCARD);
    expect(live).not.toContain(RESUME);
    expect(at.saves.run().kind).toBe('newer');
    expect(await bytes(at)).toBe(before);
  });
});
