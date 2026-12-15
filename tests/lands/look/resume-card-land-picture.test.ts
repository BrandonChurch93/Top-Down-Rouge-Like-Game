// THE LAND'S PICTURE ON THE RESUME CARD, A MEASURE AND NO LOOK (the look sample's line title.102; the lead's
// word of Dec 10, 2026, 10:44 AM MT, sm31: "Go on with the sample lines").
//
// THE PICK (mine, rule 24, inside the keeping of the sample; no line of the plan): of the lines of
// work/reports/look-sample.md whose proof names no test of the composed page, this one. The stand-in list
// (research/round7/compose/STAND-INS.md, the row `title 102`) names it: "The land's picture on the Resume card |
// `returning_resume`, four shapes | the catalogue's field tile | art owed, not kit". The sample says it is GONE
// from the Title: no file of the Title holds a Resume card, which stands on Main, met after a ride is kept.
//
// WHAT IS MEASURED AND HELD, each needing no eye:
//   1. THE TITLE: no carried file of the Title holds a Resume card.
//   2. MAIN: the carried files of Main that hold the card's picture hold it in the kit's well (a row of the
//      register), and the picture names the first land by the data's own code.
//   3. THE SITE holds a painting of that land: a row of the menus' pictures named by the land's code, its file
//      of the size the row says.
//   4. COMPOSED in its family's own window: what stands in the well for the land's picture is one plate of a plain
//      colour, of no piece of the kit (src/ui/compose.ts: "STAND-IN: a picture is a plain plate; the painted
//      piece is owed"). The measure, held as it stands, so that the clause below cannot pass for a wrong reason:
//      the plate is the stand-in, and it stays under the picture until the picture has come.
//   5. THE CURE, HELD (the keeper's rows O1598 and O2620: "the land's picture on the Resume card and panel is a
//      dark tile"): the painter is told a picture for it, in every file of Main that holds the card's picture.
//
// THE MARK TAKEN OUT (floor reader 7, lent to the screens' app builder, Dec 10, 2026, 11:36 AM MT; the keeper's
// own word in this file, "the owner of the cure takes the mark and the row of tests/tools/skips.list.ts out in
// the sha of the cure: the clause is then a plain test"; the app builder's yes of 11:35 AM MT to the mending of
// the words). Clause 5 stood here as an EXPECTED FAIL, counted over main: there the composer gave an address to
// an item's picture and a mutation's alone and no line of src named the menus' pictures. Over the app
// builder's line the rule of addresses knows the card (src/ui/menu-pictures.ts `menuFilling`, asked by
// src/ui/item-art.ts `artLaid`, which the composer asks at its one line), so the mark itself failed ("Expect
// test to fail"); it is out, the row of the list of skips was never laid, and the words of points 4 and 5 and
// of the printed line are mended to what is measured. Nothing else of the keeper's file is changed.
//
// What is NOT held here: the look; the built page. The card BOUND with a ride kept, on the land the site holds
// and on a land it holds none of, the fetch at the draw and the letting go at a ride's telling are held by
// tests/ui/resume-card-land-bound.test.ts; the Resume panel's picture is printed alone here and held by
// tests/ui/menu-pictures-laid.test.ts.
//
// No number of the game is typed: the land's code, the sizes and the boxes are read by name. No file of the
// kit's or of src is touched by this file.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { levels } from '../../../src/data/index';
import { each, kids } from '../../../src/ui/bind';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { carried, composedOf, FAMILIES } from '../../ui/binders/g2-kit';

/** The test's own patience, not a number of the game: the carried files of three screens are read and Main's composed twice. */
const WALK_MS = 240_000;
/** The look sample's line measured here. */
const LINE = 'title.102';
const TITLE = 'title';
const MAIN = 'main_menu';
const PANEL = 'resume_panel';
/** What the composing tool names the card and its picture (src/ui/binders/resume_panel.ts `LAND_PICTURE`). */
const CARD = 'Resume card';
const CARD_PICTURE = /^Resume card picture, /;
const PANEL_PICTURE = /^saved run picture, /;
/** The menus' pictures of the site, and the name a row of them bears for a land (public/assets/pictures/pack.json `note`: "places by the `name` on its row"). */
const PICTURES_AT = 'public/assets/pictures/';
const NAMED = 'picture.';
/** A count of nothing. */
const NONE = 0;
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);
/** The first land of the data that bears a code: the land of the look sample. */
const LAND = levels.find((land) => land.code !== undefined)!.code!;

/** The card's picture of a file with the well that holds it, or null. */
interface Held { well: LayoutElement; picture: LayoutElement }
function heldIn(file: LayoutFile, named: RegExp): Held | null {
  for (const well of each(file.elements)) {
    const picture = kids(well).find((el) => el.picture !== undefined && named.test(el.name));
    if (picture !== undefined) return { well, picture };
  }
  return null;
}
/** What the composer lays for the picture alone: the items of the file that are not there with the picture taken out. */
function laidFor(file: LayoutFile, named: RegExp): Item[] {
  const bare = structuredClone(file.elements);
  for (const el of each(bare)) if (el.children !== undefined) el.children = el.children.filter((kid) => !(kid.picture !== undefined && named.test(kid.name)));
  const kit = { cut: (part: string): boolean => COMMITTED.parts[part] !== undefined };
  const without = new Map<string, number>();
  for (const item of composedOf(file, bare, kit).items) { const key = JSON.stringify(item); without.set(key, (without.get(key) ?? NONE) + 1); }
  return composedOf(file, file.elements, kit).items.filter((item) => { const key = JSON.stringify(item); const left = without.get(key) ?? NONE; if (left > NONE) { without.set(key, left - 1); return false; } return true; });
}
const artOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.art?.address);
const pieceOf = (item: Item): string | undefined => (item.kind === 'text' ? item.icon?.piece.part : item.piece?.part);

const CARDS = carried(MAIN).flatMap((c) => { const held = heldIn(c.file, CARD_PICTURE); return held === null ? [] : [{ ...c, held }]; });

describe(`the land's picture on the Resume card (the look sample's line ${LINE})`, () => {
  it('the Title: no carried file of the Title holds a Resume card', () => {
    const files = carried(TITLE);
    expect(files.length).toBeGreaterThan(NONE);
    expect(files.filter((c) => [...each(c.file.elements)].some((el) => el.name.includes(CARD))).map((c) => c.name)).toEqual([]);
  }, WALK_MS);

  it('Main: the files that hold the card\'s picture hold it in the kit\'s well, a row of the register, and the picture names the first land by the data\'s own code', () => {
    expect(CARDS.length).toBeGreaterThan(NONE);
    expect(new Set(CARDS.map((c) => c.family)).size, 'every judged window holds the card').toBe(FAMILIES.length);
    const faults: string[] = [];
    for (const c of CARDS) {
      if (c.held.well.part === undefined || COMMITTED.parts[c.held.well.part] === undefined) faults.push(`${c.name}: the picture stands in ${c.held.well.part ?? 'no part'}, no row of the register`);
      if (!c.held.picture.picture!.includes(`/${LAND}.`)) faults.push(`${c.name}: the picture is ${c.held.picture.picture}, not the land ${LAND}`);
    }
    expect(faults).toEqual([]);
  }, WALK_MS);

  it('the site holds a painting of that land: a row of the menus\' pictures named by the land\'s code, its file of the size the row says', () => {
    const pack = JSON.parse(readFileSync(here(`${PICTURES_AT}pack.json`), 'utf8')) as { sheets: { file: string; name: string; width: number; height: number }[] };
    const row = pack.sheets.find((sheet) => sheet.name === `${NAMED}${LAND}`);
    expect(row, `a row named ${NAMED}${LAND}`).toBeDefined();
    expect(existsSync(here(`${PICTURES_AT}${row!.file}`))).toBe(true);
    expect(sizeOf(readFileSync(here(`${PICTURES_AT}${row!.file}`)), row!.file)).toEqual([row!.width, row!.height]);
  }, WALK_MS);

  it('the measure, held as it stands: composed, what stands in the well for the land\'s picture is one plate of a plain colour, of no piece of the kit', () => {
    const lines: string[] = [];
    const faults: string[] = [];
    for (const c of CARDS) {
      const laid = laidFor(c.file, CARD_PICTURE);
      if (laid.length !== [c.held.picture].length) { faults.push(`${c.name}: ${laid.length} items are laid for the picture`); continue; }
      const plate = laid[NONE]!;
      if (plate.kind === 'text' || pieceOf(plate) !== undefined || plate.fill === null) faults.push(`${c.name}: what is laid is no plain plate (${plate.kind}, piece ${pieceOf(plate) ?? 'none'})`);
    }
    for (const family of FAMILIES) lines.push(`${family}: ${CARDS.filter((c) => c.family === family).length} files of Main hold the card's picture`);
    const panels = carried(PANEL).filter((c) => heldIn(c.file, PANEL_PICTURE) !== null);
    const panelArt = panels.filter((c) => laidFor(c.file, PANEL_PICTURE).some((item) => artOf(item) !== undefined)).length;
    const cardArt = CARDS.filter((c) => laidFor(c.file, CARD_PICTURE).some((item) => artOf(item) !== undefined)).length;
    console.log(`THE LOOK SAMPLE, ${LINE}, MEASURED: the land's picture on the Resume card of Main stands on one plain plate in the kit's well in each of ${CARDS.length - faults.length} of ${CARDS.length} files; the painter is told a picture for it in ${cardArt} (held by the clause below).\n${lines.join('\n')}\nPRINTED ALONE, not held: ${panels.length} files of the Resume panel hold the panel's picture of the land, and the painter is told a picture for it in ${panelArt}.`);
    expect(faults).toEqual([]);
  }, WALK_MS);

  // A PLAIN TEST since the cure (the header, THE MARK TAKEN OUT): it stood as an expected fail by the lead's word
  // of Dec 10, 2026, 10:13 AM MT, sm29, and its row of tests/tools/skips.list.ts was never laid.
  it('title.102, the cure held (the keeper\'s rows O2620 and O1598): the painter is told a picture for the land on the Resume card of Main, in every file that holds it', () => {
    expect(CARDS.length).toBeGreaterThan(NONE);
    expect(CARDS.filter((c) => !laidFor(c.file, CARD_PICTURE).some((item) => artOf(item) !== undefined)).map((c) => c.name)).toEqual([]);
    // WHICH picture, and not only that one is told (row O3956): in each file the one address told for the card's
    // picture is the file of the pack's row named by the land's code, as the page asks it: its path under the site's
    // own folder. The line above is green with any address; this one is not.
    const pack = JSON.parse(readFileSync(here(`${PICTURES_AT}pack.json`), 'utf8')) as { sheets: { file: string; name: string }[] };
    const row = pack.sheets.find((sheet) => sheet.name === `${NAMED}${LAND}`);
    expect(row, `a row named ${NAMED}${LAND}`).toBeDefined();
    const asked = PICTURES_AT.slice(PICTURES_AT.indexOf('/') + 1) + row!.file;
    const told = CARDS.map((c) => ({ file: c.name, told: laidFor(c.file, CARD_PICTURE).map(artOf).filter((address) => address !== undefined) }));
    expect(told.filter((c) => JSON.stringify(c.told) !== JSON.stringify([asked]))).toEqual([]);
  }, WALK_MS);
});
