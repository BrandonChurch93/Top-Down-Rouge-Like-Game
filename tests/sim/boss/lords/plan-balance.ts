// The tests' own reading of game-plan/BALANCE.md for the lords: what a lord's strike is multiplied by in his
// land (`lord_hit_land_mult`), off the plan's table and the two sentences that go with it. Nothing of the game
// is typed here. It is a second reading, apart from the data's view (src/data/views.json, landMults) and from
// the lords' own (src/sim/boss/lords/numbers.ts), so a factor read for the wrong land there fails a test here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NUM, ROOT } from './plan-lords';

export const BALANCE_FILE = 'game-plan/BALANCE.md';
export const LORD_HIT_MULT = 'lord_hit_land_mult';

const lines = readFileSync(join(ROOT, BALANCE_FILE), 'utf8').split('\n');
const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim());

function one(what: string, test: (l: string) => boolean): number {
  const found = lines.map((l, i) => (test(l) ? i : -1)).filter((i) => i >= 0);
  if (found.length !== 1) throw new Error(`${BALANCE_FILE}: ${found.length} lines are ${what}, not one`);
  return found[0]!;
}

function number(text: string, line: number): number {
  const v = Number(text);
  if (text === '' || !Number.isFinite(v)) throw new Error(`${BALANCE_FILE} l.${line + 1}: "${text}" is no number`);
  return v;
}

export interface PlanLandMult {
  /** The factor of the land. */
  value: number;
  /** Where the plan says it: a column of the table's row, the row's own note, or the sentence above the table. */
  from: 'column' | 'note' | 'sentence';
  /** The line of the plan, from 1. */
  line: number;
}

/**
 * A per-land factor of the plan's table of the Revive-era factors, for a land: the row's cell under the
 * header "Land <n>"; without one, the row's own note "(land <n>: <value>, ...)"; without one, the sentence
 * above the table "Lands <a> to <b> are <value> in every row". Throws for a land none of the three names.
 */
export function planLandMult(name: string, land: number): PlanLandMult {
  const at = one(`the row of \`${name}\``, (l) => cells(l)[0] === `\`${name}\``);
  let head = at;
  while (head >= 0 && cells(lines[head]!)[0] !== 'Setting') head--;
  if (head < 0 || !/^\|[-| ]+\|$/.test(lines[head + 1]!)) throw new Error(`${BALANCE_FILE} l.${at + 1}: the row of ${name} stands under no header`);
  for (let i = head + 2; i <= at; i++) if (!lines[i]!.startsWith('|')) throw new Error(`${BALANCE_FILE} l.${at + 1}: the row of ${name} is not of the table of l.${head + 1}`);
  const names = cells(lines[head]!);
  const row = cells(lines[at]!);
  if (row.length !== names.length) throw new Error(`${BALANCE_FILE} l.${at + 1}: ${row.length} cells under ${names.length} headers`);
  const column = names.indexOf(`Land ${land}`);
  if (column >= 0) return { value: number(row[column]!, at), from: 'column', line: at + 1 };
  const notes = [...row[row.length - 1]!.matchAll(new RegExp(`\\(land (\\d+): ${NUM}[,)]`, 'g'))].filter((m) => Number(m[1]) === land);
  if (notes.length > 1) throw new Error(`${BALANCE_FILE} l.${at + 1}: ${notes.length} notes of land ${land}`);
  if (notes.length === 1) return { value: number(notes[0]![2]!, at), from: 'note', line: at + 1 };
  const sentence = new RegExp(`Lands (\\d+) to (\\d+) are ${NUM} in every row`);
  const said = one('the sentence of the lands with no column', (l) => sentence.test(l));
  if (said >= head || head - said > 2) throw new Error(`${BALANCE_FILE} l.${said + 1}: the sentence does not stand above the table of l.${head + 1}`);
  const m = sentence.exec(lines[said]!)!;
  if (land < Number(m[1]) || land > Number(m[2])) throw new Error(`${BALANCE_FILE}: no column, no note and no sentence names land ${land} for ${name}`);
  return { value: number(m[3]!, said), from: 'sentence', line: said + 1 };
}

/** What a lord's strike is multiplied by in a land, by the plan. */
export function planLordHitMult(land: number): number {
  return planLandMult(LORD_HIT_MULT, land).value;
}
