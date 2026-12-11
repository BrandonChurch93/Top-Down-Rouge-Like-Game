// O2800, MY OWN UNKNOWN MADE A TEST AND NO CURE (the keeper's row of rev 258, by the lead's pm200 (j), on the
// app's builder's line; asked of me by the keeper on Dec 10, 2026, 1:40 PM MT): "whether the page's reader finds
// the kit's rows of the land pictures of lands 2 to 8 ... a test alone, a new file under tests, no file of src,
// on one head over main 57b00891: RED where the reader does not find a row, and where it finds all seven say
// MET with the test that shows it. If it cannot be read on main because the rows are on the kit's head alone,
// say on which tree you laid it."
//
// THE TWO HALVES, AND WHERE EACH LIES (read at GitHub, Dec 10, 2026, 1:47 PM MT):
//  - THE READER is src/ui/menu-pictures.ts `menuPicture` of the app's builder: a layout's `art/cache/<id>...`
//    is looked for as the row `picture.<id>`, in the menus' pack first and then in the kit's register
//    (`rowAddress`), at the places it names (`laidWhole`: the saved run's card among them). It is on HIS line
//    (76b8c7ac, files laid, not handed in) and NOT on main 57b00891: no file of src on main names the menus'
//    pictures (tests/lands/look/resume-card-land-picture.test.ts, the look sample's line title.102).
//  - THE ROWS are `picture.<land>` of lands 2 to 8 in the kit's register, on the KIT's head alone
//    (agent/world-kit-lands 4fe860c0; KIT 134) and not on main; the first land's is a row of the menus' pack,
//    which main holds.
// SO ON MAIN IT IS RED BY BOTH HALVES, and it is laid here as an EXPECTED FAIL with its row in the list of
// skips (the lead's word of Dec 10, 2026, 10:13 AM MT, sm29). The clause reads whatever tree it stands on: the
// reader where the tree holds the file (found by a glob, so a tree without it is told so and not broken), the
// rows through the reader's own defaults (the tree's pack and register), and the shipped file each address
// names. When the two lines are joined the clause passes, the expected fail turns red, and whoever joins them
// takes the mark and the row of tests/tools/skips.list.ts out: it is then a plain test and O2800 is MET by it.
// THE MARK TAKEN OUT, O2800 MET (Dec 10, 2026, 7:26 PM MT, the keeper of the look sample, on the lead's sm55,
// over the join of the fifth round, trial/t65-join): the two lines are joined there (the app's builder's reader
// under the scaffold's builder's 137d0104, the kit's rows under the kit's 8d5ac29f), the clause passes and the
// expected fail turned red ("Expect test to fail"; MEASURED by the landing builder on his dry cut 18 and by the
// keeper of the look sample on the closed cut 6bdbadec). The mark and the row of tests/tools/skips.list.ts are
// out: the clause is a plain test, and the row is MET by it: the reader finds the first land's row in the
// menus' pack and the rows of lands 2 to 8 in the kit's register, each naming a file the site holds.
// THE PLACE is the saved run's card (the Resume card of Main, the panel of the saved run and its tiles), where
// the binder puts the ride's own land into the picture (src/ui/binders/resume_panel.ts `LAND_PICTURE`); every
// carried file that holds the place is asked for every land of the data, the land's code put into the picture
// as the binder puts it. The kit's seven rows are cut for that place and for no other (their own `bound`).
//
// WHAT IS NOT HELD: that the composer hands the reader's address to the painter and the painter draws it (the
// line title.102 holds the first for the first land once it is lifted); the other places of a land's picture
// (tests/lands/look/land-pictures-elsewhere-px.test.ts); a browser; the look.
//
// No number of the game is typed: the lands are the data's, the places the carried files', the rows the tree's.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { levels } from '../../../src/data/index';
import { each } from '../../../src/ui/bind';
import { COMMITTED } from '../../../src/ui/kit-register';
import { FAMILIES } from '../../../src/ui/window-rule';
import { layoutsOf, screenFolders } from '../../ui/fit/walk';

/** The time the walk of every carried file may take, in ms. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
const ROW = 'O2800';
/** The place, as the binder of the saved run reads its name (src/ui/binders/resume_panel.ts `LAND_PICTURE`). */
const PLACE = /^(?:tile )?(?:saved run|Resume card) picture, /;
/** A land's picture as a layout names it: the composing's cache, then the land's code. */
const CACHED = 'art/cache/';
const READER_AT = 'src/ui/menu-pictures.ts';
const SITE_AT = 'public/';
const PICTURES_AT = 'public/assets/pictures/';
const NAMED = 'picture.';
const NONE = 0;
const ONE = 1;
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);

/** The lands of the data that bear a code, in the data's order. */
const LANDS: string[] = levels.flatMap((land) => (land.code !== undefined ? [land.code] : []));

/** The reader as the page calls it: an element and the screen of its file; the rows are the tree's own, by the reader's defaults. */
interface Reader { menuPicture(el: { name?: string; picture?: string; crop?: unknown }, register?: undefined, sheets?: undefined, screen?: string): { row: string; address: string | null } | null }
/** Found by a glob: a tree that does not hold the file answers none, and this file still stands. */
const READERS = import.meta.glob<Reader>('../../../src/ui/menu-pictures.ts');

interface Place { screen: string; screenId: string; file: string; family: string; name: string; picture: string; land: string; cropped: boolean }
let made: Place[] | null = null;
function places(): Place[] {
  if (made !== null) return made;
  made = [];
  for (const held of screenFolders().flatMap((folder) => layoutsOf(folder))) {
    if (!Array.isArray(held.file.elements)) continue;
    for (const el of each(held.file.elements)) {
      if (el.picture === undefined || !PLACE.test(el.name) || !el.picture.startsWith(CACHED)) continue;
      const land = LANDS.find((code) => el.picture!.slice(CACHED.length).startsWith(code));
      if (land === undefined) continue;
      made.push({ screen: held.screen, screenId: held.file.screen_id, file: held.name, family: held.file.shape, name: el.name, picture: el.picture, land, cropped: el.crop !== undefined });
    }
  }
  return made;
}
/** The place's picture with another land's code in it, as the binder puts it. */
const bound = (p: Place, land: string): string => `${CACHED}${land}${p.picture.slice(CACHED.length + p.land.length)}`;
const told = <T,>(all: T[]): string => [...new Set(all)].join(', ');

describe(`${ROW}: whether the page's reader finds a row and a shipped file for the picture of every land on the saved run's card`, () => {
  it('the place stands in the carried files of every judged window, names a land of the data, and is cut by no crop; what this tree holds of the two halves is printed', () => {
    const all = places();
    expect(all.length).toBeGreaterThan(NONE);
    for (const family of FAMILIES) expect(all.some((p) => p.family === family), family).toBe(true);
    expect(all.filter((p) => p.cropped).map((p) => `${p.screen}/${p.file}`)).toEqual([]);
    const pack = JSON.parse(readFileSync(here(`${PICTURES_AT}pack.json`), 'utf8')) as { sheets: { name: string }[] };
    const inPack = LANDS.filter((land) => pack.sheets.some((sheet) => sheet.name === `${NAMED}${land}`));
    const inKit = LANDS.filter((land) => COMMITTED.parts[`${NAMED}${land}`] !== undefined);
    const neither = LANDS.filter((land) => !inPack.includes(land) && !inKit.includes(land));
    console.log(`${ROW}, MEASURED on this tree: ${all.length} places of the saved run's card in ${new Set(all.map((p) => `${p.screen}/${p.file}`)).size} carried files of ${told(all.map((p) => p.screen))}, naming ${told(all.map((p) => p.land))}; the reader ${READER_AT} ${Object.keys(READERS).length === NONE ? 'is NOT on this tree' : 'is on this tree'}; a row ${NAMED}<land> stands in the menus' pack for ${inPack.join(', ') || 'none'}, in the kit's register for ${inKit.join(', ') || 'none'}, in neither for ${neither.join(', ') || 'none'}`);
  }, WALK_MS);

  // A PLAIN TEST since the join (the header, THE MARK TAKEN OUT): it stood as an expected fail by the lead's word
  // of Dec 10, 2026, 10:13 AM MT, sm29, with a row in the list of skips, until the app's builder's reader and the
  // kit's rows lay in one tree.
  it('O2800, MET (the reader src/ui/menu-pictures.ts of the app builder\'s line and the rows picture.<land> of lands 2 to 8 of the kit builder\'s, joined): the page\'s reader finds, on the saved run\'s card, a row and a shipped file for the picture of every land of the data', async () => {
    const loaders = Object.values(READERS);
    expect(loaders.length, `the tree holds ${READER_AT}`).toBe(ONE);
    const reader = await loaders[NONE]!();
    const all = places();
    expect(all.length).toBeGreaterThan(NONE);
    const faults = new Set<string>();
    const found = new Map<string, Set<string>>();
    for (const p of all) for (const land of LANDS) {
      const read = reader.menuPicture({ name: p.name, picture: bound(p, land) }, undefined, undefined, p.screenId);
      if (read === null) { faults.add(`${land}: no place of the reader ("${PLACE.exec(p.name)![NONE]!}" of ${p.screen})`); continue; }
      if (read.address === null) { faults.add(`${land}: the row ${read.row} is held by no pack and no register of this tree`); continue; }
      if (!existsSync(here(`${SITE_AT}${read.address}`))) { faults.add(`${land}: the row ${read.row} names ${read.address}, no file of the site`); continue; }
      const [w, h] = sizeOf(readFileSync(here(`${SITE_AT}${read.address}`)), read.address);
      found.set(land, (found.get(land) ?? new Set()).add(`${read.row} at ${read.address}, ${w} x ${h} px`));
    }
    console.log(`${ROW}, MEASURED on this tree, the reader asked in ${all.length} places for each of ${LANDS.length} lands:\n${LANDS.map((land) => `${land}: ${found.has(land) ? [...found.get(land)!].join('; ') : 'NOT FOUND'}`).join('\n')}\nfaults: ${faults.size === NONE ? 'none' : [...faults].join(' | ')}`);
    expect([...faults]).toEqual([]);
    expect([...found.keys()]).toEqual(LANDS);
  }, WALK_MS);
});
