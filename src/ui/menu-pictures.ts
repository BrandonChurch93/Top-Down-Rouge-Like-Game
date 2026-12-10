// THE PICTURES OF THE MENUS (work/OWED.md rows O1501, O2114, O1502): the knight on the Loadout's plinth and as
// the knight's marker of the Land view and the World Map, each mount on its tile of the Stable, and the head of
// each on a tile that cuts it. A layout names such a picture as the planning cached it, `art/cache/<id>.webp`
// (or a larger cut of it, `<id>_1280.webp`), a file the site does not hold. The site holds the picture under a
// row's name instead, in one of two places, and this file is the seam between the two namings:
//   the menus' pack (public/assets/pictures/pack.json, `note`: "single pictures a screen of the menus places by
//     the `name` on its row of `sheets[]`"; pipeline/art/PACK.md l.540), its rows `picture.<id>`;
//   the kit's register (public/assets/ui/kit/register.json, `parts`; pipeline/art/ui_kit.mjs l.363: "`picture.<id>`
//     stands where an element lays the body whole (no `crop`)", l.367: "`portrait.<id>` where an element lays it
//     with a `crop`").
// The id is the layout's own (the name of its picture's file); the row is looked for by its name in the pack and
// then in the register; no id is typed here and no address is made up: a row that neither holds has none.
//
// WHERE: a body laid whole is drawn at the places named below alone, by the names the carried layouts give them.
// The same picture is named at other places that are none of the menus' (the composed files lay the ride's own
// figure as `rider on the Destrier` on the screens over a ride, with the mount's picture): those stay as they
// are, for over a ride no painting of the menus is laid and none is loaded (the kit's ruling; pipeline/art/
// ui_kit.mjs l.370: "THE BODY IS OFFERED FOR THE STABLE ALONE ... Mount won is a screen over the ride").
// NOT BUILT HERE: the Stable's large well (`mount art <id>`): Mount won names its figure the same and an element
// does not say which screen it is on; it waits for the composer to tell the screen. A place that cuts its
// picture is answered here, but the composer lays a picture only whole in its box (src/ui/compose.ts
// `FIT_WHOLE`), so the Loadout's tiles stay plates until it lays one that fills its box.
//
// WORKING LOOKS: the kit's rows say `not approved` and the pack's recipe says of the knight "working pick, not
// approved" (assets-src/pictures/recipe.json). Nothing here is a finished look.
import { COMMITTED, addressOf } from './kit-register';
import type { KitRegister } from './kit-register';

/** The folder a layout names a picture in, and the kind of file (research/round7/compose/SCHEMA.md l.227). */
const COMPOSED_AT = 'art/cache/';
const KIND = '.webp';
/** The tail of a larger cut of a picture (research/round7/compose/dk/art.py l.39: "f'{pid}_{max_px}.webp'"). */
const CUT = /_\d+$/;

/** Where the built site keeps the menus' pack, from the page (pipeline/art/PACK.md l.540). */
export const PICTURES_AT = 'assets/pictures/';
/** The heads of the rows' names: a body whole, and its head for a place that cuts it (pipeline/art/ui_kit.mjs l.363, l.367). */
export const WHOLE_ROW = 'picture.';
export const CUT_ROW = 'portrait.';

/** A row of the menus' pack: its name and its file. */
export interface MenuSheet { name: string; file: string }
const isSheet = (row: unknown): row is MenuSheet =>
  typeof row === 'object' && row !== null && typeof (row as MenuSheet).name === 'string' && typeof (row as MenuSheet).file === 'string';
/** The rows of a pack's `sheets[]` that name a file; none where the pack is not there or is no pack. */
export function readSheets(raw: unknown): MenuSheet[] {
  const rows = typeof raw === 'object' && raw !== null ? (raw as { sheets?: unknown }).sheets : undefined;
  return Array.isArray(rows) ? rows.filter(isSheet).map(({ name, file }) => ({ name, file })) : [];
}

// Read at build time: nothing is loaded from this path by the page. The pattern is relative to this file.
const found = import.meta.glob<unknown>('../../public/assets/pictures/pack.json', { import: 'default', eager: true });
/** The rows of the menus' pack committed in the tree (none where the tree has no pack). */
export const MENU_SHEETS: readonly MenuSheet[] = readSheets(Object.values(found)[0]);

/**
 * The places where a body is laid whole, by the names the carried layouts give them (READ on the files):
 * the Loadout's plinth (O1501: the figure `preview rider, mount and weapon`; game-plan/SCREENS-menus.md l.318:
 * "round stone preview plinth"); the knight's marker (O2114; game-plan/SCREENS-menus.md l.500: "with the knight
 * behind and above the open level's seal (LR502)"; l.499: "The little knight marker is drawn"); a tile of the
 * Stable (pipeline/art/ui_kit.mjs `STALL`: "a tile `tile ...`").
 * PICK (game-plan/SCREENS-menus.md l.499): the marker is one name on the Land view and on the World Map, and
 * both are told; the row O2114 names the Land view alone.
 */
const PLINTH = 'preview rider, mount and weapon';
const MARKER = 'knight marker';
const TILE = 'tile ';
const laidWhole = (name: string): boolean => name === PLINTH || name.startsWith(MARKER) || name.startsWith(TILE);

/** The address of a row's file by the row's name: the menus' pack first, then the kit; null where neither holds it. */
function rowAddress(row: string, register: KitRegister, sheets: readonly MenuSheet[]): string | null {
  const sheet = sheets.find((one) => one.name === row);
  if (sheet !== undefined) return PICTURES_AT + sheet.file;
  const part = Object.hasOwn(register.parts, row) ? register.parts[row] : undefined;
  return part === undefined ? null : addressOf(part.file);
}

/** A place of the menus' pictures: the name of the row it reads, and the address of that row's file, or null where no pack holds the row. */
export interface MenuPicture { row: string; address: string | null }

/**
 * The picture of the menus an element shows, or null where the element is no place of one.
 * A body laid whole at a named place reads `picture.<id>`; where neither the pack nor the register holds that
 * row the answer names the row with no address: the place stays its plate, and what it lacks is told by name.
 * A place that cuts its picture reads `portrait.<id>`, which is that cut made as a picture of its own (so it
 * is shown whole and the crop is not applied, as a mutation's cue is: src/ui/item-art.ts); such a place is
 * known by its row alone (pipeline/art/ui_kit.mjs `placedAt`: by the picture and its `crop`, not by a name), so
 * a cut picture with no such row is no place of these.
 */
export function menuPicture(el: { name?: string; picture?: string; crop?: unknown }, register: KitRegister = COMMITTED, sheets: readonly MenuSheet[] = MENU_SHEETS): MenuPicture | null {
  if (el.picture === undefined || !el.picture.startsWith(COMPOSED_AT) || !el.picture.endsWith(KIND)) return null;
  const id = el.picture.slice(COMPOSED_AT.length, el.picture.length - KIND.length).replace(CUT, '');
  if (el.crop !== undefined) {
    const address = rowAddress(CUT_ROW + id, register, sheets);
    return address === null ? null : { row: CUT_ROW + id, address };
  }
  if (el.name === undefined || !laidWhole(el.name)) return null;
  return { row: WHOLE_ROW + id, address: rowAddress(WHOLE_ROW + id, register, sheets) };
}
