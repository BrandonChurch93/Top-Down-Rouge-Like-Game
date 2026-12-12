// THE STILLS TOOL ENDS WHEN ITS STILLS ARE WRITTEN, WHATEVER HANDLE IS LEFT OPEN (KIT 174).
//
// THE FAULT (STATED by the second screens helper, Dec 11, 2026, 11:32 PM MT, on his seat, twice; never met on the
// kit's seat): a run of tests/world/kit/stills.mjs started by ui_kit.lay.test.ts wrote its stills, gave its turn
// back and then STAYED ALIVE for about 30 minutes, "an inotify handle open", until it was told to stop. The test
// that started it waits for its end, so the lay test stood for its whole limit and was red for time.
//
// WHAT WAS READ IN THE TOOL: it ended by letting its loop run empty. It closed its browser and its server, gave its
// turn back, said its lines and had no exit of its own: any handle that anything left open (a watcher of files in
// the server of the source, in a plugin, in a library) kept the process alive after its work was done. Which
// handle it was on that seat is UNKNOWN; the tool must not hang on the answer.
//
// WHAT IS ASKED: one run of the tool, one moment of one window, started with A HANDLE HELD OPEN ON PURPOSE (a
// watcher of a folder of this test's own, opened before the tool's first line by `node --import`, never closed).
// The run says it holds the handle, writes its still, says its last lines AND ENDS, with 0, soon after. No name of
// a screen is typed here: the moment is the first the carried layouts hold for the first window's family.
//
// A BROWSER STANDS BEHIND THIS FILE (the stills tool with --source rides the page). Where none is found the tool
// ends in a fault and this test is RED with the tool's own words: it is not skipped.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FAMILY, ROOT, WINDOWS } from './lay_measure.mjs';

/** Every test of this file reads what the run before it left: a named limit of its own in ms (the lead's rule of
 * Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures"). */
const READS_MS = 60_000;
/** The run before the tests rides the page in a browser (the same rule: "at least 240,000 for a test that rides
 * the real loop"), AND WAITS ITS TURN: one run of the tool draws at a time on a seat (stills_turn.mjs, KIT 173), so
 * this limit holds the wait behind every run of the six other files of the folder that draw, as theirs do. */
const RIDES_MS = 7_200_000;
/** How long after its last line the tool may still be alive, in ms, before this test says it hangs and stops it.
 * It has nothing left to do then: its browser and its server are closed and its turn is given back. */
const END_MS = 20_000;
/** What the tool says when its stills are written: its own line (stills.mjs, after the drawing). */
const DONE = /^stills: (\d+) made in /m;
/** What the held handle says when it is open: this file's own word, said by the file it loads before the tool. */
const HELD = 'ui_kit.stills_end: a watcher is held open';

const LAYOUTS = 'src/ui/layouts';
const TOOL = join('tests', 'world', 'kit', 'stills.mjs');
/** Where the still is drawn: under out/work (git ignores it), a folder of this file's own, gone after. */
const OUT = join('out', 'work', 'tests', 'stills-end');

/** The first window of the tool and the first moment the carried layouts hold for its family. */
function first(): { window: string; screen: string; moment: string } | undefined {
  const window = (WINDOWS as string[])[0]!;
  const end = `_${(FAMILY as Record<string, string>)[window]!}.json`;
  for (const d of readdirSync(join(ROOT, LAYOUTS), { withFileTypes: true }).filter((x) => x.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const moment = readdirSync(join(ROOT, LAYOUTS, d.name)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)).sort()[0];
    if (moment !== undefined) return { window, screen: d.name, moment };
  }
  return undefined;
}

type End = { code: number | null; said: string; done: boolean; held: boolean; stopped: boolean };

/** One run of the stills tool with a file loaded before it; answers how it ended, and stops it where it is still
 * alive END_MS after its last line. */
const draw = (before: string, args: string[]): Promise<End> => new Promise((resolve, reject) => {
  const run = spawn(process.execPath, ['--import', pathToFileURL(before).href, TOOL, '--source', ...args], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
  let said = '';
  let done = false;
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const heard = (d: Buffer): void => {
    said += d.toString();
    if (!done && DONE.test(said)) {
      done = true;
      timer = setTimeout(() => { stopped = true; run.kill('SIGTERM'); }, END_MS);
    }
  };
  run.stdout.on('data', heard);
  run.stderr.on('data', heard);
  run.on('error', reject);
  run.on('close', (code) => {
    if (timer !== null) clearTimeout(timer);
    resolve({ code, said, done, held: said.includes(HELD), stopped });
  });
});

describe('the stills tool ends when its stills are written, whatever handle is left open', { timeout: READS_MS }, () => {
  const ask = first();
  const dir = mkdtempSync(join(tmpdir(), 'stills-end-'));
  let end: End | undefined;

  beforeAll(async () => {
    if (ask === undefined) return;
    const watched = join(dir, 'watched');
    const before = join(dir, 'held.mjs');
    writeFileSync(before, [
      "import { mkdirSync, watch } from 'node:fs';",
      `mkdirSync(${JSON.stringify(watched)}, { recursive: true });`,
      `watch(${JSON.stringify(watched)});`,
      `console.error(${JSON.stringify(HELD)});`,
      '',
    ].join('\n'));
    end = await draw(before, ['--windows', ask.window, '--out', OUT, `${ask.screen}/${ask.moment}`]);
  }, RIDES_MS);
  afterAll(() => {
    rmSync(join(ROOT, OUT), { recursive: true, force: true });
    rmSync(dir, { recursive: true, force: true });
  });

  it('the run held a handle open from before its first line and wrote its still', () => {
    expect(ask, 'the carried layouts hold no moment for the first window: this test says nothing').toBeDefined();
    expect(end, 'the tool was not run').toBeDefined();
    expect(end!.held, `the handle was not opened: ${end!.said.split('\n').slice(-6).join(' | ')}`).toBe(true);
    expect(end!.done, `the tool did not say its stills are made: ${end!.said.split('\n').slice(-6).join(' | ')}`).toBe(true);
    expect(Number(DONE.exec(end!.said)![1])).toBe([ask!.moment].length);
    expect(existsSync(join(ROOT, OUT, ask!.screen, `${ask!.moment}_${ask!.window}.png`))).toBe(true);
  });

  it('the run ended by itself with 0 soon after its last line: nobody had to stop it', () => {
    expect(end, 'the tool was not run').toBeDefined();
    expect(end!.stopped, `the tool was still alive ${END_MS} ms after it said its stills are made, and was stopped`).toBe(false);
    expect(end!.code).toBe(0);
  });
});
