// THE SAMPLE HIT NUMBERS OF A PACK PAGE'S MADE-UP FIELD ARE NEVER DRAWN (row O1733 of work/OWED.md, its (b), by
// floor reader 3's read of Dec 10, 2026, 8:14 AM MT: "files of src/packs/layouts/settings (packs_from_pause ...,
// packs_from_pause_reason ...) hold" the pieces, and tests/ui/sample-hit.test.ts walks src/ui/layouts alone).
// THE RULE is the lead's of Dec 6, 2026, 3:02 AM MT: "the children named "damage number ..." of a layout's
// stand-in field are hidden on EVERY screen ... by one rule in one place ... No still, sheet or drawing shows
// them after it". The one place is the composer (src/ui/compose.ts), and the pack pages are laid by that same
// `compose` (src/packs/proof/main.ts; tests/packs/helpers.ts), so the rule reaches them with no line of their own.
// WHAT IS HELD HERE, for every file of every folder of src/packs/layouts (the folders and files read from the
// disk, none named here): a file that holds such a piece composes, with no ride under it, to the picture of the
// same file with those pieces taken out, and so it does over a ride; every piece of that name is a child of a
// stand-in field; and the red control of tests/ui/sample-hit.test.ts, on a pack's own file.
import '../ui/fit/limit-files';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

/** What the name of a sample hit's pieces begins with (the number and its shade), in the layouts' own words. */
const HIT = 'damage number';
const isHit = (el: LayoutElement): boolean => el.name.startsWith(HIT);
/** A layout's stand-in of the field, as the composer knows it: a top piece that fills the window, with children and no dim. */
const isField = (el: LayoutElement): boolean => el.bleed === true && el.dim === undefined && el.children !== undefined;
const composed = (file: LayoutFile, overScene = false): Item[] => {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene, words, nameOf, deviceScale: win.deviceScale }).items;
};
/** The file with the sample hits of its stand-in fields taken out. */
const without = (file: LayoutFile): LayoutFile => ({ ...file, elements: file.elements.map((el) => (isField(el) ? { ...el, children: el.children!.filter((child) => !isHit(child)) } : el)) });
const hitsOf = (file: LayoutFile): LayoutElement[] => file.elements.filter(isField).flatMap((el) => el.children!.filter(isHit));
const same = (a: Item[], b: Item[]): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Every composed file the packs carry, by its folder: read from the disk. */
const ROOT = new URL('../../src/packs/layouts/', import.meta.url);
const packLayouts = (): { folder: string; name: string; file: LayoutFile }[] =>
  readdirSync(ROOT)
    .filter((folder) => statSync(new URL(folder, ROOT)).isDirectory())
    .flatMap((folder) => readdirSync(new URL(`${folder}/`, ROOT))
      .filter((name) => name.endsWith('.json'))
      .map((name) => ({ folder, name, file: JSON.parse(readFileSync(new URL(`${folder}/${name}`, ROOT), 'utf8')) as LayoutFile })));
const holders = () => packLayouts().filter(({ file }) => hitsOf(file).length > 0);

describe('the sample hit numbers of a pack page\'s made-up field (O1733 (b))', () => {
  it('are drawn on no carried file of the packs, with no ride under it and over one: each such file composes to the picture of the file without them; the pieces are counted by folder', () => {
    const all = packLayouts();
    const perFolder: Record<string, number> = {};
    const drawn: string[] = [];
    let files = 0;
    for (const { folder, name, file } of all) {
      const hits = hitsOf(file);
      if (hits.length === 0) continue;
      files += 1;
      perFolder[folder] = (perFolder[folder] ?? 0) + hits.length;
      if (!same(composed(file), composed(without(file)))) drawn.push(`${folder}/${name} (no ride)`);
      if (!same(composed(file, true), composed(without(file), true))) drawn.push(`${folder}/${name} (over a ride)`);
    }
    console.log(`sample hits of the packs: ${all.length} carried files read in ${new Set(all.map((l) => l.folder)).size} folders; ${files} hold ${Object.values(perFolder).reduce((a, b) => a + b, 0)} pieces of a sample hit in their made-up field: ${JSON.stringify(perFolder)}; files that draw them: ${drawn.length}`);
    expect(all.length).toBeGreaterThan(0);
    expect(files).toBeGreaterThan(0);
    expect(drawn, `${drawn.length} readings of ${files} files draw the sample hits of their made-up field`).toEqual([]);
  });

  it('every piece of that name in the packs\' files is a child of a stand-in field: the one rule reaches them all', () => {
    const strays: string[] = [];
    const count = (el: LayoutElement): number => (isHit(el) ? 1 : 0) + (el.children ?? []).reduce((sum, child) => sum + count(child), 0);
    for (const { folder, name, file } of packLayouts()) {
      const all = file.elements.reduce((sum, el) => sum + count(el), 0);
      if (all !== hitsOf(file).length) strays.push(`${folder}/${name}: ${all - hitsOf(file).length}`);
    }
    expect(strays).toEqual([]);
  });

  it('RED CONTROL: on each such file the same pieces under a name the rule does not know are drawn (the picture differs from the file without them)', () => {
    const held = holders();
    expect(held.length).toBeGreaterThan(0);
    const blind: string[] = [];
    for (const { folder, name, file } of held) {
      const renamed: LayoutFile = { ...file, elements: file.elements.map((el) => (isField(el) ? { ...el, children: el.children!.map((child) => (isHit(child) ? { ...child, name: `sample ${child.name}` } : child)) } : el)) };
      if (same(composed(renamed), composed(without(file)))) blind.push(`${folder}/${name}`);
    }
    expect(blind, 'files where the renamed pieces change nothing: the first test would pass there whatever the composer did').toEqual([]);
  });
});
