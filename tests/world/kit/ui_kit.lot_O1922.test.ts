// ROW O1922 (work/OWED.md): a boss's name on two lines stands outside the face of plate.boss_name.
// The kit builder's ask of Dec 10, 2026, 6:16 PM MT: "a test that holds: no boss's name on two lines, in the
// four windows, at Text 100 and the largest, closes the row or is its red."
//
// WHAT IS READ. Every carried layout of src/ui/layouts that holds an element named "boss name": the moments are
// read from the folder, none is typed. Each is drawn in the four judged windows, at Text 100 and at the largest
// Text size its folder holds (`_t150` today), with its words and without. The name's ink is what differs between
// the two stills in the name's box (lay_measure.mjs, `inkOf`). Its lines are the runs of rows that hold ink
// (`linesOf`), those alone that stand in the name's box, as row (u) of ui_kit.lay.test.ts takes them.
// THE RULE: one line in every cell.
//
// A BROWSER STANDS BEHIND THIS FILE. The stills tool draws from the source (tests/world/kit/stills.mjs --source):
// no build is asked. Where no browser is found every test is SKIPPED BY NAME, never green.
// The stills are this file's own: drawn before the tests, removed after them.
//
// NOT HELD HERE: Text 125; a name longer than the carried moments hold; a boss with no carried moment.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { findBrowser } from '../../../tools/browser.mjs';
import { drawBy, kept } from './drawn.mjs';
import { FAMILY, ROOT, WINDOWS, elementsOf, inkOf, linesOf, stillOf } from './lay_measure.mjs';

/** Every test here decodes pictures: the named limit of a test that does (the lead's rule of Dec 4, 2026). */
const READS_MS = 60_000;
/** The drawing before the tests: two runs of the stills tool at one time. MEASURED Dec 10, 2026, 7:50 PM MT, alone:
 * this file whole in 233.99 s (176 stills). Five times that.
 * SINCE KIT 150 A RUN OF THE TOOL WAITS ITS TURN, AND SINCE KIT 173 ONE RUN DRAWS AT A TIME ON A SEAT (stills_turn.mjs,
 * `TURNS`; the keeper's row O3308): where this file asks two runs at once the second waits for the first. So this
 * limit holds the wait behind the five other files of the folder that draw as well as the drawing: the six files'
 * own runs, one after another, are the most a file can wait. A BOUND RECKONED, NOT MEASURED: what four of the six
 * took alone with their two runs abreast (the lay test 568 s on another seat, STATED by its rider; rows O1922
 * 234 s, O1921 121 s, O1794 107 s, MEASURED) taken twice, and the two that already drew one run after the other
 * (33 s; row O1615 1,716 s): 3,809 s at most. The limit is 1.9 times that. What the list measured is in the kit's
 * report (work/reports/kit_builder.md, KIT 173). */
const DRAWS_MS = 7_200_000;
/** The element's name in the carried layouts. */
const NAME = 'boss name';
/** The lines a boss's name may take. */
const LINES = 1;

const browser = (() => { try { return findBrowser() as { path: string; from: string }; } catch { return null; } })();
const DIR = join(ROOT, 'out', 'work', 'tests', 'lot_O1922');
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');
const LAYOUTS = join(ROOT, 'src', 'ui', 'layouts');

type Element = { name?: string; children?: Element[] };
type Cell = { moment: string; window: string; text: string };
type Read = Cell & { lines: number; says: string };

const holdsName = (list: Element[]): boolean => list.some((e) => e.name === NAME || holdsName(e.children ?? []));
const families = FAMILY as Record<string, string>;

/** The cells: each layout that holds the name, at Text 100 and at the largest size its folder holds. */
const CELLS: Cell[] = (() => {
  const found: Cell[] = [];
  for (const screen of readdirSync(LAYOUTS).sort()) {
    const dir = join(LAYOUTS, screen);
    let files: string[];
    try { files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort(); } catch { continue; }
    for (const window of WINDOWS as string[]) {
      const end = `_${families[window]}.json`;
      for (const file of files.filter((f) => f.endsWith(end))) {
        const lay = JSON.parse(readFileSync(join(dir, file), 'utf8')) as { elements: Element[] };
        if (!holdsName(lay.elements)) continue;
        const moment = file.slice(0, -end.length);
        const sizes = files.map((f) => new RegExp(`^${moment}_${families[window]}_t(\\d+)\\.json$`).exec(f)).filter((m) => m !== null).map((m) => Number(m![1]));
        found.push({ moment: `${screen}/${moment}`, window, text: '' });
        if (sizes.length > 0) found.push({ moment: `${screen}/${moment}`, window, text: String(Math.max(...sizes)) });
      }
    }
  }
  return found;
})();
const MOMENTS = [...new Set(CELLS.map((c) => c.moment))];
const SIZES = [...new Set(CELLS.map((c) => c.text).filter((t) => t !== ''))];

/** One run of the stills tool; rejects with the tool's last lines where it ends in a fault (KIT 197: the run this
 * file wrote by its own hand until then is the one of tests/world/kit/drawn.mjs, word for word). */
const draw = drawBy(TOOL, ROOT) as (args: string[]) => Promise<void>;

/** The name's lines in one cell, read on its two stills. */
const read = (cell: Cell): Read => {
  const [screen, moment] = cell.moment.split('/') as [string, string];
  const worded = stillOf(DIR, 'words', screen, moment, cell.window, cell.text);
  const bare = stillOf(DIR, 'bare', screen, moment, cell.window, cell.text);
  const el = (elementsOf(screen, moment, cell.window, cell.text, worded.width) as { name?: string; px: number[] }[]).find((e) => e.name === NAME)!;
  const ink = inkOf(worded, bare, el.px);
  if (!ink) throw new Error(`${cell.moment} ${cell.window}${cell.text ? ` Text ${cell.text}` : ''}: no ink of "${NAME}" is found (the two stills are one in its box)`);
  const own = (linesOf(ink) as { top: number; end: number }[]).filter((run) => run.end >= el.px[1]! && run.top <= el.px[3]!);
  return { ...cell, lines: own.length, says: `ink x${ink[0]}..${ink[2]}, lines ${own.map((run) => `y${run.top}..${run.end}`).join(' and ')}` };
};
const label = (c: Cell): string => `${c.moment} ${c.window} Text ${c.text || '100'}`;

describe('row O1922: no boss\'s name on two lines, read on the painted still', { timeout: READS_MS }, () => {
  const reads: Read[] = [];
  let broke: unknown = null;

  /**
   * KIT 197: THE DRAW'S FAULT IS KEPT, NOT THROWN HERE (tests/world/kit/drawn.mjs, KIT 190). A fault thrown in a
   * `beforeAll` stands on the describe, and the json reporter writes a row's own errors and a file's own alone: a
   * draw that ended at once said why in the plain reporter and in no other. So every row below asks the keeper
   * first (`drawn.said()`) and is red with the tool's own last lines where the draw fell. What is drawn, read and
   * removed is what it was. Held by tests/world/kit/ui_kit.draw_said.test.ts.
   */
  const drawn = kept(async () => {
    if (!browser) return;
    rmSync(DIR, { recursive: true, force: true });
    mkdirSync(DIR, { recursive: true });
    const args = SIZES.length > 0 ? ['--text', SIZES.join(',')] : [];
    await Promise.all([draw([...args, '--out', join(DIR, 'words'), ...MOMENTS]), draw(['--wordless', ...args, '--out', join(DIR, 'bare'), ...MOMENTS])]);
    try { for (const cell of CELLS) reads.push(read(cell)); } catch (e) { broke = e; }
    rmSync(DIR, { recursive: true, force: true });
  });
  beforeAll(drawn.before, DRAWS_MS);

  afterAll(() => rmSync(DIR, { recursive: true, force: true }));

  it('the folder of the layouts holds a boss\'s name in the four windows, at Text 100 and at a larger size', () => {
    drawn.said();
    expect(CELLS.length).toBeGreaterThan(0);
    for (const window of WINDOWS as string[]) {
      expect(CELLS.filter((c) => c.window === window && c.text === '').length, window).toBeGreaterThan(0);
      expect(CELLS.filter((c) => c.window === window && c.text !== '').length, window).toBeGreaterThan(0);
    }
  });

  (browser ? it : it.skip)('O1922 is measured: the lines of the name of a boss are found in every cell', () => {
    drawn.said();
    if (broke) throw broke;
    expect(reads.length).toBe(CELLS.length);
    for (const r of reads) expect(r.lines, `${label(r)}: ${r.says}`).toBeGreaterThan(0);
  });

  (browser ? it : it.skip)('O1922 holds: the name of a boss stands on one line in every carried moment, in the four windows, at Text 100 and at the largest', () => {
    drawn.said();
    if (broke) throw broke;
    const table = reads.map((r) => `${r.lines === LINES ? 'holds' : 'FAULT'} ${label(r)}: ${r.lines} ${r.lines === LINES ? 'line' : 'lines'}, ${r.says}`).join('\n');
    expect(reads.filter((r) => r.lines !== LINES).map(label), table).toEqual([]);
  });

  it('the folder the stills were drawn into is gone when the rows are measured', () => {
    drawn.said();
    expect(existsSync(DIR), `${DIR} is left on the disk`).toBe(false);
  });
});
