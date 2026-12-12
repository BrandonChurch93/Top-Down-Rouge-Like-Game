// WHICH BOX THE PAGE HANDS THE SCENE FOR THE RUN'S CLOCK (the keeper's row O2577, marked for the first ten
// minutes; lent to the scene's builder by the app's builder, Dec 11, 2026, 8:40 PM and 8:48 PM MT).
//
// THE PLAN. game-plan/SCREENS-run.md l.111 and l.225, the run's clock: "large white serif numerals, no box",
// "Top-center, below experience bar". The row, by the lead (his pm171 of Dec 10, 2026, 1:51 AM MT): "on the
// sideways phone at the fields top the runs clock is drawn across the upper gates spikes of land 1 ... it is
// the interfaces place, not the walls". THE DOOR (src/contracts/level-scene.ts, `setCovered`): the page tells
// the scene "`standing`, the boxes under which it draws its standing pictures thin (the run's clock ...)",
// "in the canvas's device pixels, as `resize` has them, from the window's top left"; "null or an empty list
// takes a list back"; "Told by the page (src/app/) at a frame".
// WHAT STANDS ON MAIN c8fa7029. The scene's half is built and held (tests/scenes/level/
// standing-under-clock.test.ts). No file of src/app names the door: floor reader 8's
// tests/app/clock-box-told-to-scene.test.ts holds that a file calls it with the second list, and says itself
// that it does not hold WHICH box. This file holds that.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the sideways phone, at the field's top of Land 1, the run's
// clock is drawn across the spikes of the upper gate: the scene is told no box, or a box that is not where
// the clock is laid, and thins nothing, or the wrong place.
//
// WHAT IS HELD.
//   1. src/app/world.ts says the teller (`tellCovered`) and the name of the clock's part (`RUN_CLOCK`).
//   2. CONTROL, which holds today: at every window, the screen a ride begins on lays a part of that name at
//      its list's top level, pinned, with a box.
//   3. At every window the teller hands the scene ONE box in the second list and null in the first: the
//      clock's own box as the window's rule places it (src/ui/window-rule.ts `pinnedRect`, device pixels),
//      inside the window, read here from the screen's own layout file and typed nowhere.
//   4. The box is taken back (null, null) where no screen is laid, where the screen laid shows no clock, and
//      where the screen was laid for another family than the window's (a phone turned: the layout of the
//      turn before is not this window's). A scene without the door is left alone.
//   5. The page's code calls the teller with the screen as it was last laid and the window's layout
//      (src/app/game.ts, read as tests/app/small-bar-ride.test.ts reads it: the page runs in a browser alone).
// NOT HELD HERE, said: the look on the page (a browser's; the lead's and the look sample's); the first list
// (the damage figures under the boss warning's banner, row O893 (iii), whose call is not this row's).
// No number of the game is typed: each is read from its source.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import * as worldDoor from '../../src/app/world';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { pinnedRect } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutFile, makeCore, WINDOW_NAMES } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

type Box = { x: number; y: number; w: number; h: number };
type Laid = { laid: { elements: readonly LayoutElement[] }; family: string } | null;
type Door = { setCovered?(figures: readonly Box[] | null, standing?: readonly Box[] | null): void };
/** The cure's two names, as src/app/world.ts is to say them (read through a wider type, so that a head without them fails by an assertion). */
const said = worldDoor as unknown as { tellCovered?: (scene: Door, laid: Laid, lay: WindowLayout) => void; RUN_CLOCK?: string };

/** A scene that keeps what it is told. */
function scene(): { door: Door; told: [readonly Box[] | null, readonly Box[] | null | undefined][] } {
  const told: [readonly Box[] | null, readonly Box[] | null | undefined][] = [];
  return { door: { setCovered: (figures, standing) => { told.push([figures, standing]); } }, told };
}

/** A ride begun in a window: the window's layout and the file of the screen that stands. */
function bed(window: string): { lay: WindowLayout; file: LayoutFile } {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const lay = core.layout();
  const stands = core.screen();
  return { lay, file: layoutFile(stands.id, stands.moment!, lay.family) };
}

/** The clock's part of a file, at the list's top level. */
const clockOf = (file: LayoutFile): LayoutElement | undefined => file.elements.find((el) => el.name === said.RUN_CLOCK);
/** Where the window's rule places a part's box, in the door's own form. */
function placed(el: LayoutElement, lay: WindowLayout): Box {
  const [x, y, width, height] = el.box as [number, number, number, number];
  const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
  return { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
}

describe('which box the page hands the scene for the run\'s clock (row O2577; src/contracts/level-scene.ts `setCovered`)', () => {
  it('src/app/world.ts says the teller and the name of the clock\'s part', () => {
    expect(typeof said.tellCovered, 'src/app/world.ts exports tellCovered').toBe('function');
    expect(typeof said.RUN_CLOCK, 'src/app/world.ts exports RUN_CLOCK').toBe('string');
  }, READS_FILES_MS);

  it('the page\'s code calls the teller with the screen as it was last laid and the window\'s layout', () => {
    const page = readFileSync(join('src', 'app', 'game.ts'), 'utf8');
    const calls = page.split('\n').filter((line) => /\btellCovered\s*\(/.test(line) && !/^\s*(\/\/|\*|import)/.test(line));
    expect(calls.length, 'the calls of tellCovered in src/app/game.ts').toBeGreaterThan(0);
    for (const line of calls) {
      expect(line.includes('laidNow'), `the call hands the screen as last laid: ${line.trim()}`).toBe(true);
      expect(line.includes('core.layout()'), `the call hands the window's layout: ${line.trim()}`).toBe(true);
    }
  }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}: CONTROL: the screen a ride begins on lays the clock's part at its list's top level, pinned, with a box`, () => {
      const { file } = bed(window);
      const clocks = file.elements.filter((el) => el.text_key !== undefined && el.box !== undefined && el.pin !== undefined && (said.RUN_CLOCK === undefined || el.name === said.RUN_CLOCK));
      expect(clocks.length, 'the pinned parts of words at the top level').toBeGreaterThan(0);
    }, READS_FILES_MS);

    it(`${window}: the teller hands the clock's own box, as the window's rule places it, in the second list, and null in the first`, () => {
      expect(typeof said.tellCovered, 'src/app/world.ts exports tellCovered').toBe('function');
      const { lay, file } = bed(window);
      const clock = clockOf(file);
      expect(clock, 'the clock\'s part of the screen that stands').toBeDefined();
      const box = placed(clock!, lay);
      expect(box.w, 'the box has a width').toBeGreaterThan(0);
      expect(box.h, 'the box has a height').toBeGreaterThan(0);
      expect(box.x, 'inside the window, left').toBeGreaterThanOrEqual(0);
      expect(box.y, 'inside the window, top').toBeGreaterThanOrEqual(0);
      expect(box.x + box.w, 'inside the window, right').toBeLessThanOrEqual(lay.widthPx);
      expect(box.y + box.h, 'inside the window, foot').toBeLessThanOrEqual(lay.heightPx);
      const got = scene();
      said.tellCovered!(got.door, { laid: file, family: lay.family }, lay);
      expect(got.told, 'one telling: the first list null, the second the clock\'s box alone').toEqual([[null, [box]]]);
    }, READS_FILES_MS);

    it(`${window}: the box is taken back where no screen is laid, where the screen shows no clock and where it was laid for another family; a scene without the door is left alone`, () => {
      expect(typeof said.tellCovered, 'src/app/world.ts exports tellCovered').toBe('function');
      const { lay, file } = bed(window);
      const none = scene();
      said.tellCovered!(none.door, null, lay);
      expect(none.told, 'no screen laid').toEqual([[null, null]]);
      const bare = scene();
      said.tellCovered!(bare.door, { laid: { elements: file.elements.filter((el) => el.name !== said.RUN_CLOCK) }, family: lay.family }, lay);
      expect(bare.told, 'a screen with no clock').toEqual([[null, null]]);
      const other = WINDOWS.map((name) => makeCore(name).layout().family).find((family) => family !== lay.family);
      expect(other, 'a family other than this window\'s').toBeDefined();
      const turned = scene();
      said.tellCovered!(turned.door, { laid: file, family: other! }, lay);
      expect(turned.told, 'a screen laid for another family').toEqual([[null, null]]);
      expect(() => said.tellCovered!({}, { laid: file, family: lay.family }, lay), 'a scene without the door').not.toThrow();
    }, READS_FILES_MS);
  }
});
