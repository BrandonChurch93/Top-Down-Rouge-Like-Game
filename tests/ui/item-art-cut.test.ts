// The larger cut of an item's picture (the lead's finding of 9:09 AM MT, Dec 5, 2026: on the iPad and the
// upright phone the new card's well of evolution_m3 and fusion_m3 stands empty in the game's own stills, while the
// wide window and the sideways phone draw the weapon). SEEN: where a picture's box asks more than the first cut
// holds, the composing names a larger cut of the same piece by a tail of its side (research/round7/compose/dk/
// art.py l.39: "f'{pid}.webp') if max_px == 640 else ... f'{pid}_{max_px}.webp'"); the site keeps one file an
// item (pipeline/art/PACK.md, "The single pictures": "`public/assets/items/<id>.webp`"). Held here: such a
// name is its item's, the composer tells the painter the item's own file for it, and a binder that shows another
// item there names that item's picture. Every name and place is read from the committed files; none is typed.
import './fit/limit-files';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import { ITEM_IDS, composedPicture, itemAddress, itemOf, showItem } from '../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const ROOT = process.cwd();
const SITE = 'public';
const LAYOUTS = 'src/ui/layouts';
/** A picture's name in a composed file: its folder, the piece, the tail of a larger cut where it has one, its kind. */
const NAMED = /^(.*\/)([^/]+?)(_\d+)?(\.[^./]+)$/;
/** The fit of a single picture: whole in its box (research/round7/compose/SCHEMA.md l.95). */
const WHOLE = 'contain';

interface Place { path: string; family: Family; file: LayoutFile; el: LayoutElement; id: string }

/** Every place of the committed files whose picture is a larger cut of an item's. */
function cuts(): Place[] {
  const out: Place[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) { walk(path); continue; }
      if (!name.endsWith('.json')) continue;
      const file = JSON.parse(readFileSync(path, 'utf8')) as LayoutFile & { shape?: string };
      if (!Array.isArray(file.elements)) continue;
      const family = FAMILIES.find((f) => f === file.shape);
      if (family === undefined) continue;
      const go = (el: LayoutElement): void => {
        const cut = el.picture === undefined ? null : NAMED.exec(el.picture);
        if (cut !== null && cut[3] !== undefined && ITEM_IDS.has(cut[2]!)) out.push({ path, family, file, el, id: cut[2]! });
        for (const kid of el.children ?? []) go(kid);
      };
      for (const el of file.elements) go(el);
    }
  };
  walk(resolve(ROOT, LAYOUTS));
  return out;
}

function composedOf(file: LayoutFile, family: Family, scroll?: Record<string, number>) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale, ...(scroll === undefined ? {} : { scroll }) });
}
/**
 * Every item the page draws of a file, at rest and with each of its windows moved to its end: a picture that
 * stands past a window that scrolls (the third card of the choice of many changes, LEAD-RULINGS.md LR360: "whole
 * cards with one cut card to show there is more") is drawn when the player comes to it, and is told then.
 */
function drawnOf(file: LayoutFile, family: Family) {
  const rest = composedOf(file, family);
  const ends = Object.fromEntries(rest.scrolls.map((list) => [list.name, list.over]));
  return rest.scrolls.length === 0 ? rest.items : [...rest.items, ...composedOf(file, family, ends).items];
}

describe('the larger cut of an item\'s picture', () => {
  const places = cuts();

  it('the committed files name some, each whole in its box, and each has its item\'s one file in the site', () => {
    expect(places.length).toBeGreaterThan(0);
    for (const { path, el, id } of places) {
      expect(el.fit, `${path} ${el.name}`).toBe(WHOLE);
      expect(existsSync(resolve(ROOT, SITE, itemAddress(id))), itemAddress(id)).toBe(true);
    }
    const screens = [...new Set(places.map((p) => p.path.slice(resolve(ROOT, LAYOUTS).length + 1)))].sort();
    console.log(`item-art-cut: ${places.length} places in ${screens.length} files of ${[...new Set(places.map((p) => p.id))].sort().join(', ')}: ${screens.join(' ')}`);
  });

  it('each is told as its item', () => {
    for (const { path, el, id } of places) expect(itemOf(el.picture!), `${path} ${el.name}`).toBe(id);
  });

  it('the composer tells the painter the item\'s own file for each, in every file that holds one', () => {
    const files = new Map<string, Place[]>();
    for (const place of places) files.set(place.path, [...(files.get(place.path) ?? []), place]);
    expect(files.size).toBeGreaterThan(0);
    for (const [path, held] of files) {
      const { file, family } = held[0]!;
      const told = drawnOf(file, family).flatMap((item) => (item.kind !== 'text' && item.art !== undefined ? [item.art.address] : []));
      for (const id of new Set(held.map((p) => p.id))) {
        const shown = held.filter((p) => p.id === id && p.el.hidden !== true).length;
        expect(told.filter((address) => address === itemAddress(id)).length, `${path} ${id}`).toBeGreaterThanOrEqual(shown);
      }
    }
  });

  it('RED CONTROL: a tail that is no cut\'s, and a cut of no item, are no item\'s', () => {
    const { el, id } = places[0]!;
    const tail = NAMED.exec(el.picture!)![3]!;
    expect(itemOf(composedPicture(`${id}${tail}${tail.replace(/\d/g, 'x')}`))).toBeNull();
    expect(itemOf(composedPicture(`${id}_of_no_item${tail}`))).toBeNull();
    expect(itemOf(composedPicture(`${id}${tail}`).replace('cache/', ''))).toBeNull();
  });

  it('a binder that shows another item there names that item\'s picture, and it is that item\'s', () => {
    const { el } = places[0]!;
    const other = [...ITEM_IDS].find((id) => id !== places[0]!.id)!;
    const copy: LayoutElement = { ...el };
    showItem(copy, other);
    expect(itemOf(copy.picture!)).toBe(other);
  });
});
