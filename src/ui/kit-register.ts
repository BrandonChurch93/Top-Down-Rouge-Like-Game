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
 *  piece  the whole picture laid to the box.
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
  /** THE MARK of the pack (the sheets' pack writes the same): the original the picture was made from, or 'code'. */
  from?: string;
  made?: string;
}

export interface KitFace { family: string; file: string; weights: string }

/** `originals` is the pack's mark: each original's path and its sha256 (read by `npm run marks`, not by the painter). */
export interface KitRegister { version: number; originals?: Record<string, string>; fonts: { display?: KitFace }; parts: Record<string, KitPart> }

/** The register of a tree with no pack: every part is a stand-in and the words keep the stand-in face. */
export const NO_KIT: KitRegister = { version: 0, fonts: {}, parts: {} };

/** Where the pack lies in the built site, relative to the page (the site plays from any folder). */
export const PACK = 'assets/ui/';
/** Where the register lies in the tree. */
export const REGISTER_FILE = '/public/assets/ui/kit/register.json';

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
    fonts.display = { family: face.family, file: face.file, weights: face.weights };
  } else if (face !== undefined) faults.push('the display face gives no family, file and weights');
  return { register: { version: isSize(raw.version) ? raw.version : NO_KIT.version, fonts, parts }, faults };
}

const found = import.meta.glob<unknown>('/public/assets/ui/kit/register.json', { import: 'default', eager: true });
const read = readRegister(found[REGISTER_FILE]);

/** The register committed in the tree (NO_KIT where the tree has no pack), and what of it could not be read. */
export const COMMITTED: KitRegister = read.register;
export const COMMITTED_FAULTS: readonly string[] = read.faults;

/** What compose.ts tells of a part: its name, its state, and how many screen pixels one pt is at its element. */
export interface Piece { part: string; state?: string; pt: number }

/**
 * How a part is put on the canvas. `slices`: the picture cut at `cut`, drawn `width` by `height` of its own
 * pixels at `scale` from (x, y), so each corner keeps its shape. `whole`: the picture laid to the box.
 */
export type Laid =
  | { kind: 'stand_in' }
  | { kind: 'slices'; part: string; address: string; cut: Sides; x: number; y: number; width: number; height: number; scale: number }
  | { kind: 'whole'; part: string; address: string; x: number; y: number; width: number; height: number };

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
    const sx = rect.width / innerW;
    const sy = rect.height / innerH;
    return { kind: 'whole', part: name, address, x: rect.x - bleed.left * sx, y: rect.y - bleed.top * sy, width: w * sx, height: h * sy };
  }
  const frame = row.kind === 'frame' && row.slice !== undefined && row.slice_pt !== undefined;
  const cut: Sides = frame ? row.slice! : { left: row.caps?.[0] ?? 0, top: 0, right: row.caps?.[1] ?? 0, bottom: 0 };
  // The scale of the corners: a frame's by its slice_pt, a plate's by the box's height. A box smaller than its
  // corners draws them smaller, so no corner lies over another.
  let scale = frame ? (row.slice_pt! * piece.pt) / row.slice!.top : rect.height / innerH;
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

/** Every address the register's pictures are loaded from, each once. */
export function addressesOf(register: KitRegister): string[] {
  return [...new Set(Object.values(register.parts).map((row) => addressOf(row.file)))].sort();
}
