// THE SAMPLE HIT NUMBERS OF A LAYOUT'S MADE-UP FIELD ARE NEVER DRAWN (the lead's ruling of Dec 6, 2026, 3:02 AM
// MT, after floor reader 1's row 36, the dim "164" and "96" beside a seal on the stills: "the children named
// "damage number ..." of a layout's stand-in field are hidden on EVERY screen as boss_bar's binder hides them, by
// one rule in one place, red first ... No still, sheet or drawing shows them after it").
// WHERE: the composer (src/ui/compose.ts), not a binder: a screen opened at a fixed moment runs no binder at all
// (src/ui/bound.ts `bound`, live false, hands the file back as it stands), and that is the road of the walk's
// stills. Over a ride the whole stand-in field is left out as before (`overScene`), its numbers with it.
// WHAT IS HELD HERE: every carried layout that holds such a piece composes, with no ride under it, to the picture
// of the same file with those pieces taken out; the pieces are counted and printed by screen; and a piece of that
// name that is no child of a stand-in field is drawn as before (the rule is the made-up field's alone).
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutsOf, screenFolders } from './fit/walk';

/** What the name of a sample hit's pieces begins with (the number and its shade), in the layouts' own words. */
const HIT = 'damage number';
const isHit = (el: LayoutElement): boolean => el.name.startsWith(HIT);
/** A layout's stand-in of the field, as the composer knows it: a top piece that fills the window, with children and no dim. */
const isField = (el: LayoutElement): boolean => el.bleed === true && el.dim === undefined && el.children !== undefined;
const composed = (file: LayoutFile): Item[] => {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
};
/** The file with the sample hits of its stand-in fields taken out. */
const without = (file: LayoutFile): LayoutFile => ({ ...file, elements: file.elements.map((el) => (isField(el) ? { ...el, children: el.children!.filter((child) => !isHit(child)) } : el)) });
const hitsOf = (file: LayoutFile): LayoutElement[] => file.elements.filter(isField).flatMap((el) => el.children!.filter(isHit));

describe('the sample hit numbers of a layout\'s made-up field', () => {
  it('are drawn on no carried layout laid with no ride under it: each such file composes to the picture of the file without them; the pieces are counted by screen', () => {
    const perScreen: Record<string, number> = {};
    const drawn: string[] = [];
    let files = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const hits = hitsOf(file);
      if (hits.length === 0) continue;
      files += 1;
      perScreen[screen] = (perScreen[screen] ?? 0) + hits.length;
      if (JSON.stringify(composed(file)) !== JSON.stringify(composed(without(file)))) drawn.push(`${screen}/${name}`);
    }
    console.log(`sample hits: ${files} carried layouts hold ${Object.values(perScreen).reduce((a, b) => a + b, 0)} pieces of a sample hit in their made-up field: ${JSON.stringify(perScreen)}; files that draw them: ${drawn.length}`);
    expect(files).toBeGreaterThan(0);
    expect(drawn.slice(0, 12), `${drawn.length} of ${files} files draw the sample hits of their made-up field`).toEqual([]);
  });

  it('every piece of that name in the carried layouts is a child of a stand-in field: the one rule reaches them all', () => {
    const strays: string[] = [];
    const count = (el: LayoutElement): number => (isHit(el) ? 1 : 0) + (el.children ?? []).reduce((sum, child) => sum + count(child), 0);
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const all = file.elements.reduce((sum, el) => sum + count(el), 0);
      if (all !== hitsOf(file).length) strays.push(`${screen}/${name}: ${all - hitsOf(file).length}`);
    }
    expect(strays).toEqual([]);
  });

  it('RED CONTROL: taking the pieces out of a file changes its picture where they would be drawn (a file with the rule lifted: the pieces under another name)', () => {
    const held = screenFolders().flatMap((screen) => layoutsOf(screen)).find(({ file }) => hitsOf(file).length > 0)!;
    // The same pieces under a name the rule does not know are drawn: the picture differs from the file without them.
    const renamed: LayoutFile = { ...held.file, elements: held.file.elements.map((el) => (isField(el) ? { ...el, children: el.children!.map((child) => (isHit(child) ? { ...child, name: `sample ${child.name}` } : child)) } : el)) };
    expect(JSON.stringify(composed(renamed))).not.toBe(JSON.stringify(composed(without(held.file))));
  });

  it('a piece of that name that is no child of a stand-in field is drawn as before', () => {
    const held = screenFolders().flatMap((screen) => layoutsOf(screen)).find(({ file }) => hitsOf(file).length > 0)!;
    const hit = hitsOf(held.file).find((el) => el.text !== undefined || el.text_key !== undefined) ?? hitsOf(held.file)[0]!;
    const top: LayoutFile = { ...held.file, elements: [...without(held.file).elements, structuredClone(hit)] };
    expect(composed(top).length).toBeGreaterThan(composed(without(held.file)).length);
  });
});
