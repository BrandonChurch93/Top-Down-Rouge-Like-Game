// Where a word stands in its room, and what a pane that cuts keeps of it (src/ui/compose.ts; G3's two lines of
// Dec 3, 2026, 9:05 AM MT, from the Bestiary's stills). A word that names no place stands in its room's middle
// (research/round7/compose/SCHEMA.md l.132, "defaults: center"; LR472 (1)); a word a pane cuts is kept by any
// part of it in sight, with that part as its `clip` (LR363: "whole rows and one cut row").
// A CLAUSE TURNED BY ITS OWNER (G3, Dec 13, 2026): the place a word is asked at is the place THE COMPOSER IS TOLD
// AFTER ITS FIRST PASS (src/ui/name-middle.ts `namesOnMiddle`, the kit's row (n); the lead's word of Dec 6, 2026,
// 3:23 AM MT: "ROW 44: yes, the one-line name on the box's middle"; his order of Dec 9, 2026, 11:14 AM MT: "fixed
// and by the road alike"). The carried files of the Armoury lay the entry's name at the foot of its box and the
// composer takes it off the foot on every file since 5c358109c; this clause still asked it at the foot and stood
// red from that commit on (found by the whole run on 2aae7919, not by me before it). Held now beside the old
// clause: the carry and the told differ on the screens that pass names and on no other, on one word at least; a
// composer that stops calling the pass leaves the clause red on those words.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { NAME_SCREENS, namesOnMiddle } from '../../src/ui/name-middle';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

function composed(file: LayoutFile): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
const wordOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
type Text = Extract<Item, { kind: 'text' }>;

describe('a word in its room', () => {
  it('in every carried file: a word that names top or bottom stands there, and every other word in the middle of its room; the name of an entry the composer takes off the foot stands in the middle', () => {
    const PLACES = ['top', 'bottom'];
    const placeOf = (el: LayoutElement): string => (el.valign !== undefined && PLACES.includes(el.valign) ? el.valign : 'middle');
    let named = 0, unnamed = 0, many = 0, lifted = 0;
    const liftedOn = new Set<string>();
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      // The words of the file by their text: one place where every element of that text asks the same. The place
      // is the one the composer is told after its first pass: the same elements in the same order, the name of
      // an entry off the foot of its box where the pass takes it off.
      const asked = new Map<string, Set<string>>();
      const told = everyElement(namesOnMiddle(file));
      const carried = everyElement(file);
      expect(told.length, `${screen}/${name}`).toBe(carried.length);
      carried.forEach(({ el, outer }, at) => {
        if (el.hidden === true || outer.some((o) => o.hidden === true) || el.size === undefined) return;
        const word = wordOf(el);
        if (word === null) return;
        const place = placeOf(told[at]!.el);
        if (place !== placeOf(el)) { lifted += 1; liftedOn.add(screen); }
        if (!asked.has(word)) asked.set(word, new Set());
        asked.get(word)!.add(place);
        if (el.valign === undefined && (el.lines ?? 1) > 1) many += 1;
      });
      for (const item of composed(file)) {
        if (item.kind !== 'text') continue;
        const places = asked.get(item.text);
        if (places === undefined || places.size !== 1) continue;
        const [place] = [...places];
        expect(item.valign, `${screen}/${name} "${item.text.slice(0, 30)}"`).toBe(place);
        if (place === 'middle') unnamed += 1; else named += 1;
      }
    }
    expect(named).toBeGreaterThan(0);
    expect(unnamed).toBeGreaterThan(0);
    // The words the change is about: of more than one line, naming no place.
    expect(many).toBeGreaterThan(0);
    // The first pass moves a word on the screens it names and on no other, and on one at least.
    expect(lifted).toBeGreaterThan(0);
    expect([...liftedOn].sort()).toEqual([...NAME_SCREENS].sort());
    console.log(`compose-room: ${named} words stand where they name (top, bottom), ${unnamed} in the middle of their room; ${many} elements of more than one line name no place; ${lifted} words the composer's first pass takes off the foot, on ${[...liftedOn].sort().join(', ')}`);
  }, patience('roomPlace'));

  it('in every carried file: a word a pane cuts carries the part of it in sight, inside its own box; some are kept whose middle is out of sight', () => {
    let cut = 0, past = 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      for (const item of composed(file)) {
        if (item.kind !== 'text' || item.clip === undefined) continue;
        const t: Text = item;
        const r = t.rect, c = t.clip!;
        cut += 1;
        expect(c.width > 0 && c.height > 0, `${screen}/${name}`).toBe(true);
        expect(c.x >= r.x && c.y >= r.y && c.x + c.width <= r.x + r.width && c.y + c.height <= r.y + r.height, `${screen}/${name} "${t.text.slice(0, 30)}"`).toBe(true);
        expect(c.width < r.width || c.height < r.height).toBe(true);
        const midY = r.y + r.height / 2, midX = r.x + r.width / 2;
        if (midY < c.y || midY > c.y + c.height || midX < c.x || midX > c.x + c.width) past += 1;
      }
    }
    expect(cut).toBeGreaterThan(0);
    expect(past).toBeGreaterThan(0);
    console.log(`compose-room: ${cut} words cut by a pane, each with the part in sight; ${past} of them kept though their middle is out of sight`);
  }, patience('roomCutWord'));
});
