// WHICH WORDS ARE SET UP AND DOWN BY THEIR CAPITALS (the lead's order of Dec 6, 2026, 4:25 AM MT, for (C) of his
// 4:09 AM order: "the ink shift moves only words that stand on a plate, a heading with no plate keeps main's
// baseline to the pixel"; "(i) a heading that stands on an ornament keeps main's baseline"; "(ii) the tail rule";
// "(iii) row 100: GIANT's last row no nearer its rim than on main"). The seventh reader's rows 139, 141, 100, 84
// and 70: the ink rev marked EVERY one-line word in the middle of its box, and a heading was pushed onto its
// ornament, a pill's tails onto its rim, the lower of two words on a plate onto the plate's foot.
// WHAT IS READ: every carried layout file, composed in its own window. A word the composer marks (`caps`) must
// (i) stand on a plate of the kit (what it stands on, the last thing drawn before it that is no word and holds
// its middle, is a piece the register calls a plate, and has its middle row); (iii) stand there alone (no other
// word's middle on that plate: two words share a plate by the file's own lines, not by one word's capitals).
// ONE PLATE, ONE LINE (the lead's ruling of Dec 6, 2026, 6:41 AM MT, over his tail rule of 4:09 AM, on the sixth
// and seventh readers' eleventh tables, rows 153, 154, 156, 157): "The line of a plate's words is fixed by the
// plate and its text size, never by the word that stands on it and never by the moment: (i) the capitals' box
// stands in the middle of the lit flat face where a tail on that line would leave 2 clear rows of the face
// under it; (ii) where it would not, the line is the highest that leaves a tail exactly 2 clear rows, and no
// higher: a lift beyond that is a lift with no need and comes back; (iii) a word with no tail stands on the same
// line as a word with one, so two like plates in a row, and one plate at two moments, read level." "A lit plate
// and its empty twin ARE like plates." THE FACE: "a row counts as the lit flat face when its light is within 4
// of the face's own".
// A WORD WITH NO TAIL IS HELD BY ITS MIDDLE ALONE (the lead's ruling of 9:11 AM MT, over (iii): "line (ii) binds a
// plate only where the word carries a letter with a tail; capitals with no tail are held by the middle alone";
// his order of 10:06 AM on the seventh reader's rows 310 and 311): such a word is lifted only as one of a row.
// THIS FILE IS THE COUNTING SCRIPT of that ruling: every carried file of the four windows; every marked word
// counted IN WHOLE ROWS as a reader counts them on the still (the baseline's row, the tail's last row by the
// face's DEEPEST tail at the word's drawn size, the rows of the plate's lit flat face as laid); and it PRINTS
// the plates that break the rule and the plates too low for their letters (the kit's rows), by part.
// NEVER HIGHER THAN NEEDED, NEVER LOWER THAN MAIN: a plate too low for its letters (so lifted, the capitals
// would stand over the face's first row) carries its word with the capitals' top on the face's first row (THE
// BOUND, the lead's ruling 163 of 8:05 AM MT: "no ink of a capital stands outside the lit flat face"), or on
// main's line where that is higher.
// No word and no number of the game is typed.
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import ink from '../../src/ui/face-ink.json';
import { PAINTED_DEAD } from '../../src/ui/compose';
import { COMMITTED, lay, rowOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { TAIL_LIFT_MOST_PX } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, holds, ready, type Word } from './warning-walk';

/** The painter's own placing of a word's line (src/ui/paint.ts), loaded after the browser's name is made (`ready`). */
let paint: typeof import('../../src/ui/paint');

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read and composed. */
const CAPS_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const HALF = 2;
/** The letters with a tail, as the lead's ruling of Dec 6, 2026, 4:09 AM MT names them. */
const TAILS = /[gypqj]/u;
/** A letter or a figure: what a word must hold to have a capital's height to stand by. */
const LETTER = /[\p{L}\p{N}]/u;
/** How far a tail keeps from the foot of its plate's face, in the window's own pixels (the same ruling: "nearer than 2 px"). */
const CLEAR_PX = 2;
/** A whole pixel: a word is put on whole rows. */
const WHOLE_PX = 1;
/** The share of a row that must be the lit flat face for the row to count as the face's (the lead's ruling of 6:41 AM MT: "its light within 4 of the face's own"; by the readers' rows a last row of which 0.43 is the face's counts, one of 0.33 does not; and MORE than the share: the upright phone's "Escaping" on T52's joined head 797e7172, whose plate's last row holds the share itself, light 26 beside the face's 31, is no row of the face, the seventh reader's count and the lead's order of 9:11 AM MT (a)). */
const ROW_SHARE = 0.4;
/** The plates whose lit face fades to its foot (src/ui/tail-plates.json `fades`): a clear row of such a face is a row WHOLLY on it. */
const FADES = new Set((tailPlates as unknown as { fades: string[] }).fades);
/** The words with a tail on such a plate, seen, and those of them whose plate's foot falls in a row of which more than the share and less than the whole is the face's. */
let fadeWords = 0;
let fadeHalves = 0;
/**
 * THE LAST ROW OF A FACE AS LAID. Of a face of one light to its foot: the last row of which more than `ROW_SHARE` is the face's. OF A FACE THAT FADES TO
 * ITS FOOT (`whole`): the last row of the still that is WHOLLY the face's (the lead's word of Dec 6, 2026, 6:44 PM MT on the kit builder's pick, told by
 * him at 8:24 PM MT: "a clear row is a whole row of the still, the half row of the table of G3 does not stand"; the kit builder's rows on the computer's
 * summary, "Knight's Lance" on the tall ribbon: the face ends in the middle of row y519, whose light is 30.4 where the face's beside the letters is 35.3
 * and the row over it holds 32.0, so y519 is no row of the face). A hair of a sum's rounding is forgiven: a face that ends a hair short of a row's end
 * holds that row.
 */
const lastRow = (foot: number, whole: boolean): number => (whole ? Math.floor(foot + HAIR) : Math.ceil(foot - ROW_SHARE - HAIR)) - WHOLE_PX;
/** Under so many px a plate's line stands apart at two moments, against the plate's top: the plate's own rows fall on the grid by where it is laid, and the line is counted in whole rows of them. */
const MOMENT_PX = 2;
const LINE = ink as unknown as { rise: number; fall: number };
const FACES = (ink as unknown as { weights: Record<string, { caps: number; tails: Record<string, number> } | undefined> }).weights;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; face?: [number, number, number, number]; flat?: [number, number] } | undefined> }).parts;
/**
 * THE PLATES WHOSE WORD CHANGES IN PLACE under the player's eye, as "screen part" (src/ui/tail-plates.json `turning`; the lead's bound (2) of 10:11 AM MT: "a cycled value of Settings, a toggle
 * such as On and Off, a button whose label turns, a name plate that swaps in a twin's fight"; his D3 of 8:08 AM: "the key caps keep the rule's line (a cap may say Space)"): such a plate
 * "keeps ONE line for all the words it can show: the lifted line if any of them has a tail".
 */
const TURNING = new Set(Object.entries((tailPlates as unknown as { turning: Record<string, string[]> }).turning).flatMap(([screen, parts]) => parts.map((part) => `${screen} ${part}`)));
/** THE PLATES LAID BY THEIR WORD'S BOX (src/ui/tail-plates.json `boxed`), as "screen part": a word of small letters on one stands by the box of its stems and its tail's room in the middle of the face, not by this file's line of a tail; tests/ui/boxed-plates.test.ts holds them, row by row, and they are counted here and judged there. */
const BOXED = new Set(Object.entries((tailPlates as unknown as { boxed: Record<string, string[]> }).boxed).flatMap(([screen, parts]) => parts.map((part) => `${screen} ${part}`)));
let boxedWords = 0;
/** A word a tail can come into when it changes: it holds a small letter (one with a capital of its own). A count of figures and a word in capitals hold none. */
const canTail = (text: string): boolean => [...text].some((ch) => ch !== ch.toUpperCase());
/** The turning plates of the table a marked word of small letters was seen on. */
const turningSeen = new Set<string>();
/** Whether python3 with Pillow answers here (the script that reads the kit's pictures needs both; as tests/world/kit/ui_kit.proof.test.ts asks it). */
const PILLOW = spawnSync('python3', ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const midY = (r: { y: number; height: number }): number => r.y + r.height / HALF;

/** The frames that are plates of one line (src/ui/tail-plates.json `lines`: the lesson's plate; tests/ui/line-frames.test.ts). */
const LINE_FRAMES = new Set((tailPlates as unknown as { lines: string[] }).lines);
/** The plates on whose bottom shade a tail may stand (the lead's ruling of 10:06 AM MT; src/ui/tail-plates.json `shade`): the 2 clear rows are counted to the gold line. */
const SHADE = new Set((tailPlates as unknown as { shade: string[] }).shade);
/** The chest's names on such a strip, seen: by window and Text size, how far each is lifted. */
const shadeLifts: string[] = [];
/** The words on a tail's line whose tail stands nearer than 2 rows to its plate's inner rim though its capitals could rise and stay on the plate's ground. */
const nearRim: string[] = [];
let rimWords = 0;
/** The plates too low for their letters on which a tail still keeps 2 rows from the inner rim (src/ui/tail-plates.json `rim`; the lead's ruling (B) of 10:35 AM MT: the boss's name plate). */
const RIM = new Set((tailPlates as unknown as { rim: string[] }).rim);
/** Counted, not held: the words on every other plate whose tail stands nearer than 2 rows to the inner rim with room to rise (they keep main's line: the lead's ruling 163). */
const rimOpen = new Map<string, number>();
/** On the plates so named: the rows of the plate's ground between a word's tail and the inner rim, by the word as told. */
const toRimOf = new Map<string, number>();
let shadeWords = 0;
/** A piece of the kit that is a plate (a button, a tab, a pill, a strip, a bar's track), by the register's own word; or such a frame. */
const isPlate = (it: Thing): boolean => it.kind !== 'text' && it.piece !== undefined && (rowOf(COMMITTED, it.piece)?.row.kind === 'plate' || LINE_FRAMES.has(it.piece.part));
/** A plate with a well: a bar's track, whose fill is laid in it (the register's `well`). */
const hasWell = (it: Thing): boolean => isPlate(it) && it.kind !== 'text' && rowOf(COMMITTED, it.piece!)?.row.well !== undefined;
const HAIR = 1e-6;
const inside = (inner: Thing, outer: Thing): boolean => inner.rect.x >= outer.rect.x - HAIR && inner.rect.y >= outer.rect.y - HAIR && inner.rect.x + inner.rect.width <= outer.rect.x + outer.rect.width + HAIR && inner.rect.y + inner.rect.height <= outer.rect.y + outer.rect.height + HAIR;
type Thing = ReturnType<typeof composed>[number];

/**
 * What a word stands on: the last thing drawn before it, no word, that is a piece of the kit or a filled shape
 * and holds its middle; -1 where nothing does. A BAR'S FILL IS NO SECOND PLATE: where that thing is no plate
 * and lies inside a plate with a well drawn before it that holds the word's middle too (the fill in its
 * track), the word stands on that plate, whatever share the fill shows.
 */
function under(items: ReturnType<typeof composed>, n: number): number {
  let first = -1;
  for (let i = n - 1; i >= 0; i -= 1) {
    const it = items[i]!;
    if (it.kind === 'text' || (it.piece === undefined && it.fill === null) || !holds(it.rect, items[n]!.rect)) continue;
    if (first < 0) { if (isPlate(it)) return i; first = i; continue; }
    if (hasWell(it) && inside(items[first]!, it)) return i;
  }
  return first;
}

/**
 * A WORD AND THE FIGURE AFTER IT, ONE GROUP ON THEIR PLATE (the buy button: its word, the coins, the price): two
 * words of one line on the same rows, the first in the middle of its own box with no icon, the second after it,
 * set left with its icon before it.
 */
const isGroup = (a: Word, b: Word): boolean => {
  const [first, second] = a.rect.x <= b.rect.x ? [a, b] : [b, a];
  return first.lines === 1 && second.lines === 1 && first.valign === 'middle' && second.valign === 'middle' && Math.abs(midY(first.rect) - midY(second.rect)) <= HAIR
    && first.align === 'center' && first.icon === undefined && second.align === 'left' && second.icon !== undefined && second.icon.side === 'left' && first.rect.x + first.rect.width <= second.rect.x + HAIR;
};
/** The middle row of a plate's lit flat face as laid (src/ui/part-edges.json `flat`), the plate's own middle row where the table tells no face. */
function faceMid(plate: Thing): number {
  const laid = plate.kind === 'text' || plate.piece === undefined ? null : lay(COMMITTED, plate.piece, plate.rect);
  const edge = laid !== null && (laid.kind === 'slices' || laid.kind === 'whole') ? EDGES[laid.part] : undefined;
  if (laid === null || (laid.kind !== 'slices' && laid.kind !== 'whole') || edge?.flat === undefined) return midY(plate.rect);
  const scale = laid.kind === 'slices' ? laid.scale : laid.height / edge.size[1];
  return (Math.max(plate.rect.y, laid.y) + edge.flat[0] * scale + Math.min(plate.rect.y + plate.rect.height, laid.y + laid.height) - edge.flat[1] * scale) / HALF;
}

/** The words of such groups in the middle of a plate of the kit, counted; and those of them that are not marked. */
let grouped = 0;
/** The plates whose figure may carry a mark (src/ui/tail-plates.json `stacks.figures`: a stat's plate); and the marked words of their cells, a label over its figure in a box of its own. */
const FIGURES = new Set(Object.keys((tailPlates as unknown as { stacks: { figures: Record<string, string> } }).stacks.figures));
let celled = 0;
const ungrouped: string[] = [];
const bare: string[] = [];
const crowded: string[] = [];
const unmarked: string[] = [];
/** A word with no letter and no figure that carries the mark: a dash has no capital to stand by. */
const dashes: string[] = [];
/** A figure or a word alone in the middle of a bar's track that is not marked though no tail keeps it from it. */
const onBars: string[] = [];
/** The words on a bar's track over its fill, counted. */
let overFill = 0;
/** THE PLATES THAT BREAK THE RULE: (ii) fewer than 2 clear rows under a tail on a plate that is not too low. */
const low: string[] = [];
/** (ii) a lift with no need: lifted, and more than 2 rows clear under a tail (or past the face's first row and past main's line on a plate too low). */
const high: string[] = [];
/** The words lifted, by their plate's part; and those of them that hold no tail themselves. */
const lifted = new Map<string, number>();
let liftedBare = 0;
/** The like plates of the file being read that hold a word on its plate's line of a tail. */
const likeJudged = new Set<string>();
/** The words on a plate too low for its letters: under 2 clear rows, by their plate's part. */
const short = new Map<string, number>();
/** Of those words by plate: how many rows the face lacks under the tail (2 less the clear rows), and how many words lack so many. */
const lacks = new Map<string, Map<number, number>>();
/** The most a word on each is lifted, in the window's pixels. */
const farthest = new Map<string, number>();
/** A LIT PLATE AND ITS EMPTY TWIN: the words alone in the middle of a piece that is no plate, of the size and in the box of a marked word on a plate of the kit of that size; and those of them not on that word's line. */
/** Words lifted in a row where no word holds a tail: a lift with no need (the lead's ruling of 9:11 AM MT). */
/** The marked words that hold no letter with a tail, alone in their rows or with their like. */
let tailless = 0;
const needless: string[] = [];
/** Words with no tail that keep the middle where a tail, had they one, would be short of 2 rows, by plate. */
const spared = new Map<string, number>();
/** By window, plate as laid and letters' size: a word that holds a tail and a word that holds none, where one plate and size holds both at two moments. */
const both = new Map<string, { judged: string; kept: string }>();
let twins = 0;
const twinless: string[] = [];
/** ONE PLATE AT TWO MOMENTS: by window, plate, its height as laid, the word's box in it and its letters' size: how far under the plate's top the baseline stands, at its least and its most, and where. */
const moments = new Map<string, { least: number; most: number; at: string; files: Set<string> }>();
let tails = 0;
/** A marked word alone on its plate, as its row is judged: its baseline's row after its lift; whether it holds a tail itself; and by the face's deepest tail at its size, where the plate's face is told: the rows clear under that tail, and the rows of the face over the capitals' first. */
interface InRow { told: string; part: string; /** Whether the word stands on its plate's line of a tail: it holds a letter with a tail itself (the lead's ruling of 9:11 AM MT), or it holds a small letter on a plate whose word changes in place (his bound (2) of 10:11 AM MT). */ judged: boolean; /** The word's like plates (tests/ui/like-plates-line.test.ts): the part, the plate's height, the word's box under the plate's top and its height, the letters' drawn size and weight. */ like: string; base: number; /** The baseline's row on the line main draws the word on (the painter's `lineBox` and `wordPlace`, the face's rise and fall). */ main: number; lift: number; own: boolean; line: { clear: number; over: number } | null; /** How far under its plate's middle or its lit face's middle (the lower of the two) the middle of its capitals stands, after its lift (over it: less than 0). */ down: number; /** The rows of the plate's ground between the word's OWN deepest tail and the rim at the foot (under 0: the tail is drawn on the rim). */ rim: number | null }
const rowsOf = new Map<string, InRow[]>();
/** The rows of two words or more, counted; and those whose baselines are not one row. */
let evenRows = 0;
const uneven: string[] = [];
/** The words short of 2 clear rows under their tail that stand lower than main draws them. */
const lower: string[] = [];
/** THE LIFT FOR A TAIL IS CAPPED (the lead's ruling (B) of Dec 7, 2026, 1:05 PM MT): the words lifted as far as the cap allows whose tail still keeps fewer than 2 clear rows, by plate and by the rows lacking: rows of the kit. */
const capped = new Map<string, Map<number, number>>();
/** His one bound of that ruling: the words whose own tail is drawn on or over the rim at the foot of the plate. */
const onRim: string[] = [];
/** By screen, window, Text size and a plate's own box: the words it shows at the moments of the carried files, each with the row of its capitals' middle. */
const places = new Map<string, Map<string, number>>();
/** The files the sixth reader named for it (his ninth table: the names of a chest's cards, the chips of a hand), by their own names; and those of them a row was judged in. */
const NAMED = ['chest/chest_summary_no_redraw_computer.json', 'chest/chest_summary_no_redraw_ipad.json', 'chest/chest_overflow_computer.json', 'chest/chest_overflow_ipad.json', 'level_up/hand_standard_computer.json', 'level_up/hand_standard_ipad.json'];
const named = new Set<string>();
/** The plates that hold a word with a tail and whose lit flat face the table does not tell. */
const unflat = new Set<string>();
const shapes = new Set<string>();
let marked = 0;
let lone = 0;
const unlone: string[] = [];
/** Every marked word on a plate of the kit, and every twin alone on its screen's file: its screen, its window's shape, its plate's box, its size as drawn and its baseline's row. */
type Rect = { x: number; y: number; width: number; height: number };
interface Stood { screen: string; shape: string; plate: Rect; base: number; size: number }
const litWords: Stood[] = [];
const loneTwins: (Stood & { told: string })[] = [];
let files = 0;

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      let items: ReturnType<typeof composed>;
      try { items = composed(file); } catch { continue; }
      files += 1;
      shapes.add(file.shape);
      const words = items.map((item, n) => ({ item, n })).filter((w): w is { item: Word; n: number } => w.item.kind === 'text' && w.item.alpha > 0);
      /** The marked words alone in the middle of a plate of the kit, and the words alone in the middle of a piece that is no plate: each with what it stands on. */
      const onPlates: { item: Word; plate: Thing; base: number }[] = [];
      const offPlates: { item: Word; plate: Thing; told: string }[] = [];
      for (const { item, n } of words) {
        const half = (item.unit ?? 1) / HALF;
        const on = under(items, n);
        const told = `${screen}/${name}: "${item.text}"`;
        const plate = on >= 0 ? items[on]! : null;
        // IN THE MIDDLE: on the plate's middle row, or on the middle row of its lit flat face where that stands off the picture's middle (a part drawn so
        // many times its word's size high, tests/ui/words-tall.test.ts: the lead's row of Dec 6, 2026, 3:19 PM MT).
        const middle = plate !== null && plate.kind !== 'text' && plate.piece !== undefined && (Math.abs(midY(plate.rect) - midY(item.rect)) <= half || Math.abs(faceMid(plate) - midY(item.rect)) <= half);
        const onPlate = middle && plate !== null && isPlate(plate);
        const beside = plate === null ? [] : words.filter((w) => w.n !== n && under(items, w.n) === on);
        // A word of one line in the middle of its box, alone in the middle of what it stands on, with a letter or a figure.
        const mate = beside.length === 1 && isGroup(item, beside[0]!.item);
        if (mate && onPlate && LETTER.test(item.text)) { grouped += 1; if (item.caps !== true) ungrouped.push(`${told} with "${beside[0]!.item.text}" on ${plate!.piece!.part}`); }
        const fits = (beside.length === 0 || mate) && LETTER.test(item.text) && item.lines === 1 && item.valign === 'middle' && (item.icon === undefined || item.icon.side !== 'top');
        // On a piece painted as the dead form of a plate that is no plate of the register: the empty twin of a lit plate; told when the file is read through.
        if (middle && !onPlate && fits && plate !== null && plate.piece !== undefined && PAINTED_DEAD.includes(plate.piece.part)) { offPlates.push({ item, plate, told }); continue; }
        if (item.caps !== true) {
          // Alone in the middle of a plate, it is marked, tail or none.
          if (fits && onPlate && TAILS.test(item.text)) unmarked.push(told);
          // A word on a bar's track is marked whatever lies in the track's well under it.
          if (fits && onPlate && plate !== null && hasWell(plate)) onBars.push(told);
          continue;
        }
        marked += 1;
        // A WORD OF A CELL OF A STAT'S PLATE (more words than two on a plate whose figure may carry a mark) is marked in its own box, on no plate alone, a dash with the figures
        // of its row: counted here and judged by tests/ui/stacked-words.test.ts ("THE CELLS OF A STAT'S PLATE", "A FIGURE AND THE PICTURE BESIDE IT").
        if (plate !== null && plate.kind !== 'text' && plate.piece !== undefined && FIGURES.has(plate.piece.part) && beside.length >= HALF) { celled += 1; continue; }
        if (!LETTER.test(item.text)) { dashes.push(told); continue; }
        if (plate !== null && hasWell(plate) && items.slice(on + 1, n).some((it) => it.kind !== 'text' && inside(it, plate) && holds(it.rect, item.rect))) overFill += 1;
        // BY THE LEAD'S RULING (A) OF DEC 7, 2026, 1:05 PM MT ("a word that the pass capitals on plates does not mark is marked and laid by its capitals") a word off a plate's middle
        // row, off every plate, or beside another word on its plate is marked as well: counted here, laid and judged by tests/ui/words-by-capitals.test.ts and tests/ui/words-middle.test.ts.
        if (!onPlate || plate === null || plate.piece === undefined) { bare.push(told); continue; }
        if (beside.length > 0 && !mate) { crowded.push(`${told} with "${beside[0]!.item.text}" on ${plate.piece.part}`); continue; }
        const face = FACES[String(item.weight)];
        // The plate as the register lays it on its box (in its own state's picture): its slices at one scale, or its whole picture.
        const laid = lay(COMMITTED, plate.piece, plate.rect);
        if (face === undefined) continue;
        // IN WHOLE ROWS, as a reader counts them on the still. The baseline's row: the capitals' middle at the
        // middle of the word's box on a whole pixel (src/ui/strip-words.ts `inkRow`), less the lift. A word
        // wider than its room is drawn smaller, its capitals and its tail with it (`fit`).
        const lift = (item as { lift?: number }).lift ?? 0;
        const fit = (item as { fit?: number }).fit ?? 1;
        const caps = face.caps * item.sizePx * fit;
        const base = Math.round(midY(item.rect) + caps / HALF) - lift;
        const own = [...item.text].some((ch) => face.tails[ch] !== undefined);
        if (own) tails += 1; else tailless += 1;
        if (lift > 0) {
          lifted.set(plate.piece.part, (lifted.get(plate.piece.part) ?? 0) + 1);
          farthest.set(plate.piece.part, Math.max(farthest.get(plate.piece.part) ?? 0, lift));
          if (!own) liftedBare += 1;
        }
        onPlates.push({ item, plate, base });
        if (canTail(item.text) && BOXED.has(`${file.screen_id} ${plate.piece.part}`)) { boxedWords += 1; continue; }
        // ONE ROW: the words alone on plates of the same rows, their own boxes on the same rows, their letters of one size and weight.
        // A TILTED PLATE STANDS ON NO ROW WITH AN UPRIGHT ONE, and is no like plate of it (the lead's word of Dec 6, 2026, 6:44 PM MT on the kit builder's pick 1, told by him at 8:24 PM MT: "the middle card of the fan is no
        // row with its tilted neighbours, its name by its middle"): the plate's turn is of its row and of its kind.
        const key = `${screen}/${name} ${[plate.rect.y, plate.rect.height, item.rect.y, item.rect.height, item.sizePx * fit, item.weight, plate.turn ?? 0].join(' ')}`;
        const row = rowsOf.get(key) ?? [];
        rowsOf.set(key, row);
        // MAIN'S LINE: the word's one line in the middle of its box, its baseline on a whole point, as the painter places a word that is not marked (the face's rise and fall in whole points, as the browser tells them).
        const unit = item.unit ?? 1;
        const line = item.sizePx * Math.max(item.lineHeight, 1);
        const main = paint.wordPlace(item.rect, 'center', 'middle', 0, paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round((LINE.rise * item.sizePx) / unit), fall: Math.round((LINE.fall * item.sizePx) / unit), unit }), fit).y;
        const likeKey = [plate.piece.part, plate.rect.height, item.rect.y - plate.rect.y, item.rect.height, item.sizePx * fit, item.weight, plate.turn ?? 0].join(' ');
        const word: InRow = { told, part: plate.piece.part, like: likeKey, judged: own || (canTail(item.text) && TURNING.has(`${file.screen_id} ${plate.piece.part}`)), base, main, lift, own, line: null, down: 0, rim: null };
        if (canTail(item.text) && TURNING.has(`${file.screen_id} ${plate.piece.part}`)) turningSeen.add(`${file.screen_id} ${plate.piece.part}`);
        row.push(word);
        if (word.judged) likeJudged.add(likeKey);
        // ONE PLACE AT TWO MOMENTS: the words one plate shows at one place of one screen, window and Text size, each with the row of its capitals' middle.
        const place = [screen, file.shape, file.text_scale, plate.piece.part, plate.rect.x, plate.rect.y, plate.rect.width, plate.rect.height].join(' ');
        const shown = places.get(place) ?? new Map<string, number>();
        places.set(place, shown);
        shown.set(item.text, base - caps / HALF);
        // ONE PLATE AT TWO MOMENTS: how far under its plate's top the baseline stands, by window, plate and letters' size.
        const like = [file.shape, word.judged ? 'on a tail\'s line' : lift > 0 ? 'with its row on a tail\'s line' : 'in the middle', plate.piece.part, plate.piece.state ?? '', plate.rect.height, item.rect.y - plate.rect.y, item.rect.height, item.sizePx * fit, item.weight].join(' ');
        const bothKey = [file.shape, plate.piece.part, plate.rect.height, item.rect.y - plate.rect.y, item.rect.height, item.sizePx * fit, item.weight].join(' ');
        const kinds = both.get(bothKey) ?? { judged: '', kept: '' };
        both.set(bothKey, kinds);
        if (word.judged) kinds.judged ||= told; else kinds.kept ||= told;
        const seen = moments.get(like) ?? { least: Infinity, most: -Infinity, at: told, files: new Set<string>() };
        moments.set(like, seen);
        seen.files.add(`${screen}/${name}`);
        if (base - plate.rect.y > seen.most) { seen.most = base - plate.rect.y; seen.at = told; }
        seen.least = Math.min(seen.least, base - plate.rect.y);
        const edge = laid.kind === 'slices' || laid.kind === 'whole' ? EDGES[laid.part] : undefined;
        if ((laid.kind !== 'slices' && laid.kind !== 'whole') || edge?.face === undefined) continue;
        // THE PLATE'S LINE IS TOLD BY THE FACE'S DEEPEST TAIL at the word's drawn size, whatever letters the word
        // holds. The tail's last inked row: the painter's baseline is the row under the capitals' last, and a
        // tail of so many px inks so many rows from it, to the nearest whole.
        const deepest = Math.max(...Object.values(face.tails)) * item.sizePx * fit;
        const tailRow = base + Math.round(deepest) - WHOLE_PX;
        // THE LIT FLAT FACE as laid (the lead's rulings of 4:09, 5:37 and 6:41 AM MT): from the first whole row
        // under the top's shade and highlight to its last row (`lastRow`: of which more than `ROW_SHARE` is the face's; wholly the face's where the face fades to its foot; `flat`; the
        // face where the table tells no such rows).
        if (edge.flat === undefined && own) unflat.add(laid.part);
        const [topIn, footIn] = edge.flat ?? [edge.face[1], edge.face[3]];
        const scale = laid.kind === 'slices' ? laid.scale : laid.height / edge.size[1];
        const top = Math.max(plate.rect.y, laid.y) + topIn * scale;
        // A TAIL MAY STAND ON THE BOTTOM SHADE of the plates so named (`SHADE`): there the clear rows are counted to the last row of the ground before the gold line (`face`).
        const shade = SHADE.has(plate.piece.part);
        const foot = Math.min(plate.rect.y + plate.rect.height, laid.y + (laid.kind === 'slices' ? laid.height * scale : laid.height)) - (shade ? edge.face[3]! : footIn) * scale;
        const fades = FADES.has(plate.piece.part);
        if (fades) { fadeWords += 1; if (lastRow(foot, true) < lastRow(foot, false)) fadeHalves += 1; }
        if (shade) { shadeWords += 1; if (lift > 0 && lastRow(foot, fades) - (tailRow + lift) >= CLEAR_PX) shadeLifts.push(`${told} on ${plate.piece.part}: lifted ${lift} px where its tail in the middle keeps ${lastRow(foot, fades) - (tailRow + lift)} rows to the gold line`); }
        word.line = { clear: lastRow(foot, fades) - tailRow, over: base - Math.round(caps) - Math.ceil(top - HAIR) };
        const body = base - (Math.round(caps) + WHOLE_PX) / HALF;
        const litFoot = Math.min(plate.rect.y + plate.rect.height, laid.y + (laid.kind === 'slices' ? laid.height * scale : laid.height)) - footIn * scale;
        word.down = Math.max(body - midY(plate.rect), body - (top + litFoot) / HALF);
        // A TAIL COMES NO NEARER THAN 2 ROWS TO THE INNER RIM: the plate's ground (`face`) as laid, from the first row under its top rim to the last before its foot's.
        const ground = { top: Math.max(plate.rect.y, laid.y) + edge.face[1]! * scale, foot: Math.min(plate.rect.y + plate.rect.height, laid.y + (laid.kind === 'slices' ? laid.height * scale : laid.height)) - edge.face[3]! * scale };
        const toRim = lastRow(ground.foot, fades) - tailRow;
        const ownTail = Math.max(0, ...[...item.text].map((ch) => face.tails[ch] ?? 0)) * item.sizePx * fit;
        if (own) word.rim = lastRow(ground.foot, fades) - (base + Math.round(ownTail) - WHOLE_PX);
        const rise = base - Math.round(caps) - Math.ceil(ground.top - HAIR);
        if (RIM.has(plate.piece.part)) toRimOf.set(told, toRim);
        if (word.judged && toRim < CLEAR_PX && rise > 0 && !RIM.has(plate.piece.part)) rimOpen.set(plate.piece.part, (rimOpen.get(plate.piece.part) ?? 0) + 1);
        if (word.judged && RIM.has(plate.piece.part)) {
          rimWords += 1;
          if (toRim < CLEAR_PX && rise > 0) nearRim.push(`${told} on ${plate.piece.part}: its tail ${toRim} rows from the inner rim, and ${rise} rows of the ground over its capitals`);
        }
      }
      // A LIT PLATE AND ITS EMPTY TWIN: a word on a piece that is no plate, of the size and in the box of a marked word on a plate of the kit of that size, is marked and stands on that word's line.
      for (const { item, plate, told } of offPlates) {
        const fit = (item as { fit?: number }).fit ?? 1;
        const like = onPlates.find((w) => w.item.weight === item.weight && Math.abs(w.item.sizePx * ((w.item as { fit?: number }).fit ?? 1) - item.sizePx * fit) <= HAIR && Math.abs(w.plate.rect.width - plate.rect.width) <= HAIR
          && Math.abs(w.plate.rect.height - plate.rect.height) <= HAIR && Math.abs(w.item.rect.y - w.plate.rect.y - (item.rect.y - plate.rect.y)) <= HAIR && Math.abs(w.item.rect.height - item.rect.height) <= HAIR);
        // A TWIN WITH NO LIT LIKE PLATE ON ITS SCREEN (the chest's spent Redraw, its lit plate another moment of the screen): with no letter that has a tail it keeps its mark, its
        // capitals in the middle of its box, where the word of its lit plate stands when that word is alone on it (a word with no tail is held by its middle alone); with one it is left.
        if (like === undefined) {
          if (!TAILS.test(item.text)) {
            lone += 1;
            if (item.caps === true) marked += 1; else unlone.push(told);
            const face = FACES[String(item.weight)];
            if (face !== undefined) loneTwins.push({ screen, shape: file.shape, plate: plate.rect, base: Math.round(midY(item.rect) + (face.caps * item.sizePx * fit) / HALF) - ((item as { lift?: number }).lift ?? 0), size: item.sizePx * fit, told });
          } else if (item.caps === true) { marked += 1; bare.push(told); }
          continue;
        }
        twins += 1;
        const face = FACES[String(item.weight)];
        if (item.caps !== true || face === undefined) { twinless.push(`${told}: not marked, beside "${like.item.text}" on a plate of its size`); continue; }
        marked += 1;
        const base = Math.round(midY(item.rect) + (face.caps * item.sizePx * fit) / HALF) - ((item as { lift?: number }).lift ?? 0);
        const apart = Math.abs(base - plate.rect.y - (like.base - like.plate.rect.y));
        if (apart >= WHOLE_PX - HAIR) twinless.push(`${told}: its baseline ${(base - plate.rect.y).toFixed(1)} px under its box's top, that of "${like.item.text}" ${(like.base - like.plate.rect.y).toFixed(1)} px under its plate's`);
      }
      for (const lit of onPlates) litWords.push({ screen, shape: file.shape, plate: lit.plate.rect, base: lit.base, size: lit.item.sizePx * ((lit.item as { fit?: number }).fit ?? 1) });
      // Row by row: one baseline; and the plate's line by the word of the row whose tail would hang nearest the foot.
      for (const [key, row] of rowsOf) {
        if (!key.startsWith(`${screen}/${name} `)) continue;
        if (row.length > 1) {
          evenRows += 1;
          if (NAMED.includes(`${screen}/${name}`)) named.add(`${screen}/${name}`);
          const bases = row.map((w) => w.base);
          if (Math.max(...bases) !== Math.min(...bases)) uneven.push(`${row.map((w) => `${w.told} at y ${w.base}`).join(', ')} on ${row[0]!.part}: ${Math.max(...bases) - Math.min(...bases)} px between baselines`);
        }
        const lined = row.filter((w): w is InRow & { line: NonNullable<InRow['line']> } => w.line !== null && w.judged);
        // A row with no word that holds a tail: it keeps the middle; where a tail would be short there, it is counted by plate.
        if (lined.length === 0) {
          for (const w of row) {
            // LIKE PLATES OF ONE SCREEN SHARE ONE LINE (the lead's ruling of 12:06 PM MT on the seventh reader's row 374, his row 382): a word with no tail is lifted with a like plate of its file that holds one, in a column as in a row.
            if (w.lift > 0 && !likeJudged.has(w.like)) needless.push(`${w.told} on ${w.part}: lifted ${w.lift} px, and no word of its row or of a like plate of its file holds a tail`);
            if (w.line !== null && w.line.clear < CLEAR_PX) spared.set(w.part, (spared.get(w.part) ?? 0) + 1);
          }
          continue;
        }
        const nearest = lined.reduce((a, w) => (w.line.clear < a.line.clear ? w : a));
        const lacking = CLEAR_PX - nearest.line.clear;
        // A PLATE TOO LOW FOR ITS LETTERS: lifted to 2 clear rows, the capitals would stand over the face's first row.
        const tooLow = lacking > 0 && nearest.line.over < lacking;
        // THE BOUND (the lead's ruling 163 of 8:05 AM MT): "no ink of a capital stands outside the lit flat face. Where line (ii) would lift the capitals' top off the face, the word comes down
        // until the capitals' top is on the face's first row": on such a plate the capitals' first row is the face's first (or, unlifted, over it already), or the word stands on main's line where that is higher.
        const onFirst = nearest.line.over === 0 || (nearest.lift === 0 && nearest.line.over < 0);
        for (const w of lined) {
          const [lows, highs] = [low, high];
          if (w.line.clear < CLEAR_PX) {
            // NOTHING WORSE THAN MAIN: a tail short of its 2 rows hangs no lower than on main's line.
            if (w.own && w.base > w.main + HAIR) lower.push(`${w.told} on ${w.part}: ${w.line.clear} clear rows under its tail, its baseline at y ${w.base}, on main's line at y ${w.main}`);
            // A TAIL ON THE RIM (the lead's bound of ruling (B)): the word's own tail drawn on or over the rim at the plate's foot.
            if (w.own && w.rim !== null && w.rim < 0) onRim.push(`${w.told} on ${w.part}: its tail ${-w.rim} rows onto the rim (lift ${w.lift})`);
            if (tooLow && (onFirst || nearest.base <= nearest.main + HAIR)) {
              short.set(w.part, (short.get(w.part) ?? 0) + 1);
              const by = lacks.get(w.part) ?? new Map<number, number>();
              lacks.set(w.part, by);
              by.set(CLEAR_PX - w.line.clear, (by.get(CLEAR_PX - w.line.clear) ?? 0) + 1);
            }
            // THE LIFT FOR A TAIL IS CAPPED (ruling (B)): lifted as far as the cap, or as far as keeps the middle of its capitals (or of a word of its row) within the cap of the middle of its plate.
            else if (w.lift >= TAIL_LIFT_MOST_PX || row.some((x) => x.down - WHOLE_PX < -TAIL_LIFT_MOST_PX - HAIR)) {
              const by = capped.get(w.part) ?? new Map<number, number>();
              capped.set(w.part, by);
              by.set(CLEAR_PX - w.line.clear, (by.get(CLEAR_PX - w.line.clear) ?? 0) + 1);
            }
            else lows.push(`${w.told} on ${w.part}: ${w.line.clear} clear rows under a tail (lift ${w.lift}; the capitals' first row ${w.line.over} under the face's first; the capitals' middle ${w.down.toFixed(1)} px under the middle)`);
          }
          // A LIFT WITH NO NEED: lifted, and more than 2 rows clear under a tail.
          if (w === nearest && w.lift > 0 && w.line.clear > CLEAR_PX) highs.push(`${w.told} on ${w.part}: lifted ${w.lift} px, ${w.line.clear} clear rows under a tail`);
          // On a plate too low: past the face's first row and past main's line. A PLATE NAMED FOR THE INNER RIM (the lead's ruling (B) of 10:35 AM MT: the boss's name keeps T52's row, over main's)
          // may stand over main's line as far as its tail then keeps exactly the 2 rows to the inner rim, and no farther.
          if (w === nearest && w.lift > 0 && tooLow && w.line.over < 0 && w.base < w.main - HAIR && toRimOf.get(w.told) !== CLEAR_PX) highs.push(`${w.told} on ${w.part}: lifted ${w.lift} px past the face's first row and past main's line (y ${w.main}): the capitals' first row ${w.line.over} under the face's first, ${w.line.clear} rows clear under a tail`);
        }
      }
      rowsOf.clear();
      likeJudged.clear();
    }
  }
}, CAPS_MS);

const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });

describe('a word is set up and down by its capitals only where it stands alone in the middle of a plate', () => {
  it('every carried file is read in each of the windows the files are drawn for, and words are marked', () => {
    expect(files).toBeGreaterThan(shapes.size);
    expect(shapes.size).toBeGreaterThan(1);
    expect(marked).toBeGreaterThan(files / HALF);
  }, CAPS_MS);

  it('(i) BY RULING (A) (the lead, Dec 7, 2026, 1:05 PM MT: "a word that the pass capitals on plates does not mark is marked and laid by its capitals") a word off the middle row of every plate is marked as well: a heading with no plate stands by its capitals in its own box; such words are counted here and laid and judged by words-by-capitals.test.ts', () => {
    console.log(`caps-on-plates: words marked off the middle row of every plate of the kit (ruling (A)): ${bare.length}`);
    expect(bare.length).toBeGreaterThan(shapes.size);
  }, CAPS_MS);

  it('(iii) BY RULING (A) two words on one plate are marked both, each by its capitals in its own box (a block of lines by words-by-capitals.test.ts): counted here, and on no plate\'s line of a tail', () => {
    console.log(`caps-on-plates: words marked beside another word on their plate (ruling (A)): ${crowded.length}`);
    expect(crowded.length).toBeGreaterThan(shapes.size);
  }, CAPS_MS);

  it('ONE PLATE, ONE LINE of the buy button (the seventh reader\'s row 161): a word and the figure after it with its icon, one group on their plate, are marked both, so the word stands by its capitals as it does alone on that plate', () => {
    expect(grouped).toBeGreaterThan(shapes.size);
    expect(told(ungrouped)).toEqual(told([]));
  }, CAPS_MS);

  it('(ii) a word with a tail, alone in the middle of a plate, is marked as its neighbours are', () => {
    expect(tails).toBeGreaterThan(shapes.size);
    expect(told(unmarked)).toEqual(told([]));
  }, CAPS_MS);

  it('(i) and (ii) ONE PLATE, ONE LINE, of a word with a tail: 2 rows of the lit flat face or more are clear under the tail with the capitals in the middle, exactly 2 where the word is lifted; on a plate too low for its letters the capitals\' top stands on the face\'s first row, or the word on main\'s line, or (on a plate named for the inner rim) on the line that leaves its tail exactly 2 rows to that rim; and THE LIFT FOR A TAIL IS CAPPED (the lead\'s ruling (B) of Dec 7, 2026, 1:05 PM MT: "the lift for a tail is capped at 2 px [...] A tail that then keeps fewer than 2 clear rows to the last row of the lit face is LISTED as a row of the kit (plate too low for its letters, D2), not lifted further"): a word short of its 2 rows is lifted as far as the cap, or as far as keeps the middle of its capitals within the cap of the middle of its plate, and is listed', () => {
    console.log(`caps-on-plates: THE KIT'S ROWS BY RULING (B), a tail short of 2 clear rows after the capped lift: ${[...capped.entries()].sort().map(([part, by]) => `${part} ${[...by.values()].reduce((a, b) => a + b, 0)} (${[...by.entries()].sort((a, b) => a[0] - b[0]).map(([rows, n]) => `${rows} short: ${n}`).join(', ')})`).join(', ') || 'none'}`);
    console.log(`caps-on-plates: words lifted to leave a tail 2 clear rows, by their plate: ${[...lifted.entries()].sort().map(([part, count]) => `${part} ${count} (at most ${farthest.get(part)!.toFixed(1)} px)`).join(', ') || 'none'}`);
    console.log(`caps-on-plates: words of small letters on a plate laid by its word's box, judged by tests/ui/boxed-plates.test.ts and not here: ${boxedWords}`);
    console.log(`caps-on-plates: THE PLATES THAT BREAK THE RULE: under 2 clear rows on a plate that is not too low: ${low.length}; lifted with no need: ${high.length}${[...low, ...high].slice(0, SHOWN).map((f) => `\n  ${f}`).join('')}`);
    console.log(`caps-on-plates: THE KIT'S ROWS, a plate too low for its letters (under 2 clear rows with the capitals on the face's first row or over it): ${[...short.entries()].sort().map(([part, count]) => `${part} ${count} (${[...(lacks.get(part) ?? new Map<number, number>()).entries()].sort((a, b) => a[0] - b[0]).map(([rows, n]) => `${rows} short: ${n}`).join(', ')})`).join(', ') || 'none'}`);
    expect(told(low)).toEqual(told([]));
    expect(told(high)).toEqual(told([]));
  }, CAPS_MS);

  it('A TAIL MAY STAND ON THE BOTTOM SHADE (the lead\'s ruling of 10:06 AM MT on the chest\'s name strips; the seventh reader\'s rows 361 to 363): on a plate so named no word is lifted whose tail, with the capitals in the middle of the lit face, keeps 2 rows or more to the gold line', () => {
    expect(SHADE.size).toBeGreaterThan(0);
    expect(shadeWords).toBeGreaterThan(0);
    expect(shadeLifts.slice(0, SHOWN), `${shadeLifts.length} of ${shadeWords} words`).toEqual([]);
  }, CAPS_MS);

  it('A PLATE WHOSE ROW OF THE REGISTER NAMES ITS HEIGHT IN ITS WORD\'S SIZE (`words_tall`; the lead\'s ruling of 7:21 AM MT on the strip "Escaping": "no fewer than 2 clear rows of the face over the capital as well as under the tail") is not too low for its letters, in any window at any Text size', () => {
    const tall = Object.entries(COMMITTED.parts as Record<string, { words_tall?: number }>).filter(([, row]) => row.words_tall !== undefined).map(([part]) => part);
    expect(tall.length).toBeGreaterThan(0);
    expect(tall.filter((part) => short.has(part)).map((part) => `${part}: ${short.get(part)} words on a face too low`)).toEqual([]);
  }, CAPS_MS);

  it('A WORD WITH NO TAIL IS HELD BY ITS MIDDLE ALONE (the lead\'s ruling of 9:11 AM MT: "line (ii) binds a plate only where the word carries a letter with a tail"; the seventh reader\'s rows 310 and 311, the one large strip\'s name 3 px over the middle): it is lifted only where a word of its row holds a tail', () => {
    console.log(`caps-on-plates: marked words with no tail of their own: ${tailless}; of them lifted with a word of their row that holds one: ${liftedBare}`);
    console.log(`caps-on-plates: words that keep the middle where a tail, had they one, would be short of 2 rows, by plate: ${[...spared.entries()].sort().map(([part, count]) => `${part} ${count}`).join(', ') || 'none'}`);
    expect(tailless).toBeGreaterThan(shapes.size);
    expect(told(needless)).toEqual(told([]));
  }, CAPS_MS);

  it('(iii) a lit plate and its empty twin are like plates: a word alone in the middle of a piece that is no plate, of the size and in the box of a marked word on a plate of that size, stands on that word\'s line', () => {
    console.log(`caps-on-plates: words on the empty twin of a lit plate: ${twins}`);
    expect(twins).toBeGreaterThan(0);
    expect(told(twinless)).toEqual(told([]));
  }, CAPS_MS);

  it('a twin with no lit like plate on its screen and no letter with a tail keeps its mark: its capitals in the middle of its box, where its lit plate\'s word stands in the screen\'s other moment', () => {
    console.log(`caps-on-plates: words on an empty twin with no lit like plate on their screen, with no tail: ${lone}; not marked: ${unlone.length}`);
    expect(lone).toBeGreaterThan(0);
    expect(told(unlone)).toEqual(told([]));
  }, CAPS_MS);

  it('such a twin stands on the line of its lit plate\'s word: in another file of its screen, in the same window, a marked word of its size stands on a plate of the kit in the twin\'s box, on the same row', () => {
    const same = (a: Rect, b: Rect): boolean => Math.abs(a.x - b.x) <= HAIR && Math.abs(a.y - b.y) <= HAIR && Math.abs(a.width - b.width) <= HAIR && Math.abs(a.height - b.height) <= HAIR;
    const astray: string[] = [];
    let found = 0;
    for (const twin of loneTwins) {
      const lit = litWords.filter((w) => w.screen === twin.screen && w.shape === twin.shape && Math.abs(w.size - twin.size) <= HAIR && same(w.plate, twin.plate));
      if (lit.length === 0) { astray.push(`${twin.told}: no lit plate in its box in another file of its screen`); continue; }
      found += 1;
      const off = lit.find((w) => Math.abs(w.base - twin.base) >= WHOLE_PX - HAIR);
      if (off !== undefined) astray.push(`${twin.told}: its baseline on row ${twin.base}, its lit plate's word on row ${off.base}`);
    }
    console.log(`caps-on-plates: twins alone on their file whose lit plate stands in their box in another file of their screen: ${found} of ${loneTwins.length}; off its line: ${astray.length}`);
    expect(found).toBeGreaterThan(0);
    expect(told(astray)).toEqual(told([]));
  }, CAPS_MS);

  it('one plate at two moments: in one window the words of one size and kind (with a tail; with none, in the middle; with none, lifted with a word of its row) on one plate stand as far under the plate\'s top, to the rows the plate itself falls on', () => {
    const mixed = [...both.values()].filter((k) => k.judged !== '' && k.kept !== '');
    console.log(`caps-on-plates: a plate and letters' size that hold a word with a tail at one moment and a word with none, in the middle, at another (the lead's ruling of 9:11 AM MT): ${mixed.length}${mixed.slice(0, SHOWN).map((k) => `\n  ${k.judged} and ${k.kept}`).join('')}`);
    const shared = [...moments.entries()].filter(([, m]) => m.files.size > 1);
    const apart = shared.filter(([, m]) => m.most - m.least >= MOMENT_PX - HAIR).map(([key, m]) => `${m.at} (${key}): ${(m.most - m.least).toFixed(1)} px between its lines in ${m.files.size} files`);
    console.log(`caps-on-plates: plates that carry words of one size in two files or more of one window: ${shared.length}; the farthest apart ${Math.max(0, ...shared.map(([, m]) => m.most - m.least)).toFixed(1)} px`);
    expect(shared.length).toBeGreaterThan(shapes.size);
    expect(told(apart)).toEqual(told([]));
  }, CAPS_MS);

  it('the tail\'s clear rows are counted to the last row of the plate\'s LIT FLAT FACE: the table tells it of every plate that holds a word with a tail', () => {
    expect([...unflat].sort()).toEqual([]);
  }, CAPS_MS);

  it.skipIf(!PILLOW)('THE BOUND OF A PLATE THAT FADES (the lead\'s D1 of 8:08 AM MT): the carried table of the faces\' rows is what the script reads from the kit\'s own pictures, a row of the face while its light is within 4 levels of the face\'s light beside the word', () => {
    const said = spawnSync('python3', [fileURLToPath(new URL('./fit/part-edges.py', import.meta.url)), '--check'], { encoding: 'utf8' });
    expect(`${said.status} ${said.stdout.trim()}`).toMatch(/^0 part-edges: \d+ parts, as carried$/);
  }, CAPS_MS);

  it('A PLATE WHOSE WORD CHANGES IN PLACE KEEPS ONE LINE (the lead\'s bound (2) of 10:11 AM MT: "a plate whose word changes in place under the player\'s eye [...] keeps ONE line for all the words it can show: the lifted line if any of them has a tail, else the middle; no word hops when it changes"): the words one plate shows at one place of one screen, in one window and Text size, at the moments of the carried files stand by their capitals on one line (a word drawn smaller stands in the same middle)', () => {
    const turned = [...places.entries()].filter(([, shown]) => shown.size > 1);
    const hops = turned.filter(([, shown]) => Math.max(...shown.values()) - Math.min(...shown.values()) >= WHOLE_PX - HAIR).map(([place, shown]) => `${place}: ${[...shown.entries()].map(([text, base]) => `"${text}" at y ${base}`).join(', ')}`);
    console.log(`caps-on-plates: places where one plate shows two words or more at two moments: ${turned.length}; with a hop: ${hops.length}${hops.slice(0, SHOWN).map((h) => `\n  ${h}`).join('')}`);
    expect(turned.length).toBeGreaterThan(shapes.size);
    expect(told(hops)).toEqual(told([]));
  }, CAPS_MS);

  it('A FACE THAT FADES TO ITS FOOT (src/ui/tail-plates.json `fades`; the lead\'s word of 6:44 PM MT: "a clear row is a whole row of the still"): every plate so named holds a word with a tail in the carried files, and at some place its foot falls inside a row, which is then no row of its face', () => {
    console.log(`caps-on-plates: words with a tail on a plate whose face fades to its foot: ${fadeWords}; of them on a plate whose foot falls inside a row: ${fadeHalves}`);
    expect(FADES.size).toBeGreaterThan(0);
    expect(fadeWords).toBeGreaterThan(0);
    expect(fadeHalves).toBeGreaterThan(0);
  }, CAPS_MS);

  it('every plate the table calls one whose word changes in place (src/ui/tail-plates.json `turning`) carries a marked word of small letters in its screen\'s carried files', () => {
    expect(TURNING.size).toBeGreaterThan(0);
    expect([...TURNING].filter((key) => !turningSeen.has(key)).sort()).toEqual([]);
  }, CAPS_MS);

  it('ONE BASELINE IN A ROW: the marked words that stand alone on plates of one row, their letters of one size, stand on one baseline (a lift is the row\'s)', () => {
    console.log(`caps-on-plates: rows of two marked words or more on plates of one row: ${evenRows}`);
    expect(evenRows).toBeGreaterThan(shapes.size);
    expect([...named].sort()).toEqual([...NAMED].sort());
    expect(told(uneven)).toEqual(told([]));
  }, CAPS_MS);

  it('A TAIL COMES NO NEARER THAN 2 ROWS TO THE INNER RIM (the lead\'s ruling of 4:09 AM MT; his ruling (B) of 10:35 AM MT on the sixth reader\'s sixteenth table, the boss name on the computer: "T52\'s row stays", the base one row higher than main\'s and 2 clear rows under the tail): on the plates so named (src/ui/tail-plates.json `rim`: the boss\'s name plate), too low for their letters, a word on a tail\'s line keeps 2 rows of the plate\'s ground under its tail wherever its capitals can rise and stay on that ground', () => {
    console.log(`caps-on-plates: words on a tail's line on the plates named for the inner rim: ${rimWords}; nearer than 2 rows to it with room to rise: ${nearRim.length}; on the other plates (main's line kept, not held here): ${[...rimOpen.entries()].sort().map(([part, n]) => `${part} ${n}`).join(', ') || 'none'}`);
    expect(rimWords).toBeGreaterThan(0);
    expect(told(nearRim)).toEqual(told([]));
  }, CAPS_MS);

  it('A TAIL ON THE RIM IS A FAULT, NAMED AND NOT LIFTED FURTHER (the lead\'s one bound of ruling (B), Dec 7, 2026, 1:05 PM MT: "a tail that would then be drawn on or over the RIM of the plate is a FAULT, named in your hand-in with a crop at true size, and still not lifted further; the kit row for those comes first"): the words whose own tail is drawn on the rim at their plate\'s foot are listed, each lifted no further than the cap; and the words short of 2 clear rows that stand lower than on main\'s line (his ruling changes "nothing worse than main" for them: the capitals in the middle come first) are counted', () => {
    // By plate and Text size (a file of a larger Text size names it in its own name), with the deepest and one word of each.
    const plates = new Map<string, { count: number; deep: number; at: string }>();
    for (const f of onRim) {
      const key = `${/ on (\S+): /.exec(f)?.[1] ?? ''} at Text ${/_t(\d+)\.json/.exec(f)?.[1] ?? 'as carried'}`;
      const rows = Number(/its tail (\d+) rows/.exec(f)?.[1]);
      const of = plates.get(key) ?? { count: 0, deep: 0, at: f };
      plates.set(key, of);
      of.count += 1;
      if (rows > of.deep) { of.deep = rows; of.at = f; }
    }
    console.log(`caps-on-plates: TAILS ON THE RIM (ruling (B), a fault of the kit's row): ${onRim.length}${[...plates.entries()].sort().map(([key, of]) => `\n  ${key}: ${of.count}, the deepest ${of.at}`).join('')}\n  AT THE TEXT SIZE AS CARRIED, each: ${onRim.filter((f) => !/_t\d+\.json/.test(f)).join('; ') || 'none'}`);
    console.log(`caps-on-plates: words short of 2 clear rows that stand lower than on main's line (ruling (B)): ${lower.length}${lower.slice(0, SHOWN).map((f) => `\n  ${f}`).join('')}`);
    expect(onRim.filter((f) => !/\(lift [0-9.]+\)$/.test(f))).toEqual([]);
    expect(onRim.map((f) => Number(/\(lift ([0-9.]+)\)$/.exec(f)?.[1])).filter((lift) => lift > TAIL_LIFT_MOST_PX)).toEqual([]);
  }, CAPS_MS);

  it('the words of the cells of a stat\'s plate (the pause\'s four) are marked each in its own box: counted here, judged by stacked-words.test.ts', () => {
    console.log(`caps-on-plates: marked words of the cells of a stat's plate: ${celled}`);
    expect(celled).toBeGreaterThan(0);
  }, CAPS_MS);

  it('a word with no letter and no figure (a dash) is not marked: it has no capital to stand by, and keeps the file\'s own line', () => {
    expect(told(dashes)).toEqual(told([]));
  }, CAPS_MS);

  it('a bar\'s fill is no second plate: a word alone in the middle of a bar\'s track is marked whatever share its fill shows', () => {
    console.log(`caps-on-plates: marked words on a bar's track with its fill under them: ${overFill}`);
    expect(overFill).toBeGreaterThan(0);
    expect(told(onBars)).toEqual(told([]));
  }, CAPS_MS);
});
