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
// then in the register. Mount won uses the world map's grounds instead of the small Resume card rows.
//
// WHERE: a body laid whole is drawn at the places named below alone, by the names the carried layouts give them.
// The same picture is named at other places that are none of the menus' (the composed files lay the ride's own
// figure as `rider on the Destrier` on the screens over a ride, with the mount's picture): those stay as they
// are, for over a ride no body of the menus is laid and none is loaded (the kit's ruling; pipeline/art/
// ui_kit.mjs l.370: "THE BODY IS OFFERED FOR THE STABLE ALONE ... Mount won is a screen over the ride").
// ONE PAINTING OF THE MENUS IS LAID OVER A RIDE: the land's, as the ground of Mount won, on whichever road the
// screen is opened (`WON_GROUND`, `wonGround`; the lead's ruling of Dec 10, 2026, 10:44 AM MT, O2591).
// The Stable's large well names its figure `mount art <id>`, as the screen of the mount won names its own; the two
// are told apart by the screen the file says it is of (`screen_id`), which the composer hands on.
//
// A PICTURE THAT FILLS ITS BOX (rows O1503, O1598, and the Loadout's half of O1502): the Land view's ground, the
// saved run's land on the Resume card and on its panel, the rider's tile and the mounts' tiles of the Loadout.
// A layout lays these with the fit `cover` (research/round7/compose/SCHEMA.md l.95: "`cover` (default: fills
// the box, keeps its shape, crops)"). `artLaid` of src/ui/item-art.ts answers the row's file with the fit the element asks, and the
// painter lays it by `src/ui/art-fill.ts`.
// THE SPOT THAT STAYS IN VIEW (row O2806; research/round7/compose/SCHEMA.md l.96: "`anchor` | for `cover`: which
// spot stays in view, as `[fx, fy]` from 0 to 1 (default `[0.5, 0.5]`)"): an element's `anchor` is read here
// (`spotOf`), handed on by `artLaid` with the picture that fills its box, and kept by `fillOf` of
// src/ui/art-fill.ts. No place of the menus' pictures names one today: the carried files name it on the foe
// tiles of the Bestiary alone, which are no place of these (tests/ui/art-fill-anchor.test.ts prints both).
// NOT BUILT HERE: `stretch`.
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

/** Resume paintings outside the kit. The kit already holds its own land thumbnails for Main. */
export function resumeSheet(land: string): string | null {
  return rowAddress(WHOLE_ROW + land, null, MENU_SHEETS);
}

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
/**
 * The places known by their screen as well as their name (READ on the files; the screen is the file's own
 * `screen_id`): the Land view's ground (O1503: every carried file of the Land view "names as its first thing
 * `backdrop (painted art)`"; game-plan/SCREENS-menus.md l.186: "Sunlit stream, bridge, old arches, grass and
 * flower banks"), and the Stable's large well (pipeline/art/ui_kit.mjs `STALL`: "the large well `mount art
 * ...`"; l.370: "THE BODY IS OFFERED FOR THE STABLE ALONE"). The screen of the mount won names its figure as
 * the Stable's well does and is told none for it (the mount's half of O2591: no cut body there; it waits on the
 * reveal painting of the mount, O2616). Its ground, `scene: land painting <land>`, IS told the land's picture
 * where a pack holds the land's row (O2591, the land's half; the lead's ruling of Dec 10, 2026, 10:44 AM MT:
 * "the note of its own files names the painting of the land as the stand-in there, so that half holds: Mount
 * won draws the picture of the land where the site holds one (LA1 today) ...; where the site holds none, or it
 * has not come, the stand-in stays"; the files' note: "STAND-IN: the land's painting, until the reveal painting
 * of this mount lands").
 * ON THE ROAD OF THE FIRST REVEAL the ride is still on hand, and the composer leaves out a ground that bleeds
 * and holds a picture over a ride (src/ui/compose.ts, `overScene`): this one ground it lays there too
 * (`wonGround` below; tests/ui/mount-won-land-picture.test.ts, 2b), for the ruling names the screen and not
 * the road it is opened by.
 */
const GROUND = { screen: 'land_view', name: 'backdrop (painted art)' } as const;
const WELL = { screen: 'UI76', head: 'mount art ' } as const;
const WON_GROUND = { screen: 'UI81', head: 'scene: land painting ' } as const;
// The reward binder requests one whole painting on demand. The Stable's kit pieces
// have already been released by the time the lord falls.
export const WON_MOUNT = 'mount reveal ';
/**
 * The saved run's land on the Resume card and on the panel of the saved run (O1598; src/ui/binders/
 * resume_panel.ts `LAND_PICTURE` puts the saved run's own land in the picture's name): by the names the carried
 * files give it.
 */
const CARD = /^(?:saved run|Resume card) picture, /;
const laidWhole = (name: string, screen: string | undefined): boolean =>
  name === PLINTH || name.startsWith(MARKER) || name.startsWith(TILE) || CARD.test(name)
  || (screen === GROUND.screen && name === GROUND.name) || (screen === WELL.screen && name.startsWith(WELL.head))
  || (screen === WON_GROUND.screen && (name.startsWith(WON_GROUND.head) || name.startsWith(WON_MOUNT)));

/**
 * The address of a row's file by the row's name: the menus' pack first, then the kit; null where neither holds it.
 * With no register given the pack alone is read (`WON_GROUND` below).
 */
function rowAddress(row: string, register: KitRegister | null, sheets: readonly MenuSheet[]): string | null {
  const sheet = sheets.find((one) => one.name === row);
  if (sheet !== undefined) return PICTURES_AT + sheet.file;
  const part = register !== null && Object.hasOwn(register.parts, row) ? register.parts[row] : undefined;
  return part === undefined ? null : addressOf(part.file);
}
/**
 * Use the menu painting first, then the map's single land painting (no road, flags or fog layers).
 * The kit's LA2–LA8 pictures are thumbnails for the Resume card, not full-screen art.
 * NOT BUILT: the wider rule, that the kit answers a place only on a screen its row's `awaited_by` names. The
 * rows name a screen by its folder and the composer hands on the file's `screen_id`, which is not always that
 * name and is one for several folders; tests/ui/menu-pictures-fill.test.ts holds the wider rule on every
 * carried file.
 */
const isWonGround = (name: string, screen: string | undefined): boolean => screen === WON_GROUND.screen && name.startsWith(WON_GROUND.head);

/** A place of the menus' pictures: the name of the row it reads, and the address of that row's file, or null where no pack holds the row. */
export interface MenuPicture { row: string; address: string | null }

/**
 * The picture of the menus an element shows, or null where the element is no place of one.
 * A body laid whole at a named place reads `picture.<id>`; where neither the pack nor the register holds that
 * row the answer names the row with no address: the place stays its plate, and what it lacks is told by name.
 * A place that cuts its picture reads `portrait.<id>`, which is that cut made as a picture of its own (so it
 * is shown whole and the crop is not applied, as a mutation's cue is: src/ui/item-art.ts); such a place is
 * known by its row alone (pipeline/art/ui_kit.mjs `placedAt`: by the picture and its `crop`, not by a name), so
 * a cut picture with no such row is no place of these. `screen` is the `screen_id` of the element's file, by
 * which three places are known (`GROUND`, `WELL`, `WON_GROUND`); with none given they are no places.
 */
export function menuPicture(el: { name?: string; picture?: string; crop?: unknown }, register: KitRegister = COMMITTED, sheets: readonly MenuSheet[] = MENU_SHEETS, screen?: string): MenuPicture | null {
  if (el.picture === undefined || !el.picture.startsWith(COMPOSED_AT) || !el.picture.endsWith(KIND)) return null;
  const id = el.picture.slice(COMPOSED_AT.length, el.picture.length - KIND.length).replace(CUT, '');
  if (el.crop !== undefined) {
    const address = rowAddress(CUT_ROW + id, register, sheets);
    return address === null ? null : { row: CUT_ROW + id, address };
  }
  // The Bestiary's land header uses the same paintings as the Resume card.
  // Its name starts with the selected land, not a fixed tile prefix.
  const landHeader = screen === 'codex_bestiary' && /^LA[1-8]$/.test(id) && el.name?.endsWith(' painting picture');
  if (el.name === undefined || (!landHeader && !laidWhole(el.name, screen))) return null;
  const row = WHOLE_ROW + id;
  if (!isWonGround(el.name, screen)) return { row, address: rowAddress(row, register, sheets) };
  const mapGround = /^LA[2-8]$/.test(id) ? `assets/ui/world-map/ground.land${id.slice(2)}.webp` : null;
  return { row, address: rowAddress(row, null, sheets) ?? mapGround };
}

/** The two fits a picture of these is laid by (research/round7/compose/SCHEMA.md l.95): whole in its box, or filling it. */
export const FIT_WHOLE = 'contain';
export const FIT_FILLS = 'cover';
export type PictureFit = typeof FIT_WHOLE | typeof FIT_FILLS;
/** The fit an element asks: its own word, or the default where it says none (SCHEMA.md l.95: "`cover` (default"); null for any other word. */
export function fitOf(el: { fit?: string }): PictureFit | null {
  const fit = el.fit ?? FIT_FILLS;
  return fit === FIT_WHOLE || fit === FIT_FILLS ? fit : null;
}

/** The spot of a picture that stays in view where the picture fills its box: its shares across and down (SCHEMA.md l.96). */
export type PictureSpot = readonly [number, number];
/** The ends of the range a share lies in (SCHEMA.md l.96: "from 0 to 1"). */
const [SPOT_FROM, SPOT_TO] = [0, 1];
const isShare = (n: unknown): n is number => typeof n === 'number' && n >= SPOT_FROM && n <= SPOT_TO;
/**
 * The spot a word names (an element's `anchor`), or null where it is none of the schema's: two shares, each
 * inside the range. PICK (research/round7/compose/SCHEMA.md l.96, which names the range and the default and
 * says nothing of a word outside them; no carried file holds such a word, tests/ui/art-fill-anchor.test.ts):
 * a word that is no spot is not guessed at and not pulled into the range: the default stands (the middle,
 * src/ui/art-fill.ts). TO UNDO: answer the word's two numbers held to the range's ends here.
 */
export function spotOf(word: unknown): PictureSpot | null {
  if (!Array.isArray(word)) return null;
  const [across, down, ...more] = word as unknown[];
  return more.length === 0 && isShare(across) && isShare(down) ? [across, down] : null;
}

/**
 * The picture of the menus an element lays so that it FILLS its box, as its file's address, or null where the
 * element is no such place, asks another fit, or no pack holds its row (it stays the plate). A place that cuts
 * its picture is told the portrait's file, which is that cut made as a picture of its own: it fills the box in
 * the cut's stead and the layout's `crop`, counted in the planning's own file, is not applied.
 */
export function menuFilling(el: { name?: string; picture?: string; crop?: unknown; fit?: string }, screen?: string, register: KitRegister = COMMITTED, sheets: readonly MenuSheet[] = MENU_SHEETS): string | null {
  return fitOf(el) === FIT_FILLS ? menuPicture(el, register, sheets, screen)?.address ?? null : null;
}

/**
 * True where the element is the ground of Mount won and the site holds its land's picture: the one ground that
 * bleeds and holds a picture which the composer lays OVER A RIDE as well (src/ui/compose.ts, `overScene`), so
 * that the land is drawn on the road of the first reveal as it is from Main. Where no pack holds the land's
 * row the answer is false and the ground is left out over a ride as every other is: what stood there stays.
 * `screen` is the `screen_id` of the element's file.
 */
export function wonGround(el: { name?: string; picture?: string; crop?: unknown; fit?: string }, screen?: string, register: KitRegister = COMMITTED, sheets: readonly MenuSheet[] = MENU_SHEETS): boolean {
  return el.name !== undefined && isWonGround(el.name, screen) && menuFilling(el, screen, register, sheets) !== null;
}
