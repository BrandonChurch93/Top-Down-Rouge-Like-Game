// ROW O3019 (the keeper's; his LOT TM (2) of Dec 12, 2026, on floor reader 1's find that no test of main holds
// it): THE SAVE BANNER'S PLATE LIES OVER THE HEAD OF THE PANEL IT STANDS OVER, its crest and its word, and over
// the panel's frame, on the Pause and on the Victory. FAILING WHEN WRITTEN: the cure is the app's builder's
// ("the room under the banner is owed by the composer of the panel", the lead's sb43); the banner's law stays.
// Three tests name this file as the one that holds the row (tests/app/banner-over-frame.test.ts, tests/app/
// banner-over-victory-frame.test.ts, tests/app/old-tab-pause.test.ts); it was no file of the tree under it.
//
// THE PLAN (READ in the tree under this file): game-plan/SCREENS-menus.md l.511, rule BN: "Over a prompt it
// stands outside the prompt (LR365)".
// THE CODE (READ): src/ui/save-banner.ts `overPrompt`, its PICK C: over a prompt the banner is laid in its
// form's own place, last, the prompt not moved. The Pause and the Victory are carried forms (src/ui/layouts/
// pause, src/ui/layouts/victory): each lays a panel, in it a head crest (two sprigs, a seal and its star) and
// the head's word.
//
// HELD HERE, on the real core and the screens composed as the page composes them (tests/app/helpers.ts
// `composed`), in every window of config/showcase.json, on the Pause of the first ride and on the Victory of
// its level, under each trouble whose banner stands there (the storage that refuses; the page that lost the
// profile to another page), the makings of the two files named above:
//   CONTROL  the banner stands and says its sentence, and the panel under it has a frame, a crest and its
//            head's word. Green when written.
//   FRAME    the banner's plate meets no piece of the panel's frame. FAILING in all sixteen cases (the same
//            ask stands as an expected fail in the two files named above, rows O3033 and O3042).
//   CREST    the banner's plate meets no piece of the head's crest. FAILING in all sixteen cases.
//   WORD     the banner's plate does not meet the head's word. FAILING in six cases: the Pause in the sideways
//            phone, the Victory in the upright and in the sideways phone, under both troubles. Green in the
//            ten others when written: there the word stands lower than the plate's foot.
// NOT HELD HERE: what else of the HUD lies under the plate on the Pause (it is under the dim); the Victory's
// pennant (under the plate in the upright phone on the page that lost the profile); the Defeat and the other
// prompts a banner can stand over; the larger text sizes; the built page. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/index';
import { SAYS } from '../../src/ui/binders/save_notices';
import type { Item } from '../../src/ui/compose';
import { BANNER_PART } from '../../src/ui/save-banner';
import { words } from '../../src/ui/words';
import { ridePatience } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
const VICTORY = 'victory';
const STORAGE = 'storage';
const OTHER_TAB = 'other_tab';
/** The troubles whose banner stands on a Pause and on a Victory, and no trouble at all. */
const TROUBLES = [STORAGE, OTHER_TAB] as const;
type Trouble = (typeof TROUBLES)[number];
/** The kit's parts of a panel's frame and of its head crest (READ in the carried forms of the Pause and the Victory). */
const FRAME_PART = 'panel.frame';
const CREST_PARTS = ['panel.crest', 'seal', 'seal.star.wax'];
/** The painter sets a piece on whole pixels: two edges nearer than one are held as one edge (the test's own number). */
const ONE_PX = 1;

type Rect = Item['rect'];
const foot = (r: Rect): number => r.y + r.height;
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - ONE_PX && a.x + a.width > b.x + ONE_PX && a.y < foot(b) - ONE_PX && foot(a) > b.y + ONE_PX;
const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

/** The steps of the first level's whole length (the quiet field rides it to its clear). */
const probe = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, modules: quietField });
const LEVEL_STEPS = probe.data.level(firstRideStart().level).lengthS * probe.data.stepHz;
/** How much longer than its length a ride is stepped for at the most before its end is given up (a count of this file). */
const LONGER = ['the length', 'as much again'].length;
/** The time one case may take, in the machine's ms: it rides the whole first level on the real loop. */
const LIMIT_MS = ridePatience(LEVEL_STEPS * LONGER);

/**
 * The Pause of the first ride on a page that saves, under a trouble or under none. The storage refuses before
 * the ride (tests/app/banner-over-frame.test.ts, the same making); the profile is taken by another page of the same
 * browser on the HUD, and this page steps once (tests/app/old-tab-pause.test.ts `oldPause`).
 */
async function pauseUnder(window: string, trouble: Trouble | null): Promise<Core> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  if (trouble === STORAGE) {
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
  }
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
  expect(core.act(RIDE)).not.toBe('none');
  let steps = 0;
  while (core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz) { core.step(); steps += 1; }
  expect(core.screen().id).toBe(HUD);
  core.step();
  if (trouble === OTHER_TAB) {
    const b = await openPage(store.door(), web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
    expect(a.saves.status()).toBe('elsewhere');
    core.step();
  }
  if (core.screen().id !== PAUSE) { expect(core.act(PAUSE)).toBe('input'); core.step(); }
  expect(core.screen().id).toBe(PAUSE);
  return core;
}
/**
 * The Victory of the first ride's level on a page that saves, under a trouble or under none. The storage
 * refuses before the ride (tests/app/banner-over-victory-frame.test.ts, the same making); the profile is taken by another
 * page of the same browser once the Victory stands, and this page steps once.
 */
async function victoryUnder(window: string, trouble: Trouble | null): Promise<Core> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  if (trouble === STORAGE) {
    door.failWrites = true;
    expect((await a.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
    expect(a.saves.status()).toBe('cannotSave');
  }
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
  expect(core.act(RIDE)).not.toBe('none');
  let steps = 0;
  while (core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz) { core.step(); steps += 1; }
  expect(core.screen().id).toBe(HUD);
  for (let n = 0; core.state()!.run.end === null && n < LEVEL_STEPS * LONGER; n += 1) if (!core.step()) break;
  let wait = 0;
  while (core.screen().id !== VICTORY && wait < core.data.stepHz * core.data.stepHz) { core.step(); wait += 1; }
  expect(core.screen().id).toBe(VICTORY);
  if (trouble === OTHER_TAB) {
    const b = await openPage(store.door(), web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
    expect(a.saves.status()).toBe('elsewhere');
    core.step();
    expect(core.screen().id).toBe(VICTORY);
  }
  return core;
}
/** The two prompts, each with the key of its head's word (READ in its carried form) and its making. */
const PROMPTS = [
  { screen: PAUSE, word: 'run.pause.title', under: pauseUnder },
  { screen: VICTORY, word: 'run.victory.title', under: victoryUnder },
] as const;

type Read = { says: string[]; banner: Rect | null; frames: Rect[]; crest: Rect[]; word: Rect | null };
/**
 * The banner's plate, and of the panel under it, as composed: the pieces of its frame, the pieces of its head
 * crest and its head's word. The panel is what is laid from its frame on; its head is laid first in it, the
 * crest before the word.
 */
function read(core: Core, word: string): Read {
  const items = composed(core).items;
  const panel = items.slice(Math.max(items.findIndex((item) => partOf(item) === FRAME_PART), 0));
  const at = panel.findIndex((item) => item.kind === 'text' && item.text === words(word));
  return {
    says: texts(core),
    banner: items.find((item) => partOf(item) === BANNER_PART)?.rect ?? null,
    frames: items.filter((item) => partOf(item) === FRAME_PART).map((item) => item.rect),
    crest: panel.slice(0, Math.max(at, 0)).filter((item) => CREST_PARTS.includes(partOf(item) ?? '')).map((item) => item.rect),
    word: panel[at]?.rect ?? null,
  };
}
/** Each case is made once: its clauses read the same composed screen. */
const made = new Map<string, Promise<Read>>();
function caseOf(prompt: (typeof PROMPTS)[number], trouble: Trouble, window: string): Promise<Read> {
  const key = [prompt.screen, trouble, window].join();
  if (!made.has(key)) made.set(key, prompt.under(window, trouble).then((core) => read(core, prompt.word)));
  return made.get(key)!;
}

describe('row O3019: the save banner\'s plate, and the head and the frame of the panel it stands over', () => {
  for (const prompt of PROMPTS) for (const trouble of TROUBLES) for (const window of WINDOWS) {
    const where = `${window}: the ${prompt.screen} under "${words(SAYS[trouble]!)}"`;
    it(`${where}: CONTROL: the banner stands, and the panel has a frame, a crest and its head's word`, async () => {
      const { says, banner, frames, crest, word } = await caseOf(prompt, trouble, window);
      expect(says).toContain(words(SAYS[trouble]!));
      expect(banner, 'the banner\'s plate').not.toBeNull();
      expect(frames.length, 'the panel has a frame').toBeGreaterThan(0);
      expect(crest.length, 'the panel\'s head has a crest').toBeGreaterThan(0);
      expect(word, 'the panel\'s head has its word').not.toBeNull();
    }, LIMIT_MS);

    it(`${where}: FRAME: the banner's plate meets no piece of the panel's frame`, async () => {
      const { banner, frames } = await caseOf(prompt, trouble, window);
      expect(frames.length, 'the panel has a frame').toBeGreaterThan(0);
      for (const frame of frames) expect(meets(banner!, frame), `the banner (foot ${foot(banner!)}) over the panel's frame (top ${frame.y})`).toBe(false);
    }, LIMIT_MS);

    it(`${where}: CREST: the banner's plate meets no piece of the head's crest`, async () => {
      const { banner, crest } = await caseOf(prompt, trouble, window);
      expect(crest.length, 'the panel\'s head has a crest').toBeGreaterThan(0);
      expect(crest.filter((piece) => meets(banner!, piece)), `the pieces of the crest under the banner (foot ${foot(banner!)})`).toEqual([]);
    }, LIMIT_MS);

    it(`${where}: WORD: the banner's plate does not meet the head's word`, async () => {
      const { banner, word } = await caseOf(prompt, trouble, window);
      expect(word, 'the panel\'s head has its word').not.toBeNull();
      expect(meets(banner!, word!), `the banner (foot ${foot(banner!)}) over the head's word (top ${word!.y})`).toBe(false);
    }, LIMIT_MS);
  }
});
