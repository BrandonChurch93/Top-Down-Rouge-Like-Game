// ROW O1921 (work/OWED.md): the tall ribbon wants rows over the capitals at Text 125 and 150.
// The kit builder's ask of Dec 10, 2026, 6:16 PM MT: "Row (w) asks 2 clear rows over the capital and under a tail
// at Text 100 and 150 on the chest's name ribbon. Text 125 is held by no test: the red is (w)'s measure at Text 125."
//
// WHAT IS READ. The cells of row (w) of ui_kit.lay.test.ts (lay_measure.mjs, ROWS) at the page's own Text size,
// each asked again AT TEXT 125: those whose carried layout of that size (`_t125`) holds the name's ribbon. The
// measure is row (w)'s own (`measureCell`, the same rule and the same figure), on stills drawn at Text 125 alone
// (tests/world/kit/stills.mjs --source --text 125 --text-only), with their words and without. Nothing is typed
// here but the size: the cells, the rule and the measure are the kit's.
//
// A BROWSER STANDS BEHIND THIS FILE. No build is asked. Where no browser is found every test is SKIPPED BY NAME,
// never green. The stills are this file's own: drawn before the tests, removed after them.
//
// NOT HELD HERE: Text 100 and 150 (row (w) of ui_kit.lay.test.ts measures them; it is an open row there as this one
// is here, and its plate is held there as this one's is here); a ribbon that no cell of row (w) names.
//
// KIT 155 (Dec 11, 2026): THE PLATE IS CURED AND HELD, THE ROW STAYS OPEN FOR WHAT IS NOT THE PLATE'S. The tall ribbon
// is made 250 rows high for 230 by the kit's own maker (assets-src/ui-kit/tall/), under the lead's order of Dec 6,
// 2026, 10:17 AM MT ("THE FACE GROWS, THE WORD DOES NOT SHRINK") and his ruling (B) of Dec 7, 1:05 PM MT (a tail
// that keeps fewer than 2 clear rows after the capped lift "is LISTED as a row of the kit (plate too low for its
// letters, D2), not lifted further"). A plain test holds it at Text 125: the face high enough in every cell, every
// tail's room kept. What the expected fail still named was a name with no tail, alone on its row, more than 2 rows
// off its face's middle: the composer lays its line on a whole point (src/ui/strip-words.ts, not the kit's).
//
// KIT 157 (Dec 11, 2026): THE ROW HOLDS AT TEXT 125. The clause of row (w) for a name with no tail is turned to the
// words of the lead's rule of Dec 6, 2026, 1:50 AM MT ("the capitals' and figures' height middle on the face's
// middle within 2 px": the two clear heights no more than 4 rows apart; lay_measure.mjs, MIDDLE_APART), by his YES
// of Dec 11, 3:39 AM MT. With it every one of the 22 cells holds: the expected fail went red by "Expect test to
// fail" (assets-src/ui-kit/red/, KIT 157), OPEN is false, and the row is a plain test.
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { findBrowser } from '../../../tools/browser.mjs';
import { drawBy, kept } from './drawn.mjs';
import { ROOT, ROWS, TAIL_CLEAR, WINDOWS, elementsOf, measureCell, rowOf } from './lay_measure.mjs';

/** Every test here decodes pictures: the named limit of a test that does (the lead's rule of Dec 4, 2026). */
const READS_MS = 60_000;
/** The drawing before the tests: two runs of the stills tool at one time. MEASURED Dec 10, 2026, 7:52 PM MT, alone:
 * this file whole in 121.05 s. Nine times that.
 * SINCE KIT 150 A RUN OF THE TOOL WAITS ITS TURN, AND SINCE KIT 173 ONE RUN DRAWS AT A TIME ON A SEAT (stills_turn.mjs,
 * `TURNS`; the keeper's row O3308): where this file asks two runs at once the second waits for the first. So this
 * limit holds the wait behind the five other files of the folder that draw as well as the drawing: the six files'
 * own runs, one after another, are the most a file can wait. A BOUND RECKONED, NOT MEASURED: what four of the six
 * took alone with their two runs abreast (the lay test 568 s on another seat, STATED by its rider; rows O1922
 * 234 s, O1921 121 s, O1794 107 s, MEASURED) taken twice, and the two that already drew one run after the other
 * (33 s; row O1615 1,716 s): 3,809 s at most. The limit is 1.9 times that. What the list measured is in the kit's
 * report (work/reports/kit_builder.md, KIT 173). */
const DRAWS_MS = 7_200_000;
/** The row of the lay test whose measure is asked, and the Text size it is asked at. */
const ROW = 'w';
const TEXT = '125';

const browser = (() => { try { return findBrowser() as { path: string; from: string }; } catch { return null; } })();
const DIR = join(ROOT, 'out', 'work', 'tests', 'lot_O1921');
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');

type Asked = { moment: string; window: string; variant?: string; name: string };
type Cell = Asked & { off: number; holds: boolean; fault: number; says: string; short?: number; by?: 'room' | 'middle'; over?: number; under?: number };
type Row = { row: string; what: string; rule: string; cells: Asked[] };

const row = (ROWS as Row[]).find((r) => r.row === ROW)!;
/** Whether the carried layout of a cell at Text 125 holds the ribbon's name (a summary laid as lines holds none). */
const ribboned = (cell: Asked): boolean => {
  const [screen, moment] = cell.moment.split('/') as [string, string];
  try { return (elementsOf(screen, moment, cell.window, TEXT, 1) as { name?: string }[]).some((el) => el.name === cell.name); } catch { return false; }
};
const PLAIN = row.cells.filter((c) => c.variant === undefined);
const CELLS = PLAIN.filter(ribboned);
const MOMENTS = [...new Set(CELLS.map((c) => c.moment))];
const label = (c: Asked): string => `${c.moment} "${c.name}" ${c.window} Text ${TEXT}`;

/** One run of the stills tool; rejects with the tool's last lines where it ends in a fault (KIT 198: the run this
 * file wrote by its own hand until then is the one of tests/world/kit/drawn.mjs, word for word). */
const draw = drawBy(TOOL, ROOT) as (args: string[]) => Promise<void>;

/** THE ROW STANDS OPEN TODAY: an expected fail that names its row and fails for its own reason. The day every cell
 * holds it goes red: OPEN is set false in the commit that cures it, and the row is a plain test from then on. */
const OPEN = false;
/** The figure while the row stood open (OPEN is false since KIT 157: this is the record of what it named, read by
 * no test). COUNTED Dec 11, 2026, 12:44 AM MT, by the kit builder's probe with this file's own drawing and the
 * measure as it then was, on the tree of KIT 155 (STATED). Before KIT 155: 7 of the 22 (the red that said so:
 * assets-src/ui-kit/red/, KIT 155). */
const TODAY = '3 of the 22 cells do not hold, each the one-item chest\'s name, which hangs no tail, off its face\'s middle: on the iPad (3 rows apart) and on the two phones (4 and 4). Since KIT 155 (the tall ribbon 250 rows high for 230) the face is high enough in every cell and every name asked a tail\'s room keeps 4 rows and more under it and 12 and more over the capital: the plain test below';

describe('row O1921: the chest\'s name ribbon at Text 125, by the measure of row (w), on the painted still', { timeout: READS_MS }, () => {
  const cells: Cell[] = [];
  let broke: unknown = null;

  /**
   * KIT 198: THE DRAW'S FAULT IS KEPT, NOT THROWN HERE (tests/world/kit/drawn.mjs, KIT 190). A fault thrown in a
   * `beforeAll` stands on the describe, and the json reporter writes a row's own errors and a file's own alone: a
   * draw that ended at once said why in the plain reporter and in no other. So every plain row below asks the
   * keeper first (`drawn.said()`) and is red with the tool's own last lines where the draw fell. The row that
   * holds the rule is plain while OPEN is false and throws the kept fault as the others; where OPEN is true it is
   * an expected fail and returns at once where the draw fell, which the runner reads as red: an expected fail that
   * failed because nothing was drawn would read as held. What is drawn, measured and removed is what it was. Held
   * by tests/world/kit/ui_kit.draw_said.test.ts.
   * PICK (the kit builder's, a WORKING pick, KIT 198): the two first lines of that row, `if (!OPEN) drawn.said();`
   * and `if (drawn.fell()) return;`, are the shape of the lay test's row that holds a rule
   * (tests/world/kit/ui_kit.lay.test.ts l.397 to l.398, KIT 190: `if (held) drawn.said();`, then
   * `if (drawn.fell()) return;`). TO UNDO IT: write `drawn.said();` alone as that row's first line and `waits: 0`
   * in this file's row of TURNED in tests/world/kit/ui_kit.draw_said.test.ts; then the row may never be set open
   * again without this shape (an expected fail that throws the kept fault reads as held).
   */
  const drawn = kept(async () => {
    if (!browser) return;
    rmSync(DIR, { recursive: true, force: true });
    mkdirSync(DIR, { recursive: true });
    // Each window draws the moments its own cells read, and no other.
    const windows = (WINDOWS as string[]).filter((w) => CELLS.some((c) => c.window === w));
    const file = join(DIR, 'cells.json');
    writeFileSync(file, JSON.stringify(Object.fromEntries(windows.map((w) => [w, [...new Set(CELLS.filter((c) => c.window === w).map((c) => c.moment))]]))));
    const args = ['--windows', windows.join(','), '--cells', file, '--text', TEXT, '--text-only'];
    await Promise.all([draw([...args, '--out', join(DIR, 'words'), ...MOMENTS]), draw(['--wordless', ...args, '--out', join(DIR, 'bare'), ...MOMENTS])]);
    try { for (const cell of CELLS) cells.push(measureCell(row, cell, DIR, TEXT) as Cell); } catch (e) { broke = e; }
    rmSync(DIR, { recursive: true, force: true });
  });
  beforeAll(drawn.before, DRAWS_MS);

  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  it('row (w) names cells at the page\'s own Text size, and the layouts of Text 125 hold a ribbon in the four windows', () => {
    drawn.said();
    expect(PLAIN.length).toBeGreaterThan(0);
    for (const window of WINDOWS as string[]) expect(CELLS.filter((c) => c.window === window).length, window).toBeGreaterThan(0);
  });

  (browser ? it : it.skip)(`O1921 is measured at Text ${TEXT} in its ${CELLS.length} cells: ${row.what}`, () => {
    drawn.said();
    if (broke) throw broke;
    expect(cells.length).toBe(CELLS.length);
    for (const c of cells) {
      expect(Number.isFinite(c.off), `${label(c)}: ${c.says}`).toBe(true);
      expect(c.says.length, label(c)).toBeGreaterThan(0);
    }
  });

  (browser ? (OPEN ? it.fails : it) : it.skip)(`O1921 holds at Text ${TEXT}: ${row.rule.split(';')[0]}: in every cell. ${OPEN ? `TODAY: ${TODAY}` : 'MET'}`, () => {
    // Nothing here can fail but the rule: the measure is green in the test above, on the same stills.
    if (!OPEN) drawn.said();
    if (drawn.fell()) return;
    if (broke) throw broke;
    const m = rowOf(cells) as { cells: Cell[] };
    const table = m.cells.map((c) => `${c.holds ? 'holds' : 'FAULT'} ${label(c)}: ${c.says}`).join('\n');
    expect(m.cells.filter((c) => !c.holds).map(label), table).toEqual([]);
  });

  // KIT 155: THE PLATE, held apart from the row. Plain, and red where no browser stands (no skip without a row of
  // tests/tools/skips.list.ts).
  it(`O1921, the plate at Text ${TEXT}: in no cell the face is too low for its word, every name asked a tail's room keeps its rows over the capital and under the room, and a cell that does not hold is a name with no tail on a face that is high enough`, () => {
    drawn.said();
    if (!browser) throw new Error('no browser is found on this host (tools/browser.mjs): the ribbon is not measured at Text 125, and its plate is not held');
    if (broke) throw broke;
    const table = cells.map((c) => `${c.holds ? 'holds' : 'FAULT'} ${label(c)}: ${c.says}`).join('\n');
    expect(cells.length).toBe(CELLS.length);
    expect(cells.filter((c) => c.by !== 'room' && c.by !== 'middle').map(label), 'a cell that does not tell how it was held').toEqual([]);
    expect(cells.filter((c) => c.by === 'room').length, 'no cell is asked a tail\'s room').toBeGreaterThan(0);
    expect(cells.filter((c) => !(c.short! <= 0)).map(label), table).toEqual([]);
    expect(cells.filter((c) => c.by === 'room' && !c.holds).map(label), table).toEqual([]);
    expect(cells.filter((c) => c.by === 'middle' && !(c.over! >= (TAIL_CLEAR as number) && c.under! >= (TAIL_CLEAR as number))).map(label), table).toEqual([]);
  });

  it('the folder the stills were drawn into is gone when the rows are measured', () => {
    drawn.said();
    expect(existsSync(DIR), `${DIR} is left on the disk`).toBe(false);
  });
});
