// ROW O3019 (the lead's pm240 (3b), by the keeper): THE SAVE'S BANNER LIES OVER THE HEAD WORD OF A PROMPT ON
// THE PHONES AND OVER THE PROMPT'S CREST IN EVERY WINDOW. "the scaffold builder's banner lies over the upper
// half of the word VICTORY on both phones and over the crest of the Pause when a save trouble shows: ruled to
// stay as built for the round, the room under it owed by the composer of those panels (sb43)".
//
// THE PLAN (READ on the scaffold builder's 42bdfe3a, which this file stands over): game-plan/SCREENS-menus.md
// l.511, rule BN: "Over a prompt it stands outside the prompt (LR365)"; LR365: "stands at the top of the design
// box, outside the prompt, in the place it holds on every screen".
// THE CODE (READ): src/ui/save-banner.ts `overPrompt`, its PICK C: over a prompt the banner is laid in its
// form's own place, last, the prompt not moved, and never over a CONTROL; "in the composed prompts the form's
// place meets the panel's crest in every window, and the panel's head word on the phones". The prompts are the
// carried forms (src/ui/layouts/pause, src/ui/layouts/victory): the room is theirs to give.
//
// HELD HERE, on the real core and the screens composed as the page composes them (tests/app/helpers.ts
// `composed`, which lays the banner by the page's own line), in every window, on a page whose storage refuses
// (the banner `Progress cannot be saved`), on the Pause of the first ride and on the Victory of its level:
//   CONTROL  the banner stands, painted after the prompt's dim layer and after every piece of the prompt, and
//            the prompt holds words and a crest under no banner on a page with no trouble;
//   OWED 1   WHAT A PLAYER READS: no word of the prompt has its ink under the banner (the app builder's word of
//            Dec 11, 2026, 12:42 AM MT: "no word of a prompt's head under the banner in any window");
//   OWED 2   THE CREST, said apart: no piece of the prompt's crest (the kit's `panel.crest` and the seal that
//            stands on it) lies under the banner.
// A WORD'S INK: a word set on one line by its capitals (`caps`) stands with the middle of its capitals' height
// at the middle of its box (src/ui/strip-words.ts `inkRow`), so its ink is that band, `capsOf` high; any other
// word is held by its whole box.
// MEASURED on 42bdfe3a, Dec 11, 2026 (the composed px of each window; the banner's foot against the piece's top):
//   OWED 1 red on the Victory of both phones (VICTORY) and on the Pause of the sideways phone (PAUSED, and the
//          health figures of the panel's own row); green on the computer and the iPad, and on the upright
//          phone's Pause: those stand as plain tests, so a banner that grows over a word there is caught;
//   OWED 2 red in all four windows on both screens.
// Each red is an expected fail with its row in tests/tools/skips.list.ts. The cure is the composer's of the two
// panels (room under the banner in the carried forms); the banner's law is ruled to stay (the lead's sb43).
// CURED ON THE PAUSE (Dec 11, 2026, the second screens' helper, by the floor reader's yes of 4:56 AM MT): the
// Pause under a trouble is laid from a file composed with the room under the banner and the banner in it
// (src/ui/binders/g2/banner-room.ts `ROOMED`; pipeline/compose/banner_room.py). On a screen of `ROOMED` OWED 1
// and OWED 2 are plain tests and their rows are out, and the CONTROL no longer asks that the prompt is not
// moved: THE ROOM UNDER THE BANNER IS NOW THE PANEL'S OWN. It keeps the PRESENCE: the same words, each as often,
// and as many pieces of the crest as on the calm page, so a cure that drops a word of the prompt stays red.
// CURED ON THE VICTORY (Dec 11, 2026, the second screens' helper, rows O3042 and the Victory's half of O3019, by
// the floor reader's yes of 12:20 PM MT): the Victory is in `ROOMED`. OWED 1 and OWED 2 are plain tests on both
// screens in every window, named HELD, and their two rows are out of tests/tools/skips.list.ts.
// THE PRESENCE ON A PAGE WHOSE LIST SCROLLS (PICK, by the floor reader's yes of the same mail, his (a), (b), (c);
// undo: `said` back to the first view's words alone): under the banner the Victory's lists stand in a lower room,
// and on the phones the planning's own list holds words under its fold (Damage by weapon and its rows). A WORD
// UNDER THE FOLD OF THE PLANNING'S OWN LIST IS ON THE SCREEN FOR A PLAYER WHO SCROLLS, and `composed` holds only
// what the window shows. So where a list of either page scrolls (the composer's own account, `scrolls`), the
// words of BOTH pages are read the same way, the calm one and the one under the trouble: the first view, then
// every list run in steps of its window to its end, and the two unions are compared. Where no list of either
// page scrolls the clause stands as it stood, each word as often (the Pause is held no weaker by this). The
// clause of no word under the banner stays at the first view.
// THE VICTORY'S RIDE WINS NO LOOK (Dec 12, 2026, the second screens' helper, row O3331; the app builder's lines
// LENT, his word of 7:27 AM MT; the file is the floor reader's of O3019). The quiet field rides the first level
// with no hit taken, so the settlement pays a deed and its look, and the Victory then stands in its form with
// the strip of things won. Under the banner that form keeps the strip on the page, never in the rows that
// scroll (game-plan/SCREENS-run.md l.822: "They are never in the scrolling rows"), and on the
// sideways phone it pays for that with the head's crest by O3042's order. THIS FILE HOLDS THE PROMPT'S HEAD, NOT
// THE STRIP: so every deed that pays a look is laid done on the account before the ride (`DEEDS_OF_LOOKS`, laid in `fresh`), on the
// troubled page and the calm one alike, and both stand in the form with nothing won, as they stood when the
// file was written. No expect of the file is changed. The case this rig no longer meets (a troubled Victory
// with a thing won, sideways phone: no crest, the strip and the stat plates on the page) is held by
// tests/ui/binders/results-won-rooms.test.ts, its (5).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { firstRideStart } from '../../src/sim/index';
import { ROOMED } from '../../src/ui/binders/g2/banner-room';
import { SAYS } from '../../src/ui/binders/save_notices';
import { ITEMS, deedTarget } from '../../src/ui/binders/store';
import type { Composed, Item } from '../../src/ui/compose';
import { BANNER_PART } from '../../src/ui/save-banner';
import { capsOf } from '../../src/ui/strip-words';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS, ridePatience } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage } from './save/web';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const HUD = 'hud';
const VICTORY = 'victory';
const STORAGE = 'storage';
const SCREENS = [PAUSE, VICTORY] as const;
type Screen = (typeof SCREENS)[number];
/** The kit's parts of a prompt's crest (READ in the carried forms: "... panel head crest sprig", "... head crest seal", "... seal star"). */
const isCrest = (part: string): boolean => part === 'panel.crest' || part === 'seal' || part.startsWith('seal.');
/** The painter sets a word and a piece on whole pixels: two edges nearer than one are held as one edge (the test's own number). */
const ONE_PX = 1;
/** The screens laid under a trouble from a file composed with the room under the banner: cured (the head of this file). */
const cured = (screen: Screen): boolean => (ROOMED as readonly string[]).includes(screen);

type Rect = Item['rect'];
const foot = (r: Rect): number => r.y + r.height;
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - ONE_PX && a.x + a.width > b.x + ONE_PX && a.y < foot(b) - ONE_PX && foot(a) > b.y + ONE_PX;
const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
/** The ink of a word, up and down: the band of its capitals where it is set by them on one line, else its box. */
function inkOf(item: Item & { kind: 'text' }): Rect {
  const caps = item.caps === true && item.lines === 1 ? capsOf(item.sizePx, item.weight) : null;
  if (caps === null) return item.rect;
  return { ...item.rect, y: item.rect.y + (item.rect.height - caps) / 2 - (item.lift ?? 0), height: caps };
}

/** A page that saves, on the Title, and the door that can be made to refuse (tests/app/banner-laid.test.ts, the same making). */
async function fresh(window: string, refuses: boolean, deedsDone: boolean): Promise<Core> {
  const door = faultyDoor(lastingStore().door());
  const page = await openPage(door, browser().tab());
  if (deedsDone) {
    // Before the door refuses: the deeds' counts are the account's own, saved as a page saves them (the head of this file).
    expect(DEEDS_OF_LOOKS.length).toBeGreaterThan(0);
    expect((await page.saves.changeAccount((draft) => { for (const [deed, target] of DEEDS_OF_LOOKS) draft.records.achievements[deed] = target; })).saved).toBe(true);
  }
  if (refuses) {
    door.failWrites = true;
    expect((await page.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
    expect(page.saves.status()).toBe('cannotSave');
  }
  return createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: quietField });
}
/** The deeds that pay a look, each with its target (the Store's own reading of the data: a lock of the kind `deed`). */
const DEEDS_OF_LOOKS: [string, number][] = ITEMS.flatMap((item) => {
  const target = item.lock.kind === 'deed' ? deedTarget(item.lock.deed) : null;
  return item.lock.kind === 'deed' && target !== null ? [[item.lock.deed, target] as [string, number]] : [];
});
function toHud(core: Core): void {
  expect(core.act(RIDE)).not.toBe('none');
  let steps = 0;
  while (core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz) { core.step(); steps += 1; }
  expect(core.screen().id).toBe(HUD);
}
/** The steps of the first level's whole length (the quiet field rides it to its clear). */
const probe = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, modules: quietField });
const LEVEL_STEPS = probe.data.level(firstRideStart().level).lengthS * probe.data.stepHz;
/** The rides a case takes: the troubled page's and the calm one's (a count of this file). */
const RIDES = ['troubled', 'calm'].length;
/** The time one case may take, in the machine's ms: the Pause rides the real loop to the HUD; the Victory rides the whole first level, twice. */
const LIMIT_MS: Record<Screen, number> = { pause: RIDES_LOOP_MS, victory: ridePatience(LEVEL_STEPS * RIDES) };

/** The screen reached on a page, with the storage refusing or not. */
async function at(window: string, screen: Screen, refuses: boolean): Promise<Core> {
  // The Victory's ride wins no look (the head of this file, row O3331): its deeds stand done before it.
  const core = await fresh(window, refuses, screen === VICTORY);
  toHud(core);
  if (screen === PAUSE) { expect(core.act(PAUSE)).toBe('input'); core.step(); }
  else {
    for (let n = 0; core.state()!.run.end === null && n < LEVEL_STEPS * RIDES; n += 1) if (!core.step()) break;
    let wait = 0;
    while (core.screen().id !== VICTORY && wait < core.data.stepHz * core.data.stepHz) { core.step(); wait += 1; }
  }
  expect(core.screen().id).toBe(screen);
  return core;
}

interface Read { banner: Rect | null; words: (Item & { kind: 'text' })[]; crest: Item[]; after: number }
/**
 * The prompt as composed: its pieces are those painted after the last dim layer (a plain rect that covers the
 * window whole) and before the banner (all of them where no banner stands). `after`: how many pieces of the
 * prompt are painted after the banner's plate that are not the banner's own (its words and its offers lie
 * inside the plate).
 */
function read(core: Core, scroll?: Record<string, number>): Read {
  const items = composed(core, scroll).items;
  const win = core.window();
  const whole = (r: Rect): boolean => r.x <= 0 && r.y <= 0 && r.x + r.width >= win.width && foot(r) >= win.height;
  const dim = items.reduce((last, item, i) => (item.kind === 'rect' && partOf(item) === undefined && item.art === undefined && whole(item.rect) ? i : last), -1);
  const plate = items.findIndex((item) => partOf(item) === BANNER_PART);
  const banner = plate < 0 ? null : items[plate]!.rect;
  const prompt = items.slice(dim + 1, plate < 0 ? items.length : plate);
  const inside = (r: Rect): boolean => banner !== null && r.x >= banner.x - ONE_PX && r.y >= banner.y - ONE_PX && r.x + r.width <= banner.x + banner.width + ONE_PX && foot(r) <= foot(banner) + ONE_PX;
  return {
    banner,
    words: prompt.filter((item): item is Item & { kind: 'text' } => item.kind === 'text' && item.text.trim() !== ''),
    crest: prompt.filter((item) => { const part = partOf(item); return part !== undefined && isCrest(part); }),
    after: dim < 0 || plate < 0 ? 0 : items.slice(plate + 1).filter((item) => !inside(item.rect)).length,
  };
}
/** The words of a prompt whose ink the banner lies on, each with how far the banner reaches into the ink, in px. */
const wordsUnder = (r: Read): string[] => r.words.filter((w) => meets(inkOf(w), r.banner!)).map((w) => `"${w.text}" by ${Math.round(Math.min(foot(r.banner!), foot(inkOf(w))) - Math.max(r.banner!.y, inkOf(w).y))} of ${Math.round(inkOf(w).height)} px`);
const crestUnder = (r: Read): string[] => r.crest.filter((c) => meets(c.rect, r.banner!)).map((c) => `${partOf(c)} by ${Math.round(Math.min(foot(r.banner!), foot(c.rect)) - Math.max(r.banner!.y, c.rect.y))} of ${Math.round(c.rect.height)} px`);

/**
 * The words of a prompt for a player who scrolls (the head of this file, THE PRESENCE): the first view's, and with
 * `scrolled` every list that scrolls run in steps of its window to its end, one list at a time, each word once.
 */
function said(core: Core, scrolled: boolean): string[] {
  const first = read(core).words.map((w) => w.text);
  if (!scrolled) return first.sort();
  const seen = new Set(first);
  for (const list of lists(core)) {
    for (let to = list.rect.height; ; to += list.rect.height) {
      const moved = Math.min(to, list.over);
      for (const w of read(core, { [list.name]: moved }).words) seen.add(w.text);
      if (moved >= list.over) break;
    }
  }
  return [...seen].sort();
}
/** The lists of the screen showing that scroll, by the composer's own account. */
const lists = (core: Core): Composed['scrolls'] => composed(core).scrolls.filter((s) => s.over > 0 && s.rect.height > 0);

describe('a prompt under the save\'s banner: its head word and its crest stand clear of it (row O3019; rule BN, LR365: "outside the prompt")', () => {
  for (const screen of SCREENS) {
    for (const window of WINDOWS) {
      it(`CONTROL, ${screen}, ${window}: the banner stands over the prompt, painted last; the prompt holds its words and its crest, and none on a page with no trouble is under a banner`, async () => {
        const [troubled, plain] = [await at(window, screen, true), await at(window, screen, false)];
        const [under, calm] = [read(troubled), read(plain)];
        expect(calm.banner, 'no banner on a page with no trouble').toBeNull();
        expect(under.banner, `the banner "${words(SAYS[STORAGE]!)}"`).not.toBeNull();
        expect(under.after, 'pieces of the prompt painted over the banner').toBe(0);
        expect(under.words.length).toBeGreaterThan(0);
        expect(under.crest.length).toBeGreaterThan(0);
        if (cured(screen)) {
          // The room under the banner is the panel's own: where it stands is its composer's. THE PRESENCE: the
          // same words, each as often, and as many pieces of the crest as on the calm page.
          // Where a list of either page scrolls, both are read as a player who scrolls reads them (the head of this file).
          const scrolled = lists(troubled).length + lists(plain).length > 0;
          expect(said(troubled, scrolled)).toEqual(said(plain, scrolled));
          expect(under.crest.map((c) => partOf(c)).sort()).toEqual(calm.crest.map((c) => partOf(c)).sort());
          return;
        }
        // The prompt is not moved by the banner (PICK C): the same words and the same crest, where they stood.
        expect(under.words.map((w) => `${w.text} ${JSON.stringify(w.rect)}`)).toEqual(calm.words.map((w) => `${w.text} ${JSON.stringify(w.rect)}`));
        expect(under.crest.map((c) => JSON.stringify(c.rect))).toEqual(calm.crest.map((c) => JSON.stringify(c.rect)));
      }, LIMIT_MS[screen]);

      const noWord = async (): Promise<void> => {
        expect(wordsUnder(read(await at(window, screen, true))), 'words of the prompt whose ink the banner lies on').toEqual([]);
      };
      it(`HELD, ${screen}, ${window}: no word of the prompt has its ink under the banner`, noWord, LIMIT_MS[screen]);

      const noCrest = async (): Promise<void> => {
        expect(crestUnder(read(await at(window, screen, true))), 'pieces of the crest the banner lies on').toEqual([]);
      };
      it(`HELD, ${screen}, ${window}: no piece of the prompt's crest lies under the banner`, noCrest, LIMIT_MS[screen]);
    }
  }
});
