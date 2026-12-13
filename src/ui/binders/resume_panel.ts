// The binder of the Resume Run panel: the saved run's land, level and wave clock, and what it carried with
// its ranks, on the panel and on the Resume card of the menu behind it. No run is on hand on this screen
// (state is null): the binder takes a plain view; `bind` shows the view the road hands it, and the view of the
// lists' fixture where the road hands none. See src/ui/bind.ts for a binder's shape.
import { levels } from '../../data/index';
import { NO_VALUE, clockText, count, each, kids, named, setPips, setText, setVars } from '../bind';
import type { BindContext, Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import { layOwnPointedRules } from '../own-rules';
import { wordWidth } from '../own-words';
import { designBox } from '../window-rule';
import type { Family } from '../window-rule';
import { nameOf } from '../words';
import { saveA } from './fixtures/account';
import type { Carried, SavedRun } from './fixtures/account';
import { clearBadge } from './main_menu';
import type { Step } from '../road';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';

export const screens = ['resume_panel'] as const;

/** A saved run this build cannot read (exact rules H9): no value of it is shown. */
export const UNREADABLE = 'unreadable';
/** What the panel shows: the wallet and the level that is open (the menu behind), and the saved run. */
export interface ResumeView {
  wallet: number; open: { land: string; level: number }; run: SavedRun | typeof UNREADABLE; discarding?: boolean; named?: string;
  /**
   * Whether the Store holds a new thing, as the Main behind the panel says it (src/ui/binders/main_menu.ts
   * `fresh`): false takes the gold NEW off the copy of the menu behind; not given, the file stands as composed.
   */
  fresh?: boolean;
}

/**
 * The view shown until the save exists. PICK (research/round7/compose/list/SCREENS-menus.md l.69, "Save A
 * Resume"; game-plan/SCREENS-menus.md l.497, "Draw the Save A Resume card with land and level, saved wave
 * clock and ranked build strip"): the lists' fixture Save A, a run paused on Keep Level 4.
 */
export function shownView(): ResumeView {
  const a = saveA();
  return { wallet: a.wallet, open: a.open, run: a.run ?? UNREADABLE };
}

/**
 * The moment of the panel a view asks for: a run this build cannot read shows the reason and DISCARD RUN
 * (`incompatible`; with the prompt DISCARD RUN opens over it, `discard_prompt`); a run saved inside a boss
 * fight shows the restart note (`boss_note`, exact rules l.191); a tile named, where the family holds the
 * moment, `tile_name`; else `panel`. The other moments of the folder are the app's: where the focus stands
 * (`focus_resume`) and the parent behind (`over_title`).
 */
export function resumeMoment(view: ResumeView, discarding = false, moments: readonly string[] = []): string {
  if (view.run === UNREADABLE) return discarding || view.discarding === true ? 'discard_prompt' : 'incompatible';
  if (view.run.atBoss) return 'boss_note';
  return view.named !== undefined && moments.includes(TILE_NAME) ? TILE_NAME : 'panel';
}
/**
 * The moment with a tile's name plate. Given the moments the family holds a layout of (the road's
 * `where.moments`), `resumeMoment` names it for a view with a tile named: the sideways phone alone holds it
 * (the other shapes write the names under the tiles, game-plan/SCREENS-menus.md l.545). The lists composed no
 * plate over the restart note (`boss_note`): a tile named there takes the plate of this moment (`lendTip`).
 */
export const TILE_NAME = 'tile_name';

export const KINDS = ['weapons', 'relics'] as const;
export type Kind = (typeof KINDS)[number];
type Box = [number, number, number, number];
type Loose = LayoutElement & Record<string, unknown>;

const landOf = (code: string): string => levels.find((l) => l.code === code)?.name ?? NO_VALUE;
/** A picture's path with the name of its file changed: the file of another item, in the same place and form. */
export const pictureOf = (path: string, id: string): string => path.replace(/[^/]+(?=\.[^./]+$)/, id);
const boxOf = (el: LayoutElement): Box => el.box as Box;
const plus = (a: Box, b: number[]): Box => a.map((v, i) => v + (b[i] ?? 0)) as Box;
const less = (a: Box, b: Box): Box => a.map((v, i) => v - b[i]!) as Box;
/** The move between two boxes: their sizes are left out. */
const move = (a: Box, b: Box): number[] => less(a, b).slice(0, KINDS.length);

/** Give an element the look of a sample, keeping its own place; its name and its children are the caller's. */
function wear(el: LayoutElement, model: LayoutElement, name: string, box: Box): void {
  const loose = el as Loose;
  for (const k of Object.keys(loose)) delete loose[k];
  const { children: _theirs, ...look } = structuredClone(model);
  Object.assign(loose, look, { name, box });
}

/** The cells of a kind on the panel, by their number: a tile (a carried item) or an empty slot, and the name under it where the shape shows names. */
interface Cell { tile: LayoutElement | null; slot: LayoutElement | null; name: LayoutElement | null }
const TILE = /^tile (weapons|relics) tile (\d+), (.+)$/;
const SLOT = /^(weapons|relics) slot (\d+), empty$/;
const NAME = /^(weapons|relics) name (\d+)$/;
const tileName = (kind: Kind, n: number, id: string): string => `tile ${kind} tile ${n}, ${id}`;
const slotName = (kind: Kind, n: number): string => `${kind} slot ${n}, empty`;
const nameName = (kind: Kind, n: number): string => `${kind} name ${n}`;

export function cellsOf(elements: LayoutElement[], kind: Kind): Map<number, Cell> {
  const cells = new Map<number, Cell>();
  const at = (n: number): Cell => cells.get(n) ?? cells.set(n, { tile: null, slot: null, name: null }).get(n)!;
  for (const el of each(elements)) {
    const [tile, slot, name] = [TILE.exec(el.name), SLOT.exec(el.name), NAME.exec(el.name)];
    if (tile !== null && tile[1] === kind) at(Number(tile[2])).tile = el;
    if (slot !== null && slot[1] === kind) at(Number(slot[2])).slot = el;
    if (name !== null && name[1] === kind) at(Number(name[2])).name = el;
  }
  return cells;
}
/** The id a tile of the file shows: "tile weapons tile 1, greatsword" shows greatsword. */
export const shownId = (tile: LayoutElement): string => TILE.exec(tile.name)?.[3] ?? '';

/** The list an element stands in. */
function listOf(elements: LayoutElement[], el: LayoutElement): LayoutElement[] | null {
  if (elements.includes(el)) return elements;
  for (const parent of each(elements)) if (kids(parent).includes(el)) return parent.children!;
  return null;
}

/** Put an item on a tile: its picture, its rank and its id in the names of the tile's parts. */
function fill(tile: LayoutElement, kind: Kind, n: number, item: Carried): void {
  const was = TILE.exec(tile.name);
  const [wasHead, head] = [was === null ? '' : `${was[1]} tile ${was[2]}`, `${kind} tile ${n}`];
  const wasId = shownId(tile);
  tile.name = tileName(kind, n, item.id);
  for (const k of kids(tile)) {
    if (k.name.startsWith(`${wasHead}, ${wasId}`)) k.name = `${head}, ${item.id}${k.name.slice(`${wasHead}, ${wasId}`.length)}`;
    else if (k.name.startsWith(wasHead)) k.name = `${head}${k.name.slice(wasHead.length)}`;
    if (k.picture !== undefined) k.picture = pictureOf(k.picture, item.id);
  }
  setPips(kids(tile).filter((k) => / rank pip /.test(k.name)), item.rank);
}

/**
 * The cells of the panel: the items a run carried stand on tiles in the order of their slots, each with its
 * rank and (where the shape shows names) its name; every other cell is an empty slot. A cell that changes its
 * kind takes the look of a sample of that kind in the file, at the place its own row gives it: the two rows
 * are laid alike, so a cell lies where the other row's cell of its number lies, moved by the move between the rows.
 */
export function showCells(elements: LayoutElement[], run: SavedRun): void {
  const rows = { weapons: cellsOf(elements, 'weapons'), relics: cellsOf(elements, 'relics') };
  const all = KINDS.flatMap((kind) => [...rows[kind]].map(([n, cell]) => ({ kind, n, cell })));
  const sampleTile = all.find((c) => c.cell.tile !== null)?.cell.tile ?? null;
  const sampleSlot = all.find((c) => c.cell.slot !== null)?.cell.slot ?? null;
  const sampleName = all.find((c) => c.cell.name !== null)?.cell.name ?? null;
  const other = (kind: Kind): Kind => KINDS.find((k) => k !== kind)!;
  /** The move from the other row to this one, read where both rows hold a part of one sort at one number. */
  const rowMove = (kind: Kind, part: 'tile' | 'name'): number[] | null => {
    for (const [n, cell] of rows[kind]) {
      const [a, b] = [cell[part], rows[other(kind)].get(n)?.[part] ?? null];
      if (a !== null && b !== null) return move(boxOf(a), boxOf(b));
    }
    return null;
  };
  /** Where a part of a cell lies, as the file drew it: its own box, or the other row's of its number, moved. */
  const drawn = (kind: Kind, n: number, part: 'tile' | 'name'): Box | null => {
    const own = rows[kind].get(n)?.[part] ?? null;
    if (own !== null) return structuredClone(boxOf(own));
    const [twin, by] = [rows[other(kind)].get(n)?.[part] ?? null, rowMove(kind, part)];
    return twin === null || by === null ? null : plus(boxOf(twin), by);
  };
  /** What an empty slot's box has over the tile's of its cell, read at a slot of the file. */
  const slotOver = ((): Box | null => {
    for (const { kind, n, cell } of all) {
      const tile = cell.slot === null ? null : drawn(kind, n, 'tile');
      if (cell.slot !== null && tile !== null) return less(boxOf(cell.slot), tile);
    }
    return null;
  })();
  const boxes = all.map(({ kind, n }) => ({ tile: drawn(kind, n, 'tile'), name: drawn(kind, n, 'name') }));
  /** The id each tile showed in the file, kept while the tiles are filled anew. */
  const sampleIds = new Map(all.flatMap((c) => (c.cell.tile === null ? [] : [[c.cell.tile, shownId(c.cell.tile)] as const])));
  const cannot = (what: string): Error => new Error(`The Resume panel's layout holds no sample to show ${what} by.`);

  all.forEach(({ kind, n, cell }, i) => {
    const item = run[kind][n - 1];
    const { tile: tileBox, name: nameBox } = boxes[i]!;
    if (item !== undefined) {
      let tile = cell.tile;
      if (tile === null) {
        if (cell.slot === null || sampleTile === null || tileBox === null) throw cannot(`the item of ${kind} cell ${n}`);
        tile = cell.slot;
        const model = structuredClone(sampleTile);
        wear(tile, model, model.name, tileBox);
        if (model.children !== undefined) tile.children = model.children;
      }
      fill(tile, kind, n, item);
      let name = cell.name;
      if (name === null && sampleName !== null && nameBox !== null) {
        name = { ...structuredClone(sampleName), name: nameName(kind, n), box: nameBox };
        const list = listOf(elements, tile);
        if (list !== null) list.splice(list.indexOf(tile) + 1, 0, name);
      }
      if (name !== null) name.name_id = item.id;
    } else {
      if (cell.tile !== null) {
        if (sampleSlot === null || tileBox === null || slotOver === null) throw cannot(`${kind} cell ${n} empty`);
        wear(cell.tile, sampleSlot, slotName(kind, n), plus(tileBox, slotOver));
      }
      if (cell.name !== null) cell.name.hidden = true;
    }
  });
  if (KINDS.some((kind) => run[kind].length > rows[kind].size && rows[kind].size > 0)) throw cannot('more items than the panel has cells');

  // The name of the tile in focus (the sideways phone shows a tile's name only so): the item now on that cell.
  for (const el of each(elements)) {
    const m = /^tile name, ([^ ]+)( .+)?$/.exec(el.name);
    if (m === null) continue;
    const at = all.find((c) => c.cell.tile !== null && sampleIds.get(c.cell.tile) === m[1]);
    const item = at === undefined ? undefined : run[at.kind][at.n - 1];
    if (item === undefined) { el.hidden = true; continue; }
    el.name = `tile name, ${item.id}${m[2] ?? ''}`;
    if (el.name_id !== undefined) el.name_id = item.id;
  }
}

const STRIP = 'Resume card build';
const STRIP_SLOT = /^Resume card build slot (\d+), (.+)$/;
/**
 * The build strip of the Resume card on the menu behind: the weapons' slots, then the relics', each item with
 * its rank; a slot with no item takes the look of the file's empty slot.
 */
export function showStrip(elements: LayoutElement[], run: SavedRun): void {
  const strip = named(elements, STRIP);
  if (strip === null) return;
  const slots = kids(strip).filter((k) => STRIP_SLOT.test(k.name));
  const each_ = slots.length / KINDS.length;
  const isEmpty = (s: LayoutElement): boolean => kids(s).length === 0;
  const [filled, empty] = [slots.find((s) => !isEmpty(s)), slots.find(isEmpty)];
  const models = { filled: filled === undefined ? null : structuredClone(filled), empty: empty === undefined ? null : structuredClone(empty) };
  slots.forEach((slot, i) => {
    const kind = KINDS[Math.floor(i / each_)]!;
    const item = run[kind][i % each_];
    const head = `${STRIP} slot ${i + 1}, `;
    const box = structuredClone(boxOf(slot));
    if (item === undefined) {
      if (isEmpty(slot)) return;
      if (models.empty !== null) wear(slot, models.empty, `${head}empty`, box);
      else { delete slot.children; delete slot.state; slot.name = `${head}empty`; }
      return;
    }
    const shown = nameOf(item.id);
    if (isEmpty(slot)) {
      if (models.filled === null) throw new Error("The Resume card's layout holds no sample to show a carried item by.");
      const model = structuredClone(models.filled);
      wear(slot, model, model.name, box);
      if (model.children !== undefined) slot.children = model.children;
    }
    const was = slot.name;
    slot.name = `${head}${shown}`;
    for (const k of kids(slot)) {
      if (k.name.startsWith(was)) k.name = `${slot.name}${k.name.slice(was.length)}`;
      if (k.picture !== undefined) k.picture = pictureOf(k.picture, item.id);
    }
    setPips(kids(slot).filter((k) => / rank pip /.test(k.name)), item.rank);
  });
}

/** The land's picture on the panel and on the card: the picture of the saved run's land. */
const LAND_PICTURE = /^((?:tile )?(?:saved run|Resume card) picture, )([^ ]+)(.*)$/;
function showLand(elements: LayoutElement[], code: string): void {
  for (const el of each(elements)) {
    const m = LAND_PICTURE.exec(el.name);
    if (m === null) continue;
    el.name = `${m[1]}${code}${m[3]}`;
    if (el.picture !== undefined) el.picture = pictureOf(el.picture, code);
  }
}

const TIP = /^tile name, ([^ ]+)$/;
const HEAD_WORD = 'panel head word';
/** research/round7/compose/dk/el.py l.18 (TOL): less than this of a unit is no covering. */
const TOL = 0.01;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** dk/widgets.py l.3573: the pointer of a plate under its thing is the part turned half round, in degrees. */
const HALF_TURN = 180;
const SIDES = ['above', 'below'] as const;
/** The lines of the saved run: its land, its level and its saved time, by the names the files give them. */
const RUN_LINE = /^saved run line \d+$/;
/** A box by its place and size. */
interface Spot { x: number; y: number; w: number; h: number }
type Side = (typeof SIDES)[number];
/** The Text size and the window a file was composed for: what the measure of a name needs. */
export type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;
interface Tip { tip: LayoutElement; words: LayoutElement; pointer: LayoutElement }
function tipOf(elements: LayoutElement[]): Tip | null {
  const tip = [...each(elements)].find((el) => TIP.test(el.name) && kids(el).length > 0);
  const words = tip === undefined ? undefined : kids(tip).find((k) => k.name_id !== undefined);
  const pointer = tip === undefined ? undefined : kids(tip).find((k) => k !== words);
  return tip === undefined || words === undefined || pointer === undefined || tip.box === undefined || words.box === undefined || pointer.box === undefined ? null : { tip, words, pointer };
}
/** What the name plate of a file is wider by than its name on one line: taken before another name is laid. */
function tipPad(elements: LayoutElement[], room: Room | undefined): number | null {
  const t = tipOf(elements);
  const wide = t === null || room === undefined ? null : wordWidth(t.words, room);
  return t === null || wide === null ? null : t.words.box![W]! - Math.ceil(wide);
}
/** Where each element's box begins: the place of what holds it. */
function origins(elements: LayoutElement[]): Map<LayoutElement, [number, number]> {
  const out = new Map<LayoutElement, [number, number]>();
  const walk = (list: LayoutElement[], x: number, y: number): void => {
    for (const el of list) { out.set(el, [x, y]); walk(kids(el), x + (el.box?.[X] ?? 0), y + (el.box?.[Y] ?? 0)); }
  };
  walk(elements, 0, 0);
  return out;
}
/**
 * The name plate of a tile on the sideways phone (game-plan/SCREENS-menus.md l.545: "a tap on a tile, or the
 * focus on it, shows its name in the `tooltip` part"; LR500): the plate of the file, given to the tile the view
 * names (`named`), or left on the file's own tile with the name of the item now on it. It is laid as the lists
 * laid the file's (research/round7/compose/dk/widgets.py tooltip(), l.3537 to l.3586, and
 * screens/resume_panel.py l.614 to l.626): the plate is as wide as its name on one line and the room the file
 * gave about it, and as tall as the file's; it stands above its tile, its middle over the tile's, inside the
 * design box, and where it would cover the letters of the panel's head there, under the tile; its pointer
 * faces the tile. Without the table of widths (src/ui/own-words.ts) the plate keeps the file's width.
 * STATED: the lists' plate takes two lines for a name wider than their cap (dk/shapes.py l.148), a cap
 * src/data does not hold; here a name stands on one line.
 *
 * THE SAVED RUN'S LINES (row O3819 of the keeper's list, from part (b) of row O1750). The lists kept the plate
 * off the head's word alone, so under the first tile of a row it reached over the end of the saved land, the
 * level and the saved time, which stand beside the rows: their last letters were covered while a name showed.
 * PICK J109 (game-plan/SCREENS-menus.md l.545: "saved land and `Level {level}`, `Saved time {wave clock}`"
 * are the panel's own words; no line of the plan says where the plate stands against them): where the plate
 * would lie on the box of a saved run's line it is slid sideways, the shorter way, till it stands clear of
 * every such box, as the lists slide it at the design box's side; its pointer stays at the tile's middle and
 * inside the plate, and a side of the tile where no such place is to be had is not taken. A plate that
 * reaches no line stands where the lists laid it. To undo it: `across` returns `laidX` wherever the head's word is not met.
 */
function nameTile(elements: LayoutElement[], named: string | undefined, room: Room | undefined, pad: number | null): void {
  const t = tipOf(elements);
  if (t === null) return;
  const { tip, words, pointer } = t;
  const tiles = KINDS.flatMap((kind) => [...cellsOf(elements, kind).values()]).flatMap((c) => (c.tile === null ? [] : [c.tile]));
  const id = named ?? (tip.hidden === true ? undefined : words.name_id);
  const tile = id === undefined ? undefined : tiles.find((el) => shownId(el) === id);
  if (tile === undefined || id === undefined) { tip.hidden = true; return; }
  delete tip.hidden;
  const was = tip.name;
  tip.name = `tile name, ${id}`;
  for (const k of kids(tip)) if (k.name.startsWith(was)) k.name = `${tip.name}${k.name.slice(was.length)}`;
  words.name_id = id;
  // The file's own measures: the plate's height, the pointer's, and how far the pointer stands into the plate.
  const at = origins(elements);
  const [th, pw, ph] = [words.box![H]!, pointer.box![W]!, pointer.box![H]!];
  const into = words.box![Y]! > pointer.box![Y]! ? pointer.box![Y]! + ph - words.box![Y]! : words.box![Y]! + th - pointer.box![Y]!;
  const wide = room === undefined || pad === null ? null : wordWidth(words, room);
  const tw = wide === null ? words.box![W]! : Math.ceil(wide) + pad!;
  const [ax, ay] = at.get(tile)!;
  const anchor = { x: ax + tile.box![X]!, y: ay + tile.box![Y]!, w: tile.box![W]!, h: tile.box![H]! };
  const within = room === undefined ? null : designBox(room.shape as Family);
  const heads = [...each(elements)].filter((el) => el.name === HEAD_WORD && el.box !== undefined).map((el) => ({ x: at.get(el)![X]! + el.box![X]!, y: at.get(el)![Y]! + el.box![Y]!, w: el.box![W]!, h: el.box![H]! }));
  const cx = anchor.x + anchor.w / 2;
  const laidX = within === null ? cx - tw / 2 : Math.min(Math.max(cx - tw / 2, within.x), within.x + within.width - tw);
  const pad_ = (words as Loose)['pad'];
  const inset = (typeof pad_ === 'number' ? pad_ : 0) + pw / 2;
  const plateAt = (side: Side): number => (side === 'above' ? anchor.y - ph - th : anchor.y + anchor.h + ph);
  const lines = [...each(elements)].filter((el) => RUN_LINE.test(el.name) && el.box !== undefined).map((el) => ({ x: at.get(el)![X]! + el.box![X]!, y: at.get(el)![Y]! + el.box![Y]!, w: el.box![W]!, h: el.box![H]! }));
  const meets = (a: Spot, b: Spot): boolean => a.x < b.x + b.w - TOL && a.x + a.w > b.x + TOL && a.y < b.y + b.h - TOL && a.y + a.h > b.y + TOL;
  /** Where the plate stands across at a height: where the lists lay it, else slid the shorter way clear of the saved run's lines; null where it stands clear nowhere. */
  const across = (y: number): number | null => {
    if (within !== null && (y < within.y - TOL || y + th > within.y + within.height + TOL)) return null;
    const free = (v: number): boolean => ![...heads, ...lines].some((a) => meets(a, { x: v, y, w: tw, h: th }));
    if (free(laidX)) return laidX;
    const rows = lines.filter((a) => meets(a, { x: a.x, y, w: a.w, h: th }));
    const slid = [Math.max(...rows.map((a) => a.x + a.w)), Math.min(...rows.map((a) => a.x)) - tw].sort((a, b) => Math.abs(a - laidX) - Math.abs(b - laidX));
    const holds = (v: number): boolean => Number.isFinite(v) && cx >= v + inset - TOL && cx <= v + tw - inset + TOL && (within === null || (v >= within.x - TOL && v + tw <= within.x + within.width + TOL));
    return slid.find((v) => holds(v) && free(v)) ?? null;
  };
  const side = SIDES.find((s) => across(plateAt(s)) !== null);
  if (side === undefined) throw new Error(`The Resume panel's name plate of "${id}" stands clear of the head's word and of the saved run's lines on neither side of its tile.`);
  const y = plateAt(side);
  const x = across(y)!;
  const px = Math.min(Math.max(cx, x + inset), x + tw - inset);
  const [ox, oy] = at.get(tip)!;
  const top = side === 'above' ? y : y - ph + into;
  tip.box = [x - ox, top - oy, tw, th + ph - into];
  words.box = [0, y - top, tw, th];
  pointer.box = [px - pw / 2 - x, side === 'above' ? th - into : 0, pw, ph];
  if (side === 'above') delete pointer.rotate; else pointer.rotate = HALF_TURN;
}

/**
 * THE PLATE OF A TILE NAMED WHERE THE FILE HOLDS NONE (the rest of row O471 of the keeper's list). The plan
 * asks the name of a tile tapped or in focus on the sideways phone and names no moment it is left out of
 * (game-plan/SCREENS-menus.md l.545, LR500); the lists composed the plate in `tile_name` alone, so at a run
 * saved inside a boss fight (`boss_note`) a tile named showed nothing on the one shape that writes no name
 * under a tile.
 * PICK J102 (SCREENS-menus.md l.545; no line of the plan says where the plate stands over the restart note):
 * the plate is the family's own, a copy of the one its moment `tile_name` holds at the same Text size
 * (BindContext.sibling), laid last, over all, and placed by the lists' own rule as there (`nameTile`). Where
 * no such moment is to hand (a family that writes its names under its tiles, a file bound by hand, the page
 * before the file has come) nothing is laid. To undo it: `show` called without `sibling`.
 */
function lendTip(elements: LayoutElement[], named: string | undefined, sibling: BindContext['sibling']): void {
  if (named === undefined || sibling === undefined || tipOf(elements) !== null) return;
  const lent = tipOf(sibling(TILE_NAME)?.elements ?? []);
  if (lent !== null) elements.push(structuredClone(lent.tip));
}

/**
 * Lay a view over a copy of a file of the panel. With the file's `room` the name plate of a tile (the sideways
 * phone's `tile_name`) takes the width of the name it shows. With the family's other moments to hand
 * (`sibling`) a tile named on a file that holds no plate takes the family's (`lendTip`).
 */
export function show(elements: LayoutElement[], view: ResumeView, room?: Room, sibling?: BindContext['sibling']): void {
  setText(named(elements, 'wallet'), count(view.wallet));
  setVars(elements, 'menu.main.land_line', { land: landOf(view.open.land), level: view.open.level });
  // LINES LENT BY G3, 4:37 AM Dec 12, 2026, row O3065 (V1's red 49bf7623404a558164968082070a3a0161a85059): the menu
  // behind the panel wears the gold NEW only where the Main it was opened from wears it (LR430 (2), (3)).
  if (view.fresh === false) clearBadge(elements);
  const run = view.run;
  // A run this build cannot read shows no value of the run (exact rules H9): the file's reason stands as it is.
  if (run === UNREADABLE) return;
  setVars(elements, 'menu.resume.land', { land: landOf(run.land) });
  setVars(elements, 'menu.resume.level', { level: run.level });
  setVars(elements, 'menu.resume.clock', { clock: clockText(run.clock) });
  showLand(elements, run.land);
  lendTip(elements, view.named, sibling);
  const pad = tipPad(elements, room);
  showCells(elements, run);
  nameTile(elements, view.named, room, pad);
  showStrip(elements, run);
}

/**
 * The view the road hands (BindContext.view: the save's kept ride as the app reads it) is the one laid; where
 * the road gave none (a still of the composed moment, a screen opened from outside) the lists' fixture is.
 * The file is the caller's to choose by `resumeMoment(view)`: a run that cannot be read laid over a file of a
 * run's values leaves those values as the file holds them.
 */
export const bind: Binder = walleted((elements, ctx) => {
  show(elements, viewIn<ResumeView>(ctx) ?? shownView(), ctx.file, ctx.sibling);
  // Every stand-in of the pointed rule that is this screen's own is laid from the kit (src/ui/pointed-rule.ts:
  // arm, star, arm mirrored in the rule's own box), after the view; a rule of the screen copied behind it stays
  // as that screen's own binder leaves it (src/ui/own-rules.ts).
  layOwnPointedRules(elements);
});

/** The controls of the panel and of its prompt, and the screens they lead to. */
export const RESUME = 'menu.resume.resume';
export const ABANDON = 'menu.resume.abandon';
export const DISCARD = 'menu.resume.discard';
export const DISCARD_GO = 'menu.resume.discard_btn';
export const CANCEL = 'menu.common.cancel';
export const CLOSE = 'close';
export const ABANDON_CONFIRM = 'abandon_confirm';
/** The ride's own screen in the composed lists: where a resumed run goes. */
export const RIDE = 'hud';
const STRIP_TILE = /^tile_(weapons|relics)_tile_\d+_(\w+)$/;
/**
 * A press on the Resume panel (src/ui/road.ts; game-plan/GAME-PLAN-exact-rules.md H9 for a run this build
 * cannot read). The X returns to the opener. RESUME asks the save for the run and goes to the ride. ABANDON
 * opens its prompt. On a run that cannot be read DISCARD RUN opens the prompt over the panel, whose DISCARD
 * asks the save to drop the run and returns, and whose CANCEL closes the prompt. A tile of the build strip
 * names its item (`named`, the moment `tile_name`); any other press, and a press on the tile named, puts the
 * name away (research/round7/compose/screens/resume_panel.py l.51: "Any tap or a move of the focus puts it
 * away").
 */
export function press(given: ResumeView, control: string): Step<ResumeView> | null {
  const { named: was, ...view } = given;
  const readable = view.run !== UNREADABLE;
  if (view.discarding === true) {
    if (control === CANCEL) return { kind: 'stay', view: { ...view, discarding: false } };
    if (control === DISCARD_GO) return { kind: 'deed', view: { ...view, discarding: false }, deed: { type: 'discard_run' }, then: 'back' };
    return null;
  }
  if (control === CLOSE) return { kind: 'back', view };
  if (control === RESUME && readable) return { kind: 'deed', view, deed: { type: 'resume' }, then: { screen: RIDE } };
  if (control === ABANDON && readable) return { kind: 'open', view, screen: ABANDON_CONFIRM, with: { road: 'resume' } };
  if (control === DISCARD && !readable) return { kind: 'stay', view: { ...view, discarding: true } };
  const tile = STRIP_TILE.exec(control);
  if (tile !== null && readable) return { kind: 'stay', view: tile[2] === was ? view : { ...view, named: tile[2]! } };
  return null;
}
