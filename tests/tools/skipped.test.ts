// Row O3503 (the lead's word by mail pr235 (c), Dec 12, 2026, 10:13 PM MT): NO SILENT SKIP. The whole test of
// a cut prints how many tests skipped themselves at run time, file by file, beside the count of the round
// before, and a rise is said aloud. tools/skipped.mjs reads the runner's own reports for it; this file holds
// the tool to that, on reports of its own making and on a ride of the runner itself.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { besideOf, fileOf, joined, keptOf, KEPT_WORDS, main, SKIPPED, skippedOf } from '../../tools/skipped.mjs';
import { skipsIn } from '../../tools/skips.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const HEAD = '0123456789abcdef0123456789abcdef01234567';
/** The time one ride of the runner on one small file may take here, started inside a test: a bound of this test alone. */
const RIDE_LIMIT_MS = 120_000;

/** A test of a made report: its title, the groups round it, and what the runner says of it. */
const t = (title: string, status: string, ...ancestorTitles: string[]) => ({ title, status, ancestorTitles, fullName: [...ancestorTitles, title].join(' ') });
/** A made report of the runner: files by their whole paths on some seat. */
const report = (files: Record<string, ReturnType<typeof t>[]>) => ({ testResults: Object.entries(files).map(([name, assertionResults]) => ({ name: `/some/seat/clone/${name}`, assertionResults })) });

const A = 'tests/a/one.test.ts';
const B = 'tests/b/two.test.ts';
const C = 'tests/c/three.test.ts';
/** The text of a test file with a written skip of a test, a written skip of a group, and a question asked of the seat. */
const TEXT = [
  'import { describe, it } from \'vitest\';',
  'it.skip(\'left out by its writer\', () => {});',
  'describe.skip(\'a group left out by its writer\', () => { it(\'inside it\', () => {}); });',
  'it.skipIf(!process.env.A_WORD)(\'rides where the word is set\', () => {});',
  'it(\'leaves itself out\', (ctx) => { ctx.skip(); });',
].join('\n');
const placesOf = (file: string) => (file === A ? skipsIn(TEXT, A) : null);

describe('the tests a ride left out at run time, read from the runner\'s own report (row O3503)', () => {
  it('names a test file by its path from the root, whatever seat wrote the report', () => {
    expect(fileOf(`/some/seat/clone/${A}`)).toBe(A);
    expect(fileOf(`${ROOT}/${A}`, ROOT)).toBe(A);
    expect(fileOf(`C:\\clone\\tests\\a\\one.test.ts`)).toBe(A);
  });

  it('counts every skipped test of a file, apart from those under a written .skip, and counts no todo', () => {
    const rows = skippedOf(report({
      [A]: [t('left out by its writer', 'skipped'), t('inside it', 'skipped', 'a group left out by its writer'), t('rides where the word is set', 'skipped'), t('leaves itself out', 'skipped'), t('rides', 'passed'), t('owed', 'todo')],
      [B]: [t('rides', 'passed'), t('fails', 'failed')],
    }), { placesOf });
    expect(rows).toEqual([{ file: A, tests: 6, atRunTime: 2, written: 2 }, { file: B, tests: 2, atRunTime: 0, written: 0 }]);
  });

  it('counts a skipped test at run time where its file cannot be read for its places: the side that is said aloud', () => {
    expect(skippedOf(report({ [B]: [t('left out by its writer', 'skipped')] }), { placesOf })).toEqual([{ file: B, tests: 1, atRunTime: 1, written: 0 }]);
  });

  it('joins the reports of the parts of a whole test, and names a file two parts hold', () => {
    const one = skippedOf(report({ [A]: [t('x', 'skipped')] }));
    const two = skippedOf(report({ [B]: [t('y', 'passed')], [A]: [t('x', 'passed')] }));
    const all = joined([one, two]);
    expect(all.rows.map((r) => r.file)).toEqual([A, B]);
    expect(all.rows[0]!.atRunTime).toBe(one[0]!.atRunTime);
    expect(all.faults).toEqual([`${A} stands in two reports: its first reading is counted`]);
  });
});

describe('a ride beside the round before: a rise is said aloud (row O3503)', () => {
  const before = skippedOf(report({ [A]: [t('x', 'skipped'), t('y', 'passed')], [B]: [t('z', 'passed')], [C]: [t('w', 'skipped')] }));
  const kept = keptOf(before, HEAD);

  it('keeps of a round the files with a test skipped at run time, each with its count, the head and how many files rode', () => {
    expect(kept).toEqual({ what: KEPT_WORDS, head: HEAD, ridden: before.length, files: { [A]: 1, [C]: 1 }, none: [C] });
  });

  it('says no rise where no count is greater, and prints each file with its count beside the round before', () => {
    const same = besideOf(skippedOf(report({ [A]: [t('x', 'skipped'), t('y', 'passed')], [B]: [t('z', 'passed')], [C]: [t('w', 'passed')] })), kept);
    expect(same.rises).toEqual([]);
    expect(same.lines).toContain(`${A}: 1 of 2 tests skipped at run time; the round before: 1`);
    expect(same.lines).toContain(`${C}: 0 of 1 test skipped at run time; the round before: 1 — 1 fewer`);
    expect(same.lines.at(-1)).toBe('no rise');
    expect(same.lines.some((l) => l.startsWith(B))).toBe(false);
  });

  it('says A RISE by file, with both counts, for a file that skips more and for a file that skipped none before', () => {
    const now = besideOf(skippedOf(report({ [A]: [t('x', 'skipped'), t('y', 'skipped')], [B]: [t('z', 'skipped')], [C]: [t('w', 'skipped')] })), kept);
    expect(now.rises).toEqual([{ file: A, now: 2, before: 1 }, { file: B, now: 1, before: 0 }]);
    expect(now.lines).toContain(`${A}: 2 of 2 tests skipped at run time; the round before: 1 — A RISE of 1`);
    expect(now.lines.at(-1)).toBe(`A RISE in 2 files, 2 more than the round before: ${A} 1 to 2; ${B} 0 to 1`);
    expect(now.lines.some((l) => l.includes(`4 tests skipped at run time in 3 files of the 3 test files of this ride; the round before (${HEAD}): 2 in the same files`))).toBe(true);
  });

  it('does not judge a file of the table that rode in no report given, and says how many', () => {
    const part = besideOf(skippedOf(report({ [A]: [t('x', 'skipped'), t('y', 'passed')] })), kept);
    expect(part.rises).toEqual([]);
    expect(part.lines).toContain('1 file of the kept table rode in no report given here and is not judged (1 skipped there in the round before)');
  });

  it('names each file in which no test rode at all, skipped whole or with no test made (row O3505)', () => {
    const whole = besideOf(skippedOf(report({ [A]: [t('x', 'skipped'), t('y', 'skipped')], [B]: [], [C]: [t('w', 'passed')] })), kept);
    expect(whole.none).toEqual([A, B]);
    expect(whole.lines).toContain(`2 test files of this ride rode NO TEST AT ALL: ${A} (2 skipped); ${B} (no test made)`);
    expect(besideOf(before, kept).none).toEqual([C]);
  });

  it('says aloud, as a rise, a file that rode no test at all and did not stand so in the round before (row O3505)', () => {
    // B makes no test now: no count of it rises, and it is a rise all the same. C stood so before and is none.
    const now = besideOf(skippedOf(report({ [A]: [t('x', 'skipped'), t('y', 'passed')], [B]: [], [C]: [t('w', 'skipped')] })), kept);
    expect(now.rises).toEqual([]);
    expect(now.none).toEqual([B, C]);
    expect(now.fresh).toEqual([B]);
    expect(now.lines).toContain(`A RISE: 1 test file rode no test at all and did not stand so in the round before: ${B}`);
    expect(besideOf(before, kept).fresh).toEqual([]);
    // A table of before this row holds no such names: nothing is called new by it.
    expect(besideOf(before, { head: HEAD, files: kept.files }).fresh).toEqual([]);
    expect(besideOf(before, null).fresh).toEqual([]);
  });

  it('says that no rise can be said where there is no round before, and calls no count a rise', () => {
    const first = besideOf(before, null);
    expect(first.rises).toEqual([]);
    expect(first.lines).toContain(`${A}: 1 of 2 tests skipped at run time; the round before: UNKNOWN`);
    expect(first.lines.at(-1)).toBe('NO ROUND BEFORE TO READ BESIDE: no rise can be said');
  });
});

describe('the tool on a ride of the runner itself, in a folder of its own (row O3503)', () => {
  it('reads the runner\'s report of a file that leaves one test out at run time and one as written: 1 and 1', () => {
    // Under out/work, which git ignores, so that the runner finds itself from there; taken away at the end.
    const dir = join(ROOT, 'out', 'work', `skipped-${process.pid}`);
    try {
      mkdirSync(join(dir, 'tests'), { recursive: true });
      writeFileSync(join(dir, 'tests', 'own.test.ts'), ['import { expect, it } from \'vitest\';', 'it(\'rides\', () => { expect(true).toBe(true); });', 'it.skip(\'left out by its writer\', () => {});', 'it.skipIf(process.env.NO_SUCH_WORD_OF_THIS_TEST === undefined)(\'rides where the word is set\', () => {});'].join('\n'));
      const out = join(dir, 'report.json');
      const ran = spawnSync(process.execPath, [join(ROOT, 'node_modules/vitest/vitest.mjs'), 'run', '--root', dir, '--reporter=json', `--outputFile.json=${out}`], { cwd: dir, encoding: 'utf8' });
      expect(ran.status, `${ran.stdout}${ran.stderr}`).toBe(Number(false));
      const rows = skippedOf(JSON.parse(readFileSync(out, 'utf8')), { root: dir, placesOf: (file) => skipsIn(readFileSync(join(dir, file), 'utf8'), file) });
      expect(rows).toEqual([{ file: 'tests/own.test.ts', tests: 3, atRunTime: 1, written: 1 }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, RIDE_LIMIT_MS);

  it('refuses a word it does not know, a file that is no report, and a --write without the round\'s full sha; it writes nothing then', async () => {
    const said: string[] = [];
    const write = process.stdout.write.bind(process.stdout);
    process.stdout.write = ((words: string) => { said.push(String(words)); return true; }) as typeof process.stdout.write;
    const dir = mkdtempSync(join(tmpdir(), 'skipped-'));
    try {
      writeFileSync(join(dir, 'no.json'), '{"not":"a report"}');
      expect(await main([], dir)).toBe(1);
      expect(await main(['--no-such-word', join(dir, 'no.json')], dir)).toBe(1);
      expect(await main([join(dir, 'no.json')], dir)).toBe(1);
      expect(await main(['--write', '--head', 'abc', join(dir, 'no.json')], dir)).toBe(1);
      expect(said.join('')).toContain('is no report of the runner');
      expect(said.join('')).toContain('--write wants --head with the full sha of the round');
      expect(() => readFileSync(join(dir, SKIPPED.kept), 'utf8')).toThrow();
    } finally {
      process.stdout.write = write;
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('the tool is asked by its name (the lead\'s tl39 (2)(a) of Dec 13, 2026; the line of package.json is lent by the scaffold builder\'s yes by path)', () => {
  it('package.json names the tool once in its scripts: `skipped` runs node tools/skipped.mjs', () => {
    const scripts = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts as Record<string, string>;
    expect(Object.entries(scripts).filter(([, runs]) => runs.includes('tools/skipped.mjs'))).toEqual([['skipped', 'node tools/skipped.mjs']]);
  });
});
