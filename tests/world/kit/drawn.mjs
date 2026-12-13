// KIT 190 (the kit builder's row of lb236 and pr230; the lead's kt110 (6) of Dec 12, 2026: "a draw of the stills
// tool that ends at once says why in the json reporter too"). A helper of the kit's tests that draw their stills
// before their rows; no code of the game.
//
// WHY: the runner's json reporter writes, of a row, that row's own errors, and of a file, the file's own first
// error (vitest 5.1.2, node_modules/vitest/dist/chunks/cli-api.9v9AxcPO.js, `onTestRunEnd`). A fault thrown in a
// `beforeAll` of a `describe` stands on the describe: on no row and not on the file, and its rows read as not run.
// So a draw that ended at once said why in the plain reporter alone.
//
// THE RULE: the `beforeAll` KEEPS the fault (`kept(...).before` never throws); every plain row throws it first
// (`said()`), so each row is red and carries the tool's own last lines into every reporter; a row that may wait
// its cure as an expected fail returns at once where the draw fell (`if (drawn.fell()) return;`), which the runner
// reads as red ("Expect test to fail", node_modules/vitest/dist/chunks/run.zBhXlcZQ.js), never as green: an
// expected fail that failed because nothing was drawn would read as held.
// Held by tests/world/kit/ui_kit.draw_said.test.ts, with no browser.
//
// KIT 201: ONE RUN, TWO NAMES. `answerBy` is the run and resolves with all the tool said, for a test that reads the
// tool's own answer (tests/world/kit/ui_kit.page_strips.test.ts: how often the tool answered a row's file from the
// trial's own bytes). `drawBy` is that same run for a test that reads nothing of it and resolves with nothing, as
// before. The fault of a tool that ends in one is the same Error by either.
// PICK (KIT 201, the kit builder's; no line of the plan, of an addendum or of a ruling says how a kit's test reads
// what the stills tool said): A SECOND NAME OF THE ONE RUN, not another shape of `drawBy`. The five files that draw
// by `drawBy` name it a run that resolves with nothing, and the type check gives no yes to a run that resolves with
// words under that name (TS2352, MEASURED on a text of scratch). TO UNDO: take `answerBy` out and give `drawBy` its
// body back; ui_kit.page_strips.test.ts then starts the tool by its own hand again and goes back on the waiting
// list of ui_kit.draw_said.test.ts, its row of TURNED and that file's last row out.
import { spawn } from 'node:child_process';

/**
 * One run of a tool as the kit's tests start the stills tool: `node <tool> --source <args>` under `root`, what it
 * says kept, on both of its streams, and GIVEN where it ends with 0. Rejects with the tool's code and its last six
 * lines where it ends in a fault. The words of the fault are those every kit's test wrote by its own hand before
 * KIT 190.
 * @param {string} tool the tool's path from `root`
 * @param {string} root the folder the run stands in
 * @returns {(args: string[]) => Promise<string>}
 */
export const answerBy = (tool, root) => (args) => new Promise((resolve, reject) => {
  const run = spawn(process.execPath, [tool, '--source', ...args], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  run.stdout.on('data', (d) => { said += d.toString(); });
  run.stderr.on('data', (d) => { said += d.toString(); });
  run.on('error', reject);
  run.on('close', (code) => (code === 0 ? resolve(said) : reject(new Error(`stills.mjs ${args.join(' ')} ended with ${code}: ${said.split('\n').slice(-6).join(' | ')}`))));
});

/**
 * The same run for a test that reads nothing of what the tool said: it resolves with nothing. A fault is
 * `answerBy`'s own, untouched.
 * @param {string} tool the tool's path from `root`
 * @param {string} root the folder the run stands in
 * @returns {(args: string[]) => Promise<void>}
 */
export const drawBy = (tool, root) => (args) => answerBy(tool, root)(args).then(() => undefined);

/**
 * The keeper of a draw's fault. `before` is given to `beforeAll`: it runs `draws` and keeps what it throws,
 * throwing nothing itself. `said` is a plain row's first line: it throws the kept fault, the same one in every
 * row. `fell` tells whether a fault is kept, for a row that may not throw it (an expected fail).
 * A row that asks before `before` has ended is a fault of the file and says so.
 * @param {() => Promise<void>} draws
 * @returns {{ before: () => Promise<void>, said: () => void, fell: () => boolean }}
 */
export function kept(draws) {
  /** @type {Error | undefined} */
  let fault;
  let ended = false;
  const asked = () => { if (!ended) throw new Error('drawn: a row asked for the draw before it had ended (give `before` to beforeAll of the rows\' describe)'); };
  return {
    before: async () => {
      try { await draws(); } catch (e) { fault = e instanceof Error ? e : new Error(String(e)); }
      ended = true;
    },
    said: () => { asked(); if (fault) throw fault; },
    fell: () => { asked(); return fault !== undefined; },
  };
}
