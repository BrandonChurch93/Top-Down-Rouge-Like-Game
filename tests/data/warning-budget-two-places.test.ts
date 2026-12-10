// THE WARNING BUDGET OF A LAND IS WRITTEN IN TWO PLACES OF THE PLAN, AND THE TWO MUST AGREE.
//
// The data reads the list from the sentence of game-plan/BALANCE.md the provenance names
// ("`WarningBudget` (<list> by land)", views.prose.WarningBudget). The plan writes the same ceilings a second
// time, a land a row, in the table of game-plan/ENEMIES-behaviours.md whose paragraph above names
// `WarningBudget` in code marks. Nothing of the build reads the second place, so a change of the one and not
// of the other would pass unseen. This holds the two land by land. It moves no data.
//
// No number and no word of the game is typed here but the plan's own name of the value: the table is found by
// its rows (a land of the rosters a row, by code and name, in the rosters' order) and its column by its cells
// (the one column of whole numbers).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { planTable, planTableNames, proseNumbers, rosters } from '../../src/data/index';
import viewsProvenance from '../../src/data/provenance/views.json';
import tablesProvenance from '../../src/data/provenance/plan-tables.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data and
// one file of the plan from the disk.
const READS_MADE_DATA_MS = 60_000;

const NAME = 'WarningBudget';
const proseProv = (viewsProvenance as unknown as { prose: { values: Record<string, { file: string; line: number; words: string }> } }).prose.values[NAME]!;
const files = tablesProvenance as unknown as Record<string, { file: string; tables: Record<string, { headerLine: number; rowLines: number[] }> }>;
interface Table { id: string; header: string[]; rows: string[][] }
const WHOLE = /^\d+$/;
const landsOfRows = rosters.map((l) => `${l.code} ${l.name}`);

/** Every table of the plan whose first cells are the lands of the rosters, a land a row, in the rosters' order; with its file. */
function landTables(): { slug: string; file: string; table: Table }[] {
  const out: { slug: string; file: string; table: Table }[] = [];
  for (const slug of planTableNames) {
    const tables = (planTable(slug) as unknown as { tables: Table[] }).tables;
    for (const table of tables) {
      if (table.rows.length === landsOfRows.length && table.rows.every((r, i) => r[0] === landsOfRows[i])) out.push({ slug, file: files[slug]!.file, table });
    }
  }
  return out;
}

describe('the warning budget of a land, written in two places of the plan', () => {
  it('the table of the lands gives each land the ceiling the sentence of the balance file gives it', () => {
    // the second place is in another file than the first, under a paragraph that names the value in code marks
    const found = landTables().filter((t) => t.file !== proseProv.file).filter((t) => {
      const plan = readFileSync(t.file, 'utf8').split('\n');
      const headerLine = files[t.slug]!.tables[t.table.id]!.headerLine;
      // the paragraph above the table: the lines back to the heading over it
      let n = headerLine - 1;
      const above: string[] = [];
      while (n >= 1 && !plan[n - 1]!.startsWith('#')) { above.push(plan[n - 1]!); n--; }
      return above.some((l) => l.includes('`' + NAME + '`'));
    });
    expect(found.length, found.map((t) => `${t.file} ${t.table.id}`).join(', ')).toBe(1);
    const { table, slug, file } = found[0]!;
    // one column of whole numbers
    const cols = table.header.map((_, c) => c).filter((c) => table.rows.every((r) => WHOLE.test(r[c]!)));
    expect(cols.length, table.header.join(' | ')).toBe(1);
    const byTable = table.rows.map((r) => Number(r[cols[0]!]));
    const bySentence = proseNumbers(NAME);
    expect(bySentence.length).toBe(rosters.length);
    rosters.forEach((land, i) => {
      const line = files[slug]!.tables[table.id]!.rowLines[i];
      expect(byTable[i], `${land.code}: ${file} l.${line} gives ${byTable[i]}, ${proseProv.file} l.${proseProv.line} gives ${bySentence[i]}`).toBe(bySentence[i]);
    });
    // the sentence's own line still writes the list the data carries
    const sentence = readFileSync(proseProv.file, 'utf8').split('\n')[proseProv.line - 1]!;
    expect(sentence).toContain(proseProv.words);
    expect(proseProv.words).toContain(bySentence.join(', '));
    // the rows' own lines of the table open with the land and its ceiling
    const plan = readFileSync(file, 'utf8').split('\n');
    rosters.forEach((land, i) => {
      const line = files[slug]!.tables[table.id]!.rowLines[i]!;
      expect(plan[line - 1]!.startsWith(`| ${land.code} ${land.name} | ${bySentence[i]} |`), `${file} l.${line}`).toBe(true);
    });
  }, READS_MADE_DATA_MS);
});
