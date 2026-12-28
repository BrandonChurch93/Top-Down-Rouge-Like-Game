// Row O3546: a food breakable left far behind gives its place back (kit/addenda/061, written on the lead's order
// rf125 of Dec 13, 2026, 1:38 AM MT: "It lays NO line of setting"). The rule takes the plan's one far pair by
// reference, so the data owes it no new name: held here is that the addendum lays nothing into the data, and that
// the pair its first rule names are settings of the plan the data holds already, each a number. The rule itself
// is the rider and field builder's, with its own failing test.
// No name and no number is typed here: the pair's names are read from the addendum's first rule.
import { sourcePath } from '../../pipeline/lib/source-path.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settings } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';
import textProvenance from '../../src/data/provenance/text.json';
import { READS_CARRIED_FILES_MS } from './addendum-list';

type At = { file: string; line: number; source?: string };
const settingAt = settingsProvenance as unknown as Record<string, At | undefined>;
const wordAt = textProvenance as unknown as Record<string, At | undefined>;
const held = settings as unknown as Record<string, { kind: string; value: unknown } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${sourcePath(file)}`, import.meta.url), 'utf8').split('\n');
const DIR = 'kit/addenda';
const NUMBER = '061';
const WHERES = ['pipeline/addenda.where.tsv', 'pipeline/addenda-words.where.tsv'];
const files = (): string[] => readdirSync(new URL(`../../${sourcePath(DIR)}/`, import.meta.url)).filter((n) => n.startsWith(`${NUMBER}-`) && n.endsWith('.md'));
/** The names a line of words gives in the form of a setting's name: small letters and figures joined by underscores. */
const namesIn = (t: string): string[] => [...t.matchAll(/(?<![\w./-])[a-z][a-z0-9]*(?:_[A-Za-z0-9]+)+(?![\w/-])/g)].map((m) => m[0]);

describe('a food breakable left far behind (addendum 061)', () => {
  it('stands as one file of the kit\'s addenda that lays nothing into the data: no row of a where-file names it, it holds no line of a setting and no row of words, and no setting and no string of the data is of it', () => {
    expect(files(), `the one file of addendum ${NUMBER}`).toHaveLength(1);
    const file = `${DIR}/${files()[0]}`, text = lines(file);
    for (const w of WHERES) expect(lines(w).filter((l) => l.startsWith(`${NUMBER}-`)), w).toEqual([]);
    expect(text.filter((l) => /^- `[^`]+` = /.test(l)), 'a line of a setting').toEqual([]);
    expect(text.filter((l) => l.startsWith('| `')), 'a row of words').toEqual([]);
    expect(Object.keys(settingAt).filter((n) => settingAt[n]!.file === file)).toEqual([]);
    expect(Object.keys(wordAt).filter((k) => wordAt[k]!.file === file)).toEqual([]);
  }, READS_CARRIED_FILES_MS);

  it('names in its first rule a pair the data holds already: each a number, a setting of the plan and of no addendum', () => {
    expect(files()).toHaveLength(1);
    const text = lines(`${DIR}/${files()[0]}`);
    const first = text.filter((l) => l.startsWith('1. '));
    expect(first, 'the first rule').toHaveLength(1);
    const pair = namesIn(first[0]!);
    // a pair: two
    expect(new Set(pair).size, `the pair the first rule names: ${pair.join(', ')}`).toBe(2);
    for (const n of pair) {
      expect(held[n], n).toBeDefined();
      expect(held[n]!.kind, n).toBe('number');
      expect(settingAt[n], n).toBeDefined();
      expect(settingAt[n]!.source, n).not.toBe('addendum');
      expect(settingAt[n]!.file.startsWith('game-plan/'), `${n}: ${settingAt[n]!.file}`).toBe(true);
    }
  }, READS_CARRIED_FILES_MS);

  it('names every line of the plan it leans on by a file the plan holds, and each name of a setting it writes in code marks is a setting of the data', () => {
    expect(files()).toHaveLength(1);
    const text = lines(`${DIR}/${files()[0]}`);
    const plans = [...new Set(text.flatMap((t) => [...t.matchAll(/`(game-plan\/[^`]+)`/g)].map((m) => m[1]!)))];
    expect(plans.length).toBeGreaterThan(0);
    for (const p of plans) expect(lines(p).length, p).toBeGreaterThan(0);
    const written = [...new Set(text.flatMap((t) => [...t.matchAll(/`([a-z][a-z0-9]*(?:_[A-Za-z0-9]+)+)(?: = [^`]*)?`/g)].map((m) => m[1]!)))];
    expect(written.length).toBeGreaterThan(0);
    for (const n of written) expect(held[n], n).toBeDefined();
  }, READS_CARRIED_FILES_MS);
});
