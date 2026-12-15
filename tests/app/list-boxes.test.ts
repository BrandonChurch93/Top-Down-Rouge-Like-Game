// THE DOOR OF THE PAGE THAT NAMES ITS LISTS AND THEIR BOXES (the lead's order O2251, asked by the capture's
// builder: his hand turns the wheel over the list and not at the window's middle). The page's door `lists()`
// (src/app/game.ts) gives what src/app/list-boxes.ts makes of the composing that stands: here that making is
// held against the composing itself on the World Map, the screen whose windows move on the phones
// (game-plan/SCREENS-menus.md l.517), in every window of the showcase; and, for a list that carries a scroll bar
// (LEAD-RULINGS.md l.391, LR304), over every carried file of the screens whose lists scroll: the door gives the
// bar's track and its thumb as the composing lays them, and where the kit holds the thumb's picture (the look
// sample's line settings.173) that picture lies in the thumb's own box. The whole page check finds the thumb by
// this door (tests/app/page-check.mjs, the part `bar`): since settings.173 the thumb is the kit's picture, and
// the flat gold the check looked for on the canvas is under it. What was found is printed, not typed.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { listBoxes } from '../../src/app/list-boxes';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { LANDS } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { layoutsOf } from '../ui/fit/walk';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAP = 'world_map';
const ids = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id);
/** An account with every land cleared whole: the map at its fullest. */
const ALL: Kept = { ...emptyKept(), clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };

/** The map, reached from the Title by presses: the control of each screen that leads on is found, not named. */
function atMap(window: string): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, ALL);
    core.openScreen('title', 'returning_main');
    for (const id of path) core.act(id);
    return core;
  };
  const queue: string[][] = [[]];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const path = queue.shift()!;
    const from = reach(path);
    if (from.screen().id === MAP) return from;
    if (seen.has(from.screen().id)) continue;
    seen.add(from.screen().id);
    for (const id of new Set(ids(from))) queue.push([...path, id]);
  }
  throw new Error('no press leads from the Title to the World Map');
}

/** The screens whose lists scroll under a bar: the three the whole page check looks through for a thumb. */
const BARRED = ['codex_bestiary', 'store', 'settings'];
const THUMB = 'scroll.thumb';
/** True for a part the committed kit holds: what the game's painter tells the composer (`ComposeOptions.cut`). */
const cut = (part: string): boolean => COMMITTED.parts[part] !== undefined;
/** A carried file composed at its family's reference window, as the page composes it with the kit at hand. */
function composedFile(file: LayoutFile): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, cut });
}
type Box = { x: number; y: number; width: number; height: number };
type Barred = { bar?: Box; thumb?: Box };

describe('the lists of the screen laid and their boxes', () => {
  it('names nothing where nothing is composed', () => {
    expect(listBoxes(null)).toEqual([]);
  });

  it('names every window of the composing that moves, by its own name, box and place, in every window of the showcase', () => {
    const found: string[] = [];
    let moving = 0;
    for (const name of WINDOWS) {
      const core = atMap(name);
      const laid = composed(core);
      const lists = listBoxes(laid);
      expect(lists.map((l) => l.name), `${name}: one for each window of the composing, in its order`).toEqual(laid.scrolls.map((sc) => sc.name));
      for (const [i, list] of lists.entries()) {
        const sc = laid.scrolls[i]!;
        expect({ x: list.x, y: list.y, width: list.width, height: list.height }, `${name}: ${list.name}: its box is the composing's`).toEqual(sc.rect);
        expect([list.over, list.at], `${name}: ${list.name}: how far it can move and has`).toEqual([sc.over, sc.at]);
        expect(list.axis, `${name}: ${list.name}: the way it moves`).toBe(sc.axis ?? 'y');
        expect(list.lead, `${name}: ${list.name}: the window it moves with`).toBe(sc.lead);
        expect(list.width > 0 && list.height > 0, `${name}: ${list.name}: a box with a middle to turn the wheel over`).toBe(true);
        if (list.over > 0) moving += 1;
      }
      found.push(`${name}: ${lists.length === 0 ? 'none' : lists.map((l) => `${l.name} ${l.axis} over ${Math.round(l.over)}`).join(', ')}`);
    }
    console.log(`the lists of the World Map by window: ${found.join(' | ')}`);
    expect(moving, 'a window of the map moves in some window of the showcase').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('says where a list stands after it is moved', () => {
    let moved = 0;
    for (const name of WINDOWS) {
      const core = atMap(name);
      for (const list of listBoxes(composed(core))) {
        if (list.over <= 0 || list.lead !== undefined) continue;
        const after = listBoxes(composed(core, { [list.name]: list.over })).find((l) => l.name === list.name);
        expect(after?.at, `${name}: ${list.name} moved to its end`).toBe(list.over);
        expect([after?.x, after?.y, after?.width, after?.height], `${name}: ${list.name}: its box stays`).toEqual([list.x, list.y, list.width, list.height]);
        moved += 1;
      }
    }
    expect(moved, 'a list was moved').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
  it('gives the track and the thumb of every list that carries a bar, as the composing lays them, and the kit\'s picture of the thumb lies in the thumb\'s box', () => {
    expect(cut(THUMB), 'the committed kit holds the thumb').toBe(true);
    const found: string[] = [];
    let bars = 0;
    for (const screen of BARRED) {
      let here = 0;
      for (const held of layoutsOf(screen)) {
        const laid = composedFile(held.file);
        const lists = listBoxes(laid) as (ReturnType<typeof listBoxes>[number] & Barred)[];
        expect(lists.length, `${held.name}: one for each window of the composing`).toBe(laid.scrolls.length);
        for (const [i, sc] of laid.scrolls.entries()) {
          const list = lists[i]!;
          expect(list.bar, `${held.name}: ${sc.name}: the track is the composing's`).toEqual(sc.bar);
          expect(list.thumb, `${held.name}: ${sc.name}: the thumb is the composing's`).toEqual(sc.thumb);
          if (sc.thumb === undefined) continue;
          const pictures = laid.items.filter((item) => item.kind === 'rect' && item.piece?.part === THUMB && item.rect.x === sc.thumb!.x && item.rect.y === sc.thumb!.y && item.rect.width === sc.thumb!.width && item.rect.height === sc.thumb!.height);
          expect(pictures.length, `${held.name}: ${sc.name}: the kit's picture in the thumb's box`).toBe(1);
          here += 1;
        }
      }
      found.push(`${screen} ${here}`);
      bars += here;
    }
    console.log(`lists that carry a bar, by screen: ${found.join(', ')}`);
    expect(bars, 'a list of the three screens carries a bar').toBeGreaterThan(0);
  }, READS_FILES_MS);

  // THE SOFT END'S LENGTH (`soft`): how far past its box the painter's mask of a cut list reaches at an end
  // that cuts nothing (src/ui/paint.ts `endBands`). The whole page check reads the canvas by it (the part
  // `cut`). The length is the kit's (`list_fade.pt`) at the list's own unit, as the composing tells the
  // painter on the things the list keeps (src/ui/compose.ts `SoftEnds`).
  it('says the length of a cut list\'s soft end, the kit\'s at the list\'s own unit, and none where no thing of the list is cut or the kit names no length', () => {
    const pt = COMMITTED.list_fade?.pt;
    expect(pt, 'the committed kit names the length of a soft end').toBeGreaterThan(0);
    const found: string[] = [];
    let soft = 0;
    let bare = 0;
    for (const screen of BARRED) {
      for (const held of layoutsOf(screen)) {
        const laid = composedFile(held.file);
        expect(listBoxes(laid).every((l) => l.soft === undefined), `${held.name}: no length where none is given`).toBe(true);
        for (const [i, list] of listBoxes(laid, pt).entries()) {
          const sc = laid.scrolls[i]!;
          const ends = laid.items.find((item) => item.ends !== undefined && item.ends.rect.x === sc.rect.x && item.ends.rect.y === sc.rect.y && item.ends.rect.width === sc.rect.width && item.ends.rect.height === sc.rect.height)?.ends;
          if (ends === undefined) { expect(list.soft, `${held.name}: ${sc.name}: no thing of it is cut`).toBeUndefined(); bare += 1; continue; }
          expect(ends.top || ends.bottom, `${held.name}: ${sc.name}: an edge of it cuts a thing`).toBe(true);
          expect(list.soft, `${held.name}: ${sc.name}: the kit's length at the list's unit`).toBe(pt! * ends.unit);
          expect(list.soft!, `${held.name}: ${sc.name}: a length`).toBeGreaterThan(0);
          soft += 1;
        }
      }
      found.push(screen);
    }
    console.log(`lists of ${found.join(', ')}: ${soft} with a soft end's length, ${bare} with no thing cut`);
    expect(soft, 'a list of the three screens is cut by its window').toBeGreaterThan(0);
    expect(bare, 'a list of the three screens stands with no thing of it cut').toBeGreaterThan(0);
  }, READS_FILES_MS);
});
