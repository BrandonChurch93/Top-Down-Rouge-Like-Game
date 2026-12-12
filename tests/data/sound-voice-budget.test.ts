// How many sounds play at once, and which wins (game-plan/SOUND.md, the PROPOSAL lines of its part on that, and
// the one row of the sound list that writes the fade of skipped sounds): the numbers of those lines as values of
// the plan's prose, read by proseNumber(name). Asked by the sound builder (mail of Dec 5, 2026, 3:01 PM MT) on the
// lead's yes ("every number read from the data by name"), ordered by the lead for T50 (2:00 PM and 5:44 PM MT).
// The plan gives these numbers no names; the names are the where file's (pipeline/views.where.tsv).
// No name and no number is typed here: the names are read from the where file's rows of the sound file, and each
// number is read again from the plan's own line by this file's own reading (a number in digits, or a number the
// plan writes as a word).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';

const WHERE = 'pipeline/views.where.tsv';
const PLAN_DIR = 'game-plan/';
const read = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const prose = views.prose as unknown as Record<string, { raw: string; unit: string; value?: number; values?: number[] } | undefined>;
const prov = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string; how: string } | undefined> } }).prose.values;
// the file of the sound's plan, as the where file names it: the one plan file of the folder whose name says sound
const rows = read(WHERE).filter((l) => l !== '').slice(1).map((l) => l.split('\t'));
const namesOf = (r: string[]): string[] => r[0]!.split(',').map((n) => n.trim());
const lineOf = (n: string): string => read(prov[n]!.file)[prov[n]!.line - 1]!;
const headingAbove = (n: string): string => {
  const text = read(prov[n]!.file);
  for (let i = prov[n]!.line - 1; i >= 0; i--) if (/^#{1,6} /.test(text[i]!)) return text[i]!;
  return '';
};
// The rows of this file: of the where file's rows that read the sound file, those whose line of the plan stands
// under the heading of the part on how many sounds play at once, and those whose line is no line of a list (the
// row of the sound list). A line of a list opens on a dash or on a number and a point. The sound file's rows of
// its other parts (the takes, the music) are held by ./sound-typed-numbers.test.ts, and the two times of its
// numbered point on what covers the whole screen by ./sound-cover-times.test.ts (O3354).
// A row whose value the data does not hold stays, so that it fails below.
const PART = /how many sounds play at once/i;
const LIST_LINE = /^(?:- |\d+\. )/;
const soundRows = rows.filter((r) => /^sound\.md$/i.test(r[1]!))
  .filter((r) => !prov[namesOf(r)[0]!] || !LIST_LINE.test(lineOf(namesOf(r)[0]!)) || PART.test(headingAbove(namesOf(r)[0]!)));
const names = soundRows.flatMap(namesOf);
// the numbers English writes as words, as the plan does ("about ten a second"): a word's number is its place in the row, counted from one
const WORDS = 'one two three four five six seven eight nine ten eleven twelve'.split(' ');
const numbersOf = (text: string): number[] => [
  ...(text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number),
  ...(text.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => WORDS.includes(w)).map((w) => WORDS.indexOf(w) + 1),
];
// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_THE_PLAN_MS = 60_000;

describe('how many sounds play at once: the numbers of the sound file\'s rules as values of the prose', () => {
  it('holds a value for every mark of every row of the where file that reads the sound file, each one number of its own line of the plan', () => {
    expect(soundRows.length, `${WHERE}: rows that read the sound file`).toBeGreaterThan(0);
    // one name for each number a row reads
    for (const r of soundRows) expect(r[0]!.split(',').length, r[0]).toBe((r[2]!.match(/<[nw]>/g) ?? []).length);
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) {
      const held = prose[name], at = prov[name];
      expect(held, `${name}: no value of the prose has this name`).toBeDefined();
      expect(at!.file, name).toBe(`${PLAN_DIR}${soundRows.find((r) => r[0]!.split(',').map((n) => n.trim()).includes(name))![1]!}`);
      const line = read(at!.file)[at!.line - 1]!;
      expect(line.includes(at!.words), `${name}: ${at!.file} l.${at!.line}`).toBe(true);
      // one number, and it is a number the plan's words write, in digits or as a word
      expect(held!.values, name).toBeUndefined();
      expect(numbersOf(at!.words), `${name}: ${at!.words}`).toContain(held!.value);
      expect(proseNumber(name as ProseValueName), name).toBe(held!.value);
      expect(held!.value!, name).toBeGreaterThan(0);
    }
  }, READS_THE_PLAN_MS);

  it('names each value by what it is: a time by the unit the plan writes it in, a cap as a whole number of sounds', () => {
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const held = prose[name]!;
      const last = name.split('_').pop()!;
      // a name that ends with a unit of time holds that unit, as the plan's words write it; no other value has a unit
      const time = held.unit !== '';
      if (time) expect(last, `${name}: the plan writes ${held.unit}`).toBe(held.unit);
      else {
        expect(Number.isInteger(held.value), `${name}: ${held.value}`).toBe(true);
        expect(held.value!, `${name}: a cap of no sound at all is no cap`).toBeGreaterThanOrEqual(WORDS.indexOf(WORDS[0]!) + 1);
      }
    }
    // both kinds stand among them: the rules hold caps and times
    expect(names.some((n) => prose[n]!.unit !== '')).toBe(true);
    expect(names.some((n) => prose[n]!.unit === '')).toBe(true);
  }, READS_THE_PLAN_MS);

  it('reads the rules of the part on how many sounds play at once from lines the plan marks a proposal, all under one heading', () => {
    const listed = names.filter((n) => /^- /.test(read(prov[n]!.file)[prov[n]!.line - 1]!));
    expect(listed.length).toBeGreaterThan(0);
    const headings = [...new Set(listed.map(headingAbove))];
    expect(headings, 'the heading above each list line').toHaveLength(1);
    expect(headings[0]).not.toBe('');
    // the plan's own label of such a line: the first word after the dash, the same on every one of them, in capitals
    const labels = [...new Set(listed.map((n) => /^- ([A-Z]+)\b/.exec(read(prov[n]!.file)[prov[n]!.line - 1]!)?.[1]))];
    expect(labels, 'the label that opens each list line').toHaveLength(1);
    expect(labels[0]).toBeDefined();
  }, READS_THE_PLAN_MS);
});
