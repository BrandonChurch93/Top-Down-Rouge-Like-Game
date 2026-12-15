// A PLATE THAT ITS PANE HIDES AT A PLACE CARRIES NO WORD THERE
// (row O3034 of work/OWED.md, found by floor reader 8 and reckoned by the second screens' helper, Dec 11, 2026:
// on the Build tab of the Pause, the wide window at Text 150, under a save's banner, with a build of two things,
// the legend's cap of Back and its word were drawn 6 and 7 px under the place the file lays them).
// WHY, MEASURED by a probe on that file (read from the second helper's head fc261215, not on this line). A thing
// of a list that its pane cuts keeps its whole box (`rect`) and carries the part of it in sight (`clip`,
// src/ui/compose.ts). Under the banner the hidden foot of the second row runs on under the legend, which stands
// below the pane: under the legend's first cap and word lie the row's plate, the well of its picture and the
// well's ground, all out of sight there, and the well's middle lies 6.75 px under the legend's. The pass of the
// capitals on plates (src/ui/strip-words.ts `capsOnPlates`, its `under`) asked what lies under the word by the
// whole box, found the hidden well, and laid the word as the well's own: the word 6.75 px down, its cap 6. Any
// list whose hidden thing has its middle near a word outside the pane did the same.
// THE RULE (a pick of the pass's owner; the pass's own rule of a word a window cuts, O2901, reads the word's
// place "brought into the part of it in sight"; this is the same rule for the thing under it): a thing counts
// as under a word only where its pane shows it.
// WHAT IS MEASURED, on the Pause's Build tab as main carries it (the files with the banner's room are not on
// this line), composed whole in its own window at its own Text size: each thing of the list whose foot the pane
// hides (a row's plate, the well on it) is given a longer hidden foot in turn, so that its middle stands on each
// whole place of the legend's height. Nothing a player sees has changed, so
//   (1) everything drawn outside the pane stands exactly where the file as carried draws it;
//   (2) THE BOUND, green before and after: the files ridden are found, each with a cut thing and a legend under
//       the pane, and the part of the thing in sight is the same in every turn.
// No file of the game is written and no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf } from './fit/walk';
import { READS_FILES_MS } from './fit/patience';

/**
 * The limit of a clause of this file, in the machine's milliseconds: it composes a few carried files a few
 * dozen times each (MEASURED here on four cores, Dec 11, 2026: under 5 s the file). PICK (no line of the plan):
 * four times the least of a test that reads a carried file.
 */
const TURNS_MS = READS_FILES_MS + READS_FILES_MS + READS_FILES_MS + READS_FILES_MS;
const SCREEN = 'pause';
const BUILD = /^pause_build_/;
const LIST = 'build list';
const LEGEND = 'key legend';
const HALF = 2;
const [Y, HEIGHT] = [1, 3];

/** A thing of the list whose foot the pane hides: the way to it from the list by its children's places, its part, and the top of its box on the page. */
interface Cut { way: number[]; part: string; top: number }
interface Ridden { name: string; file: LayoutFile; cuts: Cut[]; legend: LayoutElement }
/** The things under `el` (its box's top at `top` on the page) that carry a part and stand across `foot`: top over it, foot under it. */
function cutsOf(el: LayoutElement, top: number, foot: number, way: number[] = []): Cut[] {
  return (el.children ?? []).flatMap((kid, i) => {
    if (kid.box === undefined) return [];
    const at = top + kid.box[Y]!;
    const own: Cut[] = kid.part !== undefined && at < foot && at + kid.box[HEIGHT]! > foot ? [{ way: [...way, i], part: kid.part, top: at }] : [];
    return [...own, ...cutsOf(kid, at, foot, [...way, i])];
  });
}
/** The files of the Build tab that hold a list cut by its pane, a thing whose foot the pane hides and a legend under the pane. */
function ridden(): Ridden[] {
  const out: Ridden[] = [];
  for (const { name, file } of layoutsOf(SCREEN)) {
    if (!BUILD.test(name)) continue;
    const list = file.elements.find((el) => el.name === LIST && el.clip === 'y');
    if (list === undefined || list.box === undefined) continue;
    const foot = list.box[Y]! + list.box[HEIGHT]!;
    const cuts = cutsOf(list, list.box[Y]!, foot);
    const legend = file.elements.find((el) => el.name.startsWith(LEGEND) && el.box !== undefined && el.box[Y]! >= foot);
    if (cuts.length > 0 && legend !== undefined) out.push({ name, file: file as LayoutFile, cuts, legend });
  }
  return out;
}
function composed(file: LayoutFile): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
/** What is drawn outside every pane: each thing and word that carries no part in sight, as it stands. */
const outside = (items: Item[]): unknown[] => items.filter((it) => it.clip === undefined).map((it) => [it.kind, it.kind === 'text' ? it.text : it.piece?.part ?? '', it.rect]);
/** The part in sight of the things a pane cuts: where each stands in sight. */
const inSight = (items: Item[]): unknown[] => items.filter((it) => it.kind !== 'text' && it.clip !== undefined && it.piece !== undefined).map((it) => [it.kind !== 'text' ? it.piece?.part : '', it.rect.y, it.clip]);
/** Whether a box holds a place (row O4216). */
const holds = (r: { x: number; y: number; width: number; height: number }, p: { x: number; y: number }): boolean => p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height;
/** Whether, as composed, some word outside every pane has the middle of its box inside the whole box of a thing of `part` that a pane cuts, and outside the part of that thing in sight (row O4216): the pass's own measure of a word's place, as near as this file reads it. */
const overHidden = (items: Item[], part: string): boolean => {
  const words = items.filter((it) => it.kind === 'text' && it.clip === undefined).map((it) => ({ x: it.rect.x + it.rect.width / HALF, y: it.rect.y + it.rect.height / HALF }));
  return items.some((it) => {
    const seen = it.clip;
    return it.kind !== 'text' && seen !== undefined && it.piece?.part === part && words.some((w) => holds(it.rect, w) && !holds(seen, w));
  });
};
/** The file with a cut thing given the height that sets its middle at `y` of the page. */
function longer({ file }: Ridden, cut: Cut, y: number): LayoutFile {
  const copy = structuredClone(file);
  const thing = cut.way.reduce((el, i) => el.children![i]!, copy.elements.find((el) => el.name === LIST)!);
  thing.box![HEIGHT] = HALF * (y - cut.top);
  return copy;
}
/** Each whole place of the legend's height, from its top to its foot. */
const places = ({ legend }: Ridden): number[] => Array.from({ length: Math.floor(legend.box![HEIGHT]!) + 1 }, (_, i) => legend.box![Y]! + i);

describe('a thing that its pane hides at a place carries no word there (row O3034)', () => {
  it('(1) the hidden foot of a cut thing made longer, its middle on each place of the legend: everything outside the pane stands where the carried file draws it', () => {
    for (const one of ridden()) {
      const carried = JSON.stringify(outside(composed(one.file)));
      for (const cut of one.cuts) {
        const moved = places(one).filter((y) => JSON.stringify(outside(composed(longer(one, cut, y)))) !== carried);
        expect(moved, `${one.name}, ${cut.part}: the places of the hidden thing's middle at which something outside the pane moves`).toEqual([]);
      }
    }
  }, TURNS_MS);
  it('(2) THE BOUND: files are ridden, and the part of each cut thing in sight is the same in every turn', () => {
    const all = ridden();
    expect(all.map((one) => one.name)).not.toEqual([]);
    for (const one of all) {
      const carried = JSON.stringify(inSight(composed(one.file)));
      expect(inSight(composed(one.file)), one.name).not.toEqual([]);
      // A GUARD (row O4216): for EACH cut thing, in some turn of it, a word outside every pane stands over the lengthened thing where its pane hides it. Without such a word case (1) passes on nothing for that thing in every turn. It cannot tell a word on a plate of its own, which the pass finds first.
      expect([one.name, one.cuts.every((cut) => places(one).some((y) => overHidden(composed(longer(one, cut, y)), cut.part)))]).toEqual([one.name, true]);
      for (const cut of one.cuts) for (const y of places(one)) expect(JSON.stringify(inSight(composed(longer(one, cut, y)))), `${one.name}, ${cut.part} at ${y}`).toBe(carried);
    }
  }, TURNS_MS);
});
