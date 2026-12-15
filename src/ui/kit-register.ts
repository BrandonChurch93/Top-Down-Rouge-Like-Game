// The register of the interface kit's painted parts (kit/REQUESTS.md R5): which part of a layout has a
// picture under public/assets/ui/, where the picture is cut (game-plan/LEAD-RULINGS.md LR479: the cut is the
// kit painter's, read here and never worked out), and the committed file of the display face.
// A part the register does not name is drawn as the stand-in of compose.ts, as before. Nothing is asked of
// the disk at run time: the register is read when the site is built, so with no register.json the built site
// loads nothing and every part is a stand-in. No Pixi here: this file is plain data and sums.
import { levels } from '../data/levels';
import styles from '../data/ui/styles.json';
import { glyphRuns } from './icon-strokes';
import { FAMILIES, type Family, type Rect } from './window-rule';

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
 * `turned` (SCHEMA.md l.459): the picture is an upright strip (the scroll bar) and is read lying down, its top at
 * the left; `size` is the file's own, as every row's, and `caps`, `slice` and `bleed` are of the picture as read.
 */
/**
 * Where a seat is drawn (`KitPart.seat`), every number the kit's own. `on`: the plates it stands on, by part;
 * `icons`: the icons it is for, by part. BOTH must hold: the planning's notes name a seat for those icons on
 * those plates and no other (the same plates carry other icons on Pause, Level up, the Store and the confirms).
 * The lengths are shares of the plate's drawn height: `across`, the socket's width; `in`, its middle from the
 * plate's left end; `rule_in`, the middle of the upright rule after it; `rule_tall` and `rule_thick`, the rule's
 * height and thickness; `gap`, the least clear room between the rule and the word. `icon`: how wide or high the
 * icon is drawn in the socket at its largest, a share of the socket's width. `rule_fill`: the rule's paint as a
 * layout writes a fill (a colour, or a gradient of the forms src/ui/compose.ts `washOf` reads).
 */
export interface SeatWord {
  on: string[]; icons: string[]; across: number; in: number; icon: number; rule_in: number; rule_tall: number; rule_thick: number; rule_fill: string; gap: number;
  /** KIT 41: the seat's least width as a share of the plate's drawn WIDTH: the seat grows by it (src/ui/seat.ts `growOf`). A row without it never grows. */
  across_least?: number;
  /** KIT 41: a paint laid under the rule, and how wide, as a share of the plate's height (grown as the seat is). The two go together; a row without them has no edge. */
  rule_edge?: string;
  rule_edge_thick?: number;
}

/**
 * THE WORDS' ROOMS ON A PLATE (`KitPart.words`; the lead's order of Dec 5, 2026, 7:55 PM MT, the two-line warning
 * plate: the kit "names its rooms in the record"). Every number is the kit's own, in px of the row's picture.
 * `lines`: how many lines of the name the plate holds. `name` and `kind`: the room of the name's lines and of the
 * kind word's line, px IN from the picture's left, top, right and bottom (as `well` is), so they hold at any
 * run. `studs`: the boxes of the studs' ink, [x, y, width, height]; a stud of the picture's right half keeps its
 * place from the right end. `taller`: the row of the same plate made for one line more.
 */
export interface PlateWords { lines: number; name: [number, number, number, number]; kind: [number, number, number, number]; studs: [number, number, number, number][]; taller?: string }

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
  /** How far a frame's band reaches in from its edge, in pt as drawn at its `slice_pt`: one number, or one a side (the record's key, research/round7/compose/dk/widgets.py l.2568, `ROW_BAND_PT`). No row of the committed register names it yet. */
  band_pt?: number | number[];
  /**
   * KIT 32 (pipeline/art/ui_kit.mjs, `TRIM`): the row's picture was made smaller once, to the largest size any
   * window draws it at. `size` and every px of the row (`slice`, `caps`, `well` and the rest) are then of the made
   * file, which is what the painter lays; `from` is the size of the picture as cut and `before` holds the px the
   * row gave on it. The numbers in pt (`slice_pt`, `band_pt`) are of the drawing and do not move.
   */
  trimmed?: { from?: [number, number]; before?: { slice?: Sides; caps?: [number, number]; well?: [number, number, number, number] } };
  floor_fill?: string;
  px_per_pt?: number;
  middle?: string;
  fixed?: boolean;
  /** A bar track's groove, or an art well's floor: px in from the left, the top, the right and the bottom of the picture (research/round7/compose/SCHEMA.md l.545). */
  well?: [number, number, number, number];
  /**
   * The well's own shape (SCHEMA.md l.544, "a bar fill cut to the shape of its track's well"; l.545, how the tool
   * reads it on the track's picture): a picture of the pack with the size, the caps and the bleed of the part's
   * own, white where the well is and clear elsewhere. The painter lays it as it lays the track and shows a fill
   * only inside it. Without it a fill lies in the well's box (`well`).
   */
  well_mask?: string;
  /**
   * THE RIMS (row O1446, "the dark row along a fill"; kit/REQUESTS.md, Q8's ask of Dec 5, 2026): a fill laid over
   * its track and shown inside the well's shape leaves a dark row along its edge. A track with room for it has
   * three words more. `rim`: the track with its well cut clear, a picture of the track's size, laid as the track
   * is laid. `well_under`: the well's shape grown beneath the rim; a NARROW picture (the track's two ends px for
   * px and the middle's columns between), so it is laid in the track's slices and never whole on the box.
   * `under`: how many px of the track's picture a fill's box grows by toward the well's walls. Where a row holds
   * the three the painter draws the fill in the grown box and the rim over it, both inside the grown shape, and
   * `well_mask` is not read (`rimmedOf`). A row without the three is drawn by `well_mask` as before.
   */
  rim?: string;
  well_under?: string;
  under?: number;
  /**
   * THE SEAT (the lead's ruling of Dec 5, 2026, 8:58 AM MT; the kit's part `button.seat`): the row of a round
   * socket a button's icon stands in says here where it is drawn; the painter draws it (src/ui/seat.ts).
   */
  seat?: SeatWord;
  /** THE WORDS' ROOMS of a plate that holds a name and its kind word (`PlateWords`). */
  words?: PlateWords;
  /**
   * A plate's inner edges (the slicing record's `clear_from`, research/round7/compose/SCHEMA.md l.541: "where the
   * art of the plate's two ends stops in the rows its content stands in"): how far in from the picture's left
   * and from its right, in the picture's pixels. Read by `clearOf`.
   */
  clear_from?: [number, number];
  /** The state the picture is already painted in (the slicing record's `painted_as`: a dead plate): that state's filter is not laid on it a second time. */
  painted_as?: string;
  turned?: boolean;
  /**
   * An icon whose ink is given one colour by code, its shape (the picture's alpha) kept (RULINGS-G2 P2C-147 (i);
   * compose.py l.148: a STAND-IN until the icon is painted in that ink): `ink` says so, `ink_colour` is the
   * colour, `#RRGGBB`. The picture is that of the part it is a copy of (the same `file`).
   */
  ink?: boolean;
  ink_colour?: string;
  /**
   * When the picture is held in memory (KIT 7, the kit's painter's mail of Dec 3, 2026, 12:31 PM MT): "menus"
   * is a picture no screen of a ride draws, let go while a ride runs; "over" one that only screens over a land
   * draw when its ride neither goes nor stands still, let go while it does (`Hold`); "run", any other word and
   * none stay.
   */
  hold?: string;
  /**
   * THE ROW'S WORD OF ITS WINDOW (`WINDOW_KEY`; the lead's ruling of Dec 4, 2026, 11:30 PM MT: "a row of the
   * kit's register may carry the word of a window's family ... such a row is fetched and decoded in that family
   * alone; a row without the word is as today"): a family of the window rule (src/ui/window-rule.ts `FAMILIES`),
   * or a list of them where windows share a painting. A loader told its window's family neither fetches nor
   * decodes a row of another family (`addressesOf`, `heldIn`). The layout of a family names its own row, as before.
   */
  window?: Family | readonly Family[];
  /**
   * THE ROW'S WORD OF ITS LAND (`LAND_KEY`; R225 of kit/REQUESTS.md, the lead's mail g3p24 of Dec 10, 2026,
   * 2:39 PM MT: "a row bearing the word land is loaded only while that land is the one the standing screen
   * shows, and is let go at a change of land ... the eight whole land pictures ... cannot stand in the menus
   * all at once"): ONE land's `code` as src/data/levels.json names it (the kit builder's yes of 3:09 PM MT to
   * the form: a string beside `hold` and `window`, never a list, for a painting is one land's). A loader told
   * the land neither fetches nor decodes a row of another land, and none with the word where no land is shown
   * (`addressesOf`, `heldIn`).
   */
  land?: string;
  /**
   * LINES LENT BY G3 (his yes of Dec 12, 2026, 9:56:15 PM MT; the keeper's row O3483): this word.
   * THE ROW'S WORD OF ITS PAGE (`SCREENS_KEY`; the keeper's row O3483, the lead's ruling kt110 (4) of Dec 12,
   * 2026: "the page paintings that never stand together (the Ending, the forge, Mount won and the like) are
   * held ONE AT A TIME: the app takes a page painting up when its page opens and lets it go when the page
   * closes"): the `id`s of the screens whose layouts lay the row, as the data names them (src/data/ui), ALWAYS
   * A LIST (the kit builder's name and form, his mail of Dec 12, 2026, 9:31 PM MT: a prompt that stands over a
   * page draws the page behind it, so a painting stands under more than one id). A loader told the page that
   * stands neither fetches nor decodes a row whose list does not name it, and none with the word where no page
   * is told (`addressesOf`, `heldIn`).
   */
  screens?: readonly string[];
  /** THE MARK of the pack (the sheets' pack writes the same): the original the picture was made from, or 'code'. */
  from?: string;
  made?: string;
  /**
   * A plate whose painted run is one unit of that many px over and over, a stud in each, the stud from `stud[0]`
   * to `stud[1]` px of the unit (SCHEMA.md l.632; compose.py `unit_run`: "the two caps are laid whole and the run
   * in whole units, each stud at its painted shape and evenly apart, the plain rail between cut or run on,
   * nothing stretched"). The stronger form's band (bar.boss.dread) is the one row that holds it.
   */
  unit?: number;
  stud?: [number, number];
  /**
   * The slicing record's own kind where it is none of the register's three. "stretch" (SCHEMA.md l.634): "the
   * whole picture is resampled once to the element's box and never cut, mirrored or tiled" (the band's floor,
   * bar.boss.dread.floor). Any other word is not read.
   */
  kit_kind?: string;
  /**
   * A FRAME'S LONG RUN IN REPEATED LENGTHS (kit/REQUESTS.md R210, line 2; the lead's g3p12 of Dec 9, 2026). The
   * run between two corners is one stretched piece where the row says nothing; on a long box that draws the
   * painted stone out into streaks beside the crisp corners. With this word the run is laid as the painted run
   * over and over (`repeatRun`): "mirror" for a picture as it is, "tile" where the kit painted a run whose two
   * ends meet. Read on a row of kind frame alone; any other word is said and left unread.
   */
  repeat?: Repeat;
  /**
   * A PIECE THAT FILLS ITS BOX TO THE EDGE (kit/REQUESTS.md R238; the lead's kt112 of Dec 12, 2026: "a piece
   * under an element with bleed true fills its box to the edge, the spare cut away, the foot kept"). A piece is
   * laid whole, as large as its box holds, where the row says nothing: on a box of another shape that leaves
   * ground bare beside or over it. With this word the picture is laid at its own shape as small as COVERS the
   * box (`fillCrop`): "foot", its foot on the box's foot and its middle on the box's middle, what the box does
   * not hold cut away at the top and evenly at the two sides (the kit builder's word, for the stall behind the
   * mount). PICK J101: the ROW says it, never the element (`lay` is told nothing of an element's `bleed`, and
   * the crest, the seal and its star stand under such elements and stay whole). Read on a row of kind piece
   * that is laid whole at its own shape (no floor, no `stretch`, not turned, in no one ink, no pack of strips);
   * any other word, and the word on any other row, is said and left unread.
   */
  fill?: Fill;
  /**
   * A picture written as the strips of its band (kit/REQUESTS.md R210, line 1): how far each strip reaches in
   * from the picture's edge, in whole px of the picture (its bleed counted). The row's `file` is then the PACK
   * (`stripBoxes`; tests/ui/kit-register/strips.py writes and reads it): the four strips alone, the middle they
   * leave, which is clear on the whole, not stored. Every other number of the row stays the whole picture's.
   * Read on a piece laid whole and on a frame, whose strips are held to nothing of its slices; a row whose
   * word cannot be laid is left out and said, for its file is no picture to draw whole.
   */
  strips?: Sides;
}

/** How a frame's run is laid in repeated lengths (`KitPart.repeat`). */
export const REPEATS = ['mirror', 'tile'] as const;
export type Repeat = (typeof REPEATS)[number];
/** How a piece fills its box to the edge (`KitPart.fill`). */
export const FILLS = ['foot'] as const;
export type Fill = (typeof FILLS)[number];
/**
 * One length of a frame's run laid in repeated lengths, in px of the picture at the corners' scale: the whole
 * painted run drawn `length` px long, `at` px after the corner the run starts from, `mirrored` end for end
 * where it is every other one.
 */
export interface RunPiece { at: number; length: number; mirrored: boolean }
/** A frame's runs in repeated lengths: `across` for the top and the bottom run, `down` for the left and the right one; null where the box leaves that run no length. */
export interface FrameRuns { across: RunPiece[] | null; down: RunPiece[] | null }
/** The px of the whole picture a strip carries about it in the pack: a crop drawn larger than painted reads its true neighbour at its edge. A shape of the file, no number of the game. */
export const STRIP_APRON = 1;
/** One strip of a pack: `of` its box in the whole picture, `source` its box in the pack (the apron not counted), `turned` where it lies a quarter turned with the clock, as the file of a row with `turned`. */
export interface Strip { of: Rect; source: Rect; turned: boolean }
/** What a laid picture written as strips rides with: the whole picture's size and how far its strips reach in. */
export interface Packed { size: [number, number]; reach: Sides }
/** The pack of a picture `size` px large whose strips reach `reach` px in: its own size and its four strips (top, bottom, left, right). */
export function stripBoxes(size: readonly [number, number], reach: Sides): { pack: [number, number]; strips: Strip[] } {
  const [w, h] = size;
  const side = h - reach.top - reach.bottom;
  const gap = STRIP_APRON + STRIP_APRON;
  // One under the other from the pack's top, each an apron in from the pack's left; a side strip lies with its length across.
  let y = STRIP_APRON;
  const next = (of: Rect, turned: boolean): Strip => {
    const [width, height] = turned ? [of.height, of.width] : [of.width, of.height];
    const strip: Strip = { of, source: { x: STRIP_APRON, y, width, height }, turned };
    y += height + gap;
    return strip;
  };
  const strips = [
    next({ x: 0, y: 0, width: w, height: reach.top }, false),
    next({ x: 0, y: h - reach.bottom, width: w, height: reach.bottom }, false),
    next({ x: 0, y: reach.top, width: reach.left, height: side }, true),
    next({ x: w - reach.right, y: reach.top, width: reach.right, height: side }, true),
  ];
  return { pack: [Math.max(w, side) + gap, y - STRIP_APRON], strips };
}
/**
 * A box of the whole picture as the pack holds it: for every strip that holds a part of it, that part (`of`, in
 * the whole picture's px) and its box in the pack. Upright: as far in from the strip's corner as in the whole.
 * Turned with the clock: as far from the strip's right end as from its top in the whole, and as far from its top
 * as from its left. What no strip holds is the clear middle and has no part.
 */
function inPack(packed: Packed, box: Rect): { of: Rect; source: Rect; turned: boolean }[] {
  const out: { of: Rect; source: Rect; turned: boolean }[] = [];
  for (const strip of stripBoxes(packed.size, packed.reach).strips) {
    const { of, source } = strip;
    const [x, y] = [Math.max(box.x, of.x), Math.max(box.y, of.y)];
    const [width, height] = [Math.min(box.x + box.width, of.x + of.width) - x, Math.min(box.y + box.height, of.y + of.height) - y];
    if (!(width > 0 && height > 0)) continue;
    const [across, down] = [x - of.x, y - of.y];
    out.push(strip.turned
      ? { of: { x, y, width, height }, source: { x: source.x + of.height - down - height, y: source.y + across, width: height, height: width }, turned: true }
      : { of: { x, y, width, height }, source: { x: source.x + across, y: source.y + down, width, height }, turned: false });
  }
  return out;
}
/** The record's kind of a picture laid whole on its box, whatever the box's shape. */
export const STRETCH = 'stretch';
/** One piece of a run laid in units, in the picture's own px: `width` px read from column `from`, laid `at` px right of the left cap. */
export interface UnitPiece { at: number; from: number; width: number }

/** `features` is the face's OpenType features as the styles word them (src/data/ui/styles.json `features`): the lining, tabular figures the screens were composed with. */
export interface KitFace { family: string; file: string; weights: string; features?: string }

/**
 * A bar's fill made by code, no picture (research/round7/compose/SCHEMA.md l.458, l.616; compose.py `ramp_rows`):
 * a ramp from `top` to `bottom` with a soft gloss line, or with `flat` flat bands: `top` down to `split` of the
 * height (the middle where not given), `bottom` below it, and the gloss a flat band `gloss_h` of the height high
 * with its middle at `gloss_at`, at `gloss_strength` (0: no gloss). The colours are `#RRGGBB`.
 */
export interface Ramp { kind: 'ramp'; top: string; bottom: string; gloss: string; flat?: boolean; split?: number; gloss_h?: number; gloss_at?: number; gloss_strength: number }

/**
 * A plate drawn by code, no picture (SCHEMA.md l.551; compose.py `dashed`: the spent tool's): a dashed outline
 * with rounded corners and a see-through dark face. `painted_as` names the state the part is already painted in
 * (the state's filter is not laid on it a second time); `content` is the library's, not read here.
 */
export interface Dashed { kind: 'dashed'; stroke: string; face: string; face_alpha: number; line_pt: number; dash_pt: number; gap_pt: number; radius_pt: number; content?: string; painted_as?: string }

/** How a stroke's ends and its corners are drawn: the canvas's own words for them (and SVG's `stroke-linecap`, `stroke-linejoin`). */
export const LINE_ENDS = ['butt', 'round', 'square'] as const;
export const LINE_JOINS = ['miter', 'round', 'bevel'] as const;
/**
 * An icon the record draws by strokes in the label's colour, no picture (research/round7/compose/icons.json; the
 * kit's register carries it as a row of kind glyph): `strokes` are paths of moves and straight lines (SVG's `d`)
 * in a box of `box`, each `width` wide in that box's measure; `cap` is how a stroke ends, `join` how it turns.
 * The row's other words (its `ink`, the record's own fragment under `glyph`, where the record lies) are the
 * kit's notes and are not read: the colour is the one the composer tells on the icon's box.
 */
export interface Glyph { kind: 'glyph'; box: [number, number]; strokes: { d: string; width: number }[]; cap: (typeof LINE_ENDS)[number]; join: (typeof LINE_JOINS)[number] }
/** A part the slicing record draws by code: the record's own numbers, carried by the register under `by_code`. */
export type ByCode = Ramp | Dashed | Glyph;

/**
 * `originals` is the pack's mark: each original's path and its sha256 (read by `npm run marks`, not by the painter).
 * `by_code` are the parts with no picture that the record draws by code, by the layout's name of the part.
 */
export interface KitRegister {
  version: number; originals?: Record<string, string>; fonts: { display?: KitFace }; parts: Record<string, KitPart>; by_code?: Record<string, ByCode>;
  /** The screens that ask the time over a ride (`asksOver`), by their ids: the kit's builder's list, written by its tool (pipeline/art/ui_kit.mjs `asksOver`). */
  over_screens?: readonly string[];
  /** The length of the soft end of a list that is cut, in the layout's unit (row O1740 of work/OWED.md; the kit's word, pipeline/art/ui_kit.mjs `LIST_FADE`): the painter's rule reads it (src/ui/paint.ts `endBands`). Absent where the kit names none: the hard cut of before. */
  list_fade?: { pt: number };
}

/** The key of a row's word of its window (`KitPart.window`). */
export const WINDOW_KEY = 'window';
const isFamily = (v: unknown): v is Family => (FAMILIES as readonly unknown[]).includes(v);
/** Whether a row's word of its window is one the window rule knows: a family, or a list of families with one at least. */
const isWindowWord = (v: unknown): v is Family | readonly Family[] => isFamily(v) || (Array.isArray(v) && v.length > 0 && v.every(isFamily));
/** Whether a row is a window's: every row where no family is told, a row without the word in every family, a row with the word in its own alone. */
const inWindow = (row: KitPart, family: Family | null | undefined): boolean =>
  family === null || family === undefined || row.window === undefined || (typeof row.window === 'string' ? row.window === family : row.window.includes(family));

/** The key of a row's word of its land (`KitPart.land`). */
export const LAND_KEY = 'land';
/** The lands' codes, the data's own (src/data/levels.json). */
const LAND_CODES: readonly string[] = levels.map((land) => land.code).filter((code): code is string => code !== undefined);
/** Whether a row's word of its land is a land's code of the data. */
const isLandWord = (v: unknown): v is string => typeof v === 'string' && LAND_CODES.includes(v);
/**
 * Whether a row is a land's: every row where nothing is told of the land (`land` left out: the register's own
 * list, as before the word), a row without the word under every land and under none, a row with the word under
 * its own land alone (told `null`, no land is shown, and no row with the word is in).
 */
const inLand = (row: KitPart, land: string | null | undefined): boolean => land === undefined || row.land === undefined || row.land === land;

// LINES LENT BY G3 (his yes of Dec 12, 2026, 9:56:15 PM MT; the keeper's row O3483): the key, the word's shape and `inPage`, to the blank line.
/** The key of a row's word of its page (`KitPart.screens`). */
export const SCREENS_KEY = 'screens';
/** Whether a row's word of its page is of the word's shape: a list of screens' ids, none empty, one at least. Which screens the data has is not asked here. */
const isScreensWord = (v: unknown): v is readonly string[] => Array.isArray(v) && v.length > 0 && v.every((id) => typeof id === 'string' && id.length > 0);
/**
 * Whether a row is a page's: every row where nothing is told of the page (`page` left out: the register's own
 * list, as before the word), a row without the word under every page and under none, a row with the word under
 * the pages its list names alone (told `null`, no page stands, and no row with the word is in).
 */
const inPage = (row: KitPart, page: string | null | undefined): boolean => page === undefined || row.screens === undefined || (page !== null && row.screens.includes(page));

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

/**
 * A frame's slice in px of its picture AS CUT: the one the row says it had before the kit made its picture
 * smaller (`trimmed.before`), else the row's own. What a measure made on the cut picture is held to (the band of
 * tests/ui/binders/codex_band.json); the painter lays the made file and reads the row's own `slice`.
 */
export function sliceAsCut(row: KitPart): Sides | undefined {
  const was = row.trimmed?.before?.slice;
  return isSides(was) ? was : row.slice;
}

const SIDE_NAMES = ['left', 'top', 'right', 'bottom'] as const;
/**
 * Why a row's `strips` cannot be laid, or null. Such a row is left out: its file is a pack, no picture to draw
 * whole. The word is four whole lengths in from the picture's edges, on a piece laid whole or on a frame. It
 * tells how the picture is stored, never how it is laid: a frame's strips are held to nothing of its slices
 * (the kit measures the band; where it is thinner than a slice, the slice's clear rest is not stored).
 */
function stripsFault(row: Record<string, unknown>, size: [number, number]): string | null {
  const strips = row.strips;
  if (!isSides(strips) || !SIDE_NAMES.every((side) => Number.isInteger(strips[side]))) return 'carries `strips` that are no four whole lengths';
  if (SIDE_NAMES.every((side) => strips[side] === 0)) return 'carries `strips` of no thickness';
  if (strips.left + strips.right > size[0] || strips.top + strips.bottom > size[1]) return 'carries `strips` wider or higher than its picture';
  if (row.kind === 'plate') return 'is a plate written as `strips` (a piece laid whole and a frame are)';
  if (row.turned === true) return 'is turned and written as `strips`';
  if (row.ink === true) return 'is drawn in one ink and written as `strips`';
  if (row.kind === 'piece' && row.px_per_pt !== undefined) return 'is a floor written as `strips`';
  return null;
}
/** What is said of a row whose file another row tells otherwise. */
const PACK_FAULT = 'names a file that another row tells with other `strips` or with none: a file is a pack for every row that names it or for none';
const REPEAT_FAULT = `carries a \`repeat\` that is not read (the word is one of ${REPEATS.join(', ')}, on a row of kind frame): the row is drawn with its one stretched run`;
const FILL_FAULT = `carries a \`fill\` that is not read (the word is one of ${FILLS.join(', ')}, on a row of kind piece that is laid whole at its own shape: no floor, no stretched, turned or inked picture, no pack of strips): the row is laid as it is without it`;
/** Whether a row's `fill` can be laid: a word of `FILLS`, on a piece laid whole at its own shape and drawn as its file is. */
const fills = (row: Record<string, unknown>): boolean =>
  row.kind === 'piece' && FILLS.includes(row.fill as Fill) && row.px_per_pt === undefined && row.kit_kind !== STRETCH && row.turned !== true && row.ink !== true && row.strips === undefined;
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
  if (row.painted_as !== undefined && typeof row.painted_as !== 'string') return 'is painted as a state that is no name';
  if (row.well_mask !== undefined && !isFile(row.well_mask)) return 'names a well shape that is no file of the pack';
  if (row.rim !== undefined && !isFile(row.rim)) return 'names a rim that is no file of the pack';
  if (row.well_under !== undefined && !isFile(row.well_under)) return 'names a grown well shape that is no file of the pack';
  if (row.under !== undefined && !isSize(row.under)) return 'gives an `under` that is no length in px';
  if (row.turned !== undefined && typeof row.turned !== 'boolean') return 'is turned by a word that is no yes or no';
  if (row.ink !== undefined && typeof row.ink !== 'boolean') return 'is in an ink by a word that is no yes or no';
  if (row.ink === true && !isHex(row.ink_colour)) return 'is drawn in one ink and gives no ink_colour of the form #RRGGBB';
  if (row.strips !== undefined) return stripsFault(row, row.size);
  return null;
}

const SEAT_FAULT = 'gives a `seat` that is not well made (the plates it stands on, the icons it is for, its seven lengths, its rule\'s paint): the seat is not read, the row is';
/** The lengths of a seat that may be nothing (a place, a room) and those that may not (a size). */
const SEAT_PLACES = ['in', 'rule_in', 'gap'] as const;
const SEAT_SIZES = ['across', 'icon', 'rule_tall', 'rule_thick'] as const;
const SEAT_MORE = ['across_least', 'rule_edge_thick'] as const;
function isSeat(v: unknown): v is SeatWord {
  if (!isObject(v)) return false;
  const names = (list: unknown): boolean => Array.isArray(list) && list.length > 0 && list.every((part) => typeof part === 'string' && part.length > 0);
  if (!names(v.on) || !names(v.icons)) return false;
  if (typeof v.rule_fill !== 'string' || v.rule_fill.length === 0) return false;
  if (!SEAT_PLACES.every((word) => isSize(v[word])) || !SEAT_SIZES.every((word) => isSize(v[word]) && v[word] > 0)) return false;
  // KIT 41: the three words more may each be lacking; given, each is well made, and the edge's two go together.
  if (!SEAT_MORE.every((word) => v[word] === undefined || (isSize(v[word]) && v[word] > 0))) return false;
  if (v.rule_edge !== undefined && (typeof v.rule_edge !== 'string' || v.rule_edge.length === 0)) return false;
  return (v.rule_edge === undefined) === (v.rule_edge_thick === undefined);
}

const isHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
const isShare = (v: unknown): v is number => isSize(v) && v <= 1;

/**
 * Why a row of `by_code` cannot be drawn, or null. No number of the compose tool's own is typed here (its
 * defaults for a gloss, a dash, a radius): a row gives every number it is drawn by, or it is left out and said.
 * The one thing not asked is a flat ramp's `split`, which is the middle where not given (SCHEMA.md l.616).
 */
function codeFaultOf(row: unknown): string | null {
  if (!isObject(row)) return 'is no row';
  if (row.kind === 'ramp') {
    for (const colour of ['top', 'bottom', 'gloss']) if (!isHex(row[colour])) return `is a ramp with no ${colour} of the form #RRGGBB`;
    if (!isShare(row.gloss_strength)) return 'is a ramp with no gloss_strength (0: no gloss)';
    if (row.gloss_strength > 0 && !(isShare(row.gloss_h) && isShare(row.gloss_at))) return 'is a ramp with a gloss and no gloss_h and gloss_at';
    if (row.split !== undefined && !isShare(row.split)) return 'is a ramp with a split that is no share of its height';
    return null;
  }
  if (row.kind === 'dashed') {
    for (const colour of ['stroke', 'face']) if (!isHex(row[colour])) return `is a dashed plate with no ${colour} of the form #RRGGBB`;
    if (!isShare(row.face_alpha)) return 'is a dashed plate with no face_alpha';
    for (const length of ['line_pt', 'dash_pt', 'gap_pt', 'radius_pt']) if (!isSize(row[length])) return `is a dashed plate with no ${length}`;
    if (!((row.dash_pt as number) > 0)) return 'is a dashed plate with no dash';
    return null;
  }
  if (row.kind === 'glyph') {
    if (!isPair(row.box) || !(row.box[0] > 0 && row.box[1] > 0)) return 'is a glyph with no box of a width and a height';
    if (!Array.isArray(row.strokes) || row.strokes.length === 0) return 'is a glyph with no strokes';
    for (const stroke of row.strokes as unknown[]) {
      if (!isObject(stroke) || typeof stroke.d !== 'string' || !isSize(stroke.width) || !(stroke.width > 0)) return 'is a glyph with a stroke that gives no d and no width';
    }
    if (glyphRuns(row as unknown as Glyph) === null) return 'is a glyph with a stroke that is no run of straight lines';
    if (!(LINE_ENDS as readonly unknown[]).includes(row.cap)) return `is a glyph with no cap of ${LINE_ENDS.join(', ')}`;
    if (!(LINE_JOINS as readonly unknown[]).includes(row.join)) return `is a glyph with no join of ${LINE_JOINS.join(', ')}`;
    return null;
  }
  return 'is drawn by code in no kind this painter draws (ramp, dashed, glyph)';
}

const WORDS_FAULT = 'gives `words` that are not well made (the lines it holds, the name\'s room, the kind word\'s room, its studs\' boxes): the rooms are not read, the row is';
const isFour = (v: unknown): v is [number, number, number, number] => Array.isArray(v) && v.length === FOUR_SIDES && v.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0);
/** The four sides of a room, the four numbers of a box: a count of a shape, no number of the game. */
const FOUR_SIDES = 4;
function isPlateWords(v: unknown): v is PlateWords {
  if (!isObject(v)) return false;
  return typeof v.lines === 'number' && Number.isInteger(v.lines) && v.lines >= 1 && isFour(v.name) && isFour(v.kind)
    && Array.isArray(v.studs) && v.studs.every((stud) => isFour(stud) && stud[2] > 0 && stud[3] > 0)
    && (v.taller === undefined || (typeof v.taller === 'string' && v.taller.length > 0));
}

/** The register of a file's content; a row that cannot be drawn is left out and said. */
export function readRegister(raw: unknown): { register: KitRegister; faults: string[] } {
  if (!isObject(raw)) return { register: NO_KIT, faults: raw === undefined ? [] : ['the register is no object'] };
  const faults: string[] = [];
  const parts: Record<string, KitPart> = {};
  // A file is a pack for every row that names it or for none (R210, line 1): the files told two ways, one row
  // with `strips` and another with none or with others. Every row of such a file is left out and said.
  const told = new Map<string, Set<string>>();
  for (const row of Object.values(isObject(raw.parts) ? raw.parts : {})) {
    if (!isObject(row) || typeof row.file !== 'string') continue;
    told.set(row.file, (told.get(row.file) ?? new Set<string>()).add(JSON.stringify(row.strips ?? null)));
  }
  for (const [name, row] of Object.entries(isObject(raw.parts) ? raw.parts : {})) {
    const fault = faultOf(row) ?? (isObject(row) && typeof row.file === 'string' && told.get(row.file)!.size > 1 ? PACK_FAULT : null);
    if (fault !== null) { faults.push(`${name} ${fault}`); continue; }
    // A row is never lost for a word the painter cannot read: a `seat` it cannot lay by (ill made, or a word of
    // another kind under that name) and a word of its window that is no family of the window rule are each said
    // and left unread, and the row is drawn as it is without them (in every window, never bare).
    const read = { ...(row as Record<string, unknown>) };
    const said = faults.length;
    if (read.seat !== undefined && !isSeat(read.seat)) { delete read.seat; faults.push(`${name} ${SEAT_FAULT}`); }
    if (read.words !== undefined && !isPlateWords(read.words)) { delete read.words; faults.push(`${name} ${WORDS_FAULT}`); }
    if (read.repeat !== undefined && !(read.kind === 'frame' && REPEATS.includes(read.repeat as Repeat))) { delete read.repeat; faults.push(`${name} ${REPEAT_FAULT}`); }
    if (read.fill !== undefined && !fills(read)) { delete read.fill; faults.push(`${name} ${FILL_FAULT}`); }
    if (read[WINDOW_KEY] !== undefined && !isWindowWord(read[WINDOW_KEY])) {
      delete read[WINDOW_KEY];
      faults.push(`${name} carries a word of its window that is no family of the window rule (${FAMILIES.join(', ')})`);
    }
    // A word of its land that is no land's code of the data is said and left unread, as the window's.
    if (read[LAND_KEY] !== undefined && !isLandWord(read[LAND_KEY])) {
      delete read[LAND_KEY];
      faults.push(`${name} carries a word of its land that is no land's code of the data (${LAND_CODES.join(', ')})`);
    }
    // LINES LENT BY G3 (his yes of Dec 12, 2026, 9:56:15 PM MT; the keeper's row O3483): this reading, five lines.
    // A word of its page that is no list of screens' ids is said and left unread, as the window's and the land's.
    if (read[SCREENS_KEY] !== undefined && !isScreensWord(read[SCREENS_KEY])) {
      delete read[SCREENS_KEY];
      faults.push(`${name} carries a word of its page that is no list of screens' ids`);
    }
    parts[name] = faults.length === said ? (row as KitPart) : (read as unknown as KitPart);
  }
  for (const [name, row] of Object.entries(parts)) {
    for (const [state, to] of Object.entries(row.states ?? {})) if (parts[to] === undefined) faults.push(`${name} names ${to} for ${state}, which is no part of the register`);
    if (row.words?.taller !== undefined && parts[row.words.taller]?.words === undefined) faults.push(`${name} names ${row.words.taller} for one line more, which is no part of the register with rooms of its own`);
  }
  const face = isObject(raw.fonts) ? raw.fonts.display : undefined;
  const fonts: KitRegister['fonts'] = {};
  if (isObject(face) && typeof face.family === 'string' && face.family.length > 0 && isFile(face.file) && typeof face.weights === 'string') {
    fonts.display = { family: face.family, file: face.file, weights: face.weights, ...(typeof face.features === 'string' && face.features.length > 0 ? { features: face.features } : {}) };
  } else if (face !== undefined) faults.push('the display face gives no family, file and weights');
  const byCode: Record<string, ByCode> = {};
  for (const [name, row] of Object.entries(isObject(raw.by_code) ? raw.by_code : {})) {
    const fault = codeFaultOf(row);
    if (fault === null) byCode[name] = row as ByCode;
    else faults.push(`${name} ${fault}`);
  }
  // The screens that ask the time over a ride: a list of names, or none (a list that is no list of names is no fault of a part and names no screen).
  const over = Array.isArray(raw.over_screens) && raw.over_screens.every((id) => typeof id === 'string' && id.length > 0) ? (raw.over_screens as string[]) : undefined;
  // The soft end of a cut list: a length over 0, or no word (one that is no number, or not over 0, is never read as 0 px).
  const soft = isObject(raw.list_fade) && isSize(raw.list_fade.pt) && raw.list_fade.pt > 0 ? raw.list_fade.pt : undefined;
  return { register: { version: isSize(raw.version) ? raw.version : NO_KIT.version, fonts, parts, ...(Object.keys(byCode).length > 0 ? { by_code: byCode } : {}), ...(over !== undefined ? { over_screens: [...over] } : {}), ...(soft !== undefined ? { list_fade: { pt: soft } } : {}) }, faults };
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
/**
 * `upright`: a `turned` plate asked STANDING, the file as it is, its caps at the top and the foot and as wide as
 * the box (the thumb of a list's scroll bar, which scrolls down: src/ui/compose.ts `scrollBar`; the look
 * sample's settings.173). Without it a turned part is read lying down, as its row says.
 */
/**
 * `wears`: the bought look the element says its part wears, by the look's data id (src/ui/layouts.ts
 * `LayoutElement.wears`; row O3262). Told and not drawn: `rowOf` and `lay` do not read it, and the part's own
 * row draws as before, until the kit holds the looks' pictures.
 */
export interface Piece { part: string; state?: string; pt: number; unit?: number; slice_pt?: number; floor?: string | false; upright?: true; wears?: string }

/**
 * How a part is put on the canvas. `slices`: the picture cut at `cut`, drawn `width` by `height` of its own
 * pixels at `scale` from (x, y), so each corner keeps its shape. `whole`: the picture at its own shape.
 * `tiles`: a floor used as a part of its own, cropped to the box.
 */
export type Laid =
  | { kind: 'stand_in' }
  | { kind: 'slices'; part: string; address: string; cut: Sides; x: number; y: number; width: number; height: number; scale: number; turned?: true; ink?: string; /** A plate with `unit`: its run between the caps, piece by piece, in place of the one stretched run. */ units?: UnitPiece[]; /** A frame with `repeat`: its four runs in repeated lengths, in place of the one stretched run a side. */ runs?: FrameRuns; /** A frame written as strips: its file is the pack. */ strips?: Packed }
  | { kind: 'whole'; part: string; address: string; x: number; y: number; width: number; height: number; turned?: true; ink?: string; /** A piece written as strips: its file is the pack. */ strips?: Packed }
  | { kind: 'tiles'; part: string; address: string; tiles: FloorTile[] };

const STAND_IN: Laid = { kind: 'stand_in' };
const NO_BLEED: Sides = { left: 0, top: 0, right: 0, bottom: 0 };

/** The states the styles make on a part's own picture by a glow or a filter, or leave as it is (src/data/ui/styles.json `states`; src/ui/state-look.ts). */
const STYLE_STATES: Record<string, unknown> = styles.states;
const ofStyles = (state: string): boolean => Object.hasOwn(STYLE_STATES, state) && isObject(STYLE_STATES[state]);

/**
 * The row that draws a part in a state, or null: the stand-in face is drawn.
 *  no state: the part's own row.
 *  a state the part's row names a picture for: that picture's row; null where the register has no such row.
 *  a state of the styles (`focused`, `disabled`, ...): the part's own row, which the painter draws in the
 *    state's look (the lead's ruling of Dec 3, 2026, 9:21 AM MT, point 2).
 *  any other state: null. The part's own picture is the picture of another state of it (a strip asked in
 *    gold where the kit has painted iron only), and a word made for the state asked would stand on it (the
 *    lead's ruling of Dec 3, 2026, 1:31 PM MT: "rowOf's stand-in face: YES"; 8:56 AM MT: "NO fallback in
 *    rowOf [...] the plain plate is the honest sign that a piece is missing").
 */
export function rowOf(register: KitRegister, piece: Piece): { name: string; row: KitPart } | null {
  const row = register.parts[piece.part];
  if (row === undefined) return null;
  if (piece.state === undefined) return { name: piece.part, row };
  if (row.states !== undefined && Object.hasOwn(row.states, piece.state)) {
    const to = row.states[piece.state]!;
    const other = register.parts[to];
    return other !== undefined ? { name: to, row: other } : null;
  }
  return ofStyles(piece.state) ? { name: piece.part, row } : null;
}

/** How the part of an element is drawn in its box: by its picture where the register has one, else as the stand-in. */
export function lay(register: KitRegister, piece: Piece | undefined, rect: Rect): Laid {
  if (piece === undefined || rect.width <= 0 || rect.height <= 0) return STAND_IN;
  const hit = rowOf(register, piece);
  if (hit === null) return STAND_IN;
  const { name, row } = hit;
  const address = addressOf(row.file);
  const bleed = row.bleed ?? NO_BLEED;
  // A turned plate asked standing (`Piece.upright`): the file as it is, never turned by the painter. The row's
  // caps and bleed are of the picture as read, lying, its top at the left: the read picture's left is the file's
  // top, its top the file's right, its right the file's foot, its foot the file's left. As wide as the box; a
  // box shorter than the two caps draws them smaller, so no cap lies over the other.
  if (piece.upright === true && row.turned === true && row.kind === 'plate') {
    const out: Sides = { left: bleed.bottom, top: bleed.left, right: bleed.top, bottom: bleed.right };
    const caps = { top: row.caps?.[0] ?? 0, bottom: row.caps?.[1] ?? 0 };
    let scale = rect.width / (row.size[0] - out.left - out.right);
    if (caps.top + caps.bottom > 0) scale = Math.min(scale, rect.height / (caps.top + caps.bottom));
    if (!(scale > 0)) return STAND_IN;
    return {
      kind: 'slices', part: name, address, scale,
      cut: { left: out.left, top: caps.top + out.top, right: out.right, bottom: caps.bottom + out.bottom },
      x: rect.x - out.left * scale, y: rect.y - out.top * scale,
      width: rect.width / scale + out.left + out.right, height: rect.height / scale + out.top + out.bottom,
      ...(row.ink === true && row.ink_colour !== undefined ? { ink: row.ink_colour } : {}),
    };
  }
  // A turned picture is read lying down: its file's height is its width as read. What is laid is told of the
  // picture as read (its sides, its place and its size); `turned` tells the painter to lay the file a quarter back.
  // A picture drawn in one ink is laid as any other; `ink` tells the painter the colour.
  const how = { ...(row.turned === true ? { turned: true as const } : {}), ...(row.ink === true && row.ink_colour !== undefined ? { ink: row.ink_colour } : {}) };
  const [w, h] = row.turned === true ? [row.size[1], row.size[0]] : row.size;
  const innerW = w - bleed.left - bleed.right;
  const innerH = h - bleed.top - bleed.bottom;
  // A picture written as strips is laid where the whole picture is; what is laid tells the painter that its file is the pack.
  const packed = row.strips !== undefined ? { strips: { size: row.size, reach: row.strips } } : {};
  if (row.kind === 'piece') {
    // A floor used as a part of its own is cropped to the box at its own scale (a field has no top: never turned).
    if (isPlain(row.px_per_pt) && row.px_per_pt > 0) return { kind: 'tiles', part: name, address, tiles: floorTiles(row.size, piece.pt / row.px_per_pt, rect) };
    // The record's `stretch`: the whole picture on the box, resampled once (its bleed outside the box, as any picture's).
    if (row.kit_kind === STRETCH) {
      const [sx, sy] = [rect.width / innerW, rect.height / innerH];
      return { kind: 'whole', part: name, address, x: rect.x - bleed.left * sx, y: rect.y - bleed.top * sy, width: w * sx, height: h * sy, ...how, ...packed };
    }
    // A piece that fills its box (the row's `fill`): one crop of the picture over the whole box, nothing past it.
    if (row.fill !== undefined) return { kind: 'tiles', part: name, address, tiles: [fillCrop([innerW, innerH], bleed, rect)] };
    // Any other piece is laid whole at its own shape, as large as the box holds, centred (the compose tool's `object-fit: contain`).
    const s = Math.min(rect.width / innerW, rect.height / innerH);
    return { kind: 'whole', part: name, address, x: rect.x + (rect.width - innerW * s) / 2 - bleed.left * s, y: rect.y + (rect.height - innerH * s) / 2 - bleed.top * s, width: w * s, height: h * s, ...how, ...packed };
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
  // A plate painted as one unit over and over: its run in whole units (never a turned one: no row is both).
  const units = !frame && row.turned !== true ? unitRun(row, rect.width / scale - acrossX) : null;
  // A frame with `repeat`: its runs in repeated lengths (never a turned one: no row is both). The run across is
  // what the box leaves between the left and the right corner, the run down between the top and the bottom one,
  // in px of the picture at the corners' scale; the bleed is no part of a run.
  // A frame written as strips is drawn by its crops too: a run that names no `repeat` in one length, as before.
  const lengths = (painted: number, need: number): RunPiece[] | null => (row.repeat !== undefined ? repeatRun(painted, need, row.repeat) : painted > 0 && need > 0 ? [{ at: 0, length: need, mirrored: false }] : null);
  const runs: FrameRuns | null = frame && (row.repeat !== undefined || row.strips !== undefined) && row.turned !== true
    ? { across: lengths(innerW - acrossX, rect.width / scale - acrossX), down: lengths(innerH - acrossY, rect.height / scale - acrossY) }
    : null;
  return {
    kind: 'slices', part: name, address, scale,
    cut: { left: cut.left + bleed.left, top: cut.top + bleed.top, right: cut.right + bleed.right, bottom: cut.bottom + bleed.bottom },
    x: rect.x - bleed.left * scale, y: rect.y - bleed.top * scale,
    width: rect.width / scale + bleed.left + bleed.right, height: rect.height / scale + bleed.top + bleed.bottom,
    ...how,
    ...(units !== null ? { units } : {}),
    ...(runs !== null ? { runs } : {}),
    ...(frame ? packed : {}),
  };
}

/**
 * A picture that fills a box to the edge, its foot kept (the row's `fill`, "foot"): the one crop of it that is
 * drawn over the whole box, in the form the painter draws a floor's tiles in. `inner` is the picture's size
 * without its bleed, in px; the crop is told in px of the file, so it starts past the `bleed`. The picture is
 * laid at its own shape as small as covers the box: its foot on the box's foot, its middle on the box's middle,
 * what the box does not hold cut away at the top and evenly at the two sides. Nothing is stretched or mirrored.
 */
export function fillCrop(inner: readonly [number, number], bleed: Sides, rect: Rect): FloorTile {
  const scale = Math.max(rect.width / inner[0], rect.height / inner[1]);
  const [width, height] = [rect.width / scale, rect.height / scale];
  return {
    source: { x: bleed.left + (inner[0] - width) / 2, y: bleed.top + inner[1] - height, width, height },
    rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
    flipX: false, flipY: false,
  };
}

/**
 * A frame's run in repeated lengths (the row's `repeat`): the picture's run of `painted` px between two corners
 * laid over `need` px of the picture at the corners' scale, as the lengths that lay it, end to end and all of
 * one length. Each length is the WHOLE painted run, drawn `length` px long.
 * "mirror": an ODD count, every other length mirrored end for end. Every join then meets itself (a length ends
 * on the column its mirrored neighbour begins with), and the first and the last length lie as painted, so both
 * corners meet the run as the picture has it. The count is the odd number whose share of the run is nearest
 * the painted length from below and above alike: one length under two painted lengths (drawn out less than
 * twice), three under four, five under six; from two painted lengths on no length is a third longer or
 * shorter than painted.
 * "tile": the nearest whole count, none mirrored; for a picture whose run's two ends meet.
 * Null where the picture has no run or the box leaves it no length: the corners alone are laid.
 * PICK (R210 names no count; the lead's g3p12 took the form "an odd count of lengths, every other one mirrored,
 * shared evenly over the run"): the lengths share the run evenly and none is cut, so no seam falls inside the
 * painted stone; the price is the stretch named above.
 */
export function repeatRun(painted: number, need: number, how: Repeat): RunPiece[] | null {
  if (!(painted > 0) || !(need > 0)) return null;
  const times = need / painted;
  const mirror = how === REPEATS[0];
  const n = mirror ? PAIR * Math.floor(times / PAIR) + 1 : Math.max(1, Math.floor(times + HALF));
  const edge = (i: number): number => (i === n ? need : (i * need) / n);
  const out: RunPiece[] = [];
  for (let i = 0; i < n; i++) out.push({ at: edge(i), length: edge(i + 1) - edge(i), mirrored: mirror && i % PAIR === 1 });
  return out;
}

/**
 * The run of a plate with `unit`, `need` px of the picture long between its caps, as the pieces that lay it
 * (compose.py `unit_run`, the same count and the same places: "A middle of mw px at this height is laid as n
 * whole units, n the asked length over the unit's, rounded: each stud whole and at its painted size, the studs
 * evenly apart, the plain rail between two of them cut shorter or let run on (it repeats by the unit, so it
 * runs on as painted) [...] A middle shorter than half a unit holds no stud"). Each piece is read from the
 * painted run about the stud of the run's middle unit, so the rail runs on either side as painted; a run with
 * no stud is the rail between two studs. Null where the row names no unit, the run holds no room for a piece
 * or the length is none: the plate is laid as any other.
 * PICK (the tool fades two pieces of rail into each other "over at most 16 px"; SCHEMA.md l.632 names no fade):
 * the pieces meet with no fade, each cut at the middle between two studs, where the rail is plain.
 */
export function unitRun(row: KitPart, need: number): UnitPiece[] | null {
  const unit = row.unit;
  const caps = row.caps;
  if (!isSize(unit) || !(unit > 0) || caps === undefined || !(need > 0)) return null;
  const bleed = row.bleed ?? NO_BLEED;
  const first = bleed.left + caps[0];
  const run = row.size[0] - bleed.left - bleed.right - caps[0] - caps[1];
  const painted = Math.floor(run / unit);
  const n = Math.floor(need / unit + HALF);
  // The longest piece: a share of a length that rounds to n units, or a run of rail shorter than half a unit.
  const most = n > 0 ? need / n : need;
  // The stud read (a rail: the seam read) is the one nearest the run's middle with room for the piece on both sides.
  const middle = n > 0 ? (Math.floor((painted - 1) / 2) + HALF) * unit : Math.floor(painted / 2) * unit;
  if (painted < 1 || middle - most / 2 < 0 || middle + most / 2 > run) return null;
  const edge = (i: number): number => Math.round((i * need) / Math.max(1, n));
  const out: UnitPiece[] = [];
  for (let i = 0; i < Math.max(1, n); i++) {
    const at = i === 0 ? 0 : edge(i);
    const end = i === Math.max(1, n) - 1 ? need : edge(i + 1);
    // The piece's own middle on the stud's (the rail's) middle, to a px of the picture.
    const centre = n > 0 ? ((i + HALF) * need) / n : need / 2;
    out.push({ at, from: first + Math.max(0, Math.min(run - (end - at), Math.round(middle - (centre - at)))), width: end - at });
  }
  return out;
}

/**
 * The row that draws a part by code, by the part's own name (SCHEMA.md l.551: "Named like any part"), or null.
 * A picture of the same name comes first (`lay`): the painter asks this only where the register has none.
 */
export function codeOf(register: KitRegister, piece: Piece | undefined): { name: string; row: ByCode } | null {
  if (piece === undefined || register.by_code === undefined || !Object.hasOwn(register.by_code, piece.part)) return null;
  return { name: piece.part, row: register.by_code[piece.part]! };
}

const HALF = 1 / 2; // the middle of a row, of a band, of a line's width: no number of the game
const PAIR = 2; // a length and its mirrored neighbour: no number of the game
const CHANNELS = [1, 3, 5] as const; // where the three channels of `#RRGGBB` begin
const HEX_PAIR = 2;
const HEX_BASE = 16;
const CHANNEL_MOST = 255;
const channelsOf = (hex: string): number[] => CHANNELS.map((at) => Number.parseInt(hex.slice(at, at + HEX_PAIR), HEX_BASE));
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/**
 * The colour of each of the `n` rows of a fill made by code, top to bottom (compose.py `ramp_rows`, the same
 * sums): flat bands or a ramp, the gloss mixed in; a row that a band's edge crosses takes its share of each.
 */
export function rampRows(ramp: Ramp, n: number): number[] {
  const rows = Math.max(0, Math.floor(n));
  const [top, bottom, gloss] = [ramp.top, ramp.bottom, ramp.gloss].map(channelsOf) as [number[], number[], number[]];
  const strength = ramp.gloss_strength;
  const at = ramp.gloss_at ?? 0;
  const high = ramp.gloss_h ?? 0;
  const out: number[] = [];
  for (let i = 0; i < rows; i += 1) {
    let upper: number;
    let shine: number;
    if (ramp.flat === true) {
      upper = clamp01((ramp.split ?? HALF) * rows - i);
      const lo = (at - high * HALF) * rows;
      const hi = (at + high * HALF) * rows;
      shine = strength > 0 ? clamp01(Math.min(i + 1, hi) - Math.max(i, lo)) * strength : 0;
    } else {
      const y = (i + HALF) / rows;
      upper = 1 - y;
      const reach = Math.max(1 / rows, high) * HALF + HALF / rows;
      shine = strength > 0 ? clamp01(1 - Math.abs(y - at) / reach) * strength : 0;
    }
    let colour = 0;
    for (let c = 0; c < CHANNELS.length; c += 1) {
      const base = top[c]! * upper + bottom[c]! * (1 - upper);
      const mixed = base * (1 - shine) + gloss[c]! * shine;
      colour = colour * (CHANNEL_MOST + 1) + Math.max(0, Math.min(CHANNEL_MOST, Math.floor(mixed)));
    }
    out.push(colour);
  }
  return out;
}

/** A band of one colour of a fill made by code, on the canvas. */
export interface RampBand { rect: Rect; color: number }

/**
 * A fill made by code over its box: one row a screen pixel of the box's height, the rows of one colour that
 * follow one another joined into a band. The look does not depend on the fill's length (SCHEMA.md l.458).
 */
export function rampBands(ramp: Ramp, rect: Rect): RampBand[] {
  if (rect.width <= 0 || rect.height <= 0) return [];
  const rows = Math.max(1, Math.round(rect.height));
  const colours = rampRows(ramp, rows);
  const high = rect.height / rows;
  const bands: RampBand[] = [];
  let from = 0;
  for (let i = 1; i <= rows; i += 1) {
    if (i < rows && colours[i] === colours[from]) continue;
    bands.push({ rect: { x: rect.x, y: rect.y + from * high, width: rect.width, height: (i - from) * high }, color: colours[from]! });
    from = i;
  }
  return bands;
}

/** A dashed plate on the canvas: its face, and its outline as straight dashes and one quarter turn a corner (angles in quarter turns from the right, clockwise on the screen). */
export interface Dashes {
  face: { rect: Rect; radius: number; color: string; alpha: number };
  stroke: string;
  line: number;
  lines: { x1: number; y1: number; x2: number; y2: number }[];
  arcs: { x: number; y: number; radius: number; quarter: number }[];
}

const QUARTERS = [2, 3, 0, 1] as const; // the quarter turn each corner's dash begins at: top left, top right, foot right, foot left

/**
 * A dashed plate in its box (compose.py `dashed`, the same sums): the line `line_pt` wide and never under a
 * pixel, half of it inside the box's edge; each straight side a whole number of dashes, as near `dash_pt` and
 * `gap_pt` as that number lets them be, half a gap at each of its ends; each corner one dash, its quarter turn.
 */
export function dashesOf(row: Dashed, pt: number, rect: Rect): Dashes | null {
  if (!(pt > 0) || rect.width <= 0 || rect.height <= 0) return null;
  const line = Math.max(1, row.line_pt * pt);
  const o = line * HALF;
  const radius = Math.max(0, Math.min(row.radius_pt * pt, (Math.min(rect.width, rect.height) - line) * HALF));
  const dash = row.dash_pt * pt;
  const gap = row.gap_pt * pt;
  const x0 = rect.x + o;
  const y0 = rect.y + o;
  const x1 = rect.x + rect.width - o;
  const y1 = rect.y + rect.height - o;
  const lines: Dashes['lines'] = [];
  // The straight run of a side: the face's side less its two corners (none where the corners take the whole side).
  const side = (a: number, length: number, fixed: number, across: boolean): void => {
    if (length <= 0) return;
    const count = Math.max(1, Math.round(length / (dash + gap)));
    const per = length / count;
    const drawn = (per * dash) / (dash + gap);
    for (let i = 0; i < count; i += 1) {
      const from = a + i * per + (per - drawn) * HALF;
      lines.push(across ? { x1: from, y1: fixed, x2: from + drawn, y2: fixed } : { x1: fixed, y1: from, x2: fixed, y2: from + drawn });
    }
  };
  const runX = rect.width - line - radius * 2;
  const runY = rect.height - line - radius * 2;
  side(x0 + radius, runX, y0, true);
  side(x0 + radius, runX, y1, true);
  side(y0 + radius, runY, x0, false);
  side(y0 + radius, runY, x1, false);
  const centres = [[x0 + radius, y0 + radius], [x1 - radius, y0 + radius], [x1 - radius, y1 - radius], [x0 + radius, y1 - radius]] as const;
  const arcs = radius > 0 ? centres.map(([x, y], i) => ({ x, y, radius, quarter: QUARTERS[i]! })) : [];
  return { face: { rect: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, radius, color: row.face, alpha: row.face_alpha }, stroke: row.stroke, line, lines, arcs };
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

/**
 * What a part leaves clear across, in the units of the rect it is drawn in (src/ui/strip-words.ts `Clear`; the
 * lead's rule of Dec 5, 2026, 10:01 PM MT: a word of the run's top strip stands centred in "the room the plate
 * leaves between its own inner edges"). A plate whose row names its inner edges (`clear_from`): how far in from
 * the rect's left and from its right its art stops, at the scale the plate is drawn at (the scale of its
 * height, as `plateRooms` lays a room). A piece (a seal, an icon): a piece, which has no room across of its own.
 * Null for a part the register does not hold, a plate whose row names no inner edges, and every other kind.
 */
export function clearOf(register: KitRegister, piece: Piece | undefined, rect: Rect): { kind: 'plate'; left: number; right: number } | { kind: 'piece' } | null {
  if (piece === undefined) return null;
  const row = rowOf(register, piece)?.row;
  if (row === undefined) return null;
  if (row.kind === 'piece') return { kind: 'piece' };
  const laid = lay(register, piece, rect);
  const edges = row.clear_from;
  if (row.kind !== 'plate' || laid.kind !== 'slices' || !Array.isArray(edges) || edges.length !== [rect.x, rect.width].length || !edges.every((v) => typeof v === 'number' && v >= 0)) return null;
  const s = laid.scale;
  return { kind: 'plate', left: laid.x - rect.x + edges[0] * s, right: rect.x + rect.width - (laid.x + laid.width * s) + edges[1] * s };
}

/**
 * The rooms of a plate's words as drawn, in the units of the rect given: the name's lines, the kind word's line
 * and the studs' ink; and the plate made for one line more: its part, and how tall it stands at the scale this
 * one is drawn at (so its ends and its studs are the size of this one's).
 */
export interface PlateRooms { lines: number; name: Rect; kind: Rect; studs: Rect[]; taller: { part: string; height: number } | null }

/**
 * Where a plate that holds a name and its kind word keeps them, in the rect it is drawn in (`KitPart.words`), or
 * null where its row names no rooms, the part is not in the register or is not drawn as a plate by its picture.
 * A plate is drawn at the scale of its height with its ends at their painted shape (`lay`): a room given in
 * from the picture's sides is laid in from the drawn picture's sides at that scale (as `wellOf` lays a well),
 * and a stud of the picture's right half keeps its distance from the right end.
 */
export function plateRooms(register: KitRegister, piece: Piece | undefined, rect: Rect): PlateRooms | null {
  if (piece === undefined) return null;
  const row = rowOf(register, piece)?.row;
  const laid = lay(register, piece, rect);
  if (row?.words === undefined || laid.kind !== 'slices') return null;
  const s = laid.scale;
  const [w, h] = row.size;
  const [width, height] = [laid.width * s, laid.height * s];
  const room = ([left, top, right, bottom]: [number, number, number, number]): Rect => ({ x: laid.x + left * s, y: laid.y + top * s, width: width - (left + right) * s, height: height - (top + bottom) * s });
  const stud = ([x, y, wide, tall]: [number, number, number, number]): Rect => ({ x: x + wide / 2 > w / 2 ? laid.x + width - (w - x) * s : laid.x + x * s, y: laid.y + y * s, width: wide * s, height: tall * s });
  const tall = row.words.taller !== undefined ? register.parts[row.words.taller] : undefined;
  const bleed = (part: KitPart): number => (part.bleed?.top ?? 0) + (part.bleed?.bottom ?? 0);
  return {
    lines: row.words.lines, name: room(row.words.name), kind: room(row.words.kind), studs: row.words.studs.map(stud),
    taller: tall !== undefined && row.words.taller !== undefined ? { part: row.words.taller, height: (tall.size[1] - bleed(tall)) * (rect.height / (h - bleed(row))) } : null,
  };
}

/**
 * The three words of a track with a rim (`KitPart.rim`), or null where the row does not hold all three: such a
 * row is drawn by its `well_mask` as before.
 */
export function rimmedOf(row: KitPart | undefined): { rim: string; shape: string; under: number } | null {
  if (row === undefined || row.rim === undefined || row.well_under === undefined || row.under === undefined) return null;
  return { rim: row.rim, shape: row.well_under, under: row.under };
}

/** The pictures a row is drawn by, as files of the pack: its own, and its rim and grown shape, or else its well's shape. */
function filesOf(row: KitPart): string[] {
  const rimmed = rimmedOf(row);
  if (rimmed !== null) return [row.file, rimmed.rim, rimmed.shape];
  return row.well_mask !== undefined ? [row.file, row.well_mask] : [row.file];
}

/**
 * The shape of a track's well as the painter lays it over the track drawn in `rect`: the track's own laying with
 * the well shape's picture in place of the track's, or null where the register gives the track no shape. A track
 * with a rim (`rimmedOf`) is given its grown shape, a narrow picture the track's slices lay as wide as the track.
 */
export function wellShape(register: KitRegister, piece: Piece | undefined, rect: Rect): Exclude<Laid, { kind: 'stand_in' | 'tiles' }> | null {
  if (piece === undefined) return null;
  const row = rowOf(register, piece)?.row;
  const mask = rimmedOf(row)?.shape ?? row?.well_mask;
  const laid = lay(register, piece, rect);
  if (mask === undefined || (laid.kind !== 'slices' && laid.kind !== 'whole')) return null;
  // The shape is laid as the track is laid and in its own colours: white where the well is, whatever the track's ink.
  const { ink: _ink, ...shape } = laid;
  return { ...shape, address: addressOf(mask) };
}

/**
 * The rim of a track as the painter lays it over a fill (`KitPart.rim`): the track's own laying in `rect` with
 * the rim's picture in place of the track's, or null where the row holds no rim.
 */
export function rimOf(register: KitRegister, piece: Piece | undefined, rect: Rect): Exclude<Laid, { kind: 'stand_in' | 'tiles' }> | null {
  if (piece === undefined) return null;
  const rimmed = rimmedOf(rowOf(register, piece)?.row);
  const laid = lay(register, piece, rect);
  if (rimmed === null || (laid.kind !== 'slices' && laid.kind !== 'whole')) return null;
  const { ink: _ink, ...rim } = laid;
  return { ...rim, address: addressOf(rimmed.rim) };
}

/**
 * How near the well's side a side of a fill stands to lie on the well's wall, in px of the screen. The composer
 * gives a fill the well's own box and cuts its far end by its share (src/ui/compose.ts), so a side on the wall
 * is the well's side to the bit; the room is for the sums of a box's two numbers. A fineness of the drawing, no
 * number of the game.
 */
export const ON_WALL_PX = 1 / 1024;

/**
 * A fill under its track's rim (`KitPart.rim`; Q8's ask, points 3 and 4). `rect`: the fill's box `fill` grown by
 * `under` px of the track, at the scale the track is laid at in `track`, on every side that lies on the well's
 * wall, and on no side that stands off it (a bar's moving end along its run). `span`: the part of the track's
 * laid picture the rim is drawn in: as far as the picture reaches at the sides on the wall, and no farther than
 * the fill at a side off it, so the rim and the fill end at the one place and beyond it the track stands alone.
 * Null where the track has no rim, is not laid by a picture, or the fill is empty (the track alone).
 */
export function fillUnder(register: KitRegister, piece: Piece | undefined, track: Rect, fill: Rect): { rect: Rect; span: Rect } | null {
  if (piece === undefined || !(fill.width > 0) || !(fill.height > 0)) return null;
  const row = rowOf(register, piece)?.row;
  const rimmed = rimmedOf(row);
  const laid = lay(register, piece, track);
  if (rimmed === null || row === undefined || (laid.kind !== 'slices' && laid.kind !== 'whole')) return null;
  const scale = laid.kind === 'slices' ? laid.scale : laid.width / (row.turned === true ? row.size[1] : row.size[0]);
  const outer: Rect = laid.kind === 'slices' ? { x: laid.x, y: laid.y, width: laid.width * scale, height: laid.height * scale } : { x: laid.x, y: laid.y, width: laid.width, height: laid.height };
  const well = wellOf(register, piece, track);
  const by = rimmed.under * scale;
  const on = (a: number, b: number): boolean => Math.abs(a - b) <= ON_WALL_PX;
  // Each side of the fill: on the well's wall or off it.
  const left = on(fill.x, well.x), top = on(fill.y, well.y);
  const right = on(fill.x + fill.width, well.x + well.width), bottom = on(fill.y + fill.height, well.y + well.height);
  const x0 = fill.x - (left ? by : 0), y0 = fill.y - (top ? by : 0);
  const x1 = fill.x + fill.width + (right ? by : 0), y1 = fill.y + fill.height + (bottom ? by : 0);
  const sx0 = left ? outer.x : fill.x, sy0 = top ? outer.y : fill.y;
  const sx1 = right ? outer.x + outer.width : fill.x + fill.width, sy1 = bottom ? outer.y + outer.height : fill.y + fill.height;
  // A side to side on the wall is the picture's own length, to the bit: the painter knows a whole rim by it.
  const span: Rect = { x: sx0, y: sy0, width: left && right ? outer.width : sx1 - sx0, height: top && bottom ? outer.height : sy1 - sy0 };
  return { rect: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, span };
}

/** The matrix that gives every pixel of a picture the ink `#RRGGBB` and keeps its own alpha: four rows of five (red, green, blue, alpha; the fifth is added). */
export function inkMatrix(ink: string): number[] {
  const [r, g, b] = channelsOf(ink).map((c) => c / CHANNEL_MOST);
  return [0, 0, 0, 0, r!, 0, 0, 0, 0, g!, 0, 0, 0, 0, b!, 0, 0, 0, 1, 0];
}

/**
 * Every address the register's pictures are loaded from, each once: a part's picture and, where it has them, its
 * rim and its grown shape, or else its well's shape (`filesOf`). Told a window's `family`, the rows of another
 * family are left out (`KitPart.window`); by address: a picture that a row of this window reads too is named.
 * Told the `land` the standing screen shows, the rows of another land are left out (`KitPart.land`), and every
 * row with the word where it is told `null` (no land is shown); left out, nothing is asked of the land.
 * LINES LENT BY G3 (his yes of Dec 12, 2026, 9:56:15 PM MT; the keeper's row O3483): the fourth word, `page`.
 * Told the `page` that stands, the rows whose list of screens does not name it are left out (`KitPart.screens`),
 * and every row with the word where it is told `null` (no page is told); left out, nothing is asked of the page.
 */
export function addressesOf(register: KitRegister, family?: Family | null, land?: string | null, page?: string | null): string[] {
  return [...new Set(Object.values(register.parts).filter((row) => inWindow(row, family) && inLand(row, land) && inPage(row, page)).flatMap((row) => filesOf(row).map((file) => addressOf(file))))].sort();
}

/**
 * LINES LENT BY G3 (his yes of Dec 12, 2026, 9:56:15 PM MT; the keeper's row O3483): this function.
 * The addresses of the rows held by their page that a page lays (`KitPart.screens`), sorted, each once: none
 * where no page is told and where no row names it. The app says them to its telling (src/app/world.ts
 * `holds`): where they are the same before and after a change of screen the kit holds the same, and is not
 * told again.
 */
export function pageRows(register: KitRegister, page: string | null): string[] {
  if (page === null) return [];
  return [...new Set(Object.values(register.parts).filter((row) => row.screens !== undefined && row.screens.includes(page)).flatMap((row) => filesOf(row).map((file) => addressOf(file))))].sort();
}

/**
 * THE KIN OF PICTURES (the kit in two parts, src/ui/paint.ts `Kit.take`): with each address named, every other
 * picture the rows that read it are drawn by (a rim, a grown shape, a well's shape: `filesOf`), and the pictures
 * of the rows those rows name for their states (`KitPart.states`: a control held down has its own). Sorted, each
 * once; an address no row reads is given back as it is. So a screen whose pictures are asked ahead of the rest
 * has its controls' other states with them, and a press on it waits for none.
 */
export function kinOf(register: KitRegister, addresses: readonly string[]): string[] {
  const out = new Set(addresses);
  const named = new Set(addresses);
  for (const row of Object.values(register.parts)) {
    const files = filesOf(row).map((file) => addressOf(file));
    if (!files.some((address) => named.has(address))) continue;
    for (const address of files) out.add(address);
    for (const to of Object.values(row.states ?? {})) {
      const other = register.parts[to];
      if (other !== undefined) for (const file of filesOf(other)) out.add(addressOf(file));
    }
  }
  return [...out].sort();
}

/**
 * The three times of the pictures' holding (the word `hold` of a register's row; the packs' builder's word of
 * Dec 4, 2026, 1:16 PM MT, with the kit's builder's): `run`, a ride that goes or stands still; `over`, a screen
 * over a land whose ride neither goes nor stands still (a ride that is over, a screen behind its pause);
 * `menus`, everything outside a ride.
 */
export type Hold = 'run' | 'over' | 'menus';
/**
 * The words of the rows whose pictures are let go at a time, the stronger word first: a ride lets go the
 * pictures of `menus` and of `over`, the time over a ride those of `menus`, the menus none. A row with no word
 * or with another word is a ride's (`run`).
 */
const LET_GO: Record<Hold, readonly string[]> = { run: ['menus', 'over'], over: ['menus'], menus: [] };

/**
 * The addresses held at a time, sorted: every picture of the register but those that only rows of a word the
 * time lets go read (`LET_GO`). By address: a picture a row that stays reads too stays (a copy of it, a well's
 * shape).
 */
export function heldIn(register: KitRegister, word: Hold, family?: Family | null, land?: string | null, page?: string | null): string[] {
  // LINES LENT BY G3 (his yes of Dec 12, 2026, 9:56:15 PM MT; the keeper's row O3483): the fifth word, `page`, here and in `stays`.
  const all = addressesOf(register, family, land, page);
  const goes = LET_GO[word];
  if (goes.length === 0) return all;
  const stays = new Set(Object.values(register.parts).filter((row) => inWindow(row, family) && inLand(row, land) && inPage(row, page) && (row.hold === undefined || !goes.includes(row.hold))).flatMap((row) => filesOf(row).map((file) => addressOf(file))));
  return all.filter((address) => stays.has(address));
}

/**
 * Whether a screen asks the time over a ride: before its first frame the pictures of the word `over` are loaded
 * and awaited (`Kit.hold`). The list is the register's own (`over_screens`); no screen is named here.
 */
export function asksOver(register: KitRegister, screen: string): boolean {
  return register.over_screens?.includes(screen) ?? false;
}

/** A crop of a floor's picture and where it lies: `source` in the picture's pixels, `rect` on the canvas; `flipX`/`flipY` where the tile is the mirror picture. */
export interface FloorTile { source: Rect; rect: Rect; flipX: boolean; flipY: boolean }
/** A crop that draws a frame: a floor's tile, and `turned` where the crop lies in its file a quarter turned with the clock (`source` is its box as it lies; `rect` and the mirroring are told of it as read). */
export interface FramePiece extends FloorTile { turned?: true }

/**
 * A frame laid with its runs in repeated lengths (`Laid.runs`), as the crops of its picture that draw it, each
 * with its place on the canvas, in the form the painter draws a floor's tiles in (`FloorTile`: the crop is
 * drawn over its `rect`, mirrored where it says). `size` is the picture's own, in px. The four corners as
 * painted at the corners' scale; each length of a run the WHOLE painted run between its two corners, at its
 * corner's thickness, mirrored end for end where the length is; the middle the one stretched piece it was
 * (a frame over a floor has a clear middle, and a painted middle is not this word's to repeat). The crops lie
 * side by side and cover the laid picture once. None where the frame was laid with no lengths: it is drawn by
 * its slices, as before.
 *
 * A row written as `strips` (`Laid.strips`; R210, line 1) is drawn by its crops always, for its file is the
 * pack and `size` is not read: a piece laid whole in one crop a strip; a frame in the crops above, each in as
 * many parts as strips hold of it (one where the strips are the slices; two where a corner lies in two thinner
 * strips), at their places in the pack, `turned` where the strip lies turned. Every px of the band is drawn
 * where the same row with no word draws it; what no strip holds is the clear middle and is not drawn.
 */
export function framePieces(laid: Extract<Laid, { kind: 'slices' | 'whole' }>, size: readonly [number, number]): FramePiece[] {
  const packed = laid.strips;
  if (laid.kind === 'whole') {
    // A piece written as strips: one crop a strip, where that strip of the whole picture lies.
    if (packed === undefined) return [];
    const [sx, sy] = [laid.width / packed.size[0], laid.height / packed.size[1]];
    return stripBoxes(packed.size, packed.reach).strips.filter((strip) => strip.of.width > 0 && strip.of.height > 0).map((strip) => ({
      source: strip.source,
      rect: { x: laid.x + strip.of.x * sx, y: laid.y + strip.of.y * sy, width: strip.of.width * sx, height: strip.of.height * sy },
      flipX: false, flipY: false,
      ...(strip.turned ? { turned: true as const } : {}),
    }));
  }
  if (laid.runs === undefined) return [];
  // The whole picture's own size: the row's where the file is a pack, else the file's.
  if (packed !== undefined) size = packed.size;
  const { cut, scale, runs } = laid;
  /** One way of the picture: the corner at its start, the run's lengths, the corner at its end; `from`/`long` in the picture's px, `at`/`over` on the canvas. */
  const way = (first: number, last: number, whole: number, laidLong: number, origin: number, lengths: RunPiece[] | null): { from: number; long: number; at: number; over: number; mirrored: boolean; run: boolean }[] => [
    { from: 0, long: first, at: origin, over: first * scale, mirrored: false, run: false },
    ...(lengths ?? []).map((p) => ({ from: first, long: whole - first - last, at: origin + (first + p.at) * scale, over: p.length * scale, mirrored: p.mirrored, run: true })),
    { from: whole - last, long: last, at: origin + (laidLong - last) * scale, over: last * scale, mirrored: false, run: false },
  ];
  const across = way(cut.left, cut.right, size[0], laid.width, laid.x, runs.across);
  const down = way(cut.top, cut.bottom, size[1], laid.height, laid.y, runs.down);
  const out: FramePiece[] = [];
  const put = (a: (typeof across)[number], d: (typeof down)[number], flipX: boolean, flipY: boolean): void => {
    if (!(a.long > 0 && d.long > 0 && a.over > 0 && d.over > 0)) return;
    const box = { x: a.from, y: d.from, width: a.long, height: d.long };
    const rect = { x: a.at, y: d.at, width: a.over, height: d.over };
    if (packed === undefined) { out.push({ source: box, rect, flipX, flipY }); return; }
    // Written as strips: the crop in as many parts as strips hold of it, each at its place in the pack and over
    // its share of the crop's place (from the far side where the crop is mirrored). What no strip holds is clear.
    for (const part of inPack(packed, box)) {
      const [left, top] = [(part.of.x - box.x) / box.width, (part.of.y - box.y) / box.height];
      const [wide, high] = [part.of.width / box.width, part.of.height / box.height];
      out.push({
        source: part.source,
        rect: { x: rect.x + (flipX ? 1 - left - wide : left) * rect.width, y: rect.y + (flipY ? 1 - top - high : top) * rect.height, width: wide * rect.width, height: high * rect.height },
        flipX, flipY,
        ...(part.turned ? { turned: true as const } : {}),
      });
    }
  };
  for (const d of down) for (const a of across) if (!(a.run && d.run)) put(a, d, a.mirrored, d.mirrored);
  // The middle: what the corners leave, one piece (of a picture written as strips, what its strips hold of it: none where the strips are no thicker than the slices).
  if (runs.across !== null && runs.down !== null) {
    put(
      { from: cut.left, long: size[0] - cut.left - cut.right, at: laid.x + cut.left * scale, over: (laid.width - cut.left - cut.right) * scale, mirrored: false, run: true },
      { from: cut.top, long: size[1] - cut.top - cut.bottom, at: laid.y + cut.top * scale, over: (laid.height - cut.top - cut.bottom) * scale, mirrored: false, run: true },
      false, false,
    );
  }
  return out;
}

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

/**
 * A frame as a layout draws it, in the layout's units: `corner`, the side of its corner slices (the element's own
 * `slice_pt`, else the part's), and `band`, how far its band reaches in from its outer edge at that corner: the
 * row's own `band_pt` where the register names it (the widest where it names one a side), else the floor's
 * inset. Null: no such part, not a frame, or a frame with neither.
 * RULED (the lead, Dec 3, 2026, 3:44 PM MT, point (a)): the band is AS DRAWN; a row's `band_pt` is a list of four
 * in the order left, top, right, bottom, each the reach of the band in px on the cut picture times `slice_pt`
 * over the top slice (the scale the frame is drawn at, `lay`), and the bound takes the widest of the four.
 * PICK, until the register on main names `band_pt` (the kit's painter's, asked): the floor's inset is read for
 * the band. WRONG BY 3.71 pt on panel.frame: MEASURED on kit/panel.frame.webp, Dec 3, 2026, the record's own
 * way of reading (dk/widgets.py l.2579, `band_pt`: from the middle of each edge inward to where the piece is
 * clear): 48, 48, 49 and 47 px left, top, right and bottom, which at 29 pt over a top slice of 100 px are 13.92,
 * 13.92, 14.21 and 13.63 pt; the floor's inset is 10.5. (This note said 11.46 pt until b12a0a11d: wrong, a
 * division by the corner's width in place of the scale.)
 */
export function frameIn(register: KitRegister, part: string, slicePt?: number): { band: number; corner: number } | null {
  const row = register.parts[part];
  if (row === undefined || row.kind !== 'frame' || row.slice_pt === undefined) return null;
  const told = (Array.isArray(row.band_pt) ? row.band_pt : [row.band_pt]).filter(isPlain);
  const own = told.length > 0 ? Math.max(...told) : row.floor_inset_pt;
  if (!isPlain(own)) return null;
  const corner = slicePt ?? row.slice_pt;
  return { corner, band: own * (corner / row.slice_pt) };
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
