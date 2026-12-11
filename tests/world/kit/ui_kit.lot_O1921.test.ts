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
// NOT HELD HERE: Text 100 and 150 (row (w) holds them); a ribbon that no cell of row (w) names.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { findBrowser } from '../../../tools/browser.mjs';
import { ROOT, ROWS, WINDOWS, elementsOf, measureCell, rowOf } from './lay_measure.mjs';

/** Every test here decodes pictures: the named limit of a test that does (the lead's rule of Dec 4, 2026). */
const READS_MS = 60_000;
/** The drawing before the tests: two runs of the stills tool at one time. MEASURED Dec 10, 2026, 7:52 PM MT, alone:
 * this file whole in 121.05 s. Nine times that.
 * SINCE KIT 150 A RUN OF THE TOOL WAITS ITS TURN (stills_turn.mjs: two runs at one time on a seat), so this limit
 * holds the wait behind the four other files of the folder that draw as well as the drawing: the five files' own
 * drawing, one after another, is the most a file can wait. */
const DRAWS_MS = 2_400_000;
/** The row of the lay test whose measure is asked, and the Text size it is asked at. */
const ROW = 'w';
const TEXT = '125';

const browser = (() => { try { return findBrowser() as { path: string; from: string }; } catch { return null; } })();
const DIR = join(ROOT, 'out', 'work', 'tests', 'lot_O1921');
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');

type Asked = { moment: string; window: string; variant?: string; name: string };
type Cell = Asked & { off: number; holds: boolean; fault: number; says: string };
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

const draw = (args: string[]): Promise<void> => new Promise((resolve, reject) => {
  const run = spawn(process.execPath, [TOOL, '--source', ...args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  run.stdout.on('data', (d: Buffer) => { said += d.toString(); });
  run.stderr.on('data', (d: Buffer) => { said += d.toString(); });
  run.on('error', reject);
  run.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`stills.mjs ${args.join(' ')} ended with ${code}: ${said.split('\n').slice(-6).join(' | ')}`))));
});

/** THE ROW STANDS OPEN TODAY: an expected fail that names its row and fails for its own reason. The day every cell
 * holds it goes red: OPEN is set false in the commit that cures it, and the row is a plain test from then on. */
const OPEN = true;
/** Today's figure, words of a name and held by no test. MEASURED Dec 10, 2026, 7:52 PM MT, on a child of
 * agent/world-kit-lands 8d5ac29f, which holds main 57b00891. The red that said so: the hand-in's log. */
const TODAY = '7 of the 22 cells do not hold. The one-item chest\'s name stands off its face\'s middle on the iPad (3 rows) and on the two phones (4 and 3). On the computer the names of the summary and of the chest that overflows have 0 rows clear under a tail (Knight\'s Lance, Gilded Spurs) and 1 under a tail\'s room (Greatsword). Over the capital 8 rows and more are clear in every cell';

describe('row O1921: the chest\'s name ribbon at Text 125, by the measure of row (w), on the painted still', { timeout: READS_MS }, () => {
  const cells: Cell[] = [];
  let broke: unknown = null;

  beforeAll(async () => {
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
  }, DRAWS_MS);

  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  it('row (w) names cells at the page\'s own Text size, and the layouts of Text 125 hold a ribbon in the four windows', () => {
    expect(PLAIN.length).toBeGreaterThan(0);
    for (const window of WINDOWS as string[]) expect(CELLS.filter((c) => c.window === window).length, window).toBeGreaterThan(0);
  });

  (browser ? it : it.skip)(`O1921 is measured at Text ${TEXT} in its ${CELLS.length} cells: ${row.what}`, () => {
    if (broke) throw broke;
    expect(cells.length).toBe(CELLS.length);
    for (const c of cells) {
      expect(Number.isFinite(c.off), `${label(c)}: ${c.says}`).toBe(true);
      expect(c.says.length, label(c)).toBeGreaterThan(0);
    }
  });

  (browser ? (OPEN ? it.fails : it) : it.skip)(`O1921 holds at Text ${TEXT}: ${row.rule.split(';')[0]}: in every cell. ${OPEN ? `TODAY: ${TODAY}` : 'MET'}`, () => {
    // Nothing here can fail but the rule: the measure is green in the test above, on the same stills.
    if (broke) throw broke;
    const m = rowOf(cells) as { cells: Cell[] };
    const table = m.cells.map((c) => `${c.holds ? 'holds' : 'FAULT'} ${label(c)}: ${c.says}`).join('\n');
    expect(m.cells.filter((c) => !c.holds).map(label), table).toEqual([]);
  });

  it('the folder the stills were drawn into is gone when the rows are measured', () => {
    expect(existsSync(DIR), `${DIR} is left on the disk`).toBe(false);
  });
});
