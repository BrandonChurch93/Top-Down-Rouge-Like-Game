// THE SMALL SUMS OF THE PACK (pipeline/art/pack.mjs): the pixels of 1 L in the sharpest window (sharpest), what
// the closest view asks (closeView), the start of the view a row says (startOf), the cut of a part (cutOf) and
// the table of the shared pack's groups as it is read (sharedGroupsOf). The game's own tree walks each of them
// by one road: its four windows all lie inside the two aspects, its start is above 0, its table is well
// written. Here the other roads are walked, on a tree THE TEST MAKES.
// No number of the game is typed: every window, area, aspect and start here is the test's own.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MAX_SIDE, PLAN_SIDE, ROOT, SHARED_ALWAYS, SHARED_GROUPS, closeView, cutOf, sharedGroupsOf, sharpest, startOf } from '../../../pipeline/art/pack.mjs';

type Sharp = { name: string; pxPerL: number; windows: Record<string, number> };
type Close = { start: number; cut: number; windows: Record<string, { pxPerL: number; times: number }>; most: { name: string; times: number } };

/** The test's view: an area in L squared and the two aspects the view is held between. */
const AREA = 100;
const LO = 1;
const HI = 4;
const START = 0.5;

const made: string[] = [];
afterAll(() => { for (const dir of made) rmSync(dir, { recursive: true, force: true }); });
const put = (root: string, rel: string, text: string): void => { mkdirSync(dirname(join(root, rel)), { recursive: true }); writeFileSync(join(root, rel), text); };
/** A tree of the test's: its windows, its view; `table`: what the shared groups' file holds (none: no file). */
const tree = (windows: Record<string, unknown>, table?: string): string => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'pack-sums-')));
  made.push(root);
  put(root, 'config/showcase.json', JSON.stringify({ windows }));
  put(root, 'src/data/settings.json', JSON.stringify({
    view_area_L2: { kind: 'number', value: AREA }, view_min_aspect: { kind: 'number', value: LO }, view_max_aspect: { kind: 'number', value: HI },
    field_zoom_start: { kind: 'number', value: START },
  }));
  if (table !== undefined) put(root, SHARED_GROUPS, table);
  return root;
};

/**
 * The equal visible area rule by the test's own sum (src/core/window.ts, visibleArea): the view shows AREA where
 * the window's aspect lies between the two; a window narrower than the least keeps the least's width, a window
 * wider than the most keeps the most's height and sees more to its sides.
 */
const ownPxPerL = (width: number, height: number): number => {
  const aspect = width / height;
  if (aspect < LO) return width / Math.sqrt(AREA * LO);
  if (aspect > HI) return height / Math.sqrt(AREA / HI);
  return Math.sqrt((width * height) / AREA);
};

describe('the pixels of 1 L in each window, and the most of them', () => {
  const WINDOWS = { square: { width: 300, height: 300 }, inside: { width: 600, height: 300 }, most: { width: 1600, height: 400 }, narrow: { width: 250, height: 1000 }, long: { width: 5000, height: 350 } };

  it('a window between the two aspects shows the area; one narrower keeps the least aspect\'s width; one wider keeps the most\'s height', () => {
    const s = sharpest(tree(WINDOWS)) as Sharp;
    expect(Object.keys(s.windows)).toEqual(Object.keys(WINDOWS));
    for (const [name, w] of Object.entries(WINDOWS)) expect(s.windows[name], name).toBeCloseTo(ownPxPerL(w.width, w.height), 9);
    // the same by plain figures of the test's view (10 L across a square of 100 L squared; 5 L high at the widest aspect, 4)
    expect(s.windows.square).toBeCloseTo(300 / 10, 9);
    expect(s.windows.most).toBeCloseTo(1600 / 20, 9);
    expect(s.windows.narrow).toBeCloseTo(250 / 10, 9);
    expect(s.windows.long).toBeCloseTo(350 / 5, 9);
  });

  it('names the window that takes the most pixels a L, and the first of two that take the same', () => {
    const s = sharpest(tree(WINDOWS)) as Sharp;
    expect([s.name, s.pxPerL]).toEqual(['most', s.windows.most]);
    const tie = sharpest(tree({ a: { width: 300, height: 300 }, b: { width: 300, height: 300 }, c: { width: 200, height: 200 } })) as Sharp;
    expect(tie.name).toBe('a');
    const last = sharpest(tree({ c: { width: 200, height: 200 }, b: { width: 300, height: 300 } })) as Sharp;
    expect(last.name).toBe('b');
  });

  it('passes over a row that is no window: no { }, no width above 0, no height above 0', () => {
    const s = sharpest(tree({ none: null, word: 'wide', count: 5, flat: { width: 0, height: 300 }, back: { width: -300, height: 300 }, high: { height: 300 }, thin: { width: 300 }, line: { width: 300, height: 0 }, under: { width: 300, height: -300 }, real: { width: 300, height: 300 } })) as Sharp;
    expect(s.windows).toEqual({ real: s.pxPerL });
    expect(s.name).toBe('real');
    expect(Number.isFinite(s.pxPerL) && s.pxPerL > 0).toBe(true);
  });

  it('a tree of no window: no name and no pixel', () => {
    expect(sharpest(tree({}))).toEqual({ name: '', pxPerL: 0, windows: {} });
  });

  it('a config that says no "windows" at all is a tree of no window too, and throws nothing', () => {
    const root = tree({});
    put(root, 'config/showcase.json', JSON.stringify({ repo: {} }));
    expect(sharpest(root)).toEqual({ name: '', pxPerL: 0, windows: {} });
  });
});

describe('what the closest view asks of the pack', () => {
  const WINDOWS = { big: { width: 600, height: 600 }, small: { width: 300, height: 300 } };

  it('by the data\'s own start: every window\'s pixels for 1 L over the start, and how many times the cut that is', () => {
    const root = tree(WINDOWS);
    const cut = sharpest(root) as Sharp;
    const c = closeView(root) as Close;
    expect([c.start, c.cut]).toEqual([START, cut.pxPerL]);
    expect(Object.keys(c.windows)).toEqual(['big', 'small']);
    for (const name of Object.keys(WINDOWS)) {
      expect(c.windows[name]!.pxPerL, name).toBeCloseTo(cut.windows[name]! / START, 9);
      expect(c.windows[name]!.times, name).toBeCloseTo(cut.windows[name]! / START / cut.pxPerL, 9);
    }
    // the sharpest window is drawn at 1 over the start times its cut; the other at less
    expect(c.windows.big!.times).toBeCloseTo(1 / START, 9);
    expect(c.windows.small!.times).toBeLessThan(c.windows.big!.times);
    expect(c.most).toEqual({ name: 'big', times: c.windows.big!.times });
  });

  it('by a start that is handed in, in place of the data\'s', () => {
    const root = tree(WINDOWS);
    const OTHER = 0.8;
    const c = closeView(root, OTHER) as Close;
    expect(c.start).toBe(OTHER);
    expect(c.windows.big!.times).toBeCloseTo(1 / OTHER, 9);
    // a view of 1: the sharpest window at its cut, no window over it
    const one = closeView(root, 1) as Close;
    expect(one.most).toEqual({ name: 'big', times: 1 });
    // a view wider than 1: every window scaled down
    expect((closeView(root, 2) as Close).most.times).toBeCloseTo(0.5, 9);
  });

  it('refuses a start that shows nothing, by its figure', () => {
    const root = tree(WINDOWS);
    for (const zoom of [0, -1, Number.NaN]) expect(() => closeView(root, zoom), String(zoom)).toThrow(`closeView: a zoom of ${zoom} shows nothing`);
  });

  it('a tree whose data holds no start, with none handed in: refused by the name of what is not there; with one handed in, answered', () => {
    const root = tree(WINDOWS);
    const file = join(root, 'src/data/settings.json');
    const settings = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
    delete settings.field_zoom_start;
    writeFileSync(file, JSON.stringify(settings));
    expect(() => closeView(root)).toThrow('closeView: src/data/settings.json holds no field_zoom_start, and no start was handed in');
    expect((closeView(root, START) as Close).start).toBe(START);
  });
});

describe('the start of the view a row says, and the cut of a part', () => {
  it('a plain number above 0 and not over 1 is itself; a list of such is its least; every other row is none', () => {
    expect(startOf({ kind: 'number', value: 0.5 })).toBe(0.5);
    expect(startOf({ kind: 'number', value: 1 })).toBe(1);
    expect(startOf({ kind: 'list', of: 'number', value: [0.8, 0.25, 1] })).toBe(0.25);
    expect(startOf({ kind: 'list', of: 'number', value: [0.5] })).toBe(0.5);
    const none: unknown[] = [
      undefined, null, {}, { kind: 'number', value: 0 }, { kind: 'number', value: -0.5 }, { kind: 'number', value: 1.5 }, { kind: 'number', value: '0.5' },
      { kind: 'number', unit: 'L', value: 0.5 }, { kind: 'list', of: 'number', unit: 'L', value: [0.5] },
      { kind: 'list', of: 'number', value: [] }, { kind: 'list', of: 'number', value: [0.5, 2] }, { kind: 'list', of: 'number', value: [0.5, 0] }, { kind: 'list', of: 'number', value: 0.5 }, { kind: 'list', of: 'number', value: null },
      { kind: 'list', of: 'string', value: [0.5] }, { kind: 'list', value: [0.5] }, { kind: 'string', value: 0.5 }, { value: 0.5 },
    ];
    for (const row of none) expect(startOf(row as never), JSON.stringify(row)).toBeNull();
  });

  it('a part is cut at the pack\'s pixels times what it is drawn up to and its closer cut, and never at more than its source holds', () => {
    const part = (px: number, sizeL: number, upTo: number, closer: number): never => ({ px, sizeL, upTo, closer }) as never;
    const TARGET = 50;
    // a source of 400 px a L holds every asking here
    expect(cutOf(part(400, 1, 1, 1), TARGET)).toBe(TARGET);
    expect(cutOf(part(400, 1, 2, 1), TARGET)).toBe(TARGET * 2);
    expect(cutOf(part(400, 1, 1, 4), TARGET)).toBe(TARGET * 4);
    expect(cutOf(part(400, 1, 2, 4), TARGET)).toBe(TARGET * 2 * 4);
    // 800 px for 2 L: the same source
    expect(cutOf(part(800, 2, 2, 4), TARGET)).toBe(TARGET * 2 * 4);
    // a source that holds less: its own pixels, never more
    expect(cutOf(part(30, 1, 1, 1), TARGET)).toBe(30);
    expect(cutOf(part(120, 1, 2, 4), TARGET)).toBe(120);
    expect(cutOf(part(240, 2, 2, 4), TARGET)).toBe(120);
  });
});

describe('the table of the shared pack\'s groups, as it is read', () => {
  const WINDOWS = { one: { width: 300, height: 300 } };
  const word = `${SHARED_GROUPS}: a part's word is "${SHARED_ALWAYS}" or the ids of the weapons that draw it, one at least`;
  const thrown = (fn: () => unknown): string => { try { fn(); } catch (e) { return (e as Error).message; } return 'nothing thrown'; };

  it('no file: no group', () => {
    expect(sharedGroupsOf(tree(WINDOWS))).toEqual({});
  });

  it('gives the parts with ids, in the table\'s order, and leaves out a part drawn always', () => {
    const table = { 'fx-b': ['w_two', 'f_one'], 'fx-always': SHARED_ALWAYS, 'fx-a': ['w_one'] };
    const got = sharedGroupsOf(tree(WINDOWS, JSON.stringify(table))) as Record<string, string[]>;
    expect(got).toEqual({ 'fx-b': ['w_two', 'f_one'], 'fx-a': ['w_one'] });
    expect(Object.keys(got)).toEqual(['fx-b', 'fx-a']);
    // an id is a text of one letter at least: one letter is an id
    expect(sharedGroupsOf(tree(WINDOWS, JSON.stringify({ 'fx-a': ['w'] })))).toEqual({ 'fx-a': ['w'] });
    expect(sharedGroupsOf(tree(WINDOWS, '{}'))).toEqual({});
    expect(sharedGroupsOf(tree(WINDOWS, JSON.stringify({ 'fx-always': SHARED_ALWAYS })))).toEqual({});
  });

  it('refuses a table that is no { }, and a part\'s word that is neither: the file by its name and what a word is', () => {
    for (const table of [null, [], 5, 'always', ['fx-a']]) expect(thrown(() => sharedGroupsOf(tree(WINDOWS, JSON.stringify(table)))), JSON.stringify(table)).toBe(word);
    for (const w of [[], 'sometimes', 'Always', null, 5, true, {}, [5], [''], ['w_one', 5], ['w_one', ''], [['w_one']]]) {
      expect(thrown(() => sharedGroupsOf(tree(WINDOWS, JSON.stringify({ 'fx-ok': ['w_one'], 'fx-a': w })))), JSON.stringify(w)).toBe(word);
    }
  });

  it('refuses a table that is no JSON, by the file\'s name and the parser\'s word', () => {
    expect(thrown(() => sharedGroupsOf(tree(WINDOWS, '{ "fx-a": [')))).toMatch(new RegExp(`^${SHARED_GROUPS.replaceAll('.', '\\.')} is not JSON \\(.+\\)$`));
  });
});

describe('a number the packer reads by name as it starts (the sheets\' two sides)', () => {
  // The packer reads its numbers from ITS OWN tree as it is loaded, so the clause loads a copy of it: the packer's
  // scripts and the three files of the picture ledger they read from, in a tree of the test's with the game's data.
  // the copy is made as the hook begins and not as the file is read (why: tiles-words.test.ts, WORK)
  let copy = '';
  let SETTINGS = '';
  beforeAll(() => {
    copy = realpathSync(mkdtempSync(join(tmpdir(), 'pack-named-')));
    made.push(copy);
    for (const file of ['pack.mjs', 'items.mjs', 'pictures.mjs']) cpSync(join(ROOT, 'pipeline/art', file), join(copy, 'pipeline/art', file), { recursive: true });
    cpSync(join(ROOT, 'pipeline/art/lib'), join(copy, 'pipeline/art/lib'), { recursive: true });
    for (const file of readdirSync(join(ROOT, 'src/app/doorways'))) if (file.endsWith('.mjs')) cpSync(join(ROOT, 'src/app/doorways', file), join(copy, 'src/app/doorways', file), { recursive: true });
    SETTINGS = join(copy, 'src/data/settings.json');
  });
  const game = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, Record<string, unknown>>;
  /** Load the copy with the data changed: what it says of its two sides, or the word it stops on. */
  const loaded = (change: (s: Record<string, Record<string, unknown> | undefined>) => void): { status: number | null; out: string; err: string } => {
    const settings = structuredClone(game) as Record<string, Record<string, unknown> | undefined>;
    change(settings);
    put(copy, 'src/data/settings.json', JSON.stringify(settings));
    // the copy's place goes by the environment: as the first word after the script it would be taken for the command itself
    const script = 'import(process.env.PACK_COPY).then((m) => console.log(JSON.stringify([m.MAX_SIDE, m.PLAN_SIDE])), (e) => { console.error(e.message); process.exit(3); })';
    const r = spawnSync(process.execPath, ['-e', script], { encoding: 'utf8', env: { ...process.env, PACK_COPY: join(copy, 'pipeline/art/pack.mjs') } });
    return { status: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
  };
  const SIDE = 'shipped_picture_side_max_px';
  const PLAN = 'sprite_sheet_side_max_px';

  it('with the game\'s data the copy loads and says the game\'s two sides', () => {
    expect(loaded(() => undefined)).toEqual({ status: 0, out: JSON.stringify([MAX_SIDE, PLAN_SIDE]), err: '' });
    expect(readFileSync(SETTINGS, 'utf8')).toBe(JSON.stringify(game));
  });

  it('a side that is not there, that is no number, or whose value is none, stops the packer by the number\'s name', () => {
    const cases: [string, string, (s: Record<string, Record<string, unknown> | undefined>) => void][] = [
      ['not there', SIDE, (s) => { delete s[SIDE]; }],
      ['the plan\'s not there', PLAN, (s) => { delete s[PLAN]; }],
      ['of another kind', SIDE, (s) => { s[SIDE] = { ...s[SIDE], kind: 'text' }; }],
      ['a value in quotes', SIDE, (s) => { s[SIDE] = { ...s[SIDE], value: String(MAX_SIDE) }; }],
      ['no value', SIDE, (s) => { s[SIDE] = { kind: 'number' }; }],
    ];
    for (const [what, name, change] of cases) expect(loaded(change), what).toEqual({ status: 3, out: '', err: `pack: src/data/settings.json holds no number ${name}` });
  });
});
