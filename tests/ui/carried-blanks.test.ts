// A fixed view opened from outside never shows a brace (the lead's row of Dec 6, 2026, 8:56 AM MT: "the walk's
// braces case stays an expected fail, its cure is your first row of T53"; the mapper's O1756: "no test over all
// screens that a fixed view opened from outside never shows a brace"; reader 6's H1 and reader 7 on both phones:
// the walk's still land_view/level_locked read "Win Level {level} first").
// A screen opened from outside at a fixed moment is laid as its file stands, with no binder (src/ui/bound.ts,
// `bound`: live false gives the file itself). What it says of an element is the element's own `text`, or the words
// of its `text_key` with the file's own `vars` (src/ui/words.ts `words`): a blank the file gives no value for
// stays as "{name}". So the rule is one of the FILES: every blank of every word of every carried file has its
// value in the file.
// The carried files are the planning's, byte for byte (tests/ui/carry.test.ts), and the planning composed the
// locked level before the data's words gained the blank (`menu.land.level_lock`, "Win Level {level} first", the
// lead's rulings of Dec 6, 2026, 2:12, 2:16 and 2:41 AM MT). So the value is laid by the carry and by nothing
// else: src/ui/layouts/CARRY.json names it under `fills`, src/ui/carry-layouts.mjs lays it, and a copy differs
// from its source by the fills named and by nothing more (no file of src/ui/layouts is edited by hand).
// No browser here and no number of the game typed: the value is held against the data's own order of the land.
import './fit/limit-files';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import manifest from '../../src/ui/layouts/MANIFEST.json';
import * as carryTool from '../../src/ui/carry-layouts.mjs';
import { SOURCE, momentOf, sourceOf } from '../../src/ui/carry-screen.mjs';
import { levels } from '../../src/data/index';
import { LOCK } from '../../src/ui/binders/land_view';
import { fill, words } from '../../src/ui/words';

/** A test's patience in ms: every carried file is read and parsed once here (the rule of the time limits: at least 60,000 for a test that reads carried files). Not a number of the game. */
const FILES_MS = 120_000;

const here = (path: string): URL => new URL(`../../${path}`, import.meta.url);
const COPIES = 'src/ui/layouts';
type Vars = Record<string, string | number>;
type Element = { name?: string; text?: string; text_key?: string; vars?: Vars } & Record<string, unknown>;
/** Every element of a layout, at any depth: an element's lists of elements are walked whatever their key. */
function* each(elements: unknown): Generator<Element> {
  for (const element of Array.isArray(elements) ? elements : []) {
    if (element === null || typeof element !== 'object') continue;
    yield element as Element;
    for (const value of Object.values(element as Element)) if (Array.isArray(value) && value.some((v) => v !== null && typeof v === 'object' && !Array.isArray(v))) yield* each(value);
  }
}
/** What a fixed moment says of an element; null where the element says no word. */
const said = (el: Element): string | null => (el.text !== undefined ? String(el.text) : el.text_key !== undefined ? words(el.text_key, el.vars) : null);
/** A brace of either side: the mark of a blank left open. */
const BRACE = /[{}]/;
/** The elements of a copy, by its name under src/ui/layouts ("screen/file"). */
const elementsOf = (name: string): unknown => (JSON.parse(readFileSync(here(`${COPIES}/${name}`), 'utf8')) as { elements?: unknown }).elements;
/** Every copy's name: "screen/file". */
const copies: string[] = readdirSync(here(COPIES)).sort()
  .filter((id) => statSync(here(`${COPIES}/${id}`)).isDirectory())
  .flatMap((id) => readdirSync(here(`${COPIES}/${id}`)).sort().filter((f) => f.endsWith('.json')).map((f) => `${id}/${f}`));

/** A fill of CARRY.json: the blank of the words of a text key, and where its value is read from in the same file. */
type Fill = { text_key: string; blank: string; is: string; of: { text_key: string; blank: string }; land: { text_key: string; blank: string } };
/** The carry's own doors over its fills; undefined until the carry holds them. */
const tool = carryTool as unknown as { fills?: () => Record<string, Record<string, Fill[]>>; filled?: (name: string, bytes: Buffer) => Buffer };
/** The fills CARRY.json names, as [screen, moment, fill]. */
const named: [string, string, Fill][] = Object.entries((carry as unknown as { fills?: Record<string, Record<string, Fill[]>> }).fills ?? {})
  .flatMap(([screen, moments]) => Object.entries(moments).flatMap(([moment, list]) => list.map((f): [string, string, Fill] => [screen, moment, f])));
/** The copies of a screen's moment. */
const copiesOf = (screen: string, moment: string): string[] => copies.filter((name) => name.startsWith(`${screen}/`) && momentOf(name.slice(screen.length + 1)) === moment);
/** The one value the elements of a text key give a blank in a file; undefined where none gives it, or two differ. */
function given(elements: unknown, key: string, blank: string): string | number | undefined {
  const values = new Set([...each(elements)].filter((el) => el.text_key === key).map((el) => el.vars?.[blank]));
  return values.size === 1 ? [...values][0] : undefined;
}
/** A value with its keys in one order at every depth: two files that say the same compare equal whatever the order of their lines. */
const ordered = (value: unknown): unknown => (Array.isArray(value) ? value.map(ordered)
  : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => [k, ordered(v)]))
    : value);

describe('the words of a carried layout, laid as its file stands', () => {
  it('reads a blank left open as the game leaves it: the brace stays; a blank given a value is filled', () => {
    const lock = words(LOCK);
    expect(BRACE.test(lock)).toBe(true);
    expect(BRACE.test(words(LOCK, { level: levels[0]!.levels[0]!.level }))).toBe(false);
    expect(BRACE.test(fill('a word with {blank}', {}))).toBe(true);
    expect(said({ text: 'as typed' })).toBe('as typed');
    expect(said({ name: 'a face' })).toBeNull();
  });

  it('shows no open brace: every blank of every word of every carried file has its value in the file', () => {
    let seen = 0;
    const open: string[] = [];
    for (const name of copies) for (const el of each(elementsOf(name))) {
      const text = said(el);
      if (text === null) continue;
      seen++;
      if (BRACE.test(text)) open.push(`${name}: "${el.name ?? ''}" (${el.text_key ?? 'its own text'}) reads "${text}"`);
    }
    expect(seen).toBeGreaterThan(copies.length);
    expect(open).toEqual([]);
  }, FILES_MS);

  it('the lock line of a locked level names, in its file, the level before the one its panel shows, in the order of its land (locked 5 shows 4: the lead\'s ruling of 2:41 AM)', () => {
    const files = copies.filter((name) => [...each(elementsOf(name))].some((el) => el.text_key === LOCK));
    expect(files.length).toBeGreaterThan(0);
    for (const name of files) {
      const elements = elementsOf(name);
      const caps = given(elements, 'menu.map.land_name', 'land_caps');
      const land = levels.find((l) => l.name.toUpperCase() === caps);
      expect(land, `${name}: the land its title names`).toBeDefined();
      const order = land!.levels.map((l) => l.level);
      const shown = given(elements, 'menu.land.level', 'level');
      expect(order.indexOf(shown as number), `${name}: the level its panel shows`).toBeGreaterThan(0);
      expect(given(elements, LOCK, 'level'), name).toBe(order[order.indexOf(shown as number) - 1]);
    }
  }, FILES_MS);
});

describe('a value the carry lays (CARRY.json `fills`)', () => {
  it('is named by the list and held by the carry: the lock line\'s blank, on a moment the list carries', () => {
    expect(named.map(([, , f]) => `${f.text_key}.${f.blank}`)).toContain(`${LOCK}.level`);
    expect(tool.fills?.()).toEqual((carry as unknown as { fills?: unknown }).fills);
    const carried = (carry as unknown as { screens: Record<string, string[]> }).screens;
    for (const [screen, moment] of named) {
      expect(carried[screen] ?? [], `${screen}/${moment}`).toContain(moment);
      // A copy for every family and every Text size.
      expect(copiesOf(screen, moment).length, `${screen}/${moment}`).toBe(carry.families.length * carry.textSizes.length);
    }
  });

  it('is named by file: MANIFEST.json names each copy that holds a laid value `filled`, and no other', () => {
    const told = Object.entries((manifest as unknown as { files: Record<string, { filled?: true }> }).files).filter(([, f]) => f.filled === true).map(([name]) => name);
    expect(told.sort()).toEqual([...new Set(named.flatMap(([screen, moment]) => copiesOf(screen, moment)))].sort());
    expect(told.length).toBeGreaterThan(0);
  });

  it('is laid once: a file that gives the value is carried as it stands, and a file of a moment with no fill is carried as it stands', () => {
    expect(tool.filled).toBeDefined();
    const filled = tool.filled!;
    for (const [screen, moment] of named) for (const name of copiesOf(screen, moment)) {
      const bytes = readFileSync(here(`${COPIES}/${name}`));
      expect(filled(name, bytes).equals(bytes), name).toBe(true);
    }
    const withFill = new Set(named.flatMap(([screen, moment]) => copiesOf(screen, moment)));
    const plain = copies.find((name) => !withFill.has(name))!;
    const bytes = readFileSync(here(`${COPIES}/${plain}`));
    expect(filled(plain, bytes)).toBe(bytes);
  });

  const git = existsSync(here('.git'));
  (git ? it : it.skip)('changes nothing else: the copy is its source with the value laid, the source left the blank open, and every other line is the source\'s (skipped where there is no commit to read the source from)', () => {
    expect(tool.filled).toBeDefined();
    expect(named.length).toBeGreaterThan(0);
    const filled = tool.filled!;
    for (const [screen, moment, f] of named) {
      const source = sourceOf(screen, SOURCE) as { names: string[]; read: (name: string) => Buffer };
      for (const name of copiesOf(screen, moment)) {
        const file = name.slice(screen.length + 1);
        expect(source.names, name).toContain(file);
        const from = source.read(file);
        const copy = readFileSync(here(`${COPIES}/${name}`));
        expect(filled(name, from).equals(copy), `${name} is its source with the fill laid`).toBe(true);
        // The source left it open, and nothing but the value differs: the copy with the value taken out again says what the source says.
        const was = JSON.parse(from.toString('utf8')) as { elements?: unknown };
        expect(given(was.elements, f.text_key, f.blank), `${name}: the source gives ${f.blank} no value`).toBeUndefined();
        const now = JSON.parse(copy.toString('utf8')) as { elements?: unknown };
        for (const el of each(now.elements)) if (el.text_key === f.text_key) {
          expect(Object.keys(el.vars ?? {}), name).toEqual([f.blank]);
          delete el.vars;
        }
        expect(ordered(now), name).toEqual(ordered(was));
        // By lines: the copy holds every line of the source, in its order, and the lines of the value between them.
        const lines = copy.toString('utf8').split('\n');
        let at = 0;
        for (const line of from.toString('utf8').split('\n')) {
          const next = lines.findIndex((l, i) => i >= at && (l === line || l === `${line},`));
          expect(next, `${name}: the source's line "${line.trim()}"`).toBeGreaterThanOrEqual(at);
          at = next + 1;
        }
      }
    }
  }, FILES_MS);
});
