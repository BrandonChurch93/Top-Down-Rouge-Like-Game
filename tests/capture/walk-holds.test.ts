// What the walk's record says of a moment whose layout file moves a list or sets the focus (the mapper's row
// O1743 of OWED rev 144, Dec 6, 2026: such a moment's still was found byte for byte the still of its plain
// moment). `holds` is read from the still's layout file, `sameAs` is the walk's own measure of the pictures.
// No browser here: the files of src/ui/layouts/ as they stand, and the record's lines from rows made for the test.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { FILE_HOLDS, FOCUS_KEY, LAYOUTS, SCROLL_KEYS, fileHolds, fileHoldsOf, layoutFile, layoutNames, sameAsCounts, sameElements } from '../../tools/lib/walk-list.mjs';
import { contactSheet, flatStills, stateWords } from '../../tools/walk.mjs';
import { windowNames } from '../../tools/lib/game-page.mjs';
import { at } from '../../tools/lib.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read files of the tree (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit; the gate's red of Dec 6, 2026, 7:46 PM MT on walk-holds.test.ts,
 * 10,943 ms in the whole run and 1,540 ms alone).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

/**
 * The walk's hand on a list (the cure of O1743, Dec 12, 2026), read loosely by name so that the cases above ride
 * on a tree that has no hand yet: a name the tools do not give is no function here, and its case alone fails.
 */
type Ask = { name: string; key: string; units: number };
type ListNow = { name: string; at: number; over: number; axis?: string; x?: number; y?: number; width?: number; height?: number };
type Turned = { name: string; from: number; to: number; end?: boolean };
type Hand = { brought: Turned[]; stood: Turned[]; absent: string[]; missed: { name: string; from: number; to: number; at: number | null }[] };
type Door = { lists(): Promise<ListNow[]>; turn(list: ListNow, by: number): Promise<void>; pxPerUnit(): Promise<number> };
type HandLine = { lists?: { name: string; to: number; end?: boolean }[]; listsAbsent?: string[]; listsRested?: { name: string; from: number; byFocus?: boolean }[] };
const hands = (await import('../../tools/lib/walk-list.mjs')) as unknown as {
  listAsksOf(layout: unknown): Ask[]; listAsks(file: string): Ask[]; PLACE_NEAR_PX: number;
  placeAsked(list: { over: number }, units: number, scale: number): { want: number; end: boolean };
  bringLists(door: Door, asks: { name: string; units: number }[]): Promise<Hand>;
  putBack(door: Door, hand: Hand): Promise<string[]>;
  handLine(hand: Hand): HandLine; handCounts(stills: HandLine[]): { brought: number; absent: number };
  listRests(lists: { name: string }[], asks: { name: string }[]): { name: string; units: number }[];
  listsAstray(lists: ListNow[], asks: { name: string; units: number }[], scale: number): { name: string; at: number; to: number }[];
  restLine(hand: Hand, byFocus?: boolean): HandLine; restedCount(stills: HandLine[]): number;
};
const pages = (await import('../../tools/lib/game-page.mjs')) as unknown as {
  wheelDoor(page: { evaluate(f: (given?: unknown) => unknown, given?: unknown): Promise<unknown> }, session: { send(method: string, params: Record<string, unknown>): Promise<unknown> }): Promise<Door | null>;
};

const names = layoutNames();
const [firstPct] = names.textPcts;
const [windowA] = windowNames() as [string];

/** Every layout file of the tree, as text: [path from the repo's root, the text]. */
const files: [string, string][] = readdirSync(at(LAYOUTS)).sort()
  .filter((id) => statSync(at(LAYOUTS, id)).isDirectory())
  .flatMap((id) => readdirSync(at(LAYOUTS, id)).sort().filter((f) => f.endsWith('.json')).map((f): [string, string] => [`${LAYOUTS}/${id}/${f}`, readFileSync(at(LAYOUTS, id, f), 'utf8')]));

describe('what a layout file holds of a list\'s place and of the focus', () => {
  it('names a list moved and a focus by the file\'s own keys, at any depth, in one order, and none where the file holds none', () => {
    const [down, across] = SCROLL_KEYS as [string, string];
    expect(fileHoldsOf({})).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a list', clip: 'y' }] })).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a list', [down]: 1 }] })).toEqual([FILE_HOLDS.scroll]);
    expect(fileHoldsOf({ elements: [{ name: 'a row', [across]: 1 }] })).toEqual([FILE_HOLDS.scroll]);
    // A list at its top is not moved; a word is not a figure.
    expect(fileHoldsOf({ elements: [{ name: 'a list', [down]: 0, [across]: 0 }] })).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a list', [down]: 'far' }] })).toEqual([]);
    expect(fileHoldsOf({ elements: [{ name: 'a tile', [FOCUS_KEY]: true }] })).toEqual([FILE_HOLDS.focus]);
    expect(fileHoldsOf({ elements: [{ name: 'a tile', [FOCUS_KEY]: false }] })).toEqual([]);
    const deep = { elements: [{ name: 'page', children: [{ name: 'tiles', rows: [{ name: 'a tile', [FOCUS_KEY]: true }] }, { name: 'a list', [down]: 1 }] }] };
    expect(fileHoldsOf(deep)).toEqual(Object.values(FILE_HOLDS));
    expect(Object.values(FILE_HOLDS)).toEqual([FILE_HOLDS.scroll, FILE_HOLDS.focus]);
  });

  it('says so of every file of the tree whose text holds the key with a value, and of no other', () => {
    // A second reading, of the text and not of the parsed file: the key, then a figure that is not nothing, or true.
    const moved = new RegExp(`"(?:${SCROLL_KEYS.join('|')})":\\s*(?!0(?:\\.0+)?\\s*[,}\\n])-?[0-9]`);
    const lit = new RegExp(`"${FOCUS_KEY}":\\s*true`);
    const byText = (re: RegExp): string[] => files.filter(([, text]) => re.test(text)).map(([file]) => file);
    const byFile = (kind: string): string[] => files.filter(([file]) => fileHolds(file).includes(kind)).map(([file]) => file);
    expect(byText(moved).length).toBeGreaterThan(0);
    expect(byText(lit).length).toBeGreaterThan(0);
    expect(byFile(FILE_HOLDS.scroll)).toEqual(byText(moved));
    expect(byFile(FILE_HOLDS.focus)).toEqual(byText(lit));
    expect(files.some(([file]) => fileHolds(file).length === 0)).toBe(true);
  });

  // The row's own three moments: the Bestiary's grid, the grid scrolled, a cell in focus.
  it('names the Bestiary\'s scrolled grid as a list moved, its focused cell as a focus, and its plain grid as neither', () => {
    const of = (moment: string): string[] => names.families.map((family: string) => layoutFile('codex_bestiary', moment, family, firstPct!, names)).filter((file: string) => existsSync(at(file)));
    const [grid, scrolled, cell] = [of('grid'), of('grid_scrolled'), of('focus_cell')];
    for (const list of [grid, scrolled, cell]) expect(list.length).toBeGreaterThan(0);
    for (const file of grid) expect(fileHolds(file), file).toEqual([]);
    for (const file of scrolled) expect(fileHolds(file), file).toEqual([FILE_HOLDS.scroll]);
    for (const file of cell) expect(fileHolds(file), file).toContain(FILE_HOLDS.focus);
  });
});

describe('the walk\'s record of a moment that shows nothing of its own', () => {
  type Line = { screen: string; moment: string; textPct: number; file: string; sha256: string; holds?: string[]; sameAs?: string; oneLayout?: boolean };
  const still = (screen: string, moment: string, more: { holds?: string[]; sameAs?: string; oneLayout?: boolean } = {}): Line => ({ screen, moment, textPct: firstPct!, file: `${windowA}/${screen}--${moment}.png`, sha256: `${screen}/${moment}`, ...more });
  const grid = still('codex_bestiary', 'grid', { holds: [] });
  const stills = [grid, still('codex_bestiary', 'grid_scrolled', { holds: [FILE_HOLDS.scroll], sameAs: grid.file }), still('codex_bestiary', 'focus_cell', { holds: [FILE_HOLDS.focus], sameAs: grid.file }), still('store', 'list', { holds: [FILE_HOLDS.scroll, FILE_HOLDS.focus] }), still('pause', 'open', { sameAs: 'another' })];

  it('carries holds and sameAs onto a still\'s line where there is one, and neither where there is none', () => {
    const flat = flatStills([{ window: windowA, stills }]);
    expect(flat.map((s) => [s.holds, s.sameAs])).toEqual([[undefined, undefined], [[FILE_HOLDS.scroll], grid.file], [[FILE_HOLDS.focus], grid.file], [[FILE_HOLDS.scroll, FILE_HOLDS.focus], undefined], [undefined, 'another']]);
    expect(Object.hasOwn(flat[0]!, 'holds') || Object.hasOwn(flat[0]!, 'sameAs')).toBe(false);
  });

  it('counts the stills that equal another, those of them whose file holds each, and all whose file holds each', () => {
    const counts = sameAsCounts(stills);
    expect(counts.stills).toBe(stills.filter((s) => s.sameAs !== undefined).length);
    expect(counts.ofThemHolding).toEqual({ [FILE_HOLDS.scroll]: 1, [FILE_HOLDS.focus]: 1 });
    expect(counts.holding).toEqual({ [FILE_HOLDS.scroll]: 2, [FILE_HOLDS.focus]: 2 });
    // The two that hold one and equal the grid; the still that equals a file of no line here holds none and counts for nothing.
    expect(counts.nothingOfItsOwn).toBe(2);
    expect(counts.oneLayout).toBe(0);
    expect(counts.noCauseRead).toBe(1);
    // The plain moment walked after the one that holds: it equals it, holds nothing itself, and shows nothing of its own all the same.
    const cell = still('codex_bestiary', 'focus_cell', { holds: [FILE_HOLDS.focus] });
    const after = [cell, still('codex_bestiary', 'grid', { holds: [], sameAs: cell.file })];
    expect(sameAsCounts(after)).toMatchObject({ stills: 1, ofThemHolding: { [FILE_HOLDS.scroll]: 0, [FILE_HOLDS.focus]: 0 }, nothingOfItsOwn: 1 });
    // The record's flat lines name a still by `still`.
    expect(sameAsCounts(flatStills([{ window: windowA, stills: after }])).nothingOfItsOwn).toBe(1);
    expect(sameAsCounts([])).toEqual({ stills: 0, ofThemHolding: { [FILE_HOLDS.scroll]: 0, [FILE_HOLDS.focus]: 0 }, oneLayout: 0, nothingOfItsOwn: 0, noCauseRead: 0, holding: { [FILE_HOLDS.scroll]: 0, [FILE_HOLDS.focus]: 0 } });
  });

  it('parts the equal stills into three kinds, each still in one: one layout under two names first, though its file holds a focus', () => {
    const cell = still('codex_bestiary', 'focus_cell', { holds: [FILE_HOLDS.focus] });
    const parted = [cell, still('codex_bestiary', 'focus_cell_again', { holds: [FILE_HOLDS.focus], sameAs: cell.file, oneLayout: true }), still('codex_bestiary', 'grid', { holds: [], sameAs: cell.file, oneLayout: false }), still('pause', 'open', { sameAs: 'another', oneLayout: false })];
    const counts = sameAsCounts(parted);
    expect([counts.oneLayout, counts.nothingOfItsOwn, counts.noCauseRead]).toEqual([1, 1, 1]);
    expect(counts.oneLayout + counts.nothingOfItsOwn + counts.noCauseRead).toBe(counts.stills);
    // The line of the record says it of the one alone, and the page under its still.
    const flat = flatStills([{ window: windowA, stills: parted }]);
    expect(flat.map((s) => s.oneLayout)).toEqual([undefined, true, undefined, undefined]);
    expect(sameAsCounts(flat)).toEqual(counts);
    expect(stateWords({ madeUp: [], fixed: true, sameAs: cell.file, oneLayout: true })).toBe(`made up: no kind named by its layout file. a fixed moment. THE SAME PICTURE, byte for byte, as ${cell.file} (one layout under two names)`);
  });

  it('reads one layout under two names from the two files\' elements alone, on the tree', () => {
    // Every moment's file of the first family at the first text size, by its elements: a file is one layout
    // with itself, with another of equal elements whatever its notes, and with no file of other elements.
    const family = names.families[0]!;
    const ofFamily = files.filter(([path]) => path.endsWith(`_${family}.json`));
    expect(ofFamily.length).toBeGreaterThan(1);
    const byElements = new Map<string, string[]>();
    for (const [path, text] of ofFamily) {
      const key = JSON.stringify((JSON.parse(text) as { elements?: unknown }).elements);
      byElements.set(key, [...(byElements.get(key) ?? []), path]);
    }
    const groups = [...byElements.values()];
    expect(groups.length).toBeGreaterThan(1);
    expect(sameElements(groups[0]![0]!, groups[0]![0]!)).toBe(true);
    expect(sameElements(groups[0]![0]!, groups[1]![0]!)).toBe(false);
    for (const group of groups) for (const file of group) expect(sameElements(group[0]!, file), file).toBe(true);
    // Two names of one layout whose files differ beside the elements (their notes): equal all the same.
    const text = new Map(ofFamily);
    const twoNames = groups.filter((g) => g.length > 1).flatMap((g) => g.slice(1).map((file): [string, string] => [g[0]!, file])).filter(([a, b]) => text.get(a) !== text.get(b));
    for (const [a, b] of twoNames) expect(sameElements(a, b), `${a} and ${b}`).toBe(true);
  });

  it('says both under the still on the page, and neither under a still that has neither', () => {
    expect(stateWords({ madeUp: [], fixed: true, holds: [FILE_HOLDS.scroll], sameAs: grid.file })).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.scroll}. THE SAME PICTURE, byte for byte, as ${grid.file}`);
    expect(stateWords({ madeUp: [], fixed: true, holds: [FILE_HOLDS.scroll, FILE_HOLDS.focus] })).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.scroll} and ${FILE_HOLDS.focus}`);
    expect(stateWords({ madeUp: [], fixed: true, holds: [] })).toBe('made up: no kind named by its layout file. a fixed moment');
    const walk = { made: 'now', commit: 'abc', dirty: false, textPcts: [firstPct], stillsAre: 'a word', windows: [{ window: windowA, width: 4, height: 3, family: names.families[0], stills, failed: [] }] };
    const page = contactSheet(walk);
    expect(page).toContain(`codex_bestiary / grid_scrolled<br>made up: no kind named by its layout file. the page did not say whether fixed. Its layout file holds ${FILE_HOLDS.scroll}. THE SAME PICTURE, byte for byte, as ${grid.file}`);
    expect(page).toContain('codex_bestiary / grid<br>made up: no kind named by its layout file. the page did not say whether fixed</figcaption>');
  });
});

describe('the place a layout file asks of a list', () => {
  const [down, across] = SCROLL_KEYS as [string, string];

  it('names each list a layout moves by its name, the key and the file\'s figure, at any depth, in the file\'s order, and none for nothing or a word', () => {
    expect(hands.listAsksOf({})).toEqual([]);
    expect(hands.listAsksOf({ elements: [{ name: 'a list', clip: 'y' }, { name: 'at its top', [down]: 0, [across]: 0 }, { name: 'a word', [down]: 'far' }] })).toEqual([]);
    const deep = { elements: [{ name: 'page', children: [{ name: 'tiles', rows: [{ name: 'a row', [across]: 3 }] }, { name: 'a list', [down]: 7 }] }, { name: 'both', [down]: 2, [across]: 5 }] };
    expect(hands.listAsksOf(deep)).toEqual([{ name: 'a row', key: across, units: 3 }, { name: 'a list', key: down, units: 7 }, { name: 'both', key: down, units: 2 }, { name: 'both', key: across, units: 5 }]);
  });

  it('names one of every file of the tree that holds a list moved, each by a name, and none of any other', () => {
    const moved = files.filter(([file]) => fileHolds(file).includes(FILE_HOLDS.scroll));
    expect(moved.length).toBeGreaterThan(0);
    for (const [file] of files) {
      const asks = hands.listAsks(file);
      expect(asks.length > 0, file).toBe(fileHolds(file).includes(FILE_HOLDS.scroll));
      for (const ask of asks) {
        expect(typeof ask.name === 'string' && ask.name.length > 0, `${file}: a list moved has no name the page could give`).toBe(true);
        expect(SCROLL_KEYS).toContain(ask.key);
        expect(Number.isFinite(ask.units) && ask.units !== 0, file).toBe(true);
      }
    }
    // The row's own moment: the Bestiary's scrolled grid asks one list, its plain grid none.
    const of = (moment: string): string[] => names.families.map((family: string) => layoutFile('codex_bestiary', moment, family, firstPct!, names)).filter((file: string) => existsSync(at(file)));
    for (const file of of('grid_scrolled')) expect(hands.listAsks(file).length, file).toBeGreaterThan(0);
    for (const file of of('grid')) expect(hands.listAsks(file), file).toEqual([]);
  });

  it('lays the figure by the window\'s scale, never before the list\'s top and never past its end, and says where the file asks more than the list can move', () => {
    const list = { over: 100 };
    expect(hands.placeAsked(list, 10, 2)).toEqual({ want: 20, end: false });
    expect(hands.placeAsked(list, 50, 2)).toEqual({ want: 100, end: false });
    expect(hands.placeAsked(list, 51, 2)).toEqual({ want: 100, end: true });
    expect(hands.placeAsked(list, -4, 2)).toEqual({ want: 0, end: false });
    expect(hands.placeAsked({ over: 0 }, 1, 1)).toEqual({ want: 0, end: true });
    expect(hands.PLACE_NEAR_PX).toBeGreaterThan(0);
    expect(hands.PLACE_NEAR_PX).toBeLessThan(1);
  });
});

describe('the walk\'s hand on the lists of a page', () => {
  /**
   * A page of the test's own: lists that move by the turn given, never past their ends; `tied` names lists that
   * move as one (the windows of one map); `stuck` names lists no turn moves; every reading and turn is noted.
   * `perUnit`: the canvas's pixels a unit of the layout, as the page says them (one where none is given).
   */
  const fakeDoor = (lists: ListNow[], more: { tied?: string[]; stuck?: string[]; perUnit?: number } = {}): Door & { said: string[]; now: ListNow[] } => {
    const now = lists.map((l) => ({ ...l }));
    const said: string[] = [];
    return {
      said, now,
      lists: async () => { said.push('lists'); return now.map((l) => ({ ...l })); },
      pxPerUnit: async () => more.perUnit ?? 1,
      turn: async (list, by) => {
        said.push(`turn ${list.name} ${by}`);
        const moved = more.tied?.includes(list.name) ? now.filter((l) => more.tied!.includes(l.name)) : now.filter((l) => l.name === list.name);
        for (const l of moved) if (!more.stuck?.includes(l.name)) l.at = Math.min(l.over, Math.max(0, l.at + by));
      },
    };
  };

  it('brings each list asked to its place by one turn of what is wanting, read anew before it, and says what it did', async () => {
    const door = fakeDoor([{ name: 'rows', at: 0, over: 100 }, { name: 'tabs', at: 30, over: 40 }, { name: 'short', at: 0, over: 10 }], { perUnit: 2 });
    const hand = await hands.bringLists(door, [{ name: 'rows', units: 20 }, { name: 'tabs', units: 5 }, { name: 'none such', units: 9 }, { name: 'short', units: 8 }]);
    expect(door.said).toEqual(['lists', 'turn rows 40', 'lists', 'lists', 'turn tabs -20', 'lists', 'lists', 'lists', 'turn short 10', 'lists']);
    expect(hand).toEqual({ brought: [{ name: 'rows', from: 0, to: 40 }, { name: 'tabs', from: 30, to: 10 }, { name: 'short', from: 0, to: 10, end: true }], stood: [], absent: ['none such'], missed: [] });
    expect(door.now.map((l) => l.at)).toEqual([40, 10, 10]);
    expect(hands.handLine(hand)).toEqual({ lists: [{ name: 'rows', to: 40 }, { name: 'tabs', to: 10 }, { name: 'short', to: 10, end: true }], listsAbsent: ['none such'] });
  });

  it('gives no turn to a list that stands where its file asks: the windows of one map move together, and one turn brings both', async () => {
    const door = fakeDoor([{ name: 'map', at: 5, over: 100 }, { name: 'roads', at: 5, over: 100 }, { name: 'there', at: 12, over: 100 }], { tied: ['map', 'roads'] });
    const hand = await hands.bringLists(door, [{ name: 'map', units: 60 }, { name: 'roads', units: 60 }, { name: 'there', units: 12 }]);
    expect(door.said.filter((word) => word.startsWith('turn'))).toEqual(['turn map 55']);
    expect(hand.brought).toEqual([{ name: 'map', from: 5, to: 60 }]);
    expect(hand.stood).toEqual([{ name: 'roads', from: 60, to: 60 }, { name: 'there', from: 12, to: 12 }]);
    expect(hands.handLine(hand)).toEqual({ lists: [{ name: 'map', to: 60 }, { name: 'roads', to: 60 }, { name: 'there', to: 12 }] });
    // Within the tool's own bound of a place is at the place; beyond it is not.
    const near = fakeDoor([{ name: 'rows', at: 40 + hands.PLACE_NEAR_PX / 2, over: 100 }, { name: 'tabs', at: 40 + hands.PLACE_NEAR_PX * 2, over: 100 }]);
    const nearly = await hands.bringLists(near, [{ name: 'rows', units: 40 }, { name: 'tabs', units: 40 }]);
    expect(nearly.stood.map((l) => l.name)).toEqual(['rows']);
    expect(nearly.brought.map((l) => l.name)).toEqual(['tabs']);
  });

  it('lays a file\'s place by the canvas\'s pixels a unit, asked of the page\'s door and of no caller: a list the page stands at its file\'s place gets no turn', async () => {
    // The fault of 3167db4e, MEASURED on the page on Dec 12, 2026 (the sideways phone, three pixels a unit): the
    // page stood its map at the file's place, and the hand, given the layout's scale of one, took the file's
    // units for pixels and turned the map to a third of it. The figures here are the test's own.
    const perUnit = 3;
    const [units, over] = [50, 90];
    const stands = fakeDoor([{ name: 'map', at: units * perUnit, over: over * perUnit }], { perUnit });
    const stood = await hands.bringLists(stands, [{ name: 'map', units }]);
    expect(stands.said.filter((word) => word.startsWith('turn'))).toEqual([]);
    expect(stood).toEqual({ brought: [], stood: [{ name: 'map', from: units * perUnit, to: units * perUnit }], absent: [], missed: [] });
    // From its top: one turn of the whole way in pixels; a file that asks the list's end stands it there and says no more than that.
    const top = fakeDoor([{ name: 'map', at: 0, over: over * perUnit }], { perUnit });
    expect((await hands.bringLists(top, [{ name: 'map', units }])).brought).toEqual([{ name: 'map', from: 0, to: units * perUnit }]);
    expect(top.said.filter((word) => word.startsWith('turn'))).toEqual([`turn map ${units * perUnit}`]);
    const end = fakeDoor([{ name: 'map', at: 0, over: over * perUnit }], { perUnit });
    expect((await hands.bringLists(end, [{ name: 'map', units: over }])).brought).toEqual([{ name: 'map', from: 0, to: over * perUnit }]);
    const past = fakeDoor([{ name: 'map', at: 0, over: over * perUnit }], { perUnit });
    expect((await hands.bringLists(past, [{ name: 'map', units: over + 1 }])).brought).toEqual([{ name: 'map', from: 0, to: over * perUnit, end: true }]);
    // The door is asked once a bringing, and a figure handed in beside the asks is not heard.
    let asked = 0;
    const counted = { ...fakeDoor([{ name: 'map', at: 0, over: over * perUnit }, { name: 'rows', at: 0, over: over * perUnit }]), pxPerUnit: async () => { asked += 1; return perUnit; } };
    const hand = await (hands.bringLists as unknown as (door: Door, asks: { name: string; units: number }[], scale: number) => Promise<Hand>)(counted, [{ name: 'map', units }, { name: 'rows', units }], 1);
    expect(asked).toBe(1);
    expect(hand.brought.map((l) => l.to)).toEqual([units * perUnit, units * perUnit]);
  });

  it('names a list its turn did not bring as missed, with the place asked and the place it stands at, and lays it into no line of a still', async () => {
    const door = fakeDoor([{ name: 'rows', at: 0, over: 100 }, { name: 'tabs', at: 0, over: 100 }], { stuck: ['rows'] });
    const hand = await hands.bringLists(door, [{ name: 'rows', units: 20 }, { name: 'tabs', units: 20 }]);
    expect(hand.missed).toEqual([{ name: 'rows', from: 0, to: 20, at: 0 }]);
    expect(hand.brought).toEqual([{ name: 'tabs', from: 0, to: 20 }]);
    expect(hands.handLine(hand)).toEqual({ lists: [{ name: 'tabs', to: 20 }] });
  });

  it('turns back what it turned, the last first, each list to where it stood, and names the list that did not come back', async () => {
    const door = fakeDoor([{ name: 'rows', at: 3, over: 100 }, { name: 'tabs', at: 30, over: 40 }, { name: 'there', at: 12, over: 100 }], { perUnit: 2 });
    const hand = await hands.bringLists(door, [{ name: 'rows', units: 20 }, { name: 'tabs', units: 5 }, { name: 'there', units: 6 }]);
    expect(hand.stood).toEqual([{ name: 'there', from: 12, to: 12 }]);
    door.said.length = 0;
    expect(await hands.putBack(door, hand)).toEqual([]);
    expect(door.said.filter((word) => word.startsWith('turn'))).toEqual(['turn tabs 20', 'turn rows -37']);
    expect(door.now.map((l) => l.at)).toEqual([3, 30, 12]);
    // A hand that turned nothing turns nothing back.
    const still = fakeDoor([{ name: 'there', at: 12, over: 100 }]);
    expect(await hands.putBack(still, await hands.bringLists(still, [{ name: 'there', units: 12 }]))).toEqual([]);
    expect(still.said.some((word) => word.startsWith('turn'))).toBe(false);
    // A list that moved forth and is then held: named.
    const held = fakeDoor([{ name: 'rows', at: 0, over: 100 }]);
    const forth = await hands.bringLists(held, [{ name: 'rows', units: 20 }]);
    held.turn = async () => undefined;
    expect(await hands.putBack(held, forth)).toEqual(['rows']);
  });

  // The third face of O1743's fault (MEASURED on the page on Dec 12, 2026, 4:20 and 4:37 PM MT): the page keeps
  // the phones' map where the moment before left it (src/app/game.ts: "A place that moves by its file's own word
  // ... stays where it stands through the moments of its screen"), so a moment whose file gives the map no
  // figure was kept with the map where the moment walked before it had it: on both phones four moments of the
  // World Map, and no other list of the 640 the page named in the four windows.
  it('names every list of the page its file gives no figure as one to stand at its beginning, in the page\'s order, and none where the file moves them all', () => {
    const lists = [{ name: 'rows' }, { name: 'tabs' }, { name: 'map' }];
    const rests = hands.listRests(lists, [{ name: 'tabs' }]);
    expect(rests.map((r) => r.name)).toEqual(['rows', 'map']);
    expect(hands.placeAsked({ over: 100 }, rests[0]!.units, 3)).toEqual({ want: 0, end: false });
    expect(new Set(rests.map((r) => r.units)).size).toBe(1);
    expect(hands.listRests(lists, lists)).toEqual([]);
    expect(hands.listRests([], [{ name: 'tabs' }])).toEqual([]);
  });

  it('turns a list its file gives no figure back to its beginning where a moment before left it elsewhere, says from where, and says nothing of one that stands there', async () => {
    const left = 55;
    const door = fakeDoor([{ name: 'map', at: left, over: 100 }, { name: 'roads', at: left, over: 100 }, { name: 'rows', at: 0, over: 100 }], { tied: ['map', 'roads'], perUnit: 3 });
    const hand = await hands.bringLists(door, hands.listRests(await door.lists(), []));
    expect(door.said.filter((word) => word !== 'lists')).toEqual([`turn map ${-left}`]);
    expect(door.now.map((l) => l.at)).toEqual([0, 0, 0]);
    expect(hands.restLine(hand)).toEqual({ listsRested: [{ name: 'map', from: left }] });
    // A turn made after the keys brought the focus is said so: there the page itself moved the list, to show the control.
    expect(hands.restLine(hand, true)).toEqual({ listsRested: [{ name: 'map', from: left, byFocus: true }] });
    const there = fakeDoor([{ name: 'rows', at: 0, over: 100 }]);
    const none = await hands.bringLists(there, hands.listRests(await there.lists(), []));
    expect(there.said.filter((word) => word !== 'lists')).toEqual([]);
    expect(hands.restLine(none)).toEqual({});
    expect(hands.restLine(none, true)).toEqual({});
    expect(hands.restedCount([{}, hands.restLine(hand), hands.restLine(none), { lists: [{ name: 'rows', to: 4 }] }])).toBe(1);
  });

  it('names under a still every list that stands elsewhere than its file lays it: the file\'s figure by the pixels a unit, never past its end, and its beginning where the file gives none', () => {
    const perUnit = 3;
    const units = 20;
    const over = 100;
    const asks = [{ name: 'rows', units }, { name: 'short', units: over }];
    const right = [{ name: 'rows', at: units * perUnit, over: over * perUnit }, { name: 'short', at: over, over }, { name: 'tabs', at: 0, over }];
    expect(hands.listsAstray(right, asks, perUnit)).toEqual([]);
    expect(hands.listsAstray([{ name: 'rows', at: units * perUnit + hands.PLACE_NEAR_PX / 2, over: over * perUnit }], asks, perUnit)).toEqual([]);
    // The fault of 3167db4e, both faces: the figure laid by one pixel a unit, and a list left where the moment before had it.
    const wrong = [{ name: 'rows', at: units, over: over * perUnit }, { name: 'short', at: over, over }, { name: 'tabs', at: units, over }];
    expect(hands.listsAstray(wrong, asks, perUnit)).toEqual([{ name: 'rows', at: units, to: units * perUnit }, { name: 'tabs', at: units, to: 0 }]);
  });

  it('counts the stills by what the hand did', () => {
    expect(hands.handCounts([{}, { lists: [{ name: 'rows', to: 4 }] }, { lists: [{ name: 'rows', to: 4 }], listsAbsent: ['tabs'] }, { listsAbsent: ['tabs'] }, { lists: [], listsAbsent: [] }])).toEqual({ brought: 2, absent: 2 });
  });
});

describe('the door of a real page\'s lists', () => {
  /**
   * A page of the test's own, in the place of the browser's: `evaluate` runs the tool's own function here, where
   * the page's words (window.game, window.showcase, the canvas's box, the page's clock) are the test's. The
   * figures are the test's and none of the game: a canvas of 800 by 600 laid on the page at 10, 20 as 400 by 300
   * (half its pixels), at a device scale of 2 and a layout's scale of one and a half.
   */
  const canvas = { widthPx: 800, heightPx: 600, scale: 1.5 };
  const box = { left: 10, top: 20, width: 400, height: 300 };
  const deviceScale = 2;
  const rows: ListNow = { name: 'rows', x: 100, y: 200, width: 300, height: 100, at: 0, over: 500, axis: 'y' };
  const tabs: ListNow = { name: 'tabs', x: 0, y: 0, width: 800, height: 60, at: 0, over: 90, axis: 'x' };
  const withPage = async <T>(game: unknown, run: (page: { evaluate(f: (given?: unknown) => unknown, given?: unknown): Promise<unknown> }, said: { frames: number }) => Promise<T>): Promise<T> => {
    const said = { frames: 0 };
    vi.stubGlobal('window', { game, showcase: { layout: () => canvas } });
    vi.stubGlobal('document', { querySelector: (what: string) => (what === 'canvas' ? { getBoundingClientRect: () => box } : null) });
    vi.stubGlobal('requestAnimationFrame', (drawn: () => void) => { said.frames += 1; drawn(); return said.frames; });
    try {
      return await run({ evaluate: async (f, given) => f(given) }, said);
    } finally {
      vi.unstubAllGlobals();
    }
  };
  const game = { lists: () => [rows, tabs], core: { window: () => ({ deviceScale }) } };

  it('is none where the page has no word of its lists', async () => {
    const sent: unknown[] = [];
    const session = { send: async (...given: unknown[]) => { sent.push(given); } };
    expect(await withPage(undefined, (page) => pages.wheelDoor(page, session))).toBeNull();
    expect(await withPage({ core: game.core }, (page) => pages.wheelDoor(page, session))).toBeNull();
    expect(sent).toEqual([]);
  });

  it('gives the page\'s own lists, and turns the wheel over a list\'s middle with no move of the pointer: the place by the canvas\'s box, the turn over the device scale, on the list\'s own axis, and two pictures awaited', async () => {
    const sent: [string, Record<string, unknown>][] = [];
    const session = { send: async (method: string, params: Record<string, unknown>) => { sent.push([method, params]); } };
    await withPage(game, async (page, said) => {
      const door = await pages.wheelDoor(page, session);
      expect(door).not.toBeNull();
      expect(await door!.lists()).toEqual([rows, tabs]);
      await door!.turn(rows, 120);
      expect(said.frames).toBe(2);
      await door!.turn(tabs, -30);
      expect(said.frames).toBe(4);
    });
    const perX = box.width / canvas.widthPx;
    const perY = box.height / canvas.heightPx;
    expect(sent).toEqual([
      ['Input.dispatchMouseEvent', { type: 'mouseWheel', pointerType: 'mouse', x: box.left + (rows.x! + rows.width! / 2) * perX, y: box.top + (rows.y! + rows.height! / 2) * perY, deltaX: 0, deltaY: 120 / deviceScale }],
      ['Input.dispatchMouseEvent', { type: 'mouseWheel', pointerType: 'mouse', x: box.left + (tabs.x! + tabs.width! / 2) * perX, y: box.top + (tabs.y! + tabs.height! / 2) * perY, deltaX: -30 / deviceScale, deltaY: 0 }],
    ]);
    // No other word goes to the browser: no move of a pointer, no press.
    expect(sent.every(([method, params]) => method === 'Input.dispatchMouseEvent' && params.type === 'mouseWheel')).toBe(true);
  });

  it('says the canvas\'s pixels a unit of the layout as the page lays them: the layout\'s scale by the window\'s device scale, and sends the browser nothing for it', async () => {
    const sent: unknown[] = [];
    const session = { send: async (...given: unknown[]) => { sent.push(given); } };
    await withPage(game, async (page) => {
      const door = await pages.wheelDoor(page, session);
      expect(await door!.pxPerUnit()).toBe(canvas.scale * deviceScale);
    });
    expect(sent).toEqual([]);
  });
});

describe('what the walk\'s record and page say of the hand', () => {
  type Line = { screen: string; moment: string; textPct: number; file: string; sha256: string; holds?: string[]; lists?: { name: string; to: number; end?: boolean }[]; listsAbsent?: string[]; listsRested?: { name: string; from: number; byFocus?: boolean }[] };
  const still = (moment: string, more: Partial<Line> = {}): Line => ({ screen: 'codex_bestiary', moment, textPct: firstPct!, file: `${windowA}/codex_bestiary--${moment}.png`, sha256: moment, ...more });
  const stills = [still('grid', { holds: [] }), still('grid_scrolled', { holds: [FILE_HOLDS.scroll], lists: [{ name: 'rows', to: 646 }] }), still('at_end', { holds: [FILE_HOLDS.scroll], lists: [{ name: 'rows', to: 320.5, end: true }] }), still('whole', { holds: [FILE_HOLDS.scroll], listsAbsent: ['stock'] })];

  it('carries the lists stood at their file\'s place and the lists the page did not name onto a still\'s line, and neither where there is none', () => {
    const flat = flatStills([{ window: windowA, stills }]) as unknown as HandLine[];
    expect(flat.map((s) => [s.lists, s.listsAbsent])).toEqual([[undefined, undefined], [[{ name: 'rows', to: 646 }], undefined], [[{ name: 'rows', to: 320.5, end: true }], undefined], [undefined, ['stock']]]);
    expect(Object.hasOwn(flat[0]!, 'lists') || Object.hasOwn(flat[0]!, 'listsAbsent')).toBe(false);
    expect(hands.handCounts(flat)).toEqual({ brought: 2, absent: 1 });
  });

  it('says under the still what the hand did', () => {
    const words = (line: Line): string => stateWords({ madeUp: [], fixed: true, ...line });
    expect(words(stills[0]!)).toBe('made up: no kind named by its layout file. a fixed moment');
    expect(words(stills[1]!)).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.scroll}. The walk's hand stood the list "rows" at the place its file asks, 646 px`);
    expect(words(stills[2]!)).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.scroll}. The walk's hand stood the list "rows" at its end, 320.5 px (the file asks more than it can move)`);
    expect(words(stills[3]!)).toBe(`made up: no kind named by its layout file. a fixed moment. Its layout file holds ${FILE_HOLDS.scroll}. The page names no list "stock" to turn`);
    const walk = { made: 'now', commit: 'abc', dirty: false, textPcts: [firstPct], stillsAre: 'a word', windows: [{ window: windowA, width: 4, height: 3, family: names.families[0], stills, failed: [] }] };
    expect(contactSheet(walk)).toContain(`codex_bestiary / grid_scrolled<br>made up: no kind named by its layout file. the page did not say whether fixed. Its layout file holds ${FILE_HOLDS.scroll}. The walk's hand stood the list &quot;rows&quot; at the place its file asks, 646 px</figcaption>`);
  });

  it('carries a list turned back to its beginning onto the still\'s line and says it under the still, and nothing where none was', () => {
    const from = 77.5;
    const rested = still('plain_after', { holds: [], listsRested: [{ name: 'map', from }] });
    const flat = flatStills([{ window: windowA, stills: [stills[0]!, rested] }]) as unknown as HandLine[];
    expect(flat.map((s) => s.listsRested)).toEqual([undefined, [{ name: 'map', from }]]);
    expect(Object.hasOwn(flat[0]!, 'listsRested')).toBe(false);
    expect(hands.restedCount(flat)).toBe(1);
    expect(stateWords({ madeUp: [], fixed: true, ...rested })).toBe('made up: no kind named by its layout file. a fixed moment. The walk\'s hand turned the list "map" back to its beginning, where its file draws it: the moment before had left it at 77.5 px');
    expect(stateWords({ madeUp: [], fixed: true, holds: [], listsRested: [{ name: 'rows', from, byFocus: true }] })).toBe('made up: no kind named by its layout file. a fixed moment. The walk\'s hand turned the list "rows" back to its beginning, where its file draws it: the page had moved it to 77.5 px to show the control in focus');
  });
});
