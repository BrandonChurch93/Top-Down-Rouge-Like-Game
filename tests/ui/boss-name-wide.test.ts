// A BOSS'S NAME AND ITS PLATE: THE PLATE RUNS WITH THE NAME (the lead's ruling of Dec 6, 2026, 5:41 PM MT on the
// third screens helper's pick: "the plate as wide as the name and the margin of the carry, never wider than the bar;
// a wider name on two lines on a bar-wide plate, the bar and its floor moved down one line; the one name on the
// three wide windows on two lines too (one rule everywhere)"; his rule of a word in its box of 1:50 AM MT, point 4:
// "No ink on a border: a name too long for its plate goes to a smaller size down to the kit's least size or to a
// plate made for two lines, never over the rim"; the seventh reader's row 389, the longest stronger form's name on
// the computer 21 px past each end of its plate).
// The files lay the plate for their sample's name and the game writes every boss's name on it: a longer name ran
// over the plate's ends, and on the windows whose word box holds two lines it broke onto two over a plate one line high.
// THE LEAD'S ORDER of Dec 7, 2026, 10:39 AM MT (on G3's count of the names the upright phone sets on two lines under
// a block that then ends under the top HUD strip, tests/ui/bar-in-strip.test.ts): "a boss name too wide for its
// plate is set smaller on ONE line, down to the floor of the text size and no further [...] The names that stay on
// two lines on the upright phone go to Brandon in the status as they are; nothing is cut from a name." So the two
// lines of 5:41 PM are kept for the names alone that one line at the floor does not hold.
// WHAT IS READ: every carried layout file that lays the name's plate (src/ui/tail-plates.json `names`: the plate
// and the beginning of the parts of the bar it stands on), composed in its own window with every name the game can
// write there (every fight of every level of src/data: its shown name; on a file whose key sets words before the
// name, the card of every stronger form), at every Text size the carry holds. No name, size, part or key is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import rules from '../../src/data/ui/rules.json';
import { buildData, levelId } from '../../src/sim/contract/index';
import { fightName } from '../../src/ui/binders/boss_warning';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import clears from '../../src/ui/name-plates.json';
import { LINE_HEIGHT, lineMeasure } from '../../src/ui/own-words';
import edges from '../../src/ui/part-edges.json';
import { baseUnder, capsOf, deepTail, litRows, tailOf, TAIL_LIFT_MOST_PX, wordInk } from '../../src/ui/strip-words';
import ink from '../../src/ui/face-ink.json';
import tailPlates from '../../src/ui/tail-plates.json';
import { sizeAt } from '../../src/ui/text-size';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { composed, ready, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const WIDE_MS = 480_000;
const HALF = 2;
/** The carry lays its boxes on half units. */
const GRID = 1 / HALF;
/** What two drawn places may differ by, in px: a sum's rounding, far under a pixel. */
const SUM_PX = 0.01;
/** What a sum of the file's units may be off by before it is taken up to the half unit: far under any unit. */
const SUM = 1e-6;
/** What a word laid on whole pixels may stand from a reckoned place, in px. */
const WHOLE_PX = 1;
/** The tenths the table of the carry's clear room is written in. */
const TENTHS = 10;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
/** The name's plate, and the beginning of the parts of the bar it stands on. */
const NAME_BARS = (tailPlates as unknown as { names: Record<string, string> }).names;
/** By plate, then window: the room the carry keeps clear between a name's end and the plate's inner rim, at each end, in the file's units. */
const CLEAR = (clears as unknown as { clear: Record<string, Record<string, number>> }).clear;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number]; flat_ends?: [number, number] }> }).parts;
const LINE = ink as unknown as { rise: number; fall: number };
/** By family: the floor of text, in the file's units (src/data/ui/rules.json `shapes.<family>.text_min`; LR125, the text floor; LR515 (g), the smallest text promised on a touch window). */
const FLOORS = rules.shapes as unknown as Record<string, { text_min: number }>;
/** The clear rows a tail keeps over the last row of the lit flat face (the lead's ruling of Dec 6, 2026, 4:09 AM MT). */
const TAIL_CLEAR = 2;
/** How high a line may stand at the most, in rows: half of the rows under its baseline less the rows over its capitals (the lead's ruling: "it may stand 2.5 high at the most; 3.0 and more is a fault"). */
const HIGH_MOST = 2.5;

const right = (r: Rect): number => r.x + r.width;
const foot = (r: Rect): number => r.y + r.height;
const mid = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });
const on = (r: Rect, at: { x: number; y: number }): boolean => at.x >= r.x && at.x <= right(r) && at.y >= r.y && at.y <= foot(r);

interface Laid {
  file: string; shape: string; name: string;
  /** Whether the name is the file's own sample. */
  sample: boolean;
  lines: number; fit: number;
  /** In px: the plate, the bar, the first and the last ink of the name's lines, the plate's inner rims, the first line's capitals' top and the last line's baseline, the lit flat face's top and foot. */
  plate: Rect; bar: Rect; inkLeft: number; inkRight: number; rimLeft: number; rimRight: number; inkTop: number; inkFoot: number; faceTop: number; faceFoot: number;
  /** The name's width on one line at its full size, in px; a unit of the file in px; a line of the name in the file's units. */
  wide: number; unit: number; line: number;
  /** Against the file composed with its own sample, item by item: how far down the bar stands, the moves of the items in the bar's columns under the plate, and how many others moved. */
  barDown: number; under: number[]; others: number;
  /** Whether the carry pins everything in the bar's columns under the plate as it pins the plate. */
  pinned: boolean;
  /** A part with no room under it hangs under the bar (src/ui/tail-plates.json `hung`: the gate's clock under a Runner's bar): pinned as the plate, in the bar's columns, its top no higher than the bar's foot. */
  hangs: boolean;
  /** In px: the size the name is drawn at, the size its file sets it at, the family's floor of text. */
  drawnPx: number; fullPx: number; floorPx: number;
  /** In px, as the carried file lays them: how high its plate is, and how far under its plate's top its bar begins. */
  carriedHigh: number; carriedBar: number;
  /** The name's weight; in px the middle of its box up and down; whether the composer sets it by its capitals, and how far it lifts it. */
  weight: number; boxMid: number; marked: boolean; lift: number;
}
const laid: Laid[] = [];
/** By window: the clear room of every carried plate of one line, at each end, in the file's units, with its file. */
const carried = new Map<string, { file: string; clear: number; wide: number; plate: number; ends: number }[]>();
let files = 0;
let naming = 0;

const boxed = (el: LayoutElement): el is LayoutElement & { box: [number, number, number, number] } => el.box !== undefined && el.hidden !== true;
/** The plate, its one word and its bar in a carried file, null where the file lays none. */
function partsOf(file: LayoutFile): { plate: LayoutElement & { box: number[] }; word: LayoutElement & { box: number[] }; bar: LayoutElement & { box: number[] } } | null {
  const at = file.elements.findIndex((el) => el.part !== undefined && NAME_BARS[el.part] !== undefined && boxed(el));
  if (at < 0) return null;
  const plate = file.elements[at]! as LayoutElement & { box: [number, number, number, number] };
  const said = file.elements.slice(at + 1).filter((el) => boxed(el) && el.size !== undefined && el.text_key !== undefined
    && on({ x: plate.box[0], y: plate.box[1], width: plate.box[2], height: plate.box[3] }, { x: el.box[0] + el.box[2] / HALF, y: el.box[1] + el.box[3] / HALF }));
  const bars = file.elements.filter((el) => boxed(el) && el.part?.startsWith(NAME_BARS[plate.part!]!) === true).sort((a, b) => b.box![2]! - a.box![2]!);
  if (said.length !== 1 || bars.length === 0) return null;
  return { plate, word: said[0]! as LayoutElement & { box: number[] }, bar: bars[0]! as LayoutElement & { box: number[] } };
}

/** The plate, the name and the bar among a composed file's items. */
function drawn(items: Item[], part: string): { plate: Item & { kind: 'rect' }; word: Word; bar: Item; plateAt: number; wordAt: number } {
  const plateAt = items.findIndex((it) => it.kind !== 'text' && it.piece?.part === part);
  const plate = items[plateAt]! as Item & { kind: 'rect' };
  const wordAt = items.findIndex((it, n) => n > plateAt && it.kind === 'text' && on(plate.rect, mid(it.rect)));
  const bar = items.filter((it) => it.kind !== 'text' && it.piece?.part.startsWith(NAME_BARS[part]!) === true).sort((a, b) => b.rect.width - a.rect.width)[0]!;
  return { plate, word: items[wordAt]! as Word, bar, plateAt, wordAt };
}

beforeAll(async () => {
  await ready();
  // Every name the game can write: the shown name of every fight, and the cards of the stronger forms.
  const data = buildData();
  const shown = new Set<string>();
  const cards = new Set<string>();
  for (const land of levels) {
    for (const row of land.levels) {
      for (const fight of data.level(levelId({ land: land.number, level: row.level })).fights) {
        shown.add(fightName(fight, land.number));
        if (fight.row.strongerForm === true) cards.add(fight.card);
      }
    }
  }
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (!Object.keys(NAME_BARS).some((part) => text.includes(`"${part}"`))) continue;
      naming += 1;
      const file = JSON.parse(text) as LayoutFile;
      const parts = partsOf(file);
      if (parts === null) continue;
      files += 1;
      const { plate, word, bar } = parts;
      const key = word.text_key!;
      const slot = Object.keys(word.vars ?? {});
      if (slot.length !== 1) throw new Error(`${screen}/${name}: the name's key takes ${slot.length} words`);
      // A key that sets words of its own before the name is fed the cards; a key that is the name alone, the shown names.
      const fed = words(key, { [slot[0]!]: '' }) !== '' ? [...cards] : [...shown];
      const measure = lineMeasure(word.style, (word as { weight?: number }).weight, word.tracking_em)!;
      const size = sizeAt(word, file);
      const line = size * Math.max(word.line_height ?? LINE_HEIGHT, 1);
      const edge = EDGES[plate.part!]!;
      const ends = (high: number): number => (edge.flat_ends![0] + edge.flat_ends![1]) * (high / edge.size[1]);
      const sampleSaid = words(key, word.vars);
      // The carry's own clear room: a plate of one line (lower than two lines of its name) about its sample.
      if (plate.box[3]! < line * HALF) {
        const of = carried.get(file.shape) ?? [];
        of.push({ file: `${screen}/${name}`, clear: (plate.box[2]! - measure(sampleSaid, size) - ends(plate.box[3]!)) / HALF, wide: measure(sampleSaid, size), plate: plate.box[2]!, ends: ends(plate.box[3]!) });
        carried.set(file.shape, of);
      }
      const fedNow = fed.map((n) => ({ n, said: words(key, { [slot[0]!]: n }) })).map((f) => ({ ...f, wide: measure(f.said, size) }));
      const ownItems = composed(file);
      const own = drawn(ownItems, plate.part!);
      for (const feed of [{ n: null as string | null, said: sampleSaid, wide: measure(sampleSaid, size) }, ...fedNow]) {
        const copy = feed.n === null ? file : { ...file, elements: file.elements.map((el) => (el === word ? { ...el, vars: { [slot[0]!]: feed.n! } } : el)) } as LayoutFile;
        const items = feed.n === null ? ownItems : composed(copy);
        const now = drawn(items, plate.part!);
        const unit = now.word.unit ?? 1;
        const sizePx = now.word.sizePx;
        const fit = now.word.fit ?? 1;
        const told = now.word.told ?? [now.word.text];
        const scale = now.plate.rect.height / edge.size[1];
        const middle = mid(now.word.rect).x;
        const inks = told.map((t) => {
          const w = measure(t, sizePx) * fit;
          const of = wordInk(t, sizePx * fit, now.word.weight) ?? { left: 0, right: 0, caps: 0 };
          return { left: middle - w / HALF + of.left, right: middle + w / HALF - of.right };
        });
        // Up and down, the lines as the painter lays them (src/ui/paint.ts `lineBox`): the block of the lines in the middle of the word's box, each line's baseline under its box's top by half the leading floored to a whole point and the face's rise in whole points.
        const linePx = sizePx * Math.max(now.word.lineHeight, 1);
        const under = baseUnder(linePx, { rise: Math.round((LINE.rise * sizePx) / unit), fall: Math.round((LINE.fall * sizePx) / unit), unit });
        const blockTop = mid(now.word.rect).y - (linePx * told.length) / HALF;
        const caps = capsOf(sizePx, now.word.weight) ?? 0;
        // Item by item against the file's own sample: what moved.
        const downs = items.map((it, i) => (ownItems[i] === undefined ? Number.NaN : it.rect.y - ownItems[i]!.rect.y));
        const inColumns = (r: Rect): boolean => r.x >= own.bar.rect.x - WHOLE_PX && right(r) <= right(own.bar.rect) + WHOLE_PX && mid(r).y > foot(own.plate.rect);
        const pin = plate.pin;
        laid.push({
          file: `${screen}/${name}`, shape: file.shape, name: feed.said, sample: feed.n === null, lines: told.length, fit,
          plate: now.plate.rect, bar: now.bar.rect,
          inkLeft: Math.min(...inks.map((k) => k.left)), inkRight: Math.max(...inks.map((k) => k.right)),
          rimLeft: now.plate.rect.x + edge.flat_ends![0] * scale, rimRight: right(now.plate.rect) - edge.flat_ends![1] * scale,
          inkTop: blockTop + under - caps, inkFoot: blockTop + linePx * (told.length - 1) + under,
          faceTop: now.plate.rect.y + edge.flat![0] * scale, faceFoot: foot(now.plate.rect) - edge.flat![1] * scale,
          wide: feed.wide * unit, unit, line,
          barDown: now.bar.rect.y - own.bar.rect.y,
          under: items.length !== ownItems.length ? [Number.NaN] : downs.filter((_, i) => i !== now.plateAt && i !== now.wordAt && inColumns(ownItems[i]!.rect)),
          others: items.length !== ownItems.length ? Number.NaN : downs.filter((d, i) => i !== now.plateAt && i !== now.wordAt && !inColumns(ownItems[i]!.rect) && Math.abs(d) > SUM_PX).length,
          pinned: file.elements.every((el) => !boxed(el) || el === plate || el === word || el.pin === pin
            || !(el.box[0] >= bar.box[0]! - SUM_PX && el.box[0] + el.box[2] <= bar.box[0]! + bar.box[2]! + SUM_PX && el.box[1] + el.box[3] / HALF > plate.box[1]! + plate.box[3]!)),
          drawnPx: sizePx * fit, fullPx: size * unit, floorPx: FLOORS[file.shape]!.text_min * unit,
          carriedHigh: plate.box[3]! * unit, carriedBar: (bar.box[1]! - plate.box[1]!) * unit,
          hangs: file.elements.some((el) => boxed(el) && el !== plate && el !== word && el.pin === pin && HUNG.some((head) => el.part?.startsWith(head) === true) && el.box[0] >= bar.box[0]! - SUM_PX && el.box[0] + el.box[2] <= bar.box[0]! + bar.box[2]! + SUM_PX && el.box[1] >= bar.box[1]! + bar.box[3]! - SUM_PX),
          weight: now.word.weight, boxMid: mid(now.word.rect).y, marked: (now.word as { caps?: boolean }).caps === true, lift: (now.word as { lift?: number }).lift ?? 0,
        });
      }
    }
  }
}, WIDE_MS);

const few = (rows: string[]): string[] => [`${rows.length} in all`, ...rows.slice(0, HALF * HALF * HALF)];
const px = (n: number): number => Math.round(n * TENTHS) / TENTHS;
/** The width the rule gives a name's plate of one line, in px: the name, the clear room at both ends and the plate's two ends inside its rims, up to the carry's half unit. */
function ruled(l: Laid, part: string, oneHigh: number): number {
  const edge = EDGES[part]!;
  const units = l.wide / l.unit + HALF * CLEAR[part]![l.shape]! + (edge.flat_ends![0] + edge.flat_ends![1]) * (oneHigh / l.unit / edge.size[1]);
  return Math.ceil(units / GRID - SUM) * GRID * l.unit;
}
const PART = Object.keys(NAME_BARS)[0]!;
/** The beginnings of the parts that hang under the name's bar with no room under them (src/ui/tail-plates.json `hung`). */
const HUNG = (tailPlates as unknown as { hung: Record<string, string[]> }).hung[PART] ?? [];
/** By window: the height of the plate of one line, in px (the lowest plate drawn there). */
const lowest = new Map<string, number>();
function oneHigh(shape: string): number {
  if (!lowest.has(shape)) lowest.set(shape, laid.reduce((least, l) => (l.shape === shape ? Math.min(least, l.plate.height) : least), Number.POSITIVE_INFINITY));
  return lowest.get(shape)!;
}
/** The room the bar's width leaves a name of one line, in px: the bar less the plate's two ends inside its rims at the height of the plate of one line and the carry's clear room at both ends. */
const room = (l: Laid): number => l.bar.width - (EDGES[PART]!.flat_ends![0] + EDGES[PART]!.flat_ends![1]) * (oneHigh(l.shape) / EDGES[PART]!.size[1]) - HALF * CLEAR[PART]![l.shape]! * l.unit;
/** The smallest size a name may be set at, in px: its file's size less whole steps of the carry's half unit, never under the family's floor of text. */
const leastPx = (l: Laid): number => l.fullPx - Math.max(0, Math.floor((l.fullPx - l.floorPx) / (GRID * l.unit) + SUM)) * GRID * l.unit;
/** THE LEAD'S RULING of Dec 7, 2026, 4:18 PM MT (the one case under a Runner's bar): "(a) [...] at 33 px, for that one name under a Runners bar: one plate, one line, nothing else of the block moves, no number of the layout or the strip moves; the clear room to the inner rims is given up for this one case and no other".
 *  By RULE: where a part with no room under it hangs under the bar (src/ui/tail-plates.json `hung`), a name that one line at the floor holds only WITHOUT the clear room stands so, between the plate's inner rims. */
const bare = (l: Laid): boolean => l.hangs && l.wide * (leastPx(l) / l.fullPx) > room(l) + SUM_PX && l.wide * (leastPx(l) / l.fullPx) <= room(l) + HALF * CLEAR[PART]![l.shape]! * l.unit + SUM_PX;
/** A name as it is drawn: its width on one line at the size it is drawn at. */
const drawnWide = (l: Laid): Laid => ({ ...l, wide: l.wide * (l.drawnPx / l.fullPx) });
const told = (l: Laid): string => `${l.file} ${l.name}: ${l.lines} lines at ${px(l.drawnPx)} px of ${px(l.fullPx)} (floor ${px(l.floorPx)}), ${px(l.wide)} wide at its full size in ${px(room(l))}, plate ${px(l.plate.x)} ${px(l.plate.width)} by ${px(l.plate.height)}, bar ${px(l.bar.x)} ${px(l.bar.width)}, a plate of one line ${px(oneHigh(l.shape))}`;

describe('a boss\'s name and its plate: the plate runs with the name; a name too wide for the bar is set smaller on one line, and on two lines only where the floor of text does not hold it', () => {
  it('the table of the clear room is the carry\'s: by window the least room a carried plate of one line keeps between its sample\'s end and its inner rim, and every such plate is the rule\'s width to half a unit', () => {
    expect(files).toBeGreaterThan(0);
    expect(files, 'every carried file that names the plate is taken').toBe(naming);
    const table = Object.fromEntries([...carried].sort(([a], [b]) => a.localeCompare(b)).map(([shape, of]) => [shape, Math.floor(Math.min(...of.map((c) => c.clear)) * TENTHS + SUM_PX) / TENTHS]));
    console.log(`boss-name-wide: the carry's clear room at each end, by window: ${JSON.stringify(table)}; from ${[...carried.values()].reduce((n, of) => n + of.length, 0)} carried plates of one line in ${files} files`);
    expect(CLEAR[PART]).toEqual(table);
    const off = [...carried].flatMap(([shape, of]) => of.filter((c) => Math.abs(Math.ceil((c.wide + HALF * table[shape]! + c.ends) / GRID - SUM) * GRID - c.plate) > GRID + SUM_PX).map((c) => `${c.file}: the carry's ${c.plate}, the rule's ${px(c.wide + HALF * table[shape]! + c.ends)}`));
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  it('no letter of a name stands past the inner rims of its plate, and every name is drawn at the size it is set at, never squeezed', () => {
    expect(laid.length).toBeGreaterThan(files);
    const worst = laid.reduce((a, b) => (Math.max(b.rimLeft - b.inkLeft, b.inkRight - b.rimRight) > Math.max(a.rimLeft - a.inkLeft, a.inkRight - a.rimRight) ? b : a));
    console.log(`boss-name-wide: ${laid.length} names laid in ${files} files; the farthest past an inner rim: ${px(Math.max(worst.rimLeft - worst.inkLeft, worst.inkRight - worst.rimRight))} px, ${worst.name} in ${worst.file}`);
    const off = laid.filter((l) => l.inkLeft < l.rimLeft - SUM_PX || l.inkRight > l.rimRight + SUM_PX || l.fit < 1).map((l) => `${l.file} ${l.name}: ink ${px(l.inkLeft)} to ${px(l.inkRight)}, rims ${px(l.rimLeft)} and ${px(l.rimRight)}, drawn at ${px(l.fit)} of its size`);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  it('a name the bar\'s width holds stands on one line on a plate as wide as the name and the carry\'s room, about the bar\'s middle', () => {
    const one = laid.filter((l) => ruled(l, PART, oneHigh(l.shape)) <= l.bar.width + SUM_PX);
    expect(one.length).toBeGreaterThan(0);
    const off = one.filter((l) => l.lines !== 1 || Math.abs(l.plate.width - ruled(l, PART, oneHigh(l.shape))) > SUM_PX || Math.abs(mid(l.plate).x - mid(l.bar).x) > GRID * l.unit / HALF + SUM_PX || Math.abs(l.plate.height - oneHigh(l.shape)) > SUM_PX)
      .map((l) => `${l.file} ${l.name}: ${l.lines} lines, plate ${px(l.plate.width)} by ${px(l.plate.height)} for ${px(ruled(l, PART, oneHigh(l.shape)))} by ${px(oneHigh(l.shape))}, its middle ${px(mid(l.plate).x - mid(l.bar).x)} from the bar's`);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  // MOVED by the lead's order of Dec 7, 2026, 10:39 AM MT (my own clause; it said: "a wider name stands on two lines on a plate as wide as the bar and one line higher, on every window").
  it('a wider name set smaller on one line stands on a plate of one line as wide as that name and the carry\'s room, about the bar\'s middle and never wider than the bar; a name on two lines at its full size on a plate as wide as the bar and one line higher', () => {
    const wider = laid.filter((l) => ruled(l, PART, oneHigh(l.shape)) > l.bar.width + SUM_PX);
    console.log(`boss-name-wide: names wider than the bar holds at their full size, by window: ${[...new Set(laid.map((l) => l.shape))].map((s) => `${s} ${new Set(wider.filter((l) => l.shape === s).map((l) => l.name)).size} of ${new Set(laid.filter((l) => l.shape === s).map((l) => l.name)).size}`).join(', ')}`);
    expect(new Set(wider.map((l) => l.shape)).size).toBe(new Set(laid.map((l) => l.shape)).size);
    const off = wider.filter((l) => !bare(l)).filter((l) => (l.lines === 1
      ? !(l.drawnPx < l.fullPx - SUM_PX) || Math.abs(l.plate.width - Math.min(l.bar.width, ruled(drawnWide(l), PART, oneHigh(l.shape)))) > SUM_PX || Math.abs(mid(l.plate).x - mid(l.bar).x) > GRID * l.unit / HALF + SUM_PX || Math.abs(l.plate.height - oneHigh(l.shape)) > SUM_PX
      : l.lines !== HALF || Math.abs(l.drawnPx - l.fullPx) > SUM_PX || Math.abs(l.plate.width - l.bar.width) > SUM_PX || Math.abs(l.plate.x - l.bar.x) > SUM_PX || Math.abs(l.plate.height - oneHigh(l.shape) - Math.ceil(l.line / GRID - SUM) * GRID * l.unit) > SUM_PX)).map(told);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  // THE LEAD'S ORDER of Dec 7, 2026, 10:39 AM MT: "a boss name too wide for its plate is set smaller on ONE line, down to the floor of the text size and no further [...] nothing is cut from a name."
  // PICK (the step): by the carry's half unit, the largest size the bar's width holds; (the floor) the family's floor of text, rules.json `shapes.<family>.text_min`.
  it('a name the bar does not hold on one line at its full size is set smaller on one line, at the largest half unit that holds it and never under the family\'s floor of text; on two lines only where one line at the floor does not fit', () => {
    const small = laid.filter((l) => l.lines === 1 && l.drawnPx < l.fullPx - SUM_PX);
    expect(small.length).toBeGreaterThan(0);
    const off = [
      ...laid.filter((l) => l.drawnPx < l.floorPx - SUM_PX).map((l) => `under the floor: ${told(l)}`),
      ...small.filter((l) => l.wide <= room(l) + SUM_PX).map((l) => `set smaller with room for its full size: ${told(l)}`),
      ...small.filter((l) => !bare(l)).filter((l) => l.wide * (l.drawnPx / l.fullPx) > room(l) + SUM_PX || l.wide * ((l.drawnPx + GRID * l.unit) / l.fullPx) <= room(l) - SUM_PX).map((l) => `not at the largest half unit the bar holds: ${told(l)}`),
      ...laid.filter((l) => l.lines !== 1 && l.wide * (leastPx(l) / l.fullPx) <= room(l) - SUM_PX).map((l) => `on two lines with room for one line at the floor: ${told(l)}`),
      ...laid.filter((l) => !bare(l)).filter((l) => l.lines === 1 && l.wide * (leastPx(l) / l.fullPx) > room(l) + SUM_PX).map((l) => `on one line with no room at the floor: ${told(l)}`),
    ];
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  // THE LEAD'S RULING of Dec 7, 2026, 4:18 PM MT (see `bare`); the plan's line, game-plan/SCREENS-run.md l.993, as he read it: the block never covers the arena floor.
  it('where a part with no room under it hangs under the bar, a name that one line at the floor holds only without the clear room stands on ONE line at the floor on a plate of one line as wide as the bar; every other name of one line keeps the clear room', () => {
    const cases = laid.filter(bare);
    console.log(`boss-name-wide: WITHOUT THE CLEAR ROOM: ${cases.length} laid, ${new Set(cases.map((l) => l.name)).size} names in ${new Set(cases.map((l) => l.file)).size} files, by window ${[...new Set(cases.map((l) => l.shape))].join(', ')}`);
    expect(cases.length).toBeGreaterThan(0);
    const off = [
      ...cases.filter((l) => l.lines !== 1 || Math.abs(l.drawnPx - leastPx(l)) > SUM_PX || Math.abs(l.plate.width - l.bar.width) > SUM_PX || Math.abs(l.plate.x - l.bar.x) > SUM_PX || Math.abs(l.plate.height - oneHigh(l.shape)) > SUM_PX).map((l) => `not on one line at the floor on the bar's width: ${told(l)}`),
      ...laid.filter((l) => !bare(l) && l.lines === 1 && l.wide * (l.drawnPx / l.fullPx) > room(l) + SUM_PX).map((l) => `the clear room lost: ${told(l)}`),
    ];
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  it('the bar stands at the plate\'s foot under every name as the carry lays it, and all in its columns under the plate moves with it, nothing else', () => {
    const whole = laid.filter((l) => l.pinned);
    console.log(`boss-name-wide: ${new Set(whole.map((l) => l.file)).size} of ${files} files pin all that stands in the bar's columns under the plate as the plate; in the others (${[...new Set(laid.filter((l) => !l.pinned).map((l) => l.file.split('/')[0]!))].join(', ')}) a piece of another corner may stay`);
    expect(whole.length).toBeGreaterThan(0);
    const own = new Map(laid.filter((l) => l.sample).map((l) => [l.file, l]));
    const off = laid.filter((l) => {
      const grown = l.plate.height - own.get(l.file)!.plate.height;
      return Math.abs(l.barDown - grown) > SUM_PX || Math.abs(foot(l.plate) - l.bar.y - (foot(own.get(l.file)!.plate) - own.get(l.file)!.bar.y)) > SUM_PX || !(l.others === 0)
        || l.under.some((d) => !(Math.abs(d - grown) <= SUM_PX || (!l.pinned && Math.abs(d) <= SUM_PX)));
    }).map((l) => `${l.file} ${l.name}: plate ${px(l.plate.height - own.get(l.file)!.plate.height)} higher, bar ${px(l.barDown)} down, under it ${[...new Set(l.under.map(px))].join(' ')}, others moved ${l.others}`);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  // READ ANEW with the lead's order of Dec 7, 2026, 10:39 AM MT (my own clause; it measured the bar against the file composed with its own sample, and a sample set smaller now stands on one line too): against the carried file's own boxes.
  it('a name of one line on a file the carry lays for two lines stands on a plate of one line, and the bar comes up a line', () => {
    const back = laid.filter((l) => l.carriedHigh > oneHigh(l.shape) + SUM_PX && l.wide * (leastPx(l) / l.fullPx) <= room(l) - SUM_PX);
    expect(back.length).toBeGreaterThan(0);
    expect(back.some((l) => l.sample)).toBe(true);
    const off = back.filter((l) => l.lines !== 1 || Math.abs(l.plate.height - oneHigh(l.shape)) > SUM_PX || Math.abs((l.carriedBar - (l.bar.y - l.plate.y)) - (l.carriedHigh - oneHigh(l.shape))) > SUM_PX)
      .map((l) => `${l.file} ${l.name}: ${l.lines} lines, plate ${px(l.plate.height)} high for ${px(oneHigh(l.shape))} (the carry's ${px(l.carriedHigh)}), bar ${px(l.bar.y - l.plate.y)} under the plate's top (the carry's ${px(l.carriedBar)})`);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  // MOVED by the lead's order of Dec 7, 2026, 10:39 AM MT and his ruling R1 of 3:22 AM MT (my own clause; it said: "within a pixel of the middle of the plate's lit flat face"
  // and no more): the block rises as far as its last line's deepest tail asks, so the middle holds only where the tail has its rows.
  it('a name on two lines stands by its ink up and down: the middle between its first line\'s capitals\' top and its last line\'s baseline within a pixel of the middle of the plate\'s lit flat face, or higher by no more than its last line\'s deepest tail needs to keep 2 clear rows', () => {
    const two = laid.filter((l) => l.lines === HALF);
    expect(two.length).toBeGreaterThan(0);
    // THE KIT'S ROW: how far the two lines stand outside the lit flat face of the plate of one line more, by window (the plate's picture is the kit builder's).
    console.log(`boss-name-wide: THE KIT'S ROW, two lines on the plate of one line more: ${[...new Set(two.map((l) => l.shape))].map((s) => { const l = two.find((t) => t.shape === s)!; return `${s} face ${px(l.faceFoot - l.faceTop)} px high, ink ${px(l.inkFoot - l.inkTop)} px high, ${px(l.faceTop - l.inkTop)} over and ${px(l.inkFoot - l.faceFoot)} under it`; }).join('; ')}`);
    const under = (l: Laid): number => (l.inkTop + l.inkFoot) / HALF - (l.faceTop + l.faceFoot) / HALF;
    const off = two.filter((l) => !(Math.abs(under(l)) <= WHOLE_PX || (under(l) < 0 && rowsOf(l).clear === TAIL_CLEAR))).map((l) => `${l.file} ${l.name}: ink's middle ${px((l.inkTop + l.inkFoot) / HALF - (l.faceTop + l.faceFoot) / HALF)} px under the face's`);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  it('THE TABLE FROM THE DATA: how every name the game writes on the bar falls, by window', () => {
    const shapes = [...new Set(laid.map((l) => l.shape))].sort();
    for (const shape of shapes) {
      const by = new Map<string, Laid>();
      for (const l of laid) if (l.shape === shape && !l.sample && !by.has(l.name)) by.set(l.name, l);
      const all = [...by.values()];
      const small = all.filter((l) => l.lines === 1 && l.drawnPx < l.fullPx - SUM_PX).sort((a, b) => a.drawnPx - b.drawnPx);
      const two = all.filter((l) => l.lines !== 1).sort((a, b) => b.wide - a.wide);
      const sizes = [...new Set(small.map((l) => px(l.drawnPx / l.unit)))].sort((a, b) => a - b);
      console.log(`boss-name-wide: TABLE ${shape}: ${all.length} names, full size ${px(all[0]!.fullPx / all[0]!.unit)}, floor ${px(all[0]!.floorPx / all[0]!.unit)}; one line at the full size ${all.filter((l) => l.lines === 1 && l.drawnPx >= l.fullPx - SUM_PX).length}; one line set smaller ${small.length}${small.length === 0 ? '' : ` (by size ${sizes.map((z) => `${z}: ${small.filter((l) => px(l.drawnPx / l.unit) === z).length}`).join(', ')}; the three smallest ${small.slice(0, HALF + 1).map((l) => `${l.name} ${px(l.drawnPx / l.unit)}`).join('; ')})`}; two lines ${two.length}${two.length === 0 ? '' : ` (${two.map((l) => l.name).join('; ')})`}`);
    }
    expect(shapes.length).toBeGreaterThan(0);
  }, WIDE_MS);
});

/**
 * A name on its plate IN WHOLE ROWS, as a reader counts them on the still (src/ui/strip-words.ts `litRows`, `tailRow`): the row under its last
 * line's capitals (a name of one line the composer sets by its capitals: the capitals' middle at the middle of its box on a whole pixel, less
 * the lift), the first row of its first line's capitals, the clear rows over them and under the baseline on the lit flat face, the rows the
 * face's deepest tail at the drawn size leaves clear, how high the line stands, and the baseline's row under the plate's top.
 */
function rowsOf(l: Laid): { over: number; under: number; clear: number; high: number; row: number } {
  const lit = litRows({ top: l.faceTop, foot: l.faceFoot });
  const caps = capsOf(l.drawnPx, l.weight) ?? 0;
  const tail = Math.round(deepTail(l.drawnPx, l.weight) ?? 0);
  const base = l.lines === 1 && l.marked ? Math.round(l.boxMid + caps / HALF) - l.lift : Math.round(l.inkFoot);
  const top = l.lines === 1 ? base - Math.round(caps) : Math.round(l.inkTop);
  const over = top - lit.first;
  const under = lit.last - base + 1;
  return { over, under, clear: under - tail, high: (under - over) / HALF, row: base - l.plate.y };
}
const toldRows = (l: Laid): string => { const r = rowsOf(l); return `${l.file} ${l.name}: ${l.lines} lines at ${px(l.drawnPx)} px of ${px(l.fullPx)}, T${r.over} B${r.under}, ${px(r.high)} high, its tail ${r.clear} clear`; };

// THE LEAD'S RULINGS OF DEC 7, 2026, 3:22 AM MT on the sixth reader's table 28 (the play copy of main 82bb6099), rows R1 and R2.
// R2 (the computer): "ONE PLATE, ONE LINE, fixed by the plate and the text size, never by the word; the line is the middle of the lit flat
// face where a tail keeps 2 clear rows, else the highest line that leaves a tail exactly 2, and it may stand 2.5 high at the most; 3.0 and
// more is a fault. So the lift of 4.5 is a fault and a line by the word is a fault. [...] then every name, with a tail or without, stands
// on that one line. [...] the bound is the lit flat face [...], and capitals may not begin above it."
// R1: "a name on that plate stands inside the LIT FLAT FACE with its tails 2 clear rows off the rim."
// HIS RULING of 9:56 AM MT: the plate of one line keeps the carried height (nothing drawn of the block may reach under the top HUD strip;
// tests/ui/bar-in-strip.test.ts), so the room is not made by a taller plate.
// HIS ORDER of 10:39 AM MT: "the name standing in the lit face of the kit builders new plate (KIT 104 aedb268d, height 261, ruled YES at
// this hour [...]), and the two-line lay 5 rows lower, so that the first line stands in the lit face."
describe('ONE PLATE, ONE LINE: every name of a boss stands inside the lit flat face of its plate', () => {
  it('in a file every name of one line at its full size stands on one row of its plate, a name with a tail as a name without one', () => {
    const one = laid.filter((l) => l.lines === 1 && Math.abs(l.drawnPx - l.fullPx) <= SUM_PX);
    const tailed = one.filter((l) => tailOf(l.name, l.drawnPx, l.weight) !== null).length;
    expect(tailed).toBeGreaterThan(0);
    expect(one.length - tailed).toBeGreaterThan(0);
    const byFile = new Map<string, Map<number, string>>();
    for (const l of one) { const of = byFile.get(l.file) ?? new Map<number, string>(); byFile.set(l.file, of); if (!of.has(rowsOf(l).row)) of.set(rowsOf(l).row, l.name); }
    console.log(`boss-name-wide: ONE LINE: ${one.length} names of one line at their full size in ${byFile.size} files, ${tailed} with a tail and ${one.length - tailed} with none; files whose names stand on more rows than one: ${[...byFile.values()].filter((of) => of.size > 1).length}`);
    const off = [...byFile].filter(([, of]) => of.size > 1).map(([file, of]) => `${file}: ${[...of].map(([row, name]) => `${name} on row ${px(row)}`).join(', ')}`);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  // THE LIFT FOR A TAIL IS CAPPED (the lead's ruling (B) of Dec 7, 2026, 1:05 PM MT, which changes R2 in one clause: "the lift for a tail is capped at 2 px. One plate one line stays
  // [...] A tail that then keeps fewer than 2 clear rows to the last row of the lit face is LISTED as a row of the kit (plate too low for its letters, D2), not lifted further").
  it('a name of one line stands no more than 2.5 rows high, its capitals on the lit flat face, the deepest tail of its size 2 clear rows over the face\'s last row, or the name lifted as far as the cap of ruling (B) gives and listed', () => {
    const one = laid.filter((l) => l.lines === 1);
    expect(one.length).toBeGreaterThan(0);
    const worst = one.reduce((a, b) => (Math.abs(rowsOf(b).high) > Math.abs(rowsOf(a).high) ? b : a));
    console.log(`boss-name-wide: ONE LINE: the highest of ${one.length}: ${toldRows(worst)}`);
    // Lifted as far as the cap, or as far as keeps the middle of its capitals within the cap of the middle of its plate or of the plate's lit flat face, in px as these are laid (a row higher
    // would stand further off than the rule of the words in their boxes gives): the body of the capitals as a reader counts its rows, the row over the capitals' whole rows with them.
    const held = (l: Laid): boolean => {
      const caps = capsOf(l.drawnPx, l.weight) ?? 0;
      const body = Math.round(l.boxMid + caps / HALF) - l.lift - (Math.round(caps) + 1) / HALF;
      return l.lift >= TAIL_LIFT_MOST_PX || Math.max(body - mid(l.plate).y, body - (l.faceTop + l.faceFoot) / HALF) - 1 < -TAIL_LIFT_MOST_PX - 1e-6;
    };
    const capped = one.filter((l) => rowsOf(l).clear < TAIL_CLEAR && held(l));
    const by = new Map<string, number>();
    for (const l of capped) { const key = `${l.shape} at ${px(l.drawnPx)} px: its tail ${rowsOf(l).clear} clear`; by.set(key, (by.get(key) ?? 0) + 1); }
    console.log(`boss-name-wide: THE KIT'S ROW BY RULING (B), names of one line lifted to the cap whose deepest tail keeps fewer than ${TAIL_CLEAR} clear rows: ${capped.length} of ${one.length}${[...by.entries()].sort().map(([key, n]) => `\n  ${key}: ${n}`).join('')}`);
    const off = one.filter((l) => { const r = rowsOf(l); return r.over < 0 || (r.clear < TAIL_CLEAR && !held(l)) || Math.abs(r.high) > HIGH_MOST; }).map(toldRows);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);

  it('a name on two lines stands inside the lit flat face: its first line\'s capitals on the face, its last line\'s deepest tail 2 clear rows over the face\'s last row', () => {
    const two = laid.filter((l) => l.lines !== 1);
    expect(two.length).toBeGreaterThan(0);
    const off = two.filter((l) => { const r = rowsOf(l); return l.lines !== HALF || r.over < 0 || r.clear < TAIL_CLEAR; }).map(toldRows);
    expect(few(off)).toEqual(few([]));
  }, WIDE_MS);
});
