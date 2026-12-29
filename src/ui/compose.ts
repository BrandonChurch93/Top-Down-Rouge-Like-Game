// A screen's layout made into what is drawn and what is pressed, in device pixels, by the window rule
// (LR515): a page is one block, a piece over the field is pinned, a ground fills the window. Pure: no
// canvas. STAND-IN ART: no painted piece of the kit is drawn. A part is a face drawn by code in a colour of
// src/data/ui/ (styles.json, rules.json); a picture is a plain plate; a gradient is its first solid colour
// (but an edge's fade, `edgeBands`, a plain box's one radial gradient, `radialOf`, and the fog's layers, `washOf`).
import rules from '../data/ui/rules.json';
import styles from '../data/ui/styles.json';
import kitParts from '../data/ui/kit_parts.json';
import { FILLED_ICONS, STROKED_ICONS } from './icon-strokes';
import { artAddress, artLaid } from './item-art';
import { paintedMap } from './world-map-art';
import { HAND_DEPTHS } from './hand-moment';
import type { LayoutElement, LayoutFile } from './layouts';
import { WON_MOUNT, wonGround } from './menu-pictures';
import { linesTold, platedWords, toldMeet } from './line-break';
import { besideInk, besideRows, capRooms, capsOf, capsOnPlates, coinFigures, faceEnds, faceRows, frameRows, headWords, lineGroups, namePlates, noticePlates, pairWords, paintedClear, plateGroups, slotsClear, statWords, stripWords, tallKinds, tallPlates, wordInk, type GroupLines, type Inked, type PlateWords } from './strip-words';
import { iconWidth } from './beside';
import { headTitles } from './head-room';
import { seatOf } from './seat';
import { lookOf } from './state-look';
import { LINE_HEIGHT, lineMeasure } from './own-words';
import { sizeAt } from './text-size';
import { blockRect, FAMILIES, hitRects, pinnedRect, referenceSize, textScales, unitsPerPt } from './window-rule';
import { capRoomLines } from './cap-lines';
import { clearOf, COMMITTED, lay as layPart, plateRooms, rowOf } from './kit-register';
import type { Piece, PlateRooms } from './kit-register';
import type { Family, Pin, Rect, WindowLayout } from './window-rule';

export interface Paint { color: number; alpha: number }

/**
 * The kit part an item stands for, where its element names one (src/ui/kit-register.ts, the painter's own type):
 * the part, its state, how many screen pixels one pt of the kit is at the element (`pt`) and one unit of the
 * layout (`unit`), and the element's own `slice_pt` and `floor` where its file gives them. The painter draws the
 * part's picture where it has one; the item itself is the stand-in.
 */
export type { Piece } from './kit-register';

/**
 * `clip`: a word or a mark that is kept in a window that cuts (a list, a pane) and reaches past it carries the
 * part of itself inside the window; the painter draws no more of it than that. An item whole in sight has none.
 * `hid` on a part of the kit that a window cuts: its own words that the window leaves WHOLLY out of sight, as
 * they were laid, carried with the part (row O3220 of work/OWED.md). Such a word is dropped from the list (`cut`)
 * and never drawn; but a rule that reads a plate by the words it carries (src/ui/seat.ts `seatTall`: a plate
 * grown for a further line under its word; src/ui/strip-words.ts `capsOnPlates`: two words alone on a button
 * are one block) read a cut plate as another plate than the same one whole in sight, and the seat and the words
 * leapt as the window crossed a line. A word is a part's own where the part is the last thing drawn before it
 * that holds its middle, as the seat reads a word's plate. A part whole in sight, and one whose words are all
 * in sight, has none.
 */
/**
 * An icon that stands beside words (research/round7/compose/SCHEMA.md l.122 to l.124, l.136; compose.py l.1373 to
 * l.1396): the icon and the words are one group, `gap` apart, and the group is placed in the word's room by the
 * word's `align` (side `top`: the icon over the words, the group placed by `valign`). Where the icon stands hangs
 * on the width of the words as drawn, which only the painter knows: it places both. `h` is the icon's height and
 * `gap` the room between the two, in pixels; the icon's width is its picture's own shape. `ink` is the colour of
 * an icon drawn by strokes (one the kit holds no picture of).
 */
export interface Beside { piece: Piece; h: number; gap: number; side: 'left' | 'right' | 'top'; alpha: number; ink: Paint }

/**
 * `flip` on a part: its picture mirrored in its own box, "h" left to right, "v" top to bottom (SCHEMA.md l.55);
 * a `clip` cuts it after. `ink` on an icon's box: the colour of an icon drawn by strokes. `well` on a bar's
 * fill (the file's `well: true`, SCHEMA.md l.544): its track's piece and the rect the track is drawn in, whole,
 * for the painter that cuts the fill to the shape of the track's well; the fill's own `rect` is the well's box.
 * `treatment` on a word: the NAME of the row of styles.json `treatments` the word is drawn in, its style's own or,
 * where a state changes it, the dead label's (`states.<state>.label`); `color` stays that row's flat colour. The
 * row's layers (an outline, a base, an edge) are the painter's to lay (G3's pick, its mail of Dec 3, 2026, 11:33
 * AM MT by its heading). No field where the word's style names no row. `unit` on a word: the px of one unit of
 * the layout where the word stands (what its `sizePx` was multiplied by), for a treatment's lengths that the
 * styles give in the layout's px (a `shadow` of "0 1px 1px"; G3's ask of 11:57 AM MT). `tracking` on a word: the
 * room between its letters in em of its size (styles.json `tracking_em`), where one is given. `told` on a word:
 * its lines by the record's rules (src/ui/line-break.ts, G3's port of the record's breaker), as a list; the
 * painter draws them joined and does not wrap. `text` stays the words as given, always, so that nothing that
 * reads a word depends on whether the widths' table has come. Absent where the breaker gives none (the file sets
 * the words on one line, they stand beside an icon, or the table has not come): the painter wraps as before.
 */
/**
 * `fade` on an item kept in a window whose row scrolls sideways and that names a fade (research/round7/compose/
 * SCHEMA.md l.627, `"fade": [left, right]`; research/round7/compose/KNOWN-ITEMS.md l.210, "a chip row that scrolls
 * rests with its last chip in view, cut by the fade through its word"): the window's box and how far in from its
 * left and right edge the row fades out, in px. The record draws it "as a mask on the window's children: the row
 * is clear at the window's edge and whole at that width inward, in a straight ramp. Nothing is laid over the
 * ground". The mask is the painter's to lay; this file tells it and measures nothing by it (the same line: "every
 * read of the page ... is made with the fade off", "The fade takes no press").
 */
export interface Fade { rect: Rect; left: number; right: number }
/**
 * `ends` on an item kept in a list that scrolls up and down (a window cut at its top and foot, `clip: "y"`, whose
 * rows are higher than it): THE SOFT END OF A CUT LIST (row O1740 of work/OWED.md; the lead's ruling of Dec 6,
 * 2026, 4:21 AM MT, as the row holds it: "a list that scrolls may be cut by its window, but NOT by a hard line
 * through a picture or a button: a soft fade over the last 24 px at a cut edge"; of 4:27 AM MT: "a rule of the
 * painter, drawn by code"). The list's window in device px, the px of a layout unit where it stands (`unit`: the
 * kit names the length in that unit, public/assets/ui/kit/register.json `list_fade.pt`, and the painter reads
 * it: src/ui/paint.ts `endBands`), and which of the window's two edges cuts a thing of the list. One object on
 * every thing of the list, by which the painter groups them, as `fade` is. The list's own bar carries none. This
 * file measures nothing by it: a cut row is pressed on the part of it in sight, to the window's edge, as before.
 * PICK (research/round7/compose/SCHEMA.md l.627, the one line of the plan that speaks of a fade, has it "clear
 * at the window's edge and whole at that width inward" wherever a window names one; the ruling says "at a cut
 * edge" and does not say what a cut edge is): an edge is cut where a thing of the list is drawn a pixel or more
 * on both sides of it (less is the stroke of a face, as `crosses` reads it). So a row that stands whole at the
 * window's foot, the gap to the next row under it, is whole (the row the keys bring into view is never dimmed),
 * and a list at its end has no soft foot. Cost: while a list is dragged, the soft end comes and goes as a gap
 * between two rows passes the edge. To undo: tell `top` where the list is moved at all and `bottom` where rows
 * lie under the window (`softEnds`).
 * PICK (the same line; game-plan/LEAD-RULINGS.md l.486, LR363, "one cut row"): a window whose file lays a band
 * of its own over its cut edge (`FADE_OF`: Victory's and Defeat's pane, the lead's word of Dec 6, 2026, 10:44 AM
 * MT) is told none, so no edge is softened twice. To undo: `banded`.
 * NOT BUILT: a window that fades at its sides (`fade`) standing inside such a list keeps its own mask and is
 * cut hard by the list (no carried file holds one).
 * PICK (game-plan/rulings/LR489.md l.456, (d): "The World map's row of lands, which pans, keeps its own bar";
 * game-plan/LEAD-RULINGS.md l.660, LR501, rules where the game brings the map to a land by its window's two
 * edges and gives the map no soft end; research/round7/compose/look/world_map/RULES.md l.107, the foot rule:
 * "the cut plate and the scroll bar are the cue"): a map that pans (`Scroll.place`) is no list and is told
 * none. To undo: read `softEnds` for a window that moves by its file's own word too.
 */
export interface SoftEnds { rect: Rect; unit: number; top: boolean; bottom: boolean }
/** The fit of a picture drawn whole in its box with its shape kept (SCHEMA.md l.95). */
const FIT_WHOLE = 'contain';

/**
 * An item's picture (src/ui/item-art.ts): the file's address in the site, how it lies in the item's rect
 * (research/round7/compose/SCHEMA.md l.95, `contain`: "whole, keeps its shape") and the share of black laid over
 * it (l.97, `darken`). The painter draws the file once the kit has it; the item's own plate stands until then.
 */
export interface Art extends Pick<LayoutElement, 'wears' | 'starter' | 'stages' | 'marshalCape'> {
  outfitTile?: LayoutElement['outfitTile'];
  wonMount?: string;
  mountHead?: { part: string; crop: Rect };
  mapThumbnail?: string;
  weaponDiscovery?: true;
  bestiaryDetail?: true;
  oppositeRider?: string;
  fallenArm?: true;
  address: string; fit: 'contain' | 'cover'; darken: number; anchor?: readonly [number, number];
}

/**
 * A ground that fades round a middle (a layout's one `radial-gradient`), in device px: the ellipse and its
 * colours from the middle (`at` 0) to its rim (`at` 1), in their order; past the rim the last colour stands,
 * before the first stop the first. `hold` (a layout element's `hold`, src/ui/layouts.ts): an oval about a point,
 * in device px, inside which nothing of the ground is drawn (`clear`, its radii), the ground whole at and past
 * the oval of the radii `whole`, and coming in evenly between the two along each line from the point.
 */
export interface Radial { centre: { x: number; y: number }; radii: { x: number; y: number }; stops: { at: number; paint: Paint }[]; hold?: HeldOff }
export interface HeldOff { centre: { x: number; y: number }; clear: { x: number; y: number }; whole: { x: number; y: number } }

/**
 * A ground that fades along a line (a layout's `linear-gradient(Ndeg, ...)`), in device px: the line's two ends
 * and its colours from the first end (`at` 0) to the second (`at` 1); before and past them the end's colour stands.
 */
export interface Sweep { from: { x: number; y: number }; to: { x: number; y: number }; stops: Radial['stops'] }

/**
 * A ground of fading layers, the first on top as a layout's fill lists them, over one colour or over nothing
 * (the fog of the maps: its patches over its grey, its soft side).
 */
export interface Wash { layers: (Radial | Sweep)[]; ground: Paint | null }

/**
 * The words of a sentence drawn in another colour (the record: research/round7/compose/compose.py l.955 to
 * l.956, "for wd in el.get('hl', [])": every occurrence of each string, in the element's `hl_color`, else
 * styles.json `hl_color`). `words` are the element's strings as they stand after the binder. Named only on a
 * word of a plain treatment (l.949: "\"color\" and \"hl\" work on the plain treatments only; this style is
 * drawn in layers") that keeps its style's own colour. The painter fills the runs (src/ui/paint.ts, G3's).
 */
export interface Highlit { words: readonly string[]; color: Paint }

/**
 * `turn` on an item: the turn of the element that laid it, or of the element that holds that one, in degrees
 * clockwise (src/ui/layouts.ts `rotate`). `about`: the point the item is turned about, in device px, where it is
 * not the middle of the item's own box: the middle of the turned element's box (a card of the chest's fan turns
 * its picture and its name about the card's middle). The painter turns the item so; `rect` and `clip` stay
 * upright, as every check of the composing reads them.
 * `line` on a plain box: the item is a line (K3 of O1280; research/round7/compose/SCHEMA.md l.76, `points`),
 * stroked from `from` to `to` in device px, `strokeW` thick in `stroke`, its ends `butt` or `round`, dashed by
 * `dash` (`[on, off]`, device px) where the file says so. `rect` is the record's box of it (compose.py l.1253
 * to l.1258): what a window cuts and what a turn reads.
 */
export interface Line { from: { x: number; y: number }; to: { x: number; y: number }; cap: 'butt' | 'round'; dash?: readonly number[] }

// Preserve the role through item spreads (including cross-fades) without changing serialized paint keys.
export const DIM_LAYER = Symbol('dim layer');

export type Item =
  | { kind: 'rect' | 'ellipse' | 'ring'; [DIM_LAYER]?: true; rect: Rect; fill: Paint | null; stroke: Paint | null; strokeW: number; radius: number; alpha: number; piece?: Piece; art?: Art; glow?: Radial; wash?: Wash; clip?: Rect; flip?: 'h' | 'v'; ink?: Paint; turn?: number; about?: { x: number; y: number }; well?: { piece: Piece; rect: Rect }; fade?: Fade; ends?: SoftEnds; line?: Line; hid?: Item[] }
  | { kind: 'text'; rect: Rect; text: string; color: Paint; sizePx: number; weight: number; align: 'left' | 'center' | 'right'; valign: 'top' | 'middle' | 'bottom'; lines: number; lineHeight: number; alpha: number; clip?: Rect; icon?: Beside; treatment?: string; unit?: number; tracking?: number; told?: readonly string[]; /** Set by its INK: the middle of the word's drawn ink stands at the middle of `rect`, both ways (src/ui/strip-words.ts; the painter's `inkPlace`). */ ink?: true; /** Set by its CAPITALS up and down: a word in the middle of its box, where it is drawn on one line; the middle of its capitals' height stands at the middle of `rect` (src/ui/strip-words.ts; the painter's `inkRow`). */ caps?: true; /** How many pixels higher than that a word with a tail is set, so the tail clears the foot of its plate's face (src/ui/strip-words.ts `capsOnPlates`, the tail rule). */ lift?: number; /** How many pixels to the right the painter moves a word and the icon beside it, as one group, so that their ink has its middle at the middle of `rect` (src/ui/strip-words.ts `besideInk`). */ across?: number; /** The share of its size a marked word wider than its room is drawn at, as the widths' table gives it (under 1; none where it has room): for the tail rule alone, the painter fits the word itself. */ fit?: number; /** How many pixels higher than the middle of `rect` the painter stands the picture beside a one-line word that is not set by its capitals, so that the picture's middle is on the middle of the word's capitals (src/ui/strip-words.ts `besideRows`). */ iconRise?: number; fade?: Fade; ends?: SoftEnds; hl?: Highlit; turn?: number; about?: { x: number; y: number } };

/**
 * A control of the screen. `over` are the control's own parts that stand over its edge (the tags of a card, half
 * above its top): the ring of the focus passes under them, so no word stands on the ring.
 */
export interface Control {
  id: string; name: string; drawn: Rect; hit: Rect;
  /** The control is live: not covered, not spent, not off. One that waits out of sight in a list that scrolls is live too (`unseen`). */
  enabled: boolean;
  over: Item[];
  /** The control is of the header's own (an icon box or an icon: Back, the gear, a panel's X): pressed, never where the focus first lands. */
  aside: boolean;
  /** The role its element has in the file laid (one of CONTROL_ROLES): what kind of control was pressed (src/app/sound-signals.ts, roleAmong). */
  role?: string;
  /**
   * More than half of the control is outside its list's window (IN_SIGHT): no pointer reaches it and it has no
   * hit box of its own (`hit` is `drawn`, its place under the window's edge). The keys and the pad reach it:
   * the list is moved to `reach` first.
   */
  unseen: boolean;
  /** The list that scrolls and holds the control (a Scroll's name), where one does. */
  list?: string;
  /**
   * The control is the one PICKED of its kind: it, or a part laid straight in it, carries the state `selected`
   * (research/round7/compose/SCHEMA.md l.104; the plate of the land picked on the World Map, the tab and the
   * chip that are open). A window that moves by its file's own word is stood, as its screen opens, where the
   * control picked in it asks (its `reach`, its `across`; src/app/inputs/lists.ts `openedAt`; row O1566 of
   * work/OWED.md).
   */
  picked?: true;
  /**
   * The id of the control a press of this one brings whole into its list: the control of the element its
   * element names (`LayoutElement.brings`, src/ui/layouts.ts; the Armoury's section chips bring the first tile
   * of their section). Not there where the element names none, or a name no control of the screen holds.
   */
  brings?: string;
  /**
   * WHERE THE LIST STANDS FOR WHAT THIS CONTROL BRINGS (the second piece of the Armoury's jump; the screens app
   * builder's yes of Dec 10, 2026, 3:07 PM MT: "the section's head at the list's top (the end where it is the
   * last section): the place of an element that is no control worked out in compose.ts"): the list that scrolls
   * in which the element named stands (`LayoutElement.brings`; a control or not), and the place of it at which
   * that element stands where the list's first row stands at rest; the list's end where that lies past it. The
   * first control after the element is kept whole: where the window cannot hold both, the control's foot stands
   * at the window's foot and the element is cut above (a row cut under its head is worse than a head cut over
   * its row). The page stands the list there after a press (src/app/inputs/lists.ts `pressedAt`), from above
   * and from below alike. Not there where the element names none, a name no element of a list that scrolls
   * holds, or an element outside every such list. tests/ui/control-brings-to.test.ts holds it.
   * PICK (RULES.md of codex_armoury l.22, "The chips jump the list", names no place): the room a file leaves
   * over its first row is the room kept over a head. To undo: remove the field and its lines here and in `pressedAt`.
   */
  bringsTo?: { list: string; reach: number };
  /**
   * Where a window cuts the control: that window's edge on each side it cuts. The hit rectangle ends there
   * (game-plan/rulings/LR515.md l.17 (f): "A row that the window cuts is pressed only on the part of it that
   * shows, and its hit rectangle ends at the window's edge"), so on that axis it may be less than a touch side.
   * Not there on a control that stands whole in its window.
   */
  stop?: { top?: number; bottom?: number; left?: number; right?: number };
  /**
   * How far that list must have moved for the control to stand whole in its window; not there where it stands
   * whole now. A LAND OF A MAP (a window that moves by its file's own word) is brought by its SITE, not by its
   * own box (`siteOf`, `broughtTo`; game-plan/LEAD-RULINGS.md l.660, LR501): the place the plan brings the map
   * to for it; not there where the site stands whole in the window now.
   */
  reach?: number;
  /**
   * In a window that moves both ways (`ACROSS`): the Scroll that moves it sideways and how far that one must
   * have moved for the control to stand whole in the window, side to side; not there where it stands whole so.
   * A land of a map is brought by its site this way too (`reach`).
   */
  across?: { list: string; reach: number };
}

/** A list longer than its box (LEAD-RULINGS.md LR363, LR377): where it stands on the window, how far it can move, how far it has. In pixels. */
/**
 * A list that scrolls: its window, how far its rows reach below it and how far it has been moved. `bar` is its
 * scroll bar's track and `thumb` the thumb on it, where the list carries the bar (LEAD-RULINGS.md l.391, LR304).
 */
export interface Scroll {
  name: string; rect: Rect; over: number; at: number; bar?: Rect; thumb?: Rect;
  /** `x`: the window pans sideways (a file's `content_w`); not there on a list that scrolls up and down. */
  axis?: 'x';
  /** The window moves by its file's own word (`content_h`, `content_w`): a place, as a map is, not a list of rows. */
  place?: true;
  /**
   * The window stands where another of its file stands (the windows of one map move as one): that window's name.
   * The place is kept under that name, in that window's pixels; `over` and `at` here are this window's own.
   */
  lead?: string;
  /**
   * The bar the FILE draws for this window itself (the pan bar of the World Map: its `scroll.track` and its
   * `scroll.thumb`), as laid: a bar to `onBar`, `barDrag` and `barTo`, along the window's own way (row O766 of
   * work/OWED.md). Not `bar` and `thumb`, which are the bar the composer lays by rule: a window that pans has
   * none (research/round7/compose/SCHEMA.md l.156, "no bar is drawn sideways").
   */
  own?: { bar: Rect; thumb: Rect };
}
/**
 * A WINDOW THAT MOVES BOTH WAYS (a file that names `content_h` and `content_w` on one window: the iPad's World
 * Map at Text size 150%, row O68) lays two Scrolls on its one rect: up and down under the window's own name,
 * and sideways under that name with this ending, so that each place is kept by itself.
 * PICK (game-plan/LEAD-RULINGS.md l.486, LR363: a list longer than its box scrolls, and names one way;
 * research/round7/compose/SCHEMA.md l.154 to l.156 give a window `content_h` and, "the same sideways",
 * `content_w`, and say nothing of one that carries both; game-plan/SCREENS-menus.md l.517 moves "the map"; the
 * screens app builder's YES of Dec 10, 2026, 2:11 AM MT): two places of one window, each kept by itself, not
 * one place of two numbers. A drag moves both (src/app/inputs/lists.ts), and a control says where the window
 * must stand each way (`Control.reach`, `Control.across`).
 */
export const ACROSS = ' across';

/**
 * A DEPTH OF THE PICTURE (`LayoutElement.depth`, set by a binder): where in `items` the element of that name
 * stands. `at`: the place in the order where the depth begins, before everything laid at it (`at_depth`) and
 * before the element's own; `from` to `to`: the element's own items and its children's, `to` not among them;
 * `rect`: its box in the window, as drawn. A mark (an element with a depth and nothing to draw) has `from`
 * and `to` alike. A painter seats a guest at `at` (src/ui/paint.ts `Painter.guest`).
 */
export interface Depth { name: string; at: number; from: number; to: number; rect: Rect }

/** `depths`: the depths a binder named, in the order met; the key is absent where none was named. */
export interface Composed { items: Item[]; controls: Control[]; scrolls: Scroll[]; depths?: Depth[] }

export interface ComposeOptions {
  /** A run is on: the layout's own picture of the field (a stand-in of the composing) is left out; the scene is under it. */
  overScene: boolean;
  /** The words of a text key, with its blanks filled. */
  words(key: string, vars?: Record<string, string | number>): string;
  /** The shown name of an item of the catalogue by the layout's `name_id`. */
  nameOf(id: string): string;
  deviceScale: number;
  /** How far each list that scrolls has been moved, in pixels, by the list's name; none is at its top. */
  scroll?: Record<string, number>;
  /** True for a part the kit has cut (the painter's register holds it): an icon of that name lays no stand-in face. */
  cut?(part: string): boolean;
  /**
   * The room inside a part's rims as the painter draws it in `rect` (src/ui/kit-register.ts `wellOf`): where a bar's
   * fill lies in its track. The rect as given where the kit has no picture of the part or the picture has no well.
   */
  well?(piece: Piece, rect: Rect): Rect;
  /**
   * How wide the painter draws an icon `h` pixels high, in pixels (src/ui/beside.ts `iconWidth` on the kit's
   * register: the picture's own shape). With it a word beside an icon is told the lines of the record's breaker
   * in the room the icon and its gap leave (src/ui/line-break.ts `linesTold`, its `taken`); without it such a
   * word is told none and the painter wraps it, as a compose with no page under it does.
   */
  iconWidth?(piece: Piece, h: number): number;
  /**
   * The rooms a plate keeps for its words as the painter draws it in `rect` (src/ui/kit-register.ts `plateRooms`),
   * null for a part that names none: the boss warning's banner, whose name goes on the taller plate where one
   * line would set it too small (src/ui/line-break.ts `platedWords`). Not given, the rooms are read from the
   * register committed in the tree, which is the one the page draws by.
   */
  rooms?(piece: Piece, rect: Rect): PlateRooms | null;
  /**
   * True for a control, by its id, whose press the app refuses as things stand (src/app/core.ts `shut`): it is
   * drawn dead and takes no press, as one its binder turned off.
   */
  shut?(id: string): boolean;
}

const HEX = 16;
const BYTE = 255;

/** A colour as CSS words it ("#rgb", "#rrggbb", "#rrggbbaa", "rgb()", "rgba()"); a gradient gives its first solid colour. */
export function parsePaint(css: string): Paint | null {
  const all = css.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g);
  if (!all) return null;
  let first: Paint | null = null;
  for (const word of all) {
    let paint: Paint;
    if (word.startsWith('#')) {
      const h = word.slice(1);
      const wide = h.length <= 4 ? [...h].map((c) => c + c).join('') : h;
      const rgb = parseInt(wide.slice(0, 6), HEX);
      const alpha = wide.length > 6 ? parseInt(wide.slice(6, 8), HEX) / BYTE : 1;
      paint = { color: rgb, alpha };
    } else {
      const n = word.slice(word.indexOf('(') + 1, -1).split(',').map((p) => Number(p.trim()));
      const [r, g, b, a] = n as [number, number, number, number | undefined];
      paint = { color: ((r << HEX) | (g << (HEX / 2)) | b) >>> 0, alpha: a ?? 1 };
    }
    first ??= paint;
    if (paint.alpha > 0) return paint;
  }
  return first;
}

const must = (css: string): Paint => parsePaint(css)!;

/**
 * A fill of gradients that each fade from a side of the box to nothing within a few px ("linear-gradient(to
 * right, C, C0 Npx)") is an edge, not a ground: one band a side, as deep as the fade, and in it the fade itself,
 * the colour's whole strength at the box's side falling to nothing at the band's inner side (O1624, the lead's
 * order of Dec 5, 2026, 11:40 AM MT: "the fade drawn AS a fade ... no hard inner edge"; before it each band was
 * one flat colour at the mean of the fade). The bands lie one over another in the corners, as the fill's layers
 * do on a page. Null for every other fill.
 * PICK (game-plan/SCREENS-run.md l.943, "a soft danger-red edge vignette"; no line says how the painter is told
 * it): each band is told as one `wash` of one sweep, which the painter already lays as a fading picture, so the
 * painter is not moved. To undo: give each band its flat `fill` again.
 */
export function edgeBands(css: string, box: Rect, scale: number): { rect: Rect; wash: Wash }[] | null {
  const found = [...css.matchAll(/linear-gradient\(to (right|left|bottom|top),\s*(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}),\s*(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})\s+([\d.]+)px\)/g)];
  if (found.length === 0) return null;
  const bands: { rect: Rect; wash: Wash }[] = [];
  for (const [, to, from, until, px] of found) {
    const start = parsePaint(from!);
    const end = parsePaint(until!);
    if (start === null || end === null || end.alpha !== 0) return null;
    const deep = Number(px) * scale;
    const right = box.x + box.width;
    const foot = box.y + box.height;
    // The band, and the line of its fade from the box's side inward. "to right" starts at the left side, and so on.
    const [rect, line]: [Rect, Pick<Sweep, 'from' | 'to'>] =
      to === 'right' ? [{ x: box.x, y: box.y, width: deep, height: box.height }, { from: { x: box.x, y: box.y }, to: { x: box.x + deep, y: box.y } }]
      : to === 'left' ? [{ x: right - deep, y: box.y, width: deep, height: box.height }, { from: { x: right, y: box.y }, to: { x: right - deep, y: box.y } }]
      : to === 'bottom' ? [{ x: box.x, y: box.y, width: box.width, height: deep }, { from: { x: box.x, y: box.y }, to: { x: box.x, y: box.y + deep } }]
      : [{ x: box.x, y: foot - deep, width: box.width, height: deep }, { from: { x: box.x, y: foot }, to: { x: box.x, y: foot - deep } }];
    bands.push({ rect, wash: { layers: [{ ...line, stops: [{ at: 0, paint: start }, { at: 1, paint: end }] }], ground: null } });
  }
  return bands;
}
/** A share written as a percent, not a number of the game. */
/**
 * What the name of a SAMPLE HIT's pieces begins with: the number and its shade the composing laid on a layout's
 * stand-in of the field ("damage number 164", "damage number 164 shade"). They are the painting's, not the
 * run's, and are drawn on no screen (the lead's ruling of Dec 6, 2026, 3:02 AM MT: "the children named "damage
 * number ..." of a layout's stand-in field are hidden on EVERY screen ... by one rule in one place"). Here and
 * not in a binder: a screen opened at a fixed moment runs no binder (src/ui/bound.ts). Over a ride the whole
 * stand-in field is left out (`overScene`), these with it.
 */
const SAMPLE_HIT = 'damage number';
/**
 * A SMALLER PIECE MARKED `bleed` THAT GOES WITH ITS BLOCK (game-plan/rulings/LR515.md (e), by P2C-170 (b): "(1) A
 * ground is a top-level piece marked `bleed` or `dim` that covers the whole design window ... (2) A smaller piece
 * marked `bleed`: in a layout that lies over the field it is the field's and takes the ground's transform; in a
 * layout of blocks it goes with its block"). A head's crest is one: its sprigs, its seal and the star rise over
 * the top edge of the plate of the head's words (the files' own note: "goes with the head's block"). Taken for
 * ground it was left out over a ride with the stand-in of the field, the plate drawn bare and its words low in
 * it (reader 6's table 27: "LEVEL UP's words stand 14.0 px LOW in their plate"), and stood off its plate in a
 * window of another shape than the family's own.
 * PICK (the same lines; they name every smaller piece of a layout of blocks): ONLY a piece made wholly of the
 * kit's parts goes with its block here. A placeholder of a painting or of an effect (a filled box with its
 * words, a picture's layer) keeps the ground's transform and is left out over a ride as built: what stands in
 * its place is the paintings' and the effects' row, not this one. Easiest to undo: this one test.
 */
function withBlock(el: LayoutElement, file: LayoutFile, ref: { width: number; height: number }): boolean {
  if (file.over_field === true || el.dim !== undefined || el.box === undefined || el.children === undefined || el.children.length === 0) return false;
  const [, , width, height] = el.box as [number, number, number, number];
  if (width >= ref.width && height >= ref.height) return false;
  if (el.part !== undefined || el.fill !== undefined || el.picture !== undefined) return false;
  const ofKit = (kid: LayoutElement): boolean => kid.part !== undefined && kid.box !== undefined && (kid.children ?? []).every(ofKit);
  return el.children.every(ofKit);
}
const PER_CENT = 100;
const COLOUR = /^(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})(?:\s+([\d.]+)%)?$/;
const OWN_ELLIPSE = /^ellipse\s+([\d.]+)px\s+([\d.]+)px\s+at\s+([\d.]+)px\s+([\d.]+)px$/;
const SHARE_ELLIPSE = /^ellipse\s+([\d.]+)%\s+([\d.]+)%\s+at\s+([\d.]+)%\s+([\d.]+)%$/;
/**
 * An ellipse told by a named reach: out to the NEARER or the FARTHER of the box's sides each way, round the box's
 * middle or round a point named in shares of the box ("closest-side", "ellipse farthest-side at 50% 100%"). The
 * word "ellipse" may stand before it and changes nothing (a reach to the sides of a box is an ellipse).
 */
const NAMED_ELLIPSE = /^(?:ellipse\s+)?(closest|farthest)-side(?:\s+at\s+([\d.]+)%\s+([\d.]+)%)?$/;
const FARTHER = 'farthest';
/** The share of a box at its middle: where a reach with no point named stands (half, the middle's own meaning). */
const MIDDLE = PER_CENT / 2;

/**
 * A fill that is one radial gradient of a form the layouts' grounds use, as the ellipse and the stops a painter
 * draws: "closest-side" (the ellipse that touches the box's sides, round its middle), the same and
 * "farthest-side" round a point named in shares of the box (`NAMED_ELLIPSE`: out to the nearer or the farther
 * side each way), or "ellipse RXpx RYpx at Xpx Ypx" (in the element's own units, from its corner) or "ellipse
 * RX% RY% at X% Y%" (shares of the box's width and height). `box` is the element's box as drawn, `units` its
 * width and height as composed. A stop with no place is the first at the middle or the last at the rim. Null
 * for every other fill (more gradients than one, a reach to a corner, a circle, a stop with no place between
 * two): such a fill stays its first solid colour, and NO CARRIED LAYOUT HOLDS ONE (tests/ui/radial-named.test.ts
 * goes through every file: the lead's order of Dec 6, 2026, 2:36 AM MT, which ends the pick of Dec 3, "stays its
 * first solid colour", for the aura of the safety after a revive).
 */
export function radialOf(css: string, box: Rect, units: { width: number; height: number }): Radial | null {
  const whole = /^radial-gradient\((.*)\)$/.exec(css.trim());
  if (whole === null || whole[1]!.includes('gradient(') || units.width <= 0 || units.height <= 0) return null;
  // The gradient's own commas, not those inside a colour's brackets.
  const parts = whole[1]!.split(/,(?![^(]*\))/).map((part) => part.trim());
  const [head, ...colours] = parts;
  const sx = box.width / units.width;
  const sy = box.height / units.height;
  let centre: Radial['centre'];
  let radii: Radial['radii'];
  const own = OWN_ELLIPSE.exec(head!);
  const shares = SHARE_ELLIPSE.exec(head!);
  const named = NAMED_ELLIPSE.exec(head!);
  if (named !== null) {
    const reach = named[1] === FARTHER ? Math.max : Math.min;
    const [atX, atY] = [(Number(named[2] ?? MIDDLE) / PER_CENT) * box.width, (Number(named[3] ?? MIDDLE) / PER_CENT) * box.height];
    radii = { x: reach(atX, box.width - atX), y: reach(atY, box.height - atY) };
    centre = { x: box.x + atX, y: box.y + atY };
  } else if (own !== null) {
    radii = { x: Number(own[1]) * sx, y: Number(own[2]) * sy };
    centre = { x: box.x + Number(own[3]) * sx, y: box.y + Number(own[4]) * sy };
  } else if (shares !== null) {
    radii = { x: (Number(shares[1]) / PER_CENT) * box.width, y: (Number(shares[2]) / PER_CENT) * box.height };
    centre = { x: box.x + (Number(shares[3]) / PER_CENT) * box.width, y: box.y + (Number(shares[4]) / PER_CENT) * box.height };
  } else return null;
  if (radii.x <= 0 || radii.y <= 0) return null;
  const stops = stopsOf(colours, false);
  return stops === null ? null : { centre, radii, stops };
}

/**
 * The colours of a gradient with their places; null where one cannot be read or a place goes back. A first colour
 * with no place is at the start, a last at the end. `spread`: a colour between them with no place stands evenly
 * between its placed neighbours, as a page lays it; without it such a colour is not read.
 */
function stopsOf(colours: readonly string[], spread: boolean): Radial['stops'] | null {
  if (colours.length < 2) return null;
  const read: { at: number | null; paint: Paint }[] = [];
  for (let i = 0; i < colours.length; i += 1) {
    const told = COLOUR.exec(colours[i]!);
    const paint = told === null ? null : parsePaint(told[1]!);
    if (told === null || paint === null) return null;
    read.push({ paint, at: told[2] !== undefined ? Number(told[2]) / PER_CENT : i === 0 ? 0 : i === colours.length - 1 ? 1 : null });
  }
  const stops: Radial['stops'] = [];
  for (let i = 0; i < read.length; i += 1) {
    let at = read[i]!.at;
    if (at === null) {
      if (!spread) return null;
      // The next colour that says its place (the last always does), and the one before, which has its place by now.
      let next = i + 1;
      while (read[next]!.at === null) next += 1;
      const before = stops[i - 1]!.at;
      at = before + (read[next]!.at! - before) / (next - i + 1);
    }
    if (stops.length > 0 && at < stops[stops.length - 1]!.at) return null;
    stops.push({ at, paint: read[i]!.paint });
  }
  return stops;
}

/** A half turn in degrees, as a layout writes an angle: the page's unit, not a number of the game. */
const HALF_TURN = 180;
/**
 * THE PARTS THAT ARE TURNED BY THEIR ELEMENT'S `rotate` (the lead's mail of Dec 5, 2026, 11:56 AM MT, the second
 * eye's stills of the iPad's first road: the chest's plate at the left border pointed INTO the window and the
 * one on the bottom border lay unturned in its upright box; src/ui/edge-marker.ts `place` gives the plate its
 * side's turn, and no part was ever turned here).
 * SINCE O1280 (the lead's ruling of Dec 5, 2026, 4:22 AM MT) every piece that carries a `rotate` is turned, the
 * tooltip's pointer and the dashes of a land's way with the rest: the turn is told once for every element where
 * its items are laid (`tellTurn`, below; tests/ui/turned-pieces.test.ts and turned-groups.test.ts hold it), not by this list.
 * WHAT THIS LIST STILL SAYS (O2854: the words that stood here said the pointer and the dash "stay as they were",
 * which the file no longer does): the parts whose BOX is turned back where the turn lays them on their side (a
 * quarter, three quarters), so that the picture keeps its shape and fills the element's box once turned.
 * PICK (research/round7/compose/SCHEMA.md gives `rotate` to any element): the one part the fault names. To undo:
 * empty the list.
 */
export const TURNING_PARTS: readonly string[] = ['marker.chest'];
const SWEEP = /^linear-gradient\(\s*(?:(-?[\d.]+)deg\s*,)?(.*)\)$/;
const PLAIN = /^(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8})$/;

/**
 * A fill of one "linear-gradient(Ndeg, ...)" as the line a painter draws along, by the page's own rule: the
 * line goes through the box's middle at the angle (nothing is up, a quarter turn is to the right; with no angle
 * said, a half turn, from the top to the foot) and is as long as the box is deep that way. A colour with no
 * place is laid as stopsOf says. Null for every other fill (a side in words, a colour that cannot be read).
 * The fog's lines say every place; a hairline rule's do not ("#0000,#b58a2e 40%,#b58a2e"): both are read
 * (the order the lead mailed on Dec 4, 2026, 12:13 AM MT: the radial drawer, the fog, then the rules).
 */
export function sweepOf(css: string, box: Rect): Sweep | null {
  const whole = SWEEP.exec(css.trim());
  if (whole === null || whole[2]!.includes('gradient(')) return null;
  const stops = stopsOf(whole[2]!.split(/,(?![^(]*\))/).map((part) => part.trim()), true);
  if (stops === null) return null;
  const turn = ((whole[1] !== undefined ? Number(whole[1]) : HALF_TURN) / HALF_TURN) * Math.PI;
  const dx = Math.sin(turn);
  const dy = -Math.cos(turn);
  const half = (Math.abs(box.width * dx) + Math.abs(box.height * dy)) / 2;
  const mid = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  return { from: { x: mid.x - dx * half, y: mid.y - dy * half }, to: { x: mid.x + dx * half, y: mid.y + dy * half }, stops };
}

/** A fill's layers: its commas that stand in no brackets part them. */
function layersOf(css: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < css.length; i += 1) {
    const c = css[i];
    if (c === '(') depth += 1;
    else if (c === ')') depth -= 1;
    else if (c === ',' && depth === 0) { out.push(css.slice(from, i).trim()); from = i + 1; }
  }
  out.push(css.slice(from).trim());
  return out;
}

/**
 * A fill of fading layers as a painter draws it: radial ones of radialOf's forms and linear ones of sweepOf's,
 * the first on top, the last a plain colour under them all or one more layer. Null for a fill with no gradient,
 * for one layer radialOf reads alone on a plain rectangle (that is its `glow`), and where a layer cannot be read:
 * the fill stays its first solid colour. `round`: the element is an ellipse; its own cut is not drawn, so only
 * a fill that is clear at the ellipse's rim (one gradient to the box's sides whose last colour is clear) is taken.
 */
export function washOf(css: string, box: Rect, units: { width: number; height: number }, round: boolean): Wash | null {
  const told = layersOf(css.trim());
  const layers: Wash['layers'] = [];
  let ground: Paint | null = null;
  for (let i = 0; i < told.length; i += 1) {
    const layer = told[i]!;
    if (i === told.length - 1 && PLAIN.test(layer)) { ground = parsePaint(layer); continue; }
    const made = layer.startsWith('radial-gradient(') ? radialOf(layer, box, units) : sweepOf(layer, box);
    if (made === null) return null;
    layers.push(made);
  }
  if (layers.length === 0) return null;
  if (round) {
    const only = layers[0]!;
    const toSides = 'radii' in only && only.radii.x === box.width / 2 && only.radii.y === box.height / 2 && only.centre.x === box.x + only.radii.x && only.centre.y === box.y + only.radii.y;
    if (layers.length > 1 || ground !== null || !toSides || only.stops[only.stops.length - 1]!.paint.alpha !== 0) return null;
  } else if (layers.length === 1 && ground === null && 'radii' in layers[0]!) return null;
  return { layers, ground };
}
const st = styles as unknown as {
  styles: Record<string, { treatment: string; weight?: number; tracking_em?: number }>;
  treatments: Record<string, { color?: string; fill?: string }>;
  states: Record<string, { label?: string } | string>;
  hl_color: string;
  icon_colors: { dark: string; light: string };
  focus_ring: { dark: string; gold: string };
  [dim: string]: unknown;
};
const faces = (rules as unknown as { face_colour: Record<string, { hex?: string }> }).face_colour;
/** The room a label keeps by default in the compose tool (rules.json `label_inset_pt`), in the layout's units. */
const LABEL_INSET = (rules as unknown as { label_inset_pt: number }).label_inset_pt;

/** The stand-in faces of the kit's parts, each a colour the data already holds. */
const FACE = {
  gold: must(st.hl_color),
  dark: must(st.icon_colors.dark),
  light: must(st.icon_colors.light),
  danger: must(faces['button.danger']!.hex!),
  warn: must(faces['button.warn']!.hex!),
  rim: must(st.focus_ring.dark),
  focus: must(st.focus_ring.gold),
};

/** Which stand-in face a part of the kit wears, by the kit's own name of it. */
function faceOf(part: string, role: string | undefined, state: string | undefined): Paint {
  if (PAINTED_DEAD.includes(part)) return FACE.dark;
  if (part.startsWith('pips')) return state !== undefined && state.includes('filled') ? FACE.gold : FACE.dark;
  if (part.includes('danger') || part.startsWith('bar.fill.red')) return FACE.danger;
  if (part.includes('warn')) return FACE.warn;
  if (part.startsWith('bar.') && part.includes('fill')) return FACE.gold;
  if (part.includes('gold') || (role === 'primary' && !part.includes('iron'))) return FACE.gold;
  if (part.startsWith('card.') || part.startsWith('panel') || part.startsWith('plate') || part.startsWith('scroll') || part.startsWith('parchment')) return FACE.light;
  if (part.startsWith('tab') && state === 'selected') return FACE.gold;
  return FACE.dark;
}

/** How a carried layout names a picture that stands in for a piece the kit did not hold when it was composed: its file's name begins so. */
const STAND_IN_PICTURE = 'standin_';

/**
 * The part of the kit a layout's picture stands in for, or undefined. The carried layouts are byte copies of the
 * planning's (src/ui/layouts/MANIFEST.json) and name, where the kit had no piece, a picture of the composing's
 * own cache: `standin_<name>` with the note "STAND-IN: standin_<name> ... until the kit has ..." (the chest seen
 * from the front, closed and open, on the chest's screens and the lesson's captions). No such file is in the
 * site. Once the kit's register holds a part of that name, with dots for its underscores (`cut`; the kit's tool
 * offers it by the same note, pipeline/art/ui_kit.mjs OFFERED), the element is that part: the painter lays the
 * piece whole and centred in the layout's own box (src/ui/kit-register.ts `lay`: "as large as the box holds"),
 * so NO BOX GROWS. Where the kit has not cut it nothing changes: the picture names no item and is not drawn.
 * PICK (research/round7/compose/layouts/chest/chest_lands_computer.json l.1124 to l.1134, the element "chest,
 * closed", which the plan settles as a picture and a note, not as a part; the lead's order of Dec 5, 2026, 5:21
 * AM MT, with the screens' builder's and the kit's builder's yes of 5:40 and 5:41 AM MT): the reading easiest to
 * undo, since no layout is edited. To undo: drop this function and the two places that read it; or, when the
 * planning's layouts name the part themselves (`"part"`), this reads nothing and may go.
 */
export function standInPart(picture: string | undefined, cut: ComposeOptions['cut']): string | undefined {
  if (picture === undefined || cut === undefined) return undefined;
  const file = picture.slice(picture.lastIndexOf('/') + 1);
  const dot = file.lastIndexOf('.');
  const stem = dot < 0 ? file : file.slice(0, dot);
  if (!stem.startsWith(STAND_IN_PICTURE)) return undefined;
  const part = stem.slice(STAND_IN_PICTURE.length).replaceAll('_', '.');
  return part.length > 0 && cut(part) ? part : undefined;
}

/** How light a colour is, 0 to 1 (the luma of ITU-R BT.601: the mathematics of a picture, not a number of the game). */
function luma(p: Paint): number {
  const r = (p.color >> HEX) & BYTE;
  const g = (p.color >> (HEX / 2)) & BYTE;
  const b = p.color & BYTE;
  return (0.299 * r + 0.587 * g + 0.114 * b) / BYTE;
}

/**
 * STAND-IN (ui.kit): a part of the kit is a plain face until its piece is cut, and the styles of the words
 * were made for the pieces, not for these faces. So that every word reads, a plain face takes the ground
 * its own words ask for: dark under light words, light under dark ones. The ground of a word is the last
 * face drawn before it that holds its middle.
 */
function readFaces(items: Item[], plain: Set<Item>): void {
  const mid = (luma(FACE.light) + luma(FACE.dark)) / 2;
  const votes = new Map<Item, number>();
  let faces: Item[] = [];
  for (const item of items) {
    if (item.kind === 'rect' && item.fill !== null && item.fill.alpha > 0) faces.push(item);
    if (item.kind !== 'text') continue;
    const x = item.rect.x + item.rect.width / 2;
    const y = item.rect.y + item.rect.height / 2;
    for (let i = faces.length - 1; i >= 0; i--) {
      const r = faces[i]!.rect;
      if (x < r.x || x > r.x + r.width || y < r.y || y > r.y + r.height) continue;
      const face = faces[i]!;
      if (plain.has(face)) votes.set(face, (votes.get(face) ?? 0) + (luma(item.color) > mid ? 1 : -1));
      break;
    }
  }
  faces = [];
  for (const [face, vote] of votes) {
    if (face.kind !== 'rect' || vote === 0) continue;
    // A gold face keeps its gold under dark words (a primary button); under light words it goes dark like any other.
    if (face.fill?.color === FACE.gold.color && vote < 0) continue;
    face.fill = { ...(vote > 0 ? FACE.dark : FACE.light), alpha: face.fill?.alpha ?? 1 };
  }
}

function textPaint(style: string | undefined): { color: Paint; weight: number; treatment: string | null; tracking: number | null; plain: boolean } {
  const row = style !== undefined ? st.styles[style] : undefined;
  const t = row ? st.treatments[row.treatment] : undefined;
  const css = t?.color ?? t?.fill ?? st.icon_colors.light;
  // `plain`: the treatment is one colour and no layers (the record's test, compose.py l.946: "if 'fill' in t").
  return { color: must(css), weight: row?.weight ?? st.styles['text']!.weight ?? 0, treatment: row !== undefined && t !== undefined ? row.treatment : null, tracking: row?.tracking_em ?? null, plain: t !== undefined && t.fill === undefined };
}
/**
 * The run of another colour an element's word tells, or null: its `hl` strings where one is no empty string, on
 * a plain treatment, in its own `hl_color`, else the styles' (compose.py l.955 to l.956). A colour that cannot
 * be read tells no run.
 */
function highlit(el: LayoutElement, plain: boolean): Highlit | null {
  const words = (el.hl ?? []).map(String).filter((h) => h !== '');
  if (!plain || words.length === 0) return null;
  const color = parsePaint(el.hl_color ?? st.hl_color);
  return color !== null ? { words, color } : null;
}

/**
 * The height of a line, in the word's size, where the file names none: the record's own rule of its compose tool
 * (research/round7/compose/SCHEMA.md l.134 and l.270: the schema's default of `line_height`, "This will not
 * change."). Its one home is src/ui/own-words.ts (G3's), which reads it from the data by name:
 * `composeDefault('line_height')` of src/data, the view `composeDefaults` (work/OWED.md O654; held by
 * tests/ui/line-height-by-name.test.ts). The lead's ruling of Dec 3, 2026, 12:29 PM MT let it stand typed there
 * until the data laid a row; the row is laid and nothing types it now. It sets where a word at its room's top or
 * foot stands and the space between two lines (G3's measure of Dec 3, 2026, 11:57 AM MT: at 1 a word at the top
 * stood a tenth of its size high).
 */
export { LINE_HEIGHT };

/** The states that take no press. */
const OFF_STATES = ['disabled', 'dimmed'];
/**
 * The states drawn dim. A locked control is drawn dim and takes a press: a locked door of Main shows its lock
 * tip (game-plan/SCREENS-menus.md l.576, LR243) and a locked level of the Land view its lock line where START
 * stood (l.581). What the press does is its binder's to say (the lead's mail of Dec 3, 2026, 6:11 AM MT).
 */
export const DIM_STATES: readonly string[] = [...OFF_STATES, 'locked'];
/** The state a control a binder turned off asks of the kit (the lead's mail of Dec 3, 2026, 8:46 AM MT, Q8). */
export const DEAD_STATE = OFF_STATES[0]!;
/** The state of a thing shown dimmer than its neighbours and whole (src/data/ui/styles.json `states`, `dimmed`: its filter takes the part, no strength is taken off it). */
export const DIMMED_STATE = OFF_STATES[1]!;
/**
 * The kit's plates that are painted in the dead state already (research/round7/compose/SCHEMA.md l.555,
 * `painted_as`): the state's grey is not laid on them a second time, so they are drawn whole, not dim.
 */
export const PAINTED_DEAD: readonly string[] = ['button.disabled', 'button.disabled.run970', 'button.tool.spent'];
/**
 * The dead plate of a live plate, as the composed files give it: the same button of a screen is `button.gold`,
 * `button.iron` or a small one alive and `button.disabled` dead (tests/ui/compose-dead.test.ts reads every
 * pair off the files). A control a binder turned off wears it; a part with no row here keeps its own plate, dim.
 * PICK (the files give a dead `button.small.gold` two plates, `button.disabled` and Level up's
 * `button.tool.spent`; game-plan/SCREENS-run.md names no plate): the one the kit holds, `button.disabled`.
 */
export const DEAD_PLATE: Readonly<Record<string, string>> = Object.fromEntries(['button.gold', 'button.iron', 'button.small.gold', 'button.small.iron'].map((live) => [live, PAINTED_DEAD[0]!]));
/**
 * The ink of a dead label: the colour of the treatment styles.json names under `states.<state>.label`
 * (SCHEMA.md l.265: "The label of a `disabled` or `locked` control is drawn in the disabled label colour by
 * the tool, whatever its style"). Null for a state with no label of its own.
 */
export function deadInk(state: string | undefined): Paint | null {
  const label = deadLabel(state);
  return label !== null ? must(st.treatments[label]!.color!) : null;
}
/** The treatment of a dead label by its name (styles.json `states.<state>.label`), where it has a flat colour; else null. */
export function deadLabel(state: string | undefined): string | null {
  const row = state !== undefined ? st.states[state] : undefined;
  const label = typeof row === 'object' ? row.label : undefined;
  return label !== undefined && st.treatments[label]?.color !== undefined ? label : null;
}
/**
 * The roles that take a press: the kinds of control the plan sizes (rules.json shapes.<family>.sizes), but the
 * toggle, which is pressed by its row (game-plan/rulings/LR515.md l.17, (f)). A stepper is its two arrows.
 */
const CONTROL_ROLES = Object.keys((rules.shapes as unknown as Record<string, { sizes: Record<string, unknown> }>)[FAMILIES[0]]!.sizes).filter((role) => role !== 'toggle');
/** An element of a role that takes a press (`CONTROL_ROLES`): what is laid ahead of the hand keeps a control's own word (src/app/hand-ahead.ts `aheadFile`). */
export function takesPress(el: LayoutElement): boolean {
  return el.role !== undefined && CONTROL_ROLES.includes(el.role);
}
/** The roles of the header's own controls (game-plan/SCREENS-menus.md l.571, LR242: "an arrow in an icon box", "an X icon box"). */
const ASIDE_ROLES = ['iconbox', 'icon'];
/** The two arrows of a stepper, from its left end to its right, as the ends of its control's id. */
export const STEPPER_ENDS = ['less', 'more'] as const;
/**
 * How a stepper is drawn, by the record's rule (research/round7/compose/compose.py l.1320 to l.1329): the plate
 * `stepper.plate` where its file names no part, and an arrow in a cell at each end of it, the icons of
 * STEPPER_ICONS in the order of STEPPER_ENDS, in the icons' light colour (styles.json `icon_colors.light`).
 * The cell is as wide as the plate is high, and no wider than the family's stepper is high where the plate has
 * grown with its number (rules.json shapes.<family>.sizes.stepper.h; the record's point 17 (c)). An arrow that
 * cannot step (`at_start`, `at_end`) is drawn at the strength of styles.json `states["at end"].opacity`, at the
 * last choice as at the first (the lead's BUILD-33, point 8 (b); research/round7/compose/look/stable/RULES.md
 * l.185, "the arrow dimmed because it cannot step"). The value's word keeps the two cells free (compose.py
 * l.1374).
 */
/** Where the record keeps the kit's part pictures; a layout may name an icon by such a file (SCHEMA.md l.121). */
const KIT_PICTURES = 'references/kit/parts/';
const KIT_IDS: ReadonlySet<string> = new Set((kitParts.parts as unknown as { id: string }[]).map((one) => one.id));
/**
 * The kit's name of an icon. A layout names an icon by "a part id `icon.<name>` or a picture path" (research/
 * round7/compose/SCHEMA.md l.121). The built site loads nothing of references/, and its kit is asked by a part's
 * name: a path into the record's part pictures is read as the part whose name leads the file's name
 * (`.../redraw/seal.seal.png`, the piece `seal` of the part `seal`: src/data/ui/kit_parts.json), the longest
 * such name. Any other word is the name as it stands.
 */
export function iconPart(icon: string): string {
  if (!icon.startsWith(KIT_PICTURES)) return icon;
  const words = icon.slice(icon.lastIndexOf('/') + 1).split('.').slice(0, -1);
  for (let n = words.length; n > 0; n--) {
    const id = words.slice(0, n).join('.');
    if (KIT_IDS.has(id)) return id;
  }
  return icon;
}
export const STEPPER_PLATE = 'stepper.plate';
export const STEPPER_ICONS = ['icon.step_left', 'icon.step_right'] as const;
/** The strength of an arrow that cannot step (styles.json `states["at end"].opacity`). */
export const SPENT_ARROW = (styles.states as unknown as Record<string, { opacity: number }>)['at end']!.opacity;
/** The side of a stepper's end cell, in px: the plate's height, the family's standard height at most, half the plate's width at most. */
function stepperCell(rect: Rect, scale: number, family: Family): number {
  const standard = (rules.shapes as unknown as Record<string, { sizes: { stepper: { h: number } } }>)[family]!.sizes.stepper.h * scale;
  return Math.min(rect.height, standard, rect.width / STEPPER_ENDS.length);
}

/**
 * How a slider and a switch are drawn. A composed file asks for each by its `role` alone and names no part; the
 * record draws them by rule (research/round7/compose/compose.py l.1307 to l.1319).
 * A switch, as the record has it: `toggle.track` over the whole box, in the state on or off by the element's
 * `on`; the round knob as far from the track's left end when off, and from its right end when on, as it stands
 * from the top.
 * A slider: its track as high as the family's groove, in the middle of the box and as wide as it; the gold fill
 * on it from its left end to the knob's middle; the round knob, its middle half a knob from the left end at the
 * value none and half a knob from the right end at the value whole.
 * The knob's side and the groove's height are the family's by name (rules.json shapes.<family>.sizes.toggle.knob,
 * .slider.knob, .slider.groove). The element's own state (`disabled`) goes to every piece of it: the record lays
 * the state's filter on the whole element (compose.py l.1351 to l.1354).
 * THE SLIDER'S TRACK AND FILL DEPART FROM THE RECORD (the lead's ruling of Dec 4, 2026, 11:48 PM MT, on a sheet
 * of both tracks at none, 35 in 100 and whole in the four windows: "RULED: B, bar.groove.track, with the fill
 * laid in the groove's well as the bars' fills are (compose's own well)"; it goes to Brandon once with the sheet,
 * and "his word replaces it"). The record draws the groove with `slider.track` (compose.py l.1314; the record's
 * settings RULES.md l.193 to l.194) and the fill two units lower than the groove, one clear of its top
 * (l.1316). SEEN on the sheet: `slider.track` is a bright gold tube, so at the value none the whole of it read
 * as full and the part past the knob read brighter than the filled part. Here the track is the kit's dark
 * groove, `bar.groove.track` (the name of SCHEMA.md l.189 to l.195 and of kit_parts.json), and the fill lies in
 * the well of the groove's picture and names its track, so the painter cuts it to the well's shape as it cuts a
 * bar's (Item `well`). To undo: SLIDER_TRACK is `slider.track`, and the fill is the record's box with no track
 * named.
 */
export const TOGGLE_TRACK = 'toggle.track';
/** The switch's two states, off first. */
export const TOGGLE_STATES = ['off', 'on'] as const;
export const SLIDER_TRACK = 'bar.groove.track';
export const SLIDER_FILL = 'bar.fill.gold';
export const ROUND_KNOB = 'knob.round';
type RoledSizes = { toggle: { knob: number }; slider: { groove: number; knob: number } };
const roledSizes = (family: Family): RoledSizes => (rules.shapes as unknown as Record<string, { sizes: RoledSizes }>)[family]!.sizes;
/**
 * The smallest size the display face is set at in a family, never under the family's floor of text, in the
 * layout's own units (rules.json shapes.<family>.display_face_min and text_min): the size of a quiet line.
 */
export const quietSize = (family: Family): number => {
  const shape = (rules.shapes as unknown as Record<string, { display_face_min: number; text_min: number }>)[family]!;
  return Math.max(shape.display_face_min, shape.text_min);
};
/**
 * The floor of text in a family, in the layout's own units (rules.json shapes.<family>.text_min; LR125, the text floor; LR515 (g): "smallest
 * text 11 pt or more" promised on a touch window): the smallest size a boss's name is set at on one line on its plate
 * (src/ui/strip-words.ts `namePlates`; the lead's order of Dec 7, 2026, 10:39 AM MT: "down to the floor of the text size and no further").
 */
export const textFloor = (family: Family): number => (rules.shapes as unknown as Record<string, { text_min: number }>)[family]!.text_min;
/** How high the kit's groove is drawn in a family, in the layout's own units (rules.json shapes.<family>.sizes.slider.groove). */
export const grooveHigh = (family: Family): number => roledSizes(family).slider.groove;
/**
 * The pieces of a switch or a slider in its box, in the order they are drawn; none for another role. `fills`: the
 * piece is the fill of the piece before it, given here as that track's box as far as the fill reaches; the
 * composer lays it in the track's well.
 */
function roledPieces(el: LayoutElement, rect: Rect, scale: number, family: Family): { part: string; rect: Rect; state?: string; face: Paint; fills?: true }[] {
  if (el.role === 'toggle') {
    const side = roledSizes(family).toggle.knob * scale;
    const room = (rect.height - side) / 2;
    const on = el.on === true;
    return [
      { part: TOGGLE_TRACK, rect, state: TOGGLE_STATES[on ? 1 : 0], face: on ? FACE.gold : FACE.dark },
      { part: ROUND_KNOB, rect: { x: on ? rect.x + rect.width - side - room : rect.x + room, y: rect.y + room, width: side, height: side }, face: FACE.light },
    ];
  }
  if (el.role === 'slider') {
    const { groove, knob } = roledSizes(family).slider;
    const side = knob * scale, high = groove * scale;
    const top = rect.y + (rect.height - high) / 2;
    const at = side / 2 + Math.max(0, Math.min(1, el.value ?? 0)) * (rect.width - side);
    return [
      { part: SLIDER_TRACK, rect: { x: rect.x, y: top, width: rect.width, height: high }, face: FACE.dark },
      { part: SLIDER_FILL, rect: { x: rect.x, y: top, width: at, height: high }, face: FACE.gold, fills: true },
      { part: ROUND_KNOB, rect: { x: rect.x + at - side / 2, y: rect.y + (rect.height - side) / 2, width: side, height: side }, face: FACE.light },
    ];
  }
  return [];
}

/**
 * STAND-IN, PICK (the lead's ruling of Dec 3, 2026, 1:52 AM MT; the composed files
 * src/ui/layouts/remap_keys/controller_caps_playstation_<family>[_t125|_t150].json, the elements `cap ✕` and
 * `cap ○` of `key legend`): the two marks of a PlayStation controller's caps are in no face of the plan
 * (src/ui/face-widths.json, `missing`), so a word that is one of them is a picture drawn by code in the
 * middle of the element's box, as high as its word would stand: the ring as the icons' ring, the cross as two
 * rows of squares corner to corner (no item of the composer is a slanted line). It ends when the kit's cut
 * caps bear the marks.
 */
export const CODE_MARKS = { ring: '\u25cb', cross: '\u2715' } as const;
/** How many strokes wide a mark is: the share of the icons' ring (its stroke is an eighth of its height). */
const MARK_STROKES = 8;
function codeMark(words: string, rect: Rect, sizePx: number, color: Paint, alpha: number): Item[] | null {
  if (words !== CODE_MARKS.ring && words !== CODE_MARKS.cross) return null;
  const h = Math.min(sizePx, rect.width, rect.height), w = Math.max(1, h / MARK_STROKES);
  const x = rect.x + (rect.width - h) / 2, y = rect.y + (rect.height - h) / 2;
  if (words === CODE_MARKS.ring) return [{ kind: 'ring', rect: { x, y, width: h, height: h }, fill: null, stroke: color, strokeW: w, radius: 0, alpha }];
  const out: Item[] = [];
  for (let i = 0; i < MARK_STROKES; i++) {
    for (const row of new Set([i, MARK_STROKES - 1 - i])) out.push({ kind: 'rect', rect: { x: x + i * (h / MARK_STROKES), y: y + row * (h / MARK_STROKES), width: h / MARK_STROKES, height: h / MARK_STROKES }, fill: color, stroke: null, strokeW: 0, radius: 0, alpha });
  }
  return out;
}
/** The share of a control that must be in sight inside its list's window for it to take a press: a control more than half cut off is no touch thing (research/round7/compose/proof/touch_p2c141.py, its head). */
const IN_SIGHT = 1 / 2;

/** The id a control is pressed by: its text key; a card by its place; a tool by its tool; else its name in small letters. */
export function controlId(el: LayoutElement, cards: number): string {
  if (el.control !== undefined) return el.control;
  if (el.role === 'pause') return 'pause';
  if (el.name.startsWith('card ')) return `card:${cards}`;
  if (el.name.startsWith('tool ')) return `run.card.tool_${el.name.slice('tool '.length)}`;
  if (el.text_key !== undefined) return el.text_key;
  return el.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
}

/**
 * A list that scrolls (`clip`) shows only what lies inside its box: a face is cut to the box, a mark shows
 * when its middle is inside, a word when any part of it is, and then only the part of it inside (its `clip`). A list whose rows end below its box scrolls (LEAD-RULINGS.md LR363:
 * "whole rows and one cut row; rows and text never shrink"; LR377 for Defeat): its rows are moved up by as far
 * as it has been scrolled, never past its last row.
 */
/** The scroll bar's look and least thumb (styles.json `scrollbar`) and its width by family (rules.json shapes.<family>.scrollbar_w). */
const BAR = styles.scrollbar;
const barWidth = (family: Family): number => (rules.shapes as unknown as Record<string, { scrollbar_w: number; scale: number }>)[family]!.scrollbar_w;
const barUnit = (family: Family): number => (rules.shapes as unknown as Record<string, { scrollbar_w: number; scale: number }>)[family]!.scale;
/**
 * The track and the thumb of a list's scroll bar, as the record's compose tool lays them (compose.py l.1438):
 * `box` the list's window, `over` how far its rows reach below it, `at` how far it has been moved, `scale` the
 * pixels of one layout unit there. Both are pills (their radius half the width). The thumb's gold is the first
 * colour of the record's gradient, as every gradient of this composer is (the header of this file).
 */
function scrollBar(box: Rect, over: number, at: number, scale: number, family: Family, alpha: number, held: boolean): { items: Item[]; track: Rect; thumb: Rect } | null {
  const trackPaint = parsePaint(BAR.track);
  const thumbPaint = parsePaint(BAR.thumb);
  if (trackPaint === null || thumbPaint === null || over <= 0) return null;
  const width = barWidth(family) * scale;
  const rows = box.height + over;
  const length = Math.max(Math.min(box.height, BAR.min_thumb * barUnit(family) * scale), box.height * box.height / rows);
  const track: Rect = { x: box.x + box.width - width, y: box.y, width, height: box.height };
  const thumb: Rect = { x: track.x, y: box.y + (box.height - length) * (at / over), width, height: length };
  const pill = (rect: Rect, fill: Paint, piece?: Piece): Item => ({ kind: 'rect', rect, fill, stroke: null, strokeW: 0, radius: width / 2, alpha, ...(piece === undefined ? {} : { piece }) });
  // THE THUMB IS THE KIT'S PICTURE where the kit holds it (`held`: the look sample's settings.173; STAND-INS.md
  // "settings 173", entry 3.17: "Thumb: pointed ends fixed, run plain, 36 px wide. Track by code"): the kit's
  // strip laid STANDING in the thumb's box (`Piece.upright`), over the gold pill, which is its face until the
  // picture has come and where the kit has let it go. The track stays by code, by the same entry.
  return { items: [pill(track, trackPaint), pill(thumb, thumbPaint, held ? { part: BAR_THUMB, pt: scale, upright: true } : undefined)], track, thumb };
}

/** The state of the thing picked of its kind (research/round7/compose/SCHEMA.md l.104: `selected`). */
const PICKED_STATE = 'selected';
/** True of a control that is the one picked: it, or a part laid straight in it, carries the state, or a binder said it of the element (`LayoutElement.picked`; `Control.picked`). */
const isPicked = (el: LayoutElement): boolean => el.picked === true || el.state === PICKED_STATE || (el.children ?? []).some((kid) => kid.hidden !== true && kid.state === PICKED_STATE);

/** A stretch along one way of a window: where a thing begins and where it ends. */
interface Span { from: number; to: number }
/** True of a thing that holds words: it, or a thing laid in it that is not hidden, names a text, or a name of the data (`name_id`: a land's name on a chip of the Bestiary's row; before it eight of that row's nine chips were no heads and lay in the first one's site). */
const holdsWords = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined || (el.children ?? []).some((kid) => kid.hidden !== true && holdsWords(kid));
const spanOf = (el: LayoutElement, way: 'x' | 'y'): Span => (way === 'x' ? { from: el.box![0]!, to: el.box![0]! + el.box![2]! } : { from: el.box![1]!, to: el.box![1]! + el.box![3]! });
/** Two things of one window lie on each other: their boxes share more than an edge. */
const liesOn = (a: LayoutElement, b: LayoutElement): boolean => (['x', 'y'] as const).every((way) => spanOf(a, way).from < spanOf(b, way).to && spanOf(b, way).from < spanOf(a, way).to);
/**
 * A LAND'S SITE IN A MAP, along one way the map moves, in the file's units: null for a control that has none
 * but itself. The plan brings a map to a land's SITE, not to its plaque (research/round7/compose/screens/
 * world_map.py l.440, `offset`: "not at all on an axis while land i's site lies wholly in the window there; or
 * so far that land i lies in the middle of the window"; l.463: "the land in hand is whole in view (its plaque,
 * its count, its flag and the knight's place)"), and the site is the tool's own (`units`): no file carries it.
 * PICK (the builder's YES of Dec 10, 2026, 4:15 AM MT: "A land's site read from the file with your named PICK
 * and no binder"): it is read from the window's own things. A control that holds words is a site's HEAD (the
 * plaque with its count, world_map.py l.470: "A plaque with its count is one tapped box here"). Its site runs
 * from where the head begins, over every thing of the window that begins there or after it and before the
 * next head begins, and lies on no other head (the halo laid under the plaque picked is that plaque's ground,
 * no part of the land before it): the pole, the flag, the knight where he stands. By where a thing lies, not
 * by where the file lays it: the binder moves the knight's box alone (src/ui/binders/world_map.ts). A control
 * that holds no words (the flag) has the site of the head it stands in. A row of chips has heads alone, so no
 * chip has a site, and the row keeps its own rule (`clearOfFade`, where it fades at its sides). To undo: return null.
 */
function siteOf(home: LayoutElement, heads: readonly LayoutElement[], el: LayoutElement, way: 'x' | 'y'): Span | null {
  const things = (home.children ?? []).filter((kid) => kid.hidden !== true && kid.box !== undefined);
  const mine = (head: LayoutElement, thing: LayoutElement): boolean => {
    const from = spanOf(head, way).from;
    const next = Math.min(...heads.map((other) => spanOf(other, way).from).filter((start) => start > from));
    const at = spanOf(thing, way).from;
    return at >= from && at < next && !heads.some((other) => other !== head && liesOn(thing, other));
  };
  const head = heads.includes(el) ? el : heads.find((h) => mine(h, el));
  if (head === undefined) return null;
  const parts = things.filter((thing) => !heads.includes(thing) && mine(head, thing));
  if (parts.length === 0) return null;
  return { from: spanOf(head, way).from, to: Math.max(spanOf(head, way).to, ...parts.map((thing) => spanOf(thing, way).to)) };
}
/**
 * WHERE A MAP IS BROUGHT TO A LAND, along one way, in the window's own pixels (`site`: the land's, from the
 * map's start; `room`: what the window shows; `over`: how far the map can move; `at`: where it stands), or null
 * where the site cannot stand whole in the window (the control's own rule stands then). The plan's rule
 * (world_map.py l.440, `offset`): no move while the site lies wholly in the window ("So a tap on a land in view
 * never shifts the map"); else so far that the land lies in the middle of the window, held by the map's ends.
 * `heads`, in a COLUMN of lands alone (game-plan/LEAD-RULINGS.md l.660, LR501: "on the upright phone, where the
 * game brings the map to a land, neither edge of the window falls in another land's plaque or count";
 * world_map.py l.463, `_column_place`): between the map's ends, the nearest place to the middle at which the
 * site is whole and neither edge of the window falls in a head; the middle where there is none.
 * `clear` (`plateClear`, in the window's pixels): each edge of the window stands that far CLEAR of a head, the
 * land's own too, as the plan's tool lays it (world_map.py l.476 to l.481: no edge between a plaque's top less
 * the clearance and its foot more the clearance; the land's own top no nearer the window's top than it).
 * The plan's tool counts from the map's rest; here from where the map stands, so that a land in view, however
 * the map came there, moves nothing.
 */
function broughtTo(site: Span, room: number, over: number, at: number, heads: readonly Span[] | null, clear: number): number | null {
  if (site.to - site.from > room + HAIR) return null;
  if (site.from >= at - HAIR && site.to <= at + room + HAIR) return at;
  const middle = Math.min(over, Math.max(0, (site.from + site.to) / 2 - room / 2));
  if (heads === null || middle <= 0 || middle >= over) return middle;
  const first = Math.max(0, site.to - room);
  const last = Math.min(over, site.from - clear);
  const inHead = (edge: number): boolean => heads.some((h) => edge > h.from - clear + HAIR && edge < h.to + clear - HAIR);
  const clean = [middle, first, last, ...heads.flatMap((h) => [h.from - clear, h.to + clear, h.from - clear - room, h.to + clear - room])].filter((p) => p >= first && p <= last && !inHead(p) && !inHead(p + room));
  const off = (p: number): number => Math.abs(p - middle);
  return clean.reduce<number | null>((best, p) => (best === null || off(p) < off(best) || (off(p) === off(best) && p < best) ? p : best), null) ?? middle;
}

/**
 * WHERE A ROW THAT FADES AT ITS SIDES IS BROUGHT TO A CHIP, in the window's own pixels (`chip`: the chip's
 * stretch, from the row's start; `room`: what the window shows; `over`: how far the row can move; `at`: where
 * it stands; `width`: the fade's), or null where the chip cannot stand so (the control's own rule stands then).
 * The plan's rule (game-plan/rulings/LR489.md l.453, (107) P2C-120 (a): "Every row of controls that scrolls
 * sideways (chips, tabs) fades out at each side where more of it lies", "A side whose end is reached has no
 * fade"; l.454, (b): "The lit chip is brought whole into view and clear of the fade. P2C-116 (b)'s first
 * condition stands, with the fade's width added"): the place nearest to where the row stands at which the
 * chip is whole in the window and clear of a fade at each side where more of the row lies there. So a chip
 * that stands so moves nothing; the row at an end fades at its other side alone; between its ends the chip
 * stands the fade's width in from the window's edge, flush on the fade, as the plan's own files stand it (the
 * ten that name `scroll_x`: tests/ui/chip-rows-place.test.ts). Before this the row was moved the least that
 * showed the chip whole in the window, and the chip stood under the fade by its whole width (rows O2645 and
 * O2646 of work/OWED.md; the screens app builder's YES of Dec 10, 2026, 5:54 AM MT).
 * PICK (the plan's line names the lit chip; a chip's `reach` is the one road by which the game brings it, as
 * its screen opens, the chip picked, and under the focus, whose chip is the next one lit): every chip of such
 * a row is brought so, not the lit one alone. To undo: ask it of a chip picked alone (`isPicked`).
 */
function clearOfFade(chip: Span, room: number, over: number, at: number, width: number): number | null {
  // Between the row's ends a fade stands at both sides: the chip's far end no further than the far fade, its near end no nearer than the near one.
  const first = chip.to - room + width;
  const last = chip.from - width;
  const places = [
    // At the row's start no fade stands at the left; at its end none at the right.
    ...(chip.to <= room - (over > 0 ? width : 0) + HAIR ? [0] : []),
    ...(chip.from - over >= (over > 0 ? width : 0) - HAIR ? [over] : []),
    ...(first <= last + HAIR ? [Math.min(Math.max(at, first), last)].filter((p) => p > 0 && p < over) : []),
  ];
  if (places.some((p) => Math.abs(p - at) <= HAIR)) return at;
  const off = (p: number): number => Math.abs(p - at);
  return places.reduce<number | null>((best, p) => (best === null || off(p) < off(best) ? p : best), null);
}

/** The row of src/data/ui/styles.json `effects` that is the drop shadow of a plate (a plaque of the World Map). */
const PLATE_SHADOW = 'plate_shadow';
/**
 * HOW FAR CLEAR OF A PLAQUE an edge of a map's window stands where the game brings the map to a land, in the
 * file's units: the blur of a plate's drop shadow (styles.json `effects.plate_shadow`, read by the painter's own
 * reader, src/ui/state-look.ts `lookOf`), raised to the whole unit. The plan's own reason and no number of its
 * module (research/round7/compose/screens/world_map.py l.82 to l.84, PAST_EDGE: "a plaque that starts at the
 * edge itself shows a hairline there (its drop shadow: styles.json `plate_shadow`, a blur of 1.5); 2 is that
 * blur to the whole point"; l.470: "PAST_EDGE clear of the edge"; l.89: "The upright phone's column keeps
 * PAST_EDGE at its top: no hairline shows there").
 * PICK (the builder's ruling of Dec 10, 2026, 4:42 AM MT: "reading the blur out of src/data/ui/styles.json and
 * raising it to the whole unit types no number and follows the plan's own reason"): the widest blur of the
 * row's shadows. To undo: return 0 (an edge may then stand at a plaque's own edge).
 */
function plateClear(): number {
  const look = lookOf((styles.effects as Record<string, string>)[PLATE_SHADOW] ?? '');
  if (look === null || look.glows.length === 0) throw new Error(`styles.json effects.${PLATE_SHADOW} holds no drop shadow this painter reads: the clearance of a map's window from a plaque is its blur.`);
  return Math.ceil(Math.max(...look.glows.map((glow) => glow.blur)));
}

/** The parts a layout file names for a bar it draws itself (the pan bar of the sideways phone's World Map). */
/**
 * The parts a tip is drawn with: its plate, and the pointer that touches the control it speaks of
 * (game-plan/rulings/LR508.md l.21 (g): a tip "shows in the `tooltip` part over" its control).
 */
const TIP_PLATE = 'tooltip';
const TIP_POINTER = 'tooltip.pointer';
/** True where the elements hold a tip outside every window that cuts (a tip a file draws over the page, not as a row of a list). */
function holdsTip(elements: readonly LayoutElement[]): boolean {
  return elements.some((el) => el.part === TIP_PLATE || ((el.clip === undefined || el.clip === false) && holdsTip(el.children ?? [])));
}
const BAR_TRACK = 'scroll.track';
const BAR_THUMB = 'scroll.thumb';

/**
 * The bar of a window and the way it runs: the bar the composer lays by rule (up and down, at a list's right
 * edge), or the one the window's file draws itself (`Scroll.own`: along the window's way, sideways under a
 * window that pans); null where the window has neither.
 * PICK (game-plan/LEAD-RULINGS.md l.391, LR304: "with a mouse the bar itself is dragged, so it is the wider
 * there", which gives a bar by rule its width by family; research/round7/compose/SCHEMA.md l.156 gives a window
 * that pans no bar by rule, and the World Map's file draws its own, 6 units high): the bar a file draws takes
 * the pointer on its track AS DRAWN, no wider.
 */
export function barOf(sc: Scroll): { track: Rect; thumb: Rect; sideways: boolean } | null {
  const track = sc.bar ?? sc.own?.bar;
  const thumb = sc.thumb ?? sc.own?.thumb;
  return track === undefined || thumb === undefined ? null : { track, thumb, sideways: sc.bar === undefined && sc.axis === 'x' };
}
/** A bar's start, its thumb's way and its thumb's length, along the way the bar runs. */
function runOf(sc: Scroll): { start: number; way: number; thumb: number } | null {
  const bar = barOf(sc);
  if (bar === null) return null;
  return bar.sideways
    ? { start: bar.track.x, way: bar.track.width - bar.thumb.width, thumb: bar.thumb.width }
    : { start: bar.track.y, way: bar.track.height - bar.thumb.height, thumb: bar.thumb.height };
}
/** True where a point lies on a window's bar (its track): the one by rule, or the one its file draws. */
export const onBar = (sc: Scroll, p: { x: number; y: number }): boolean => {
  const bar = sc.bar ?? sc.own?.bar;
  return bar !== undefined && p.x >= bar.x && p.y >= bar.y && p.x < bar.x + bar.width && p.y < bar.y + bar.height;
};
/**
 * The bar itself dragged (LR304: "with a mouse the bar itself is dragged"): how far the list moves, in pixels,
 * for a pointer that moved `by` along the track (down a bar that stands, to the right along one that lies): the
 * thumb follows the pointer, so the list moves as much more as its rows are longer than the thumb's way.
 * Nothing where the list has no bar or the thumb fills its track.
 */
export function barDrag(sc: Scroll, by: number): number {
  const run = runOf(sc);
  return run !== null && run.way > 0 ? by * sc.over / run.way : 0;
}
/**
 * Where the list stands when the thumb's middle is brought to `to` on the track (a `y` of a bar that stands,
 * an `x` of one that lies), never past an end.
 * PICK (LEAD-RULINGS.md l.391, LR304 says the bar is dragged and no more): a press on the track off the thumb
 * brings the thumb under the pointer and the drag goes on from there; no paging by presses.
 */
export function barTo(sc: Scroll, to: number): number {
  const run = runOf(sc);
  return run !== null && run.way > 0 ? Math.min(sc.over, Math.max(0, (to - run.start - run.thumb / 2) / run.way * sc.over)) : sc.at;
}
/** The part of a box inside a list's window on the axes the window cuts; null when none of it is. */
function sight(r: Rect, box: Rect, y: boolean, x: boolean): Rect | null {
  const top = y ? Math.max(r.y, box.y) : r.y;
  const bottom = y ? Math.min(r.y + r.height, box.y + box.height) : r.y + r.height;
  const left = x ? Math.max(r.x, box.x) : r.x;
  const right = x ? Math.min(r.x + r.width, box.x + box.width) : r.x + r.width;
  return bottom <= top || right <= left ? null : { x: left, y: top, width: right - left, height: bottom - top };
}

/** A hair of a layout point: what a sum of floats may lose, not a number of the game. */
const HAIR = 1e-3;
/** The two sides of an edge a stroked border lies on, half its width on each: the inside of the box and the outside (src/ui/paint.ts `shape`). */
const BORDER_SIDES = 2;
/**
 * THE BAND OF A CUT EDGE FOLLOWS THE SCROLL (the lead's word of Dec 6, 2026, 10:44 AM MT, by the mail of the builder
 * of Victory and Defeat): the ending of the name of a band laid over a window's cut edge. An element named
 * `<name>` + this ending whose list holds a window named `<name>` (a list cut at its top and foot, `clip: "y"`), laid
 * after that window, is drawn only while rows lie under the window.
 */
export const FADE_OF = ' fade';

/**
 * An item carried with the list or the window that holds it: its box, the part of it in sight, the point it is
 * turned about, its track's well and its fading ground (a `glow`, the layers of a `wash`), each told in device px where the item stands. A
 * ground left behind lay off its box: a hairline rule moved further than its own length was past its fade's
 * ends and drawn clear, and the fog of a map that pans stayed on the glass (O1488; tests/ui/moved-ground.test.ts).
 * NOT BUILT: the `fade` of a window that stands inside a moved list (one object on every item of the window, by
 * which the painter groups them): no carried file holds such a window.
 */
function carry(item: Item, dx: number, dy: number): void {
  const moved = <T extends { x: number; y: number }>(p: T): T => ({ ...p, x: p.x + dx, y: p.y + dy });
  item.rect = moved(item.rect);
  if (item.clip !== undefined) item.clip = moved(item.clip);
  if (item.about !== undefined) item.about = moved(item.about);
  if (item.kind === 'text') return;
  if (item.hid !== undefined) for (const word of item.hid) carry(word, dx, dy);
  if (item.line !== undefined) item.line = { ...item.line, from: moved(item.line.from), to: moved(item.line.to) };
  if (item.well !== undefined) item.well = { ...item.well, rect: moved(item.well.rect) };
  if (item.glow !== undefined) item.glow = { ...item.glow, centre: moved(item.glow.centre), ...(item.glow.hold === undefined ? {} : { hold: { ...item.glow.hold, centre: moved(item.glow.hold.centre) } }) };
  if (item.wash !== undefined) item.wash = { ...item.wash, layers: item.wash.layers.map((layer) => 'centre' in layer ? { ...layer, centre: moved(layer.centre) } : { ...layer, from: moved(layer.from), to: moved(layer.to) }) };
}

/**
 * The turn of an element told on the items it and its children laid (from `from` on), about the middle of its
 * box; an item whose own middle is not that point names the point (`about`). A round mark that stands on the
 * point (the stand-in ring of an icon) is the same picture turned: it is told none.
 * PICK (no line of the record says how two turns of one branch meet in one item; CSS lays the inner first and
 * the outer over it): an item that carries the turn of an inner element keeps it and is told no second one. No
 * carried file turns an element inside a turned one (tests/ui/turned-groups.test.ts holds that).
 */
function tellTurn(items: Item[], from: number, degrees: number, about: { x: number; y: number }): void {
  for (let i = from; i < items.length; i++) {
    const item = items[i]!;
    if (item.turn !== undefined) continue;
    const mid = { x: item.rect.x + item.rect.width / 2, y: item.rect.y + item.rect.height / 2 };
    const onIt = Math.abs(mid.x - about.x) <= HAIR && Math.abs(mid.y - about.y) <= HAIR;
    if ((item.kind === 'ellipse' || item.kind === 'ring') && item.wash === undefined && onIt && Math.abs(item.rect.width - item.rect.height) <= HAIR) continue;
    item.turn = degrees;
    if (!onIt) item.about = { ...about };
  }
}

/** The ends' form of a line that names none (SCHEMA.md l.76: "`cap` is `butt` or `round`"; the record's default). */
const FLAT_END = 'butt';
const ROUND_END = 'round';
/**
 * A line as its file tells it (K3 of O1280; SCHEMA.md l.76: "`points`: for `line`: `[x1, y1, x2, y2]`; no
 * `box`. `stroke_w` is its thickness, `dash` (`[on, off]`) makes it dashed, `cap` is `butt` or `round`"), and
 * the record's box of it, in the file's units (research/round7/compose/compose.py l.1253 to l.1258): the two
 * points' box with half the thickness round them, but along a level or an upright line with flat ends, which
 * is as long as its points say. Null where the element is no line or names no two points.
 * The three fields are read here by their names: src/ui/layouts.ts (G's) does not name them yet.
 */
function lineOf(el: LayoutElement): { box: [number, number, number, number]; from: [number, number]; to: [number, number]; cap: 'butt' | 'round'; dash: readonly number[] | null } | null {
  if (el.shape !== 'line') return null;
  const told = el as LayoutElement & { points?: readonly number[]; dash?: readonly number[]; cap?: string };
  const [x1, y1, x2, y2] = told.points ?? [];
  if (x1 === undefined || y1 === undefined || x2 === undefined || y2 === undefined) return null;
  const round = told.cap === ROUND_END;
  const half = (el.stroke_w ?? 1) / 2;
  const padX = round || y1 !== y2 || x1 === x2 ? half : 0;
  const padY = round || x1 !== x2 || y1 === y2 ? half : 0;
  return { box: [Math.min(x1, x2) - padX, Math.min(y1, y2) - padY, Math.abs(x2 - x1) + 2 * padX, Math.abs(y2 - y1) + 2 * padY], from: [x1, y1], to: [x2, y2], cap: round ? ROUND_END : FLAT_END, dash: told.dash !== undefined && told.dash.length > 0 ? told.dash : null };
}

function cut(items: Item[], from: number, box: Rect, y: boolean, x: boolean): void {
  // True where the window leaves less of a box in sight than the box itself, by more than a hair (work/OWED.md
  // O2183, found by the third screens' helper: the part in sight is the lesser far edge less the greater near
  // edge, and for a box that stands exactly in its window that sum comes out a grain of the machine's
  // arithmetic short of the box's own length at many places of the window; MEASURED before this,
  // tests/ui/compose-cut-hair.test.ts: of the words made as wide and as tall as their windows, a tenth to a
  // fifth carried a `clip`).
  // PICK (no line of the plan names a sum of floats; this file's own HAIR is "what a sum of floats may lose"):
  // a box that loses no more than HAIR on either way is whole and carries no `clip`. To undo: the plain `<` of
  // the two lengths in the two places below that ask this.
  const lost = (r: Rect, top: number, bottom: number, left: number, right: number): boolean => r.height - (bottom - top) > HAIR || r.width - (right - left) > HAIR;
  const kept: Item[] = [];
  // THE WORDS OF A CUT PART THAT THE WINDOW HIDES (`hid`, row O3220): every thing of the window that is no word, in the order drawn, each with its box as it
  // came; a word that is dropped whole is told to the last of them that holds its middle, where that is a part of the kit that stays.
  const things: { item: Item; rect: Rect }[] = [];
  const hidden = (word: Item): void => {
    if (word.kind !== 'text') return;
    const [midX, midY] = [word.rect.x + word.rect.width / 2, word.rect.y + word.rect.height / 2];
    for (let i = things.length - 1; i >= 0; i -= 1) {
      const { item: on, rect } = things[i]!;
      if (!(midX >= rect.x && midX <= rect.x + rect.width && midY >= rect.y && midY <= rect.y + rect.height)) continue;
      if (on.kind === 'rect' && on.piece !== undefined && kept.includes(on)) on.hid = [...(on.hid ?? []), word];
      return;
    }
  };
  for (const item of items.splice(from)) {
    const r = item.rect;
    if (item.kind !== 'text') things.push({ item, rect: r });
    const top = y ? Math.max(r.y, box.y) : r.y;
    const bottom = y ? Math.min(r.y + r.height, box.y + box.height) : r.y + r.height;
    const left = x ? Math.max(r.x, box.x) : r.x;
    const right = x ? Math.min(r.x + r.width, box.x + box.width) : r.x + r.width;
    if (bottom <= top || right <= left) { hidden(item); continue; }
    // A plain plate with no edge of its own is the same picture cut or shrunk: it is cut to the window. One with a
    // border or rounded corners is not (shrunk, its border is drawn along the cut and half across it, and the
    // plate looks closed where it is only cut: work/OWED.md O876): it keeps its box and carries the part in sight
    // below, as a part of the kit does.
    // A plate with a picture of its own (an item's file, a fading ground) is laid by its whole box too: shrunk,
    // the picture would be drawn small and whole in what is left of the box.
    const edged = item.kind === 'rect' && ((item.stroke !== null && item.strokeW > 0) || item.radius > 0 || item.art !== undefined || item.glow !== undefined || item.wash !== undefined);
    if (item.kind === 'rect' && item.piece === undefined && !edged) { item.rect = { x: left, y: top, width: right - left, height: bottom - top }; kept.push(item); continue; }
    // An edged plate that loses no more than a hair of the sum (a list's own bar, as tall as its list) is whole.
    if (item.kind === 'rect' && item.piece === undefined && r.height - (bottom - top) <= HAIR && r.width - (right - left) <= HAIR) { kept.push(item); continue; }
    if (item.kind === 'rect') {
      // A part of the kit is laid by its whole box (a plate by its slices, a piece at its own shape): shrunk, it
      // would be drawn small and whole. It keeps its box and carries the part in sight, as a word does.
      if (lost(r, top, bottom, left, right)) {
        const seen = sight(item.clip ?? r, box, y, x);
        if (seen === null) continue;
        // THE BORDER'S OUTER HALF (what was left of O876; floor reader 7's red 5193ecc4): the painter strokes a
        // plain plate's border across its box's edge, half of it outside the box, so a part in sight that ends
        // on the box's own edge hid that half on every side the window did not cut, and a cut plate stood with
        // a thinner border there than the same plate whole beside it. On a side where the window leaves the box
        // whole the part in sight reaches as far as the border is drawn; on a side it cuts, the window's edge.
        // Asked of a plate this window cuts first: one cut before carries its sides as they were set then.
        const out = item.clip === undefined && item.piece === undefined && item.stroke !== null && item.strokeW > 0 ? item.strokeW / BORDER_SIDES : 0;
        if (out > 0) {
          const before = top - r.y <= HAIR ? out : 0, after = r.y + r.height - bottom <= HAIR ? out : 0;
          const near = left - r.x <= HAIR ? out : 0, far = r.x + r.width - right <= HAIR ? out : 0;
          item.clip = { x: seen.x - near, y: seen.y - before, width: seen.width + near + far, height: seen.height + before + after };
        } else item.clip = seen;
      }
      kept.push(item);
      continue;
    }
    const midX = r.x + r.width / 2;
    const midY = r.y + r.height / 2;
    // A mark shows when its middle is inside. A word shows by any part of it in sight (the lore of a pane whose
    // box begins a line over the pane's foot keeps that line: LR363, "one cut row"), cut to that part below.
    if (item.kind !== 'text' && !((!y || (midY >= box.y && midY <= box.y + box.height)) && (!x || (midX >= box.x && midX <= box.x + box.width)))) continue;
    // Kept, and past the window on an axis it cuts (lore grown past a pane's foot, a chip's word past its row):
    // the part in sight goes with it, inside any window that cut it before.
    if (lost(r, top, bottom, left, right)) {
      const seen = sight(item.clip ?? r, box, y, x);
      if (seen === null) { hidden(item); continue; }
      item.clip = seen;
    }
    kept.push(item);
  }
  items.push(...kept);
}

/**
 * The lines a word of the screen may take. A layout's box for a word is as tall as the lines it allows, and on
 * some screens it reaches under the word set below it (the boss's name over its kind word in the warning's
 * banner): a text longer than the sample's would be wrapped onto that word. The word is given only the lines
 * that stand clear of the word below; the painter sets a longer text smaller to fit them, never onto it.
 * PICK (no line of game-plan/SCREENS-run.md settles a name longer than the sample's in the stand-in face): set
 * smaller on the sample's lines; the plan's own face may make the rule idle.
 */
export function clearLines(el: LayoutElement, siblings: readonly LayoutElement[]): number {
  const lines = el.lines ?? 1;
  // Only a word that keeps its size at every text size (a name in capitals, a title): reading text wraps as its box allows.
  if (lines <= 1 || el.box === undefined || el.size === undefined || el.scales !== false) return lines;
  const [x, top, width, height] = el.box as [number, number, number, number];
  let clear = lines;
  for (const other of siblings) {
    if (other === el || other.box === undefined || other.size === undefined || other.hidden === true) continue;
    if (other.text === undefined && other.text_key === undefined && other.name_id === undefined) continue;
    const [ox, oTop, oWidth] = other.box as [number, number, number, number];
    if (oTop <= top || oTop >= top + height || ox >= x + width || ox + oWidth <= x) continue;
    clear = Math.min(clear, Math.max(1, Math.floor((oTop - top) / (height / lines))));
  }
  return clear;
}

/**
 * The share of its size a one-line word wider than its room is drawn at, by the widths' table (the painter
 * fits it by the canvas's own measure, which the table was made of); null where it has room, or the table or
 * the style's measure is not known.
 */
function shrunk(el: LayoutElement, words: string, sizePx: number, room: number): number | null {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  if (measure === null || !(room > 0)) return null;
  const wide = measure(words, sizePx);
  return wide > room ? room / wide : null;
}

/**
 * The soft ends of a list (`SoftEnds`): which of the window's two edges cuts a thing of `items` from `from` on, a
 * thing drawn a pixel or more on both sides of the edge and under the window from side to side. `skip` are the
 * list's own bar.
 */
function softEnds(items: readonly Item[], from: number, skip: ReadonlySet<Item>, box: Rect, unit: number): SoftEnds {
  const [edgeTop, edgeFoot] = [box.y, box.y + box.height];
  let top = false;
  let bottom = false;
  for (let i = from; i < items.length && !(top && bottom); i++) {
    const item = items[i]!;
    const r = item.rect;
    if (skip.has(item) || r.x >= box.x + box.width || r.x + r.width <= box.x) continue;
    if (r.y <= edgeTop - 1 && r.y + r.height >= edgeTop + 1) top = true;
    if (r.y <= edgeFoot - 1 && r.y + r.height >= edgeFoot + 1) bottom = true;
  }
  return { rect: box, unit, top, bottom };
}

/** No bar: what `softEnds` skips where the things asked of are none of a list's bar (a tip that rides with its list). */
const NO_BAR: ReadonlySet<Item> = new Set();

/** A part reaches a pixel or more out of the box it belongs to, and lies on it. */
function crosses(part: Rect, box: Rect): boolean {
  const out = part.x <= box.x - 1 || part.y <= box.y - 1 || part.x + part.width >= box.x + box.width + 1 || part.y + part.height >= box.y + box.height + 1;
  const on = part.x < box.x + box.width && part.x + part.width > box.x && part.y < box.y + box.height && part.y + part.height > box.y;
  return out && on;
}

/**
 * THE CHEST'S SHOW STANDS ON ITS OWN GROUND (kit/addenda/045-the-chests-show-on-a-darker-ground.md, rule 1: "On
 * every moment of the chest's show, from the chest landing to the close of its summary, and under a lesson laid
 * over it, the ground between the field and the show is black at `chest_show_ground_black`"; rule 4: "the page
 * answering the layouts' `"dim": "play"` with the chest's value on a chest moment"). The carried files of the
 * chest's screen say live play's ground; where the ground is laid, the styles' row of the chest is taken in its
 * place (src/data/ui/styles.json `dim_layer_chest`, made by the data from the setting: no strength is typed
 * here). Level up, Evolve and Pause are other screens and keep the word their files carry (rule 2). It is done
 * here and not on the file: a screen opened from outside is its file as it stands (src/ui/bound.ts).
 */
export const CHEST_GROUND = { screen: 'chest', says: 'play', lays: 'chest' } as const;

/** Only on the bound prompt's shade, never in a carried file. Keeping the interrupted form on the
 * element makes its contents part of the page's composition key (src/app/game.ts, refresh). */
export interface InterruptedDim extends LayoutElement { interrupted?: LayoutFile }

const FORGE_CUT = { computer: 'wide', ipad: 'ipad', sideways_phone: 'sideways', upright_phone: 'upright' };

function menuScene(file: LayoutFile, name: string): string | undefined {
  if (file.screen_id === 'UI76' && name === 'PLACEHOLDER stall backdrop') return `art.stall.${file.shape}`;
  if (file.screen_id === 'upgrades' || file.screen_id === 'buy_confirm' || file.screen_id === 'refund_confirm') {
    if (name.startsWith('PLACEHOLDER backdrop owed: the forge ')) return `art.forge.${FORGE_CUT[file.shape]}`;
    if (name.startsWith('PLACEHOLDER ART OWED: forge art,')) return `art.forge_card.${file.shape}`;
  }
  return undefined;
}

export function compose(carried: LayoutFile, lay: WindowLayout, options: ComposeOptions): Composed {
  const shade: InterruptedDim | undefined = carried.elements[0];
  const under = shade?.interrupted;
  if (under === undefined) return composeOne(carried, lay, options);
  // The underlying screen has its own layout rules (notably the chest's ground), depths and scroll
  // offsets. Keep its picture only. Neither focus nor a drag can reach through to its controls or lists.
  const picture = composeOne(under, lay, options);
  const prompt = composeOne(carried, lay, options);
  const n = picture.items.length;
  const depths = [...(picture.depths ?? []), ...(prompt.depths ?? []).map((d) => ({ ...d, at: d.at + n, from: d.from + n, to: d.to + n }))];
  return { ...prompt, items: [...picture.items, ...prompt.items], ...(depths.length ? { depths } : {}) };
}

function composeOne(carried: LayoutFile, lay: WindowLayout, options: ComposeOptions): Composed {
  const stallMount = carried.screen_id === 'UI76'
    ? carried.elements.find(el => el.name === 'stall art')?.children?.find(el => el.part?.startsWith('picture.mount_'))?.part?.slice('picture.'.length)
    : undefined;
  const wonMount = carried.screen_id === 'UI81'
    ? carried.elements.find(el => el.name.startsWith(WON_MOUNT))?.name.slice(WON_MOUNT.length) : undefined;
  // A plate that holds a name and its kind word lays them by the rooms its row of the register names, on the
  // taller plate where the name needs two lines (the lead's order of Dec 5, 2026, 7:55 PM MT; `platedWords`):
  // a copy of the file's top row, in the file's own units, before anything is laid. Every other file is as carried.
  const roomsOf = options.rooms ?? ((piece: Piece, rect: Rect): PlateRooms | null => plateRooms(COMMITTED, piece, rect));
  // Before anything else: where a card or its seal would lie on a slot of the top strip, no slot of the strip is laid
  // (the lead's order of Dec 6, 2026, 10:06 AM MT; src/ui/strip-words.ts `slotsClear`): the carry's own way at that window's other Text sizes.
  // Then the words of the run's top strip take the clear rooms of their plates and are set by their ink (the
  // lead's rule of Dec 5, 2026, 10:01 PM MT; src/ui/strip-words.ts `stripWords`): the plates' inner edges are
  // the committed register's (`clearOf`), as the rooms above; a file with no word of the strip is as it was.
  // A plate whose row of the register names how many times its word's size it stands high is laid so, its top edge kept
  // (the lead's rulings of Dec 6, 2026, 7:21 AM MT on the strip "Escaping"; src/ui/strip-words.ts `tallPlates`): the figure is the row's `words_tall`, read here and typed nowhere.
  const tallOf = (el: LayoutElement): number | null => (rowOf(COMMITTED, { part: el.part!, ...(el.state !== undefined ? { state: el.state } : {}), pt: 1 })?.row as { words_tall?: number } | undefined)?.words_tall ?? null;
  // A plate the table names a tall kind for on this screen is laid as the tall kind, as much higher as its picture is higher, upward alone (its foot kept, the piece over it giving the rows)
  // (the lead's orders of Dec 6, 2026, 12:03 and 2:20 PM MT on the chest's ribbon; src/ui/strip-words.ts `tallKinds`): the two heights are the committed register's.
  const pictureHigh = (part: string, state?: string): number | null => rowOf(COMMITTED, { part, ...(state !== undefined ? { state } : {}), pt: 1 })?.row.size[1] ?? null;
  const tall = tallPlates(tallKinds(slotsClear(headTitles(carried)), pictureHigh), tallOf, (el) => (el.size === undefined ? null : sizeAt(el, carried)));
  const platedAs = platedWords(
    tall,
    (el) => (el.text !== undefined ? el.text : el.text_key !== undefined ? options.words(el.text_key, el.vars) : el.name_id !== undefined ? options.nameOf(el.name_id) : null),
    (el, box) => roomsOf({ part: el.part!, ...(el.state !== undefined ? { state: el.state } : {}), pt: 1 }, box),
  );
  // Then a boss's name and its plate: the plate as wide as the name and the carry's margin, a name too wide for the bar on two lines on a bar-wide plate
  // one line higher, what hangs under the plate moved with its foot (the lead's ruling of Dec 6, 2026, 5:41 PM MT; src/ui/strip-words.ts `namePlates`).
  /** The lines a trial box is told so that the breaker wraps the words in it: more than one. */
  const WRAPPED = 2;
  const wideOf = (el: LayoutElement): { said: string; wide: number; size: number; weight: number; line: number; least: number } | null => {
    const said = el.text !== undefined ? el.text : el.text_key !== undefined ? options.words(el.text_key, el.vars) : el.name_id !== undefined ? options.nameOf(el.name_id) : null;
    const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
    if (said === null || el.size === undefined || measure === null) return null;
    const size = sizeAt(el, platedAs);
    return { said, wide: measure(said, size), size, weight: textPaint(el.style).weight, line: size * Math.max(el.line_height ?? LINE_HEIGHT, 1), least: textFloor(carried.shape) };
  };
  const named = namePlates(platedAs, wideOf);
  // Then the got-away notice and its plate: the plate as wide as its sentence and the carry's margin, a sentence too wide for the bar on the lines the record's breaker
  // makes of it on a bar-wide plate as high as its lines, the bar moved with its foot (the lead's order of Dec 6, 2026, 7:30 PM MT; src/ui/strip-words.ts `noticePlates`).
  const plated = noticePlates(named, (el) => {
    const of = wideOf(el);
    if (of === null) return null;
    // The lines of the sentence in a room: one where the room holds it, else the breaker's on a box of that width. The plate follows its words, so the breaker
    // may take the line more that keeps a hyphened name whole (game-plan/rulings/LR496.md l.13: "the plate grows by that line"; research/round7/compose/look/
    // boss_bar/RULES.md l.167: "the name breaks at its space and the plate grows by one line of its words"; src/ui/line-break.ts `broken`; the keepers' row O1844):
    // the box is told as many lines as the sentence has words, the most it can take broken at its spaces.
    // PICK (game-plan/rulings/LR496.md l.13 asks the line for a hyphened name and for nothing else): that larger count is told only for a sentence that holds a
    // hyphen, the breaker's own first mark of such a word (src/ui/line-break.ts `broken`: `t.includes('-')`); every other sentence is told two lines as before,
    // so the words wrap. MEASURED Dec 10, 2026: without this bound 5 of 96 (the 8 notices of the data of more than one sentence, on the 12 got-away plates)
    // would take a line the plan does not ask (tests/ui/line-break-hyphen-name.test.ts, "the bound"). The screens app builder's word of Dec 10, 2026, 2:23 AM MT.
    // To undo: tell `most` for every sentence.
    const most = of.said.includes('-') ? Math.max(WRAPPED, of.said.split(' ').length) : WRAPPED;
    const toldIn = (room: number): string[] => linesTold({ ...el, box: [0, 0, room, of.line * most], lines: most, break: el.break ?? 'sentence' }, named, of.said) ?? [of.said];
    const linesIn = (room: number): number => (of.wide <= room ? 1 : toldIn(room).length);
    // Whether the sentence in that room has a line that ends after a hyphen: a word parted there (LR496.md l.13: "no hyphened name parted", "The air goes first").
    const partsIn = (room: number): boolean => of.wide > room && toldIn(room).slice(0, -1).some((line) => line.endsWith('-'));
    return { ...of, linesIn, partsIn };
  });
  const clearIn = (el: LayoutElement, box: Rect) => clearOf(COMMITTED, { part: el.part!, ...(el.state !== undefined ? { state: el.state } : {}), pt: 1 }, box);
  // The strip's rooms end where the PAINT ends (the lead's rule of Dec 6, 2026, 1:48 AM MT; `paintedClear`): the part as the register lays it on its box.
  const paintedIn = (el: LayoutElement, box: Rect, on?: string) => paintedClear(layPart(COMMITTED, { part: el.part!, ...(el.state !== undefined ? { state: el.state } : {}), pt: 1 }, box), box, clearIn(el, box), on);
  const stripped = stripWords(plated, paintedIn, (el) => (el.size === undefined ? null : capsOf(sizeAt(el, plated), textPaint(el.style).weight)));
  // Then the label and the figure of a stat's plate stand, as one, in the middle of the room right of its icon
  // (the lead's ruling of Dec 5, 2026, 11:52 PM MT, (2); `statWords`): by their ink, in the file's own units.
  const saidOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? options.words(el.text_key, el.vars) : el.name_id !== undefined ? options.nameOf(el.name_id) : null);
  const sidesIn = (el: LayoutElement) => {
    const said = saidOf(el);
    return said === null || el.size === undefined ? null : wordInk(said, sizeAt(el, stripped), textPaint(el.style).weight);
  };
  const stats = statWords(stripped, clearIn, sidesIn);
  // Then the figure of a pill beside its coin and its rule stands in the middle of the room they leave (the lead's
  // ruling (C) of the words rule; `coinFigures`): the pill's inner rims as the register lays the part on its box.
  const coined = coinFigures(stats, (el, box) => faceEnds(layPart(COMMITTED, { part: el.part!, ...(el.state !== undefined ? { state: el.state } : {}), pt: 1 }, box), box));
  // Then a word and the figure after it with its icon stand, as one group, in the middle of their plate (the
  // lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT, point 2; the sixth reader's row B22; `pairWords`):
  // by their ink, the letters' width by the widths' table, the icon as the committed register shapes it.
  const wideIn = (el: LayoutElement): number | null => {
    const said = saidOf(el);
    const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
    return said === null || el.size === undefined || measure === null ? null : measure(said, sizeAt(el, stripped));
  };
  const paired = pairWords(coined, wideIn, sidesIn, (el) => (el.icon === undefined || el.icon_h === undefined ? null : iconWidth(COMMITTED, { part: iconPart(el.icon), pt: 1 }, el.icon_h)));
  // Then a plate's own word that keeps the same room at both ends stands in the middle of the plate (the same
  // rule, points 1, 5 and 6; the sixth reader's row B23; `headWords`): by its ink.
  // Then the pieces on both sides of a line frame's word stand with it, as one group, in the middle of the frame
  // (the same rule, point 2, on the lesson's plate; the lead's order of Dec 6, 2026, 8:40 AM MT, row (4); `lineGroups`).
  // An icon alone in its box is laid in a square of its `icon_h` (else half its box's height) about the box's middle, as drawn below, and is as
  // wide there as the register lays its picture (a tall picture does not fill the square across: the lesson's mouse; the lead's ruling (C) of
  // Dec 6, 2026, 10:35 AM MT on the sixth reader's row C12, the mouse plates 2.0 px right of the middle between the frame's inner rims).
  const aloneWide = (part: string, side: number): number => {
    const drawn = layPart(COMMITTED, { part, pt: 1 }, { x: 0, y: 0, width: side, height: side });
    return drawn.kind === 'whole' ? drawn.width : side;
  };
  const lined = lineGroups(headWords(paired, sidesIn), wideIn, sidesIn, (el) => (el.icon === undefined || saidOf(el) !== null || !Array.isArray(el.box) ? null : { part: iconPart(el.icon), side: aloneWide(iconPart(el.icon), el.icon_h ?? el.box[3]! / 2) }));
  // Then the pictures before a plate's words stand with the words, as one group, in the middle of the plate, and a word on more lines
  // than one by its ink up and down (the lead's order of Dec 6, 2026, 4:12 PM MT on the mount's plate; `plateGroups`): the lines are the breaker's.
  const linesIn = (el: LayoutElement): GroupLines | null => {
    const said = saidOf(el);
    const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
    if (said === null || el.size === undefined || measure === null) return null;
    const [size, weight] = [sizeAt(el, lined), textPaint(el.style).weight];
    const lines = linesTold(el, lined, said) ?? [said];
    const starts = lines.map((line) => wordInk(line, size, weight)?.left ?? 0);
    const ends = lines.map((line) => measure(line, size) - (wordInk(line, size, weight)?.right ?? 0));
    return { lines, starts, ends, size, weight, line: size * Math.max(el.line_height ?? LINE_HEIGHT, 1) };
  };
  // A picture is drawn where its file is told below (an item's own file, whole): every other is the stand-in plate alone and no ink of a group.
  const file = plateGroups(lined.screen_id === 'world_map' ? paintedMap(lined) : lined, linesIn, (el) => el.fit === FIT_WHOLE && artAddress(el) !== null);
  const items: Item[] = [];
  // The carried title's single figure rolls inside its leading. Identify the
  // actual child, not a matching HUD string or a generated sideways pill.
  const pills = carried.screen_id === 'level_up' && carried.screen?.endsWith(', hand_standard') &&
    carried.shape === 'ipad' && lay.family === carried.shape && carried.text_scale === Math.max(...textScales())
    ? file.elements.filter(e => e.name === 'head pill') : [];
  const pill = pills.length === 1 ? pills[0] : undefined;
  const figure = pill?.part === 'pill.dark' && pill.role === 'read' && pill.children?.length === 1
    ? pill.children[0] : undefined;
  let rollingLevel: Item | undefined;
  /** The depths a binder named (`LayoutElement.depth`), and what waits to be laid at one (`at_depth`), in the file's order. */
  const depths: Depth[] = [];
  const putOff: { to: string; lay: () => void }[] = [];
  /** The element laid now from `putOff`: it is not put off again. */
  let laidLate: LayoutElement | null = null;
  /** Lay what waits for the depth of this name; every one that still waits, where no name is given (the file's end). */
  const meet = (name: string | null): void => {
    for (let i = 0; i < putOff.length;) {
      if (name === null || putOff[i]!.to === name) putOff.splice(i, 1)[0]!.lay();
      else i += 1;
    }
  };
  /** `stop`: the edges of the windows that cut the control, on the sides they cut it: its hit rectangle ends there (LR515 (f)). */
  const found: { el: LayoutElement; id: string; drawn: Rect; covered: boolean; cut: boolean; over: Item[]; list?: string; reach?: number; across?: { list: string; reach: number }; stop?: { top?: number; bottom?: number; left?: number; right?: number } }[] = [];
  const scrolls: Scroll[] = [];
  /** Every element as it is walked: where its top stands before any list moved it, and how many controls were found before it (`Control.bringsTo`). */
  const stood: { el: LayoutElement; y: number; next: number }[] = [];
  /** The place of each element of a list that scrolls, by its name, the first of a name (`Control.bringsTo`). */
  const tops = new Map<string, { list: string; reach: number }>();
  /** The windows that move by their file's own word (`content_h`, `content_w`), the first of each length: its name, its way, its length in the file's units and in pixels, its scale. */
  const moved: { name: string; axis: 'x' | 'y'; units: number; scale: number; over: number }[] = [];
  /**
   * The lists that scroll, each with its window and how far its rows stand from where the FILE drew what lies
   * over them (`tipRides`): the file's own place of the list (`LayoutElement.scroll`, never past the list's end)
   * less the page's, in pixels.
   */
  const rides: { rect: Rect; by: number; unit: number; soft: boolean }[] = [];
  /** The track of a bar the file draws itself, where one was laid (the pan bar of a window that pans). */
  let panTrack: Rect | null = null;
  const ref = referenceSize(lay.family);
  const whole: Rect = { x: 0, y: 0, width: lay.widthPx, height: lay.heightPx };
  const cover = Math.max(lay.widthPx / ref.width, lay.heightPx / ref.height);
  let cards = 0;
  /** The controls the app refuses (ComposeOptions.shut): each is drawn and taken as one its binder turned off. */
  const shutEls = new Set<LayoutElement>();
  /** The pairs of a key legend that name a control the app refuses, the cap and its word: not drawn (row O3034; gathered with `shutEls`). */
  const shutPairs = new Set<LayoutElement>();
  /** The plates drawn dead in the place of a live one (`DEAD_PLATE`: a control its binder turned off), each with the part it stood as alive. */
  const stoodAs = new Map<Item, string>();
  /** How wide a word's letters are on one line with the picture beside it and their gap, by the breaker's measure, in the window's pixels (`PlateWords.wide`). */
  const wides = new WeakMap<Item, number>();
  const isOff = (el: LayoutElement): boolean => el.off === true || shutEls.has(el);
  /** The stand-in faces that are a plain light or dark ground: readFaces gives each the one its words read on. */
  const plainFaces = new Set<Item>();

  /** The well of a track's picture in the track's rect, or null where the kit gives none (the rect comes back as given). */
  const wellIn = (piece: Piece | null, rect: Rect): Rect | null => {
    const inner = piece === null ? undefined : options.well?.(piece, rect);
    if (inner === undefined || (inner.x === rect.x && inner.y === rect.y && inner.width === rect.width && inner.height === rect.height)) return null;
    return inner;
  };

  // THE BAND OF A CUT EDGE FOLLOWS THE SCROLL (`FADE_OF`): a band named for a window of its own list, laid after it, is spent (not drawn) when no row
  // lies under that window: the window does not scroll (it laid no `Scroll`), or it stands at its end (what is left of its way is under a hair).
  function spentFade(el: LayoutElement, home: readonly LayoutElement[]): boolean {
    if (!el.name.endsWith(FADE_OF)) return false;
    const of = el.name.slice(0, -FADE_OF.length);
    if (!home.some((other) => other !== el && other.name === of && other.clip === 'y')) return false;
    const list = scrolls.find((sc) => sc.name === of && sc.place !== true);
    return list === undefined || list.over - list.at < HAIR;
  }
  // THE SOFT END OF A CUT LIST (`SoftEnds`), its second PICK: the windows a band of the file's own is named for.
  const banded = new Set<LayoutElement>();
  (function mark(home: readonly LayoutElement[]): void {
    for (const el of home) {
      if (el.name.endsWith(FADE_OF)) for (const other of home) if (other !== el && other.clip === 'y' && other.name === el.name.slice(0, -FADE_OF.length)) banded.add(other);
      if (el.children !== undefined) mark(el.children);
    }
  })(file.elements);
  function walk(el: LayoutElement, origin: { x: number; y: number }, k: number, alpha: number, top: boolean, within: Rect | null = null, above: { ink: Paint | null; label: string | null; grey: boolean; piece: Piece | null; words: boolean } = { ink: null, label: null, grey: false, piece: null, words: false }): void {
    if (el.hidden === true) return;
    // LAID AT A DEPTH (`at_depth`, a binder's): not here, but where the depth of that name begins; `meet` lays it.
    if (el.at_depth !== undefined && laidLate !== el) {
      putOff.push({ to: el.at_depth, lay: () => { laidLate = el; walk(el, origin, k, alpha, top, within, above); } });
      return;
    }
    laidLate = null;
    // Only the full forge covers the viewport. The stall and forge inset follow
    // their panel, including its frame and controls, on non-reference windows.
    const scene = top && !el.part && el.name.startsWith('PLACEHOLDER ') ? menuScene(carried, el.name) : undefined;
    const painting = scene && options.cut?.(scene) ? scene : undefined;
    if (painting) el = { ...el, bleed: painting.startsWith('art.forge.'), children: undefined, stroke: undefined };
    // A DEPTH BEGINS HERE (`depth`, a binder's): what waited for it is laid first, then the element's own.
    const depthAt = items.length;
    if (el.depth !== undefined) meet(el.depth);
    const first = items.length;
    // A line has no box of its own: it is placed by the record's box of its two points (lineOf).
    const drawnLine = lineOf(el);
    const [bx, by, bw, bh] = (drawnLine?.box ?? el.box ?? [0, 0, 0, 0]) as [number, number, number, number];
    const box = { x: bx, y: by, width: bw, height: bh };
    let rect: Rect;
    let scale = k;
    if (top) {
      if (el.bleed === true && !withBlock(el, carried, ref)) {
        // A ground fills the whole window: scaled to cover, centred (LR515 (e)); no black bar shows.
        scale = cover;
        rect = { x: (lay.widthPx - ref.width * cover) / 2 + bx * cover, y: (lay.heightPx - ref.height * cover) / 2 + by * cover, width: bw * cover, height: bh * cover };
        // Over a ride the layout's own picture of the field is left out: the scene is under it. BUT ONE: the ground
        // of Mount won where the site holds its land's picture (src/ui/menu-pictures.ts `wonGround`; O2591, the
        // land's half: the ruling names the screen, not the road it is opened by, and on the road of the first
        // reveal the ride is still on hand). Every other ground that bleeds stays left out, as before.
        if (options.overScene && el.dim === undefined && (el.children !== undefined || el.picture !== undefined) && !wonGround(el, carried.screen_id)) return;
      } else if (el.pin !== undefined) rect = pinnedRect(lay, box, el.pin as Pin);
      else rect = blockRect(lay, box);
    } else if (el.well === true && within !== null && (el.box === undefined || wellIn(above.piece, within) !== null)) {
      // A fill in its track's well has no box of its own, or the track's whole box (SCHEMA.md l.544): it lies in
      // the room inside the track's rims, read from the kit's picture of the track as the painter draws it.
      // STAND-IN (ui.kit): where the track is a plain face with no picture to read a well from, the well is the
      // track's whole box.
      rect = { ...(wellIn(above.piece, within) ?? within) };
    } else rect = { x: origin.x + bx * k, y: origin.y + by * k, width: bw * k, height: bh * k };
    // The bar a file draws itself under a window that pans (the sideways phone's World Map: "pan bar track", "pan
    // bar thumb"; SCHEMA.md l.156, "no bar is drawn sideways" by rule): its thumb stands where the window stands,
    // as the bar drawn by rule does (scrollBar): along the track's way by the part of the way the window has moved.
    // From the TRACK's left end, not from the place the file drew it at: a file draws its thumb where the
    // record's map stood when it was composed (`scroll_x`: with every land open, at its end), and the page's map
    // stands where the page's place says (row O1566 of work/OWED.md).
    if (top && el.part === BAR_TRACK) panTrack = rect;
    if (top && el.part === BAR_THUMB && panTrack !== null) {
      const pan = scrolls.find((sc) => sc.axis === 'x' && sc.place === true);
      if (pan !== undefined && pan.over > 0) {
        rect = { ...rect, x: panTrack.x + (panTrack.width - rect.width) * (pan.at / pan.over) };
        // The window's own bar from here on: the page drags it with a mouse as it drags a bar by rule (Scroll.own).
        pan.own = { bar: panTrack, thumb: rect };
      }
    }
    // A bar's fill shows its share of the width from the left, uncut in height (SCHEMA.md l.108).
    if (el.amount !== undefined) rect = { ...rect, width: rect.width * Math.max(0, Math.min(1, el.amount)) };
    const depth: Depth | null = el.depth === undefined ? null : { name: el.depth, at: depthAt, from: first, to: first, rect };
    if (depth !== null) depths.push(depth);
    // A control a binder turned off asks the kit's dead state: its dead plate and the dead label's ink, whole.
    // What it holds stays dim (half: the STAND-IN of the state's grey, which no item carries yet), but the
    // words that are part of its label (`as_label`, SCHEMA.md l.59), which are drawn as the label is.
    // A control the app refuses is dead as well. A stepper is pressed by its two arrows: dead where either is refused.
    if (options.shut !== undefined && el.off !== true && el.role !== undefined && CONTROL_ROLES.includes(el.role)) {
      const id = controlId(el, cards);
      if (el.role === 'stepper' ? STEPPER_ENDS.some((end) => options.shut!(`${id}:${end}`)) : options.shut(id)) shutEls.add(el);
    }
    // THE KEY LEGEND'S PAIR OF A CONTROL THAT TAKES NO PRESS IS LEFT OUT (the keeper's row O3034; the lead's
    // fr8r192 (2) of Dec 11, 2026 gave the pick to the scaffold builder; these lines lent by the screens and app
    // builder that night, 2:07 AM MT). The plan, READ: game-plan/LEAD-RULINGS.md l.329, LR242 (5), "On the
    // computer the key legend names the key with the word"; game-plan/GAME-PLAN-exact-rules.md l.129, H6 (the page that lost the claim:
    // "resuming ... is disabled there"); LEAD-RULINGS.md l.445, rule DR (a dimmed thing owes a reason line);
    // game-plan/SCREENS-menus.md l.544, "not a disabled Resume".
    // PICK (the plan has no line for a legend under a dead control): the pair is not drawn while the control it
    // names is refused, since there the key does nothing and a dimmed pair would be a second dimmed thing; the
    // other pairs stand where the file laid them, nothing moved into its place.
    // The pair, as the files carry a legend (`key legend` of the layouts): in a group that is no control, a
    // bare word whose text key is the id of a control the app refuses, and the plate with its letters that
    // stands just before it in the same group. A control's own label and what stands on its plate are never
    // such a pair: they are drawn dead with it, as above.
    if (options.shut !== undefined && el.children !== undefined && !takesPress(el)) {
      el.children.forEach((word, i) => {
        const cap = el.children![i - 1];
        if (cap === undefined || cap.part === undefined || cap.text === undefined || cap.role !== undefined) return;
        if (word.text_key === undefined || word.part !== undefined || word.role !== undefined || word.children !== undefined) return;
        if (options.shut!(word.text_key)) for (const one of [cap, word]) shutPairs.add(one);
      });
    }
    if (shutPairs.has(el)) return;
    const state = isOff(el) ? DEAD_STATE : el.state;
    // The words of a dead control's label: a child marked `as_label`, and, on a plate that is painted dead, every
    // child that is words alone (no picture of its own, no control): the tool Skip's word and number, Main's
    // LEVEL SELECT. On such a plate "the state's filter is not laid on the part a second time" (SCHEMA.md l.555),
    // so nothing but the ink tells its words dead, and a control with no label of its own has its label in them.
    // PICK (research/round7/compose/SCHEMA.md l.59 gives the dead ink to a marked child only; l.265: "The label
    // of a `disabled` or `locked` control is drawn in the disabled label colour by the tool, whatever its
    // style"): the mark is not waited for; a file that carries it is drawn the same.
    const wordChild = above.words && el.part === undefined && el.role === undefined && (el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined);
    const labelled = (el.as_label === true || wordChild) && above.ink !== null;
    const a = alpha * (el.opacity ?? 1) / (above.grey && !labelled ? 2 : 1);
    let mine: (typeof found)[number] | null = null;
    let own: Piece | null = null;
    stood.push({ el, y: rect.y, next: found.length });

    if (el.dim !== undefined && el.dim !== false) {
      // The chest's show stands on its own ground (`CHEST_GROUND`): a file of the chest's screen that says live
      // play's ground is answered with the chest's row, bound or opened from outside; the file is not changed.
      const ground = el.dim === CHEST_GROUND.says && carried.screen_id === CHEST_GROUND.screen ? CHEST_GROUND.lays : el.dim;
      const key = ground === true ? 'dim_layer' : `dim_layer_${ground}`;
      const row = st[key] as { color: string } | undefined;
      if (!row) throw new Error(`The layout asks for the dim layer "${key}", which styles.json does not hold.`);
      // A layer told the light its ground keeps (`light`, a binder's word on a frame of a moment) is its style's
      // colour as strong as the light that is gone; told none, it is the style's own.
      const paint = must(row.color);
      items.push({ [DIM_LAYER]: true, kind: 'rect', rect: whole, fill: el.light === undefined ? paint : { color: paint.color, alpha: 1 - el.light }, stroke: null, strokeW: 0, radius: 0, alpha: a });
      for (const f of found) f.covered = true;
    } else {
      const shape = el.shape === 'ellipse' ? 'ellipse' : el.shape === 'ring' ? 'ring' : 'rect';
      const off = state !== undefined && DIM_STATES.includes(state);
      const ink = off ? deadInk(state) : labelled ? above.ink : null;
      // The treatment that ink is the colour of, by its name: the dead label's own, or the one a dead control hands its label.
      const inkOf = off ? deadLabel(state) : labelled ? above.label : null;
      // A stepper that names no part is the stepper's plate (STEPPER_PLATE).
      // A picture that stands in for a piece the kit has cut is that piece (`standInPart`).
      let stoodIn = painting ?? (el.part === undefined ? standInPart(el.picture, options.cut) : undefined);
      // KIT 186: the finale can still have the ended ride behind it. Resolve its
      // ground here, not just on the menu path, including the Credits after it.
      if (top && el.part === undefined && el.name === 'PLACEHOLDER backdrop owed: the Ending painting'
          && (carried.screen_id === 'campaign_ending' || carried.screen_id === 'credits')) {
        const painting = `art.ending.${carried.shape}`;
        if (options.cut?.(painting)) stoodIn = painting;
      }
      const named = el.part ?? stoodIn ?? (el.role === 'stepper' ? STEPPER_PLATE : undefined);
      const part = isOff(el) && named !== undefined ? DEAD_PLATE[named] ?? named : named;
      // A plate painted dead is whole; any other part in a dead state is dim (the STAND-IN of the state's grey).
      // Where the kit has the part's picture the painter lays the state's own look on it (src/ui/paint.ts, THE
      // STATES OF THE STYLES; styles.json `states`), so the picture is told whole and is not dimmed twice.
      const dimmed = off && !(part !== undefined && (PAINTED_DEAD.includes(part) || options.cut?.(part) === true));
      let fill: Paint | null = el.fill !== undefined ? parsePaint(el.fill) : null;
      let stroke: Paint | null = el.stroke !== undefined ? parsePaint(el.stroke) : null;
      let radius = (el.radius ?? 0) * scale;
      let plain = false;
      const pt = scale * unitsPerPt(lay.family);
      const flip = el.flip === 'h' || el.flip === 'v' ? el.flip : null;
      let art: Art | null = null;
      const dress = {
        ...(el.wears !== undefined ? { wears: el.wears } : {}),
        ...(el.starter !== undefined ? { starter: el.starter } : {}),
        ...(el.hidePlume ? { hidePlume: true } : {}),
        ...(el.marshalCape ? { marshalCape: true } : {}),
        ...(el.stages !== undefined ? { stages: el.stages } : {}),
      };
      const piece: Piece | null = part === undefined ? null : { part, ...(state !== undefined ? { state } : {}), pt, unit: scale, ...(el.slice_pt !== undefined ? { slice_pt: el.slice_pt } : {}), ...(el.floor !== undefined ? { floor: el.floor } : {}), ...dress };
      own = piece;
      if (stoodIn !== undefined) {
        // The piece alone, with no stand-in face and no rim under it: a clear face holds its place until the kit
        // holds the picture (as an item's picture at a file's top level does, below), so nothing is drawn there
        // meanwhile, as nothing was before.
        fill = { ...FACE.dark, alpha: 0 };
      } else if (part !== undefined) {
        fill = faceOf(part, el.role, state);
        plain = fill === FACE.light || fill === FACE.dark || (fill === FACE.gold && !part.startsWith('bar') && !part.startsWith('pips'));
        stroke ??= FACE.rim;
        radius = Math.min(rect.width, rect.height) / (el.role !== undefined ? 6 : 8);
      } else if (el.picture !== undefined) {
        // NOT BUILT: a `crop` of an item's picture (two places of the committed layouts) is counted in the
        // pixels of the planning's own file, which the site does not hold: such a place stays the plate.
        // A stage of the mount's mutations (src/ui/item-art.ts): whole, its stall's file; cut by a `crop`, the
        // cue's file, which IS that cut made as a file of its own, so it is drawn whole and the crop is not applied.
        const laid = artLaid(el, carried.screen_id);
        if (laid !== null) art = { ...laid, darken: el.darken ?? 0, ...dress };
        if (art && el.outfitTile) art.outfitTile = el.outfitTile;
        if (art && el.name === 'revealed weapon picture') art.weaponDiscovery = true;
        if (art && carried.screen_id === 'codex_bestiary' && !art.darken && el.name.endsWith(' picture picture')
          && art.address.startsWith('assets/bestiary/')) art.bestiaryDetail = true;
        if (art && carried.screen_id === 'loadout' && el.crop?.length === 4) {
          const mount = /^art\/cache\/(mount_[a-z0-9_]+)\.webp$/.exec(el.picture)?.[1];
          if (mount) {
            const [x, y, width, height] = el.crop;
            art.mountHead = { part: 'picture.' + mount, crop: { x: x!, y: y!, width: width!, height: height! } };
          }
        }
        if (art && wonMount && (el.name.startsWith(WON_MOUNT) || el.name.startsWith('worn rider '))) art.wonMount = wonMount;
        if (art && stallMount && el.name.startsWith('worn rider ')) art.wonMount = stallMount;
        if (art && carried.screen_id === 'outfitter' && el.name.startsWith('worn rider ')) {
          art.oppositeRider = art.address.endsWith('-left.webp')
            ? art.address.replace(/-left\.webp$/, '.webp') : art.address.replace(/\.webp$/, '-left.webp');
        }
        if (!top) {
          // STAND-IN: a picture is a plain plate; the painted piece is owed. An item's picture is its own file
          // (src/ui/item-art.ts): the painter draws it over this plate's place once the kit has it.
          fill = { ...FACE.dark, alpha: 0.5 };
          radius = Math.min(rect.width, rect.height) / 8;
        } else if (art !== null) {
          // An item's picture that is an element of its own, in no panel (the Store's medallion, the thing of
          // the Buy prompt): the picture alone, with no stand-in plate under it (G's yes of Dec 4, 2026, 3:29
          // PM MT, to G2's mend): a clear face holds its place until the kit has the file. Every other picture
          // at a file's top level is not drawn, as before.
          fill = { ...FACE.dark, alpha: 0 };
        }
      }
      // A turning part (TURNING_PARTS) that its turn lays on its side (a quarter, three quarters) is given the
      // element's own box turned back, so the picture keeps its shape and fills the element's box once turned.
      // The turn itself is told below, as every piece's is (`tellTurn`), and the painter draws about the box's middle.
      const turnBy = part !== undefined && TURNING_PARTS.includes(part) && el.rotate !== undefined && el.rotate % (HALF_TURN + HALF_TURN) !== 0 ? el.rotate : null;
      const onSide = turnBy !== null && turnBy % HALF_TURN !== 0 && (turnBy + turnBy) % HALF_TURN === 0;
      const laidIn: Rect = onSide ? { x: rect.x + (rect.width - rect.height) / 2, y: rect.y + (rect.height - rect.width) / 2, width: rect.height, height: rect.width } : rect;
      const edges = el.fill !== undefined && el.part === undefined ? edgeBands(el.fill, rect, scale) : null;
      // A plain box whose fill is one radial gradient is drawn as that gradient (the FALLEN prompt's red edge and
      // the dim behind a panel over the field). PICK (the lead's ruling, Dec 3, 2026, 11:38 PM MT: "post_revive's
      // aura and the fog only after a still of each is looked at"): this reads one gradient on a plain rectangle
      // and nothing else; the fog's forms are `washOf`'s below, by the later word.
      const glow = shape === 'rect' && el.fill !== undefined && el.part === undefined && el.picture === undefined ? radialOf(el.fill, rect, { width: el.box?.[2] ?? 0, height: el.box?.[3] ?? 0 }) : null;
      // The oval a ground is held off (the element's `hold`, written by the app alone: the dim of the FALLEN prompt
      // about the rider, row O2728), from the element's units to device px as its gradient is.
      if (glow !== null && el.hold !== undefined && el.box !== undefined) {
        const [hx, hy, clearX, clearY, wholeX, wholeY] = el.hold as [number, number, number, number, number, number];
        const [sx, sy] = [rect.width / el.box[2]!, rect.height / el.box[3]!];
        glow.hold = { centre: { x: rect.x + hx * sx, y: rect.y + hy * sy }, clear: { x: clearX * sx, y: clearY * sy }, whole: { x: wholeX * sx, y: wholeY * sy } };
      }
      // The fog of the maps (the manager's BUILD-40, point 4): a fill of several fading layers over a colour, one
      // that fades along a line, and an ellipse that is clear at its rim, each as the picture the file says. A
      // hairline rule is one line too and fades at its ends so.
      // PICK (the same order: the rules before "the other linear ones"): a piece with a stroke of its own (the
      // chest's ribbons) stays its first solid colour until its own rev, since the painter lays a wash with no
      // stroke over it. To undo: drop the `stroke === null` and draw the stroke over the wash.
      const wash = glow === null && stroke === null && (shape === 'rect' || shape === 'ellipse') && el.fill !== undefined && el.fill.includes('gradient(') && el.part === undefined && el.picture === undefined && edges === null ? washOf(el.fill, rect, { width: el.box?.[2] ?? 0, height: el.box?.[3] ?? 0 }, shape === 'ellipse') : null;
      if (edges !== null) {
        for (const band of edges) items.push({ kind: 'rect', rect: band.rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: a, wash: band.wash });
      } else if ((fill !== null || stroke !== null) && !(el.amount !== undefined && rect.width <= 0)) {
        // A line is its stroke alone, from its first point to its second where its box stands (lineOf).
        const here = (at: [number, number]): { x: number; y: number } => ({ x: rect.x + (at[0] - bx) * scale, y: rect.y + (at[1] - by) * scale });
        const line: Line | null = drawnLine === null ? null : { from: here(drawnLine.from), to: here(drawnLine.to), cap: drawnLine.cap, ...(drawnLine.dash !== null ? { dash: drawnLine.dash.map((d) => d * scale) } : {}) };
        items.push({ kind: shape, rect: laidIn, fill: shape === 'ring' || line !== null ? null : fill, stroke: shape === 'ring' || line !== null ? stroke ?? fill : stroke, strokeW: (el.stroke_w ?? 1) * scale, radius, ...(line !== null ? { line } : {}), alpha: dimmed ? a / 2 : a, ...(turnBy !== null ? { turn: turnBy } : {}), ...(piece !== null ? { piece } : {}), ...(art !== null && shape === 'rect' ? { art } : {}), ...(glow !== null ? { glow } : {}), ...(wash !== null ? { wash } : {}), ...((piece !== null || art !== null) && flip !== null ? { flip } : {}), ...((piece !== null || art !== null) && el.well === true && above.piece !== null && within !== null ? { well: { piece: above.piece, rect: { ...within } } } : {}) });
        if (plain && shape === 'rect') plainFaces.add(items[items.length - 1]!);
        if (named !== undefined && part !== named) stoodAs.set(items[items.length - 1]!, named);
      }
      // A stepper's two arrows, each in its end cell (STEPPER_PLATE's note). The icon's own box is told to the
      // painter by its part; the ring is the STAND-IN of an icon the kit has not cut and the painter does not
      // draw from the data's own glyph (src/ui/icon-strokes.ts, FILLED_ICONS: the two arrows are such today).
      // PICK (research/round7/compose/compose.py l.1324, `ah = round(hs * 0.4, 2)`): the record's share of the
      // cell an arrow is high stands in no file of src/data/; the arrow is as high as an icon in a box is by
      // this file's own default, half of its cell (`icon_h`'s default below), until the data holds the share.
      const ends = el.role === 'stepper' ? stepperCell(rect, scale, lay.family) : 0;
      if (el.role === 'stepper') {
        const h = ends / 2;
        STEPPER_ENDS.forEach((_, i) => {
          const spent = i === 0 ? el.at_start === true : el.at_end === true;
          const strength = (off ? a / 2 : a) * (spent ? SPENT_ARROW : 1);
          const mid = { x: i === 0 ? rect.x + ends / 2 : rect.x + rect.width - ends / 2, y: rect.y + rect.height / 2 };
          const box = { x: mid.x - h / 2, y: mid.y - h / 2, width: h, height: h };
          const icon = STEPPER_ICONS[i]!;
          items.push({ kind: 'rect', rect: box, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: strength, piece: { part: icon, pt, unit: scale }, ink: FACE.light });
          if (options.cut?.(icon) !== true && !FILLED_ICONS.includes(icon)) items.push({ kind: 'ring', rect: box, fill: null, stroke: FACE.light, strokeW: Math.max(1, h / 8), radius: 0, alpha: strength });
        });
      }
      // A switch's and a slider's own pieces, where the file names no part (TOGGLE_TRACK's note). Each is told to
      // the painter by its part; its face is the STAND-IN until the kit holds the picture, dim in a dead state as
      // any other part is. A fill lies in the well of the track before it, as a bar's fill does (SCHEMA.md l.544):
      // in the room inside the track's rims as the kit's picture gives it, as far as the fill reaches, and the
      // track's whole height where the kit gives no well (the bars' STAND-IN, above).
      if (el.part === undefined) {
        let track: { piece: Piece; rect: Rect } | null = null;
        for (const made of roledPieces(el, rect, scale, lay.family)) {
          const told = state ?? made.state;
          const mine: Piece = { part: made.part, ...(told !== undefined ? { state: told } : {}), pt, unit: scale };
          const inner = made.fills === true && track !== null ? wellIn(track.piece, track.rect) : null;
          const laid = inner === null ? made.rect : { x: inner.x, y: inner.y, width: Math.max(0, made.rect.x + made.rect.width - inner.x), height: inner.height };
          items.push({ kind: 'rect', rect: laid, fill: made.face, stroke: FACE.rim, strokeW: scale, radius: Math.min(laid.width, laid.height) / 2, alpha: off && options.cut?.(made.part) !== true ? a / 2 : a, piece: mine, ...(made.fills === true && track !== null ? { well: { piece: track.piece, rect: { ...track.rect } } } : {}) });
          track = { piece: mine, rect: made.rect };
        }
      }
      let beside: Beside | null = null;
      if (el.icon !== undefined) {
        const icon = iconPart(el.icon);
        const h = (el.icon_h ?? bh / 2) * scale;
        // The colour of an icon drawn by strokes: the file's own, else dark on a plate whose label is dark, else light (SCHEMA.md l.390).
        const on = (el.icon_color !== undefined ? parsePaint(el.icon_color) : null) ?? (part !== undefined && fill === FACE.gold ? FACE.dark : FACE.light);
        const mid = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
        const alone = el.text_key === undefined && el.text === undefined && el.name_id === undefined;
        // The icon of a dead label is dim as the dead control's own is: of the control itself, and of a child that
        // is part of a dead control's label (SCHEMA.md l.617: "The child's own picture, its own children and its
        // icon keep the state's grey"; half: the STAND-IN of that grey).
        const iconAlpha = off || labelled ? a / 2 : a;
        // The icon's own box, told to the painter by its part (the kit's piece of that name, where one is cut).
        // It draws nothing as a stand-in; the faces below are the stand-in, left out where the kit has the piece.
        // An icon's turn is its element's, told with every other turned piece's at the walk's end (THE TURN, below).
        if (alone) items.push({ kind: 'rect', rect: { x: mid.x - h / 2, y: mid.y - h / 2, width: h, height: h }, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: iconAlpha, piece: { part: icon, pt, unit: scale }, ink: on });
        // An icon beside words rides on its word: the painter places the two as one group (Beside).
        // PICK (research/round7/compose/SCHEMA.md l.136, "`gap`: between icon and words (default 8)"; compose.py
        // l.1395): the default stands in no file of src/data/. Where the file names no gap, the label's inset
        // (rules.json `label_inset_pt`, the default room of a label in the same tool, l.1373) stands in.
        else beside = { piece: { part: icon, pt, unit: scale }, h, gap: (el.gap ?? LABEL_INSET) * scale, side: el.icon_side === 'right' || el.icon_side === 'top' ? el.icon_side : 'left', alpha: iconAlpha, ink: on };
        if (alone && (options.cut?.(icon) === true || STROKED_ICONS.includes(icon))) {
          // the kit's piece stands for it, or the record's strokes in the box's ink (src/ui/icon-strokes.ts)
        } else if (icon === 'icon.pause') {
          for (const side of [-1, 1]) items.push({ kind: 'rect', rect: { x: mid.x + side * h / 4 - h / 8, y: mid.y - h / 2, width: h / 4, height: h }, fill: on, stroke: null, strokeW: 0, radius: 0, alpha: iconAlpha });
        } else if (alone) {
          // STAND-IN: every other icon is a ring until the kit's icons are cut.
          items.push({ kind: 'ring', rect: { x: mid.x - h / 2, y: mid.y - h / 2, width: h, height: h }, fill: null, stroke: on, strokeW: Math.max(1, h / 8), radius: 0, alpha: iconAlpha });
        }
      }
      const words = el.text !== undefined ? el.text : el.text_key !== undefined ? options.words(el.text_key, el.vars) : el.name_id !== undefined ? options.nameOf(el.name_id) : null;
      if (words !== null && el.size !== undefined) {
        const paint = textPaint(el.style);
        // Only among the screen's own elements: inside a card or a row the layout's boxes are the sample's.
        const lines = top ? clearLines(el, file.elements) : el.lines ?? 1;
        // The room a word keeps free left and right (research/round7/compose/SCHEMA.md l.135, `pad`): its words
        // lie, and are fitted, inside the box less that room, so a strip's word clears the strip's rivets.
        // PICK (the same line: "default 8 on a control with a plate, else 0"): only a `pad` the file gives is
        // kept; the default stands in no file of src/data/, and no number is typed here.
        const [padL, padR] = Array.isArray(el.pad) ? [el.pad[0] ?? 0, el.pad[1] ?? el.pad[0] ?? 0] : [el.pad ?? 0, el.pad ?? 0];
        // A stepper's value keeps its two end cells free where its file gives no `pad` (compose.py l.1374).
        const [roomL, roomR] = el.pad === undefined && el.role === 'stepper' ? [ends, ends] : [padL * scale, padR * scale];
        const room = roomL === 0 && roomR === 0 ? rect : { ...rect, x: rect.x + roomL, width: Math.max(0, rect.width - roomL - roomR) };
        // A dead label is its state's ink, whole (styles.json states.<state>.label); a dead state with no label of its own stays dim.
        const color = ink ?? paint.color;
        const wordAlpha = ink === null && off ? a / 2 : a;
        const mark = codeMark(words, room, sizeAt(el, file) * scale, color, wordAlpha);
        // The record's own line ends (src/ui/line-break.ts, G3's port of the record's breaker; the lead's ruling of
        // Dec 3, 2026, 12:14 PM MT): null where the file sets the words on one line or the widths' table has not
        // come, and the painter wraps as before. Beside an icon the breaker is told what the icon and its gap
        // take of the word's room, in the layout's units (the lead's ruling of Dec 4, 2026, 6:22 AM MT; G3's
        // `taken`): none of it under an icon that stands over the words; not told where the page gives no width.
        const taken = mark !== null || beside === null || options.iconWidth === undefined ? undefined
          : beside.side === 'top' ? 0 : (options.iconWidth(beside.piece, beside.h) + beside.gap) / scale;
        const broken = mark !== null ? null : linesTold(el, file, words, taken);
        // A word given fewer lines than its own (clearLines: a word under it starts inside its box) is not told the
        // breaker's lines where they are more than stand clear AND meet a word under it on its own ground
        // (src/ui/line-break.ts `toldMeet`, by the boxes of their lines): the breaker counts by the element's own
        // `lines`, and the painter draws told lines as they are told, so the lines over lay on the word below (the
        // lead's order of Dec 5, 2026, 6:56 PM MT: SIEGE-BREAKER / OGRE in the boss warning's banner, OGRE under
        // the kind word). Untold, the painter sets the word on its clear lines, smaller (clearLines' own note). A
        // word whose told lines stand clear stays on them (the lead's rule of 7:04 PM MT: a name behind a prompt's dim layer).
        const told = broken !== null && lines < (el.lines ?? 1) && broken.length > lines
          && toldMeet(el, file.elements, file, broken, lines, (other) => (other.text !== undefined ? other.text : other.text_key !== undefined ? options.words(other.text_key, other.vars) : other.name_id !== undefined ? options.nameOf(other.name_id) : null))
          ? null : broken;
        if (mark !== null) items.push(...mark);
        else items.push({
          kind: 'text', rect: room, text: words, color, sizePx: sizeAt(el, file) * scale, weight: paint.weight,
          align: el.align === 'left' || el.align === 'right' ? el.align : 'center',
          // A word that names no place in its room stands in its middle, top to bottom (SCHEMA.md l.132, "defaults: center";
          // LR472 (1): "a title with fewer lines than its room is centred in the room").
          valign: el.valign === 'top' || el.valign === 'bottom' ? el.valign : 'middle',
          lines, lineHeight: el.line_height ?? LINE_HEIGHT, alpha: wordAlpha, unit: scale,
          ...(beside !== null ? { icon: beside } : {}),
          ...(told !== null ? { told } : {}),
          // A word of the run's top strip: set by its ink in its clear room (`stripWords`).
          ...((el as Inked).ink === true ? { ink: true as const } : {}),
          // A word in the middle of its box that may stand on one line: where the painter draws it on one, it
          // sets it up and down by its capitals' height, not by its line (the lead's ruling of Dec 5, 2026,
          // 11:52 PM MT, (1); src/ui/strip-words.ts `inkRow`). Not a word told more lines than one, and not a
          // word under its own icon: the two are placed as one group.
          // The mark stays only on a word alone in the middle of a plate (`capsOnPlates`, after everything is laid).
          ...((told === null || told.length <= 1) && el.valign !== 'top' && el.valign !== 'bottom' && (beside === null || beside.side !== 'top') ? { caps: true as const } : {}),
          // Such a word wider than its room, by the widths' table: the share of its size the painter draws it at (the tail rule counts its tail so).
          ...((told === null || told.length <= 1) && el.valign !== 'top' && el.valign !== 'bottom' && (beside === null || beside.side !== 'top') && shrunk(el, words, sizeAt(el, file) * scale, room.width) !== null ? { fit: shrunk(el, words, sizeAt(el, file) * scale, room.width)! } : {}),
          // The words of another colour (the found weapon's name in its banner). A dead label is its state's ink, whole: it tells none.
          ...(ink === null && highlit(el, paint.plain) !== null ? { hl: highlit(el, paint.plain)! } : {}),
          // The room between letters, in em of the word's size: the element's own, else its style's (styles.json
          // `tracking_em`; the record writes it as letter-spacing, compose.py l.943). Named only where one is given.
          ...((el.tracking_em ?? paint.tracking) !== null ? { tracking: (el.tracking_em ?? paint.tracking)! } : {}),
          ...((ink !== null ? inkOf : paint.treatment) !== null ? { treatment: (ink !== null ? inkOf : paint.treatment)! } : {}),
        });
        if (el === figure && el.name === 'head level' && el.text_key === 'run.hud.level' && el.text === undefined &&
            el.style === 'number' && el.valign === 'top' && el.line_height === 1 && lines === 1 && mark === null &&
            above.piece?.part === 'pill.dark' && within && room.y >= within.y &&
            room.y + room.height <= within.y + within.height && Math.abs(room.y + room.height / 2 - within.y - within.height / 2) > HAIR) {
          const level = el.vars?.run_level;
          if (typeof level === 'number' && Number.isSafeInteger(level) && level > 0) rollingLevel = items[items.length - 1];
        }
        const wideOf = mark !== null ? null : lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
        if (wideOf !== null) wides.set(items[items.length - 1]!, wideOf(words, sizeAt(el, file)) * scale + (beside === null || beside.side === 'top' ? 0 : iconWidth(COMMITTED, beside.piece, beside.h) + beside.gap));
      }
      if (el.role !== undefined && CONTROL_ROLES.includes(el.role)) {
        const id = controlId(el, cards);
        if (el.name.startsWith('card ')) cards += 1;
        if (el.role === 'stepper') {
          // LR515 (f): a stepper's touch things are its two arrows, each a cell as wide as the plate is high, at its two ends.
          const cell = stepperCell(rect, scale, lay.family);
          STEPPER_ENDS.forEach((end, i) => found.push({ el, id: `${id}:${end}`, drawn: { x: i === 0 ? rect.x : rect.x + rect.width - cell, y: rect.y, width: cell, height: rect.height }, covered: false, cut: false, over: [] }));
        } else {
          found.push({ el, id, drawn: rect, covered: false, cut: false, over: [] });
          mine = found[found.length - 1]!;
        }
      }
    }
    const from = items.length;
    const foundFrom = found.length;
    const stoodFrom = stood.length;
    const dim = state !== undefined && DIM_STATES.includes(state);
    const dead = dim ? deadInk(state) : null;
    // The sample hits of a made-up field are never drawn (`SAMPLE_HIT`).
    const madeUpField = top && el.bleed === true && el.dim === undefined && el.children !== undefined;
    for (const child of el.children ?? []) if (!(madeUpField && child.name.startsWith(SAMPLE_HIT)) && !spentFade(child, el.children!)) walk(child, { x: rect.x, y: rect.y }, scale, a, false, rect, { ink: dead, label: dim ? deadLabel(state) : null, grey: isOff(el), piece: own, words: dead !== null && own !== null && PAINTED_DEAD.includes(own.part) });
    // The control's own parts that cross its edge by a pixel or more (less is the stroke of a face).
    if (mine !== null) mine.over = items.slice(from).filter((item) => crosses(item.rect, rect));
    /** The list's own bar where this is a list that scrolls, and null where it is none: what its soft ends are told by (`SoftEnds`). */
    let listBar: Set<Item> | null = null;
    if (el.clip === 'y') {
      let bottom = rect.y + rect.height;
      for (let i = from; i < items.length; i++) bottom = Math.max(bottom, items[i]!.rect.y + items[i]!.rect.height);
      // Less than a pixel below the box is the stroke of a face, not a row.
      const over = Math.max(0, bottom - (rect.y + rect.height));
      if (over >= 1) {
        const at = Math.min(over, Math.max(0, options.scroll?.[el.name] ?? 0));
        for (let i = from; i < items.length; i++) carry(items[i]!, 0, -at);
        for (let i = foundFrom; i < found.length; i++) found[i]!.drawn = { ...found[i]!.drawn, y: found[i]!.drawn.y - at };
        // The one scroll bar of a list that scrolls (LEAD-RULINGS.md l.391, LR304: "a dark track and a gold thumb with
        // no arrow caps"), by the record's rule (research/round7/compose/SCHEMA.md l.157; compose.py l.1438): at the
        // box's right edge, inside it, the family's `scrollbar_w` wide; the track as high as the box; the thumb as
        // long as the box is of the rows, never under `min_thumb`, and as far down as the list has been moved.
        const bar = el.scrollbar === false ? null : scrollBar(rect, over, at, scale, lay.family, a, options.cut?.(BAR_THUMB) === true);
        if (bar !== null) items.push(...bar.items);
        listBar = new Set(bar?.items ?? []);
        scrolls.push({ name: el.name, rect, over, at, ...(bar === null ? {} : { bar: bar.track, thumb: bar.thumb }) });
        rides.push({ rect, by: Math.min(over, Math.max(0, (el.scroll ?? 0) * scale)) - at, unit: scale, soft: !banded.has(el) });
        // A control of the list (of the innermost list that scrolls): where the list must stand for it to be whole
        // in the window, its top at the window's top where it is taller than the window or lies above it.
        for (let i = foundFrom; i < found.length; i++) {
          const f = found[i]!;
          if (f.list !== undefined) continue;
          f.list = el.name;
          const above = rect.y - f.drawn.y;
          const below = f.drawn.y + f.drawn.height - (rect.y + rect.height);
          const to = above > 0 || f.drawn.height > rect.height ? at - above : below > 0 ? at + below : at;
          const reach = Math.min(over, Math.max(0, to));
          if (reach !== at) f.reach = reach;
        }
        // WHERE THE LIST STANDS FOR AN ELEMENT OF IT (`Control.bringsTo`): its top where the list's first row
        // stands at rest; the first control after it whole (its foot no lower than the window's, its top no
        // higher); the list's end where that lies past it. Counted from where the rows stood before the list moved.
        // The first row's top is the least top of the list's own controls (its rows); a list of no control is
        // measured by the least top of what it holds.
        let firstTop = Infinity;
        for (let i = foundFrom; i < found.length; i++) if (found[i]!.list === el.name) firstTop = Math.min(firstTop, found[i]!.drawn.y + at);
        if (firstTop === Infinity) for (let i = stoodFrom; i < stood.length; i++) firstTop = Math.min(firstTop, stood[i]!.y);
        for (let i = stoodFrom; i < stood.length; i++) {
          const s = stood[i]!;
          if (tops.has(s.el.name)) continue;
          let to = s.y - firstTop;
          const next = s.next >= foundFrom ? found[s.next] : undefined;
          if (next !== undefined && next.list === el.name) {
            const y = next.drawn.y + at;
            to = Math.min(y - rect.y, Math.max(to, y + next.drawn.height - (rect.y + rect.height)));
          }
          tops.set(s.el.name, { list: el.name, reach: Math.min(over, Math.max(0, to)) });
        }
      }
    }
    // A window the file gives more than it shows, by its own word (research/round7/compose/SCHEMA.md l.154,
    // `content_h`; l.156, `content_w`: "the same sideways (no bar is drawn sideways"): the World Map of the phones,
    // which scrolls top to bottom on the upright phone and pans left to right on the sideways one
    // (game-plan/SCREENS-menus.md l.517). A list cut at its top and foot alone (`clip: "y"`) is measured by its
    // rows, above.
    // A WINDOW THAT NAMES BOTH (the iPad's World Map at Text size 150%) moves both ways: up and down first, under
    // its own name, then sideways under its name with `ACROSS` (row O68: before it the sideways way was dropped,
    // and the lands at the map's right edge were cut by the window and never brought whole).
    const ways: ('x' | 'y')[] = [...(el.clip === true && el.content_h !== undefined ? ['y' as const] : []), ...((el.clip === true || el.clip === 'x') && el.content_w !== undefined ? ['x' as const] : [])];
    /** The Scroll this window laid up and down, where it moves both ways: a control's first list. */
    let down: string | null = null;
    /** Where the window stands along its row and how far the row can move, in its own pixels, where it moves sideways: the sides its fade stands at follow it (`Fade`). */
    let along: { at: number; over: number } | null = null;
    /** What the window holds ends here: the bar of its first way, laid after it, is not moved by its second. */
    const held = items.length;
    /** The controls the file lays straight in the window, and the heads of sites among them (`siteOf`). */
    const laidIn = ways.length === 0 ? [] : found.slice(foundFrom).map((f) => f.el).filter((kid) => kid.box !== undefined && (el.children ?? []).includes(kid));
    const heads = laidIn.filter(holdsWords);
    /** A COLUMN of lands: a window that moves up and down alone whose heads stand one under another, none beside another (the upright phone's World Map). */
    const column = ways.length === 1 && ways[0] === 'y' && heads.length > 1 && heads.every((a) => heads.every((b) => a === b || spanOf(a, 'y').to <= spanOf(b, 'y').from || spanOf(b, 'y').to <= spanOf(a, 'y').from));
    /** How far clear of a head each edge of the window stands at a brought place of a column (`plateClear`), in the window's pixels. */
    const clear = column ? plateClear() * scale : 0;
    for (const told of ways) {
      const units = told === 'y' ? el.content_h! - box.height : el.content_w! - box.width;
      const over = Math.max(0, units * scale);
      if (over >= 1) {
        // PICK (SCREENS-menus.md l.517 moves "the map", and the files cut it at two or three windows: the painting,
        // the lands, the halo under them; no line of the record ties them): windows of one file that move the same
        // way by the same length, in the file's units, are one thing that moves: they stand at one place, kept
        // under the first one's name and in its pixels (`Scroll.lead` on the others).
        const lead = moved.find((m) => m.axis === told && m.units === units);
        const own = told === 'x' && ways.length > 1 ? `${el.name}${ACROSS}` : el.name;
        const name = lead?.name ?? own;
        const leadScale = lead?.scale ?? scale;
        const leadOver = lead?.over ?? over;
        const at = Math.min(over, Math.max(0, Math.min(leadOver, Math.max(0, options.scroll?.[name] ?? 0)) / leadScale * scale));
        if (lead === undefined) moved.push({ name, axis: told, units, scale, over });
        const by = told === 'y' ? { x: 0, y: -at } : { x: -at, y: 0 };
        const shift = (r: Rect): Rect => ({ ...r, x: r.x + by.x, y: r.y + by.y });
        for (let i = from; i < held; i++) carry(items[i]!, by.x, by.y);
        for (let i = foundFrom; i < found.length; i++) found[i]!.drawn = shift(found[i]!.drawn);
        const bar = told === 'x' || el.scrollbar === false ? null : scrollBar(rect, over, at, scale, lay.family, a, options.cut?.(BAR_THUMB) === true);
        if (bar !== null) items.push(...bar.items);
        scrolls.push({ name: own, rect, over, at, ...(bar === null ? {} : { bar: bar.track, thumb: bar.thumb }), ...(told === 'x' ? { axis: told } : {}), place: true, ...(lead === undefined ? {} : { lead: lead.name }) });
        // A control of the window: where the thing must stand for it to be whole in the window (as a list's, above), in the first window's pixels.
        for (let i = foundFrom; i < found.length; i++) {
          const f = found[i]!;
          // The second way of a window that moves both: the control's own list is the first way's, and this way is told beside it (`across`).
          const second = down !== null && f.list === down;
          if (f.list !== undefined && !second) continue;
          const [start, size, edge, room] = told === 'y' ? [f.drawn.y, f.drawn.height, rect.y, rect.height] : [f.drawn.x, f.drawn.width, rect.x, rect.width];
          const before = edge - start;
          const after = start + size - (edge + room);
          const least = before > 0 || size > room ? at - before : after > 0 ? at + after : at;
          // A LAND OF A MAP is brought by its site (`siteOf`, `broughtTo`): sideways wherever the map pans, up and
          // down in a column of lands alone. NOT BUILT: the way down of lands that stand in rows (the iPad: the
          // plan's rule there, world_map.py l.451 to l.459, asks the glow's reach, the plaque's upper padding and
          // PAST_FOOT, numbers no file of the game carries): the least move that shows the plaque whole, as before.
          const site = laidIn.includes(f.el) && (told === 'x' || column) ? siteOf(el, heads, f.el, told) : null;
          /** A stretch of the window's units, from the map's start, in the window's pixels: by the control's own drawn place. */
          const px = (span: Span): Span => ({ from: start - edge + at + (span.from - spanOf(f.el, told).from) * scale, to: start - edge + at + (span.to - spanOf(f.el, told).from) * scale });
          // A CHIP OF A ROW THAT FADES AT ITS SIDES (a window that pans and names a `fade`: the Armoury's sections,
          // the Bestiary's lands) is brought clear of the fade (`clearOfFade`), every control that has no site.
          // PICK (the files name a width at a side where more of the row lies and 0 at a side whose end is reached,
          // so a file at rest names none at its left; LR489.md l.453: "the library names the width on each shape";
          // research/round7/compose/look/codex_bestiary/RULES.md l.75: "The widths are 24, 24, 28 and 38,
          // `S.fade_w`", one a shape): the fade's width at a side where the file names 0 is the width it names at
          // its other side. To undo: `broad` 0 (the least move that shows the chip whole in the window, as before).
          const broad = told === 'x' && site === null && Array.isArray(el.fade) ? Math.max(0, ...el.fade) * scale : 0;
          const to = (site !== null ? broughtTo(px(site), room, over, at, told === 'y' ? heads.map((h) => px(spanOf(h, 'y'))) : null, clear) : broad > 0 ? clearOfFade({ from: start - edge + at, to: start - edge + at + size }, room, over, at, broad) : null) ?? least;
          const reach = Math.min(over, Math.max(0, to));
          if (second) { if (reach !== at) f.across = { list: name, reach: Math.min(leadOver, reach / scale * leadScale) }; continue; }
          f.list = name;
          if (reach !== at) f.reach = Math.min(leadOver, reach / scale * leadScale);
        }
        if (told === 'y' && ways.length > 1) down = name;
        if (told === 'x') along = { at, over };
      }
    }
    if (el.clip !== undefined && el.clip !== false) {
      // The soft ends of a list that scrolls, read before the window cuts its things (a plain plate is shrunk to the window and a thing out of sight is dropped).
      const ends = listBar !== null && !banded.has(el) ? softEnds(items, from, listBar, rect, scale) : null;
      cut(items, from, rect, el.clip !== 'x', el.clip !== 'y');
      // Told to the painter on each thing the list keeps but its bar (`SoftEnds`); a thing a window inside told first keeps that word.
      if (ends !== null && (ends.top || ends.bottom)) for (let i = from; i < items.length; i++) if (!listBar!.has(items[i]!)) items[i]!.ends ??= ends;
      // The fade of a window whose row scrolls sideways, told to the painter on each thing the window keeps (Fade).
      if (el.clip !== 'y' && Array.isArray(el.fade) && (el.fade[0] > 0 || el.fade[1] > 0)) {
        // THE SIDES FOLLOW WHERE THE ROW STANDS (row O2662 of work/OWED.md; game-plan/rulings/LR489.md l.453, (107)
        // (a): "Every row of controls that scrolls sideways (chips, tabs) fades out at each side where more of it
        // lies", "A side whose end is reached has no fade"): a file writes the row as the record stood it (at rest:
        // a fade at its right alone), and the page's row stands where the page's place says (`ComposeOptions.scroll`),
        // so a row that moves is told a fade at its left once it has left its start and at its right until it has
        // reached its end. Before this the file's two widths were told wherever the row stood, and a row at its end
        // faded at its right, where nothing more lay, and was cut hard at its left.
        // PICK (the same line: "the library names the width on each shape"; research/round7/compose/look/
        // codex_bestiary/RULES.md l.75: "The widths are 24, 24, 28 and 38, `S.fade_w`", one a shape; a file at rest
        // names none at its left): the width at a side where more lies is the one width the file names, the wider of
        // its two, as `clearOfFade` stands a chip by. To undo: tell `el.fade` as written, for every row.
        // A window that names a fade and moves no way (no file carries one) is told as its file writes it.
        const broad = Math.max(0, ...el.fade) * scale;
        const moves: { at: number; over: number } | null = along;
        const fade: Fade = moves === null ? { rect, left: el.fade[0] * scale, right: el.fade[1] * scale } : { rect, left: moves.at > HAIR ? broad : 0, right: moves.over - moves.at > HAIR ? broad : 0 };
        if (fade.left > 0 || fade.right > 0) for (let i = from; i < items.length; i++) items[i]!.fade ??= fade;
      }
      // A control of the list is the part of it in sight; one more than half out of sight takes no pointer.
      for (let i = foundFrom; i < found.length; i++) {
        const f = found[i]!;
        const seen = sight(f.drawn, rect, el.clip !== 'x', el.clip !== 'y');
        if (seen === null || seen.width * seen.height < f.drawn.width * f.drawn.height * IN_SIGHT) { f.cut = true; continue; }
        // game-plan/rulings/LR515.md l.17, (f): "A row that the window cuts is pressed only on the part of it that
        // shows, and its hit rectangle ends at the window's edge"; a row whole in view has no stop in its window
        // (the same line; the lead's BUILD-33, point 8 (c): "for a cut row alone").
        const stop = f.stop ?? {};
        if (seen.y > f.drawn.y) stop.top = seen.y;
        if (seen.y + seen.height < f.drawn.y + f.drawn.height) stop.bottom = seen.y + seen.height;
        if (seen.x > f.drawn.x) stop.left = seen.x;
        if (seen.x + seen.width < f.drawn.x + f.drawn.width) stop.right = seen.x + seen.width;
        if (stop.top !== undefined || stop.bottom !== undefined || stop.left !== undefined || stop.right !== undefined) f.stop = stop;
        f.drawn = seen;
      }
    }
    // THE TURN (src/ui/layouts.ts `rotate`: "in degrees clockwise"; research/round7/compose/SCHEMA.md gives it to
    // any element, and compose.py l.1287 writes it as `transform:rotate(<deg>)` on the element, so about the
    // middle of its box). R118 (the lead, Dec 4, 2026, 2:47 PM MT) told the turn of an icon that stands alone;
    // O1280 (the lead's ruling of Dec 5, 2026, 4:22 AM MT): every piece is turned. K2, one that stands alone: a
    // part (the dashes of a land's way, a tooltip's pointer), a plain face (the points of the FALLEN ring, the
    // marks of a land's rule), a picture's plate. K1, one with children, and they with it: the cards of the
    // chest's fan, the parts of an evolution and a fusion, the new card with its seal, their words too. The
    // turn is told on each item the element and its children laid and the painter draws that item turned
    // about the middle of the ELEMENT's box (tellTurn); the boxes stay upright for every check of this file,
    // and so does the box of a control inside a turned piece (NOT BUILT: a turned hit box; the one role the
    // carried files give inside a turned piece is `read`, a card that is read).
    if (el.rotate !== undefined && el.rotate !== 0) tellTurn(items, first, el.rotate, { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    if (depth !== null) depth.to = items.length;
  }

  /**
   * A TIP RIDES WITH ITS LIST (the keeper's row O2943; the lead's sa101 (1) of Dec 11, 2026; game-plan/rulings/
   * LR508.md l.21 (g): the tip "shows in the `tooltip` part over Export"; l.23 (h): "a tip never lies on a control
   * other than the one it speaks of"). A carried file draws such a tip OUTSIDE the list, over the page, for the
   * list standing where the file's own word says (`scroll`: the place at which the control it speaks of is whole;
   * src/ui/layouts.ts). That word is read nowhere else, as the thumb of a pan bar is laid again from its track's
   * start (row O1566): so wherever the page's list stood elsewhere the tip stayed where it was drawn and the rows
   * moved under it: after a press the page brings the control pressed whole into view, the keys' focus moves the
   * list to the control it comes to (src/app/game.ts `showScreen`), and the tip of the save code copied lay on
   * Import, Delete and Credits (floor reader 3's tests/app/export-tip-on-no-control.test.ts, 4 of 25).
   * THE RULE: an element at the file's top that holds a tip outside every window that cuts, whose POINTER stands
   * in the window of a list that scrolls, is laid again by that list's place: moved as far as the rows stand
   * from where the file drew it, and cut as a thing of the list, by the window widened to hold the tip as the
   * file drew it (so the tip is drawn whole at the file's own place, where a file lets it reach past the
   * window's edge, and never reaches further out than the file let it). A tip with no pointer, or whose
   * pointer stands in no such window, stays as drawn.
   * ITS SOFT END (tests/ui/list-fade.test.ts, red on 5ed8cb02 by 12 lines of the sideways phone's Save group): where
   * the list's OWN edge cuts the tip so carried (the side on which the file did not let it reach past the
   * window), the tip is told that edge's soft end by the list's own window and unit, as a row of the list is
   * (`softEnds`); a list whose file lays a band of its own is told none (`banded`).
   * NOT BUILT: a tip laid before its list in the file (none of the carried files; a list is known once walked).
   * To undo: this function's call out.
   */
  function tipRides(el: LayoutElement, from: number): void {
    if (rides.length === 0 || !holdsTip([el])) return;
    const pointer = items.slice(from).find((item) => item.kind !== 'text' && item.piece?.part === TIP_POINTER);
    if (pointer === undefined) return;
    const inWindow = (r: Rect, box: Rect): boolean => r.x < box.x + box.width && box.x < r.x + r.width && r.y < box.y + box.height && box.y < r.y + r.height;
    const list = rides.find((ride) => inWindow(pointer.rect, ride.rect));
    if (list === undefined || list.by === 0) return;
    let top = list.rect.y, foot = list.rect.y + list.rect.height;
    for (let i = from; i < items.length; i++) { top = Math.min(top, items[i]!.rect.y); foot = Math.max(foot, items[i]!.rect.y + items[i]!.rect.height); }
    for (let i = from; i < items.length; i++) carry(items[i]!, 0, list.by);
    const own = list.soft ? softEnds(items, from, NO_BAR, list.rect, list.unit) : null;
    const ends = own === null ? null : { ...own, top: own.top && top >= list.rect.y, bottom: own.bottom && foot <= list.rect.y + list.rect.height };
    cut(items, from, { x: list.rect.x, y: top, width: list.rect.width, height: foot - top }, true, false);
    if (ends !== null && (ends.top || ends.bottom)) for (let i = from; i < items.length; i++) items[i]!.ends ??= ends;
  }

  for (const el of file.elements) {
    if (spentFade(el, file.elements)) continue;
    const from = items.length;
    walk(el, { x: 0, y: 0 }, lay.pxPerUnit, 1, true);
    tipRides(el, from);
  }
  // What waited for a depth no element named: last of all.
  meet(null);
  readFaces(items, plainFaces);
  // A stepper at an end: the arrow of that end takes no press (its id ends in the end's name, STEPPER_ENDS).
  const spent = (f: { el: LayoutElement; id: string }): boolean => f.el.role === 'stepper' && ((f.el.at_start === true && f.id.endsWith(`:${STEPPER_ENDS[0]}`)) || (f.el.at_end === true && f.id.endsWith(`:${STEPPER_ENDS[STEPPER_ENDS.length - 1]}`)));
  // Out of sight in a list that moves, a control waits and is live; cut by a box that never moves, it is none.
  const live = found.map((f) => !f.covered && !(f.cut && f.list === undefined) && !spent(f) && !isOff(f.el) && !(f.el.state !== undefined && OFF_STATES.includes(f.el.state)));
  const reached = found.map((f, i) => live[i]! && !f.cut);
  const hits = hitRects(lay, found.filter((_, i) => reached[i]).map((f) => f.drawn), options.deviceScale);
  let h = 0;
  // A cut control's hit rectangle, grown by the touch rule, ends at the edge that cut it.
  const ended = (hit: Rect, stop: (typeof found)[number]['stop']): Rect => {
    if (stop === undefined) return hit;
    const top = Math.max(hit.y, stop.top ?? hit.y);
    const bottom = Math.min(hit.y + hit.height, stop.bottom ?? hit.y + hit.height);
    const left = Math.max(hit.x, stop.left ?? hit.x);
    const right = Math.min(hit.x + hit.width, stop.right ?? hit.x + hit.width);
    return { x: left, y: top, width: right - left, height: bottom - top };
  };
  const controls = found.map((f, i): Control => ({
    id: f.id, name: f.el.name, drawn: f.drawn, hit: reached[i] ? ended(hits[h++]!, f.stop) : f.drawn, enabled: live[i]!, over: f.over, aside: ASIDE_ROLES.includes(f.el.role ?? ''), role: f.el.role ?? '', unseen: f.cut,
    ...(isPicked(f.el) ? { picked: true as const } : {}),
    ...(f.el.brings === undefined || found.every((to) => to.el.name !== f.el.brings) ? {} : { brings: found.find((to) => to.el.name === f.el.brings)!.id }),
    ...(f.el.brings === undefined || !tops.has(f.el.brings) ? {} : { bringsTo: { ...tops.get(f.el.brings)! } }),
    ...(f.list === undefined ? {} : { list: f.list }), ...(f.reach === undefined ? {} : { reach: f.reach }), ...(f.across === undefined ? {} : { across: f.across }), ...(reached[i] && f.stop !== undefined ? { stop: f.stop } : {}),
  }));
  // Of the words marked for their capitals, the mark stays on a word alone in the middle of a plate of the kit
  // (the lead's orders of Dec 6, 2026, 4:09 and 4:25 AM MT; src/ui/strip-words.ts `capsOnPlates`), and a word
  // on a tail's line is lifted clear of the foot of its plate's lit face (his ruling of 6:41 AM MT, ONE PLATE, ONE
  // LINE); the word on a lit plate's empty twin (a plate painted dead) stands on the lit plate's line.
  const plateWords: PlateWords = {
    screen: carried.screen_id,
    window: { width: lay.widthPx, height: lay.heightPx },
    plate: (item) => item.kind !== 'text' && item.piece !== undefined && rowOf(COMMITTED, item.piece)?.row.kind === 'plate',
    well: (item) => item.kind !== 'text' && item.piece !== undefined && rowOf(COMMITTED, item.piece)?.row.well !== undefined,
    dead: (item) => item.kind !== 'text' && item.piece !== undefined && PAINTED_DEAD.includes(item.piece.part),
    face: (item) => (item.kind !== 'text' && item.piece !== undefined ? faceRows(layPart(COMMITTED, item.piece, item.rect), item.rect) : null),
    alive: (item) => {
      const live = stoodAs.get(item);
      return live === undefined || item.kind === 'text' || item.piece === undefined ? null : faceRows(layPart(COMMITTED, { ...item.piece, part: live }, item.rect), item.rect);
    },
    ground: (item) => (item.kind !== 'text' && item.piece !== undefined ? faceRows(layPart(COMMITTED, item.piece, item.rect), item.rect, true) : null),
    ends: (item) => (item.kind !== 'text' && item.piece !== undefined ? faceEnds(layPart(COMMITTED, item.piece, item.rect), item.rect) : null),
    frame: (item) => (item.kind !== 'text' && item.piece !== undefined ? frameRows(layPart(COMMITTED, item.piece, item.rect), item.rect) : null),
    toggle: (item) => item.kind !== 'text' && item.piece?.part === TOGGLE_TRACK,
    wide: (item) => wides.get(item) ?? null,
    rows: (item) => {
      const drawn = item.kind !== 'text' && item.piece !== undefined ? layPart(COMMITTED, item.piece, item.rect) : null;
      return drawn !== null && drawn.kind === 'whole' ? { top: drawn.y, foot: drawn.y + drawn.height } : null;
    },
    across: (item) => {
      const drawn = item.kind !== 'text' && item.piece !== undefined ? layPart(COMMITTED, item.piece, item.rect) : null;
      return drawn !== null && drawn.kind === 'whole' ? { left: drawn.x, right: drawn.x + drawn.width } : { left: item.rect.x, right: item.rect.x + item.rect.width };
    },
  };
  // The hand's words grow as they fall. Their two centres, not their tops, tell the lift still to go.
  const heading = depths.find((d) => d.name === HAND_DEPTHS.words);
  const rest = depths.find((d) => d.name === HAND_DEPTHS.rest);
  if (heading && rest) {
    const word = items.slice(heading.from, heading.to).find((item) => item.kind === 'text');
    const middleY = (d: Depth): number => d.rect.y + d.rect.height / 2;
    const lift = middleY(rest) - middleY(heading);
    if (word && lift > 0) plateWords.motion = { word, lift };
    if (word && rollingLevel && depths.some(d => d.name === HAND_DEPTHS.strike)) plateWords.rollingLevel = rollingLevel;
  }
  const byCapitals = capsOnPlates(items, plateWords);
  // A key cap on the plate ends the word's room: the word stands in the middle between the inner rim of the plate's lit
  // flat face and the cap (the lead's ruling (A) of Dec 6, 2026, 10:35 AM MT, the computer's tool row; `capRooms`).
  capRooms(items, plateWords);
  // The lines of a plate that holds more than one beside its key cap stand in the same room (reader 6's table 27,
  // C4: Skip's two lines; src/ui/cap-lines.ts, the stand-in in the screens' own file).
  capRoomLines(items, plateWords);
  // Then an icon and its word that stand alone in the middle of a plate are one group by their ink (the lead's
  // rule of a word in its box, point 2; his order of Dec 6, 2026, 9:11 AM MT, (b); `besideInk`): by the kit's
  // whole picture of the icon. An icon of a plate's seat stands in its socket (src/ui/seat.ts) and is no group.
  const seat = seatOf(COMMITTED)?.seat.icons ?? [];
  besideInk(items, (icon) => {
    const row = rowOf(COMMITTED, icon.piece)?.row;
    return row === undefined || row.bleed !== undefined || row.turned === true || seat.includes(icon.piece.part) ? null : iconWidth(COMMITTED, icon.piece, icon.h);
  });
  // Every other one-line word on a container is laid by its capitals too (the lead's ruling (A) of Dec 7, 2026, 1:05 PM MT;
  // `capsOnPlates` gives them back): marked here, after the passes that read the mark as a word alone on its plate.
  for (const word of byCapitals) word.caps = true;
  // And the picture beside a one-line word that is not set by its capitals comes up to the middle of the word's
  // capitals (the lead's yes of Dec 7, 2026, 2:29 AM MT: "the word holds, the picture comes to it"; `besideRows`).
  besideRows(items, (item) => wides.get(item) ?? null, (icon) => seat.includes(icon.piece.part));
  return depths.length > 0 ? { items, controls, scrolls, depths } : { items, controls, scrolls };
}
