/// <reference types="vite/client" />
// The layouts of the screens: the copies under src/ui/layouts/ (carried by src/ui/carry-layouts.mjs from the
// composed layouts, byte for byte), loaded when a screen first shows. One file per screen moment, family
// and text size. The page asks for each by a relative path of the build.
import type { Family } from './window-rule';
import { textScales } from './window-rule';
import NAMES from './layout-names.json';

export interface LayoutElement {
  name: string;
  box?: number[];
  role?: string;
  part?: string;
  state?: string;
  /**
   * The element is the one PICKED of its kind though its state says something else. No file carries it: a
   * binder says it where the look of the one picked is laid beside it and not in it (the Land view's seal,
   * whose state is its lane's and whose ring is its neighbour: src/ui/binders/land_view.ts `bindLane`). The
   * composer reads it as it reads the state `selected` (src/ui/compose.ts `Control.picked`); nothing is painted by it.
   */
  picked?: true;
  kind?: string;
  fill?: string;
  shape?: string;
  radius?: number;
  stroke?: string;
  stroke_w?: number;
  picture?: string;
  /** How a picture lies in its box (research/round7/compose/SCHEMA.md l.95): `cover`, `contain`, `stretch`. */
  fit?: string;
  /** The piece of the picture that is used, in its own pixels (SCHEMA.md l.94). */
  crop?: number[];
  /** 0 to 1: black laid over the picture (SCHEMA.md l.97). */
  darken?: number;
  dim?: boolean | string;
  /**
   * On a dim layer alone: the share of its light what lies under the layer keeps on this picture, 1 whole and 0
   * black. No file carries it: a binder says it where a moment moves the dim (the Level Up hand, kit/addenda/037
   * rule 11, src/ui/binders/level_up.ts). Absent, the layer is as strong as its style says (styles.json).
   */
  light?: number;
  bleed?: boolean;
  /**
   * On a plain box whose fill is one radial gradient: an oval about a point inside which nothing of that fill
   * is drawn. Six lengths in the element's own units, the point from the box's corner: [x, y, the radii across
   * and down of the oval inside which the fill is not drawn, the radii across and down of the oval at and past
   * which it is whole]; between the two it comes in evenly along each line from the point. No file carries it:
   * the app writes it under the FALLEN prompt, where the dim behind the panel is held off the rider (row O2728,
   * src/ui/revive-patch.ts; game-plan/SCREENS-run.md l.1129). Absent, the fill is drawn whole.
   */
  hold?: number[];
  /** A box that shows only what lies inside it: "y" a list that scrolls down, true both ways. */
  clip?: boolean | string;
  /**
   * On a window whose row scrolls sideways (research/round7/compose/SCHEMA.md l.627): how far in from the
   * window's left and right edge the row fades out, in the layout's units; 0 is no fade at that side.
   */
  fade?: [number, number];
  /** False: a list that scrolls draws no scroll bar (research/round7/compose/SCHEMA.md l.157; default true). */
  scrollbar?: boolean;
  /** The height of a list's rows as the record composed them, its foot's room with them (SCHEMA.md l.154); the composer measures the rows it draws. */
  content_h?: number;
  /**
   * The width of what a window that pans sideways holds (research/round7/compose/SCHEMA.md l.156: "`content_w`,
   * `scroll_x`: the same sideways (no bar is drawn sideways"), in the layout's units.
   */
  content_w?: number;
  /**
   * Where the RECORD's list stood when the file was composed, in the layout's units: `scroll` up and down,
   * `scroll_x` sideways (research/round7/compose/SCHEMA.md l.154 to l.156). The composer reads neither: the
   * page's list stands where the page's place says (ComposeOptions.scroll), at rest at a screen's beginning, so a
   * thing a file drew by them (the thumb of the pan bar) is laid again from its track's start (row O1566).
   */
  scroll?: number;
  scroll_x?: number;
  pin?: string;
  opacity?: number;
  text_key?: string;
  vars?: Record<string, string | number>;
  text?: string;
  name_id?: string;
  style?: string;
  size?: number;
  align?: string;
  /** The room kept free left and right of the words, in the layout's units: one number for both, or [left, right] (SCHEMA.md l.135). */
  pad?: number | number[];
  valign?: string;
  /**
   * The NAME of an element of the same file that a press of this one brings whole into its list (the Armoury's
   * section chips: research/round7/compose/look/codex_armoury/RULES.md l.22, "The chips jump the list"; rule 25,
   * l.63; game-plan/LEAD-RULINGS.md l.666, LR507 (3)). The composer gives the control the id of that element's
   * control (src/ui/compose.ts `Control.brings`) and the page asks it after a press (src/app/inputs/lists.ts
   * `pressedAt`).
   * PICK (no line of the plan or of research/round7/compose/SCHEMA.md names how a chip tells the list where to
   * go; the screens app builder's yes of Dec 10, 2026, 1:43 PM MT): set by a binder alone, in no carried file
   * (tests/ui/control-brings.test.ts holds it). To undo: remove the field, `Control.brings` and its line of
   * `pressedAt`; a chip that jumps a list then moves nothing, as before.
   */
  brings?: string;
  lines?: number;
  /** Whether the word grows with the Text size setting; false for a label in capitals, a title, a numeral. */
  scales?: boolean;
  line_height?: number;
  /** How the record breaks the words into lines: "sentence", "hl", "dot" (src/data/ui/rules.json; read by src/ui/line-break.ts). */
  break?: string;
  /** The words a break of "hl" keeps whole on a line, and the words a plain style draws in another colour (compose.py l.955). */
  hl?: string[];
  /** The colour of the `hl` words where the element gives its own (else styles.json `hl_color`; compose.py l.956). */
  hl_color?: string;
  /** The room between letters, in em of the word's size, where the element gives its own (else its style's). */
  tracking_em?: number;
  /** A frame's band, in units of the layout, where the file gives its own (research/round7/compose, `frame()`). */
  slice_pt?: number;
  /** What lies behind a frame: a floor's name, or false for a hollow frame. */
  floor?: string | false;
  /**
   * THE BOUGHT LOOK A PART WEARS, by the look's data id (row O3262: a card of the hand under the Card Frame the
   * save wears; game-plan/GAME-PLAN-exact-rules.md l.29, B5: "Use the equipped cosmetic Card Frame even in a
   * mixed hand"). A NAME AND NO PICTURE: no painter reads it, so the part's own picture is drawn as before (the
   * kit's `card.frame.cosmetic` is a stand-in with no file, parts/PARTS.json). In no file: a binder's alone
   * (src/ui/binders/level_up.ts `wearFrame`); told on to the piece by src/ui/compose.ts.
   */
  wears?: string;
  icon?: string;
  icon_h?: number;
  /** Where the icon stands by the words: left (the default), right or top (research/round7/compose/SCHEMA.md l.124). */
  icon_side?: string;
  /** Between the icon and the words, in the layout's units (SCHEMA.md l.136). */
  gap?: number;
  /** The colour of an icon drawn by strokes, where the file gives one (SCHEMA.md l.390). */
  icon_color?: string;
  /** A part mirrored: "h" left to right, "v" top to bottom (SCHEMA.md l.55). */
  flip?: string;
  /** The turn of an icon, in degrees clockwise from its own drawing. */
  rotate?: number;
  /** 0 to 1: only this share of the piece's width is shown, from the left (a bar's fill; research/round7/compose/SCHEMA.md l.108). */
  amount?: number;
  /** A bar's fill cut to its track's well: a child of the track with no box of its own (SCHEMA.md l.544). */
  well?: boolean;
  /** A toggle's side (research/round7/compose/SCHEMA.md, toggle). */
  on?: boolean;
  /** A slider's place, 0 to 1 along its track. */
  value?: number;
  /** A stepper at its first choice, at its last: the arrow of that end is dim and takes no press. */
  at_start?: boolean;
  at_end?: boolean;
  children?: LayoutElement[];
  /** Set by a screen's binder, never by a file: leave the element and its children out. */
  hidden?: boolean;
  /**
   * Set by a screen's binder, never by a file: A DEPTH OF THE PICTURE, by a name. The composer tells where in
   * the order of what it lays this element begins and ends and its box in the window (compose.ts `Depth`),
   * so that a thing which is not the layout's (the paint of the Level Up moment, kit/addenda/037 rule 11) can
   * be drawn there by the painter. An element with a depth and nothing to draw is a mark: it lays nothing.
   */
  depth?: string;
  /**
   * Set by a screen's binder, never by a file: this element and its children are laid AT the depth of this
   * name, straight after where that depth begins, and not where the file has them; where no depth of the
   * name follows in the file, last of all. What was drawn about its holder (a turn, a window's cut) is not
   * drawn about it.
   */
  at_depth?: string;
  /** On a child: its words are part of its parent's label, drawn as the label is under a dead state (SCHEMA.md l.59). */
  as_label?: boolean;
  /** Set by a screen's binder: the control takes no press. */
  off?: boolean;
  /** Set by a screen's binder: the control's id, where the binder knows better than the file's name. */
  control?: string;
}

export interface LayoutFile {
  screen: string;
  screen_id: string;
  shape: Family;
  text_scale: number;
  over_field?: boolean;
  elements: LayoutElement[];
}

/** What every carried file's path begins with. */
const HEAD = './layouts/';
/** The mark of a file that is there, in the list of the names (src/ui/layout-names.mjs `THERE`). */
const NAME_THERE = 'x';
/** A table of carried files, each by its path with what asks the site for it. */
type FileTable = Record<string, () => Promise<LayoutFile>>;

// THE NAMES ARE HERE, THE TABLES COME WITH THE SCREENS (the lead's order sa105, Dec 11, 2026: "THE MAP MAY NO
// LONGER GROW BY THE FILE"). One table of every carried file, a line a file with its script in it, lay in the
// script of the page's first lines: 770,857 B for 3,723 files, MEASURED on the build of 0fddf786. Now:
//   `files`  the NAMES alone, each carried file's path, from the short list its tool makes of the tree
//            (src/ui/layout-names.json by src/ui/layout-names.mjs: a moment a line). What is asked without a
//            wait (`hasLayout`, `layoutMoments`, `layoutsOf`, `layoutPathsOf`) is answered from it as before.
//   `maps`   a screen's own table (src/ui/layout-maps/map_<screen>.ts, made by the same tool), asked of the site
//            when a file of that screen is first asked for, and held.
// tests/ui/layout-names.test.ts holds both against the tree; tests/app/layouts-map-check.mjs reads the build.
const files: Record<string, true> = {};
for (const [id, moments] of Object.entries(NAMES.screens as Record<string, Record<string, string>>)) {
  for (const [moment, marks] of Object.entries(moments)) {
    NAMES.tails.forEach((tail, at) => { if (marks[at] === NAME_THERE) files[`${HEAD}${id}/${moment}_${tail}.json`] = true; });
  }
}
const maps = import.meta.glob<FileTable>('./layout-maps/*.ts', { import: 'default' });
/** The tables asked for, by screen: a table is asked of the site once. One that did not come is asked for anew. */
const tables = new Map<string, Promise<FileTable>>();

// A FILE A SCRIPT HAS LAID STANDS IN THE PLACE OF THE CARRIED FILE OF ITS NAME (the lead's sa145 to sa150 of Dec 12
// and 13, 2026: the Level up hand is laid by src/ui/lay-hand.mjs into src/ui/laid/level_up/). The names are the
// carried tree's (`files`): a laid file is given only where a carried file of that name is, so what is asked
// without a wait answers as before. The laid files' table is a module of its own (src/ui/laid-map.ts), asked
// of the site once, with the first file asked for. To undo: the two lines of `fileOf` that ask it.
/** What every laid file's path begins with, as `HEAD` for a carried one. */
const LAID_HEAD = './laid/';
/** The laid file's path of a carried file's path. */
const laidPath = (path: string): string => `${LAID_HEAD}${path.slice(HEAD.length)}`;
const laidMaps = import.meta.glob<FileTable>('./laid-map.ts', { import: 'default' });
let laidTable: Promise<FileTable> | null = null;
/** The table of the laid files, asked of the site once. One that did not come is asked for anew. */
function laidFiles(): Promise<FileTable> {
  if (laidTable !== null) return laidTable;
  const ask = laidMaps['./laid-map.ts'];
  if (!ask) throw new Error('There is no table of the laid files (src/ui/laid-map.ts).');
  const table = ask();
  laidTable = table;
  table.catch(() => { if (laidTable === table) laidTable = null; });
  return table;
}
/**
 * Every laid file, here from the first under Node (the riders, the capture, the tests) and on a page of the dev
 * server, as the standard hand's files are in src/app/hand-open.ts (`WHOLE`); in the built page none is: the two
 * words of Vite are set when the page is built, and the lines of the files leave the built page with them.
 */
const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const laidWhole: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('./laid/*/*.json', { import: 'default', eager: true }) : {};
/**
 * The laid file that stands in the place of the carried file of a path (`layoutPath`), where one is laid and
 * every laid file is here from the first (`WHOLE`); null otherwise. For a reader that has the carried files
 * here from the first too and would read the carried one past the door: in the built page such a reader asks
 * `heldLayout`, which holds the laid file under the carried file's path.
 */
export const laidLayout = (path: string): LayoutFile | null => laidWhole[laidPath(path)] ?? null;

/** What asks the site for the file of a path that `files` names: the laid file of that name where one is laid; else its screen's table first, where it is not held. */
async function fileOf(path: string): Promise<LayoutFile> {
  const laid = (await laidFiles())[laidPath(path)];
  if (laid) return laid();
  const id = path.slice(HEAD.length, path.indexOf('/', HEAD.length));
  let table = tables.get(id);
  if (table === undefined) {
    const ask = maps[`./layout-maps/map_${id}.ts`];
    if (!ask) throw new Error(`There is no map of the screen "${id}" (src/ui/layout-maps). Run node src/ui/layout-names.mjs.`);
    table = ask();
    tables.set(id, table);
    table.catch(() => { if (tables.get(id) === table) tables.delete(id); });
  }
  // the table names its files from its own folder: one step up from this file's
  const load = (await table)[`.${path}`];
  if (!load) throw new Error(`The map of the screen "${id}" does not name "${path}". Run node src/ui/layout-names.mjs.`);
  return load();
}
const PCT = 100; // per cent: a unit, not a number of the game
const cache = new Map<string, LayoutFile>();

export function layoutPath(id: string, moment: string, family: Family, textPct: number): string {
  const base = textScales()[0]! * PCT;
  return `./layouts/${id}/${moment}_${family}${textPct === base ? '' : `_t${textPct}`}.json`;
}

export const hasLayout = (id: string, moment: string, family: Family, textPct: number): boolean => layoutPath(id, moment, family, textPct) in files;

/** The lists `layoutMoments` has made, by family: a list is made once (the names of the carried files do not change while the page stands). */
const momentLists = new Map<Family, readonly string[]>();

/**
 * Every screen moment that has a layout, as "id/moment". Made once for a family and handed as a copy at each
 * asking, which its holder may change: it is asked for every control of a composing where the page has no
 * save (src/app/core.ts `shut`, through `where`), and going through every carried file's name each time was
 * a fault (tests/ui/moments-once.test.ts).
 */
export function layoutMoments(family: Family = 'computer'): string[] {
  let made = momentLists.get(family);
  if (made === undefined) {
    const tail = `_${family}.json`;
    made = Object.keys(files).filter((p) => p.endsWith(tail)).map((p) => p.slice('./layouts/'.length, -tail.length)).sort();
    momentLists.set(family, made);
  }
  return [...made];
}

/**
 * The layouts a family holds at a Text size of the screens named, each as [id, moment]: every file of those
 * screens' folders that is of the family and the size.
 */
export function layoutsOf(ids: readonly string[], family: Family, textPct: number): [string, string][] {
  const base = textScales()[0]! * PCT;
  const tail = `_${family}${textPct === base ? '' : `_t${textPct}`}.json`;
  const out: [string, string][] = [];
  for (const id of ids) {
    const head = `./layouts/${id}/`;
    for (const path of Object.keys(files)) {
      if (!path.startsWith(head) || !path.endsWith(tail)) continue;
      const moment = path.slice(head.length, -tail.length);
      // A file of another family or size whose name ends alike is not this one: the path made of the moment is the file's own.
      if (layoutPath(id, moment, family, textPct) === path) out.push([id, moment]);
    }
  }
  return out.sort((a, b) => (a[0] === b[0] ? (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) : a[0] < b[0] ? -1 : 1));
}

/** The lists `layoutPathsOf` has made, by screen and head: a list is made once (the names of the carried files do not change while the page stands). */
const pathLists = new Map<string, readonly string[]>();

/**
 * The carried files of a screen whose moment begins with `head`, of every family and Text size: their paths,
 * sorted. Made once for a screen and a head and the same list after, which no one can change: it is asked on
 * a ride's every picture (src/ui/hud-top.ts `twinCard`), and going through every carried file's name each time
 * was a fault (tests/ui/bar-paths-once.test.ts).
 */
export function layoutPathsOf(id: string, head: string): readonly string[] {
  const from = `./layouts/${id}/${head}`;
  const made = pathLists.get(from);
  if (made) return made;
  const list = Object.freeze(Object.keys(files).filter((path) => path.startsWith(from)).sort());
  pathLists.set(from, list);
  return list;
}

/** The file of a path where it is held (`loadLayoutPath`), or null. */
export const heldLayout = (path: string): LayoutFile | null => cache.get(path) ?? null;

/** The file of a path (`layoutPath`, `layoutPathsOf`), asked of the site once and held. */
export async function loadLayoutPath(path: string): Promise<LayoutFile> {
  const held = cache.get(path);
  if (held) return held;
  if (!(path in files)) throw new Error(`There is no layout at "${path}".`);
  const file = await fileOf(path);
  cache.set(path, file);
  return file;
}

export function loadedLayout(id: string, moment: string, family: Family, textPct: number): LayoutFile | null {
  return cache.get(layoutPath(id, moment, family, textPct)) ?? null;
}

export async function loadLayout(id: string, moment: string, family: Family, textPct: number): Promise<LayoutFile> {
  const path = layoutPath(id, moment, family, textPct);
  const held = cache.get(path);
  if (held) return held;
  if (!(path in files)) throw new Error(`There is no layout "${id}/${moment}" for ${family} at text size ${textPct}%. Add it to src/ui/layouts/CARRY.json and run node src/ui/carry-layouts.mjs, then node src/ui/layout-names.mjs.`);
  const file = await fileOf(path);
  cache.set(path, file);
  return file;
}
