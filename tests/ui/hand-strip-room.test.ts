// O571 (3): THE HEALTH BAR'S FIGURE RUNS TO THE PLATE'S END CHEVRON (work/OWED.md row O571, the kit's builder's
// sighting on a still of Level up on the upright phone, Dec 3, 2026: "the health bar's \"79 / 100\" runs to the
// plate's end chevron"; floor reader 5's reading on main 57b00891, Dec 10, 2026, 8:22 AM MT: "NONE, looks on a
// still of the upright phone; the nearest, tests/ui/fit.test.ts l.77, holds only that each word fits its room by
// the face's widths [...], not where the room lies").
// THE RULE (the lead's, Dec 5, 2026, 10:01 PM MT, and of Dec 6, 1:48 and 1:50 AM MT; src/ui/strip-words.ts):
// "every word of the top strip [...] stands centred BOTH WAYS in the CLEAR ROOM of its plate"; "the room the eye
// sees, which is from the ink to the nearest other thing at each side"; "the room's ends are the PAINTED edges
// at the word's rows". tests/ui/strip-centred.test.ts holds it on the carried files of the HUD, at the start of
// a ride and as carried. The sighting is of the strip UNDER THE HAND, whose files carry the strip themselves
// (src/ui/layouts/level_up, banish_confirm), and no test read those.
// WHAT IS READ: every carried file of the Level up hand and of the Banish prompt, in the four windows at the
// three Text sizes, composed as the app composes it, three times: as carried, with the strip bound on the first
// hand of a first ride (src/ui/bind.ts `bindHud`, as the hand's binder binds it), and with the health's figure
// at the longest value the text file names for its blanks (src/data/text.json `placeholders`). Of each word of
// the strip (`STRIP_KEYS`): its ink and the room the eye sees.
// HELD: ACROSS, the ink of a word begins and ends inside its room, to a device pixel (the figure does not reach
// the chevron of its bar, nor the plate laid over the bar's head), and its middle stands at the room's middle,
// to a device pixel.
// HOW THE INK AND THE ROOM ARE READ: by the three sums of tests/ui/strip-centred.test.ts (`inkDrawn`, `endsOver`,
// `roomOf`), COPIED here whole from main 57b00891 between the two marks below, since that file exports nothing:
// the room is worked out from the composed plates and icons, the table of the kit's painted edges
// (src/ui/part-edges.json) and the carried gap, and not taken from the rule under test. A helper both files
// read is its owner's to make.
// No word and no number of the game is typed.
import './fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import text from '../../src/data/text.json';
import type { State } from '../../src/sim/contract/index';
import { bindHud } from '../../src/ui/bind';
import type { Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import edges from '../../src/ui/part-edges.json';
import { COMMITTED, rowOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import { inkPlace, STRIP_KEYS, wordInk } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES, TEXT_SIZES } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';
import { bottom, composed, ready, right, type Word } from './warning-walk';

/** The screens whose files carry the strip under the hand. */
const SCREENS = ['level_up', 'banish_confirm'] as const;
/** The health's figure: the word the sighting names. */
const HEALTH = `${STRIP_KEYS}health`;
/** Across, a whole device pixel, as tests/ui/strip-centred.test.ts judges (`ACROSS_PX`). */
const ACROSS_PX = 1;
/** How many steps the rows of a word are read in, for the ends of a slanted shape (as there). */
const ROWS_READ = 40;
/** What a sum of the table's rounded lengths may add to it, in px: far under a pixel. */
const HAIR_PX = 0.01;
/** How many faults a red test shows of all it found. */
const SHOWN = 6;
type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
const midX = (r: Rect): number => r.x + r.width / 2;
const midY = (r: Rect): number => r.y + r.height / 2;
const rowsMeet = (a: Rect, b: Rect): boolean => a.y < bottom(b) && b.y < bottom(a);
const face = ink as unknown as { rise: number; fall: number };

// COPIED FROM tests/ui/strip-centred.test.ts (main 57b00891), l.75 to l.92 and l.95 to l.169: BEGIN
/** Where the ink of a one-line word is drawn, in device px: across, the ink of its first letter to the ink of its last; up and down, the height of its capitals and figures over its baseline. */
function inkDrawn(item: Word, el: LayoutElement): Rect {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const of = wordInk(item.text, item.sizePx, item.weight);
  if (measure === null || of === null || item.unit === undefined) throw new Error(`no measure of ${item.text}`);
  const spacing = (item.tracking ?? 0) * item.sizePx;
  const letters = measure(item.text, item.sizePx);
  const fit = Math.min(1, item.rect.width > 0 ? item.rect.width / Math.max(1, letters) : 1);
  const line = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit });
  const row = box.top + (box.base ?? 0);
  const at = item.ink === true ? inkPlace(item.rect, of, letters - spacing, row, fit) : paint.wordPlace(item.rect, item.align, item.valign, letters * fit, box, fit);
  const base = at.y + Math.round(row) * fit;
  return { x: at.x + of.left * fit, y: base - of.caps * fit, width: (letters - spacing - of.left - of.right) * fit, height: of.caps * fit };
}

type Four = [number, number, number, number];
type Bands = [number, number][];
/** The table of where each part's paint and face stand in its picture (src/ui/part-edges.json, by tests/ui/fit/part-edges.py). */
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; paint?: Four; paint_rows?: Bands; lit?: Four; lit_rows?: Bands; lit_on?: Record<string, { lit: Four; lit_rows?: Bands } | undefined>; face?: Four; face_rows?: Bands } | undefined> }).parts;
const middleOf = (list: number[]): number => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!;

/**
 * How far in from a picture's left and right a shape's ends stand over some of its rows, in picture px: the
 * middle one of the ends at every tenth of a row from `from` to `to` (rows of the picture), each read between
 * the middles of the table's runs of rows. `of` is the shape's box in from the picture's four sides.
 */
function endsOver(of: Four, bands: Bands | undefined, high: number, from: number, to: number): [number, number] {
  if (bands === undefined) return [of[0], of[2]];
  const run = (high - of[1] - of[3]) / bands.length;
  const at = (row: number, side: 0 | 1): number => {
    const k = Math.min(bands.length - 1, Math.max(0, (row - of[1]) / run - 1 / 2));
    const [a, b] = [bands[Math.floor(k)]!, bands[Math.min(bands.length - 1, Math.floor(k) + 1)]!];
    return a[side] + (b[side] - a[side]) * (k - Math.floor(k));
  };
  const rows: number[] = [];
  for (let row = from; row <= to; row += (to - from) / ROWS_READ) rows.push(row);
  return [middleOf(rows.map((row) => at(row, 0))), middleOf(rows.map((row) => at(row, 1)))];
}

/**
 * THE ROOM THE EYE SEES (the lead's rule of Dec 6, 2026, 1:48 and 1:50 AM MT; src/ui/strip-words.ts), worked
 * out here on its own from the composed plates and icons and the table of the kit's painted edges: across, at
 * the rows of the word's capitals, from where the lit paint of the seal or icon before the word ends (or the paint of a plate
 * laid over this one's head), to the plate's painted inner edge; the word keeps the gap the file leaves after
 * its icon at both ends. Up and down, the plate.
 */
function roomOf(items: readonly Item[], at: number, drawn: Rect, own: Rect, gap: (part: string, painted: number, box: Rect) => number): { room: Rect; plate: Rect; icon: Rect | null } {
  const mid = { x: midX(drawn), y: midY(drawn) };
  const partAt = (k: number) => { const it = items[k]!; return it.kind !== 'text' && it.piece !== undefined && !('well' in it) ? it.piece.part : undefined; };
  const rowAt = (k: number) => { const it = items[k]!; return it.kind !== 'text' && it.piece !== undefined && !('well' in it) ? rowOf(COMMITTED, it.piece)?.row : undefined; };
  const clearFrom = (k: number): [number, number] | undefined => rowAt(k)?.clear_from;
  let on = -1;
  for (let k = 0; k < at; k += 1) {
    const r = items[k]!.rect;
    if ((rowAt(k)?.kind === 'piece' || clearFrom(k) !== undefined) && mid.x >= r.x && mid.x <= right(r) && mid.y >= r.y && mid.y <= bottom(r)) on = k;
  }
  if (on < 0) return { room: own, plate: own, icon: null };
  const plate = items[on]!.rect;
  const clear = clearFrom(on);
  if (clear === undefined) return { room: plate, plate, icon: null };
  // A plate is drawn in slices at one scale: its ends at the scale of its height.
  const scale = plate.height / rowAt(on)!.size[1];
  const rowsIn = (top: number, by: number): [number, number] => [(drawn.y - top) / by, (bottom(drawn) - top) / by];
  const table = EDGES[partAt(on)!];
  const face = table?.face === undefined ? clear : endsOver(table.face, table.face_rows, table.size[1], ...rowsIn(plate.y, scale));
  let left = plate.x + face[0] * scale;
  const end = right(plate) - face[1] * scale;
  let icon: Rect | null = null;
  let kept = 0;
  items.forEach((other, k) => {
    const r = other.rect;
    if (k === on || rowAt(k) === undefined || !rowsMeet(r, plate) || !(midX(r) < mid.x && right(r) > plate.x && r.x < right(plate))) return;
    const its = EDGES[partAt(k)!];
    if (rowAt(k)!.kind === 'piece' && k > on && k < at && other.kind !== 'text') {
      // A piece is drawn whole, fitted into its box about the box's middle.
      const fit = its === undefined ? 1 : Math.min(r.width / its.size[0], r.height / its.size[1]);
      // Its paint the eye tells from a dark plate (`lit`), where the table tells that apart.
      const onPlate = its?.lit_on?.[partAt(on)!];
      const [seen, bands] = onPlate !== undefined ? [onPlate.lit, onPlate.lit_rows] : its?.lit !== undefined ? [its.lit, its.lit_rows] : [its?.paint, its?.paint_rows];
      const painted = its === undefined || seen === undefined ? right(r) : midX(r) + (its.size[0] / 2 - endsOver(seen, bands, its.size[1], ...rowsIn(midY(r) - (its.size[1] * fit) / 2, fit))[1]) * fit;
      icon = r;
      if (painted >= left) { left = painted; kept = gap(partAt(k)!, painted, r); }
    } else if (clearFrom(k) !== undefined && k > on) {
      const by = r.height / rowAt(k)!.size[1];
      const painted = its?.paint === undefined ? right(r) : right(r) - endsOver(its.paint, its.paint_rows, its.size[1], ...rowsIn(r.y, by))[1] * by;
      if (painted >= left) { left = painted; kept = 0; }
    }
  });
  return { room: { x: left + kept, y: plate.y, width: end - left - kept - kept, height: plate.height }, plate, icon };
}

// COPIED FROM tests/ui/strip-centred.test.ts: END

interface Judged { file: string; family: string; when: string; key: string; word: string; ink: Rect; room: Rect }
const judged: Judged[] = [];
let files = 0;
/** How many of them carry the health's figure (a hand over a field with no strip carries none). */
let withHealth = 0;
const WHENS = ['as carried', 'on the first hand of a first ride', 'at the longest health'] as const;
const LONGEST = (text as unknown as { placeholders: Record<string, { longest: string | number } | undefined> }).placeholders;

/** A file with the health's figure at the longest value the text file names for each of its blanks. */
function atLongest(file: LayoutFile): LayoutFile {
  const copy = structuredClone(file);
  for (const el of copy.elements) {
    if (el.text_key !== HEALTH || el.vars === undefined) continue;
    el.vars = Object.fromEntries(Object.keys(el.vars).map((name) => [name, LONGEST[name]?.longest ?? el.vars![name]!])) as typeof el.vars;
  }
  return copy;
}

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  const core = makeCore();
  toHand(core);
  const state: State = core.state()!;
  for (const screen of SCREENS) for (const of of carried(screen)) {
    files += 1;
    if (of.file.elements.some((el) => el.text_key === HEALTH && el.hidden !== true)) withHealth += 1;
    const begun = structuredClone(of.file);
    bindHud(begun.elements, state);
    for (const [when, file] of [[WHENS[0], of.file], [WHENS[1], begun], [WHENS[2], atLongest(of.file)]] as const) {
      const items = composed(file);
      let from = 0;
      for (const el of file.elements) {
        if (el.text_key === undefined || !el.text_key.startsWith(STRIP_KEYS) || el.hidden === true || el.box === undefined) continue;
        const said = words(el.text_key, el.vars);
        const at = items.findIndex((item, k) => k >= from && item.kind === 'text' && item.text === said);
        if (at < 0) throw new Error(`${screen}/${of.name}: ${said} is not composed`);
        from = at + 1;
        const item = items[at] as Word;
        const drawn = inkDrawn(item, el);
        // The icon's gap as the file carries it: from where the icon's paint ends to the word's left edge.
        const gap = (part: string, painted: number, box: Rect): number => {
          const piece = file.elements.find((e) => e.part === part && e.box !== undefined && e.box[1]! < el.box![1]! + el.box![3]! && el.box![1]! < e.box[1]! + e.box[3]! && e.box[0]! < el.box![0]!);
          return piece === undefined ? 0 : Math.max(0, (el.box![0]! - piece.box![0]! - piece.box![2]!) * item.unit! + right(box) - painted);
        };
        judged.push({ file: `${screen}/${of.name}`, family: of.family, when, key: el.text_key, word: said, ink: drawn, room: roomOf(items, at, drawn, item.rect, gap).room });
      }
    }
  }
}, RIDES_LOOP_MS);

const off = (n: number): string => n.toFixed(2);
const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });
/** How far a word's ink stands out of its room, in px: over nothing, inside. */
const out = (j: Judged): number => Math.max(j.room.x - j.ink.x, right(j.ink) - right(j.room));

describe('the words of the strip under the hand stand inside the room of their plates (O571 (3))', () => {
  it('the files of the hand and of the Banish prompt are read in the four windows at the three Text sizes, with the health\'s figure in most, and the longest figure is longer than the carried one', () => {
    for (const screen of SCREENS) for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(carried(screen).some((c) => c.family === family && c.size === size), `${screen} ${family}${size}`).toBe(true);
    expect(withHealth).toBeGreaterThan(files / 2);
    for (const when of WHENS) expect(judged.filter((j) => j.when === when && j.key === HEALTH).length, when).toBe(withHealth);
    const one = (when: string): Judged => judged.find((j) => j.when === when && j.key === HEALTH)!;
    expect(one(WHENS[2]).word.length).toBeGreaterThan(one(WHENS[0]).word.length);
  });

  for (const when of WHENS) {
    it(`THE HEALTH'S FIGURE, ${when}: its ink begins and ends inside the room between the plate over the bar's head and the bar's painted end, to a device pixel`, () => {
      const faults = judged.filter((j) => j.when === when && j.key === HEALTH && out(j) > ACROSS_PX + HAIR_PX)
        .map((j) => `${j.file}: "${j.word}" (${off(j.ink.x)} to ${off(right(j.ink))}) stands ${off(out(j))} px out of its room (${off(j.room.x)} to ${off(right(j.room))})`);
      expect(told(faults)).toEqual(told([]));
    });
  }

  it('EVERY WORD OF THE STRIP, as carried and on the first hand of a first ride: its ink begins and ends inside its room, to a device pixel', () => {
    const faults = judged.filter((j) => j.when !== WHENS[2] && out(j) > ACROSS_PX + HAIR_PX)
      .map((j) => `${j.file} ${j.when}: "${j.word}" (${off(j.ink.x)} to ${off(right(j.ink))}) stands ${off(out(j))} px out of its room (${off(j.room.x)} to ${off(right(j.room))})`);
    expect(told(faults)).toEqual(told([]));
  });

  it('EVERY WORD OF THE STRIP, as carried and on the first hand of a first ride: the middle of its ink stands at the middle of its room, to a device pixel', () => {
    const faults = judged.filter((j) => j.when !== WHENS[2] && Math.abs(midX(j.ink) - midX(j.room)) > ACROSS_PX + HAIR_PX)
      .map((j) => `${j.file} ${j.when}: "${j.word}" stands ${off(midX(j.ink) - midX(j.room))} px right of the middle of its room (${off(j.room.x)} to ${off(right(j.room))})`);
    expect(told(faults)).toEqual(told([]));
  });

  it('printed: by window, the least room left at each side of the health\'s figure, as carried and at the longest health', () => {
    for (const family of FAMILIES) for (const when of [WHENS[0], WHENS[2]]) {
      const of = judged.filter((j) => j.family === family && j.when === when && j.key === HEALTH);
      const least = of.reduce((a, b) => (out(b) > out(a) ? b : a));
      console.log(`ROW ${family} ${when} | ${of.length} files | "${least.word}": ink ${off(least.ink.x)} to ${off(right(least.ink))} px in the room ${off(least.room.x)} to ${off(right(least.room))} px (${least.file}): ${off(-out(least))} px clear at the nearer side`);
    }
    expect(judged.length).toBeGreaterThan(files);
  });
});
