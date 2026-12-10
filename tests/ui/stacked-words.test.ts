// TWO WORDS, ONE OVER THE OTHER, ALONE ON ONE BUTTON STAND AS ONE BLOCK IN THE MIDDLE OF ITS LIT FLAT FACE (the
// lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT: a word alone on a plate stands in the middle of the
// painted face up and down by its capitals' height, to 2 px; Brandon's first point: "Pretty much everything is
// misaligned inside of its container"; the eighth of the lead's nine crops, the Level Up hand's Skip with its
// "+18 XP" under it: 6 rows over its capitals, 16 under its figure on the upright phone, the reader's count).
// The files lay the two words' boxes in the plate's middle; the upper word's line holds its tail's room and its
// leading and the lower word ends on its baseline, so the ink stood up to 5.5 px over the middle on the phones.
//
// WHAT IS READ: every carried layout file, composed in its own window at its own Text size (src/ui/compose.ts,
// the composer's own answer), and of it every piece drawn with a lit flat face in the table of parts
// (src/ui/part-edges.json `flat`) on which exactly two words stand, each of one line and in the middle of its
// box, the one wholly over the other, and no third word (an icon beside the block, as on the plate of a stat, is no word). The rows are counted as a reader counts them on the still
// (`litRows`, `tailRow`); the baselines are the painter's (`lineBase`: the line's box in the middle of the word's
// box, the baseline on a whole point).
// A BUTTON A BINDER TURNS OFF is drawn on its dead plate (src/ui/compose.ts `DEAD_PLATE`), whose lit face is not
// the live plate's to the row; its block stands where it stood alive (tests/ui/dead-words.test.ts: "where they
// stood"), so that no word moves under the player's eye when a button dies in its place.
// THE PLATE OF A STAT of Victory and of Defeat (`STAT_PLATE`: its time, its kills, its level) holds its label over
// its figure on the upright phone, beside its icon: the same block. It is read here whatever the table says of
// it, and the plates of one row of a file carry their blocks on the same lines (the lead's rule: "words on like
// plates in ONE ROW seen together share one baseline").
// The numbers here are the build's own, not numbers of the game.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { iconWidth } from '../../src/ui/beside';
import { DEAD_PLATE } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import edges from '../../src/ui/part-edges.json';
import { count } from '../../src/ui/bind';
import { capsOf, deepTail, hangOf, lineBase, litRows, STAT_PLATE, TAIL_CLEAR_PX, tailOf, tailRow, TOO_HIGH_ROWS } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read and composed. */
const STACKS_MS = 480_000;
/** How far the middle of a block's ink may stand off the middle of its plate's lit flat face, in px of the window (the rule of a word in its box: "to 2 px"). */
const MIDDLE_PX = 2;
const HALF = 2;
/** A hair for the sums of halves. */
const HAIR = 1e-6;

const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; face?: [number, number, number, number]; flat?: [number, number]; flat_ends?: [number, number] }> }).parts;
const STACKS = (tailPlates as unknown as { stacks: { parts: string[]; left: string[]; figures: Record<string, string> } }).stacks;
/** A letter or a figure of a word: what is no mark. */
const NO_MARK = /[\p{L}\p{N}]/u;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);

type Word = Item & { kind: 'text' };
/** Two words stacked on a piece of a carried file, as the composer lays them. */
interface Stack {
  file: string; part: string; words: [string, string];
  /** Rows of the lit flat face over the upper word's capitals and under the lower word's baseline. */
  over: number; under: number;
  /** How far the ink's middle stands under (+) or over (-) the middle of the face, in px. */
  off: number;
  /** The clear rows of the face under the lower word's tail; null where it holds none. */
  clear: number | null;
  /**
   * On a plate whose figure may carry a mark that hangs (`figures`): the clear rows of the plate's ground, to the last row before its gold line, under that mark's foot
   * whatever the figure reads; the rows between the upper word's line and the lower word's capitals; and the least such rows the upper word's line asks (the room of
   * the face's deepest tail and 2 rows); and how far the two words' boxes lap (the files lay them apart: boxes that lap are a block that closed). null on every other plate.
   */
  mark: { clear: number; gap: number; least: number; lap: number } | null;
  /**
   * On a button: the rows between the upper word's line and the lower word's capitals, the least such rows the upper word's line asks (the room of the face's deepest
   * tail and 2 rows), and how far the two words' boxes lap (boxes that lap are a block that closed for its tail). null on a plate whose figure may carry a mark.
   */
  shut: { gap: number; least: number; lap: number } | null;
  /** The pixels of a point in the file's window. */
  unit: number;
  /** The row of like plates the block stands in (its file, its piece, its plate's top), and the baselines of its two words. */
  row: string; lines: [number, number];
  /** The block's ink down the still: the head of the upper word's capitals and the lower word's line; and the middle of the plate's lit flat face. */
  ink: [number, number]; middle: number;
  /** Both words are marked to stand by their capitals in the middle of their boxes; and the lower word carries a picture beside it. */
  byCaps: boolean; anyCaps: boolean; pictured: boolean;
  /** In a cell: how far the figure with its picture and their gap stands outside the plate's lit flat face across, by the breaker's measure (0 or less: inside); null on a button. */
  outside: number | null;
  /** The last row the mark a figure may carry would ink under the lower word's line, or null on a plate that tells no mark. */
  markRow: number | null;
}
const stacks: Stack[] = [];
/** The blocks of the cells of a stat's plate: a plate with more words than two, each a label over its figure in a box of its own. */
const celled: Stack[] = [];
/**
 * How far a figure of a cell stands outside its plate's lit flat face across: the letters by the breaker's measure of the figure's own element (its style, weight and
 * spacing), the picture beside it as the kit's register draws it and their gap, in the middle of the figure's box; the face's ends from the table of the parts' edges.
 */
function outsideOf(file: LayoutFile, plate: Item['rect'], edge: { size: [number, number]; face?: [number, number, number, number]; flat_ends?: [number, number] }, figure: Word): number {
  const el = [...shownOf(file.elements)].find((e) => e.text === figure.text && e.style !== undefined && (e.icon !== undefined) === (figure.icon !== undefined));
  const wideOf = el === undefined ? null : lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const sides = edge.flat_ends ?? (edge.face === undefined ? undefined : [edge.face[0], edge.face[2]]);
  if (wideOf === null || sides === undefined) throw new Error(`the measure of the figure "${figure.text}" or the ends of its plate's face are not told`);
  const scale = plate.height / edge.size[1];
  const wide = wideOf(figure.text, figure.sizePx) + (figure.icon === undefined || figure.icon.side === 'top' ? 0 : iconWidth(COMMITTED, figure.icon.piece, figure.icon.h) + figure.icon.gap);
  const middle = figure.rect.x + figure.rect.width / HALF;
  return Math.max(plate.x + sides[0] * scale - (middle - wide / HALF), middle + wide / HALF - (plate.x + plate.width - sides[1] * scale));
}
/** The words of a plate as cells, a label over its figure in each: every box across holds two words, one over the other, each told on one line; null where they are no such cells. */
function cellsOf(words: readonly Word[]): [Word, Word][] | null {
  const boxes = new Map<string, Word[]>();
  for (const word of words) boxes.set(`${word.rect.x} ${word.rect.width}`, [...(boxes.get(`${word.rect.x} ${word.rect.width}`) ?? []), word]);
  const cells = [...boxes.values()].map((pair) => [...pair].sort((p, q) => p.rect.y - q.rect.y));
  if (cells.length < HALF || cells.some((pair) => pair.length !== HALF || pair.some((word) => (word.told?.length ?? 1) > 1 || word.valign !== 'middle'))) return null;
  return cells as [Word, Word][];
}
/** The pieces with a face on which a carried file stacks two words, each with a file that does. */
const seen = new Map<string, string>();
let files = 0;
/** The words of a block on a live button of the rule, as they stand when a binder turns the button off: where each stood alive and where it stands dead, up and down. */
const turnedOff: { file: string; part: string; word: string; was: number[]; now: number[] }[] = [];
/** Every element of a file that is shown, the hidden ones and what they hold left out. */
function* shownOf(els: readonly LayoutElement[]): Generator<LayoutElement> {
  for (const el of els) {
    if (el.hidden === true) continue;
    yield el;
    yield* shownOf(el.children ?? []);
  }
}

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements)) continue;
      files += 1;
      const items = composed(file);
      // The piece a word stands on: the last one drawn before it that holds the word's middle.
      const on = new Map<number, Word[]>();
      items.forEach((word, n) => {
        if (word.kind !== 'text' || word.alpha <= 0) return;
        const [x, y] = [word.rect.x + word.rect.width / HALF, word.rect.y + word.rect.height / HALF];
        for (let i = n - 1; i >= 0; i -= 1) {
          const it = items[i]!;
          if (it.kind === 'text' || (it.piece === undefined && it.fill === null)) continue;
          if (x < it.rect.x || x > it.rect.x + it.rect.width || y < it.rect.y || y > it.rect.y + it.rect.height) continue;
          on.set(i, [...(on.get(i) ?? []), word]);
          return;
        }
      });
      /** The words of this file's blocks on a live button that has a dead plate. */
      const dying = new Set<string>();
      for (const [i, words] of on) {
        const plate = items[i]!;
        if (plate.kind === 'text' || plate.piece === undefined) continue;
        // THE CELLS OF A STAT'S PLATE: more words than two on a plate whose figure may carry a mark (`figures`), every one a label over its figure in a box of its own.
        const cells = words.length > HALF && STACKS.figures[plate.piece.part] !== undefined ? cellsOf(words) : null;
        if (words.length !== HALF && cells === null) continue;
        const edge = EDGES[plate.piece.part];
        for (const [upper, lower] of cells ?? [[...words].sort((p, q) => p.rect.y - q.rect.y) as [Word, Word]]) {
        if (edge?.flat === undefined || (cells === null && (upper.lines !== 1 || lower.lines !== 1)) || (upper.told?.length ?? 1) > 1 || (lower.told?.length ?? 1) > 1) continue;
        // One over the other: the lower word's box under the upper's; on a plate whose block closes for its figure's mark (`figures`) the two boxes may lap, and the lower's middle is under the upper's foot.
        const lap = upper.rect.y + upper.rect.height - lower.rect.y;
        const closes = STACKS.figures[plate.piece.part] !== undefined;
        // A block of a button may close too, for its tail (ruling (B): where the lift would stand more than 2 px over the middle the lower word alone comes up): there
        // the boxes lap, and the lower word's box still begins under the upper word's line. A box that begins in the other word's ink is no block of this rule (the
        // land view's button, whose two boxes are laid over one another by the files: the composer leaves it).
        const apart = (): boolean => {
          const line = lineBase(upper, 1);
          return line !== null && lower.rect.y >= line;
        };
        if (upper.valign !== 'middle' || lower.valign !== 'middle' || (closes ? lower.rect.y + lower.rect.height / HALF < upper.rect.y + upper.rect.height - HAIR : lap > HAIR && !apart())) continue;
        seen.set(plate.piece.part, seen.get(plate.piece.part) ?? `${screen}/${name}`);
        if (STACKS.parts.includes(plate.piece.part) && DEAD_PLATE[plate.piece.part] !== undefined) for (const word of [upper, lower]) dying.add(word.text);
        if (!STACKS.parts.includes(plate.piece.part) && plate.piece.part !== STAT_PLATE) continue;
        const scale = plate.rect.height / edge.size[1];
        const face = { top: plate.rect.y + edge.flat[0] * scale, foot: plate.rect.y + plate.rect.height - edge.flat[1] * scale };
        const rows = litRows(face);
        // The line of a word as the painter draws it: a word the composer marks to stand by its capitals (`caps`) has them in the middle of its box, any other is on main's line.
        const lineOf = (word: Word): number | null => {
          const high = capsOf(word.sizePx, word.weight);
          return word.caps === true && high !== null ? Math.round(word.rect.y + word.rect.height / HALF + high / HALF) : lineBase(word, 1);
        };
        const [first, last] = [lineOf(upper), lineOf(lower)];
        const caps = capsOf(upper.sizePx, upper.weight);
        // On a plate whose figure may carry a mark (`figures`) the deepest ink under the lower word's line is that mark's, whatever the figure reads, and its room is the plate's ground.
        const marks = STACKS.figures[plate.piece.part];
        const tail = marks === undefined ? tailOf(lower.text, lower.sizePx, lower.weight) : null;
        const [hang, figure, deep] = [marks === undefined ? null : hangOf(lower.text + marks, lower.sizePx, lower.weight), capsOf(lower.sizePx, lower.weight), deepTail(upper.sizePx, upper.weight)];
        if (marks !== undefined && (hang === null || figure === null || deep === null || edge.face === undefined)) throw new Error(`${screen}/${name}: the mark of "${lower.text}" or its plate's ground is not told`);
        const ground = edge.face === undefined ? null : litRows({ top: plate.rect.y + edge.face[1] * scale, foot: plate.rect.y + plate.rect.height - edge.face[3] * scale });
        if (first === null || last === null || caps === null || upper.unit === undefined) throw new Error(`${screen}/${name}: the line of "${upper.text}" or of "${lower.text}" is not told`);
        (cells === null ? stacks : celled).push({
          file: `${screen}/${name}`, part: plate.piece.part, words: [upper.text, lower.text], unit: upper.unit,
          over: first - Math.round(caps) - rows.first, under: rows.last - (last - 1),
          off: (first - caps + last) / HALF - (face.top + face.foot) / HALF,
          clear: tail === null ? null : rows.last - tailRow(last, tail),
          mark: marks === undefined || last === null || first === null ? null : { clear: ground!.last - tailRow(last, hang!), gap: last - figure! - first, least: deep! + TAIL_CLEAR_PX, lap },
          shut: marks !== undefined || figure === null || deep === null ? null : { gap: last - figure - first, least: deep + TAIL_CLEAR_PX, lap },
          row: `${screen}/${name} ${plate.piece.part} y${plate.rect.y}`, lines: [first, last], ink: [first - caps, last], middle: (face.top + face.foot) / HALF,
          byCaps: upper.caps === true && lower.caps === true, anyCaps: upper.caps === true || lower.caps === true, pictured: lower.icon !== undefined, outside: cells === null ? null : outsideOf(file, plate.rect, edge, lower), markRow: hang === null || last === null ? null : tailRow(last, hang),
        });
        }
      }
      if (dying.size === 0) continue;
      const ys = (list: readonly Item[], word: string): number[] => list.filter((item) => item.kind === 'text' && item.text === word).map((item) => item.rect.y);
      for (const el of shownOf(file.elements)) {
        if (el.part === undefined || DEAD_PLATE[el.part] === undefined || !STACKS.parts.includes(el.part) || el.state !== undefined || el.off === true) continue;
        el.off = true;
        const dead = composed(file);
        delete el.off;
        for (const word of dying) {
          const [was, now] = [ys(items, word), ys(dead, word)];
          turnedOff.push({ file: `${screen}/${name}`, part: el.part, word, was, now });
        }
      }
    }
  }
}, STACKS_MS);

/** A stack in a line of words. */
const told = (s: Stack): string => `${s.file} ${s.part} "${s.words[0]}" over "${s.words[1]}": ${s.over} rows over, ${s.under} under, the ink ${Math.abs(s.off).toFixed(1)} px ${s.off < 0 ? 'over' : 'under'} the middle${s.clear === null ? '' : `, ${s.clear} clear under the tail`}`;
const few = (list: Stack[]): string => `${list.length}: ${list.slice(0, 6).map(told).join(' | ')}`;

describe('two words, one over the other, alone on one button', () => {
  it('the walk met the carried files and their stacks', () => {
    console.log(`stacked-words: ${files} files; ${stacks.length} stacks on the buttons of the table; by piece: ${[...new Set(stacks.map((s) => s.part))].sort().map((part) => `${part} ${stacks.filter((s) => s.part === part).length}`).join(', ')}`);
    expect(files).toBeGreaterThan(0);
    expect(stacks.length).toBeGreaterThan(0);
  }, STACKS_MS);

  it('every piece with a face on which a carried file stacks two words is named in the table, as a button of the rule or as left', () => {
    const unnamed = [...seen].filter(([part]) => !STACKS.parts.includes(part) && !STACKS.left.includes(part)).map(([part, file]) => `${part} (${file})`);
    expect(unnamed, unnamed.join(', ')).toEqual([]);
    const idle = [...STACKS.parts, ...STACKS.left].filter((part) => !seen.has(part));
    expect(idle, `named and met in no carried file: ${idle.join(', ')}`).toEqual([]);
  }, STACKS_MS);

  it('A BLOCK WHOSE LOWER WORD HOLDS NO TAIL STANDS BY ITS MIDDLE: the middle of its ink within 2 px of the middle of the lit flat face', () => {
    const plain = stacks.filter((s) => s.clear === null);
    const off = plain.filter((s) => Math.abs(s.off) > MIDDLE_PX + HAIR);
    console.log(`stacked-words: blocks whose lower word holds no tail: ${plain.length}; farther than ${MIDDLE_PX} px off the middle: ${off.length}; the farthest ${Math.max(0, ...plain.map((s) => Math.abs(s.off))).toFixed(1)} px`);
    expect(plain.length).toBeGreaterThan(0);
    expect(off, few(off)).toEqual([]);
  }, STACKS_MS);

  it('A BLOCK WHOSE LOWER WORD HOLDS A TAIL stands by its middle too, or over it where its tail needs the rows: never under the middle, and lifted no farther than the tail needs', () => {
    const tailed = stacks.filter((s) => s.clear !== null);
    const low = tailed.filter((s) => s.off > MIDDLE_PX + HAIR);
    // Lifted with no need: over the middle by more than the bound, and a point lower the tail would still keep its rows.
    const high = tailed.filter((s) => s.off < -MIDDLE_PX - HAIR && s.clear! - s.unit >= TAIL_CLEAR_PX);
    // Lifted too far (THE WORD HOLDS): 3.0 rows high or more, or the capitals over the face's first row.
    const far = tailed.filter((s) => s.off < -MIDDLE_PX - HAIR && ((s.under - s.over) / HALF >= TOO_HIGH_ROWS || s.over < 0));
    console.log(`stacked-words: blocks whose lower word holds a tail: ${tailed.length}; under the middle by more than ${MIDDLE_PX} px: ${low.length}; over it with no need: ${high.length}; lifted ${TOO_HIGH_ROWS}.0 rows high or more: ${far.length}; lifted for the tail: ${tailed.filter((s) => s.off < -MIDDLE_PX - HAIR).length}`);
    expect(tailed.length).toBeGreaterThan(0);
    expect(low, few(low)).toEqual([]);
    expect(high, few(high)).toEqual([]);
    expect(far, few(far)).toEqual([]);
  }, STACKS_MS);

  // RULING (B) OF THE WORDS RULE (the lead, Dec 7, 2026): the lift for a tail is capped at 2 px. The block rose a point at a time for its tail as long as it then stood
  // less than 3.0 rows high (the older bound, THE WORD HOLDS): on the sideways phone a point is 3 px, and the menu's gold button of two lines rose 3 px, 2.1 px over the
  // middle of its face by this reckoning (row O2130, the third piece; MEASURED on the built page with every line on its own row: 2.5 px over, off).
  it('NO BLOCK STANDS MORE THAN 2 PX OVER THE MIDDLE FOR ITS TAIL (ruling (B): the lift for a tail is capped at 2 px)', () => {
    const tailed = stacks.filter((s) => s.clear !== null);
    const over = tailed.filter((s) => s.off < -MIDDLE_PX - HAIR);
    console.log(`stacked-words: blocks whose lower word holds a tail, more than ${MIDDLE_PX} px over the middle: ${over.length}${over.length === 0 ? '' : `; the farthest ${Math.max(...over.map((s) => -s.off)).toFixed(2)} px; ${[...new Set(over.map((s) => `${s.file.split('/')[0]} ${s.part} (a point ${s.unit} px)`))].join(', ')}`}`);
    expect(tailed.length).toBeGreaterThan(0);
    expect(over, few(over)).toEqual([]);
  }, STACKS_MS);

  it('A BLOCK THAT CLOSED FOR ITS TAIL (its boxes lap) closed because a point higher, whole, it would stand more than 2 px over the middle; it closed no farther than its tail needs, and its upper word keeps its line\'s room over the lower word\'s capitals', () => {
    const shut = stacks.filter((s) => s.shut !== null && s.shut.lap > HAIR);
    // Closed with no need: the block whole, as far up as the lower word came, would stand within the bound of the middle (the lift is the first way).
    const needless = shut.filter((s) => -(s.off - s.shut!.lap / HALF) <= MIDDLE_PX + HAIR);
    // Closed a point too far: a point wider the tail would still keep its rows.
    const wide = shut.filter((s) => s.clear === null || s.clear - s.unit >= TAIL_CLEAR_PX);
    const tight = shut.filter((s) => s.shut!.gap < s.shut!.least - HAIR);
    const far = shut.filter((s) => Math.abs(s.off) > MIDDLE_PX + HAIR);
    console.log(`stacked-words: blocks of a button that closed for the tail: ${shut.length}${shut.length === 0 ? '' : `; by ${[...new Set(shut.map((s) => `${s.shut!.lap.toFixed(1)} px`))].join(', ')}; the least rows between the two words ${Math.min(...shut.map((s) => s.shut!.gap)).toFixed(1)} (least asked ${Math.max(...shut.map((s) => s.shut!.least)).toFixed(1)}); the farthest off the middle ${Math.max(...shut.map((s) => Math.abs(s.off))).toFixed(2)} px; ${[...new Set(shut.map((s) => `${s.file.split('/')[0]} ${s.part} (a point ${s.unit} px)`))].join(', ')}`}`);
    expect(needless, few(needless)).toEqual([]);
    expect(wide, few(wide)).toEqual([]);
    expect(tight, few(tight)).toEqual([]);
    expect(far, few(far)).toEqual([]);
  }, STACKS_MS);

  it('a tail of the lower word keeps 2 clear rows of the face, but on a plate too short for two lines and a tail (a point higher the block would stand 3.0 rows high or more, or over the face): listed', () => {
    const short = stacks.filter((s) => s.clear !== null && s.clear < TAIL_CLEAR_PX);
    // Too short: lifted a point at a time until the tail keeps its rows, the block would stand so high.
    const lifts = (s: Stack): number => Math.ceil((TAIL_CLEAR_PX - s.clear!) / s.unit) * s.unit;
    const tooShort = (s: Stack): boolean => (s.under + lifts(s) - (s.over - lifts(s))) / HALF >= TOO_HIGH_ROWS || s.over - lifts(s) < 0;
    const listed = short.filter(tooShort);
    const fault = short.filter((s) => !tooShort(s));
    const byPart = new Map<string, number>();
    for (const s of listed) byPart.set(s.part, (byPart.get(s.part) ?? 0) + 1);
    console.log(`stacked-words: blocks whose tail keeps fewer than ${TAIL_CLEAR_PX} clear rows: ${short.length}; all on a plate too short for two lines and a tail (the kit's or the planner's rows): ${[...byPart].map(([part, n]) => `${part} ${n}`).join(', ')}; the least ${Math.min(Infinity, ...short.map((s) => s.clear!))} clear rows; e.g. ${listed.slice(0, 3).map(told).join(' | ')}`);
    expect(fault, few(fault)).toEqual([]);
  }, STACKS_MS);

  it('THE FIGURE OF A STAT IS A COUNT, and the marks the table gives its plate are the marks a count carries', () => {
    const marks = new Set([...count(Number.MAX_SAFE_INTEGER)].filter((ch) => !NO_MARK.test(ch)));
    expect(marks.size).toBeGreaterThan(0);
    expect(new Set(STACKS.figures[STAT_PLATE] ?? '')).toEqual(marks);
    for (const part of Object.keys(STACKS.figures)) expect(STACKS.parts, part).toContain(part);
  }, STACKS_MS);

  it('THE PLATE OF A STAT IS OF THE RULE, and like plates in one row of a file carry their blocks on the same two lines', () => {
    const stats = stacks.filter((s) => s.part === STAT_PLATE);
    const off = stats.filter((s) => Math.abs(s.off) > MIDDLE_PX + HAIR);
    const rows = new Map<string, Stack[]>();
    for (const s of stacks) rows.set(s.row, [...(rows.get(s.row) ?? []), s]);
    const shared = [...rows.values()].filter((row) => row.length > 1);
    const uneven = shared.filter((row) => row.some((s) => s.lines[0] !== row[0]!.lines[0] || s.lines[1] !== row[0]!.lines[1]));
    console.log(`stacked-words: ${stats.length} blocks on ${STAT_PLATE}, farther than ${MIDDLE_PX} px off the middle: ${off.length}, the farthest ${Math.max(0, ...stats.map((s) => Math.abs(s.off))).toFixed(1)} px; rows of like plates with a block on each: ${shared.length}, not on the same lines: ${uneven.length}`);
    expect(stats.length).toBeGreaterThan(0);
    expect(shared.length).toBeGreaterThan(0);
    expect(off, few(off)).toEqual([]);
    expect(uneven.slice(0, 6).map((row) => row.map(told).join(' | '))).toEqual([]);
  }, STACKS_MS);

  it('THE MARK A STAT\'S FIGURE MAY CARRY HAS ITS ROOM WHATEVER THE FIGURE READS: its foot keeps 2 whole points of the plate\'s ground over the gold line, the block closed no farther than that asks, and the upper word keeps its line\'s room over the figure', () => {
    const marked = stacks.filter((s) => s.mark !== null);
    const said = (s: Stack): string => `${told(s)}; ${s.mark!.clear} clear rows of the ground under the mark, ${s.mark!.gap.toFixed(1)} rows between the two words (least ${s.mark!.least.toFixed(1)})`;
    const near = marked.filter((s) => s.mark!.clear < TAIL_CLEAR_PX * s.unit);
    const tight = marked.filter((s) => s.mark!.gap < s.mark!.least - HAIR);
    // Closed a point too far: its boxes lap, and a point wider the mark would still keep its rows.
    const wide = marked.filter((s) => s.mark!.lap > HAIR && s.mark!.clear - s.unit >= TAIL_CLEAR_PX * s.unit);
    console.log(`stacked-words: the mark of a figure (${Object.entries(STACKS.figures).map(([part, marks]) => `${part} "${marks}"`).join(', ')}): ${marked.length} blocks; the least clear rows of the ground under it ${Math.min(Infinity, ...marked.map((s) => s.mark!.clear))} (asked: ${TAIL_CLEAR_PX} points); the least rows between the two words ${Math.min(Infinity, ...marked.map((s) => s.mark!.gap)).toFixed(1)}; closed (their boxes lap): ${marked.filter((s) => s.mark!.lap > HAIR).length}; e.g. ${marked.filter((_, i) => i % (HALF + 1) === 1).slice(0, HALF + 1).map(said).join(' | ')}`);
    expect(marked.length).toBeGreaterThan(0);
    expect(marked.filter((s) => s.part === STAT_PLATE).length).toBeGreaterThan(0);
    expect(near.slice(0, 6).map(said), `${near.length}`).toEqual([]);
    expect(tight.slice(0, 6).map(said), `${tight.length}`).toEqual([]);
    expect(wide.slice(0, 6).map(said), `${wide.length}`).toEqual([]);
  }, STACKS_MS);

  it('THE CELLS OF A STAT\'S PLATE (the pause\'s four: Time, Gold so far, Hits taken, Kills): the labels over their figures are one block in the middle of the plate\'s lit flat face, the cells of one row on the same two lines, the mark\'s room kept', () => {
    const plates = new Map<string, Stack[]>();
    for (const s of celled) plates.set(s.row, [...(plates.get(s.row) ?? []), s]);
    // The block of a plate is all its cells: from the head of the capitals of its first row of labels to the line of its last row of figures.
    // A PLATE TOO NARROW FOR ITS FIGURES is left as main lays it and listed (the clause after this one): a figure with its picture stands outside the face across.
    const blocks = [...plates.entries()].filter(([, cells]) => !cells.some((s) => (s.outside ?? 0) > 0)).map(([row, cells]) => {
      const lines = [...new Set(cells.map((s) => s.lines[0]))].sort((p, q) => p - q);
      return { row, rows: lines.length, off: (Math.min(...cells.map((s) => s.ink[0])) + Math.max(...cells.map((s) => s.ink[1]))) / HALF - cells[0]!.middle, uneven: lines.some((line) => new Set(cells.filter((s) => s.lines[0] === line).map((s) => s.lines[1])).size !== 1), cells };
    });
    const off = blocks.filter((b) => Math.abs(b.off) > MIDDLE_PX + HAIR);
    const uneven = blocks.filter((b) => b.uneven || b.cells.length % b.rows !== 0);
    const near = blocks.flatMap((b) => b.cells).filter((s) => s.mark === null || s.mark.clear < TAIL_CLEAR_PX * s.unit || s.mark.gap < s.mark.least - HAIR);
    // Between two rows of cells: the mark of a figure of the upper row keeps its rows from the head of the capitals of the labels under it.
    const between = blocks.flatMap((b) => b.cells.flatMap((s) => b.cells.filter((t) => t.ink[0] > s.ink[1]).map((t) => ({ row: b.row, clear: t.ink[0] - 1 - (s.markRow ?? s.ink[1]) }))));
    const tight = between.filter((g) => g.clear < TAIL_CLEAR_PX);
    console.log(`stacked-words: the cells of a stat's plate: between two rows of cells, the least clear rows under the upper figure's mark ${Math.min(Infinity, ...between.map((g) => g.clear)).toFixed(1)} (${between.length} pairs)`);
    expect(tight.slice(0, 6)).toEqual([]);
    const screens = [...new Set(celled.map((s) => s.file.split('/')[0]!))].sort();
    const byRows = [...new Set(blocks.map((b) => b.rows))].sort().map((n) => `${n}: ${blocks.filter((b) => b.rows === n).length}`).join(', ');
    console.log(`stacked-words: the cells of a stat's plate: ${celled.length} cells on ${plates.size} plates, ${blocks.length} of them wide enough for their figures, of ${screens.join(', ')}; plates by their rows of cells: ${byRows}; farther than ${MIDDLE_PX} px off the middle: ${off.length}, the farthest ${Math.max(0, ...blocks.map((b) => Math.abs(b.off))).toFixed(1)} px; plates whose cells of a row are not on the same lines: ${uneven.length}; the least clear rows of the ground under the mark ${Math.min(Infinity, ...celled.map((s) => s.mark?.clear ?? Infinity))}`);
    if (off.length > 0) console.log(`stacked-words: the cells off: ${off.map((b) => `${b.row} ${b.rows} rows ${b.off.toFixed(1)}`).join(' | ')}`);
    expect(celled.length).toBeGreaterThan(0);
    expect(off.slice(0, 6).map((b) => `${b.row}: ${b.rows} rows of cells, the ink ${Math.abs(b.off).toFixed(1)} px ${b.off < 0 ? 'over' : 'under'} the middle`)).toEqual([]);
    expect(uneven.slice(0, 6).map((b) => b.row)).toEqual([]);
    expect(near, few(near)).toEqual([]);
  }, STACKS_MS);

  it('A FIGURE AND THE PICTURE BESIDE IT SHARE ONE MIDDLE in a cell of a stat\'s plate (the coins by 624, the skull by 2,504): every word of a cell stands by its capitals in the middle of its own box, where the painter stands the picture', () => {
    const narrow = new Set(celled.filter((s) => (s.outside ?? 0) > 0).map((s) => s.row));
    const not = celled.filter((s) => !narrow.has(s.row) && !s.byCaps);
    console.log(`stacked-words: the cells of a stat's plate: ${celled.filter((s) => s.pictured).length} of ${celled.length} figures carry a picture; cells with a word not set by its capitals: ${not.length}`);
    expect(celled.some((s) => s.pictured)).toBe(true);
    expect(not, few(not)).toEqual([]);
  }, STACKS_MS);

  it('A STAT\'S PLATE TOO NARROW FOR ITS FIGURES IS LEFT AS MAIN LAYS IT AND LISTED: where a figure with its picture stands outside the plate\'s lit flat face across, no word of its cells is moved or marked', () => {
    const narrow = new Map<string, Stack[]>();
    for (const s of celled) if ((s.outside ?? 0) > 0) narrow.set(s.row, [...(narrow.get(s.row) ?? []), s]);
    const moved = celled.filter((s) => narrow.has(s.row) && s.anyCaps);
    const list = [...narrow.entries()].map(([row, cells]) => `${row}: ${cells.map((s) => `"${s.words[1]}" ${s.outside!.toFixed(1)} px`).join(', ')}`);
    console.log(`stacked-words: a stat's plates too narrow for their figures, listed for the kit builder (no ink on a border): ${narrow.size} of ${new Set(celled.map((s) => s.row)).size}`);
    for (const line of list) console.log(`stacked-words: too narrow: ${line}`);
    expect(moved, few(moved)).toEqual([]);
    // Not the first size of the letters in any window: a plate as the plan lays it at Text 100 holds its figures.
    expect(list.filter((line) => !/_t\d+\.json /.test(line))).toEqual([]);
  }, STACKS_MS);

  it('A BUTTON A BINDER TURNS OFF KEEPS ITS BLOCK WHERE IT STOOD: on the dead plate each of the two words stands on the rows it stood on alive', () => {
    const moved = turnedOff.filter((t) => t.was.length !== t.now.length || t.was.some((y, n) => Math.abs(y - t.now[n]!) > HAIR));
    console.log(`stacked-words: ${turnedOff.length} words of blocks on a live button read with a button of their file turned off (${[...new Set(turnedOff.map((t) => t.part))].sort().join(', ')}); moved ${moved.length}`);
    expect(turnedOff.length).toBeGreaterThan(0);
    expect(moved.slice(0, 6).map((t) => `${t.file} ${t.part} "${t.word}": ${t.was.join(',')} alive, ${t.now.join(',')} dead`), `${moved.length} moved`).toEqual([]);
  }, STACKS_MS);
});
