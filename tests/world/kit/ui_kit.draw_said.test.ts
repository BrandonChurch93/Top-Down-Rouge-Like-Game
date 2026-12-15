// KIT 190 (the kit builder's row of lb236 and pr230; the lead's kt110 (6) of Dec 12, 2026: "a draw of the stills
// tool that ends at once says why in the json reporter too"; red first).
//
// WHAT WAS WRONG, MEASURED BY READING the runner (vitest 5.1.2, node_modules/vitest/dist/chunks/cli-api.9v9AxcPO.js,
// the json reporter's `onTestRunEnd`): a row's `failureMessages` are that row's OWN errors, and a file's `message`
// is the file's own first error. A fault thrown in a `beforeAll` of a `describe` stands on the describe: on no row
// and not on the file. Its rows read as not run. So where a kit's test drew its stills in such a `beforeAll`
// (tests/world/kit/ui_kit.lay.test.ts) and the tool ended at once, the plain reporter said why and the json one,
// which a seat reads when it rides a list, held no word of it.
//
// THE RULE (tests/world/kit/drawn.mjs): the `beforeAll` KEEPS the draw's fault and does not throw it; every plain
// row throws it first (`said()`), so each row is red with the tool's own last lines; a row that waits its cure as
// an expected fail returns at once where the draw fell (`fell()`), which the runner reads as red ("Expect test to
// fail", node_modules/vitest/dist/chunks/run.zBhXlcZQ.js), never as green.
//
// HOW IT IS HELD, WITH NO BROWSER AND NO STILLS TOOL: one child run of the runner with the json reporter on one
// fixture (tests/world/kit/fixtures/draw_said/), a file that draws before its rows by the same helper, with a
// script in the tool's place that says one line and ends at once. And the file that draws is read as text.
//
// KIT 201: A TEST THAT READS WHAT THE TOOL SAID draws by `answerBy`, the helper's one run, which resolves with all
// the tool said; `drawBy` is that run resolving with nothing. Held by a second script in the tool's place that says
// a line on each stream and ends with 0 (fixtures/draw_said/says_and_ends.mjs). Each turned file is held to the
// name it draws by (`by`).
//
// KIT 202: THE LIST OF THE FILES THAT STILL DRAW BY THEIR OWN HAND IS EMPTY. The last of the six that KIT 190 left,
// ui_kit.lot_O1615.test.ts, draws by the helper. The list stays, held empty: a new file of the kit that starts the
// tool by its own hand is red here.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as helper from './drawn.mjs';
import { CODE, WHY } from './fixtures/draw_said/ends_at_once.mjs';
import { ALSO, SAID } from './fixtures/draw_said/says_and_ends.mjs';

const { drawBy, kept } = helper;

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const KIT = 'tests/world/kit';
const FIXTURES = `${KIT}/fixtures/draw_said`;
const HELPER = `${KIT}/drawn.mjs`;
/** The two scripts that stand in the tool's place: one ends at once in a fault, one says two lines and ends with 0. */
const ENDS = `${FIXTURES}/ends_at_once.mjs`;
const SAYS = `${FIXTURES}/says_and_ends.mjs`;
/** The kit's test that draws its stills before its rows, cured by KIT 190. */
const LAY = `${KIT}/ui_kit.lay.test.ts`;
/** The limit every suite of the kit's test files names, in ms (tests/world/kit/ui_kit.test.ts holds it equal in
 * each); the one child run of the runner on one small file stands under it too (MEASURED: under one second). */
const READS_MS = 60_000;
/** How a kit's test starts the stills tool by its own hand, as every one did before KIT 190 (the words are set
 * together here, so that this file does not hold them itself). */
const OWN_SPAWN = ['spawn(process.execPath,', '[TOOL'].join(' ');
/**
 * A ROW THAT MAY WAIT ASKS PLAINLY WHILE IT DOES NOT WAIT (KIT 199): the line right over each
 * `if (drawn.fell()) return;` is `if (<a word, or not that word>) drawn.said();`. Without it such a row, while it
 * is a plain test, would return at once where the draw fell and read green.
 */
const ASKS_WHILE_PLAIN = /^\s+if \(!?[A-Za-z]+\) drawn\.said\(\);\n\s+if \(drawn\.fell\(\)\) return;$/gm;
/**
 * THE FILES THAT STILL DRAW BY THEIR OWN HAND and so say nothing in the json reporter where their draw ends at
 * once. A NAMED LIST, held here so it cannot grow unseen; each goes off it with a ride of its own (each starts the
 * browser). ui_kit.lay.test.ts is not on it.
 */
const WAITING: string[] = [];
/**
 * THE FILES TURNED SINCE KIT 190, each gone off the list above with a ride of its own: the file, how the describe
 * that draws opens in it, and how many of its rows may wait their cure as an expected fail (such a row returns at
 * once where the draw fell; every other row throws the kept fault first), and the helper's name it draws by:
 * `drawBy`, or `answerBy` where the file reads what the tool said (KIT 201).
 */
const TURNED: { file: string; opens: string; waits: number; by: 'drawBy' | 'answerBy' }[] = [
  { file: 'ui_kit.lot_O1922.test.ts', opens: 'describe(\'row O1922:', waits: 0, by: 'drawBy' }, // KIT 197
  { file: 'ui_kit.lot_O1921.test.ts', opens: 'describe(\'row O1921:', waits: 1, by: 'drawBy' }, // KIT 198: the row that holds the rule waits where OPEN is true
  { file: 'ui_kit.lot_O1794.test.ts', opens: 'describe(\'row O1794, what is left:', waits: 1, by: 'drawBy' }, // KIT 199: the rule's row of each of its rows waits where that row is open
  { file: 'ui_kit.stills_alone.test.ts', opens: 'describe(\'the stills tool draws a moment the same,', waits: 0, by: 'drawBy' }, // KIT 200
  { file: 'ui_kit.page_strips.test.ts', opens: 'describe(\'the two page pictures drawn from their packs', waits: 0, by: 'answerBy' }, // KIT 201: it reads how often the tool answered a row's file
  { file: 'ui_kit.lot_O1615.test.ts', opens: 'describe(\'row O1615:', waits: 0, by: 'drawBy' }, // KIT 202: its two rows that wait a browser are skipped by name, none waits as an expected fail
];
/** The one line by which a turned file takes the helper, by the name it draws by. */
const TAKES = { drawBy: 'import { drawBy, kept } from \'./drawn.mjs\';', answerBy: 'import { answerBy, kept } from \'./drawn.mjs\';' };

type Row = { status: string; title: string; failureMessages: string[] };
type Report = { success: boolean; numTotalTests: number; numFailedTests: number; testResults: { name: string; status: string; message: string; assertionResults: Row[] }[] };

/** One child run of the runner on the fixture, with the json reporter writing to a folder of the system's own. */
function child(): { code: number | null; said: string; report: Report | null } {
  const dir = mkdtempSync(join(tmpdir(), 'kit-draw-said-'));
  const out = join(dir, 'report.json');
  try {
    // The child is a run of its own: nothing of this run's own words for the runner goes with it.
    const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('VITEST')));
    const run = spawnSync(process.execPath, [join('node_modules', 'vitest', 'vitest.mjs'), 'run', '--config', `${FIXTURES}/vitest.config.mjs`, '--reporter=json', `--outputFile=${out}`], { cwd: ROOT, encoding: 'utf8', timeout: READS_MS, env });
    return { code: run.status, said: `${run.stdout}${run.stderr}`, report: existsSync(out) ? (JSON.parse(readFileSync(out, 'utf8')) as Report) : null };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('a draw that ends at once says why in the json reporter (KIT 190)', { timeout: READS_MS }, () => {
  it('every row of a file whose draw ended at once is red in the json report, and each says the tool\'s own code and its own last line', () => {
    const ran = child();
    expect(ran.report, `the child wrote no report; it ended with ${ran.code} and said: ${ran.said.split('\n').slice(-12).join(' | ')}`).not.toBeNull();
    const report = ran.report!;
    expect(ran.code, 'a run with red rows ends with a code that is not 0').not.toBe(0);
    expect(report.success).toBe(false);
    expect(report.testResults.length, 'one file is ridden: the fixture').toBe(1);
    const file = report.testResults[0]!;
    expect(file.name.endsWith('ended_at_once.fixture.mjs'), file.name).toBe(true);
    expect(file.status).toBe('failed');
    const rows = file.assertionResults;
    expect(rows.map((r) => r.title), `the file's own message: ${file.message}`).toEqual(['a first row', 'a second row']);
    for (const row of rows) {
      expect(row.status, row.title).toBe('failed');
      const said = row.failureMessages.join('\n');
      expect(said, row.title).toContain(`ended with ${CODE}`);
      expect(said, row.title).toContain(WHY);
    }
    expect(report.numFailedTests).toBe(rows.length);
  });

  it('the kit\'s test that draws before its rows draws by the helper and keeps the fault: no run of the tool by its own hand, its beforeAll is the keeper\'s, and every row of that describe asks the keeper first', () => {
    const text = readFileSync(join(ROOT, LAY), 'utf8');
    expect(existsSync(join(ROOT, HELPER)), HELPER).toBe(true);
    expect(text.includes(OWN_SPAWN), `${LAY} starts the tool by its own hand`).toBe(false);
    expect(/import \{ drawBy, kept \} from '\.\/drawn\.mjs';/.test(text), `${LAY} imports the helper`).toBe(true);
    expect(text.includes('beforeAll(drawn.before, DRAWS_MS);'), `${LAY} gives beforeAll the keeper's own`).toBe(true);
    // The describe that draws: from its opening to the next describe of the file.
    const from = text.indexOf('describe(\'the page\\\'s own faults of lay');
    expect(from).toBeGreaterThan(-1);
    const to = text.indexOf('\ndescribe(', from + 1);
    const body = text.slice(from, to === -1 ? undefined : to);
    // A row opens by the runner's word, plain or chosen, and its title: a quote or a template right after the bracket.
    const rows = body.match(/\bit(?:\.[a-z]+)?\)?\(['`]/g) ?? [];
    const plain = body.match(/^\s+drawn\.said\(\);$/gm) ?? [];
    const waits = body.match(/^\s+if \(drawn\.fell\(\)\) return;$/gm) ?? [];
    expect(rows.length).toBeGreaterThan(0);
    expect(plain.length, 'rows that throw the kept fault first').toBeGreaterThan(0);
    expect(waits.length, 'the rows that may wait as an expected fail return at once where the draw fell').toBe(1);
    expect((body.match(ASKS_WHILE_PLAIN) ?? []).length, 'a row that may wait asks plainly, right over its return, while it does not wait').toBe(waits.length);
    expect(plain.length + waits.length, `${rows.length} rows open in the describe that draws`).toBe(rows.length);
  });

  it('the keeper keeps a draw\'s fault and throws nothing itself: every row is given that very fault, a draw that held gives none, and a row that asks before the draw has ended says so', async () => {
    const fault = new Error('the draw fell');
    const fell = kept(async () => { throw fault; });
    expect(() => fell.said()).toThrow(/before it had ended/);
    expect(() => fell.fell()).toThrow(/before it had ended/);
    await expect(fell.before()).resolves.toBeUndefined();
    expect(fell.fell()).toBe(true);
    for (const row of [1, 2]) {
      let thrown: unknown;
      try { fell.said(); } catch (e) { thrown = e; }
      expect(thrown, `row ${row}`).toBe(fault);
    }
    const stood = kept(async () => {});
    await stood.before();
    expect(stood.fell()).toBe(false);
    expect(() => stood.said()).not.toThrow();
    // What a draw throws that is no Error is kept as one, by its words.
    const word = kept(() => Promise.reject('a word and no Error'));
    await word.before();
    expect(word.fell()).toBe(true);
    expect(() => word.said()).toThrow('a word and no Error');
  });

  it('the files of the kit that still start the tool by their own hand are the named ones, and no other', () => {
    const own = readdirSync(join(ROOT, KIT)).filter((n) => n.endsWith('.test.ts') && readFileSync(join(ROOT, KIT, n), 'utf8').includes(OWN_SPAWN)).sort();
    expect(own).toEqual(WAITING);
  });

  it('each file turned since draws by the helper and keeps the fault, as the lay test does: it is off the waiting list, starts no run of the tool by its own hand, its beforeAll is the keeper\'s, and every row of the describe that draws asks the keeper first', () => {
    expect(TURNED.length).toBeGreaterThan(0);
    for (const { file, opens, waits: mayWait, by } of TURNED) {
      const path = `${KIT}/${file}`;
      expect(WAITING.includes(file), `${file} is turned and still on the waiting list`).toBe(false);
      expect(existsSync(join(ROOT, path)), path).toBe(true);
      const text = readFileSync(join(ROOT, path), 'utf8');
      expect(text.includes(OWN_SPAWN), `${path} starts the tool by its own hand`).toBe(false);
      expect(text.includes(TAKES[by]), `${path} imports the helper: ${TAKES[by]}`).toBe(true);
      expect(text.includes(`= ${by}(TOOL, ROOT)`), `${path} draws by the helper's one run, ${by}`).toBe(true);
      expect(text.includes('beforeAll(drawn.before, DRAWS_MS);'), `${path} gives beforeAll the keeper's own`).toBe(true);
      expect((text.match(/\bbeforeAll\(/g) ?? []).length, `${path}: one beforeAll, the keeper's`).toBe(1);
      // The describe that draws: from its opening to the next describe of the file.
      const from = text.indexOf(opens);
      expect(from, `${path}: ${opens}`).toBeGreaterThan(-1);
      const to = text.indexOf('\ndescribe(', from + 1);
      const body = text.slice(from, to === -1 ? undefined : to);
      // A row opens by the runner's word, plain or chosen, and its title: a quote or a template right after the bracket.
      const rows = body.match(/\bit(?:\.[a-z]+)?\)?\(['`]/g) ?? [];
      const plain = body.match(/^\s+drawn\.said\(\);$/gm) ?? [];
      const waits = body.match(/^\s+if \(drawn\.fell\(\)\) return;$/gm) ?? [];
      expect(rows.length, path).toBeGreaterThan(0);
      expect(waits.length, `${path}: the rows that may wait as an expected fail`).toBe(mayWait);
      expect((body.match(ASKS_WHILE_PLAIN) ?? []).length, `${path}: a row that may wait asks plainly, right over its return, while it does not wait`).toBe(waits.length);
      expect(plain.length + waits.length, `${path}: ${rows.length} rows open in the describe that draws`).toBe(rows.length);
    }
  });

  it('the helper\'s one run gives what the tool said to a test that reads it and nothing to one that does not: both lines of a tool that ends with 0, the words it was started with among them; and a tool that ends in a fault is the same fault by either name', async () => {
    const answerBy = (helper as unknown as Record<string, unknown>).answerBy as (tool: string, root: string) => (args: string[]) => Promise<string>;
    expect(typeof answerBy, `${HELPER} exports answerBy`).toBe('function');
    const answered = await answerBy(SAYS, ROOT)(['--out', 'nowhere', 'a_moment']);
    expect(answered).toContain(`${SAID} --source --out nowhere a_moment`);
    expect(answered).toContain(ALSO);
    await expect(drawBy(SAYS, ROOT)(['--out', 'nowhere', 'a_moment'])).resolves.toBeUndefined();
    const faults: string[] = [];
    for (const run of [answerBy(ENDS, ROOT), drawBy(ENDS, ROOT)]) {
      let thrown: unknown;
      try { await run(['a_moment']); } catch (e) { thrown = e; }
      faults.push(thrown instanceof Error ? thrown.message : `no Error: ${String(thrown)}`);
    }
    expect(faults[0]).toContain(`stills.mjs a_moment ended with ${CODE}: ${WHY}`);
    expect(faults[1]).toBe(faults[0]);
  });
});
