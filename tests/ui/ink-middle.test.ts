// A WORD IN THE MIDDLE OF ITS PLATE STANDS THERE BY ITS INK (the lead's ruling of Dec 5, 2026, 11:52 PM MT, on
// Brandon's word of 9:31 PM after playing, "pretty much everything is misaligned inside of its container"):
// "(1) UP AND DOWN: one rule [...]: the composer marks every one-line word that stands in the middle of its box
// and the painter sets it by its ink (the strip's inkPlace, the capitals' height). Red first: one test over the
// carried files of the 13 folders that holds the ink within half a point of the plate's middle up and down, with
// the classes it does not judge named in it (panels, cards and lists, rows out of sight, the dashes). (2) ACROSS:
// the stat plates cured in the same child (label and figure in the middle of the room right of the icon)".
// WHAT IS READ: every carried file of the thirteen folders of the interface of a ride, in the four windows at
// every Text size, as carried (the record's own values).
// WHAT IS JUDGED: a word drawn on one line, set in the middle of its box, whose box stands in the middle, up and
// down, of a part drawn under it (its plate: a button, a pill, a tab, a key's cap, a strip, a bar's track).
// WHAT IS NOT, each class counted by its name below (`NOT_JUDGED`).
// HOW THE INK IS READ (Node has no canvas): as tests/ui/strip-centred.test.ts reads it: the composer's own item,
// the painter's own sums of where a word's canvas is put (src/ui/paint.ts `lineBox`, `wordPlace`;
// src/ui/strip-words.ts `inkPlace`, `inkRow` for a word the composer marks), the widths of the game's table and
// the ink of the face (src/ui/face-ink.json). The drawn pixels themselves are read on the built page by a probe.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { iconWidth, wordsRoom } from '../../src/ui/beside';
import type { Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, clearOf, rowOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import { capsOf, inkPlace, inkRow, TAIL_LIFT_MOST_PX, wordInk } from '../../src/ui/strip-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { bottom, composed, linesOf, ready, right, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file of thirteen folders is read and composed. */
const INK_MS = 480_000;
/** The folders of the interface of a ride (the lead's row of Dec 5, 2026, 10:20 PM MT). */
const FOLDERS = ['hud', 'boss_bar', 'boss_warning', 'teach_captions', 'level_up', 'victory', 'defeat', 'revive_prompt', 'post_revive', 'leave_prompt', 'found_banner', 'chest', 'pause'];
/** The two screens whose stats stand on plates with an icon, and the part of such a plate. */
const STAT_FOLDERS = ['victory', 'defeat'];
const STAT_PLATE = 'plate.stat';
/** Half a point: what the middle of a word's ink may stand off the middle of its plate (the ruling's own measure). */
const HALF_PT = 0.5;
/** A quarter of a point: a box cut on half points stands in the middle of its plate to this. */
const QUARTER_PT = 0.25;
/** Half a pixel: the painter puts a word's canvas on a whole pixel, so the middle of its ink is within this of its box's. */
const HALF_PX = 0.5;
/** What a sum of the table's rounded lengths may add, in px: far under a pixel. */
const HAIR_PX = 0.01;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const HALF = 2;

/** The classes of words this test does not judge, by name. */
const NOT_JUDGED = {
  unseen: 'rows out of sight: a word its state hides, or one the composer does not lay as carried',
  dash: 'the dashes: a word with no letter and no figure has no capital to measure',
  lines: 'a word on more lines than one',
  edge: 'a word set at the top or the foot of its box',
  top: 'a word under its own icon (the two are placed as one group)',
  bare: 'a word with nothing drawn under it',
  panel: 'panels, cards and lists: a word whose box stands in the middle of nothing drawn under it, or in the middle of a part with a nearer part inside it, under the word, whose middle is not the word\'s',
  seat: 'a title in the band of its header plate (the ruling\'s (3): no move)',
  unmeasured: 'a word the tables hold no measure of (none: the first test holds it at none)',
} as const;
type Class = keyof typeof NOT_JUDGED;

type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
const face = ink as unknown as { rise: number; fall: number };
const midX = (r: Rect): number => r.x + r.width / HALF;
const midY = (r: Rect): number => r.y + r.height / HALF;
const holds = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= right(r) && y >= r.y && y <= bottom(r);

interface Read { file: string; text: string; plate: string; unit: number; offY: number; lift: number }
interface Pair { file: string; text: string; unit: number; offX: number }
const read: Read[] = [];
const pairs: Pair[] = [];
/** The marked words set in the middle across, each alone in its box. */
const solo: Pair[] = [];
/** The same of every other folder of the carried files: the screens outside a ride. */
const others: Pair[] = [];
/** The files that lay a stat's plate inside another element (the list that scrolls). */
const deep = new Set<string>();
const left: Record<Class, number> = { unseen: 0, dash: 0, lines: 0, edge: 0, top: 0, bare: 0, panel: 0, seat: 0, unmeasured: 0 };
const seen = new Set<string>();

/**
 * Where the ink of a one-line word is drawn, in device px, by the painter's own sums: up and down, the height of
 * its capitals over its baseline (`y`, `height`); across, the ink of its first letter to the ink of its last
 * (`x`, `width`), null where the face's table does not tell the sides of one of the two. Null where no table
 * holds a measure of the word.
 */
function inkDrawn(item: Word, el: LayoutElement): { y: number; height: number; across: { x: number; width: number } | null } | null {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const of = wordInk(item.text, item.sizePx, item.weight);
  const caps = capsOf(item.sizePx, item.weight);
  if (measure === null || caps === null || item.unit === undefined) return null;
  const spacing = (item.tracking ?? 0) * item.sizePx;
  const advance = measure(item.text, item.sizePx);
  // The canvas tells the GREATER of a word's advance and the width of its ink (PixiJS `CanvasTextMetrics._measureText`;
  // MEASURED Dec 8, 2026 in the build's browser, "Off" of the heaviest weight at 64 px: advance 95.6 px, ink 98.8 px):
  // a word whose last letter's ink hangs past its advance, further than its first letter's margin, is told by its ink.
  const letters = advance + (of === null ? 0 : Math.max(0, -(of.left + of.right)));
  // Beside an icon the words are fitted in the room the icon and its gap leave (src/ui/paint.ts `beside`).
  const room = item.icon === undefined ? item.rect : wordsRoom(item.rect, { width: iconWidth(COMMITTED, item.icon.piece, item.icon.h), height: item.icon.h, gap: item.icon.gap, side: item.icon.side });
  const fit = Math.min(1, room.width > 0 ? room.width / Math.max(1, letters) : 1);
  const line = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit });
  const row = box.top + (box.base ?? 0);
  const byInk = item.ink === true && of !== null;
  const placed = byInk ? inkPlace(room, of, letters - spacing, row, fit) : paint.wordPlace(room, item.align, item.valign, letters * fit, box, fit);
  // Up and down: a word the composer marks is set by its capitals in its own box; a word beside its icon is else laid by its line in the middle of the box, on a whole pixel.
  const y = byInk ? placed.y
    : item.caps === true ? inkRow(item.rect, caps, row, fit)
    : item.icon !== undefined ? Math.round(item.rect.y + (item.rect.height - box.height * fit) / HALF - box.top * fit)
    : placed.y;
  const base = y + Math.round(row) * fit;
  // Across: the painter's own sum of where a word alone is put (src/ui/paint.ts `wordSpot`).
  const spot = paint.wordSpot({ ...item, rect: room }, item.text, letters, spacing, box, fit, true, false);
  return { y: base - caps * fit, height: caps * fit, across: of === null || item.icon !== undefined ? null : { x: spot.x + of.left * fit, width: (advance - spacing - of.left - of.right) * fit } };
}

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  for (const folder of FOLDERS) {
    const at = new URL(`../../src/ui/layouts/${folder}/`, import.meta.url);
    for (const name of readdirSync(at).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, at), 'utf8')) as LayoutFile;
      const items: Item[] = composed(file);
      seen.add(`${file.shape}@${file.text_scale ?? 1}`);
      const flat: LayoutElement[] = [];
      const walk = (es: readonly LayoutElement[]): void => { for (const e of es) { flat.push(e); const kids = (e as { children?: LayoutElement[] }).children; if (Array.isArray(kids)) walk(kids); } };
      walk(file.elements);
      const used = new Set<number>();
      const across = new Map<number, { x: number; width: number }>();
      const where = new Map<LayoutElement, number>();
      for (const el of flat) {
        const literal = (el as { text?: unknown }).text;
        if (el.text_key === undefined && typeof literal !== 'string') continue;
        if (el.hidden === true) { left.unseen += 1; continue; }
        const text = el.text_key !== undefined ? words(el.text_key, el.vars) : String(literal);
        const k = items.findIndex((item, i) => !used.has(i) && item.kind === 'text' && (item.text === text || item.text === text.toUpperCase()));
        if (k < 0) { left.unseen += 1; continue; }
        used.add(k);
        where.set(el, k);
        const item = items[k] as Word;
        let lines: string[];
        try { lines = linesOf(item, el, file); } catch { lines = [item.text]; }
        if (lines.length > 1) { left.lines += 1; continue; }
        const drawn = inkDrawn(item, el);
        if (drawn === null) { left.unmeasured += 1; continue; }
        if (drawn.across !== null) across.set(k, drawn.across);
        // A word the composer marks, set in the middle across, with no icon beside it: its ink against its own box.
        if (drawn.across !== null && item.caps === true && item.align === 'center') solo.push({ file: `${folder}/${name}`, text: item.text, unit: item.unit!, offX: drawn.across.x + drawn.across.width / HALF - midX(item.rect) });
        if (!/[\p{L}\p{N}]/u.test(item.text)) { left.dash += 1; continue; }
        if (item.valign !== 'middle') { left.edge += 1; continue; }
        if (item.icon?.side === 'top') { left.top += 1; continue; }
        // The plate: of the parts drawn under the word that hold its middle, the one whose own middle, up and down, the
        // word's box shares most nearly (a figure on a bar stands on the bar's track and on its fill: the track is its plate).
        const unit = item.unit!;
        const mid = { x: midX(item.rect), y: midY(item.rect) };
        let under = -1;
        let on = -1;
        for (let i = 0; i < k; i += 1) {
          const it = items[i]!;
          if (it.kind === 'text' || (it.piece === undefined && it.fill === null) || !holds(it.rect, mid.x, mid.y)) continue;
          under = i;
          const off = Math.abs(midY(it.rect) - mid.y);
          if (off <= QUARTER_PT * unit + HAIR_PX && (on < 0 || off <= Math.abs(midY(items[on]!.rect) - mid.y))) on = i;
        }
        if (under < 0) { left.bare += 1; continue; }
        const below = items[under]!;
        if (below.kind !== 'text' && below.piece !== undefined && rowOf(COMMITTED, below.piece)?.row.seat !== undefined) { left.seat += 1; continue; }
        if (on < 0) { left.panel += 1; continue; }
        // THE NEAREST PART UNDER THE WORD IS WHAT IT STANDS ON, as the composer reads it (src/ui/strip-words.ts
        // `capsOnPlates`). Where that part lies inside the one whose middle the word shares and does not share the
        // word's middle itself, the word stands on the nearer part, off its middle (a stat's figure under its label,
        // a quarter point from the middle of the panel far under it), and the farther part is no plate of it. A
        // bar's figure stays judged: its track and its fill share one middle.
        if (under !== on) {
          const [near, far] = [items[under]!.rect, items[on]!.rect];
          const inside = near.x >= far.x - HAIR_PX && right(near) <= right(far) + HAIR_PX && near.y >= far.y - HAIR_PX && bottom(near) <= bottom(far) + HAIR_PX;
          if (inside && Math.abs(midY(near) - mid.y) > QUARTER_PT * unit + HAIR_PX) { left.panel += 1; continue; }
        }
        const plate = items[on]!;
        const part = plate.kind !== 'text' && plate.piece !== undefined ? plate.piece.part : plate.kind;
        read.push({ file: `${folder}/${name}`, text: item.text, plate: part, unit, offY: drawn.y + drawn.height / HALF - midY(plate.rect), lift: item.lift ?? 0 });
      }
      if (!STAT_FOLDERS.includes(folder)) continue;
      // A stat's plate holds its icon, its rule, then its label and its figure. The room right of the icon: from the last thing drawn before the words to the plate's inner right edge.
      // AT ANY DEPTH: where the results do not fit their window the files lay the stats' plates inside the list that scrolls (seven files at Text 125 and 150 on the phones).
      for (const el of flat) {
        const kids = (el as { children?: LayoutElement[] }).children ?? [];
        if (el.part !== STAT_PLATE || !kids.some((kid) => kid.icon !== undefined && kid.text_key === undefined && (kid as { text?: unknown }).text === undefined)) continue;
        const mine = kids.map((kid) => where.get(kid)).filter((k): k is number => k !== undefined && across.has(k));
        if (mine.length === 0) continue;
        if (!file.elements.includes(el)) deep.add(`${folder}/${name}`);
        const first = Math.min(...mine);
        const centre = { x: midX(items[first]!.rect), y: midY(items[first]!.rect) };
        let p = -1;
        for (let i = 0; i < first; i += 1) { const it = items[i]!; if (it.kind !== 'text' && it.piece?.part === STAT_PLATE && holds(it.rect, centre.x, centre.y)) p = i; }
        const plate = items[p];
        const clear = plate !== undefined && plate.kind !== 'text' ? clearOf(COMMITTED, plate.piece, plate.rect) : null;
        if (plate === undefined || clear === null || clear.kind !== 'plate') throw new Error(`${folder}/${name}: ${el.name}: no plate with inner edges under its words`);
        const from = Math.min(...mine.map((k) => across.get(k)!.x));
        const to = Math.max(...mine.map((k) => across.get(k)!.x + across.get(k)!.width));
        let start = plate.rect.x + clear.left;
        for (let i = p + 1; i < first; i += 1) {
          const it = items[i]!;
          if (it.kind !== 'text' && holds(plate.rect, midX(it.rect), midY(it.rect)) && right(it.rect) <= from + HAIR_PX) start = Math.max(start, right(it.rect));
        }
        const end = right(plate.rect) - clear.right;
        pairs.push({ file: `${folder}/${name}`, text: mine.map((k) => (items[k] as Word).text).join(' '), unit: (items[first] as Word).unit!, offX: (from + to) / HALF - (start + end) / HALF });
      }
    }
  }
  // ACROSS, EVERY OTHER FOLDER OF THE CARRIED FILES: the rule of the lead of Dec 8, 2026, 10:46 PM MT is whole ("every
  // one-line word the composer marks is set across by its ink"), so the words of every screen are read, not the
  // thirteen folders of a ride alone. Only the across is asked of them here.
  for (const folder of readdirSync(new URL('../../src/ui/layouts/', import.meta.url), { withFileTypes: true }).filter((d) => d.isDirectory() && !FOLDERS.includes(d.name)).map((d) => d.name).sort()) {
    const at = new URL(`../../src/ui/layouts/${folder}/`, import.meta.url);
    for (const name of readdirSync(at).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, at), 'utf8')) as LayoutFile;
      const items: Item[] = composed(file);
      const used = new Set<number>();
      const walk = (es: readonly LayoutElement[]): void => {
        for (const el of es) {
          const literal = (el as { text?: unknown }).text;
          if ((el.text_key !== undefined || typeof literal === 'string') && el.hidden !== true) {
            const text = el.text_key !== undefined ? words(el.text_key, el.vars) : String(literal);
            const k = items.findIndex((item, i) => !used.has(i) && item.kind === 'text' && (item.text === text || item.text === text.toUpperCase()));
            if (k >= 0) {
              used.add(k);
              const item = items[k] as Word;
              let lines: string[];
              try { lines = linesOf(item, el, file); } catch { lines = [item.text]; }
              const drawn = lines.length > 1 ? null : inkDrawn(item, el);
              if (drawn !== null && drawn.across !== null && item.caps === true && item.align === 'center') others.push({ file: `${folder}/${name}`, text: item.text, unit: item.unit!, offX: drawn.across.x + drawn.across.width / HALF - midX(item.rect) });
            }
          }
          const kids = (el as { children?: LayoutElement[] }).children;
          if (Array.isArray(kids)) walk(kids);
        }
      };
      walk(file.elements);
    }
  }
}, INK_MS);

const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });
const pt = (px: number, unit: number): string => `${(px / unit).toFixed(2)} pt`;

describe('a word in the middle of its plate stands there by its ink', () => {
  it('words on plates are read in every window at every Text size, and what is not judged is counted by its class', () => {
    expect([...seen].sort()).toEqual(FAMILIES.flatMap((family) => textScales().map((scale) => `${family}@${scale}`)).sort());
    expect(read.length).toBeGreaterThan(FOLDERS.length * seen.size);
    expect(pairs.length).toBeGreaterThan(STAT_FOLDERS.length * seen.size);
    expect(Object.keys(left).sort()).toEqual(Object.keys(NOT_JUDGED).sort());
    // The tables hold a measure of every word that stands on one line.
    expect(left.unmeasured).toBe(0);
  }, INK_MS);

  // LAID (the lead's order of Dec 7, 2026, 1:00 PM MT, and his rulings (A) and (B) of 1:05 PM MT; before it the
  // clause stood as an expected fail: 758 of 5,140 words off on the base 4b557790): the composer marks every word
  // of one line that stands on a plate (src/ui/strip-words.ts `capsOnPlates`; tests/ui/words-by-capitals.test.ts),
  // so its capitals' middle is the middle of its box. A WORD LIFTED FOR ITS TAIL is read where it is drawn, its
  // lift taken off: it is drawn above the middle by its lift, and that by no more than the cap (ruling (B): "the
  // lift for a tail is capped at 2 px"; the cap is read by name, and held word by word in tests/ui/caps-on-plates.test.ts).
  it('up and down: the middle of the capitals\' height of a one-line word is within half a point of the middle of its plate; a word lifted for its tail is drawn above the middle by no more than the cap of ruling (B) and that half point', () => {
    const faults = read.filter((r) => Math.abs(r.offY) > HALF_PT * r.unit + HAIR_PX).sort((a, b) => Math.abs(b.offY / b.unit) - Math.abs(a.offY / a.unit))
      .map((r) => `${r.file}: "${r.text}" on ${r.plate}: ${pt(r.offY, r.unit)} off the middle`);
    const lifted = read.filter((r) => r.lift > 0);
    const most = Math.max(0, ...lifted.map((r) => r.lift));
    console.log(`ink-middle: ${read.length} words of one line read on a plate, ${faults.length} off the middle before their lift; ${lifted.length} of them lifted for a tail, the most ${most} px, drawn that much above the middle`);
    expect(told(faults)).toEqual(told([]));
    const high = lifted.filter((r) => r.lift - r.offY > TAIL_LIFT_MOST_PX + HALF_PT * r.unit + HAIR_PX).map((r) => `${r.file}: "${r.text}" on ${r.plate}: lifted ${r.lift} px, drawn ${(r.lift - r.offY).toFixed(2)} px above the middle`);
    expect(told(high)).toEqual(told([]));
  }, INK_MS);

  it('across: on a stat\'s plate the label and the figure stand, as one, in the middle of the room right of the icon, within half a point', () => {
    expect(deep.size).toBeGreaterThan(0);
    expect(pairs.some((r) => deep.has(r.file))).toBe(true);
    const faults = pairs.filter((r) => Math.abs(r.offX) > HALF_PT * r.unit + HAIR_PX).sort((a, b) => Math.abs(b.offX / b.unit) - Math.abs(a.offX / a.unit))
      .map((r) => `${r.file}: "${r.text}": ${pt(r.offX, r.unit)} off the middle`);
    expect(told(faults)).toEqual(told([]));
  }, INK_MS);

  // ACROSS, THE TWIN OF THE CAPITALS (the rule of Dec 7, 2026, 1:00 PM MT: "up and down and across"): the painter set a
  // marked word across by its letters, the letter spacing after its last letter counted, so its ink stood left of the
  // middle of its box, the more the larger the word (MEASURED on the built page Dec 8, 2026: 2.5 px, the gold button's
  // word of Title and Credits on the upright phone). A word's box is the room the composer gives it (`capRooms`).
  it('across: the middle of the ink of a marked one-line word, set in the middle with no icon beside it, is within half a pixel of the middle of its box', () => {
    expect(solo.length).toBeGreaterThan(FOLDERS.length * seen.size);
    const faults = solo.filter((r) => Math.abs(r.offX) > HALF_PX + HAIR_PX).sort((a, b) => Math.abs(b.offX) - Math.abs(a.offX))
      .map((r) => `${r.file}: "${r.text}": ${r.offX.toFixed(2)} px off the middle`);
    console.log(`ink-middle: ${solo.length} marked words of one line set in the middle across, ${faults.length} with the ink's middle more than half a pixel off their box's`);
    expect(told(faults)).toEqual(told([]));
  }, INK_MS);

  it('across, on every other screen: the same of every marked one-line word of the carried files outside the thirteen folders', () => {
    expect(new Set(others.map((r) => r.file.split('/')[0])).size).toBeGreaterThan(FOLDERS.length);
    expect(others.length).toBeGreaterThan(solo.length);
    const faults = others.filter((r) => Math.abs(r.offX) > HALF_PX + HAIR_PX).sort((a, b) => Math.abs(b.offX) - Math.abs(a.offX))
      .map((r) => `${r.file}: "${r.text}": ${r.offX.toFixed(2)} px off the middle`);
    console.log(`ink-middle: ${others.length} marked words of one line set in the middle across on the screens outside a ride, ${faults.length} with the ink's middle more than half a pixel off their box's`);
    expect(told(faults)).toEqual(told([]));
  }, INK_MS);
});
