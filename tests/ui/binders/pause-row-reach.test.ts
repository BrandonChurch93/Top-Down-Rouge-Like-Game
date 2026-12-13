// NO WORD OF A ROW OF THE BUILD LIST IS OUT OF REACH: EVERY WORD OF EVERY ROW STANDS WHOLE IN THE LIST'S WINDOW AT
// SOME PLACE THE LIST CAN STAND, IN EVERY WINDOW AT EACH OF THE THREE TEXT SIZES (row O3255 of the keeper's list).
//
// A GUARD OF WHAT WAS MEASURED, green over main. The red before it (tests/ui/binders/pause-row-window.test.ts of
// 2bb8779e7e580e40f52d7d31db0cdb075232cc3a, never joined) held that no row is higher than the list's window, and
// found rows that are. The lead ruled it no fault (his mail of Dec 11, 2026: "NOT A FAULT ... NOTHING IS BUILT
// ... turn it into a guard of what was measured (no ink of a Build row out of reach at the three Text sizes), on
// a head of its own"): a row higher than its window is read by moving the list. What must hold is that the
// moving reaches all of it, and that is held here.
//
// WHAT IS READ: every row a ride can show alone, bound by the Pause's binder in every carried file of the build
// (each window at each Text size) and composed in the window of its family: each weapon of the data at each
// rank, each final form (evolved, fusion), and each relic at each rank. A word of the row is a text the composer
// lays on the row's plate. It is WHOLE where the composer gives it no `clip` (src/ui/compose.ts: "An item whole
// in sight has none"), or where the clip it carries takes none of its INK (the PICK at `inkWhole` below, with its
// undo); a word wholly out of the window is not laid.
// THE PLACES THE LIST CAN STAND are the composer's own: none at its top, as far as the list's `over` at its end
// (`Composed.scrolls`), and any place between. A word whole at neither end is asked for at the place that puts
// its own top at the window's top, and then at the place that puts its foot at the window's foot.
// NOT READ HERE: the pictures of a row (its item's art, its plate's edge); the page's own moving of the list by a
// finger, a wheel or a stick (that the page can stand at every place the composer allows is another test's).
// THE BED, as tests/ui/binders/pause-row-lines.test.ts lays its own: a ride just begun, its build given by hand,
// one slot a build. No word and no number of the game is typed here.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { relics, settingNumber, weapons } from '../../../src/data/index';
import { fusions } from '../../../src/data/weapons';
import { named } from '../../../src/ui/bind';
import { bodyOf } from '../../../src/ui/binders/g2/row-lines';
import { bind } from '../../../src/ui/binders/pause';
import type { Item } from '../../../src/ui/compose';
import { shownItem } from '../../../src/ui/item-art';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import type { Rect } from '../../../src/ui/window-rule';
import { TIMES_OVER } from '../fit/patience';
import { FAMILIES, G2_READS_FILES_MS, TEXT_SIZES, carried, composedOf } from './g2-kit';
import { ROW_PLATE } from './g2-row-lines';

/** What the whole file took alone and niced, in milliseconds (Dec 11, 2026, on main e6621f0f): its hook binds and composes every row in every carried file of the build. */
const FILE_TOOK_MS = 16_000;
/** The time limit of every test and of the hook of this file, a number of its own: the time it took, times over as the walks have it (tests/ui/fit/patience.ts), and never less than a file that reads the carried files (tests/ui/binders/g2-kit.ts). */
const REACH_MS = Math.max(G2_READS_FILES_MS, FILE_TOOK_MS * TIMES_OVER);
vi.setConfig({ testTimeout: REACH_MS });

const [SCREEN, BUILD, LIST] = ['pause', 'pause_build', 'build list'] as const;
const NONE = [].length;
const ONE = [SCREEN].length;
/** The place of a box's height in its four lengths (src/ui/layouts/SCHEMA.md: x, y, width, height). */
const TALL = 3;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** The places of a box's left, top and width in its four lengths (the same SCHEMA.md line as TALL). */
const [LEFT, TOP, WIDE] = [NONE, ONE, ONE + ONE] as const;
/** Half: of the room of lines a word may take more than it takes, and of a box for its middle. */
const HALF = ONE + ONE;
/** How far over the list's top the made case of the box sets a word's box, in the file's units: as far as the one name of the files stands (the print of Dec 13, 2026). */
const OVER_TOP = ONE + ONE;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;

type Form = 'base' | 'evolved' | 'fusion';
type Kind = 'weapon' | 'relic';
/** One slot, alone in its build: the weapons and the relics of the data, the fusions, every rank to the last. */
interface Held { kind: Kind; item: string; rank: number; form: Form }
const CAP = settingNumber('rank_cap');
const RANKS = Array.from({ length: CAP }, (_, i) => i + ONE);
const BASES = Object.keys(weapons);
const RELICS: string[] = [...relics.order];
const HELD: Held[] = [
  ...RANKS.flatMap((rank) => [
    ...BASES.map((item): Held => ({ kind: 'weapon', item, rank, form: 'base' })),
    ...RELICS.map((item): Held => ({ kind: 'relic', item, rank, form: 'base' })),
  ]),
  ...BASES.filter((id) => shownItem({ item: id, form: 'evolved' }) !== id).map((item): Held => ({ kind: 'weapon', item, rank: CAP, form: 'evolved' })),
  ...Object.keys(fusions).map((item): Held => ({ kind: 'weapon', item, rank: CAP, form: 'fusion' })),
];

type Word = Item & { kind: 'text' };
const bottom = (r: Rect): number => r.y + r.height;
const laps = (a: Rect, b: Rect): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < bottom(b) && b.y < bottom(a);
const isWord = (item: Item): item is Word => item.kind === 'text';
const isPlate = (item: Item): boolean => item.kind === 'rect' && item.piece?.part === ROW_PLATE;

/** A word's element as the bound tree holds it: how far the nought of its box's units stands from the window's left and top, in the file's units. */
interface Laid { el: LayoutElement; left: number; origin: number }
/** Every element under `elements` that sets a word (a box and a size), with the corner it is laid from (src/ui/compose.ts lays an element's children from its own corner). */
function laidUnder(elements: readonly LayoutElement[], left: number = NONE, origin: number = NONE, out: Laid[] = []): Laid[] {
  for (const el of elements) {
    if (el.box !== undefined && el.size !== undefined) out.push({ el, left, origin });
    laidUnder(el.children ?? [], left + (el.box?.[LEFT] ?? NONE), origin + (el.box?.[TOP] ?? NONE), out);
  }
  return out;
}

/**
 * WHETHER A WORD THE WINDOW CUTS HAS ALL ITS INK IN SIGHT.
 * PICK (row O3255; the plan is silent: game-plan/GAME-PLAN-text.md l.34 says what a screen never does to a word,
 * "never smaller type, an ellipsis, an overlap", and no line of it speaks of a word's BOX standing over the
 * list's edge with no ink in the part cut; the ruling this rests on is the lead's own of Dec 11, 2026, quoted in
 * the head of this file: "no ink of a Build row out of reach"): a word the composer clips is still WHOLE where
 * the clip takes none of its INK. Until this pick the measure was the box (`w.clip === undefined`), and the box
 * of one name stands 2 units over its list's top in one file (pause_build_computer.json, the censer's final
 * form), where the list cannot move: red by that box alone (ridden on main 48c727d8 by the first floor reader),
 * its ink 32 units and more under the cut. Those two figures are this test's own reading, MEASURED by the cards
 * builder on e6c88f8f, Dec 13, 2026: the name's box from 404, the list's top at 406, the ink's top at 438.645.
 * THE INK is the screens' own reader's (src/ui/binders/g2/row-lines.ts `bodyOf`, read here by its owner's yes by
 * path, the second screens' helper, Dec 13, 2026, 3:23:56 AM MT; nothing of his file is turned): the top of the
 * first line's stems to the foot of the last line's tail. IT RESTS ON NO ONE READING OF THE LINES: the reader
 * tells the body of the lines the breaker tells; the room is for `lines` lines; so the ink is taken as high and
 * as low as it would stand on ANY number of lines from one to the room's (half the height of the lines more, both
 * ways), and one unit more for the painter's baseline on a whole unit of the window. The ink is asked against
 * the list's own window where the sight holds one, and else on the sides the clip cuts (see in the function).
 * IT ERRS TO THE RED, NEVER TO THE GREEN: a room told more lines than its box holds is widened by lines it cannot
 * show, so its word is called cut as soon as its box is (MEASURED the same night on a made case: the name of a
 * base row, a room of 2 lines in a box 50.5 high, its box moved 2 units over the list's top: ink top 413.395
 * against 406, the widening 26.2, called cut). In the files as they stand no word is lost by it (clause 2).
 * AN INK THAT IS CUT is no matter for this test to let by: it is a fault, and goes to the keeper as a row for
 * the screens with the row, the window and the Text size (the lead, Dec 13, 2026).
 * Where the reader tells no body (its null: a pad, an icon, a part,
 * no table of widths, more lines than the room), where the word's element is not found by its box, where the
 * word names its top or its foot (`valign`), and sideways, THE BOX STAYS THE MEASURE: a word cut there is cut.
 * UNDO: `whole` in `sightAt` reads `w.clip === undefined` again, and this function, `laidUnder` and the import of
 * `bodyOf` go; the test then asks the box, as it did.
 */
function inkWhole(w: Word, laid: readonly Laid[], file: LayoutFile, at: number, window: Rect | null): boolean {
  const clip = w.clip;
  if (clip === undefined) return true;
  const unit = w.unit;
  if (unit === undefined || !(unit > NONE)) return false;
  // Sideways the box is the measure; and up and down too for a word that names its top or its foot: its lines
  // are counted from that side, so more of them go their whole height the other way, not half each way
  // (src/ui/binders/g2/row-lines.ts `bodyOf`, its last branch), and the widening below holds in the middle alone.
  if (clip.x > w.rect.x + HAIR || clip.x + clip.width < w.rect.x + w.rect.width - HAIR || w.valign !== 'middle') return false;
  const near = (a: number, b: number): boolean => Math.abs(a - b) <= HAIR;
  const up = (one: Laid): number => Math.abs((one.origin + one.el.box![TOP]!) * unit - at - w.rect.y);
  // The word's element: the one whose box the composer laid here (its left, width and height; the composer may
  // move a box up or down to set its ink, so of two such the nearer one, top to bottom).
  const own = laid.filter(({ el, left }) => near((left + el.box![LEFT]!) * unit, w.rect.x) && near(el.box![WIDE]! * unit, w.rect.width) && near(el.box![TALL]! * unit, w.rect.height))
    .sort((a, b) => up(a) - up(b))[NONE];
  if (own === undefined) return false;
  const body = bodyOf(own.el, file, own.origin - at / unit);
  if (body === null) return false;
  const spare = (w.lines - ONE) * w.sizePx * Math.max(w.lineHeight, ONE) / HALF + unit;
  const top = (own.origin + body.top) * unit - at - spare;
  const foot = (own.origin + body.foot) * unit - at + spare;
  // WHAT THE INK IS ASKED AGAINST. Where the clip's edge is the box's own, the clip cuts nothing there and tells
  // only that the window reaches at least so far: the widened ink may reach over the box's own edge (it is wider
  // than any one reading of the lines). So: where the sight holds the list's own window (the composer's
  // `scrolls`), the ink is asked against THAT window on both sides, and against the clip on a side it cuts,
  // whichever is the nearer; where the sight holds no window of the list (a list that does not go), the ink is
  // asked on the sides the clip cuts and no other: INK OVER THE BOX'S OWN EDGE AT A SIDE THAT IS NOT CUT IS NOT
  // HELD THERE.
  const [cutTop, cutFoot] = [clip.y > w.rect.y + HAIR, clip.y + clip.height < bottom(w.rect) - HAIR];
  const from = Math.max(window === null ? -Infinity : window.y, cutTop ? clip.y : -Infinity);
  const to = Math.min(window === null ? Infinity : bottom(window), cutFoot ? clip.y + clip.height : Infinity);
  const whole = from <= top + HAIR && foot <= to + HAIR;
  return whole;
}

/** One word of a row in sight: what it says, where it stands, and whether the window cuts it. */
interface Seen { says: string; top: number; tall: number; whole: boolean }
/** What the list shows at a place: its window, how far it can go, the place it took, its rows' plates and their words. */
interface Sight { window: Rect | null; over: number; at: number; plates: number; words: Seen[]; twice: boolean }
function sightAt(file: LayoutFile, elements: LayoutElement[], place: number): Sight {
  const made = composedOf(file, elements, { scroll: { [LIST]: place } });
  const scroll = made.scrolls.find((s) => s.name === LIST);
  const window = scroll?.rect ?? null;
  const plates = made.items.filter(isPlate);
  // A word of a row: a text on a row's plate, and in the list's window where the list has one (a plate that has
  // gone up out of its window stands under the words above the list, which are none of its own).
  const words = made.items.filter(isWord).filter((w) => plates.some((p) => laps(w.rect, p.rect)) && (window === null || laps(w.rect, window)));
  const says = words.map((w) => w.text);
  const laid = laidUnder(elements);
  return {
    window,
    over: scroll?.over ?? NONE,
    at: scroll?.at ?? NONE,
    plates: plates.length,
    words: words.map((w) => ({ says: w.text, top: w.rect.y, tall: w.rect.height, whole: inkWhole(w, laid, file, scroll?.at ?? NONE, window) })),
    twice: new Set(says).size !== says.length,
  };
}

/** What a row's reading found: its words by what they say, how far its list goes, the places asked, the words no place showed whole. */
interface Reach { words: number; over: number; places: number; lost: string[]; twice: boolean }
/**
 * Every word of the rows of a bound list, and those no place of the list shows whole. The ends first, then the
 * way between a window at a time, so that every word is seen; a word whole at none of those is asked for at the
 * place that puts its top at the window's top and at the place that puts its foot at the window's foot, each
 * held inside the list's way. A word is known by what it says: a row that says one thing twice is not read
 * here, and says so (`twice`).
 */
function reach(file: LayoutFile, elements: LayoutElement[]): Reach {
  const first = sightAt(file, elements, NONE);
  const whole = new Set<string>();
  /** A word seen, with its top as the list holds it (the place taken back out). */
  const seen = new Map<string, { top: number; tall: number }>();
  let [places, twice] = [NONE, false];
  const read = (place: number): void => {
    const sight = sightAt(file, elements, place);
    places += ONE;
    twice ||= sight.twice;
    for (const w of sight.words) { seen.set(w.says, { top: w.top + sight.at, tall: w.tall }); if (w.whole) whole.add(w.says); }
  };
  read(NONE);
  const window = first.window;
  if (window !== null && first.over > HAIR) {
    const held = (place: number): number => Math.min(first.over, Math.max(NONE, place));
    read(first.over);
    for (let at = window.height; at < first.over - HAIR; at += window.height) read(at);
    for (const [says, w] of [...seen]) {
      if (!whole.has(says)) read(held(w.top - window.y));
      if (!whole.has(says)) read(held(w.top + w.tall - bottom(window)));
    }
  }
  return { words: seen.size, over: first.over, places, lost: [...seen.keys()].filter((says) => !whole.has(says)), twice };
}

/** A row as read: where, how many words, how far its list goes, and the words out of reach. */
interface Read extends Reach { where: string; file: string }
const READ: Read[] = [];
const UNREAD: string[] = [];
let files = NONE;
/** A bound row whose list goes: kept for the test that the reader can fail. */
let moved: { file: LayoutFile; elements: LayoutElement[]; where: string } | null = null;
let any: { file: LayoutFile; elements: LayoutElement[]; where: string } | null = null;
/** A bound row whose list does not go and whose words all stand whole: kept for the test that an ink cut is seen. */
let still: { file: LayoutFile; elements: LayoutElement[]; where: string } | null = null;
/** Where the top of `el` stands in the window, in the file's units; null where it is not of `elements`. */
function topOf(elements: readonly LayoutElement[], el: LayoutElement, from: number = NONE): number | null {
  for (const one of elements) {
    const top = from + (one.box?.[TOP] ?? NONE);
    if (one === el) return top;
    const under = topOf(one.children ?? [], el, top);
    if (under !== null) return under;
  }
  return null;
}

describe('no word of a row of the Build list is out of reach, in every window at each Text size (O3255)', () => {
  // The hook's own time limit, by its name: it binds and composes the carried files.
  beforeAll(async () => {
    await widths();
    const core = makeCore(WINDOW_NAMES[NONE]!);
    core.act('menu.title.ride');
    core.step();
    const [state, ui] = [structuredClone(core.state()!), { ...core.ui(), pauseTab: 'build' as const }];
    const first = state.build.weapons[NONE]!;
    for (const of of carried(SCREEN)) {
      if (of.moment !== BUILD) continue;
      files += ONE;
      for (const held of HELD) {
        const where = `${of.name} ${held.item} ${held.form === 'base' ? `rank ${held.rank}` : held.form}`;
        const bed = structuredClone(state);
        const slot = { ...structuredClone(first), item: held.item, rank: held.rank, form: held.form };
        bed.build.weapons = held.kind === 'weapon' ? [slot] : [];
        bed.build.relics = held.kind === 'relic' ? [slot] : [];
        const elements = structuredClone(of.file.elements);
        bind(elements, { screen: SCREEN, state: bed, ui, file: of.file });
        const sight = sightAt(of.file, elements, NONE);
        // The bed proves itself: one slot, one row's plate, and the row says words.
        if (sight.plates !== ONE || sight.words.length === NONE) { UNREAD.push(`${where}: ${sight.plates} plates, ${sight.words.length} words`); continue; }
        const found = reach(of.file, elements);
        if (found.twice) { UNREAD.push(`${where}: the row says one thing twice`); continue; }
        READ.push({ ...found, where, file: of.name });
        any ??= { file: of.file, elements, where };
        if (found.over > HAIR) moved ??= { file: of.file, elements, where };
        else if (found.lost.length === NONE) still ??= { file: of.file, elements, where };
      }
    }
  }, REACH_MS);

  it('the bed: the data holds weapons, relics and final forms; every window at every Text size is read, and each build shows its one row with its words', () => {
    for (const kind of ['weapon', 'relic'] as const) expect(HELD.filter((h) => h.kind === kind).length, kind).toBeGreaterThan(NONE);
    for (const form of ['evolved', 'fusion'] as const) expect(HELD.filter((h) => h.form === form).length, form).toBeGreaterThan(NONE);
    expect(files).toBe(FAMILIES.length * TEXT_SIZES.length);
    expect(UNREAD.slice(NONE, SHOWN)).toEqual([]);
    expect(READ.length).toBe(files * HELD.length);
  });

  it('no word of a row is out of reach: each stands whole in the window at some place the list can stand', () => {
    const lost = READ.filter((r) => r.lost.length > NONE);
    expect(lost.slice(NONE, SHOWN).map((r) => `${r.where}: ${r.lost.join(', ')} (the list goes ${r.over.toFixed(ONE)})`)).toEqual([]);
  });

  it('THE READER CAN FAIL: in a window one unit high, every word of the row is out of reach', () => {
    const of = moved ?? any;
    expect(of, 'a row was read').not.toBeNull();
    const elements = structuredClone(of!.elements);
    // The list made one unit high: no ink of a word stands whole in it.
    named(elements, LIST)!.box![TALL] = ONE;
    const found = reach(of!.file, elements);
    expect(found.words, of!.where).toBeGreaterThan(NONE);
    expect(found.twice, of!.where).toBe(false);
    expect(found.lost.length, `${of!.where}: ${found.words} words, the list goes ${found.over.toFixed(ONE)}, ${found.places} places`).toBe(found.words);
  });

  it('AN INK CUT IS SEEN: where the list cannot move, a word of its row moved up until the middle of its box stands on the list\'s top is out of reach', () => {
    expect(still, 'a row whose list does not go was read').not.toBeNull();
    const elements = structuredClone(still!.elements);
    const before = reach(still!.file, elements);
    expect(before.lost, still!.where).toEqual([]);
    const listTop = topOf(elements, named(elements, LIST)!);
    expect(listTop, still!.where).not.toBeNull();
    // The row's highest word, as the bound tree holds it.
    const words = laidUnder(named(elements, LIST)!.children ?? [], NONE, listTop!).filter((one) => bodyOf(one.el, still!.file, one.origin) !== null);
    expect(words.length, still!.where).toBeGreaterThan(NONE);
    const high = words.reduce((a, b) => (b.origin + b.el.box![TOP]! < a.origin + a.el.box![TOP]! ? b : a));
    high.el.box![TOP] = listTop! - high.origin - high.el.box![TALL]! / HALF;
    const after = reach(still!.file, elements);
    expect(after.lost.length, `${still!.where}: ${after.words} words`).toBe(ONE);
  });

  it('WHERE THE INK CANNOT BE TOLD THE BOX STAYS THE MEASURE: a one-line word of the same row two units over the list\'s top stands whole by its ink, and is out of reach once the reader tells no body of it', () => {
    expect(still, 'a row whose list does not go was read').not.toBeNull();
    const elements = structuredClone(still!.elements);
    const listTop = topOf(elements, named(elements, LIST)!);
    expect(listTop, still!.where).not.toBeNull();
    // The row's highest word whose room is told ONE line and set in the middle. A room told more lines than its
    // box is high (a name of a base row) will not do: its ink is widened by half of each line more, both ways,
    // so it stands over the list's top as soon as its box does, and the contrast below cannot hold on it.
    const words = laidUnder(named(elements, LIST)!.children ?? [], NONE, listTop!)
      .filter((one) => bodyOf(one.el, still!.file, one.origin) !== null && (one.el.lines ?? ONE) === ONE && (one.el.valign ?? 'middle') === 'middle');
    expect(words.length, still!.where).toBeGreaterThan(NONE);
    const high = words.reduce((a, b) => (b.origin + b.el.box![TOP]! < a.origin + a.el.box![TOP]! ? b : a));
    high.el.box![TOP] = listTop! - high.origin - OVER_TOP;
    // The contrast: the box is cut by two units, the ink by none.
    expect(sightAt(still!.file, elements, NONE).words.filter((w) => !w.whole), still!.where).toEqual([]);
    expect(reach(still!.file, elements).lost, still!.where).toEqual([]);
    // A pad of nought: the reader tells no body of a word with a pad (its null), and the box is asked.
    high.el.pad = NONE;
    expect(bodyOf(high.el, still!.file, high.origin), still!.where).toBeNull();
    expect(reach(still!.file, elements).lost.length, still!.where).toBe(ONE);
  });
});
