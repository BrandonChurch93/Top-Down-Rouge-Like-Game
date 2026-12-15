// THE GOT-AWAY NOTICE AND ITS PLATE: THE PLATE RUNS WITH THE SENTENCE (the lead's order of Dec 6, 2026, 7:30 PM MT:
// "the got-away notice and the banner of the boss warning by the same rule, red first"; the rule is his ruling of
// 5:41 PM MT: "the plate as wide as the name and the margin of the carry, never wider than the bar; a wider name on
// two lines on a bar-wide plate, the bar and its floor moved down one line"; his rule of a word in its box of
// 1:50 AM MT, point 4: "No ink on a border").
// The files lay the notice's plate for their sample's Runner and the game writes every Runner's name in the
// sentence: a longer name was drawn smaller on one line, and where the words wrap they stood on more lines than
// the plate is high, over its top and foot.
// THE CARRY'S OWN WAY, read from the carried files (the words' note "the got-away plate follows its words, as high as
// the lines of the sentence it shows"; the plate's note STUD AIR: "with the stud a capital's height from the words
// this plate would take a line more (or lose its lead's size); the stud stands as near as before"):
//  - the words' room begins a capital's height from each stud's end (THE STUDS' AIR);
//  - a plate of one line is as wide as the sentence, that air and a clear room at each end (src/ui/name-plates.json
//    `clear`), and no wider than the bar;
//  - a sentence too wide for that stands on a plate as wide as the bar, on as few lines as the record's breaker
//    makes of it at its full size; where the studs' air would cost a line more, the studs stand as near as the
//    carry ever sets them in that window (src/ui/name-plates.json `near`);
//  - the plate is as high as its lines and what the carry keeps over them, and the bar hangs at its foot.
// WHAT IS READ: every carried layout file that lays the notice's plate (src/ui/tail-plates.json `notices`: the plate
// and the beginning of the parts of the bar it stands over), composed in its own window with every Runner the game
// can let go (every fight of every level of src/data whose role is the role of the file's own sample), at every
// Text size the carry holds. No name, size, part or key is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/index';
import { fightName } from '../../src/ui/binders/boss_warning';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { linesTold } from '../../src/ui/line-break';
import rooms from '../../src/ui/name-plates.json';
import { LINE_HEIGHT, lineMeasure } from '../../src/ui/own-words';
import ink from '../../src/ui/face-ink.json';
import { baseUnder, capsOf, wordInk } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { sizeAt } from '../../src/ui/text-size';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { blockOf, composed, linesOf, ready, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const AWAY_MS = 480_000;
const HALF = 2;
/** The carry lays its boxes on half units. */
const GRID = 1 / HALF;
/** What two drawn places may differ by, in px: a sum's rounding, far under a pixel. */
const SUM_PX = 0.01;
/** What a sum of the file's units may be off by before it is taken up to the half unit: far under any unit. */
const SUM = 1e-6;
/** What a word laid on whole pixels may stand from a reckoned place, in px. */
const WHOLE_PX = 1;
/** The tenths the tables of the carry's rooms are written in. */
const TENTHS = 10;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
/** The notice's plate, and the beginning of the parts of the bar it stands over. */
const NOTICES = (tailPlates as unknown as { notices?: Record<string, string> }).notices ?? {};
/** By plate, then window, in the file's units: the clear room at each end of a sentence on a plate of one line, and the nearest a stud's end stands to the words' room. */
const CLEAR = (rooms as unknown as { clear: Record<string, Record<string, number>> }).clear;
const NEAR = (rooms as unknown as { near?: Record<string, Record<string, number>> }).near ?? {};
const LINE = ink as unknown as { rise: number; fall: number };

const right = (r: Rect): number => r.x + r.width;
const foot = (r: Rect): number => r.y + r.height;
const mid = (r: Rect): { x: number; y: number } => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });
const on = (r: Rect, at: { x: number; y: number }): boolean => at.x >= r.x && at.x <= right(r) && at.y >= r.y && at.y <= foot(r);
const half = (units: number): number => Math.ceil(units / GRID - SUM) * GRID;

interface Laid {
  file: string; shape: string; name: string;
  /** Whether the sentence is the file's own sample's. */
  sample: boolean;
  /** The lines drawn, and the share of its size the painter draws the sentence at. */
  lines: number; fit: number;
  /** In px: the plate, the bar, the words' room, the two studs. */
  plate: Rect; bar: Rect; room: Rect; studs: Rect[];
  /** In px: the first and the last ink of the lines, the first line's capitals' top and the last line's baseline. */
  inkLeft: number; inkRight: number; inkTop: number; inkFoot: number;
  /** In the file's units: the sentence on one line at its full size, a line of it, a capital of it, a stud's end from the plate's end, the file's own room between that and its words, what the carry keeps over the lines of this file's plate. */
  wide: number; line: number; caps: number; studEnd: number; fileAir: number; over: number;
  /** A unit of the file in px. */
  unit: number;
  /** The fewest lines the record's breaker makes of the sentence in a room of so many units, with a hyphened name whole. */
  count: (room: number) => number;
  /** Whether the breaker's lines of the sentence in a room of so many units part a word after its hyphen. */
  parts: (room: number) => boolean;
  /** Against the file composed with its own sample, item by item: how far down the bar stands, and how many items but the plate, its words, its studs and the bar's own moved. */
  barDown: number; others: number;
}
const laid: Laid[] = [];
/** By window: of every carried plate, the room between a stud's end and the words' room; of every carried plate of one line narrower than its bar, half of what the words' room is wider than the sample. */
const carried = new Map<string, { near: number[]; clear: number[] }>();
let files = 0;
/** The carried files that name the plate and a part of its bar and whose plate the finder below does not know, each by its name (row O4210). */
const unread: string[] = [];

type Boxed = LayoutElement & { box: [number, number, number, number] };
const boxed = (el: LayoutElement): el is Boxed => el.box !== undefined && el.hidden !== true;
/** The plate, its one word, its studs and its bar in a carried file, null where the file lays none. */
function partsOf(file: LayoutFile): { plate: Boxed; word: Boxed; studs: Boxed[]; bar: Boxed } | null {
  const plate = file.elements.find((el): el is Boxed => el.part !== undefined && NOTICES[el.part] !== undefined && boxed(el));
  if (plate === undefined) return null;
  const said = (plate.children ?? []).filter((el): el is Boxed => boxed(el) && el.size !== undefined && el.text_key !== undefined);
  const studs = (plate.children ?? []).filter((el): el is Boxed => boxed(el) && el.part !== undefined && el.part.startsWith(plate.part!));
  const bars = file.elements.filter((el): el is Boxed => boxed(el) && el.part?.startsWith(NOTICES[plate.part!]!) === true).sort((a, b) => b.box[2] - a.box[2]);
  if (said.length !== 1 || studs.length !== HALF || bars.length === 0) return null;
  return { plate, word: said[0]!, studs: studs.slice().sort((a, b) => a.box[0] - b.box[0]), bar: bars[0]! };
}

/** The plate, the sentence, the studs and the bar among a composed file's items. */
function drawn(items: Item[], part: string): { plate: Item; word: Word; studs: Item[]; bar: Item; own: Set<number> } {
  const plateAt = items.findIndex((it) => it.kind !== 'text' && it.piece?.part === part);
  const plate = items[plateAt]!;
  const wordAt = items.findIndex((it, n) => n > plateAt && it.kind === 'text' && on(plate.rect, mid(it.rect)));
  const studsAt = items.map((it, n) => (it.kind !== 'text' && it.piece?.part !== part && it.piece?.part.startsWith(part) === true ? n : -1)).filter((n) => n >= 0);
  const bars = items.map((it, n) => ({ it, n })).filter(({ it }) => it.kind !== 'text' && it.piece?.part.startsWith(NOTICES[part]!) === true).sort((a, b) => b.it.rect.width - a.it.rect.width);
  const bar = bars[0]!;
  // The bar's own: all that lies wholly on the bar's box (its fill and its well).
  const barOwn = items.map((it, n) => (on(bar.it.rect, mid(it.rect)) && it.rect.width <= bar.it.rect.width + SUM_PX ? n : -1)).filter((n) => n >= 0);
  return { plate, word: items[wordAt]! as Word, studs: studsAt.map((n) => items[n]!).sort((a, b) => a.rect.x - b.rect.x), bar: bar.it, own: new Set([plateAt, wordAt, ...studsAt, bar.n, ...barOwn]) };
}

beforeAll(async () => {
  await ready();
  // Every fight of every level, with its role and its shown name.
  const data = buildData();
  const fights: { role: string | undefined; card: string; shown: string }[] = [];
  for (const land of levels) {
    for (const row of land.levels) {
      for (const fight of data.level(levelId({ land: land.number, level: row.level })).fights) fights.push({ role: fight.row.role, card: fight.card, shown: fightName(fight, land.number) });
    }
  }
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (!Object.keys(NOTICES).some((part) => text.includes(`"${part}"`))) continue;
      const file = JSON.parse(text) as LayoutFile;
      const parts = partsOf(file);
      if (parts === null) {
        if (Object.entries(NOTICES).some(([part, bar]) => text.includes(`"${part}"`) && text.includes(`"${bar}`))) unread.push(`${screen}/${name}`);
        continue;
      }
      files += 1;
      const { plate, word, studs, bar } = parts;
      const key = word.text_key!;
      const slot = Object.keys(word.vars ?? {});
      if (slot.length !== 1) throw new Error(`${screen}/${name}: the sentence's key takes ${slot.length} words`);
      // The Runners: every fight of the role of the fight the file's own sample names.
      const role = fights.find((f) => f.shown === word.vars![slot[0]!] || f.card === word.vars![slot[0]!])?.role;
      if (role === undefined) throw new Error(`${screen}/${name}: no fight of the data is the sample ${String(word.vars![slot[0]!])}`);
      const fed = [...new Set(fights.filter((f) => f.role === role).map((f) => f.shown))];
      const weight = (word as { weight?: number }).weight;
      const measure = lineMeasure(word.style, weight, word.tracking_em)!;
      const size = sizeAt(word, file);
      const line = size * Math.max(word.line_height ?? LINE_HEIGHT, 1);
      const studEnd = studs[0]!.box[0] + studs[0]!.box[2];
      const fileLines = word.lines ?? 1;
      const sampleSaid = words(key, word.vars);
      const of = carried.get(file.shape) ?? { near: [], clear: [] };
      of.near.push(word.box[0] - studEnd);
      if (fileLines === 1 && plate.box[2] < bar.box[2] - SUM) of.clear.push((word.box[2] - measure(sampleSaid, size)) / HALF);
      carried.set(file.shape, of);
      const ownItems = composed(file);
      const own = drawn(ownItems, plate.part!);
      for (const feed of [null, ...fed]) {
        const said = feed === null ? sampleSaid : words(key, { [slot[0]!]: feed });
        const fedWord = { ...word, vars: { [slot[0]!]: feed ?? '' } } as LayoutElement;
        const copy = feed === null ? file : { ...file, elements: file.elements.map((el) => (el === plate ? { ...el, children: el.children!.map((c) => (c === word ? fedWord : c)) } : el)) } as LayoutFile;
        const items = feed === null ? ownItems : composed(copy);
        const now = drawn(items, plate.part!);
        const unit = now.word.unit ?? 1;
        const sizePx = now.word.sizePx;
        // The lines as the painter draws them, and the share of its size it draws them at.
        const told = now.word.told !== undefined ? [...now.word.told] : linesOf(now.word, feed === null ? word : fedWord, copy);
        const block = blockOf(now.word, word, told);
        const middle = mid(now.word.rect).x;
        const inks = told.map((t) => {
          const w = measure(t, sizePx) * block.fit;
          const sides = wordInk(t, sizePx * block.fit, now.word.weight) ?? { left: 0, right: 0, caps: 0 };
          return { left: middle - w / HALF + sides.left, right: middle + w / HALF - sides.right };
        });
        // Up and down, the lines as the painter lays them (src/ui/paint.ts `lineBox`): the block of the lines in the middle of the words' box, each line's baseline under its box's top.
        // A word of one line the composer marks as set by its capitals (`caps`) has their middle at its box's middle, less its lift.
        const linePx = sizePx * Math.max(now.word.lineHeight, 1) * block.fit;
        const caps = capsOf(sizePx * block.fit, now.word.weight) ?? 0;
        const under = now.word.caps === true && told.length === 1 ? linePx / HALF + caps / HALF - (now.word.lift ?? 0)
          : baseUnder(linePx, { rise: Math.round((LINE.rise * sizePx * block.fit) / unit), fall: Math.round((LINE.fall * sizePx * block.fit) / unit), unit });
        const blockTop = mid(now.word.rect).y - (linePx * told.length) / HALF;
        // The fewest lines WITH A HYPHENED NAME WHOLE (game-plan/rulings/LR496.md (4), P2C-194 (c), (e): "no hyphened name parted", "A hyphened word of a name
        // stays whole where the name has a space to break at, so a first word may stand alone over the name"): the breaker is told as many lines as the sentence
        // has words, the most it can take broken at its spaces, so it may take the line more that keeps the name whole. The breaker judges, not this count: a name
        // of one hyphened word alone, with no space to break at, parts in it as before and its lines are taken as they are.
        const toldIn = (room: number): string[] | null => {
          const most = Math.max(HALF, said.split(' ').length);
          const got = linesTold({ ...word, box: [0, 0, room, most * line], lines: most, break: 'sentence', vars: { [slot[0]!]: feed ?? String(word.vars![slot[0]!]) } } as LayoutElement, file, said);
          return got !== null && got.length <= most && got.every((l) => measure(l, size) <= room + SUM) ? got : null;
        };
        const count = (room: number): number => (measure(said, size) <= room + SUM ? 1 : toldIn(room)?.length ?? Number.POSITIVE_INFINITY);
        const parts = (room: number): boolean => measure(said, size) > room + SUM && (toldIn(room) ?? []).slice(0, -1).some((l) => l.endsWith('-'));
        laid.push({
          file: `${screen}/${name}`, shape: file.shape, name: said, sample: feed === null, lines: told.length, fit: block.fit,
          plate: now.plate.rect, bar: now.bar.rect, room: now.word.rect, studs: now.studs.map((s) => s.rect),
          inkLeft: Math.min(...inks.map((k) => k.left)), inkRight: Math.max(...inks.map((k) => k.right)),
          inkTop: blockTop + under - caps, inkFoot: blockTop + linePx * (told.length - 1) + under,
          wide: measure(said, size), line, caps: capsOf(size, now.word.weight) ?? 0, studEnd, fileAir: word.box[0] - studEnd, over: Math.floor((plate.box[3] - fileLines * line) / GRID + SUM) * GRID,
          unit, count, parts,
          barDown: now.bar.rect.y - own.bar.rect.y,
          others: items.length !== ownItems.length ? Number.NaN : items.filter((it, i) => !now.own.has(i) && !own.own.has(i) && (Math.abs(it.rect.x - ownItems[i]!.rect.x) > SUM_PX || Math.abs(it.rect.y - ownItems[i]!.rect.y) > SUM_PX)).length,
        });
      }
    }
  }
}, AWAY_MS);

const few = (rows: string[]): string[] => [`${rows.length} in all`, ...rows.slice(0, HALF * HALF * HALF)];
const px = (n: number): number => Math.round(n * TENTHS) / TENTHS;
const PART = Object.keys(NOTICES)[0] ?? '';
/** In the file's units: the room between the left stud's end and the words' room, as drawn. */
const air = (l: Laid): number => (l.room.x - l.plate.x) / l.unit - l.studEnd;
/** In the file's units: from the plate's end to the words' room with the studs a capital's height from it: the file's own where the file keeps that air to its half unit, else that height up to the half unit. */
const fullPad = (l: Laid): number => (Math.abs(l.fileAir - l.caps) <= GRID + SUM ? l.studEnd + l.fileAir : half(l.studEnd + l.caps));
/** In the file's units: the words' room on a plate as wide as the bar with that air, and with the studs as near as the carry ever sets them. */
const fullRoom = (l: Laid): number => l.bar.width / l.unit - HALF * fullPad(l);
const nearRoom = (l: Laid): number => l.bar.width / l.unit - HALF * Math.min(l.studEnd + (NEAR[PART]?.[l.shape] ?? Number.NaN), fullPad(l));
/** In the file's units: the plate of one line the rule gives a sentence: the sentence and the carry's clear room up to the half unit, between the studs' air; none in a window with no row of the clear room. */
const oneWide = (l: Laid): number => (CLEAR[PART]?.[l.shape] === undefined ? Number.POSITIVE_INFINITY : half(l.wide + HALF * CLEAR[PART]![l.shape]!) + HALF * fullPad(l));

describe('the got-away notice and its plate: the plate runs with the sentence, and a sentence too wide for the bar stands on the lines it needs', () => {
  it('the tables are the carry\'s: by window the least clear room a carried plate of one line keeps at each end of its sample, and the nearest a carried stud stands to its words', () => {
    expect(files).toBeGreaterThan(0);
    // A GUARD (row O4210): no carried file that lays the notice's plate over its bar is left unread. A file the finder did not know was passed over in silence, and the lines below would pass on the others.
    expect(unread, 'the carried files of the plate over its bar that the finder does not know').toEqual([]);
    const floor = (n: number): number => Math.floor(n * TENTHS + SUM_PX) / TENTHS;
    const clear = Object.fromEntries([...carried].filter(([, of]) => of.clear.length > 0).sort(([a], [b]) => a.localeCompare(b)).map(([shape, of]) => [shape, floor(Math.min(...of.clear))]));
    const near = Object.fromEntries([...carried].sort(([a], [b]) => a.localeCompare(b)).map(([shape, of]) => [shape, floor(Math.min(...of.near))]));
    console.log(`got-away-wide: the carry's clear room at each end of a sentence on one line: ${JSON.stringify(clear)}; the nearest a stud stands to the words: ${JSON.stringify(near)}; from ${files} files`);
    expect(CLEAR[PART]).toEqual(clear);
    expect(NEAR[PART]).toEqual(near);
  }, AWAY_MS);

  it('every Runner\'s sentence is drawn at its full size, no letter past its room between the studs, no line over the plate\'s top or under its foot', () => {
    expect(laid.length).toBeGreaterThan(files);
    const small = laid.reduce((a, b) => (b.fit < a.fit ? b : a));
    const most = laid.reduce((a, b) => (b.lines > a.lines ? b : a));
    console.log(`got-away-wide: ${laid.length} sentences laid in ${files} files, ${new Set(laid.filter((l) => !l.sample).map((l) => l.name)).size} Runners; the smallest drawn at ${px(small.fit)} of its size (${small.name} in ${small.file}); the most lines ${most.lines} (${most.name} in ${most.file})`);
    const off = laid.filter((l) => l.fit < 1 || l.inkLeft < l.room.x - SUM_PX || l.inkRight > right(l.room) + SUM_PX || l.inkTop < l.plate.y - SUM_PX || l.inkFoot > foot(l.plate) + SUM_PX)
      .map((l) => `${l.file} ${l.name}: at ${px(l.fit)} of its size on ${l.lines} lines, ink ${px(l.inkLeft)} to ${px(l.inkRight)} in the room ${px(l.room.x)} to ${px(right(l.room))}, ${px(l.inkTop)} to ${px(l.inkFoot)} on the plate ${px(l.plate.y)} to ${px(foot(l.plate))}`);
    expect(few(off)).toEqual(few([]));
  }, AWAY_MS);

  it('a sentence the bar\'s width holds on one line with the studs\' air and the carry\'s clear room stands on a plate as wide as that, about the bar\'s middle', () => {
    const one = laid.filter((l) => oneWide(l) <= l.bar.width / l.unit + SUM);
    expect(one.length).toBeGreaterThan(0);
    const off = one.filter((l) => l.lines !== 1 || Math.abs(l.plate.width / l.unit - oneWide(l)) > SUM || Math.abs(mid(l.plate).x - mid(l.bar).x) > GRID * l.unit / HALF + SUM_PX)
      .map((l) => `${l.file} ${l.name}: ${l.lines} lines, plate ${px(l.plate.width / l.unit)} for ${px(oneWide(l))}, its middle ${px(mid(l.plate).x - mid(l.bar).x)} px from the bar's`);
    expect(few(off)).toEqual(few([]));
  }, AWAY_MS);

  it('a wider sentence stands on a plate as wide as the bar, over the bar, on the fewest lines the record\'s breaker makes of it at its full size with a hyphened name whole', () => {
    const wider = laid.filter((l) => oneWide(l) > l.bar.width / l.unit + SUM);
    console.log(`got-away-wide: sentences on a plate as wide as the bar, by window: ${[...new Set(laid.map((l) => l.shape))].map((s) => `${s} ${new Set(wider.filter((l) => l.shape === s).map((l) => l.name)).size} of ${new Set(laid.filter((l) => l.shape === s).map((l) => l.name)).size}`).join(', ')}; lines drawn, by count: ${[...new Set(wider.map((l) => l.lines))].sort().map((n) => `${n}: ${wider.filter((l) => l.lines === n).length}`).join(', ')}`);
    expect(new Set(wider.map((l) => l.shape)).size).toBe(new Set(laid.map((l) => l.shape)).size);
    const off = wider.filter((l) => Math.abs(l.plate.width - l.bar.width) > SUM_PX || Math.abs(l.plate.x - l.bar.x) > SUM_PX || l.lines !== l.count(nearRoom(l)))
      .map((l) => `${l.file} ${l.name}: ${l.lines} lines for ${l.count(nearRoom(l))}, plate ${px(l.plate.x)} ${px(l.plate.width)}, bar ${px(l.bar.x)} ${px(l.bar.width)}`);
    expect(few(off)).toEqual(few([]));
  }, AWAY_MS);

  it('the words\' room begins a capital\'s height from each stud\'s end; nearer, and never nearer than the carry sets a stud, only where that air would cost a line more or would part a name the nearer room keeps with a hyphened name whole', () => {
    const near = laid.filter((l) => air(l) < l.caps - GRID - SUM);
    console.log(`got-away-wide: sentences with the studs nearer than a capital's height: ${near.length} of ${laid.length}, ${near.filter((l) => l.sample).length} of them the files' own samples`);
    const off = laid.filter((l) => Math.abs((right(l.plate) - right(l.room)) - (l.room.x - l.plate.x)) > SUM_PX
      || (air(l) < l.caps - GRID - SUM && !(air(l) >= (NEAR[PART]?.[l.shape] ?? Number.NaN) - SUM && (l.count(fullRoom(l)) > l.lines
        // The air goes first (LR496.md (4), P2C-194 (e): "The air goes first; a line is added only where that does not mend it"): on no more lines, where the full room parts a name after its hyphen and the room drawn does not.
        || (l.count(fullRoom(l)) === l.lines && l.parts(fullRoom(l)) && !l.parts(l.room.width / l.unit))))))
      .map((l) => `${l.file} ${l.name}: the stud's end ${px(air(l))} from the words for a capital of ${px(l.caps)}, on ${l.lines} lines for ${l.count(fullRoom(l))} with that air; the room ${px((l.room.x - l.plate.x) / l.unit)} and ${px((right(l.plate) - right(l.room)) / l.unit)} from the plate's ends`);
    expect(few(off)).toEqual(few([]));
  }, AWAY_MS);

  it('the plate is as high as its lines and what the carry keeps over them, up to the half unit, and its top stays where the file lays it', () => {
    const own = new Map(laid.filter((l) => l.sample).map((l) => [l.file, l]));
    const off = laid.filter((l) => Math.abs(l.plate.height / l.unit - half(l.lines * l.line + l.over)) > SUM || Math.abs(l.plate.y - own.get(l.file)!.plate.y) > SUM_PX)
      .map((l) => `${l.file} ${l.name}: ${l.lines} lines of ${px(l.line)}, plate ${px(l.plate.height / l.unit)} high for ${px(half(l.lines * l.line + l.over))}, its top ${px(l.plate.y - own.get(l.file)!.plate.y)} px down`);
    expect(few(off)).toEqual(few([]));
  }, AWAY_MS);

  it('the bar hangs at the plate\'s foot under every sentence, and nothing else of the screen moves', () => {
    const off = laid.filter((l) => Math.abs(foot(l.plate) - l.bar.y) > SUM_PX || !(l.others === 0))
      .map((l) => `${l.file} ${l.name}: the plate's foot ${px(foot(l.plate))}, the bar's top ${px(l.bar.y)} (${px(l.barDown)} down), others moved ${l.others}`);
    expect(few(off)).toEqual(few([]));
    expect(new Set(laid.filter((l) => Math.abs(l.barDown) > SUM_PX).map((l) => l.shape)).size).toBe(new Set(laid.map((l) => l.shape)).size);
  }, AWAY_MS);

  it('each stud keeps its place from its end of the plate and stands at the middle of the plate\'s height, to half a unit', () => {
    const own = new Map(laid.filter((l) => l.sample).map((l) => [l.file, l]));
    const off = laid.filter((l) => {
      const was = own.get(l.file)!;
      return l.studs.length !== HALF || Math.abs((l.studs[0]!.x - l.plate.x) - (was.studs[0]!.x - was.plate.x)) > SUM_PX || Math.abs((right(l.plate) - right(l.studs[1]!)) - (right(was.plate) - right(was.studs[1]!))) > SUM_PX
        || l.studs.some((s) => Math.abs(mid(s).y - mid(l.plate).y) > GRID * l.unit / HALF + SUM_PX);
    }).map((l) => `${l.file} ${l.name}: studs ${l.studs.map((s) => `${px(s.x - l.plate.x)} from the left end, ${px(mid(s).y - mid(l.plate).y)} px under the middle`).join('; ')}`);
    expect(few(off)).toEqual(few([]));
  }, AWAY_MS);

  it('up and down the sentence stands by its ink: the middle between its first line\'s capitals\' top and its last line\'s baseline within a pixel of the middle of the plate', () => {
    const off = laid.filter((l) => Math.abs((l.inkTop + l.inkFoot) / HALF - mid(l.plate).y) > WHOLE_PX).map((l) => `${l.file} ${l.name}: on ${l.lines} lines, the ink's middle ${px((l.inkTop + l.inkFoot) / HALF - mid(l.plate).y)} px under the plate's`);
    expect(few(off)).toEqual(few([]));
  }, AWAY_MS);
});
