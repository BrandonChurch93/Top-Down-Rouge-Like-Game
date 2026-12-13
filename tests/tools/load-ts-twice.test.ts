// ROW O3107 (the keeper's, Dec 11, 2026, 5:59 AM MT; the tools builder's by file, found by the sheets builder
// at 5:56 AM MT): THE LOADER OF THE RULES, OPEN TWICE AT ONCE. A test alone; no file of src or tools.
//
// tools/load-ts.mjs opens the pinned Vite in middleware mode for the helper commands that run the rules
// headless (the riders of bots/, the replay, the tables of the sheets). Each open loader also takes Vite's
// socket for hot reloads, which no helper command uses, on one fixed port of the machine. So the second
// loader open at the same time, in the same command or in another, finds the port taken and Vite writes
// "WebSocket server error: Port ... is already in use" on stderr. The module still loads; but a command
// whose stderr is read as its failure fails: the sheets builder met it once in tests/world/sheets/
// levels-table.test.ts while another command rode the loader (alone, that file is green: his measure).
//
// WHAT IS ASKED: a helper command that opens the loader while another loader is open says nothing on stderr
// and ends with exit code 0, as a command that opens it alone does.
//   1. One command alone: nothing on stderr. Green on main: what follows is of the two alone.
//   2. Two commands at once (two processes of Node): the first opens the loader and holds it; the second
//      opens its own, loads a module and closes; then the first loads and closes.
//   3. One command that opens two loaders at once.
// 2 and 3 are RED ON MAIN 567ee9a4 for this cause, MEASURED Dec 11, 2026.
// The two are at once by the test's own hand, not by luck of the clock: the first command says when its
// loader is open and holds it until it is told to go on.
//
// No number of the game is here, and no port is typed: the test reads stderr whole.
import { execFile, spawn } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it, vi } from 'vitest';

const run = promisify(execFile);

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own.
 * No test of this file rides the real loop: each starts processes of Node that open the loader.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
/** The module a command loads: a small one of the tools, as tests/tools/build-env.test.ts loads it. */
const LOADED = 'tools/lib/build-env.mjs';
/** What a command says on stdout: its loader is open; its module is loaded. Words of this test. */
const OPEN = 'open';
const DONE = 'loaded';

/** A helper command: it opens `loaders` loaders at once, says so, loads a module through each, and closes them. With `hold` it waits for a line on stdin before it loads. */
function command(loaders: number, hold: boolean): string[] {
  const code = [
    "import { openTs } from './tools/load-ts.mjs';",
    `const all = []; for (let i = 0; i < ${loaders}; i++) all.push(await openTs());`,
    `console.log(${JSON.stringify(OPEN)});`,
    hold ? "await new Promise((go) => { process.stdin.once('data', go); process.stdin.once('end', go); });" : '',
    `for (const ts of all) { const lib = await ts.load(${JSON.stringify(LOADED)}); if (typeof lib.NODE_ENV !== 'string') throw new Error('the module did not load'); }`,
    'for (const ts of all) await ts.close();',
    `console.log(${JSON.stringify(DONE)});`,
  ].join('\n');
  return ['--input-type=module', '-e', code];
}

/** What a command left: its exit code and all it wrote. */
type Ended = { code: number | null; stdout: string; stderr: string };

describe('the loader of the rules open twice at once (tools/load-ts.mjs; row O3107)', () => {
  it('one command alone opens the loader, loads a module and says nothing on stderr', async () => {
    const one = await run(process.execPath, command(1, false), { cwd: ROOT });
    expect(one.stdout).toContain(DONE);
    expect(one.stderr).toBe('');
  });

  it('two commands at once: the second opens its loader while the first holds one open; each loads its module, ends with exit code 0 and says nothing on stderr', async () => {
    const first = spawn(process.execPath, command(1, true), { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] });
    const heard = { stdout: '', stderr: '' };
    first.stderr.on('data', (d: Buffer) => { heard.stderr += d.toString(); });
    const ended = new Promise<Ended>((resolve, reject) => {
      first.on('error', reject);
      first.on('close', (code) => resolve({ code, ...heard }));
    });
    // The first command's loader is open: it said so, or it ended before it could.
    await new Promise<void>((resolve) => {
      first.stdout.on('data', (d: Buffer) => {
        heard.stdout += d.toString();
        if (heard.stdout.includes(OPEN)) resolve();
      });
      first.on('close', () => resolve());
    });
    expect(heard.stdout, `the first command: ${heard.stderr}`).toContain(OPEN);
    // The second command, whole, while the first holds its loader open.
    let second: Ended;
    try {
      const out = await run(process.execPath, command(1, false), { cwd: ROOT });
      second = { code: 0, stdout: out.stdout, stderr: out.stderr };
    } catch (e) {
      const failed = e as { code?: number; stdout?: string; stderr?: string };
      second = { code: failed.code ?? null, stdout: failed.stdout ?? '', stderr: failed.stderr ?? String(e) };
    }
    // The first goes on: it loads and closes.
    first.stdin.end('\n');
    const firstEnded = await ended;
    expect(second.stdout, 'the second command').toContain(DONE);
    expect(firstEnded.stdout, 'the first command').toContain(DONE);
    expect({ first: firstEnded.code, second: second.code }).toEqual({ first: 0, second: 0 });
    expect({ first: firstEnded.stderr, second: second.stderr }).toEqual({ first: '', second: '' });
  });

  it('one command that opens two loaders at once loads a module through each and says nothing on stderr', async () => {
    const two = await run(process.execPath, command(2, false), { cwd: ROOT });
    expect(two.stdout).toContain(DONE);
    expect(two.stderr).toBe('');
  });
});
