// Row O1502: the Loadout's rider's tile and every mount's tile hold no picture. The kit has cut a head portrait
// for each (public/assets/ui/kit/register.json: a row `portrait.<id>` awaited by the Loadout, a working picture,
// NOT APPROVED), and the carried layouts lay in those places a cut of a picture of the planning's cache that the
// game does not hold. The binder's part (the lead's s2aq of Dec 10, 2026): such a place keeps its cut, which the
// painter fills with the kit's portrait of the same thing (src/ui/menu-pictures.ts), and lies in its tile's well
// where the tile is the kit's (tests/ui/binders/tile-portraits-in-well.test.ts holds how it is then laid).
// Every expectation is read from the carried files and from the kit's register; nothing of the game is typed.
import '../fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bind } from '../../../src/ui/binders/loadout';
import { PORTRAIT, portraitOf, wearPortraits } from '../../../src/ui/binders/g2/portraits';
import { COMMITTED, NO_KIT } from '../../../src/ui/kit-register';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';

const DIR = new URL('../../../src/ui/layouts/loadout/', import.meta.url);
const FILES = readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'MANIFEST.json').sort();
const read = (file: string): LayoutFile => JSON.parse(readFileSync(new URL(file, DIR), 'utf8')) as LayoutFile;
function* each(elements: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; yield* each(el.children ?? []); }
}
const boundOf = (file: LayoutFile): LayoutElement[] => {
  const elements = structuredClone(file.elements);
  bind(elements, { screen: 'loadout', state: null, ui: freshRunUi(), file });
  return elements;
};
/** The cuts a carried file lays: an element with a picture and a crop. */
const cuts = (file: LayoutFile): LayoutElement[] => [...each(file.elements)].filter((el) => el.picture !== undefined && Array.isArray((el as LayoutElement & { crop?: unknown }).crop));

describe('the Loadout\'s head portraits (row O1502)', () => {
  it('finds the cuts on every carried file of the Loadout, and the kit holds a portrait for each thing cut', () => {
    expect(FILES.length).toBeGreaterThan(0);
    for (const f of FILES) {
      const found = cuts(read(f));
      expect(found.length, f).toBeGreaterThan(0);
      for (const el of found) {
        const part = portraitOf(el);
        expect(part, `${f}: ${el.name}`).not.toBeNull();
        expect(part!.startsWith(PORTRAIT), `${f}: ${el.name}`).toBe(true);
        expect(COMMITTED.parts[part!], `${f}: ${part}`).toBeDefined();
      }
    }
  });

  it('leaves every cut its picture, its cut and its fit, bound as the page binds it, and says it lies in its tile\'s well exactly where that tile is the kit\'s with a shape (the lead\'s s2aq)', () => {
    for (const f of FILES) {
      const file = read(f);
      const tiles = new Map<string, string | undefined>();
      const mark = (elements: readonly LayoutElement[], tile?: LayoutElement): void => {
        for (const el of elements) { if (portraitOf(el) !== null) tiles.set(el.name, tile?.part); mark(el.children ?? [], el); }
      };
      mark(file.elements);
      const asCarried = new Map(cuts(file).map((el) => [el.name, el]));
      const laid = boundOf(file);
      for (const [name, was] of asCarried) {
        const el = [...each(laid)].find((e) => e.name === name);
        expect(el, `${f}: ${name}`).toBeDefined();
        const part = tiles.get(name);
        const shaped = part !== undefined && COMMITTED.parts[part]?.well_mask !== undefined;
        // The place as carried, and nothing more than the word that it lies in the well: no part of its own.
        expect(el, `${f}: ${name}`).toEqual(shaped ? { ...was, well: true } : was);
        expect(el!.part, `${f}: ${name}`).toBeUndefined();
      }
    }
  });

  it('keeps every place and every other thing of the file as the binder laid them before', () => {
    for (const f of FILES) {
      const file = read(f);
      const names = new Set(cuts(file).map((el) => el.name));
      const before = [...each(file.elements)].filter((el) => names.has(el.name)).map((el) => JSON.stringify(el.box));
      const after = [...each(boundOf(file))].filter((el) => names.has(el.name)).map((el) => JSON.stringify(el.box));
      expect(after, f).toEqual(before);
    }
  });

  it('changes nothing where the kit holds no portrait (a tree with no pack): the cut stays as carried', () => {
    const file = read(FILES[0]!);
    const elements = structuredClone(file.elements);
    expect(wearPortraits(elements, NO_KIT)).toBeLessThan(cuts(file).length);
    expect(JSON.stringify(elements)).toBe(JSON.stringify(file.elements));
  });
});
