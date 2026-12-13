// The kept list of what the tests do not ride (tools/skips.mjs, tests/tools/skips.list.ts; the lead's order
// by mail, Dec 6, 2026, 5:12 PM MT: "a new one without a row is red, a listed one that is gone is red").
// The reading of a file is tested on small texts written here; the list is tested against the tree itself.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { codeOf, compareOf, countsOf, listOf, SKIPS, skipsIn, skipsOf, verdictOf } from '../../tools/skips.mjs';
import { KEPT } from './skips.list';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads carried files; these read
 * every file of code under tests/). No test of this file rides the real loop.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const FILE = 'tests/x/a.test.ts';
const found = (text: string) => skipsIn(text, FILE).map(({ line, kind, how, name }) => ({ line, kind, how, name }));

describe('the kept list of skips: what is code in a file', () => {
  it('blanks comments, strings, templates and regular expressions, and keeps every line where it stood', () => {
    const text = [
      'const a = 1; // it.skip(\'no\')',
      '/* describe.skip(',
      '   it.todo */ const b = \'it.fails\';',
      'const c = `x ${`it.skip ${a}`} it.todo`;',
      'const d = /it\\.skip\\(/.test(b) ? a / 2 : b.length / 3;',
    ].join('\n');
    const { code } = codeOf(text);
    expect(code.length).toBe(text.length);
    expect(code.split('\n')).toHaveLength(text.split('\n').length);
    expect(code).not.toMatch(/skip|todo|fails/);
    expect(code).toContain('const a = 1;');
    expect(code).toContain('a / 2 : b.length / 3;');
    expect(found(text)).toEqual([]);
  });
});

describe('the kept list of skips: what it finds in a file', () => {
  it('finds each kind where it is called, with its line and the test\'s own title', () => {
    const text = [
      'describe.skip(\'a whole group\', () => {});',
      'it.skip("one test", () => {});',
      'test.skip(`a third ${1}`, () => {});',
      'it.skipIf(!ON_HAND)(\'rides where the source is on hand\', () => {});',
      'describe.runIf(BROWSER)(\'with a browser\', () => {});',
      'it.todo(\'later\');',
      'it.fails(\'is known to be red\', () => {});',
      'it.skip.each(ROWS)(\'row %s\', () => {});',
      'it.concurrent.skip(\'beside\', () => {});',
    ].join('\n');
    expect(found(text)).toEqual([
      { line: 1, kind: 'skip', how: 'describe.skip', name: 'a whole group' },
      { line: 2, kind: 'skip', how: 'it.skip', name: 'one test' },
      { line: 3, kind: 'skip', how: 'test.skip', name: 'a third ${1}' },
      { line: 4, kind: 'skipIf', how: 'it.skipIf', name: 'rides where the source is on hand' },
      { line: 5, kind: 'runIf', how: 'describe.runIf', name: 'with a browser' },
      { line: 6, kind: 'todo', how: 'it.todo', name: 'later' },
      { line: 7, kind: 'fails', how: 'it.fails', name: 'is known to be red' },
      { line: 8, kind: 'skip', how: 'it.skip', name: 'row %s' },
      { line: 9, kind: 'skip', how: 'it.concurrent.skip', name: 'beside' },
    ]);
  });

  it('finds a skip that is chosen and one that is given a name of its own, by the title or by the line', () => {
    const text = [
      '(ASKED ? it.skip : it)(\'chosen first\', () => {});',
      '(ASKED ? it : it.skip)(\'chosen last\', () => {});',
      'const maybe = ON_HAND ? it : it.skip;',
      'maybe(\'rides\', () => {});',
      'it(\'gives up\', (ctx) => { if (!x) ctx.skip(); });',
      'it(\'by its settings\', { skip: !x }, () => {});',
      'it(\'known red\', { timeout: 5, fails: true }, () => {});',
    ].join('\n');
    expect(found(text)).toEqual([
      { line: 1, kind: 'skip', how: 'it.skip', name: 'chosen first' },
      { line: 2, kind: 'skip', how: 'it.skip', name: 'chosen last' },
      { line: 3, kind: 'skip', how: 'it.skip', name: 'const maybe = ON_HAND ? it : it.skip;' },
      { line: 5, kind: 'skip', how: 'ctx.skip', name: 'it(\'gives up\', (ctx) => { if (!x) ctx.skip(); });' },
      { line: 6, kind: 'skip', how: 'it { skip }', name: 'by its settings' },
      { line: 7, kind: 'fails', how: 'it { fails }', name: 'known red' },
    ]);
  });

  // The keeper's pick 1333 (Dec 12, 2026, 10:30 AM MT): tests/capture/not-judged.setup.ts skips a case by
  // `now.ctx.skip(why);`, the context held in a thing of its own, and the tool said no place there, so the
  // list held no row for it. Red first on the first of these lines.
  it('finds a skip called on a name reached through another, and counts a chain of the runner\'s own once', () => {
    const text = [
      'watch(() => { const now = watched; if (now === null) return; now.ctx.skip(why); });',
      'it(\'gives up by a held context\', () => { if (!x) held?.of.ctx?.skip(); });',
      'it.concurrent.skip(\'beside\', () => {});',
      'const part = { held: now.ctx.skip, left: end.skip };',
      'expect(sheet.rows.todo).toBe(0); stats.fails.push(1);',
    ].join('\n');
    expect(found(text)).toEqual([
      { line: 1, kind: 'skip', how: 'now.ctx.skip', name: 'watch(() => { const now = watched; if (now === null) return; now.ctx.skip(why); });' },
      { line: 2, kind: 'skip', how: 'held?.of.ctx?.skip', name: 'it(\'gives up by a held context\', () => { if (!x) held?.of.ctx?.skip(); });' },
      { line: 3, kind: 'skip', how: 'it.concurrent.skip', name: 'beside' },
    ]);
  });

  it('finds none in what is no call of the runner: a field of the game, a word in a name, a setting of another call', () => {
    const text = [
      'const end = { openS: 1, coins: 0, skip: 0 };',
      'expect(end.skip).toBe(0); expect(end!.skip).toBe(0);',
      'const f = beatOf(body, { skip: true });',
      'submit.skipped = 1; const exit = edit.todos;',
      'it(\'runs\', { timeout: 5 }, () => { const o = { skip: true }; });',
    ].join('\n');
    expect(found(text)).toEqual([]);
  });
});

describe('the kept list of skips: the list against what is found', () => {
  const one = { file: FILE, how: 'it.skip', name: 'one test' };
  const two = { file: FILE, how: 'it.todo', name: 'later' };
  const row = (f: typeof one, owner = 'tools', lifts = 'R1') => ({ ...f, owner, lifts });
  const at = (f: typeof one, line: number, kind = f.how.split('.').pop() as string) => ({ ...f, line, kind });

  it('is green where every one found has its row and every row is found, whatever the line', () => {
    const c = compareOf([at(one, 3), at(two, 90)], [row(two), row(one)]);
    expect(c).toEqual({ fresh: [], gone: [], faults: [] });
  });

  it('names a new one without a row, by file, line, how and name', () => {
    const c = compareOf([at(one, 3), at(two, 90)], [row(one)]);
    expect(c.fresh).toEqual([at(two, 90)]);
    expect(verdictOf([at(one, 3), at(two, 90)], [row(one)], 2).ok).toBe(false);
    expect(verdictOf([at(one, 3), at(two, 90)], [row(one)], 2).lines).toContain(`NEW WITHOUT A ROW: ${FILE} l.90 it.todo "later"`);
  });

  it('names a listed one that is gone, and counts the same one twice where it stands twice', () => {
    expect(compareOf([at(one, 3)], [row(one), row(two)]).gone).toEqual([row(two)]);
    expect(compareOf([at(one, 3), at(one, 7)], [row(one)]).fresh).toEqual([at(one, 7)]);
    expect(compareOf([at(one, 3)], [row(one), row(one)]).gone).toEqual([row(one)]);
    expect(verdictOf([at(one, 3)], [row(one), row(two)], 1).lines).toContain(`LISTED AND GONE: ${FILE} it.todo "later" (owner tools; lifted by R1)`);
  });

  it('names a row that lacks its owner or the row that lifts it; UNKNOWN is allowed and counted', () => {
    const c = compareOf([at(one, 3), at(two, 9)], [row(one, '', 'R1'), row(two, SKIPS.unknown, SKIPS.unknown)]);
    expect(c.fresh).toEqual([]);
    expect(c.faults).toEqual([`the row of ${FILE} it.skip "one test" names no owner`]);
    const counts = countsOf([at(one, 3), at(two, 9)], [row(one), row(two, SKIPS.unknown, SKIPS.unknown)], 40);
    expect(counts.kinds).toEqual({ skip: 1, skipIf: 0, runIf: 0, todo: 1, fails: 0 });
    expect(counts.owners).toEqual({ tools: 1, [SKIPS.unknown]: 1 });
    expect(counts.liftsUnknown).toBe(1);
    expect(counts.words[0]).toBe('tests/ holds 2 places where a test is not ridden or is expected to fail, in 1 file of 40 read: 1 skip, 0 skipIf, 0 runIf, 1 todo, 0 fails');
  });

  it('says PASS as its last line where nothing differs, and REFUSED with the counts where something does', () => {
    expect(verdictOf([at(one, 3)], [row(one)], 1).lines.at(-1)).toBe('PASS: the kept list holds every one, and every row of it stands in the code');
    expect(verdictOf([at(one, 3), at(two, 5)], [row(one)], 1).lines.at(-1)).toBe('RED: 1 new without a row, 0 listed and gone, 0 rows at fault (tests/tools/skips.list.ts)');
  });
});

describe('the kept list of skips: a tree of its own', () => {
  const dir = mkdtempSync(join(tmpdir(), 'skips-test-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('reads every file of code under tests/, the folders under it too, and no other file', () => {
    mkdirSync(join(dir, 'tests', 'a', 'deep'), { recursive: true });
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'tests', 'a', 'one.test.ts'), 'it.todo(\'later\');\n');
    writeFileSync(join(dir, 'tests', 'a', 'deep', 'helper.mjs'), 'export const maybe = ON ? it : it.skip;\n');
    writeFileSync(join(dir, 'tests', 'a', 'notes.md'), 'it.skip(\'in a note\')\n');
    writeFileSync(join(dir, 'src', 'x.ts'), 'it.skip(\'not under tests\');\n');
    const s = skipsOf(dir);
    expect(s.files).toBe(2);
    expect(s.found.map((f) => `${f.file} l.${f.line} ${f.how}`)).toEqual(['tests/a/deep/helper.mjs l.1 it.skip', 'tests/a/one.test.ts l.1 it.todo']);
  });

  it('reads a kept list from its file, and says by name a file that is no list', async () => {
    mkdirSync(join(dir, 'tests', 'tools'), { recursive: true });
    writeFileSync(join(dir, SKIPS.list), 'export const KEPT = [\n  { file: \'tests/a/one.test.ts\', how: \'it.todo\', name: \'later\', owner: \'tools\', lifts: \'R1\' },\n];\n');
    expect(await listOf(dir)).toEqual({ rows: [{ file: 'tests/a/one.test.ts', how: 'it.todo', name: 'later', owner: 'tools', lifts: 'R1' }], fault: null });
    writeFileSync(join(dir, SKIPS.list), 'export const OTHER = 1;\n');
    expect((await listOf(dir)).fault).toMatch(/exports no list named KEPT/);
  });
});

describe('the kept list of skips: this tree', () => {
  const tree = skipsOf(ROOT);

  it('holds a row for every place where a test of the tree is not ridden or is expected to fail, and no row that is gone', () => {
    const c = compareOf(tree.found, KEPT);
    expect(c.fresh.map((f) => `${f.file} l.${f.line} ${f.how} "${f.name}"`)).toEqual([]);
    expect(c.gone.map((r) => `${r.file} ${r.how} "${r.name}"`)).toEqual([]);
    expect(c.faults).toEqual([]);
  });

  it('is the list the tool reads, row for row', async () => {
    const read = await listOf(ROOT);
    expect(read.fault).toBeNull();
    expect(read.rows).toEqual(KEPT);
  });

  it('is checked by the script, which prints the counts and ends with exit code 0', () => {
    const out = execFileSync('node', ['tools/skips.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    const lines = out.split('\n').filter((l) => l.startsWith('skips: ')).map((l) => l.slice('skips: '.length));
    const counts = countsOf(tree.found, KEPT, tree.files);
    expect(lines.slice(0, counts.words.length)).toEqual(counts.words);
    expect(lines.at(-1)).toBe('PASS: the kept list holds every one, and every row of it stands in the code');
  });
});

// THE OWNERS' OWN WORD (row O1932 of work/OWED.md; the keeper's word of Dec 11, 2026, 8:27 AM MT: "one LOW mail
// to each of the 25 owners with his rows by file, the answers written into the two lists' heads, red first").
// Each owner the list named was asked in one LOW mail on main c8fa7029 (2:38 PM MT) whether his rows are his:
// the builder "who answers for it", who takes the mark and the row out in the sha of the cure. Held here: what
// an owner said is NOT his. A row of that place names him no more, whoever it names after: so a row handed on
// later, by its new owner's word or by the lead's ruling, turns nothing here red.
// PICK (the keeper's word says "red first" and names no test; tests/tools/skips.list.ts l.7, "`owner` is the
// builder who answers for it"): the no of an owner is what is held, not the yes of the next one, because a yes
// pinned here would part at a joining the day a row is handed on. To undo: take this group out.
const SAID_NOT_MINE: readonly { file: string; starts: string | null; not: string; said: string }[] = [
  { file: 'tests/lands/la4/sandkhan-outriders.test.ts', starts: null, not: 'sandbox_prober', said: 'Dec 11, 2026, 2:39 PM MT' },
  { file: 'tests/ui/binders/wallet-room-others.test.ts', starts: null, not: 'floor_reader_9', said: 'Dec 11, 2026, 2:39 PM MT' },
  { file: 'tests/sim/enemies/elites/glamour-pair.test.ts', starts: null, not: 'enemies_builder', said: 'Dec 11, 2026, 2:50 PM MT' },
  { file: 'tests/sim/integration/events-held.test.ts', starts: null, not: 'enemies_builder', said: 'Dec 11, 2026, 2:50 PM MT' },
  { file: 'tests/lands/look/land-badges-larger-than-cut.test.ts', starts: null, not: 'kit_builder', said: 'Dec 11, 2026, 2:39 PM MT' },
  { file: 'tests/lands/look/level-up-card-pieces.test.ts', starts: null, not: 'kit_builder', said: 'Dec 11, 2026, 2:39 PM MT' },
  { file: 'tests/world/floors/ipad-lord-ring-plan.test.ts', starts: null, not: 'lords_builder', said: 'Dec 11, 2026, 2:40 PM MT' },
  { file: 'tests/app/banner-grounds.test.ts', starts: null, not: 'floor_reader_6', said: 'Dec 11, 2026, 2:40 PM MT' },
  { file: 'tests/sim/boss/still-knight.test.ts', starts: 'the Runner and a knight who stands still', not: 'boss_builder', said: 'Dec 11, 2026, 2:39 PM MT' },
  { file: 'tests/world/bodies/big/top.test.ts', starts: null, not: 'bodies_builder', said: 'Dec 11, 2026, 2:42 PM MT' },
  { file: 'tests/sim/integration/gates.test.ts', starts: null, not: 'rider_field_builder', said: 'Dec 11, 2026, 2:46 PM MT' },
  { file: 'tests/sim/integration/walls.test.ts', starts: null, not: 'rider_field_builder', said: 'Dec 11, 2026, 2:46 PM MT' },
  { file: 'tests/ui/binders/hud-figures.test.ts', starts: null, not: 'screens_helper_2', said: 'Dec 11, 2026, 2:42 PM MT' },
  { file: 'tests/app/hand-moment/stage.test.ts', starts: null, not: 'cards_chests_builder', said: 'Dec 11, 2026, 2:59 PM MT' },
];

describe('the kept list of skips: the owners\' own word (row O1932)', () => {
  it('names no builder as the owner of a row he has said is not his', () => {
    const still = SAID_NOT_MINE.flatMap(({ file, starts, not, said }) => KEPT
      .filter((row) => row.file === file && (starts === null || row.name.startsWith(starts)) && row.owner === not)
      .map((row) => `${row.file} ${row.how} "${row.name.slice(0, 60)}": the list names ${not}, who said on ${said} that it is not his`));
    expect(still).toEqual([]);
  });

  it('holds a no only of a place the list knows or has let go: a file named here is a file of tests/', () => {
    expect(SAID_NOT_MINE.filter(({ file }) => !file.startsWith('tests/')).map(({ file }) => file)).toEqual([]);
    expect(new Set(SAID_NOT_MINE.map(({ file, starts }) => `${file}|${starts ?? ''}`)).size).toBe(SAID_NOT_MINE.length);
  });
});
