// The six lines of the lords' plan that time a lord's keys (game-plan/ENEMIES-lords.md, "Phases", "End states",
// "Card settings and key poses"), as settings of the data: the mapper's row O1606, asked by the bodies' builder
// for the lords' painter, begun by the lead's yes of Dec 6, 2026, 2:55 AM MT.
// The plan gives these six values no name in code marks: each name is the asker's working name, a marked PICK of
// its row of pipeline/settings.prose.tsv, and each value is read from the plan's own words by that row.
// No name and no number of them is typed here: the names are read from the rows that cite the mapper's row, the
// asker's own list (src/world/bodies/plan-lines.json, made by its script from game-plan/) says which lines were
// asked, and what is held of each value is what the plan's own line says of it, so that a line mended into a
// value a lord's keys cannot be laid on fails here by name.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import settingsProvenance from '../../src/data/provenance/settings.json';

type At = { file: string; line: number; source: string; words?: string; nameIsAPick?: string; where?: { file: string; line: number } };
const prov = settingsProvenance as unknown as Record<string, At | undefined>;
const held = settings as unknown as Record<string, { kind: string; raw: string; value: unknown } | undefined>;
const lines = (file: string): string[] => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split('\n');
const num = (name: string): number => settingNumber(name as SettingName);

const WHERE = 'pipeline/settings.prose.tsv';
const PLAN = 'game-plan/ENEMIES-lords.md';
const ASKED_IN = 'src/world/bodies/plan-lines.json';
/** The mapper's row the six were asked under: the rows of the where-file say it in their last column. */
const ROW = /\(the mapper's row (O\d+)\)/;
type Row = { name: string; planFile: string; pattern: string; why: string; line: number };
const rows = (): Row[] => lines(WHERE).map((l, i) => ({ cells: l.split('\t'), line: i + 1 }))
  .filter((r) => r.cells.length === 4 && `game-plan/${r.cells[1]}` === PLAN && ROW.test(r.cells[3]!))
  .map((r) => ({ name: r.cells[0]!, planFile: r.cells[1]!, pattern: r.cells[2]!, why: r.cells[3]!, line: r.line }));
/** The lines the bodies' builder asked: its own list of the plan's lines, those of the lords' file. */
const asked = (): Record<string, { value: number; unit: string; file: string; line: number }> => {
  const all = (JSON.parse(lines(ASKED_IN).join('\n')) as { values: Record<string, { value: number; unit: string; file: string; line: number }> }).values;
  return Object.fromEntries(Object.entries(all).filter(([, v]) => v.file === PLAN));
};
/** Every number of the words a row read, in the order the plan writes them. */
const numbersOf = (words: string): number[] => [...words.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
/** The one row whose name ends so; a name that stands twice or not at all fails by name. */
const named = (end: string): string => {
  const found = rows().filter((r) => r.name.endsWith(end));
  expect(found.map((r) => r.name), `the row of ${WHERE} whose name ends with ${end}`).toHaveLength(1);
  return found[0]!.name;
};
/** Whole hundredths in one: a unit of share, not a number of the game. */
const PER_CENT = 100;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads a carried file names its own time limit.
const READS_CARRIED_FILES_MS = 60_000;

describe('the lines of the plan that time a lord\'s keys, as settings of the data', () => {
  it('are the lines the bodies\' builder asked, each under the asker\'s name, a marked PICK of its row', () => {
    const want = asked(), got = rows();
    expect(Object.keys(want).length, `${ASKED_IN}: the lines of ${PLAN}`).toBeGreaterThan(0);
    expect(got.map((r) => r.name).sort()).toEqual(Object.keys(want).sort());
    for (const r of got) {
      expect(r.why.startsWith('PICK: '), `${WHERE} line ${r.line}: the plan gives the value no name, so the name is a PICK and says so`).toBe(true);
      expect(r.why, `${WHERE} line ${r.line}: the row names the plan's line`).toContain(`(${PLAN} l.${want[r.name]!.line})`);
      expect(/\d/.test(r.pattern.replace(/<n>|<any>/g, '')), `${WHERE} line ${r.line}: no number of the plan is typed in the row`).toBe(false);
    }
  }, READS_CARRIED_FILES_MS);

  it('stand in the data as numbers read from the plan\'s own line, with the file, the line and the row beside them', () => {
    const want = asked(), plan = lines(PLAN);
    expect(rows().length).toBeGreaterThan(0);
    for (const r of rows()) {
      const at = prov[r.name], is = held[r.name];
      expect(at, r.name).toBeDefined();
      expect(is, r.name).toBeDefined();
      expect({ source: at!.source, file: at!.file, line: at!.line, where: at!.where }, r.name)
        .toEqual({ source: 'prose', file: PLAN, line: want[r.name]!.line, where: { file: WHERE, line: r.line } });
      expect(at!.nameIsAPick, r.name).toBe(r.why);
      // the words the row read stand on that line of the plan today, and the value is a number of those words
      expect(plan[at!.line - 1], `${PLAN} l.${at!.line}`).toContain(at!.words!);
      expect(is!.kind, r.name).toBe('number');
      expect(at!.words, r.name).toContain(is!.raw);
      expect(numbersOf(at!.words!), r.name).toContain(num(r.name));
      // and the asker's own reading of the same line is the same number
      expect(num(r.name), `${r.name}: ${ASKED_IN}`).toBe(want[r.name]!.value);
    }
  }, READS_CARRIED_FILES_MS);

  it('say what the plan\'s line says: a gate\'s three keys and a death\'s keys stand that far apart from the first, inside the break and the death', () => {
    for (const [end, inside] of [['gate_key_every_s', 'lord_phase_break_s'], ['death_key_every_s', 'lord_death_s']] as const) {
      const name = named(end), keys = numbersOf(prov[name]!.words!), step = num(name);
      expect(step, name).toBeGreaterThan(0);
      expect(keys.length, `${name}: the keys' times of the line`).toBeGreaterThan(1);
      // the first key stands at the moment's start, each next one a step after the one before, the last inside the moment
      expect(keys[0], `${name}: the first key's time`).toBe(Math.min(...keys));
      keys.forEach((t, i) => expect(t, `${name}: key ${i + 1} of "${prov[name]!.words}"`).toBeCloseTo(keys[0]! + i * step, 9));
      expect(keys[keys.length - 1]!, `${name}: the last key inside ${inside}`).toBeLessThan(num(inside));
    }
  }, READS_CARRIED_FILES_MS);

  it('say what the plan\'s line says: a recovery\'s keys rise in hundredths of its duration and end inside it, plain and open', () => {
    const plain2 = named('recovery_key_2_pct'), plain3 = named('recovery_key_3_pct'), open2 = named('open_key_2_pct'), guard = named('open_guard_pct');
    for (const [second, third] of [[plain2, plain3], [open2, guard]] as const) {
      expect(num(second), second).toBeGreaterThan(0);
      expect(num(third), `${third} after ${second}`).toBeGreaterThan(num(second));
      expect(num(third), `${third}: inside the duration`).toBeLessThan(PER_CENT);
      // the two of one mode are read from the same words of the plan
      expect(prov[second]!.words, `${second} and ${third}`).toBe(prov[third]!.words);
    }
    // the plain set and the open set are two sentences of the plan, not one read twice
    expect(prov[plain2]!.words).not.toBe(prov[open2]!.words);
  }, READS_CARRIED_FILES_MS);
});
