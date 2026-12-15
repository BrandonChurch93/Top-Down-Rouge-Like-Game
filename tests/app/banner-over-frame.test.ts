// ROW O3033 (the keeper's rev 287, from the lead's pm245 (a) and his fr8r192; a find of row O2870): THE SAVE
// BANNER'S PLATE LIES OVER THE FRAME OF THE PAUSE'S PANEL. The owner is the app's builder, with row O3019: "the
// room under the banner is owed by the composer of the panel" (the lead's sb43); the banner's law stays.
//
// THE PLAN (READ on main caf5e0f3, the line unchanged on the head under this file): game-plan/SCREENS-menus.md
// l.511, rule BN: "Over a prompt it stands outside the prompt (LR365)". The lead's ruling of Dec 11, 2026,
// 1:06 AM MT (fr8r191 (b)): "the banner with Take over stands outside the panel (rule BN)".
// THE CODE (READ): src/ui/save-banner.ts `overPrompt`, its PICK C: over a prompt the banner is laid in its
// form's own place, last, the prompt not moved. The Pause is a carried form (src/ui/layouts/pause): the room
// is its composer's to give.
//
// HELD HERE, on the real core and the screens composed as the page composes them (tests/app/helpers.ts
// `composed`), in every window, on the Pause of the first ride under each trouble whose banner stands there:
//   the storage that refuses (`Progress cannot be saved`; tests/app/banner-over-head.test.ts, the same making),
//   the page that lost the profile to another page (`Dusk Knight is open in another tab`; tests/app/
//   old-tab-pause.test.ts, the same making; this clause stood there as (b) of row O2870 and is moved here, so
//   the row has one file):
//   CONTROL  the banner stands on the Pause and the Pause's panel has a frame (the kit's `panel.frame`); the
//            same Pause on a page with no trouble has the frame and no banner;
//   OWED     the banner's plate meets no piece of the panel's frame.
// MEASURED on the scaffold builder's 249cff96 (agent/signs-b-b319; the head under this file), Dec 11, 2026, the
// composed px of each window, the banner's foot over the frame's top:
//   the storage that refuses: computer 142 over 118.5, iPad 220 over 176, upright phone 432 over 429,
//     sideways phone 204 over 87;
//   the page that lost the profile: computer 142 over 118.5, iPad 220 over 176, upright phone 504 over 429,
//     sideways phone 204 over 87.
// So OWED was red in all four windows under both troubles.
// CURED (Dec 11, 2026, the second screens' helper, by the floor reader's yes of 4:56 AM MT): the Pause under a
// trouble is laid from a file composed with the room under the banner and the banner in it
// (src/ui/binders/g2/banner-room.ts; pipeline/compose/banner_room.py). The clause is a plain test, named HELD,
// and its row is out of tests/tools/skips.list.ts.
// NOT HELD HERE: the panel's crest and words under the banner (row O3019, tests/app/banner-over-head.test.ts);
// the Victory, whose panel's frame lies under the plate too (MEASURED in all four windows under the storage
// that refuses; the row names the Pause); the built page. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { SAYS } from '../../src/ui/binders/save_notices';
import type { Item } from '../../src/ui/compose';
import { BANNER_PART } from '../../src/ui/save-banner';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const HUD = 'hud';
const STORAGE = 'storage';
const OTHER_TAB = 'other_tab';
/** The troubles whose banner stands on a Pause, and no trouble at all. */
const TROUBLES = [STORAGE, OTHER_TAB] as const;
type Trouble = (typeof TROUBLES)[number];
/** The kit's part of a panel's frame (READ in the carried form of the Pause). */
const FRAME_PART = 'panel.frame';
/** The painter sets a piece on whole pixels: two edges nearer than one are held as one edge (the test's own number). */
const ONE_PX = 1;

type Rect = Item['rect'];
const foot = (r: Rect): number => r.y + r.height;
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - ONE_PX && a.x + a.width > b.x + ONE_PX && a.y < foot(b) - ONE_PX && foot(a) > b.y + ONE_PX;
const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));

/**
 * The Pause of the first ride on a page that saves, under a trouble or under none. The storage refuses before
 * the ride (tests/app/banner-over-head.test.ts `fresh`); the profile is taken by another page of the same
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
/** The banner's plate and the pieces of the panel's frame, as composed. */
function read(core: Core): { banner: Rect | null; frames: Rect[] } {
  const items = composed(core).items;
  return { banner: items.find((item) => partOf(item) === BANNER_PART)?.rect ?? null, frames: items.filter((item) => partOf(item) === FRAME_PART).map((item) => item.rect) };
}

describe('row O3033: the save banner\'s plate and the frame of the Pause\'s panel', () => {
  for (const trouble of TROUBLES) {
    for (const window of WINDOWS) {
      it(`${window}: under "${words(SAYS[trouble]!)}": CONTROL: the banner stands on the Pause and the panel has a frame; with no trouble the frame stands and no banner`, async () => {
        const under = await pauseUnder(window, trouble);
        expect(texts(under)).toContain(words(SAYS[trouble]!));
        expect(read(under).banner, 'the banner\'s plate').not.toBeNull();
        expect(read(under).frames.length, 'the Pause has a panel').toBeGreaterThan(0);
        const calm = await pauseUnder(window, null);
        expect(read(calm).banner).toBeNull();
        expect(read(calm).frames.length).toBeGreaterThan(0);
      }, RIDES_LOOP_MS);

      it(`${window}: under "${words(SAYS[trouble]!)}": HELD (row O3033): the banner stands outside the panel: its plate meets no piece of the panel's frame`, async () => {
        const { banner, frames } = read(await pauseUnder(window, trouble));
        expect(banner, 'the banner stands').not.toBeNull();
        expect(frames.length, 'the Pause has a panel').toBeGreaterThan(0);
        for (const frame of frames) expect(meets(banner!, frame), `the banner (foot ${foot(banner!)}) over the panel's frame (top ${frame.y})`).toBe(false);
      }, RIDES_LOOP_MS);
    }
  }
});
