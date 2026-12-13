// The count of a boss's flinch keys, a value of the plan's prose (the keeper's row O3795; the lead's pb148, Dec 13, 2026).
//
// The plan gives the time of a boss's flinch as a setting (`boss_flinch_s`) and writes, in the same sentence, over how
// many keys that time runs. The data carried the time and not the count, so a test that says how many baked keys a
// body's flinch plays had no row to read the count from (tests/world/bodies/big/fox.test.ts; the lead's ruling of
// Dec 6, 2026, 4:58 AM MT words the count for the Fox). The count is a view of the prose, read from the lead ruling
// that writes the sentence, beside the keys of the entry, which are read from the same ruling in the same way.
//
// The plan writes the sentence in two places, the ruling and the bosses' file. The data reads the one; nothing of
// the build reads the other, so a change of the one and not of the other would pass unseen. This holds the two to
// each other, and the count to the card of the row's body, which numbers its flinch poses. It moves no data.
//
// No count is typed here. The two places are the ones the provenance of the setting names; the word of the count is
// read from the plan's sentence; the body's card is found by its land and its role in the data's cards.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bossCards, settingNumber, views } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import viewsProvenance from '../../src/data/provenance/views.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and files of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

/** The view's own name, beside `boss_entry_keys`. */
const NAME = 'boss_flinch_keys';
/** The setting whose sentence writes the count: the time the keys run over. */
const TIME = 'boss_flinch_s';
/** The body the row names: the Runner of land 1. */
const THE_BODY = { row: 'O3795', land: 'LA1', role: 'Runner' } as const;

interface ProseValue { raw: string; value?: number; readFromProse?: boolean }
interface Place { file: string; line: number }
interface Sentence { time: number; count: string }

const prose = (views as unknown as { prose: Record<string, ProseValue | undefined> }).prose;
const readAt = (viewsProvenance as unknown as { prose: { values: Record<string, (Place & { words: string }) | undefined> } }).prose.values;
const timeAt = (settingsProvenance as unknown as Record<string, Place & { also?: Place[] }>)[TIME]!;

/** The lines of a file of the plan. */
function linesOf(file: string): string[] {
  return readFileSync(join(process.cwd(), file), 'utf8').split('\n');
}

/** The sentence of a line that sets the time in code marks and writes the count of the keys as a word; null where the line holds none. */
function sentenceOf(line: string): Sentence | null {
  const m = new RegExp('`' + TIME + '` = ([0-9.]+) s over its ([a-z]+) keys').exec(line);
  return m ? { time: Number(m[1]!), count: m[2]! } : null;
}

/** The numbers a card's line gives its poses (`1, ...; 2, ...`), in the order of the line. */
function numbered(line: string): number[] {
  const poses = line.slice(line.indexOf(':') + 1).split(';').map((pose) => /^ (\d+), /.exec(pose));
  return poses.filter((m): m is RegExpExecArray => m !== null).map((m) => Number(m[1]!));
}

/** The places where the plan writes the time, by the provenance of the setting, that hold the sentence; each with it. */
function places(): (Place & Sentence)[] {
  const out: (Place & Sentence)[] = [];
  for (const place of [{ file: timeAt.file, line: timeAt.line }, ...(timeAt.also ?? [])]) {
    const sentence = sentenceOf(linesOf(place.file)[place.line - 1]!);
    if (sentence) out.push({ file: place.file, line: place.line, ...sentence });
  }
  return out;
}

/** The line of the flinch on the card of the row's body, with the card's file. */
function flinchOfTheBody(): { file: string; line: string } {
  const card = bossCards[THE_BODY.land]!.find((c) => c.role === THE_BODY.role)!;
  const file = card.tables[0]!.file;
  const all = linesOf(file);
  const from = all.indexOf(`## ${card.name} (${card.role!})`);
  expect(from, `${file}: the heading of ${card.name}`).toBeGreaterThanOrEqual(0);
  const to = all.findIndex((l, n) => n > from && l.startsWith('## '));
  const flinch = all.slice(from + 1, to < 0 ? all.length : to).filter((l) => l.startsWith('- Flinch:'));
  expect(flinch.length, `${file}: the lines of the flinch on the card of ${card.name}`).toBe(1);
  return { file, line: flinch[0]! };
}

describe(`the count of a boss's flinch keys (row ${THE_BODY.row})`, () => {
  it('the data carries the count as a whole number, read from a sentence of the plan that sets the time of the flinch', () => {
    const value = prose[NAME], at = readAt[NAME];
    expect(value, `views.prose.${NAME}`).toBeDefined();
    expect(at, `the provenance of views.prose.${NAME}`).toBeDefined();
    expect(value!.readFromProse, NAME).toBe(true);
    expect(Number.isInteger(value!.value) && value!.value! > 0, `${NAME}: ${String(value!.value)}`).toBe(true);
    // the words the data read stand on the line the provenance names, and that line is a place of the time
    const line = linesOf(at!.file)[at!.line - 1]!;
    expect(value!.raw, NAME).toBe(at!.words);
    expect(line, `${at!.file} l.${at!.line}`).toContain(at!.words);
    const here = places().filter((p) => p.file === at!.file && p.line === at!.line);
    expect(here.length, `${at!.file} l.${at!.line} is a place where the plan sets ${TIME}`).toBe(1);
    expect(here[0]!.time, `${at!.file} l.${at!.line}`).toBe(settingNumber(TIME));
    // the words read hold the word of the sentence's count
    expect(at!.words.split(' '), `${NAME}: the words read`).toContain(here[0]!.count);
  }, READS_MADE_DATA_MS);

  it('every other place where the plan writes the sentence gives the same count', () => {
    const at = readAt[NAME];
    expect(at, `the provenance of views.prose.${NAME}`).toBeDefined();
    const all = places();
    const read = all.find((p) => p.file === at!.file && p.line === at!.line);
    expect(read, `${at!.file} l.${at!.line}`).toBeDefined();
    const others = all.filter((p) => p !== read);
    expect(others.length, 'the other places that write the sentence').toBeGreaterThan(0);
    for (const other of others) {
      expect(other.file, 'another place is in another file').not.toBe(at!.file);
      expect(other.count, `${other.file} l.${other.line} against ${at!.file} l.${at!.line}`).toBe(read!.count);
      expect(other.time, `${other.file} l.${other.line}`).toBe(settingNumber(TIME));
    }
  }, READS_MADE_DATA_MS);

  it('the card of the body the row names numbers as many poses of its flinch, from one on', () => {
    const value = prose[NAME];
    expect(value, `views.prose.${NAME}`).toBeDefined();
    const { file, line } = flinchOfTheBody();
    const poses = numbered(line);
    expect(poses, `${file}: ${line}`).toEqual(poses.map((_, k) => k + 1));
    expect(poses.length, `${file}: ${line}`).toBe(value!.value);
  }, READS_MADE_DATA_MS);

  it('tells another word in a place, and a pose more or less on the card, apart from the plan as it stands (made controls)', () => {
    // Made control 1: a place whose sentence writes another word of the count gives another count.
    const all = places();
    expect(all.length, 'the places that write the sentence').toBeGreaterThan(1);
    const place = all[0]!;
    const line = linesOf(place.file)[place.line - 1]!;
    const turned = sentenceOf(line.replace(` ${place.count} keys`, ` ${place.count}${place.count} keys`));
    expect(turned, 'made control 1').not.toBeNull();
    expect(turned!.count, 'made control 1').not.toBe(place.count);
    expect(turned!.time, 'made control 1').toBe(place.time);
    // a line that names the time and writes no count holds no sentence
    expect(sentenceOf(line.replace(` ${place.count} keys`, ' keys')), 'made control 1').toBeNull();

    // Made control 2: the card's line with its last pose cut numbers one pose less; with its first said again, one more.
    const card = flinchOfTheBody().line;
    const poses = numbered(card);
    expect(poses.length, 'the poses of the card').toBeGreaterThan(1);
    const less = numbered(card.slice(0, card.lastIndexOf(';')));
    expect(less.length, 'made control 2').toBe(poses.length - 1);
    const first = card.slice(card.indexOf(':') + 1, card.indexOf(';'));
    const more = numbered(`${card};${first}`);
    expect(more.length, 'made control 2').toBe(poses.length + 1);
    expect(more, 'made control 2').not.toEqual(more.map((_, k) => k + 1));
  }, READS_MADE_DATA_MS);
});
