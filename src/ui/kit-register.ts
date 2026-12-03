// The register of the interface kit's painted parts (kit/REQUESTS.md R5): which part of a layout has a
// picture under public/assets/ui/, where the picture is cut (game-plan/LEAD-RULINGS.md LR479: the cut is the
// kit painter's, read here and never worked out), and the committed file of the display face.
// A part the register does not name is drawn as the stand-in of compose.ts, as before. Nothing is asked of
// the disk at run time: the register is read when the site is built, so with no register.json the built site
// loads nothing and every part is a stand-in. No Pixi here: this file is plain data and sums.
import type { Rect } from './window-rule';

/** How far in from each edge of the picture a cut lies, in the picture's pixels. */
export interface Sides { left: number; top: number; right: number; bottom: number }

export type KitKind = 'frame' | 'plate' | 'piece';

/**
 * One painted part.
 *  frame  nine slices: the four corners keep their shape at `slice_pt` (how thick the top slice is drawn, in pt,
 *         the compose tool's own word for it), the runs are laid along.
 *  plate  three slices: the picture's height fills the box's height, the two caps keep their shape.
 *  piece  the whole picture, as large as the box holds at its own shape, centred (never stretched).
 * A frame's centre is clear. Behind it lies its `floor` (the name of a floor's row, whose `px_per_pt` is how many
 * of its pixels one pt is), `floor_inset_pt` in from the frame's outer edge, with a soft dark edge
 * `inner_shadow_pt` wide; or a flat `floor_fill`; a frame whose `middle` is "own" paints its own. A `fixed` part
 * is laid whole and has no floor. These are the slicing record's own keys (research/round7/compose/SCHEMA.md).
 * `bleed` is what of the picture lies outside the layout's box (a shadow, a glow): the box is the picture less it.
 * `states` names the part that draws a state of this one (a layout's `state`); a state with no name draws this part.
 */
export interface KitPart {
  file: string;
  size: [number, number];
  kind: KitKind;
  slice?: Sides;
  slice_pt?: number;
  caps?: [number, number];
  bleed?: Sides;
  states?: Record<string, string>;
  floor?: string;
  floor_inset_pt?: number;
  inner_shadow_pt?: number;
  floor_fill?: string;
  px_per_pt?: number;
  middle?: string;
  fixed?: boolean;
  /** A bar track's groove, or an art well's floor: px in from the left, the top, the right and the bottom of the picture (research/round7/compose/SCHEMA.md l.545). */
  well?: [number, number, number, number];
  /** THE MARK of the pack (the sheets' pack writes the same): the original the picture was made from, or 'code'. */
  from?: string;
  made?: string;
}

/** `features` is the face's OpenType features as the styles word them (src/data/ui/styles.json `features`): the lining, tabular figures the screens were composed with. */
export interface KitFace { family: string; file: string; weights: string; features?: string }

/** `originals` is the pack's mark: each original's path and its sha256 (read by `npm run marks`, not by the painter). */
export interface KitRegister { version: number; originals?: Record<string, string>; fonts: { display?: KitFace }; parts: Record<string, KitPart> }

/** The register of a tree with no pack: every part is a stand-in and the words keep the stand-in face. */
export const NO_KIT: KitRegister = { version: 0, fonts: {}, parts: {} };

/** Where the pack lies in the built site, relative to the page (the site plays from any folder). */
export const PACK = 'assets/ui/';
/**
 * Where the register lies in the tree, from the tree's top. No path from the root of a host stands in this
 * file: the built script would carry it, and the host check reads every such string as a file the site loads
 * (`npm run hostcheck`; the site plays from any folder).
 */
export const REGISTER_FILE = 'public/assets/ui/kit/register.json';
/** The same file as this module names it for the build (import.meta.glob keys a relative pattern as it is written). */
const FROM_HERE = '../../';

export const addressOf = (file: string): string => PACK + file;

const KINDS: readonly KitKind[] = ['frame', 'plate', 'piece'];
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isSize = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isPair = (v: unknown): v is [number, number] => Array.isArray(v) && v.length === 2 && v.every(isSize);
const isSides = (v: unknown): v is Sides => isObject(v) && isSize(v.left) && isSize(v.top) && isSize(v.right) && isSize(v.bottom);
const isFile = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && !v.includes(':') && !v.startsWith('/') && !v.includes('..');

/** Why a row cannot be drawn, or null. */
function faultOf(row: unknown): string | null {
  if (!isObject(row)) return 'is no row';
  if (!isFile(row.file)) return 'names no file of the pack';
  if (!isPair(row.size) || row.size.some((n) => n <= 0)) return 'gives no size';
  if (!KINDS.includes(row.kind as KitKind)) return 'gives no kind';
  if (row.bleed !== undefined && !isSides(row.bleed)) return 'gives a bleed that is no four sides';
  const bleed = isSides(row.bleed) ? row.bleed : null;
  if (bleed !== null && (bleed.left + bleed.right >= row.size[0] || bleed.top + bleed.bottom >= row.size[1])) return 'gives a bleed as large as its picture';
  if (row.kind === 'frame') {
    if (!isSides(row.slice)) return 'is a frame with no slice';
    if (!isSize(row.slice_pt) || row.slice_pt <= 0 || row.slice.top <= 0) return 'is a frame with no slice_pt or no top slice';
  }
  if (row.kind === 'plate' && !isPair(row.caps)) return 'is a plate with no caps';
  if (row.states !== undefined && !(isObject(row.states) && Object.values(row.states).every((s) => typeof s === 'string'))) return 'gives states that are no names';
  return null;
}

/** The register of a file's content; a row that cannot be drawn is left out and said. */
export function readRegister(raw: unknown): { register: KitRegister; faults: string[] } {
  if (!isObject(raw)) return { register: NO_KIT, faults: raw === undefined ? [] : ['the register is no object'] };
  const faults: string[] = [];
  const parts: Record<string, KitPart> = {};
  for (const [name, row] of Object.entries(isObject(raw.parts) ? raw.parts : {})) {
    const fault = faultOf(row);
    if (fault === null) parts[name] = row as KitPart;
    else faults.push(`${name} ${fault}`);
  }
  for (const [name, row] of Object.entries(parts)) {
    for (const [state, to] of Object.entries(row.states ?? {})) if (parts[to] === undefined) faults.push(`${name} names ${to} for ${state}, which is no part of the register`);
  }
  const face = isObject(raw.fonts) ? raw.fonts.display : undefined;
  const fonts: KitRegister['fonts'] = {};
  if (isObject(face) && typeof face.family === 'string' && face.family.length > 0 && isFile(face.file) && typeof face.weights === 'string') {
    fonts.display = { family: face.family, file: face.file, weights: face.weights, ...(typeof face.features === 'string' && face.features.length > 0 ? { features: face.features } : {}) };
  } else if (face !== undefined) faults.push('the display face gives no family, file and weights');
  return { register: { version: isSize(raw.version) ? raw.version : NO_KIT.version, fonts, parts }, faults };
}

// Read at build time: nothing is loaded from this path by the page. The pattern is relative to this file.
const found = import.meta.glob<unknown>('../../public/assets/ui/kit/register.json', { import: 'default', eager: true });
const read = readRegister(found[FROM_HERE + REGISTER_FILE]);

/** The register committed in the tree (NO_KIT where the tree has no pack), and what of it could not be read. */
export const COMMITTED: KitRegister = read.register;
export const COMMITTED_FAULTS: readonly string[] = read.faults;

/**
 * What compose.ts tells of a part: its name, its state, and how many screen pixels one pt is at its element.
 * `unit` is how many screen pixels one unit of the layout is, and `slice_pt` the element's own band where the
 * layout gives one: the compose tool draws a frame's band `slice_pt` units of the layout thick (compose.py
 * `frame()`), which on the computer is not the pt. With no `unit` the band is laid by `pt`, as before.
 * `floor` is the element's own word for what lies behind its frame: a floor's name, or false for a hollow frame.
 */
export interface Piece { part: string; state?: string; pt: number; unit?: number; slice_pt?: number; floor?: string | false }

/**
 * How a part is put on the canvas. `slices`: the picture cut at `cut`, drawn `width` by `height` of its own
 * pixels at `scale` from (x, y), so each corner keeps its shape. `whole`: the picture at its own shape.
 * `tiles`: a floor used as a part of its own, cropped to the box.
 */
export type Laid =
  | { kind: 'stand_in' }
  | { kind: 'slices'; part: string; address: string; cut: Sides; x: number; y: number; width: number; height: number; scale: number }
  | { kind: 'whole'; part: string; address: string; x: number; y: number; width: number; height: number }
  | { kind: 'tiles'; part: string; address: string; tiles: FloorTile[] };

const STAND_IN: Laid = { kind: 'stand_in' };
const NO_BLEED: Sides = { left: 0, top: 0, right: 0, bottom: 0 };

/** The row that draws a part in a state: the state's own row where the register names one, else the part's. */
export function rowOf(register: KitRegister, piece: Piece): { name: string; row: KitPart } | null {
  const row = register.parts[piece.part];
  if (row === undefined) return null;
  const to = piece.state !== undefined ? row.states?.[piece.state] : undefined;
  const other = to !== undefined ? register.parts[to] : undefined;
  return to !== undefined && other !== undefined ? { name: to, row: other } : { name: piece.part, row };
}

/** How the part of an element is drawn in its box: by its picture where the register has one, else as the stand-in. */
export function lay(register: KitRegister, piece: Piece | undefined, rect: Rect): Laid {
  if (piece === undefined || rect.width <= 0 || rect.height <= 0) return STAND_IN;
  const hit = rowOf(register, piece);
  if (hit === null) return STAND_IN;
  const { name, row } = hit;
  const address = addressOf(row.file);
  const bleed = row.bleed ?? NO_BLEED;
  const [w, h] = row.size;
  const innerW = w - bleed.left - bleed.right;
  const innerH = h - bleed.top - bleed.bottom;
  if (row.kind === 'piece') {
    // A floor used as a part of its own is cropped to the box at its own scale.
    if (isPlain(row.px_per_pt) && row.px_per_pt > 0) return { kind: 'tiles', part: name, address, tiles: floorTiles(row.size, piece.pt / row.px_per_pt, rect) };
    // Any other piece is laid whole at its own shape, as large as the box holds, centred (the compose tool's `object-fit: contain`).
    const s = Math.min(rect.width / innerW, rect.height / innerH);
    return { kind: 'whole', part: name, address, x: rect.x + (rect.width - innerW * s) / 2 - bleed.left * s, y: rect.y + (rect.height - innerH * s) / 2 - bleed.top * s, width: w * s, height: h * s };
  }
  const frame = row.kind === 'frame' && row.slice !== undefined && row.slice_pt !== undefined;
  const cut: Sides = frame ? row.slice! : { left: row.caps?.[0] ?? 0, top: 0, right: row.caps?.[1] ?? 0, bottom: 0 };
  // The scale of the corners: a frame's by its band (the element's own slice_pt, else the part's), a plate's by the box's height. A box smaller than its
  // corners draws them smaller, so no corner lies over another.
  let scale = frame ? ((piece.slice_pt ?? row.slice_pt!) * (piece.unit ?? piece.pt)) / row.slice!.top : rect.height / innerH;
  const acrossX = cut.left + cut.right;
  const acrossY = cut.top + cut.bottom;
  if (acrossX > 0) scale = Math.min(scale, rect.width / acrossX);
  if (acrossY > 0) scale = Math.min(scale, rect.height / acrossY);
  if (!(scale > 0)) return STAND_IN;
  return {
    kind: 'slices', part: name, address, scale,
    cut: { left: cut.left + bleed.left, top: cut.top + bleed.top, right: cut.right + bleed.right, bottom: cut.bottom + bleed.bottom },
    x: rect.x - bleed.left * scale, y: rect.y - bleed.top * scale,
    width: rect.width / scale + bleed.left + bleed.right, height: rect.height / scale + bleed.top + bleed.bottom,
  };
}

const isWell = (v: unknown): v is [number, number, number, number] => Array.isArray(v) && v.length === WELL_SIDES && v.every(isSize);
const WELL_SIDES = 4; // left, top, right, bottom: the sides of a box, no number of the game

/**
 * The room inside a part's rims, on the canvas: where a bar's fill lies in its track (the groove), where a
 * picture lies in an art well. The register's `well` is px in from each side of the picture (SCHEMA.md l.545:
 * "with s = h over the picture's height: the well runs from left * s to w - right * s"); the px are laid at the
 * scale the painter draws the part at, so a fill stands inside the rims as drawn. Where the part has no `well`,
 * is not in the register (the tree with no pack) or is not drawn by a picture, the answer is the rect as given
 * (G's pick of Dec 3, 3:54 AM MT): the stand-in's fill covers its track as before.
 */
export function wellOf(register: KitRegister, piece: Piece | undefined, rect: Rect): Rect {
  if (piece === undefined) return rect;
  const well = rowOf(register, piece)?.row.well;
  const laid = lay(register, piece, rect);
  if (!isWell(well) || (laid.kind !== 'slices' && laid.kind !== 'whole')) return rect;
  const [left, top, right, bottom] = well;
  const size = rowOf(register, piece)!.row.size;
  const scale = laid.kind === 'slices' ? laid.scale : laid.width / size[0];
  const [width, height] = laid.kind === 'slices' ? [laid.width * scale, laid.height * scale] : [laid.width, laid.height];
  const inner = { x: laid.x + left * scale, y: laid.y + top * scale, width: width - (left + right) * scale, height: height - (top + bottom) * scale };
  return inner.width > 0 && inner.height > 0 ? inner : rect;
}

/** Every address the register's pictures are loaded from, each once. */
export function addressesOf(register: KitRegister): string[] {
  return [...new Set(Object.values(register.parts).map((row) => addressOf(row.file)))].sort();
}

/** A crop of a floor's picture and where it lies: `source` in the picture's pixels, `rect` on the canvas; `flipX`/`flipY` where the tile is the mirror picture. */
export interface FloorTile { source: Rect; rect: Rect; flipX: boolean; flipY: boolean }

/**
 * What lies behind a frame (research/round7/compose: `floor`, `floor_inset_pt`, `inner_shadow_pt`, `floor_fill`,
 * `px_per_pt`; kit/REQUESTS.md R5): the floor's picture cropped to `rect`, never stretched, or a flat `fill`;
 * and a soft dark edge `shadow` wide inside `rect`. `tiles` are the crops that cover `rect`.
 */
export interface Floor { part: string | null; address: string | null; fill: string | null; rect: Rect; shadow: number; tiles: FloorTile[] }

const isPlain = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/**
 * A floor's picture over a box: one picture px is `tile` canvas px. The picture is cropped where the box is
 * smaller (the crop moves with the box's place, as the compose tool's does), and mirrored and repeated where
 * the box is larger, so no seam shows and nothing is stretched.
 */
export function floorTiles(size: readonly [number, number], tile: number, rect: Rect): FloorTile[] {
  const [sw, sh] = size;
  if (!(tile > 0) || !(sw > 0) || !(sh > 0) || rect.width <= 0 || rect.height <= 0) return [];
  const fw = sw * tile;
  const fh = sh * tile;
  const ox = rect.width <= fw ? rect.x % Math.max(1, fw - rect.width) : 0;
  const oy = rect.height <= fh ? rect.y % Math.max(1, fh - rect.height) : 0;
  // One axis: the spans of the box, each with its crop of the picture.
  const spans = (at: number, length: number, full: number, offset: number): { at: number; length: number; from: number; flip: boolean }[] => {
    const out: { at: number; length: number; from: number; flip: boolean }[] = [];
    let done = 0;
    while (done < length - 1e-6) {
      const pos = offset + done;
      const cell = Math.floor(pos / full + 1e-9);
      const inCell = pos - cell * full;
      const take = Math.min(full - inCell, length - done);
      const flip = cell % 2 === 1;
      out.push({ at: at + done, length: take, from: flip ? full - inCell - take : inCell, flip });
      done += take;
    }
    return out;
  };
  const tiles: FloorTile[] = [];
  for (const row of spans(rect.y, rect.height, fh, oy)) {
    for (const col of spans(rect.x, rect.width, fw, ox)) {
      tiles.push({
        source: { x: col.from / tile, y: row.from / tile, width: col.length / tile, height: row.length / tile },
        rect: { x: col.at, y: row.at, width: col.length, height: row.length },
        flipX: col.flip, flipY: row.flip,
      });
    }
  }
  return tiles;
}

/** The floor behind a frame's element, or null: no frame, a hollow frame, a frame that paints its own middle, a box with no room. */
export function floorOf(register: KitRegister, piece: Piece | undefined, rect: Rect): Floor | null {
  if (piece === undefined || piece.floor === false || rect.width <= 0 || rect.height <= 0) return null;
  const hit = rowOf(register, piece);
  if (hit === null || hit.row.kind !== 'frame' || hit.row.fixed === true) return null;
  const row = hit.row;
  const named = typeof piece.floor === 'string' ? piece.floor : row.floor;
  const fill = piece.floor === undefined && row.middle !== 'own' && named === undefined ? row.floor_fill ?? null : null;
  if (named === undefined && fill === null) return null;
  if (!isPlain(row.floor_inset_pt)) return null;
  const laid = lay(register, piece, rect);
  if (laid.kind !== 'slices' || row.slice === undefined || row.slice_pt === undefined) return null;
  // The frame's own numbers are in pt at its own band; a frame drawn at another band has them at that factor.
  const perPt = (laid.scale * row.slice.top) / row.slice_pt;
  const inset = row.floor_inset_pt * perPt;
  const inner: Rect = { x: rect.x + inset, y: rect.y + inset, width: rect.width - inset * 2, height: rect.height - inset * 2 };
  if (inner.width <= 0 || inner.height <= 0) return null;
  const shadow = isPlain(row.inner_shadow_pt) ? row.inner_shadow_pt * perPt : 0;
  if (named === undefined) return { part: null, address: null, fill, rect: inner, shadow, tiles: [] };
  const floor = register.parts[named];
  if (floor === undefined || !isPlain(floor.px_per_pt) || floor.px_per_pt <= 0) return null;
  return { part: named, address: addressOf(floor.file), fill: null, rect: inner, shadow, tiles: floorTiles(floor.size, piece.pt / floor.px_per_pt, inner) };
}

/**
 * The soft dark edge inside a box, as steps: each a band `from` to `to` in from the edge with the share of the
 * shadow's colour it takes (a CSS `box-shadow: inset 0 0 <blur>`: a Gaussian of half the blur across the edge).
 */
export function shadowSteps(blur: number, steps: number): { from: number; to: number; share: number }[] {
  if (!(blur > 0) || !(steps > 0)) return [];
  const sigma = blur / 2;
  const reach = blur;
  const out: { from: number; to: number; share: number }[] = [];
  for (let i = 0; i < steps; i += 1) {
    const from = (reach * i) / steps;
    const to = (reach * (i + 1)) / steps;
    out.push({ from, to, share: 1 - phi((from + to) / 2 / sigma) });
  }
  return out;
}

/** The normal curve's share below z (Abramowitz and Stegun 26.2.17). */
function phi(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp((-z * z) / 2);
  const p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - p : p;
}
