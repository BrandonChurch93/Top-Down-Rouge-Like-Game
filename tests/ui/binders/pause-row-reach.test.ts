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
// in sight has none"); a word cut by the window carries one, and a word wholly out of the window is not laid.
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
  return {
    window,
    over: scroll?.over ?? NONE,
    at: scroll?.at ?? NONE,
    plates: plates.length,
    words: words.map((w) => ({ says: w.text, top: w.rect.y, tall: w.rect.height, whole: w.clip === undefined })),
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

  it('THE READER CAN FAIL: in a window made lower than the row\'s lowest word, every word of the row is out of reach', () => {
    const of = moved ?? any;
    expect(of, 'a row was read').not.toBeNull();
    const elements = structuredClone(of!.elements);
    const list = named(elements, LIST)!;
    // One unit of the layout in the window's pixels: the list made one unit high, and its window read.
    list.box![TALL] = ONE;
    const narrow = sightAt(of!.file, elements, NONE);
    const unit = narrow.window!.height;
    // The row's lowest word, seen a window at a time over the list's whole way.
    let lowest = Infinity;
    for (let at = NONE; at <= narrow.over; at += unit) for (const w of sightAt(of!.file, elements, at).words) lowest = Math.min(lowest, w.tall);
    expect(lowest / unit, of!.where).toBeGreaterThan(ONE);
    list.box![TALL] = lowest / unit - ONE;
    expect(sightAt(of!.file, elements, NONE).window!.height, of!.where).toBeLessThan(lowest);
    const found = reach(of!.file, elements);
    expect(found.words, of!.where).toBeGreaterThan(NONE);
    expect(found.twice, of!.where).toBe(false);
    expect(found.lost.length, `${of!.where}: ${found.words} words, the list goes ${found.over.toFixed(ONE)}, ${found.places} places`).toBe(found.words);
  });
});
