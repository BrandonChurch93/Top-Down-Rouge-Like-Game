// THE TOOLS BUILDER'S LEAD (his line of Dec 11, 2026, 7:03 AM MT, by the lead's tb210; the cause is row O3107's,
// found by the sheets builder): A DEV TOOL OF THE FLOORS THAT OPENS ITS OWN VITE IN MIDDLEWARE MODE, RUN WHILE
// ANOTHER SUCH VITE IS OPEN. A test alone; no file of src or tools.
//
// tests/world/floors/dev/wear-parts.mjs reads where the floor's lay lays the worn earth in a still's view. To load
// the lay it opens the pinned Vite in middleware mode. Such a Vite also takes the socket of hot reloads, which
// the tool never uses, on one fixed port of the machine; so when another Vite of that kind is open at the same
// time (another command's loader, a second run of this tool), Vite writes "WebSocket server error: Port ... is
// already in use" on stderr. The tool still writes its file; but a command whose stderr is read as its failure
// fails, and two of this seat's jobs may run at once (the lead's rule of the machine: at most two heavy jobs).
//
// WHAT IS ASKED: the tool run while another Vite in middleware mode is open says nothing on stderr, ends with
// exit code 0 and writes its file, as it does alone.
//   1. The tool alone: nothing on stderr, exit code 0, its file written.
//   2. The tool beside a holder: a process of Node opens a Vite in middleware mode that keeps the socket (the
//      form the tool had, and tools/load-ts.mjs before row O3107's cure) and holds it; the tool runs; then the
//      holder is let go. The two are at once by the test's own hand, not by luck of the clock.
//   3. Two runs of the tool at once (two processes of Node), each on its own folder.
//
// No number of the game is here, and no port is typed: the test reads stderr whole. The view handed to the tool
// is the rules' own (viewOf of the computer's window of config/showcase.json) at the map's origin.
import { execFile, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { viewOf } from '../../../src/sim/contract/fixture';

const run = promisify(execFile);

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own.
 * No test of this file rides the real loop: each starts processes of Node that open a Vite.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..', '..');
const TOOL = 'tests/world/floors/dev/wear-parts.mjs';
/** The window whose view the tool is asked for: the computer's, by its name in config/showcase.json. */
const WINDOW = 'wide';
const windows = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
/** What the holder says on stdout when its Vite is open. A word of this test. */
const OPEN = 'open';

/** The folders this test made under out/, taken away at its end. */
const made: string[] = [];
afterAll(() => { for (const folder of made) rmSync(join(ROOT, folder), { recursive: true, force: true }); });

/** A folder under out/ as the tool asks for one: a FACTS.json that names one still's window and its view. */
function folderOfStills(): string {
  const under = join(ROOT, 'out', 'work', 'tests');
  mkdirSync(under, { recursive: true });
  const folder = relative(ROOT, mkdtempSync(join(under, 'wear-parts-twice-'))).split('\\').join('/');
  const shape = windows[WINDOW]!;
  const view = viewOf(shape.width / shape.height);
  writeFileSync(join(ROOT, folder, 'FACTS.json'), JSON.stringify({ stills: [{ window: WINDOW, view: { x: 0, y: 0, w: view.w, h: view.h } }] }));
  made.push(folder);
  return folder;
}

/** What a command left: its exit code and all it wrote. */
type Ended = { code: number | null; stdout: string; stderr: string };

/** The tool run on a folder; it never throws, so a test reads what was left. */
async function tool(folder: string): Promise<Ended> {
  try {
    const out = await run(process.execPath, [TOOL, folder], { cwd: ROOT });
    return { code: 0, stdout: out.stdout, stderr: out.stderr };
  } catch (e) {
    const err = e as { code?: number | null; stdout?: string; stderr?: string };
    return { code: typeof err.code === 'number' ? err.code : null, stdout: err.stdout ?? '', stderr: err.stderr ?? String(e) };
  }
}

/** What the tool wrote into a folder: the windows of its WEAR.json, or null where it wrote none. */
function written(folder: string): string[] | null {
  const path = join(ROOT, folder, 'WEAR.json');
  if (!existsSync(path)) return null;
  return Object.keys((JSON.parse(readFileSync(path, 'utf8')) as { windows: Record<string, unknown> }).windows);
}

/** The holder: a Vite in middleware mode that keeps the socket of hot reloads, open until a line comes on stdin. */
const HOLDER = [
  "import { createServer } from 'vite';",
  "const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });",
  `console.log(${JSON.stringify(OPEN)});`,
  "await new Promise((go) => { process.stdin.once('data', go); process.stdin.once('end', go); });",
  'await server.close();',
].join('\n');

describe('a dev tool of the floors beside another Vite in middleware mode (tests/world/floors/dev/wear-parts.mjs; the cause of row O3107)', () => {
  it('alone: the tool says nothing on stderr, ends with exit code 0 and writes its file', async () => {
    const folder = folderOfStills();
    const one = await tool(folder);
    expect(one.stderr).toBe('');
    expect(one.code).toBe(0);
    expect(written(folder)).toEqual([WINDOW]);
  });

  it('beside a holder: while another Vite in middleware mode holds the socket, the tool says nothing on stderr, ends with exit code 0 and writes its file', async () => {
    const folder = folderOfStills();
    const holder = spawn(process.execPath, ['--input-type=module', '-e', HOLDER], { cwd: ROOT, stdio: ['pipe', 'pipe', 'pipe'] });
    const heard = { stdout: '', stderr: '' };
    holder.stdout.on('data', (d: Buffer) => { heard.stdout += d.toString(); });
    holder.stderr.on('data', (d: Buffer) => { heard.stderr += d.toString(); });
    const ended = new Promise<number | null>((done) => { holder.on('close', (code) => done(code)); });
    try {
      await vi.waitFor(() => { expect(heard.stdout, `the holder did not open: ${heard.stderr}`).toContain(OPEN); }, { timeout: FILE_LIMIT_MS / 2, interval: 50 });
      const beside = await tool(folder);
      expect(beside.stderr).toBe('');
      expect(beside.code).toBe(0);
      expect(written(folder)).toEqual([WINDOW]);
    } finally {
      holder.stdin.end('go\n');
      await ended;
    }
  });

  it('two runs at once, each on its own folder: neither says anything on stderr, both end with exit code 0 and write their files', async () => {
    const folders = [folderOfStills(), folderOfStills()];
    const both = await Promise.all(folders.map((folder) => tool(folder)));
    expect(both.map((b) => b.stderr)).toEqual(['', '']);
    expect(both.map((b) => b.code)).toEqual([0, 0]);
    expect(folders.map((folder) => written(folder))).toEqual([[WINDOW], [WINDOW]]);
  });
});
