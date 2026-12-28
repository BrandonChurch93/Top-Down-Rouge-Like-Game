// The judged list (tools/lib/judged-list.mjs; `npm run view -- --list`): a row a view of every unit that has
// views, from units.<id>.views of config/showcase.json, with who a view waits on while it has no value, and
// the count of the views set. No browser, no ride: a view's replay is a made-up one here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { COLUMNS, NOT_SET, PHASE_COLUMN, SETTER, WAY_OUT_COLUMNS, afterEndWords, countLine, endWords, judgedRows, judgedText, rowCells, scrollWords, viewWord, wayOutLines } from '../../tools/lib/judged-list.mjs';
import { SCROLLS, configWindows, viewLacks, kindOf } from '../../tools/lib/views-read.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests read carried files (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a test, none on the
 * runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');
type View = Record<string, unknown> | null;
type Config = { windows: Record<string, { name?: string; width: number; height: number }>; units: Record<string, { builtInPhase?: number; views: Record<string, View>; viewsNote?: string }> };
const real = (): Config => JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windows = configWindows(real()) as Record<string, { width: number; height: number }>;
const names = Object.keys(windows);
const [firstWindow] = names as [string];

/** A replay recorded in a window's own shape, of a seed and a level; no rules are run on it. */
const replayIn = (window: string, seed: number, level: string) => ({ seed, start: { level, view: { w: windows[window]!.width, h: windows[window]!.height } }, inputs: [], steps: 0, checkpoints: [] });
/** A config of one unit, cut from the real one so that the windows are the game's. */
function oneUnit(views: Record<string, View>, viewsNote?: string): Config {
  return { windows: real().windows, units: { trial: { views, ...(viewsNote === undefined ? {} : { viewsNote }) } } };
}

describe('the judged list of the config as it stands', () => {
  const cfg = real();
  const list = judgedRows(cfg, { windows, files: [] });

  it('holds a row for every view of every unit that has one, in the config\'s order, and none for a unit with no view given', () => {
    const withViews = Object.entries(cfg.units).filter(([, u]) => Object.values(u.views ?? {}).some((v) => v !== null));
    expect(list.units).toEqual(withViews.map(([id]) => id));
    expect(list.views).toBe(withViews.reduce((n, [, u]) => n + Object.keys(u.views).length, 0));
    expect(list.rows.map((r) => `${r.unit}.${r.view}`)).toEqual(withViews.flatMap(([id, u]) => Object.keys(u.views).map((v) => `${id}.${v}`)));
    const empty = Object.entries(cfg.units).filter(([, u]) => Object.values(u.views ?? {}).every((v) => v === null)).map(([id]) => id);
    expect(list.waiting.map((w) => w.unit)).toEqual(empty);
    for (const w of list.waiting) expect(w.note).toBe(cfg.units[w.unit]!.viewsNote);
  });

  it('says in plain words what every view shows, and names who a view without a value waits on', () => {
    for (const row of list.rows) {
      const view = cfg.units[row.unit]!.views[row.view]!;
      expect(row.shows, `${row.unit}.${row.view}`).toBe(view.shows);
      expect(row.shows.length).toBeGreaterThan(0);
      const lacks = viewLacks({ name: row.view, kind: kindOf(row.view), view }, names);
      if (lacks.length > 0) {
        expect(row.set).toBe(false);
        // The config names the owner of every view it has no value for yet.
        expect(typeof view.waitsOn, `${row.unit}.${row.view} names who it waits on`).toBe('string');
        expect(row.state).toBe(`${NOT_SET}${String(view.waitsOn)}`);
      } else expect(view.waitsOn, `${row.unit}.${row.view} is set and waits on nobody`).toBeUndefined();
    }
  });

  it('counts the views set in one line, and prints a table of as many lines as views', () => {
    expect(list.set).toBe(list.rows.filter((r) => r.set).length);
    expect(countLine(list)).toContain(`${list.set} of ${list.views} views set (${list.units.length} units, ${list.unitsWhole.length} whole`);
    const text = judgedText(list, cfg);
    const tableLines = text.split('\n').filter((l) => l.startsWith('| '));
    expect(tableLines[0]).toBe(`| ${COLUMNS.join(' | ')} |`);
    expect(tableLines.length).toBe(list.views + 1);
    // Every line of the table has the same count of cells: a bar inside a cell would break it.
    for (const l of tableLines) expect(l.split(' | ').length, l).toBe(COLUMNS.length);
    expect(text).toContain(countLine(list));
    for (const w of list.waiting) expect(text).toContain(`\`${w.unit}\`: ${w.views} views, ${w.note}`);
  });

  // The lead's rule of Dec 4, 2026, 3:27 PM MT, (d): "a view of a later phase that is not set is printed with the
  // phase that sets it and what it waits on"; kit/07-QUALITY-BAR.md l.97: "in the phase that first builds the unit".
  it('says of every row the phase that sets it, the unit\'s builtInPhase of the config, in a column of its own', () => {
    const at = COLUMNS.indexOf(PHASE_COLUMN);
    expect(at).toBeGreaterThan(-1);
    expect(COLUMNS.at(-1)).toBe('Replay');
    for (const row of list.rows) {
      const phase = cfg.units[row.unit]!.builtInPhase;
      expect(Number.isInteger(phase), row.unit).toBe(true);
      expect(row.phase, `${row.unit}.${row.view}`).toBe(phase);
      expect(rowCells(row)[at]).toBe(String(phase));
    }
    // A view that is not set says its phase all the same, beside what it waits on.
    const waits = list.rows.filter((r) => !r.set);
    expect(waits.length).toBeGreaterThan(0);
    for (const row of waits) expect(rowCells(row)[at]).not.toBe('');
  });
});

describe('a view of the judged list', () => {
  const level = 'L-trial';
  const still = { window: firstWindow, shows: 'the first window: a crowd', seed: 3, level, second: 12.5 };
  const clip = { window: firstWindow, shows: 'a ride', seed: 3, level, second: 2, lengthSeconds: 4, replay: 'r.json' };
  const found = { path: 'r.json', replay: replayIn(firstWindow, 3, level) };

  it('is named as the kit names it', () => {
    expect(viewWord('still1')).toBe('still 1');
    expect(viewWord('clip')).toBe('clip');
  });

  it('is set when it lacks nothing and its replay is found; the row holds seed, level, second, window and the replay\'s path', () => {
    const list = judgedRows(oneUnit({ still1: still, clip }), { windows, find: () => found });
    expect(list.set).toBe(list.views);
    expect(list.unitsWhole).toEqual(['trial']);
    const [row, clipRow] = list.rows as [typeof list.rows[number], typeof list.rows[number]];
    expect(row).toMatchObject({ unit: 'trial', view: 'still1', kind: 'still', seed: still.seed, level, second: still.second, window: firstWindow, replay: found.path, set: true });
    const cells = rowCells(row);
    // The unit of this trial names no phase: the cell is empty, and a unit that names one shows it.
    expect(cells).toEqual(['`trial`', 'still 1', still.shows, String(still.seed), level, String(still.second), `${real().windows[firstWindow]!.name} (\`${firstWindow}\`)`, '', `\`${found.path}\``]);
    const phased = oneUnit({ still1: still });
    phased.units.trial!.builtInPhase = Object.values(real().units)[0]!.builtInPhase!;
    const [inPhase] = judgedRows(phased, { windows, find: () => found }).rows;
    expect(rowCells(inPhase!)[COLUMNS.indexOf(PHASE_COLUMN)]).toBe(String(phased.units.trial!.builtInPhase));
    expect(rowCells(clipRow)[COLUMNS.indexOf('Second')]).toBe(`${clip.second}, for ${clip.lengthSeconds} s`);
  });

  it('says which end a view of a ride\'s end shows, by the screen\'s name, after the table\'s own words; no other row says an end', () => {
    const list = judgedRows(oneUnit({ still1: still, still4: { ...still, shows: 'the Results', end: 'Defeat' } }), { windows, find: () => found });
    const [plain, ended] = list.rows as [typeof list.rows[number], typeof list.rows[number]];
    expect([plain.end, ended.end]).toEqual([null, 'Defeat']);
    const at = COLUMNS.indexOf('What it shows');
    expect(rowCells(plain)[at]).toBe(still.shows);
    expect(rowCells(ended)[at]).toBe(`the Results. ${endWords('Defeat')}`);
    expect(endWords('Victory')).toContain('Victory');
    // A view whose ride shows less than the table's words says the limit after them, and after the end where both stand.
    const less = judgedRows(oneUnit({ still1: { ...still, limit: 'A LIMIT: two.' }, still4: { ...still, shows: 'the Results', end: 'Defeat', limit: 'A LIMIT: two.' } }), { windows, find: () => found });
    expect(less.rows.map((r) => rowCells(r)[at])).toEqual([`${still.shows}. A LIMIT: two.`, `the Results. ${endWords('Defeat')} A LIMIT: two.`]);
    expect(plain.limit).toBeNull();
    // A view that is not set says no end, whatever the config holds.
    const waits = judgedRows(oneUnit({ still4: { ...still, seed: null, end: 'Defeat' } }), { windows, files: [] });
    expect(rowCells(waits.rows[0]!)[at]).toBe(still.shows);
  });

  it('names the moment of the end\'s screen where the view holds one, after the screen\'s name, and none on a view that names no end', () => {
    const list = judgedRows(oneUnit({ still1: { ...still, endMoment: 'a_moment' }, still4: { ...still, shows: 'the Results', end: 'Defeat', endMoment: 'a_moment' }, still5: { ...still, shows: 'the Results', end: 'Defeat' } }), { windows, find: () => found });
    const [plain, ended, bare] = list.rows as [typeof list.rows[number], typeof list.rows[number], typeof list.rows[number]];
    expect([plain.endMoment, ended.endMoment, bare.endMoment]).toEqual([null, 'a_moment', null]);
    const at = COLUMNS.indexOf('What it shows');
    expect(rowCells(plain)[at]).toBe(still.shows);
    expect(rowCells(ended)[at]).toBe(`the Results. ${endWords('Defeat', 'a_moment')}`);
    expect(endWords('Defeat', 'a_moment')).toContain('`a_moment`');
    expect(endWords('Defeat', 'a_moment')).not.toBe(endWords('Defeat'));
    expect(rowCells(bare)[at]).toBe(`the Results. ${endWords('Defeat')}`);
  });

  it('says of a view whose list is turned that it is, and of a view after the ride\'s end how many calls after, each after the table\'s own words and after the end\'s', () => {
    const [word] = SCROLLS as [string];
    const list = judgedRows(oneUnit({ still1: still, still2: { ...still, scroll: word }, still3: { ...still, afterEnd: 4 }, still4: { ...still, shows: 'the Results', end: 'Defeat', scroll: word, limit: 'A LIMIT: two.' } }), { windows, find: () => found });
    const [plain, turned, after, all] = list.rows as [typeof list.rows[number], typeof list.rows[number], typeof list.rows[number], typeof list.rows[number]];
    expect([plain.scroll, turned.scroll, after.scroll, all.scroll]).toEqual([null, word, null, word]);
    expect([plain.afterEnd, turned.afterEnd, after.afterEnd, all.afterEnd]).toEqual([null, null, 4, null]);
    const at = COLUMNS.indexOf('What it shows');
    expect(rowCells(plain)[at]).toBe(still.shows);
    expect(rowCells(turned)[at]).toBe(`${still.shows}. ${scrollWords(word)}`);
    expect(rowCells(after)[at]).toBe(`${still.shows}. ${afterEndWords(4)}`);
    expect(rowCells(all)[at]).toBe(`the Results. ${endWords('Defeat')} ${scrollWords(word)} A LIMIT: two.`);
    expect(scrollWords(word)).toContain(word);
    expect(scrollWords(word)).toMatch(/wheel/);
    expect(afterEndWords(4)).toContain('4 calls');
    expect(afterEndWords(1)).toContain('1 call ');
    expect(afterEndWords(4)).not.toBe(afterEndWords(5));
    // A view that is not set says neither, whatever the config holds.
    const waits = judgedRows(oneUnit({ still2: { ...still, seed: null, scroll: word } }), { windows, files: [] });
    expect(rowCells(waits.rows[0]!)[at]).toBe(still.shows);
  });

  it('waits on the one who sets the views when the config names nobody, and on the config\'s word when it names one', () => {
    const list = judgedRows(oneUnit({ still1: { ...still, seed: null }, still2: { ...still, second: null, waitsOn: 'the bosses' } }), { windows, files: [] });
    expect(list.set).toBe(0);
    expect(list.rows.map((r) => r.state)).toEqual([`${NOT_SET}${SETTER}`, `${NOT_SET}the bosses`]);
    expect(rowCells(list.rows[1]!).at(-1)).toBe(`${NOT_SET}the bosses`);
    // A row that is not set shows no seed, level or second, even where the config holds one of them.
    expect(rowCells(list.rows[1]!).slice(COLUMNS.indexOf('Seed'), COLUMNS.indexOf('Window'))).toEqual(['', '', '']);
  });

  it('is not counted when its replay is missing or the rules have outgrown it, and the row says which', () => {
    const missing = judgedRows(oneUnit({ still1: still }), { windows, files: [] });
    expect(missing.set).toBe(0);
    expect(missing.rows[0]!.state).toMatch(/^NO REPLAY: no replay of replays\//);
    const outgrown = judgedRows(oneUnit({ still1: still }), { windows, find: () => found, refused: () => 'another data set' });
    expect(outgrown.set).toBe(0);
    expect(outgrown.rows[0]!.state).toBe('r.json: OUTGROWN, to be recorded again (another data set)');
    expect(outgrown.unitsWhole).toEqual([]);
  });

  it('may be a screen opened as the walk opens it: set, with no seed, level, second or replay', () => {
    const list = judgedRows(oneUnit({ still1: { window: firstWindow, shows: 'Main', screen: 'main_menu', moment: 'saved' } }), { windows, files: [] });
    expect(list.set).toBe(1);
    expect(list.rows[0]).toMatchObject({ screen: 'main_menu', moment: 'saved', seed: null, replay: null, set: true });
    expect(rowCells(list.rows[0]!).at(-1)).toBe('no replay: the screen main_menu, moment saved, opened as the walk opens it');
  });

  it('may be a screen as a player meets it by a road, and on the save a committed ride leaves: the row says the road and the ride', () => {
    const road = { route: 'returning', presses: ['a.way', 'a.door'] };
    const plain = judgedRows(oneUnit({ still1: { window: firstWindow, shows: 'a hall', screen: 'hall', moment: 'bare', road } }), { windows, files: [] });
    expect(plain.set).toBe(1);
    expect(rowCells(plain.rows[0]!).at(-1)).toBe('no replay: the screen hall, moment bare, as a player meets it by the road returning, a.way, a.door pressed');
    const view = { window: firstWindow, shows: 'a hall', screen: 'hall', moment: 'rich', road: { ...road, ridden: 'r.json' } };
    const ridden = judgedRows(oneUnit({ still1: view }), { windows, files: [found] });
    expect(ridden.set).toBe(1);
    expect(ridden.rows[0]).toMatchObject({ screen: 'hall', moment: 'rich', seed: null, replay: null, ridden: 'r.json', set: true });
    expect(rowCells(ridden.rows[0]!).at(-1)).toBe('no replay of its own: the screen hall, moment rich, as a player meets it by the road returning, a.way, a.door pressed, on the save that r.json leaves, ridden on the page itself');
    // The ride of the save is a committed one the rules still play, or the view is not set.
    const none = judgedRows(oneUnit({ still1: view }), { windows, files: [] });
    expect(none.set).toBe(0);
    expect(none.rows[0]!.state).toBe('NO REPLAY: r.json, the ride of the save, is no committed ride');
    const outgrown = judgedRows(oneUnit({ still1: view }), { windows, files: [found], refused: () => 'another data set' });
    expect(outgrown.set).toBe(0);
    expect(outgrown.rows[0]!.state).toBe('r.json: OUTGROWN, to be recorded again (another data set)');
  });

  // Found by `npm run view -- --list` on e470df4c (Dec 9, 2026, 3:33 PM MT): the list was handed the rides of
  // replays/ alone, and the ride of a save stands in judged/, so every road with a ride read NO REPLAY.
  it('reads the ride of a save where the road names it, as a view\'s named replay is read: the config\'s own roads are set by the list of the stored rides\' folder alone', () => {
    const cfg = real();
    const list = judgedRows(cfg, { windows, files: [] });
    const roads = list.rows.filter((r) => typeof r.ridden === 'string');
    const asked = Object.values(cfg.units).flatMap((u) => Object.values(u.views ?? {})).filter((v) => typeof (v?.road as { ridden?: unknown } | undefined)?.ridden === 'string');
    expect(roads.length).toBe(asked.length);
    for (const row of roads) {
      expect(row.set, `${row.unit}.${row.view}: ${row.state}`).toBe(true);
      expect(row.state).toContain(`on the save that ${row.ridden} leaves, ridden on the page itself`);
    }
    // The reader may be handed in (a test's, or a tree elsewhere); what it does not find is no committed ride.
    const view = { window: firstWindow, shows: 'a hall', screen: 'hall', moment: 'rich', road: { route: 'returning', presses: ['a.way'], ridden: 'r.json' } };
    const read = judgedRows(oneUnit({ still1: view }), { windows, files: [], ride: (path: string) => (path === 'r.json' ? { path, replay: found.replay } : null) });
    expect(read.set).toBe(1);
    const none = judgedRows(oneUnit({ still1: view }), { windows, files: [], ride: () => null });
    expect(none.rows[0]!.state).toBe('NO REPLAY: r.json, the ride of the save, is no committed ride');
    // And the refusal is asked of the ride that was read.
    const outgrown = judgedRows(oneUnit({ still1: view }), { windows, files: [], ride: (path: string) => ({ path, replay: found.replay }), refused: (f: { path: string }) => `${f.path} is of another data set` });
    expect(outgrown.rows[0]!.state).toBe('r.json: OUTGROWN, to be recorded again (r.json is of another data set)');
  });

  it('says of a screen kept at its composed look that it is composed, and why', () => {
    const list = judgedRows(oneUnit({ still1: { window: firstWindow, shows: 'a stall', screen: 'stall', moment: 'full', composed: 'no save of one ride shows it' } }), { windows, files: [] });
    expect(list.set).toBe(1);
    expect(rowCells(list.rows[0]!).at(-1)).toBe('no replay: the screen stall, moment full, opened as the walk opens it: COMPOSED, a look no player meets (no save of one ride shows it)');
  });

  it('prints the unit\'s note under the table, where a replay recorded again is said', () => {
    const cfg = oneUnit({ still1: still }, 'recorded again after the data moved');
    const text = judgedText(judgedRows(cfg, { windows, find: () => found }), cfg);
    expect(text).toContain('- `trial`: recorded again after the data moved');
  });
});

// Keep a way out on the list (the lead's order of Dec 3, 2026, 7:12 AM MT): a ride a row, by level and rider.
// The counts are made up from the columns' count: no number of the game.
describe('the way-out reading under the judged list', () => {
  const n = (WAY_OUT_COLUMNS as string[]).length;
  const ride = (level: string, rider: string, window: string, wayOut?: Record<string, number> | null) => ({ name: `${level}-${rider}-${window}.json`, level, rider, seed: n, window, ...(wayOut === undefined ? {} : { wayOut }) });
  const clean = { asked: n + 1, begun: n, cancelled: 1, begunWithNone: 0, delayed: 1 };

  it('adds no line where no ride stands, and keeps the list as it was', () => {
    expect(wayOutLines([])).toEqual([]);
    const cfg = oneUnit({ still1: null });
    const list = judgedRows(cfg, { windows });
    expect(judgedText(list, cfg, [])).toBe(judgedText(list, cfg));
    expect(judgedText(list, cfg)).not.toContain('Keep a way out');
  });

  it('prints a ride a row, by level, then rider, then window, with the starts that asked and how they ended', () => {
    const [w1, w2] = names as [string, string];
    const rides = [ride('B', 'all', w1, clean), ride('A', 'none', w2, clean), ride('A', 'all', w1, clean)];
    const lines = wayOutLines(rides) as string[];
    const rows = lines.filter((l) => l.startsWith('| `'));
    expect(rows).toHaveLength(rides.length);
    expect(rows.map((r) => r.split(' | ').slice(0, 2).join(' '))).toEqual(['| `A` all', '| `A` none', '| `B` all']);
    expect(rows[0]!.split(' | ').slice(4, 9)).toEqual([clean.asked, clean.begun, clean.cancelled, clean.begunWithNone, clean.delayed].map(String));
    expect(lines.find((l) => l.startsWith('| Level'))!.split(' | ')).toHaveLength(n);
    expect(lines.some((l) => l.startsWith('Starts begun with no way out'))).toBe(false);
    const cfg = oneUnit({ still1: null });
    expect(judgedText(judgedRows(cfg, { windows }), cfg, rides)).toContain(rows[0]!);
  });

  it('says a ride whose rules told nothing, and names every ride that began a start with no way out', () => {
    const [w1] = names as [string];
    const lines = wayOutLines([ride('A', 'none', w1, null), ride('B', 'none', w1), ride('C', 'none', w1, { ...clean, begunWithNone: n })]) as string[];
    expect(lines.filter((l) => l.includes('not read'))).toHaveLength(2);
    const fault = lines.find((l) => l.startsWith('Starts begun with no way out'))!;
    expect(fault).toContain(`C, rider none, ${w1}: ${n}`);
    expect(fault).not.toContain('A, rider');
  });
});
