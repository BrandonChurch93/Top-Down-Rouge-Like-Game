// ROW O1615 (work/OWED.md; MARKED a fault of the first ten minutes): the Title's rider on the upright phone hangs
// clear of the ground. The keeper's line of Dec 11, 2026, 8:22 PM MT: "no coarser and the pin are read as met;
// 'left hangs clear of the ground, held by no expect'. A failing test that holds his foot to the ground is yours
// to write; whether it is cured is a look after it." This is that test (KIT 170).
//
// WHAT IS READ, ON THE PAINTED STILL. Every moment whose carried layout holds the rider's layer (pipeline/art/
// ui_kit.mjs `TITLE_RIDER_AT`: the Title, the Main menu, the Resume panel, the save's notices, the Abandon prompt;
// the folders are found by reading the files, none is typed), at the page's own Text size, in each of the four
// judged windows, is drawn twice by the kit's own tool (tests/world/kit/stills.mjs --source): as the game draws
// it, and with that one layer left out (`--without`: the tool's trial; the painting, the lettering and every
// control stand as they were). HIS PAINT is every px in which the two stills differ by more than STEP in a channel.
// The stills are lossless and the page draws by no clock, but two runs of the tool at one time do not paint every
// px alike: MEASURED Dec 11, 2026, 10:50 to 10:58 PM MT, the 167 cells of the page's own Text size drawn as this
// file drew them then, the run with him and the run without him at one time: in 3 of the 8 stills of the Title on
// the upright phone 22 px of the button RIDE, 446 rows and more under him, differ between the two runs by one
// step of one channel, none by more; the same 8 drawn one window alone, one run after the other, differ in no px
// outside him (work/reports/kit_builder.md names the stills). From KIT 171 the two runs are drawn one after the
// other, and STEP stays. Read without STEP those px were his foot (the first run of this rule, 10:22 PM MT, red
// by its own control: assets-src/ui-kit/red/). A moment in which no px differs by more shows no paint of his: he
// is under something, and the cell is counted and not judged. HIS FOOT AS SEEN is the row under the lowest row
// that holds his paint.
//
// THE GROUND is where his row says his hooves stand in the painting of the window's family: the register's row
// `art.title.rider`, `on_painting.<family>.hooves`, a share of the painting's height from its top, read by the
// knight painter on the painting the kit binds for that family (assets-src/rider/title/rider.json;
// ui_kit.rider.test.ts holds the row to his record and the record to the painting, byte for byte). The painting
// is laid over the whole window (src/ui/compose.ts: a ground that bleeds is scaled to cover) and is cut to the
// window's shape (ui_kit.title.test.ts), so the place in the still is that share of the still's height. No size
// of the game is typed here.
//
// THE RULE (KIT 171; the lead's kt82 of Dec 11, 2026, 10:05 PM MT: "change the rule of your test so that it tells
// covered from hanging: it must still turn red when he is lifted off his pin ... and must pass where a drawn
// button covers his feet on his pin. How you read it is your pick"). Three things are read of a cell:
//   (1) HIS FOOT AS SEEN against the place of his hooves, as before: more than WITHIN_PX over it (the lead's figure
//       of Dec 6, 2026, 1:50 AM MT, "within 2 px", borrowed from the measure of a word in its box, lay_measure.mjs:
//       a PICK of this test) his hooves are not seen on the ground;
//   (2) WHETHER HE IS ON HIS PIN: HIS PLACE in a window is the px of his paint on the plain Title of that window
//       at the page's own Text size (the Title's moment that shows the most of him). He is on his pin where no px
//       of his paint lies farther than WITHIN_PX from his place, AND his place itself stands: on that Title his
//       foot is seen no more than WITHIN_PX over the place of his hooves;
//   (3) WHAT STANDS UNDER HIS FOOT AS SEEN: a px of his place in the rows under it that shows the painting just as
//       the plain Title has it without him is BARE: neither he nor anything else is drawn there.
// HE STANDS where his foot is seen within WITHIN_PX of the place or under it. HE IS COVERED, and stands, where his
// foot is seen higher, he is on his pin and no px of his place under his foot is bare: something drawn (a button,
// a tile, a panel with its shade) lies over his last rows; the controls of the still whose boxes cross those rows
// are named in the table for the eye (stills.mjs writes them beside the still), and judged by no line here: the
// look of a button over his hooves is the lead's (kt82: "stays as built, a working pick for the look sample").
// HE HANGS where his foot is seen higher and he is OFF HIS PIN (lifted: px of his paint lie outside his place; or
// the pin itself is lifted), or his place is bare under him (cut off with the painting in sight).
// WHY (2) IS ASKED ONLY WHERE HIS FOOT IS SEEN HIGHER: leaving his layer out moves other things in some cells (on
// the sideways phone with the notice of another tab the lettering DUSK KNIGHT lies 14 px higher without him,
// MEASURED on the same stills), and those px are read as his paint though they are none of his; where his foot
// is seen on the ground the cell stands by (1) alone, as it did under the rule of KIT 170.
// THE CONTROL, in every run and with no file of src touched: the Title's own paint of each window moved up by
// WITHIN_PX and one px more is read by the same rule and must be called hanging; unmoved it must stand.
// WHAT THE RULE CANNOT SEE, said and not cured: a px drawn over him that is by chance the very colour of the
// painting under it is read as bare (none in the 40 covered cells of today); a stray px of the tool's two runs
// that differs by more than STEP under a lifted rider would be read as his foot.
// THE ROW NAMES THE UPRIGHT PHONE; the other three windows are read by the same rule (KIT 170,
// assets-src/ui-kit/RECIPE.md). EVERY TEXT SIZE the carried layouts hold for a moment with his layer is read (the
// sizes are found in the files' names, none is typed; the lead's kt82: "Text 125 and 150; let the changed test
// say them"), one size after the other, A GROUP OF ONE WINDOW'S CELLS AT A TIME (KIT 184, below): drawn, read,
// removed before the next is drawn.
// WHAT THE RULE DOES NOT SAY: a rider whose foot stands UNDER the place stands lower on the window than the
// painter set him; whether the painting holds ground for him there is printed for the eye (how far under) and
// judged by no line here: a look.
//
// WHOSE THE CURE WAS: NOT A PICTURE'S AND NOT THE KIT'S ROW. On the tree of KIT 170 (main 57b00891) the game laid
// him in his layer's box, higher than the place, and 46 cells hung. Main holds since Dec 10 the pin of floor
// reader 6 (d550e7fd, "the Title's rider is pinned to the painting", src/app/title-art.ts); with it under the
// kit's line (the join ee11b6c2 of main e6621f0f) the rule of KIT 170 still called 14 cells of the upright phone
// hanging, in each of which a button is drawn over his last rows (the scaffold builder's measure of Dec 11, 9:44
// PM MT; read again on the kit's own tree, the red of KIT 171 in assets-src/ui-kit/red/). The row is a plain
// test from KIT 171 on.
//
// NOT HELD HERE: whether he reads well where he stands lower; a window that is none of the four.
//
// A BROWSER STANDS BEHIND THIS FILE. No build is asked. Where no browser is found the measure and the row are
// SKIPPED BY NAME, never green, and the plain test of the Title is red. The stills are this file's own: drawn
// before the tests, removed after them.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { LAYOUTS, TITLE_RIDER, TITLE_RIDER_AT } from '../../../pipeline/art/ui_kit.mjs';
import { findBrowser } from '../../../tools/browser.mjs';
import { drawBy, kept } from './drawn.mjs';
import { FAMILY, ROOT, WINDOWS, WITHIN_PX } from './lay_measure.mjs';
// THE RULE ITSELF (his paint, his place, what is read of a cell) is the code of rider_foot.mjs since KIT 183, moved
// there letter for letter so that ui_kit.rider_foot.test.ts holds each clause of it on stills made by hand, with no
// browser. `STEP` is said there: how far two runs of the tool at one time paint one px apart (MEASURED, above).
import { STEP, groupsOf, grown, paintOf, readFoot } from './rider_foot.mjs';

/** Every test here decodes pictures: the named limit of a test that does (the lead's rule of Dec 4, 2026). */
const READS_MS = 60_000;
/** The drawing of ONE Text size before the tests: two runs of the stills tool, one after the other, each the four
 * windows. A RUN OF THE TOOL WAITS ITS TURN (stills_turn.mjs; SINCE KIT 173 ONE RUN AT A TIME ON A SEAT, the
 * keeper's row O3308, so no file of the folder draws beside this one's runs any more), so the limit of a
 * size is the one the folder's other files that draw give themselves: it holds the wait behind their drawing as
 * well as this file's own. MEASURED Dec 11, 2026, alone, the two runs at one time: one size, 167 cells, this file
 * whole in 508.08 s (10:11 PM MT); three sizes, 487 cells, in 1513.38 s (10:22 PM MT). */
const ROUND_MS = 2_400_000;
/** The screen that is the Title itself, by its folder's name: the plain test holds its moments. */
const TITLE = 'title';

/**
 * THE HOLD OF DISK (KIT 184, Dec 12, 2026; the same cure as KIT 144 gave the lay test, the keeper's row O2862).
 * Until KIT 184 the stills of a whole Text size stood in the folder at one time, all four windows, with him and
 * without: STATED by the seat's watcher on two rides of Dec 12, 2026 (8:53 and 9:43 AM MT, alone): free disk from
 * 5,071 down to 3,764 MB, about 1,307 MB held, three times a run. It is why this file was not begun under 3,000 MB
 * free. Now a group of ONE WINDOW's cells at a time, at most CELLS_AT_A_TIME of them (rider_foot.mjs `groupsOf`):
 * the Title's cells first, since his place in a window is read from all of them before any other cell is. The
 * folder is read after each group is drawn and before it is removed; a test below holds every reading under
 * HOLD_MOST_BYTES, the figure the lay test names for its own folder. Figures of this test's own, none of the game.
 * WHY 22 AT FIRST (KIT 184). MEASURED by this test itself, Dec 12, 2026, 11:54 AM to 12:26 PM MT, alone, a
 * window's cells whole a group (KIT 184's red, assets-src/ui-kit/red/): twelve groups, ten over the named figure,
 * the largest 401.0 MB (the sideways phone, 43 cells: 9.3 MB a cell, with him and without). 22 cells of that
 * window were about 205 MB of the 268.4 named, and that day no window held more than twice 22 cells at a size.
 * WHY 16 NOW (KIT 205, the keeper's row O3853; the lead's kt125 of Dec 13, 2026, 8:26 PM MT: "SMALLER GROUPS,
 * yours to cut; the figure is not raised"). The carried layouts grew. MEASURED Dec 13, 2026, 9:54 PM MT, by a
 * count of the cells in this file's own way, no ride, run by the landing builder on his seat (its laid tree
 * 19164bdb37e28cace0ba497dddac2510cba775c0: the cut 7507e15a2d28f5835e6482d1a4fbb1a6a4a2d1e9 with one commit over
 * it): 1,157 cells, 67 to 103 a window at a size, 8 of the Title in each window. STATED by the print of this
 * file's ride on that seat (alone, 5,318 s, the cut 0fc64c840ccf2bd39575770653d131ddf3dfa72f): at 22 a group 58
 * groups, the largest 229.1 MB of the 268.4 named (the sideways phone at t125, 22 cells: 10.4 MB a cell).
 * PICK (the kit builder's, a WORKING pick; no line of the plan or of a ruling names a count of cells): 16 a
 * group, which makes 79 groups of those cells. What a group of 16 weighs is not typed here: it is MEASURED in
 * assets-src/ui-kit/RECIPE.md, KIT 205. The Title's cells of a window, 8, still stand in its first group.
 * TO UNDO: 22 here. The figure below is not moved.
 */
const CELLS_AT_A_TIME: number = 16;
const HOLD_MOST_BYTES = 256 * 1024 * 1024;

const browser = (() => { try { return findBrowser() as { path: string; from: string }; } catch { return null; } })();
const DIR = join(ROOT, 'out', 'work', 'tests', 'lot_O1615');
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');
const WITHIN = WITHIN_PX as number;

type El = { name?: string; children?: El[] };
/** A cell: a moment in a window at a Text size (`text` is the end of its files' names: none at the page's own size). */
type Asked = { window: string; moment: string; text: string };
type Still = { width: number; height: number; data: Uint8Array };
/** His paint in a cell: where the two stills differ (one byte a px), its box, and the still that shows him. */
type Seen = { mask: Uint8Array; count: number; top: number; foot: number; left: number; right: number; width: number; height: number; shown: Still };
/** His place in a window: his paint on the plain Title, the same grown by WITHIN_PX, the Title's still without him. */
type Place = { moment: string; count: number; mask: Uint8Array; near: Uint8Array; top: number; foot: number; left: number; right: number; width: number; height: number; bare: Still };
type Read = { over: number; off: number; bare: number; covered: boolean; hangs: boolean };
type Cell = Asked & Read & { says: string };
type Control = { id: string; x: number; y: number; width: number; height: number };
/** A group of stills: cells of one window at one Text size, drawn, read and removed together. */
type Group = { window: string; cells: Asked[] };
/** What stood in the folder when a group was drawn: its stills (`.png`) and the bytes of every file. */
type Held = { text: string; window: string; cells: number; stills: number; bytes: number };

const FAMILIES = FAMILY as Record<string, string>;
/** Whether a carried layout names his layer, at any depth. */
const holdsLayer = (list: El[]): boolean => list.some((el) => el.name === TITLE_RIDER_AT || holdsLayer(el.children ?? []));
/** The cells of a window: every moment of its family, at every Text size its folder holds a file for (the size is
 * the end of the file's name, read and not typed), whose carried layout holds his layer. */
const cellsOf = (window: string): Asked[] => {
  const file = new RegExp(`^(.+)_${FAMILIES[window]!}(?:_(t\\d+))?\\.json$`);
  return readdirSync(join(ROOT, LAYOUTS as string), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort().flatMap((screen) =>
    readdirSync(join(ROOT, LAYOUTS as string, screen)).sort().flatMap((f) => {
      const m = file.exec(f);
      if (m === null || !holdsLayer((JSON.parse(readFileSync(join(ROOT, LAYOUTS as string, screen, f), 'utf8')) as { elements: El[] }).elements)) return [];
      return [{ window, moment: `${screen}/${m[1]!}`, text: m[2] ?? '' }];
    }));
};
const ASKED: Asked[] = (WINDOWS as string[]).flatMap(cellsOf);
/** The Text sizes read: the page's own first, then each the files name, in the order of their names. */
const SIZES = ['', ...[...new Set(ASKED.map((c) => c.text))].filter((t) => t !== '').sort()];
/** The drawing before the tests: one size after the other. */
const DRAWS_MS = ROUND_MS * SIZES.length;
const onTitle = (c: Asked): boolean => c.moment.startsWith(`${TITLE}/`);
const label = (c: Asked): string => `${c.moment} ${c.window}${c.text === '' ? '' : ` ${c.text}`}`;
/** The order the cells are told in: a size after the other, in each the order the files are found in. A group
 * reads the Title's cells first; what a run prints does not move by it. */
const TOLD_AT = new Map(SIZES.flatMap((size) => ASKED.filter((c) => c.text === size)).map((c, i) => [label(c), i]));
const asTold = (a: Asked, b: Asked): number => TOLD_AT.get(label(a))! - TOLD_AT.get(label(b))!;
/** The groups of a Text size, in the order they are drawn. */
const groupsAt = (size: string): Group[] => groupsOf(ASKED.filter((c) => c.text === size), WINDOWS as string[], CELLS_AT_A_TIME, onTitle) as Group[];
/** What stands under a folder: its stills and the bytes of all its files. */
const standing = (dir: string): { stills: number; bytes: number } => readdirSync(dir, { withFileTypes: true }).reduce((sum, d) => {
  const at = d.isDirectory() ? standing(join(dir, d.name)) : { stills: d.name.endsWith('.png') ? 1 : 0, bytes: statSync(join(dir, d.name)).size };
  return { stills: sum.stills + at.stills, bytes: sum.bytes + at.bytes };
}, { stills: 0, bytes: 0 });

/** Where his row says his hooves stand in the painting of a family: a share of the painting's height, from its top. */
const row = (JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, { on_painting?: Record<string, { hooves: number }> }> }).parts[TITLE_RIDER as string];
const hoovesOf = (window: string): number => row?.on_painting?.[FAMILIES[window]!]?.hooves ?? NaN;

/** One run of the stills tool by the kit's helper (KIT 202; tests/world/kit/drawn.mjs, KIT 190: the run this file
 * wrote by its own hand until then is the one of the helper, word for word). */
const draw = drawBy(TOOL, ROOT) as (args: string[]) => Promise<void>;

const fileOf = (kind: string, c: Asked, end: string): string => join(DIR, kind, `${c.moment}_${c.window}${c.text === '' ? '' : `_${c.text}`}${end}`);
const still = (kind: string, c: Asked): Still => {
  const path = fileOf(kind, c, '.png');
  return decodePng(readFileSync(path), path) as Still;
};
/** His paint in a cell: the px in which the two stills differ by more than STEP in a channel; null where none does. */
function seenIn(c: Asked): { seen: Seen; bare: Still } | null {
  const a = still('with', c), b = still('bare', c);
  let seen: Seen | null;
  try { seen = paintOf(a, b, STEP as number) as Seen | null; } catch (e) { throw new Error(`${label(c)}: ${(e as Error).message}`); }
  return seen === null ? null : { seen, bare: b };
}

/** THE RULE, on a paint read in a window whose place is known: see the head of this file, and rider_foot.mjs. */
const read = (mask: Uint8Array, foot: number, shown: Still, place: Place, hooves: number): Read => readFoot(mask, foot, shown, place, hooves, WITHIN) as Read;

const round = (n: number): string => (Math.round(n * 10) / 10).toFixed(1);

describe('row O1615: the Title\'s rider stands on the ground of the painting, on the painted still, in the four windows', { timeout: READS_MS }, () => {
  const cells: Cell[] = [];
  const hidden: Asked[] = [];
  const places = new Map<string, Place>();
  /** THE CONTROL's readings, a window each: his Title's paint unmoved, and moved up out of the rule's reach. */
  const control: { window: string; still: Read; lifted: Read }[] = [];
  /** What stood in the folder, a reading a group, in the order drawn (KIT 184). */
  const held: Held[] = [];

  /** The controls of a still whose boxes cross the rows between his foot as seen and the foot of his place. */
  const drawnOver = (c: Asked, foot: number, place: Place): string => {
    const path = fileOf('with', c, '.controls.json');
    if (!existsSync(path)) return 'the still names no control';
    const all = (JSON.parse(readFileSync(path, 'utf8')) as { controls: Control[] }).controls;
    const hit = all.filter((k) => k.y < place.foot && k.y + k.height > foot && k.x < place.right && k.x + k.width > place.left);
    return hit.length === 0 ? 'no control of the still crosses those rows: a plate, a tile or a panel' : hit.map((k) => `${k.id} (rows ${round(k.y)} to ${round(k.y + k.height)})`).join(', ');
  };

  // KIT 202 (the lead's kt110 (6)): the draw's fault is KEPT by the kit's keeper and thrown by every row of this
  // describe, so that it stands in the json reporter too. Before, a fault was kept by this file's own hand and
  // thrown by the rows that read a still.
  // PICK (the kit builder's, a WORKING pick, KIT 202; no line of the plan, of an addendum or of a ruling says what
  // a test of the kit does with its stills where its draw fell): THE FOLDER OF THE STILLS IS REMOVED WHETHER THE
  // DRAW HELD OR FELL, by the `finally` of this draw, as the file's own catch and the removal after it did before:
  // the keeper must be given the fault, so the catch is out. TO UNDO: take the `finally` out and lay the removal
  // after the draw's loop; where the draw fell the folder then stays until the file's afterAll removes it.
  const drawn = kept(async () => {
    if (!browser) return;
    try {
      for (const size of SIZES) for (const group of groupsAt(size)) {
        const asked = group.cells;
        rmSync(DIR, { recursive: true, force: true });
        mkdirSync(DIR, { recursive: true });
        const file = join(DIR, 'cells.json');
        writeFileSync(file, JSON.stringify({ [group.window]: asked.map((c) => c.moment) }));
        const args = [...(size === '' ? [] : ['--text', size.slice(1), '--text-only']), '--windows', group.window, '--cells', file];
        const moments = [...new Set(asked.map((c) => c.moment))];
        // ONE RUN OF THE TOOL AFTER THE OTHER, never the two at one time (K1's term of Dec 11, 2026, 11:06 PM MT, on
        // this file's own finding: see STEP).
        await draw([...args, '--out', join(DIR, 'with'), ...moments]);
        await draw(['--without', TITLE_RIDER_AT as string, ...args, '--out', join(DIR, 'bare'), ...moments]);
        held.push({ text: size, window: group.window, cells: asked.length, ...standing(DIR) });
        // HIS PLACE, a window each: on the plain Title at the page's own size, the moment that shows the most of him.
        // The Title's cells of a window all stand in its first group (`groupsOf` throws where they would not).
        const window = group.window;
        let most: { c: Asked; seen: Seen; bare: Still } | null = null;
        if (size === '' && !places.has(window)) for (const c of asked.filter(onTitle)) {
          const s = seenIn(c);
          if (s !== null && (most === null || s.seen.count > most.seen.count)) most = { c, ...s };
        }
        if (most !== null) {
          const { seen, bare, c } = most;
          const place: Place = { moment: c.moment, count: seen.count, mask: seen.mask, near: grown(seen.mask, seen.width, seen.height, WITHIN), top: seen.top, foot: seen.foot, left: seen.left, right: seen.right, width: seen.width, height: seen.height, bare };
          places.set(window, place);
          // THE CONTROL: the same paint by the same rule, unmoved and moved up by one px more than the rule lets pass.
          const up = WITHIN + 1;
          const moved = new Uint8Array(seen.mask.length);
          moved.set(seen.mask.subarray(up * seen.width));
          control.push({ window, still: read(seen.mask, seen.foot, seen.shown, place, hoovesOf(window)), lifted: read(moved, seen.foot - up, seen.shown, place, hoovesOf(window)) });
        }
        for (const c of asked) {
          const s = seenIn(c);
          if (s === null) { hidden.push(c); continue; }
          const place = places.get(c.window);
          if (place === undefined) throw new Error(`${label(c)}: no moment of the Title shows him in this window, so his place is not known`);
          if (s.seen.width !== place.width || s.seen.height !== place.height) throw new Error(`${label(c)}: the still is not of the size of the Title's`);
          const r = read(s.seen.mask, s.seen.foot, s.seen.shown, place, hoovesOf(c.window));
          const at = hoovesOf(c.window) * place.height;
          const says = `his paint is seen in rows ${s.seen.top} to ${s.seen.foot}, columns ${s.seen.left} to ${s.seen.right}: his foot ${r.over >= 0 ? `${round(r.over)} px over` : `${round(-r.over)} px under`} the place of his hooves (${round(at)} of ${place.height})`
            + (r.covered ? `; on his pin (no px of his paint off his place, no px of his place bare under his foot), his last rows under what is drawn over him: ${drawnOver(c, s.seen.foot, place)}` : '')
            + (r.hangs && at - place.foot > WITHIN ? `; HIS PIN ITSELF IS LIFTED: on the Title (${place.moment}) his foot is seen ${round(at - place.foot)} px over the place` : '')
            + (r.hangs && r.off > 0 ? `; OFF HIS PIN: ${r.off} px of his paint lie more than ${WITHIN} px from his place on the Title (${place.moment})` : '')
            + (r.hangs && r.bare > 0 ? `; BARE: ${r.bare} px of his place under his foot show the painting with nothing drawn on it` : '');
          cells.push({ ...c, ...r, says });
        }
      }
      cells.sort(asTold);
      hidden.sort(asTold);
    } finally { rmSync(DIR, { recursive: true, force: true }); }
  });
  beforeAll(drawn.before, DRAWS_MS);

  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  const word = (c: Cell): string => (c.hangs ? 'HANGS' : c.covered ? 'covered' : 'stands');
  const table = (): string => [...cells.map((c) => `${word(c)} ${label(c)}: ${c.says}`), ...hidden.map((c) => `unseen ${label(c)}: no px of his paint is seen`)].join('\n');
  /** What a run says of itself whether it is green or red: his place in each window, the counts by Text size and window, and every cell that does not simply stand. */
  const told = (): string => [
    ...[...places].map(([window, p]) => `O1615, his place, ${window}: ${p.count} px of his paint on ${p.moment}, rows ${p.top} to ${p.foot}, columns ${p.left} to ${p.right}; the place of his hooves ${round(hoovesOf(window) * p.height)} of ${p.height}`),
    ...SIZES.flatMap((size) => (WINDOWS as string[]).map((window) => {
      const of = cells.filter((c) => c.text === size && c.window === window);
      return `O1615, Text ${size === '' ? 'as the page opens' : size}, ${window}: ${of.length + hidden.filter((c) => c.text === size && c.window === window).length} cells, ${of.filter((c) => !c.hangs && !c.covered).length} stand, ${of.filter((c) => c.covered).length} covered, ${of.filter((c) => c.hangs).length} HANG, ${hidden.filter((c) => c.text === size && c.window === window).length} unseen`;
    })),
    ...cells.filter((c) => c.hangs || c.covered).map((c) => `${word(c)} ${label(c)}: ${c.says}`),
  ].join('\n');

  // PICK (the kit builder's, a WORKING pick, KIT 202): THE ROW BELOW ASKS THE KEEPER FIRST, though it reads no
  // still and asked nothing of the draw before: every row of this describe is red where the draw fell, and the
  // holding test (ui_kit.draw_said.test.ts) counts it of every row. TO UNDO: take the row's first line out; the
  // holding test is then red at its count of the rows.
  it('his row says where his hooves stand in each family\'s painting, and carried layouts of each family hold his layer on the Title and beyond it', () => {
    drawn.said();
    for (const window of WINDOWS as string[]) {
      const hooves = hoovesOf(window);
      expect(Number.isFinite(hooves) && hooves > 0 && hooves < 1, `${TITLE_RIDER as string}: on_painting.${FAMILIES[window]!}.hooves`).toBe(true);
      expect(ASKED.filter((c) => c.window === window && onTitle(c)).length, window).toBeGreaterThan(0);
      expect(ASKED.filter((c) => c.window === window && !onTitle(c)).length, window).toBeGreaterThan(0);
    }
    expect(SIZES[0]).toBe('');
  });

  (browser ? it : it.skip)(`O1615 is measured in the ${ASKED.length} cells that hold his layer: his paint is found on the Title in each window, and every cell is either read or shows none of it`, () => {
    drawn.said();
    console.log(told());
    expect(cells.length + hidden.length).toBe(ASKED.length);
    for (const window of WINDOWS as string[]) expect(cells.filter((c) => c.window === window && onTitle(c)).length, `${window}\n${table()}`).toBeGreaterThan(0);
    for (const c of cells) expect(Number.isFinite(c.over) && c.off >= 0 && c.bare >= 0, `${label(c)}: ${c.says}`).toBe(true);
    // THE CONTROL: the rule reads the Title's own paint as standing, and the same paint lifted as hanging.
    expect(control.map((k) => k.window)).toEqual(WINDOWS as string[]);
    for (const k of control) {
      expect(k.still.hangs || k.still.covered || k.still.off !== 0 || k.still.bare !== 0, `${k.window}: his paint on the Title, unmoved, is read as ${JSON.stringify(k.still)}`).toBe(false);
      expect(k.lifted.hangs && k.lifted.off > 0, `${k.window}: his paint on the Title moved up by ${WITHIN + 1} px is read as ${JSON.stringify(k.lifted)}`).toBe(true);
    }
  });

  // KIT 184: THE HOLD OF DISK. Plain: with no browser nothing is drawn and nothing is held, and that is read.
  it('at no time the folder of the stills holds more than one group of one window\'s cells, with him and without, and never more than the named bytes (with no browser nothing is drawn and nothing is held)', () => {
    if (!browser) { expect(held).toEqual([]); expect(existsSync(DIR)).toBe(false); return; }
    drawn.said();
    const mb = (n: number): string => (n / 1e6).toFixed(1);
    const of = (h: Held): string => `Text ${h.text === '' ? 'as the page opens' : h.text}, ${h.window}, ${h.cells} cells: ${h.stills} stills, ${mb(h.bytes)} MB`;
    console.log([
      ...SIZES.flatMap((size) => (WINDOWS as string[]).map((w) => {
        const mine = held.filter((h) => h.text === size && h.window === w);
        return `O1615, held, Text ${size === '' ? 'as the page opens' : size}, ${w}: ${mine.length} groups, the largest ${mb(Math.max(0, ...mine.map((h) => h.bytes)))} MB (${mine.map((h) => `${h.cells} cells ${mb(h.bytes)}`).join(', ')})`;
      })),
      `O1615, held: ${held.length} groups, the largest ${mb(Math.max(0, ...held.map((h) => h.bytes)))} MB of ${mb(HOLD_MOST_BYTES)} named`,
    ].join('\n'));
    // Every group was read, in the order drawn, and the folder held that group's stills and no other.
    expect(held.map((h) => [h.text, h.window, h.cells])).toEqual(SIZES.flatMap((size) => groupsAt(size).map((g) => [size, g.window, g.cells.length])));
    expect(held.filter((h) => h.stills !== 2 * h.cells).map(of)).toEqual([]);
    expect(held.filter((h) => h.bytes > HOLD_MOST_BYTES).map(of)).toEqual([]);
    expect(existsSync(DIR)).toBe(false);
  });

  (browser ? it : it.skip)(`O1615 holds: in no cell his hooves are seen more than ${WITHIN} px over the place his row gives them unless he stands on his pin with something drawn over them`, () => {
    // Nothing here can fail but the rule: the measure is green in the test above, on the same stills.
    drawn.said();
    expect(cells.filter((c) => c.hangs).map(label), table()).toEqual([]);
  });

  // THE TITLE ITSELF, held apart from the row and more strictly: there nothing may cover his hooves. Plain, and red
  // where no browser stands (no skip without a row of tests/tools/skips.list.ts).
  it(`O1615, the Title itself: on no moment of the screen \`${TITLE}\`, in no window, his foot is seen more than ${WITHIN} px over the place of his hooves`, () => {
    if (!browser) throw new Error('no browser is found on this host (tools/browser.mjs): the rider is not measured on the painted still, and his stand on the Title is not held');
    drawn.said();
    const own = cells.filter(onTitle);
    for (const window of WINDOWS as string[]) expect(own.filter((c) => c.window === window).length, `${window}\n${table()}`).toBeGreaterThan(0);
    expect(own.filter((c) => c.over > WITHIN).map(label), table()).toEqual([]);
  });
});
