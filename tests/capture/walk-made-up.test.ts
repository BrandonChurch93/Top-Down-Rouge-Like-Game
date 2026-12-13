// What the walk's record says of each still's state (the lead's ruling of Dec 6, 2026, 2:22 AM MT): `madeUp`
// with its kinds read from the still's layout file, `fixed` as the page said it, and one word over all. No
// browser here: the kinds are read from the files of src/ui/layouts/ as they stand, the record's lines from
// rows made for the test.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { DASH, FIELD_STAND_IN, FIXTURE_NOTE, LAYOUTS, MADE_UP, NOT_IN_PLAN, PLACEHOLDER, againstPlan, composedScreens, layoutFile, layoutNames, madeUpCounts, madeUpKinds, madeUpOf, planScreens, stillsWord, walkSteps } from '../../tools/lib/walk-list.mjs';
import { contactSheet, flatStills, stateWords } from '../../tools/walk.mjs';
import { windowNames } from '../../tools/lib/game-page.mjs';
import { at } from '../../tools/lib.mjs';
import { NO_VALUE } from '../../src/ui/bind';
import { layoutPath } from '../../src/ui/layouts';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read files of the tree (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit; the gate's red of Dec 6, 2026, 7:46 PM MT on walk-holds.test.ts,
 * 10,943 ms in the whole run and 1,540 ms alone).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const names = layoutNames();
type Family = Parameters<typeof layoutPath>[2];
const [firstPct] = names.textPcts;
const [windowA] = windowNames() as [string];
const composed = composedScreens();
const plan = againstPlan(composed, planScreens());

type Read = { notes?: string[]; elements?: unknown[] };
/** Every layout file of the tree, read once: [path from the repo's root, the file]. */
const files: [string, Read][] = readdirSync(at(LAYOUTS)).sort()
  .filter((id) => statSync(at(LAYOUTS, id)).isDirectory())
  .flatMap((id) => readdirSync(at(LAYOUTS, id)).sort().filter((f) => f.endsWith('.json')).map((f): [string, Read] => [`${LAYOUTS}/${id}/${f}`, JSON.parse(readFileSync(at(LAYOUTS, id, f), 'utf8')) as Read]));

describe('the made-up kinds of a layout, read from the file', () => {
  it('reads the dash as the binders write it', () => {
    expect(DASH).toBe(NO_VALUE);
  });

  it('names each kind by the file\'s own words, at any depth, in one order, and none where the file holds none', () => {
    expect(madeUpOf({ elements: [{ name: 'a panel', vars: { gold: 'much' } }] })).toEqual([]);
    expect(madeUpOf({})).toEqual([]);
    expect(madeUpOf({ notes: [`${FIXTURE_NOTE} (a rule): a sample`] })).toEqual([MADE_UP.values]);
    expect(madeUpOf({ notes: [`a note that ends with ${FIXTURE_NOTE}`.replace(FIXTURE_NOTE, FIXTURE_NOTE.toLowerCase())] })).toEqual([]);
    expect(madeUpOf({ elements: [{ name: 'PLACEHOLDER ART OWED: a painting' }] })).toEqual([MADE_UP.art]);
    expect(madeUpOf({ elements: [{ name: 'placeholder words ART' }] })).toEqual([MADE_UP.art]);
    expect(PLACEHOLDER.test('a card with no placeholder')).toBe(false);
    expect(madeUpOf({ elements: [{ name: `${FIELD_STAND_IN}: tiles)` }] })).toEqual([MADE_UP.field]);
    expect(madeUpOf({ elements: [{ name: 'count', vars: { met: DASH, met_total: 'all' } }] })).toEqual([MADE_UP.dash]);
    expect(madeUpOf({ elements: [{ name: 'a panel' }] }, true)).toEqual([MADE_UP.plan]);
    // Deep in a list of an element, whatever the list's key; every kind at once comes in MADE_UP's order.
    const deep = { notes: ['another note', FIXTURE_NOTE], elements: [{ name: 'page', children: [{ name: 'row', rows: [{ name: `${FIELD_STAND_IN})` }, { name: 'tally', vars: { done: DASH } }] }, { name: 'Placeholder backdrop' }] }] };
    expect(madeUpOf(deep, true)).toEqual(Object.values(MADE_UP));
    expect(Object.values(MADE_UP)).toEqual([MADE_UP.values, MADE_UP.art, MADE_UP.field, MADE_UP.dash, MADE_UP.plan]);
  });

  it('names a still\'s layout file as the page names it, and every still the walk would keep has its file', () => {
    let steps = 0;
    for (const family of names.families) {
      for (const step of walkSteps(composed, family, names.textPcts, null, plan.unplannedMoments).steps) {
        const file = layoutFile(step.screen, step.moment, family, step.textPct, names);
        if (steps === 0) expect(file).toBe(`src/ui/${layoutPath(step.screen, step.moment, family as Family, step.textPct).slice('./'.length)}`);
        if (!existsSync(at(file))) throw new Error(`${file} is not in the tree: the walk would read a still's kinds from no file.`);
        steps++;
      }
    }
    expect(steps).toBe(files.length);
    const other = names.textPcts.find((p: number) => p !== firstPct)!;
    expect(layoutFile('pause', 'open', names.families[0]!, other, names)).toBe(`src/ui/${layoutPath('pause', 'open', names.families[0] as Family, other).slice('./'.length)}`);
  });

  it('says "values not modelled" of every file whose notes say so, and of no other (the tree as it stands)', () => {
    const noted = files.filter(([, read]) => (read.notes ?? []).some((n) => n.startsWith(FIXTURE_NOTE))).map(([file]) => file);
    const said = files.filter(([file]) => madeUpKinds(file).includes(MADE_UP.values)).map(([file]) => file);
    expect(noted.length).toBeGreaterThan(0);
    expect(said).toEqual(noted);
  });

  it('finds each kind somewhere in the tree, and a file with none', () => {
    const kinds = files.map(([, read]) => madeUpOf(read));
    for (const kind of [MADE_UP.values, MADE_UP.art, MADE_UP.field, MADE_UP.dash]) expect(kinds.some((k) => k.includes(kind)), kind).toBe(true);
    expect(kinds.some((k) => k.length === 0)).toBe(true);
    expect(plan.unplannedMoments.length).toBeGreaterThan(0);
  });

  // The mapper's row O1725 (OWED rev 143, Dec 6, 2026): the Bestiary's count pill reads a dash on a land's page
  // of the walk. The dash is the file's own value and the file carries no note: the kind `dash` names it.
  it('names the dash of a file that holds one and no note: the Bestiary\'s count pill on a land\'s page', () => {
    const met = (read: Read): string | undefined => (read.elements as { name?: string; vars?: Record<string, string> }[]).find((e) => e.name === 'count')?.vars?.met;
    const dashed = files.filter(([file, read]) => file.startsWith(`${LAYOUTS}/codex_bestiary/`) && met(read) === NO_VALUE);
    // The moment the row names, in a family that has it, at the first text size.
    const named = names.families.map((family) => layoutFile('codex_bestiary', 'land_page', family, firstPct!, names)).filter((file) => existsSync(at(file)));
    expect(named.length).toBeGreaterThan(0);
    for (const file of named) expect(dashed.map(([f]) => f), file).toContain(file);
    for (const [file] of dashed) {
      expect(madeUpKinds(file), file).toContain(MADE_UP.dash);
      expect(madeUpKinds(file), file).not.toContain(MADE_UP.values);
    }
  });
});

describe('the walk\'s record of each still\'s state', () => {
  const still = (screen: string, moment: string, more: { madeUp?: string[]; fixed?: boolean | null; mark?: string } = {}): { screen: string; moment: string; textPct: number; file: string; sha256: string; madeUp?: string[]; fixed?: boolean | null; mark?: string } => ({ screen, moment, textPct: firstPct!, file: `${windowA}/${screen}--${moment}.png`, sha256: `${screen}${moment}`, ...more });

  it('carries madeUp and fixed onto a still\'s line, an empty list as an empty list', () => {
    const flat = flatStills([{ window: windowA, stills: [still('victory', 'won', { madeUp: [MADE_UP.values, MADE_UP.art], fixed: true }), still('pause', 'open', { madeUp: [], fixed: true }), still('title', 'first', { madeUp: [MADE_UP.art], fixed: false }), still('hud', 'plain', { madeUp: [], fixed: null })] }]);
    expect(flat.map((s) => [s.madeUp, s.fixed])).toEqual([[[MADE_UP.values, MADE_UP.art], true], [[], true], [[MADE_UP.art], false], [[], null]]);
    expect(flat.every((s) => Object.hasOwn(s, 'madeUp') && Object.hasOwn(s, 'fixed'))).toBe(true);
  });

  it('says one word over all: a fixed moment each where the page said so of each, else which are not', () => {
    const fixed = [still('victory', 'won', { fixed: true }), still('pause', 'open', { fixed: true })];
    expect(stillsWord(fixed)).toBe('every still of the walk is a fixed moment, no ride');
    const mixed = [...fixed, still('title', 'first', { fixed: false }), { ...still('title', 'first', { fixed: false }), file: 'other window' }];
    expect(stillsWord(mixed)).toBe(`no still of the walk is a ride: ${fixed.length} of ${mixed.length} are fixed moments; laid as the game lays them, with no run: title/first`);
    expect(stillsWord([...fixed, still('hud', 'plain', { fixed: null }), still('hud', 'low')])).toMatch(/no still of the walk is a ride: .* fixed moments; 2 the page did not say$/);
    expect(stillsWord([])).toMatch(/^no still of the walk is a ride: 0 of 0/);
  });

  it('counts the stills of each kind and the stills of none', () => {
    const counts = madeUpCounts([still('a', 'm', { madeUp: [MADE_UP.values, MADE_UP.plan] }), still('b', 'm', { madeUp: [MADE_UP.values] }), still('c', 'm', { madeUp: [] }), still('d', 'm')]);
    expect(counts.kinds[MADE_UP.values]).toBe(2);
    expect(counts.kinds[MADE_UP.plan]).toBe(1);
    expect(counts.kinds[MADE_UP.art]).toBe(0);
    expect(Object.keys(counts.kinds)).toEqual(Object.values(MADE_UP));
    expect(counts.none).toBe(2);
  });

  it('says the kinds and the state under each still of the page, and the one word at its head', () => {
    expect(stateWords({ madeUp: [MADE_UP.values, MADE_UP.field], fixed: true })).toBe(`made up: ${MADE_UP.values}; ${MADE_UP.field}. a fixed moment`);
    expect(stateWords({ madeUp: [], fixed: false })).toBe('made up: no kind named by its layout file. laid as the game lays it, no run');
    expect(stateWords({})).toMatch(/no kind named by its layout file\. the page did not say/);
    const stills = [still('victory', 'won', { madeUp: [MADE_UP.values], fixed: true, mark: NOT_IN_PLAN }), still('pause', 'open', { madeUp: [], fixed: true })];
    const walk = { made: 'now', commit: 'abc', dirty: false, textPcts: [firstPct], stillsAre: stillsWord(stills), windows: [{ window: windowA, width: 4, height: 3, family: names.families[0], stills, failed: [] }] };
    const page = contactSheet(walk);
    expect(page).toContain('every still of the walk is a fixed moment, no ride');
    expect(page).toContain(`victory / won (${NOT_IN_PLAN})<br>made up: ${MADE_UP.values}. a fixed moment`);
    expect(page).toContain('pause / open<br>made up: no kind named by its layout file. a fixed moment');
  });
});
