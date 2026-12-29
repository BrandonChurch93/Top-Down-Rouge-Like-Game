// THE TITLE'S PAINTING AND ITS RIDER, LAID BY THE GAME (kit/REQUESTS.md R132, the app's half; the lead's order of
// Dec 5, 2026, 3:24 AM MT: "the Title draws its window's painting under the lettering and the rider layer by a
// line of the game, at the plan's box (SCREENS-menus.md l.86, l.116, l.624), ART OWED gone where a painting
// stands"; 3:29 AM MT: "the Title must still say what it is (the lettering and the rider are stand-ins until
// Brandon's word)").
//
// The carried layouts of the Title, the Main menu, the Resume panel, the save's notices and the Abandon prompt
// hold the painting as a placeholder named by its window's size in px, one name a family, with the words of the
// owed painting on it, and the rider as a layer over it (the kit's own record, pipeline/art/ui_kit.mjs
// `TITLE_STOOD_FOR`: "for the binder that will lay them (R132)"). Each stands for a row of the kit: the painting
// for the row of its family, the layer for the rider's. Where the kit's register holds the row, the placeholder
// becomes that part in the placeholder's own box and its placeholder look and words go; the layer becomes the
// rider's part in the layer's own box. The Title's lettering uses its recorded cut inside the word box (KIT 164).
// The crest and controls stay as composed. Where the register lacks a row the file keeps its original layer.
// It is the form of the Defeat's art (src/ui/binders/results.ts `ART_OF`), in one place for the five screens.
//
// The painter lays a part that is one picture whole at its own shape in its box (src/ui/kit-register.ts `lay`);
// a ground that bleeds is laid over the whole window, scaled to cover (src/ui/compose.ts, LR515 (e)). The kit
// fetches and holds the one painting of the window's family, at the menus' time alone (src/ui/paint.ts
// `WindowTeller`; the page tells it the family, src/app/game.ts; src/app/world.ts `holds` tells the menus again
// when the family changes), so the page lays the two outside a ride alone (src/app/game.ts).
//
// THE MENU LANDSCAPE (the look sample's line settings.170; game-plan/rulings/LR508.md (2)(a): "Opened from a menu
// it stands on the menu landscape under black 60%"). The carried files of Settings, Remap keys and the save's
// screens hold it as a placeholder at their top, under their own dim layer: "PLACEHOLDER ART OWED: the kept menu
// landscape", with the px of the family's window or plainly. It stands for the same row as the Title's painting
// (the kit's builder's word of Dec 9, 2026, 2:40 PM MT: "the same row, art.title.<family>"; his `LANDSCAPE_AT`
// and `LANDSCAPE_STOOD_FOR`, pipeline/art/ui_kit.mjs), so the same line of the page lays it, outside a ride.
// OVER A RIDE NO PAINTING IS LAID AND NONE IS LOADED (the hold of the four paintings stays the menus'; the same
// ruling and GAME-PLAN-exact-rules.md l.131, H7: the screen stands on the stopped run): there the landscape's
// placeholder, a violet field with no words that the composer does not know for a ground it leaves out
// (src/ui/compose.ts `overScene` leaves out a ground that holds words or a picture), is left out here (`overRide`).
//
// THE RIDER IS PINNED TO THE PAINTING (work/OWED.md O1615; the screens' app builder's word to the knight's painter
// of Dec 9, 2026, 3:44 PM MT, work/reports/screens_app_builder.md title.101: "the rider is pinned to the PAINTING
// (assets-src/rider/title/rider.json `on_painting` per family)"; 7:56 PM MT: "the rider's box is made from
// `on_painting` on the painting AS LAID (covering the window), and `lay` puts the picture in that box with your
// `bleed`"; lent to floor reader 6, Dec 10, 2026, 10:34 AM MT). The painter painted him for ONE place of each
// family's painting and wrote it in shares of that painting; the kit carries the shares on his row
// (`art.title.rider` `on_painting`, pipeline/art/ui_kit.mjs `ON_PAINTING`). The carried files give his layer a box
// of their own, which stands higher or lower from file to file (the Main menu, the Resume panel, a banner of the
// save, the larger Text sizes) while the painting behind him does not move: laid in that box he stood over the
// mist or sunk in the bank in 336 files of 381 (the sheets' builder's measure, tests/world/sheets/
// title-rider-stands.test.ts). So where BOTH are laid, his box is written here: the painting is laid in its
// place's box by the painter's own rule (src/ui/kit-register.ts `lay`), and his inner box is the row's shares of
// the painting as it lies there: `width` and `foot_middle` of its width, `height` and `foot_line` of its height.
// The place's box and his are both the ground's in the composer (top pieces marked `bleed`: one transform, scaled
// to cover; src/ui/compose.ts, LR515 (e)), so what is pinned in the file's units is pinned in every window. No
// number is typed: the shares are the row's, the painting's size its row's, the place's box the file's.
// PICK (floor reader 6; game-plan/SCREENS-menus.md l.515, the row "Title and Main": "Art right; actions and Resume
// left" on the computer, "Art above stacked actions" on the upright phone, "Rider to one side" on the sideways
// one): the plan places the ART, and the art is one painting with one place for him, so he stands on that place
// in every file and the controls stand as composed, over him where they reach him; the file's own box of the
// layer is no longer read where the painting is laid. Easiest to undo: `pinned` below gives null and every file
// lays him in its own box as before.
// PICK (floor reader 6; the same line): he is pinned only where the painting is laid too. A register that holds
// his row and not the painting's (no page today) lays him in the file's own box, on the placeholder, as before.
// PICK (floor reader 6; the same line): the shares are read from the register committed in the tree
// (`COMMITTED`, the one the page's kit is made of, src/ui/paint.ts `committedKit`), so `withPaintings` is asked
// as before by what the page holds; another register is given as its third word.
import rules from '../data/ui/rules.json';
import type { Kept } from '../ui/binders/g2/account';
import { dressPreview } from '../ui/binders/g2/loadout-rider';
import { starterPaint } from '../ui/binders/g2/mount-paint';
import { mountedFigure } from '../ui/binders/g2/portraits';
import { firstRide } from '../ui/binders/g2/ride';
import { viewOf } from '../ui/binders/loadout';
import { artLaid, itemAddress } from '../ui/item-art';
import { addressOf, COMMITTED, lay } from '../ui/kit-register';
import type { KitRegister } from '../ui/kit-register';
import type { Kit } from '../ui/paint';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import { FAMILIES } from '../ui/window-rule';

const shapes = rules.shapes as unknown as Record<string, { pt: readonly [number, number]; px_per_pt: number }>;
/** The kit's row of a family's painting, and of the rider's layer (pipeline/art/ui_kit.mjs `TITLE_ROW`, `TITLE_RIDER`). */
export const paintingOf = (family: string): string => `art.title.${family}`;
export const RIDER_ROW = 'art.title.rider';
const letteringOf = (family: string): string => `art.title.lettering.${family}`;
// Returning profiles can replace the original rider with their own equipped mount.
export function startTitleArt(kit: Kit, family: string, fresh: boolean): void {
  const parts = [paintingOf(family), letteringOf(family)];
  if (fresh) parts.unshift(RIDER_ROW);
  const addresses = parts.flatMap(part => {
    const row = kit.register.parts[part];
    return row ? [addressOf(row.file)] : [];
  });
  void kit.take?.(addresses, 'before-layout');
}

export function retryTitleArt(kit: Kit, family: string): void {
  kit.retryMenu?.([paintingOf(family), RIDER_ROW, letteringOf(family)]);
}
/** The placeholder a family's layouts hold for the painting: named by the px of the family's reference window (the kit's `titlePaintingAt`; no size is typed here). */
export const paintingAt = (family: string): string => {
  const [width, height] = shapes[family]!.pt;
  const px = shapes[family]!.px_per_pt;
  return `PLACEHOLDER ART OWED: Title painting, ${width * px} x ${height * px} px`;
};
/** The layer the layouts hold for the rider (the kit's `TITLE_RIDER_AT`). */
export const RIDER_AT = 'rider layer (knight; Greatsword rider owed)';
/**
 * The placeholders that stand for a part of the kit, by the name the layout gives each: the kit's own list
 * (pipeline/art/ui_kit.mjs `TITLE_STOOD_FOR`, by which the register and the hold are built; the pipeline is no
 * source of the page, so the names are said again here and tests/app/title-art.test.ts holds the two lists equal).
 */
export const TITLE_ART_OF: Readonly<Record<string, string>> = {
  ...Object.fromEntries(FAMILIES.map((family) => [paintingAt(family), paintingOf(family)])),
  [RIDER_AT]: RIDER_ROW,
};

/** The landscape's placeholder as the files name it plainly (Remap keys), and with the px of a family's window (the kit's `LANDSCAPE_AT`). */
export const LANDSCAPE_AT = 'PLACEHOLDER ART OWED: the kept menu landscape';
export const landscapeAt = (family: string): string => {
  const [width, height] = shapes[family]!.pt;
  const px = shapes[family]!.px_per_pt;
  return `${LANDSCAPE_AT}, ${width * px} x ${height * px} px`;
};
/** The landscape's placeholders that name a size, each for the row of its family's painting (the kit's `LANDSCAPE_STOOD_FOR`; tests/app/menu-landscape.test.ts holds the two equal where the kit's script holds its list). */
export const LANDSCAPE_ART_OF: Readonly<Record<string, string>> = Object.fromEntries(FAMILIES.map((family) => [landscapeAt(family), paintingOf(family)]));
/** True for the landscape's placeholder, by either name. */
const isLandscape = (el: LayoutElement): boolean => el.name === LANDSCAPE_AT || Object.hasOwn(LANDSCAPE_ART_OF, el.name);
/** The row a top element of a file stands for, or null: the Title's two by their names, the landscape by its name, and by the file's own family where it names no size. */
function rowOf(el: LayoutElement, family: string): string | null {
  if (Object.hasOwn(TITLE_ART_OF, el.name)) return TITLE_ART_OF[el.name]!;
  if (Object.hasOwn(LANDSCAPE_ART_OF, el.name)) return LANDSCAPE_ART_OF[el.name]!;
  return el.name === LANDSCAPE_AT ? paintingOf(family) : null;
}

/** The shares of a family's painting the pin reads, of those the rider's row carries (the kit's `ON_PAINTING`). */
interface Stand { foot_line: number; foot_middle: number; height: number; width: number }
/** A box of a layout: left, top, width, height. */
const BOX = ['x', 'y', 'width', 'height'] as const;
/** His middle is half his width from his left. */
const HALF = 2;
/** The painting is laid in the file's own units: one unit of the answer is one of the box given. */
const UNIT = 1;
const NOTHING = 0;
const isShare = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > NOTHING;
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
/** Where the rider stands in a family's painting by his row of the register, or null where the row says none that can be read. */
function standOf(kit: KitRegister, family: string): Stand | null {
  const row: unknown = kit.parts[RIDER_ROW];
  const all = isRecord(row) ? row.on_painting : undefined;
  const said = isRecord(all) && Object.hasOwn(all, family) ? all[family] : undefined;
  if (!isRecord(said)) return null;
  const { foot_line, foot_middle, height, width } = said;
  return isShare(foot_line) && isShare(foot_middle) && isShare(height) && isShare(width) ? { foot_line, foot_middle, height, width } : null;
}
/**
 * The rider's box in a file, pinned to the file's painting: the painting laid in its place's box as the painter
 * lays it, and his inner box by the shares of his row. Null where the file holds no place of its family's
 * painting with a box, where the page does not hold that painting, where the row says no place for the family,
 * or where the painter would not lay the painting as one whole picture: he then keeps the file's own box.
 */
function pinned(file: LayoutFile, has: (part: string) => boolean, kit: KitRegister): number[] | null {
  const painting = paintingOf(file.shape);
  const place = file.elements.find((el) => rowOf(el, file.shape) === painting && el.part === undefined && el.box !== undefined && el.box.length === BOX.length);
  const stand = standOf(kit, file.shape);
  if (place === undefined || stand === null || !has(painting)) return null;
  const [x, y, width, height] = place.box as [number, number, number, number];
  const art = lay(kit, { part: painting, pt: UNIT }, { x, y, width, height });
  if (art.kind !== 'whole') return null;
  const wide = stand.width * art.width;
  const high = stand.height * art.height;
  return [art.x + stand.foot_middle * art.width - wide / HALF, art.y + stand.foot_line * art.height - high, wide, high];
}

// UI10: the original rider's hooves extend below the inner box, into its bleed.
// Keep the mounted cut and any worn layers together when settling them on that bank.
function homeRider(elements: LayoutElement[], rider: LayoutElement, account: Kept, kit: KitRegister, has: (part: string) => boolean): void {
  const { mount, starter, look } = viewOf(account);
  const first = firstRide();
  const cloth = look?.['Horse Cloth'];
  const wears = cloth && cloth !== 'horse_cloth_crimson_sunbursts' ? cloth : undefined;
  if (mount === first.mount && starter === first.starter && !wears
    && (!look?.Armour || look.Armour === 'armour_default') && (!look?.Dyes || look.Dyes === 'dye_default')) return;
  if (!rider.box || !has('picture.' + mount)) return;
  const [x, y, width, height] = rider.box as [number, number, number, number];
  const original = lay(kit, { part: RIDER_ROW, pt: UNIT }, { x, y, width, height });
  if (original.kind !== 'whole') return;
  const group = [rider];
  mountedFigure(rider, mount);
  Object.assign(rider, { starter });
  if (wears) rider.wears = wears;
  rider.box = [original.x, original.y, original.width, original.height];
  dressPreview(group, rider, mount, look ?? {});
  const body = lay(kit, { part: rider.part!, pt: UNIT }, { x: rider.box[0]!, y: rider.box[1]!, width: rider.box[2]!, height: rider.box[3]! });
  if (body.kind === 'whole') {
    const shift = original.y + original.height - (body.y + body.height);
    for (const layer of group) if (layer.box) layer.box[1] = layer.box[1]! + shift;
  }
  elements.splice(elements.indexOf(rider), 1, ...group);
}

// The mount is a kit row. Its equipped weapon, coat and helm are separate
// pictures: request them before the background ride packs compete for the line.
export function prepareHomeRider(file: LayoutFile, kit: Pick<Kit, 'takePicture'>): Promise<void> | null {
  if (!kit.takePicture) return null;
  const addresses = new Set<string>();
  for (const el of file.elements) {
    if (el.name === RIDER_AT && el.starter && starterPaint.has(el.starter)) addresses.add(itemAddress(el.starter));
    if (el.name.startsWith('worn rider ')) {
      const art = artLaid(el, file.screen_id);
      if (art) addresses.add(art.address);
    }
  }
  const loading: Promise<void>[] = [];
  for (const address of addresses) {
    try {
      const picture = kit.takePicture(address);
      if (picture) loading.push(picture);
    } catch { /* An unavailable cosmetic must not block the title. */ }
  }
  if (!loading.length) return null;
  return new Promise<void>(resolve => {
    // Slow pictures can still repaint on arrival via the kit's texture stamp.
    const limit = setTimeout(resolve, 1200);
    void Promise.allSettled(loading).then(() => { clearTimeout(limit); resolve(); });
  });
}

// LR246 (3), KIT 164: only the Title has a measured place for the cut. Main and the save
// panels have smaller boxes; the Ending uses the same name for entirely different words.
function lettering(el: LayoutElement, family: string, has: (part: string) => boolean, kit: KitRegister): LayoutElement {
  if (el.name !== 'lettering word' || el.text_key !== 'menu.title.logo' || el.part !== undefined || !el.box) return el;
  const part = letteringOf(family);
  const row: unknown = kit.parts[part];
  const place = isRecord(row) ? row.in_word_box : undefined;
  if (!has(part) || !Array.isArray(place) || place.length !== BOX.length || !place.every(Number.isFinite)) return el;
  const [left, top, width, height] = place;
  const { text_key: _word, ...rest } = el;
  return { ...rest, part, box: [el.box[0]! + left, el.box[1]! + top, width, height] };
}

/**
 * A file with the Title's painting, lettering and rider where the register holds them (`has`: a part of that name is
 * in the register). The file given is not changed: the answer is a copy where anything was laid, the same file
 * where nothing was. A file that names neither comes back as it is. Where both are laid the rider's box is his
 * place on the painting (`pinned`, by the shares of his row in `kit`), not the file's.
 */
export function withPaintings(file: LayoutFile, has: (part: string) => boolean, kit: KitRegister = COMMITTED, account?: Kept): LayoutFile {
  let laid = false;
  let rider: LayoutElement | undefined;
  const elements = file.elements.map((el): LayoutElement => {
    if (file.screen_id === 'title') {
      const cut = lettering(el, file.shape, has, kit);
      if (cut !== el) { laid = true; return cut; }
    }
    const part = rowOf(el, file.shape);
    if (part === null || el.part !== undefined || !has(part)) return el;
    laid = true;
    // The placeholder's look (its fill, its edge) and its words go; its box, its bleed and its strength stay.
    // The layer keeps its `picture`: what reads the file after (the review door's bands) still knows it for a
    // picture; where an element names a part the part is what is drawn (src/ui/compose.ts).
    const { fill: _fill, stroke: _stroke, stroke_w: _width, children: _words, ...rest } = el;
    // The rider's layer: its box is his place on the painting where the painting is laid too (`pinned`), and
    // the file's own where it is not.
    const box = part === RIDER_ROW ? pinned(file, has, kit) : null;
    if (box === null) return { ...rest, part };
    rider = { ...rest, box, part };
    return rider;
  });
  if (rider && account && (file.screen_id === 'title' || file.screen_id === 'main_menu')) homeRider(elements, rider, account, kit, has);
  return laid ? { ...file, elements } : file;
}

/**
 * A file as it stands over a ride: the landscape's placeholder left out, nothing else moved. The file given is
 * not changed: the answer is a copy where the place stood, the same file where none did.
 */
export function overRide(file: LayoutFile): LayoutFile {
  return file.elements.some(isLandscape) ? { ...file, elements: file.elements.filter((el) => !isLandscape(el)) } : file;
}
