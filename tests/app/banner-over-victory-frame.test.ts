// ROW O3042 (the keeper's rev 288, Dec 11, 2026, 1:57 AM MT; a find of row O3033): THE SAVE BANNER'S PLATE LIES
// OVER THE FRAME OF THE VICTORY'S PANEL. The owner of the cure is the app's builder by the keeper's pick, beside
// rows O3033 and O3019: "the room under the banner is owed by the composer of the panel" (the lead's sb43); the
// banner's law stays.
//
// THE PLAN (READ on main caf5e0f3, the line unchanged on the head under this file): game-plan/SCREENS-menus.md
// l.511, rule BN: "Over a prompt it stands outside the prompt (LR365)".
// THE CODE (READ): src/ui/save-banner.ts `overPrompt`, its PICK C: over a prompt the banner is laid in its
// form's own place, last, the prompt not moved. The Victory is a carried form (src/ui/layouts/victory): the
// room is its composer's to give.
//
// HELD HERE, on the real core and the screens composed as the page composes them (tests/app/helpers.ts
// `composed`), in every window, on the Victory of the first ride's level (the quiet field rides it to its
// clear) under each trouble whose banner stands there:
//   the storage that refuses before the ride (`Progress cannot be saved`; tests/app/banner-over-frame.test.ts
//   and tests/app/banner-over-head.test.ts, the same making),
//   the page that lost the profile to another page of the same browser while its Victory stood (`Dusk Knight
//   is open in another tab`; tests/app/old-tab-pause.test.ts, the same taking):
//   CONTROL  the banner stands on the Victory and the Victory's panel has a frame (the kit's `panel.frame`);
//            the same Victory on a page with no trouble has the frame and no banner;
//   OWED     the banner's plate meets no piece of the panel's frame.
// MEASURED on the scaffold builder's 249cff96 (agent/signs-b-b319; the head under this file), Dec 11, 2026, the
// composed px of each window, the banner's foot over the frame's top:
//   the storage that refuses: computer 142 over 93, iPad 220 over 156, upright phone 432 over 249,
//     sideways phone 204 over 87;
//   the page that lost the profile: computer 142 over 93, iPad 220 over 156, upright phone 504 over 249,
//     sideways phone 204 over 87.
// So OWED was red in all four windows under both troubles: an expected fail with its row in
// tests/tools/skips.list.ts.
// CURED (Dec 11, 2026, the second screens' helper, by the floor reader's yes of 12:20 PM MT): the Victory under a
// trouble is laid from a file composed with the room under the banner and the banner in it
// (src/ui/binders/g2/banner-room.ts `ROOMED`; pipeline/compose/banner_room.py; pipeline/compose/moments/victory.py).
// The clause is a plain test, named HELD, in all four windows under both troubles, and its row is out.
// NOT HELD HERE: the Victory's crest and words under the banner (row O3019, tests/app/banner-over-head.test.ts);
// the Pause's frame (row O3033, tests/app/banner-over-frame.test.ts); the other prompts a banner can stand
// over; the built page. No number of the game is typed here.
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
const VICTORY = 'victory';
const STORAGE = 'storage';
const OTHER_TAB = 'other_tab';
/** The troubles whose banner stands on a Victory. */
const TROUBLES = [STORAGE, OTHER_TAB] as const;
type Trouble = (typeof TROUBLES)[number];
/** The kit's part of a panel's frame (READ in the carried form of the Victory). */
const FRAME_PART = 'panel.frame';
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
/** The rides a case takes at the most: the troubled page's and the calm one's (a count of this file). */
const RIDES = ['troubled', 'calm'].length;
/** The time one case may take, in the machine's ms: it rides the whole first level on the real loop, twice at the most. */
const LIMIT_MS = ridePatience(LEVEL_STEPS * RIDES);

/**
 * The Victory of the first ride's level on a page that saves, under a trouble or under none. The storage
 * refuses before the ride (tests/app/banner-over-head.test.ts `fresh`, `at`); the profile is taken by another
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
  for (let n = 0; core.state()!.run.end === null && n < LEVEL_STEPS * RIDES; n += 1) if (!core.step()) break;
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
/** The banner's plate and the pieces of the panel's frame, as composed. */
function read(core: Core): { banner: Rect | null; frames: Rect[] } {
  const items = composed(core).items;
  return { banner: items.find((item) => partOf(item) === BANNER_PART)?.rect ?? null, frames: items.filter((item) => partOf(item) === FRAME_PART).map((item) => item.rect) };
}

describe('row O3042: the save banner\'s plate and the frame of the Victory\'s panel', () => {
  for (const trouble of TROUBLES) {
    for (const window of WINDOWS) {
      it(`${window}: under "${words(SAYS[trouble]!)}": CONTROL: the banner stands on the Victory and the panel has a frame; with no trouble the frame stands and no banner`, async () => {
        const under = await victoryUnder(window, trouble);
        expect(texts(under)).toContain(words(SAYS[trouble]!));
        expect(read(under).banner, 'the banner\'s plate').not.toBeNull();
        expect(read(under).frames.length, 'the Victory has a panel').toBeGreaterThan(0);
        const calm = await victoryUnder(window, null);
        expect(read(calm).banner).toBeNull();
        expect(read(calm).frames.length).toBeGreaterThan(0);
      }, LIMIT_MS);

      it(`${window}: under "${words(SAYS[trouble]!)}": HELD (row O3042): the banner stands outside the panel: its plate meets no piece of the Victory's frame`, async () => {
        const { banner, frames } = read(await victoryUnder(window, trouble));
        expect(banner, 'the banner stands').not.toBeNull();
        expect(frames.length, 'the Victory has a panel').toBeGreaterThan(0);
        for (const frame of frames) expect(meets(banner!, frame), `the banner (foot ${foot(banner!)}) over the panel's frame (top ${frame.y})`).toBe(false);
      }, LIMIT_MS);
    }
  }
});
