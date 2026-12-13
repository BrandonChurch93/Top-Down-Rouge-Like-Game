// WHICH BOX THE PAGE HANDS THE SCENE FOR THE BOSS WARNING'S BANNER (the keeper's row O893 (iii); the one call
// of src/app/world.ts lent to the scene's builder by the app's builder, Dec 12, 2026, 2:34 PM MT).
//
// THE PLAN. game-plan/SCREENS-run.md l.16, the boss warning: "danger-coloured top banner with boss name and
// kind". The row, by the lead (his line of Dec 4, 2026, 9:10 PM MT, in the keeper's row): "a figure under a
// piece of the top interface is a small fault of look, not of play". THE DOOR (src/contracts/level-scene.ts,
// `setCovered`): the page tells the scene "`figures`, the boxes the scene holds its damage figures from under
// (the boss warning's banner; the keeper's row O893 (iii))", "in the canvas's device pixels, as `resize` has
// them, from the window's top left"; "null or an empty list takes a list back"; "Told by the page (src/app/)
// at a frame".
// WHAT STANDS ON 02dfdff035c829feb1a1b9021385ca3a125d15e6. The scene's half is built and held
// (tests/scenes/level/figure-under-banner.test.ts). The page's teller (src/app/world.ts `tellCovered`) hands
// the first list null at every screen, by its own words: "To undo: hand the banner's boxes here when that row
// is built." tests/app/clock-box-handed.test.ts holds the second list and says itself that the first is not
// its row's. This file holds the first.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. At a boss's warning a damage figure of a blow that lands high on
// the field is drawn under the banner, hidden by its plate where the two meet: the scene is told no box of
// the banner and holds no figure from under it.
//
// WHAT IS HELD.
//   1. src/app/world.ts says the name of the banner's part (`WARNING_BANNER`) beside the teller.
//   2. CONTROL, which holds today: at every window the warning's own screen (the binder's `screens`) has
//      files in its folder for the window's family, each moment and each Text size, and each lays parts of
//      the kit at its list's top level, pinned, with a box.
//   3. At every window and for every such file the teller hands the scene ONE box in the first list: the
//      banner's own box as the window's rule places it (src/ui/window-rule.ts `pinnedRect`, device pixels),
//      with a width and a height, read here from the file and typed nowhere; the second list is the clock's
//      box of the same file, as it was.
//   4. The first list is null where the screen laid shows no banner (the screen a ride begins on), where a
//      binder has hidden the banner, where no screen is laid and where the screen was laid for another family
//      than the window's; a screen with the banner and no clock hands the banner's box and null. A scene
//      without the door is left alone.
// NOT HELD HERE, said: the look on the page (a browser's; the lead's and the look sample's); that the banner
// lies inside the window (the layouts' own tests); where the banner ends against the bar that replaces it
// (the app's builder's half of the row, tests/ui/warning-in-slot.test.ts on his own line); the lessons' files
// that lay a part of the same name (src/ui/layouts/teach_captions); the second list (row O2577,
// tests/app/clock-box-handed.test.ts).
// No number of the game is typed: each is read from its source.
import '../ui/fit/limit-loop';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import * as worldDoor from '../../src/app/world';
import { screens as WARNING_SCREENS } from '../../src/ui/binders/boss_warning';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { pinnedRect } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutFile, makeCore, WINDOW_NAMES } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** Where the carried layouts lie, a folder a screen. */
const LAYOUTS = join('src', 'ui', 'layouts');

type Box = { x: number; y: number; w: number; h: number };
type Laid = { laid: { elements: readonly LayoutElement[] }; family: string } | null;
type Door = { setCovered?(figures: readonly Box[] | null, standing?: readonly Box[] | null): void };
/** The teller and its two names, as src/app/world.ts is to say them (read through a wider type, so that a head without one fails by an assertion). */
const said = worldDoor as unknown as { tellCovered?: (scene: Door, laid: Laid, lay: WindowLayout) => void; RUN_CLOCK?: string; WARNING_BANNER?: string };

/** A scene that keeps what it is told. */
function scene(): { door: Door; told: [readonly Box[] | null, readonly Box[] | null | undefined][] } {
  const told: [readonly Box[] | null, readonly Box[] | null | undefined][] = [];
  return { door: { setCovered: (figures, standing) => { told.push([figures, standing]); } }, told };
}

/** The files of the warning's own screen for a family: every moment and every Text size its folder holds. */
function warnings(family: string): { name: string; file: LayoutFile }[] {
  const ofFamily = new RegExp(`_${family}(_t\\d+)?\\.json$`);
  return WARNING_SCREENS.flatMap((id) => readdirSync(join(LAYOUTS, id))
    .filter((name) => ofFamily.test(name))
    .sort()
    .map((name) => ({ name: join(LAYOUTS, id, name), file: JSON.parse(readFileSync(join(LAYOUTS, id, name), 'utf8')) as LayoutFile })));
}
/** A ride begun in a window: the window's layout and the file of the screen that stands, which shows no warning. */
function bed(window: string): { lay: WindowLayout; file: LayoutFile } {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const lay = core.layout();
  const stands = core.screen();
  return { lay, file: layoutFile(stands.id, stands.moment!, lay.family) };
}

/** A part that the window's rule can place: at the list's top level, pinned, with a box. */
const placeable = (el: LayoutElement): boolean => el.box !== undefined && el.pin !== undefined;
/** The banner's part of a file, at the list's top level. */
const bannerOf = (file: { elements: readonly LayoutElement[] }): LayoutElement | undefined =>
  said.WARNING_BANNER === undefined ? undefined : file.elements.find((el) => el.name === said.WARNING_BANNER && placeable(el));
/** The clock's part of a file, at the list's top level. */
const clockOf = (file: { elements: readonly LayoutElement[] }): LayoutElement | undefined =>
  file.elements.find((el) => el.name === said.RUN_CLOCK && placeable(el));
/** Where the window's rule places a part's box, in the door's own form. */
function placed(el: LayoutElement, lay: WindowLayout): Box {
  const [x, y, width, height] = el.box as [number, number, number, number];
  const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
  return { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
}

describe('which box the page hands the scene for the boss warning\'s banner (row O893 (iii); src/contracts/level-scene.ts `setCovered`)', () => {
  it('src/app/world.ts says the teller and the name of the banner\'s part', () => {
    expect(typeof said.tellCovered, 'src/app/world.ts exports tellCovered').toBe('function');
    expect(typeof said.WARNING_BANNER, 'src/app/world.ts exports WARNING_BANNER').toBe('string');
  }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: CONTROL: the warning's screen has files for the window's family, each laying parts of the kit at its list's top level, pinned, with a box`, () => {
      const lay = makeCore(window).layout();
      const files = warnings(lay.family);
      expect(files.length, `the files of the warning's screen for ${lay.family}`).toBeGreaterThan(0);
      for (const { name, file } of files) {
        const plates = file.elements.filter((el) => el.part !== undefined && placeable(el) && (said.WARNING_BANNER === undefined || el.name === said.WARNING_BANNER));
        expect(plates.length, `${name}: the pinned parts of the kit at the top level`).toBeGreaterThan(0);
      }
    }, READS_FILES_MS);

    it(`${window}: the teller hands the banner's own box, as the window's rule places it, in the first list, and the clock's in the second`, () => {
      expect(typeof said.tellCovered, 'src/app/world.ts exports tellCovered').toBe('function');
      const lay = makeCore(window).layout();
      const files = warnings(lay.family);
      expect(files.length, `the files of the warning's screen for ${lay.family}`).toBeGreaterThan(0);
      for (const { name, file } of files) {
        const banner = bannerOf(file);
        expect(banner, `${name}: the banner's part`).toBeDefined();
        const box = placed(banner!, lay);
        expect(box.w, `${name}: the box has a width`).toBeGreaterThan(0);
        expect(box.h, `${name}: the box has a height`).toBeGreaterThan(0);
        const clock = clockOf(file);
        const got = scene();
        said.tellCovered!(got.door, { laid: file, family: lay.family }, lay);
        expect(got.told, `${name}: one telling: the first list the banner's box alone, the second as it was`).toEqual([[[box], clock === undefined ? null : [placed(clock, lay)]]]);
      }
    }, READS_FILES_MS);

    it(`${window}: the first list is null where the screen shows no banner, where the banner is hidden, where no screen is laid and where it was laid for another family; the banner without a clock is handed alone`, () => {
      expect(typeof said.tellCovered, 'src/app/world.ts exports tellCovered').toBe('function');
      const { lay, file: begun } = bed(window);
      const warning = warnings(lay.family)[0];
      expect(warning, `a file of the warning's screen for ${lay.family}`).toBeDefined();
      const banner = bannerOf(warning!.file);
      expect(banner, `${warning!.name}: the banner's part`).toBeDefined();
      expect(bannerOf(begun), 'the screen a ride begins on lays no banner').toBeUndefined();
      const plain = scene();
      said.tellCovered!(plain.door, { laid: begun, family: lay.family }, lay);
      expect(plain.told.map(([figures]) => figures), 'a screen with no banner').toEqual([null]);
      const hidden = scene();
      said.tellCovered!(hidden.door, { laid: { elements: warning!.file.elements.map((el) => (el === banner ? { ...el, hidden: true } : el)) }, family: lay.family }, lay);
      expect(hidden.told.map(([figures]) => figures), 'a banner a binder has hidden').toEqual([null]);
      const none = scene();
      said.tellCovered!(none.door, null, lay);
      expect(none.told, 'no screen laid').toEqual([[null, null]]);
      const other = WINDOWS.map((name) => makeCore(name).layout().family).find((family) => family !== lay.family);
      expect(other, 'a family other than this window\'s').toBeDefined();
      const turned = scene();
      said.tellCovered!(turned.door, { laid: warning!.file, family: other! }, lay);
      expect(turned.told, 'a screen laid for another family').toEqual([[null, null]]);
      const alone = scene();
      said.tellCovered!(alone.door, { laid: { elements: warning!.file.elements.filter((el) => el.name !== said.RUN_CLOCK) }, family: lay.family }, lay);
      expect(alone.told, 'the banner with no clock').toEqual([[[placed(banner!, lay)], null]]);
      expect(() => said.tellCovered!({}, { laid: warning!.file, family: lay.family }, lay), 'a scene without the door').not.toThrow();
    }, READS_FILES_MS);
  }
});
