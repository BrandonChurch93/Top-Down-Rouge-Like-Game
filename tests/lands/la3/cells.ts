// THE FIRST MEETINGS OF LAND 3 AS THE PLAN'S TABLE WRITES THEM (game-plan/ENEMIES-behaviours.md l.701 to
// l.714, "First meetings in the ten levels of each land"; the land's row l.709), read from the data's copy
// of the plan's tables (src/data/plan-tables). A reading for the rides of this folder; no number is typed.
import { planTable } from '../../../src/data/index';

/** The plan's table, by the words of its section and of its first column (ENEMIES-behaviours.md l.701, l.705). */
const SECTION = 'First meetings in the ten levels of each land';
const FIRST_COLUMN = 'Land';

/** A cell of a land's row: the level its column names ("L4, air plus one") and its roles, in the cell's order. */
export interface Cell {
  level: number;
  roles: string[];
}

/** The cells of a land's row of the table, in the order of the columns. */
export function cellsOf(land: string): Cell[] {
  const table = planTable('ENEMIES-behaviours').tables.find((t) => t.section[t.section.length - 1] === SECTION && t.header[0] === FIRST_COLUMN);
  if (!table) throw new Error(`the data carries no table of "${SECTION}"`);
  const row = table.rows.find((r) => r[0] === land);
  if (!row) throw new Error(`the table of "${SECTION}" holds no row of ${land}`);
  return table.header.slice(1).map((head, i) => {
    const level = /^L(\d+)\b/.exec(head);
    if (!level) throw new Error(`the column "${head}" names no level`);
    return { level: Number(level[1]), roles: row[i + 1]!.split(',').map((w) => w.trim()) };
  });
}
