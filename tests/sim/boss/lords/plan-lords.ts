// The tests' own reading of game-plan/ENEMIES-lords.md: a card's fields by its heading, each with its line, and
// a number matched on its own words. Nothing of the game is typed here. It is a second reading, apart from the
// data's (src/data/enemy-cards.json) and from the lords' own (src/sim/boss/lords/numbers.ts), so a measure
// read from the wrong place there fails a test here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
export const LORDS_FILE = 'game-plan/ENEMIES-lords.md';

const lines = readFileSync(join(ROOT, LORDS_FILE), 'utf8').split('\n');

/** A number as the plan writes it. */
export const NUM = '(\\d+(?:\\.\\d+)?)';

export interface PlanField {
  text: string;
  line: number;
}

/** The fields of the card under a heading (a `##` or `###` line of these words), by their bold names. */
export function planCard(heading: string): Record<string, PlanField> {
  const at = lines.findIndex((l) => /^###? /.test(l) && l.replace(/^###? /, '').trim() === heading);
  if (at < 0) throw new Error(`${LORDS_FILE} has no card headed "${heading}"`);
  const fields: Record<string, PlanField> = {};
  for (let i = at + 1; i < lines.length && !lines[i]!.startsWith('#'); i++) {
    const m = /^- \*\*(.+?)\*\*: (.*)$/.exec(lines[i]!);
    if (m) fields[m[1]!] = { text: m[2]!, line: i + 1 };
  }
  return fields;
}

/** The numbers a pattern takes from a field: the pattern must match, and each group must be a number. */
export function take(heading: string, field: string, pattern: string): number[] {
  const f = planCard(heading)[field];
  if (!f) throw new Error(`${LORDS_FILE}: the card "${heading}" has no field ${field}`);
  const m = new RegExp(pattern.replaceAll('NUM', NUM)).exec(f.text);
  if (!m) throw new Error(`${LORDS_FILE} l.${f.line}: /${pattern}/ does not match (${heading}, ${field})`);
  return m.slice(1).map((g) => {
    const v = Number(g);
    if (!Number.isFinite(v)) throw new Error(`${LORDS_FILE} l.${f.line}: "${g}" is no number`);
    return v;
  });
}

/** The words a pattern takes from a field. */
export function takeWords(heading: string, field: string, pattern: string): string[] {
  const f = planCard(heading)[field];
  if (!f) throw new Error(`${LORDS_FILE}: the card "${heading}" has no field ${field}`);
  const m = new RegExp(pattern).exec(f.text);
  if (!m) throw new Error(`${LORDS_FILE} l.${f.line}: /${pattern}/ does not match (${heading}, ${field})`);
  return m.slice(1);
}

/** What a pattern takes from the one line of the file that it matches (a sentence outside a card): the groups and the line. */
export function takeLine(pattern: string): { groups: string[]; line: number } {
  const re = new RegExp(pattern.replaceAll('NUM', NUM));
  const found = lines.map((l, i) => ({ m: re.exec(l), line: i + 1 })).filter((x) => x.m);
  if (found.length !== 1) throw new Error(`${LORDS_FILE}: /${pattern}/ matches ${found.length} lines, not one`);
  return { groups: found[0]!.m!.slice(1), line: found[0]!.line };
}

/** The row of a lord in the table of the fight tempo, by the table's header names. */
export function tempoRow(land: number): Record<string, string> {
  const head = lines.findIndex((l) => l.startsWith('| Lord |') && l.includes('Base rest, s'));
  if (head < 0) throw new Error(`${LORDS_FILE} has no table of the fight tempo`);
  const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim());
  const names = cells(lines[head]!);
  for (let i = head + 2; i < lines.length && lines[i]!.startsWith('|'); i++) {
    const row = cells(lines[i]!);
    if (row[0]!.startsWith(`${land}. `)) return Object.fromEntries(names.map((n, k) => [n, row[k]!]));
  }
  throw new Error(`${LORDS_FILE}: the fight tempo has no row of land ${land}`);
}

/** The loop seconds of the three phases of a lord, as the table prints them. */
export function loopSeconds(land: number): number[] {
  return tempoRow(land)['Loop seconds I / II / III']!.split('/').map((c) => Number(c.trim()));
}

export const SHARED_SPACE = 'Fight, space and warnings';
export const SHARED_PHASES = 'Phases, loops, helpers and the wall';
