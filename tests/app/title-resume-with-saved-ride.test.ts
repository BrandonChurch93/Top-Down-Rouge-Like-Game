// OWED O2762, the part that is left of it (the keeper's page, rev 304): THE TITLE'S RESUME WITH A SAVED RIDE.
// A failing test first, tests alone, by the yes of the row's owner (the app's builder, 5:24 PM MT, Dec 11, 2026).
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.141 (I1: "Do not show Resume if no usable run exists ... On a
// returning profile, Title points to Main and, only with a valid active ride, also to Resume as the primary
// action. Both routes keep the active save until the player confirms otherwise"); l.103 (G6: "Save and leave
// writes the current paused checkpoint and opens Main ... Resume then shows on Title and Main"); l.112 (Save and
// leave: "Main menu; Resume appears there and on Title"). game-plan/GAME-PLAN-systems.md l.63 ("when a run is
// saved the Title also offers Resume as its main action"). game-plan/SCREENS-menus.md l.7 ("Show first Ride,
// returning with Main only, and returning with Resume primary plus Main").
//
// THE DATA: src/data/ui/screens_menus.json gives the Title a moment of its own for it, the one whose `keys`
// carry the word `menu.title.resume`. No name of a moment is typed here: the moment is found in the data by
// that word, and the word is the plan's (game-plan/GAME-PLAN-text.md l.335).
//
// WHAT IS ASKED: a page opened again on a store that holds a saved ride stands on the Title in that moment, in
// each of the four judged windows. What is NOT asked here: how the card looks, what its strip holds, and where
// a press of it leads (the Resume panel is held on Main's road by tests/app/resume-road.test.ts); those come
// with the build of the moment.
//
// The store is the save's own door of memory, as tests/app/resume-road.test.ts uses it: what a second save
// reads from it is what a page loaded again would read.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import screensMenus from '../../src/data/ui/screens_menus.json';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The four judged windows (config/showcase.json; its fifth entry is a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const TITLE = 'title';
/** The word of the Title's Resume (game-plan/GAME-PLAN-text.md l.335: "Only with a valid saved run"). */
const RESUME_WORD = 'menu.title.resume';
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const LEAVE = 'run.pause.leave';

interface Moment { id: string; keys: string[]; never_drawn: boolean }
/** The moments the data gives the Title. */
const MOMENTS = (screensMenus.screens as unknown as { id: string; moments: Moment[] }[]).find((screen) => screen.id === TITLE)!.moments;
/** The moments of the Title whose words carry the Resume. */
const WITH_RESUME = MOMENTS.filter((moment) => moment.keys.includes(RESUME_WORD));
/** The words of a moment of the Title, by its name; none where the data knows no such moment. */
const wordsOf = (moment: string | undefined): string[] => MOMENTS.find((m) => m.id === moment)?.keys ?? [];

interface Page { saves: Saves; core: Core; map: Map<string, string> }
/** A page on a store: the save opened, and the app's core over it, in a window. */
async function page(window: string, map: Map<string, string> = new Map()): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, map, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField }) };
}
/** Everything asked of the store so far has been answered (tests/app/resume-road.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

/** From the Title of a first launch: a ride begun, paused, saved and left; Main stands (the road of tests/app/resume-road.test.ts). */
async function left(window: string): Promise<Page> {
  const at = await page(window);
  const { core, saves } = at;
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  expect(core.act('pause')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  await settled(saves);
  expect(core.act(LEAVE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe('leave_prompt');
  expect(core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
  await settled(saves);
  core.step();
  expect(core.screen().id).toBe('main_menu');
  expect(saves.hasRun(), 'the store holds the ride').toBe(true);
  return at;
}

describe('OWED O2762: the data gives the Title one drawn moment that carries the Resume (the control of this file)', () => {
  it('one moment of the Title carries `menu.title.resume`, it is drawn, and it carries MAIN MENU beside it', () => {
    expect(WITH_RESUME.length).toBe(1);
    expect(WITH_RESUME[0]!.never_drawn).toBe(false);
    expect(WITH_RESUME[0]!.keys).toContain(MAIN_MENU);
  });
});

describe.each(WINDOWS)('OWED O2762, exact rules I1 l.141: the Title of a page opened again, %s', (window) => {
  it('"Do not show Resume if no usable run exists": on a store with no ride the Title stands in a moment whose words carry no Resume', async () => {
    const at = await page(window);
    expect(at.saves.hasRun()).toBe(false);
    expect(at.core.screen().id).toBe(TITLE);
    expect(wordsOf(at.core.screen().moment)).not.toContain(RESUME_WORD);
  });

  it('"Both routes keep the active save": a page opened again on a store that holds a saved ride stands on the Title, the ride still in the store, and MAIN MENU takes a press', async () => {
    const before = await left(window);
    const again = await page(window, new Map(before.map));
    expect(again.core.screen().id).toBe(TITLE);
    expect(again.saves.hasRun()).toBe(true);
    expect(live(again.core)).toContain(MAIN_MENU);
  });

  it('"only with a valid active ride, also to Resume as the primary action"; G6 l.103 "Resume then shows on Title and Main": that Title stands in the moment the data gives the Resume', async () => {
    const before = await left(window);
    const again = await page(window, new Map(before.map));
    expect(again.saves.hasRun(), 'the store holds a ride that can be taken up').toBe(true);
    expect(again.core.screen().id).toBe(TITLE);
    expect(wordsOf(again.core.screen().moment), `the Title stands in "${String(again.core.screen().moment)}", whose words carry no Resume`).toContain(RESUME_WORD);
    expect(again.core.screen()).toEqual({ id: TITLE, moment: WITH_RESUME[0]!.id });
  });
});
