// THE PAGE'S LIST OF STAND-INS SAYS WHAT THE PAGE SHOWS (the lead's order of Dec 5, 2026, 8:19 AM MT, found by the
// captures' builder on trial/t47b): "the general row's words made true of the page as it is; ONE ROW A PLACE for
// every picture that is owed and drawn as a plain plate, made from what compose lays (not typed by hand), so that
// a place that gets its picture leaves the list by itself." The places the order names: "the World Map's land
// pictures, the Resume card's land picture, the Land view's lane, the Loadout's plinth and tiles".
//
// The rows are made in src/app/stand-in-rows.ts from the composed screen; the page gives them in
// window.game.standIns().screens (src/app/game.ts), which tests/app/page-check.mjs reads on the built page.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { KIT_ROW, kitRow, nameOfPiece, partsOf, PICTURE_ROW, pictureRows } from '../../src/app/stand-in-rows';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, rowOf } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { layoutsOf, screenFolders } from '../ui/fit/walk';
import { makeCore, WINDOW_NAMES } from './helpers';

const FAMILY = /_(computer|ipad|sideways_phone|upright_phone)(_t\d+)?\.json$/;
const cut = (part: string): boolean => COMMITTED.parts[part] !== undefined;
const has = (piece: Piece): boolean => rowOf(COMMITTED, piece) !== null;
/** A carried file composed as the page composes a menu's screen (no ride under it), in the window of its family. */
const lays = new Map(WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object').map((name) => { const lay = makeCore(name).layout(); return [lay.family as string, lay] as const; }));
function composedOf(file: LayoutFile, with_: (part: string) => boolean = cut): Composed {
  const lay = lays.get(file.shape)!;
  return compose(file, lay, { overScene: false, words, nameOf, deviceScale: 1, cut: with_ });
}
/**
 * The pictures of a file that are owed, read off the file by this test's own walk: an element in sight (it and
 * everything over it not hidden) that names a picture and no part of the kit, and whose picture is not an item's
 * own file laid whole (src/ui/item-art.ts: the painter draws that one).
 */
function owedIn(file: LayoutFile): string[] {
  const out: string[] = [];
  const walk = (el: LayoutElement): void => {
    if (el.hidden === true) return;
    if (el.picture !== undefined && el.part === undefined && !(el.fit === 'contain' && el.crop === undefined && itemOf(el.picture) !== null)) out.push(el.name);
    for (const kid of el.children ?? []) walk(kid);
  };
  for (const el of file.elements) walk(el);
  return out;
}
const placeOf = (row: { id: string }): string => row.id.slice(row.id.indexOf('/', PICTURE_ROW.length + 1) + 1).replace(/ #\d+$/, '');
const sorted = (list: readonly string[]): string[] => [...list].sort();

describe('the page\'s list of stand-ins: one row a place for every picture that is owed', () => {
  it('in every carried file of every screen the rows are the owed pictures of the file, one row a place, each with an id of its own', () => {
    let files = 0, rows = 0;
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        if (!FAMILY.test(held.name)) continue;
        files += 1;
        const made = pictureRows({ id: screen, moment: held.name.replace(FAMILY, '') }, composedOf(held.file));
        expect(sorted(made.map(placeOf)), `${screen}/${held.name}`).toEqual(sorted(owedIn(held.file)));
        expect(new Set(made.map((row) => row.id)).size, `${screen}/${held.name}: ids`).toBe(made.length);
        for (const row of made) {
          expect(row.id.startsWith(`${PICTURE_ROW}/${screen}/`), row.id).toBe(true);
          expect(row.what.includes(placeOf(row)) && row.endsWhen.length > 0, row.id).toBe(true);
        }
        rows += made.length;
      }
    }
    expect(files).toBeGreaterThan(screenFolders().length);
    expect(rows).toBeGreaterThan(0);
    console.log(`stand-in rows: ${rows} rows of owed pictures in ${files} carried files of ${screenFolders().length} screens`);
  }, READS_FILES_MS);

  it.each([
    ['world_map', /^realm ground /, 'the World Map\'s land pictures'],
    ['main_menu', /^Resume card picture/, 'the Resume card\'s land picture'],
    ['land_view', /^backdrop /, 'the Land view\'s lane'],
    ['loadout', /^preview rider, mount and weapon/, 'the Loadout\'s plinth'],
    ['loadout', / picture$/, 'the Loadout\'s tiles'],
  ] as [string, RegExp, string][])('%s holds a row for %s (%s)', (screen, name) => {
    const hit = layoutsOf(screen).filter((held) => FAMILY.test(held.name)).flatMap((held) => pictureRows({ id: screen, moment: held.name.replace(FAMILY, '') }, composedOf(held.file)).filter((row) => name.test(placeOf(row))));
    expect(hit.length).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('a place that gets its picture leaves the list by itself: the same file with one owed place given a part of the kit holds every row but that one', () => {
    const part = Object.keys(COMMITTED.parts)[0]!;
    let tried = 0;
    for (const screen of ['world_map', 'land_view', 'loadout', 'title']) {
      const held = layoutsOf(screen).find((h) => FAMILY.test(h.name) && owedIn(h.file).length > 0)!;
      const at = { id: screen, moment: held.name.replace(FAMILY, '') };
      const before = pictureRows(at, composedOf(held.file)).map(placeOf);
      const file = structuredClone(held.file);
      const first = ((): LayoutElement => {
        const walk = (els: LayoutElement[]): LayoutElement | null => { for (const el of els) { if (el.hidden === true) continue; if (el.picture !== undefined && el.part === undefined && before.includes(el.name)) return el; const kid = walk(el.children ?? []); if (kid !== null) return kid; } return null; };
        return walk(file.elements)!;
      })();
      first.part = part;
      const after = pictureRows(at, composedOf(file)).map(placeOf);
      const gone = [...before];
      gone.splice(gone.indexOf(first.name), 1);
      expect(sorted(after), `${screen}/${held.name}: ${first.name}`).toEqual(sorted(gone));
      tried += 1;
    }
    expect(tried).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('no screen composed: no row', () => {
    expect(pictureRows({ id: 'title', moment: null }, null)).toEqual([]);
    expect(kitRow(null, has)).toBeNull();
  }, READS_FILES_MS);
});

describe('the page\'s list of stand-ins: the general row of the kit says what the screen shows', () => {
  it('the row names the parts of the composed screen the kit has no picture for (rowOf, the painter\'s rule), each once, and no other; a screen whose every part has its picture has no such row', () => {
    let withRow = 0, without = 0;
    const all = new Set<string>();
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        if (!FAMILY.test(held.name)) continue;
        const made = composedOf(held.file);
        const parts = partsOf(made);
        expect(new Set(parts.map(nameOfPiece)).size, held.name).toBe(parts.length);
        const uncut = parts.filter((p) => !has(p)).map(nameOfPiece);
        for (const p of uncut) all.add(p);
        const row = kitRow(made, has);
        if (uncut.length === 0) { expect(row, `${screen}/${held.name}`).toBeNull(); without += 1; continue; }
        withRow += 1;
        expect(row!.id).toBe(KIT_ROW);
        const named = row!.what.slice(row!.what.lastIndexOf(': ') + 2, -1).split(', ');
        expect(sorted(named), `${screen}/${held.name}`).toEqual(sorted(uncut));
        // The words of the time before the kit was cut are gone.
        expect(/[Ee]very part of the kit|every picture is a plain plate/.test(row!.what)).toBe(false);
      }
    }
    console.log(`stand-in rows: the parts the kit has no picture for, over every carried file: ${[...all].sort().join(', ')}`);
    console.log(`stand-in rows: the general row of the kit stands on ${withRow} carried files and on ${without} it does not (every part has its picture)`);
    expect(withRow + without).toBeGreaterThan(0);
  }, READS_FILES_MS);

  it('with a kit that has every part there is no row; with a kit that has none the row names every part', () => {
    const held = layoutsOf('title').find((h) => FAMILY.test(h.name))!;
    expect(kitRow(composedOf(held.file, () => true), () => true)).toBeNull();
    const none = composedOf(held.file, () => false);
    const row = kitRow(none, () => false)!;
    expect(partsOf(none).length).toBeGreaterThan(0);
    for (const p of partsOf(none)) expect(row.what.includes(nameOfPiece(p)), p.part).toBe(true);
  }, READS_FILES_MS);
});
