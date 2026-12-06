// What `node bots/run.mjs --check` says of the made table against the committed one (the lead's order of
// Dec 5, 2026, 1:06 AM MT, row O1376): EVERY differing line is named, where before the command stopped at the
// first, and the data set's hash is named apart, so that a red M5 says at once whether it is the data set alone.
// The table of the test is the committed one of the gate's level; every line number is found in it, none typed.
import { describe, expect, it } from 'vitest';
import { GATE_LEVEL, comparable, lineList, shownPair, tableCheck, tableDifference, tableDifferences, tablePath } from '../../bots/command';
import { read } from './files';
import { PACK_MS } from './limits';

const path = tablePath(GATE_LEVEL);
const committed = read(path);
const lines = committed.split('\n');
/** The data set's hash as the table's head names it, and the line that names it first. */
const hash = /\bdata ([0-9a-f]+)\b/.exec(committed)![1]!;
const dataLines = lines.flatMap((line, i) => (line.includes(`data ${hash}`) ? [i + 1] : []));
/** Another hash of the same length: the table's own, read from its end. */
const otherHash = [...hash].reverse().join('');
const onOtherData = committed.replaceAll(`data ${hash}`, `data ${otherHash}`);
/** The lines of the table that hold a reading (a row of a table), and three of them far apart. */
const rows = lines.flatMap((line, i) => (line.startsWith('|') && !dataLines.includes(i + 1) ? [i + 1] : []));
const moved = [rows[0]!, rows[Math.floor(rows.length / 2)]!, rows[rows.length - 1]!];
/** The table with a word laid at the END of each of those lines: a difference past whatever a line's first characters show. */
const WORD = ' moved by the test';
const withMoved = (text: string): string => text.split('\n').map((line, i) => (moved.includes(i + 1) ? `${line}${WORD}` : line)).join('\n');

describe('the made table against the committed one', () => {
  it('is equal to itself, and on another commit, and says so', () => {
    expect(otherHash).not.toBe(hash);
    expect(dataLines.length).toBeGreaterThan(0);
    expect(new Set(moved).size).toBe(moved.length);
    const same = tableCheck(committed, committed, path);
    expect(same).toEqual({ pass: true, said: `the table equals ${path}, commits apart`, detail: [] });
    const build = /\bbuild ([0-9a-f]+)\b/.exec(committed)![1]!;
    const onOtherCommit = committed.replaceAll(`build ${build}`, `build ${[...build].reverse().join('')}`);
    expect(onOtherCommit).not.toBe(committed);
    expect(tableCheck(onOtherCommit, committed, path).pass).toBe(true);
    expect(tableDifferences(onOtherCommit, committed)).toEqual({ lines: [], data: null });
  }, PACK_MS);

  it('names the data set alone when nothing else differs: both hashes, its line, and that every other line is equal', () => {
    const diff = tableDifferences(onOtherData, committed);
    expect(diff.data).toEqual({ line: dataLines[0]!, made: otherHash, committed: hash });
    expect(diff.lines.map((l) => l.line)).toEqual(dataLines);
    expect(diff.lines.every((l) => l.dataAlone)).toBe(true);
    const check = tableCheck(onOtherData, committed, path);
    expect(check.pass).toBe(false);
    expect(check.said).toContain('by the data set alone');
    expect(check.said).toContain(`line ${dataLines[0]!}: made data ${otherHash} against committed data ${hash}`);
    expect(check.said).toContain('every other line is equal');
    expect(check.detail.length).toBe(dataLines.length);
    expect(check.detail[0]).toContain(`line ${dataLines[0]!} (the data set's hash alone)`);
  }, PACK_MS);

  it('names EVERY differing line beside the data set, where the first alone was named before, each with its two texts', () => {
    const made = withMoved(onOtherData);
    // What the command said before: the first differing line, and no other.
    expect(tableDifference(made, committed)!.line).toBe(Math.min(dataLines[0]!, moved[0]!));
    const diff = tableDifferences(made, committed);
    const every = [...new Set([...dataLines, ...moved])].sort((a, b) => a - b);
    expect(diff.lines.map((l) => l.line)).toEqual(every);
    expect(diff.lines.filter((l) => !l.dataAlone).map((l) => l.line)).toEqual(moved);
    expect(diff.data).toEqual({ line: dataLines[0]!, made: otherHash, committed: hash });
    const check = tableCheck(made, committed, path);
    expect(check.pass).toBe(false);
    expect(check.said).toContain(`at ${moved.length} lines beside the data set's hash`);
    expect(check.said).toContain(`the data set is another (line ${dataLines[0]!}: made data ${otherHash} against committed data ${hash})`);
    expect(check.said).toContain(`the lines: ${lineList(moved)}`);
    expect(check.said).toContain(`the first, line ${moved[0]!}:`);
    // One line of detail a differing line, in the table's order, and each shows the place where the two part.
    expect(check.detail.length).toBe(every.length);
    for (const [i, line] of every.entries()) expect(check.detail[i]).toContain(`the table differs at line ${line}`);
    for (const line of moved) {
      const said = check.detail[every.indexOf(line)]!;
      expect(said).not.toContain('alone');
      expect(said).toContain(WORD.trimStart());
    }
  }, PACK_MS);

  it('says the data set is the same when lines differ on one data set, and names a line one table lacks', () => {
    const made = withMoved(committed);
    const check = tableCheck(made, committed, path);
    expect(tableDifferences(made, committed).data).toBeNull();
    expect(check.pass).toBe(false);
    expect(check.said).toContain('the data set is the same');
    expect(check.said).toContain(`the lines: ${lineList(moved)}`);
    const longer = `${committed}\n${WORD}`;
    const last = tableDifferences(longer, committed).lines;
    expect(last).toEqual([{ line: comparable(longer).length, made: WORD, committed: '(no line)', dataAlone: false }]);
    expect(tableDifferences(committed, longer).lines[0]!.made).toBe('(no line)');
  }, PACK_MS);

  it('fails with no committed table, and says which is missing', () => {
    expect(tableCheck(committed, null, path)).toEqual({ pass: false, said: `there is no committed table ${path} to compare with`, detail: [] });
  }, PACK_MS);

  it('writes a run of neighbouring lines as one, and shows two long lines from near where they part', () => {
    const [a, b] = [moved[0]!, moved[moved.length - 1]!];
    expect(lineList([a])).toBe(`${a}`);
    expect(lineList([a, a + 1, a + 2, b + 2])).toBe(`${a} to ${a + 2}, ${b + 2}`);
    expect(lineList([])).toBe('');
    const long = lines.reduce((x, y) => (y.length > x.length ? y : x));
    const shown = shownPair(`${long}${WORD}`, `${long} and other words`);
    expect(shown.made).not.toBe(shown.committed);
    expect(shown.made.endsWith(WORD)).toBe(true);
    expect(shown.made.length).toBeLessThan(long.length);
    expect(shownPair('a', 'b')).toEqual({ made: 'a', committed: 'b' });
  }, PACK_MS);
});
