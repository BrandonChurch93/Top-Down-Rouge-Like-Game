// The words of a dead control that lie in its children (src/ui/compose.ts). The fault (the kit's painter's sheet
// of dead beside live, agent/world-kit db34083e, looked at by the lead: his mail of Dec 3, 2026, 8:30 PM MT): a
// dead Skip's words were not in the dead ink. The tool Skip of Level up carries no label of its own; its word
// and its number are two children, and the composed files mark neither `as_label`, so they were drawn in the
// live ink, whole, on the plate that is painted dead (measured by the kit's painter in the four windows: words
// L* 85.7 to 87.4 against the live Skip's 83.0 to 85.2), where a dead Reroll, whose label is its own, read dead.
// The rule (research/round7/compose/SCHEMA.md l.265: "The label of a `disabled` or `locked` control is drawn
// in the disabled label colour by the tool, whatever its style"; l.555: on a plate painted dead "the state's
// filter is not laid on the part a second time"): on a plate that is painted dead nothing but the ink tells
// the words dead, so every child of such a control that is words alone (no picture of its own) is drawn as the
// control's label is, marked `as_label` or not.
// No number of the game is typed here: the files are the carried ones, the ink is styles.json's.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { DEAD_PLATE, DEAD_STATE, PAINTED_DEAD, compose, deadInk, deadLabel } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import tailPlates from '../../src/ui/tail-plates.json';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { READS_FILES_MS, TIMES_OVER } from './fit/patience';

/**
 * What each walk of this file took, in ms: the tests' own patience, no number of the game. `carried`: 1,212
 * inside the quick list on four cores (Dec 3, 2026, 8:36 to 8:40 PM MT; alone 954 to 1,123). `turnedOff`: alone
 * 134 to 139; the quick list did not print it, so it stood under vitest's own slow line there, which is the
 * number kept. The limit is this many times over, as every walk's (tests/ui/fit/patience.ts, TIMES_OVER).
 */
const WALK_TOOK_MS = { carried: 1_212, turnedOff: 300 };
/** A walk's limit, in ms: its time so many times over, and never under the least of a test that reads the carried files (row O884). */
const limitOf = (took: number): number => Math.max(READS_FILES_MS, took * TIMES_OVER);
/** The kit's key caps, by the beginnings of their parts' names (src/ui/tail-plates.json `caps`). */
const KEY_CAPS = (tailPlates as unknown as { caps: string[] }).caps;

function composed(file: LayoutFile) {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
}
const wordOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
const shown = (el: LayoutElement, outer: readonly LayoutElement[]): boolean => el.hidden !== true && outer.every((o) => o.hidden !== true);
type Text = Extract<Item, { kind: 'text' }>;
const textsOf = (items: readonly Item[], word: string): Text[] => items.filter((item): item is Text => item.kind === 'text' && item.text === word);
/** A child that is words alone: it draws no picture of its own and is no control. */
const wordsAlone = (el: LayoutElement): boolean => el.part === undefined && el.role === undefined && el.size !== undefined && (wordOf(el) ?? '') !== '';

describe('the words of a dead control that lie in its children', () => {
  const ink = deadInk(DEAD_STATE)!;
  const label = deadLabel(DEAD_STATE)!;

  it('on a plate painted dead, in every carried file: each child that is words alone is in the dead ink, whole, marked `as_label` or not', () => {
    let children = 0, unmarked = 0, icons = 0;
    const screens = new Set<string>();
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      const wanted: { word: string; who: string }[] = [];
      for (const { el, who, outer } of everyElement(file)) {
        const parent = outer[outer.length - 1];
        if (parent === undefined || !shown(el, outer) || !wordsAlone(el)) continue;
        if (parent.state !== DEAD_STATE || parent.part === undefined || !PAINTED_DEAD.includes(parent.part)) continue;
        wanted.push({ word: wordOf(el)!, who });
        children += 1;
        if (el.as_label !== true) { unmarked += 1; screens.add(screen); }
      }
      if (wanted.length === 0) continue;
      const items = composed(file).items;
      for (const { word, who } of wanted) {
        const texts = textsOf(items, word);
        if (texts.length === 0) continue; // drawn as a mark of the code, or cut out of its list's window
        expect(texts.some((t) => t.color.color === ink.color && t.color.alpha === ink.alpha && t.treatment === label), `${screen}/${name} ${who}`).toBe(true);
        // The icon that rides on such a word is dimmer than the word, as a dead control's own icon is.
        for (const t of texts) if (t.icon !== undefined && t.color.color === ink.color && t.treatment === label) { icons += 1; expect(t.icon.alpha, `${screen}/${name} ${who}: its icon`).toBeLessThan(t.alpha); }
      }
    }
    expect(unmarked).toBeGreaterThan(0);
    expect(icons).toBeGreaterThan(0);
    console.log(`dead-words: ${children} word children of a control on a plate painted dead, ${unmarked} of them not marked as_label (${[...screens].join(', ')}), each in the dead ink; ${icons} icons on those words, each dimmer than its word`);
  }, limitOf(WALK_TOOK_MS.carried));

  it('of a control a binder turned off, in every file of Level up: its word children in the dead ink, where they stood and as whole as alive', () => {
    let turned = 0, seen = 0;
    for (const { file, name } of layoutsOf('level_up')) {
      for (const { el, outer } of everyElement(file)) {
        if (el.part === undefined || DEAD_PLATE[el.part] === undefined || el.state !== undefined || !shown(el, outer)) continue;
        const kids = (el.children ?? []).filter((c) => c.hidden !== true && wordsAlone(c));
        if (kids.length === 0) continue;
        const live = composed(file).items;
        el.off = true;
        const items = composed(file).items;
        delete el.off;
        turned += 1;
        for (const kid of kids) {
          const word = wordOf(kid)!;
          const was = textsOf(live, word), now = textsOf(items, word);
          expect(now.length, `${name} ${kid.name}`).toBe(was.length);
          if (now.length === 0) continue; // drawn as a mark of the code
          seen += 1;
          // Beside a key cap on its plate the lines stand across in the room from the plate's own inner rim to the cap (the lead's ruling (A) of Dec 6, 2026,
          // 10:35 AM MT: "lit and dimmed alike"; src/ui/cap-lines.ts, held by tests/ui/cap-lines.test.ts), and a plate painted dead has a rim of its own: there
          // the words keep their rows and their width, and where they stand across is that test's.
          const capped = (el.children ?? []).some((c) => c.hidden !== true && c.part !== undefined && KEY_CAPS.some((cap) => c.part!.startsWith(cap)));
          const place = (t: (typeof now)[number]): unknown => (capped ? [t.rect.y, t.rect.width, t.rect.height, t.alpha] : [t.rect, t.alpha]);
          expect(now.map(place), `${name} ${kid.name}`).toEqual(was.map(place));
          for (const t of now) expect(t.color, `${name} ${kid.name}`).toEqual(ink);
        }
      }
    }
    expect(turned).toBeGreaterThan(0);
    expect(seen).toBeGreaterThan(0);
    console.log(`dead-words: ${turned} live controls of Level up with word children turned off, ${seen} words read: each in the dead ink, whole`);
  }, limitOf(WALK_TOOK_MS.turnedOff));
});
