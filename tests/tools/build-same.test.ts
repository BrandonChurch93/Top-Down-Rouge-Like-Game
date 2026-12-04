// The built site is the same bytes and the same names wherever its node_modules stands: a real folder in the
// tree, or a link to another tree's (a worktree of an agent). The gate holds the sum of a fresh dist/ against
// the sum in the play proof's record (tools/lib/dist-sum.mjs). MEASURED on main 43ae4af6, Dec 4, 2026, 3:38 to
// 3:44 AM MT: a linked node_modules gave the chunk of the picture library another hash in its file name (its
// bytes equal), and four files that name it moved with it, so two builds of one commit had two sums. The cure is
// one line of vite.config.ts, `resolve: { preserveSymlinks: true }` (the lead's ruling of Dec 4, 3:46 AM MT).
// What is handed out is still built on a real node_modules of a clean install (the manager's BUILD-46, 3): this
// test bundles once on each kind of folder and holds the two sums equal.
import { execFile } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, realpathSync, rmSync, statfsSync, statSync, symlinkSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, describe, expect, it } from 'vitest';
import { sumOfLines } from '../../tools/lib/dist-sum.mjs';

const run = promisify(execFile);

/**
 * The time limit of the test that bundles the site twice, in milliseconds, named here (the lead's rule of
 * Dec 4, 1:22 AM MT: no test stands on the runner's own). Each of the two bundles is given the limit the
 * rule names for a test that rides the real loop. MEASURED alone, Dec 4, 2026: the two take 55 seconds.
 */
const BUNDLES = 2;
const BUILD_LIMIT_MS = BUNDLES * 240 * 1000;
/** How many times the size of the second tree the disk must have free before it is laid. */
const ROOM = 2;

const ROOT = join(import.meta.dirname, '..', '..');
// The second tree: under out/work (ignored), a folder of this process alone.
const SECOND = join(ROOT, 'out', 'work', 'build-same', String(process.pid));

/**
 * What a tree's own process runs: one bundle, nothing written, by this tree's vite.config.ts (given as the
 * first word), and as the last line it prints the sum's lines of what it made and the files it read. It is
 * a process of its own, standing in the tree, as `npm run build` is: MEASURED Dec 4, 2026, 8:50 AM MT, the
 * bundler names a chunk by where its modules stand as seen from the folder the process stands in, so two
 * trees bundled by one process never agree, with the line or without it.
 */
const MARK = 'BUILD-SAME ';
const CHILD = `
import { createHash } from 'node:crypto';
import { build } from 'vite';
const read = new Set();
// Every module of the bundle's graph, also one that leaves no code in a chunk: asked at the build's end.
const reads = { name: 'build-same-reads', buildEnd() { for (const id of this.getModuleIds()) read.add(id); } };
const made = await build({ configFile: process.argv[1], logLevel: 'silent', publicDir: false, plugins: [reads], build: { write: false } });
const outputs = (Array.isArray(made) ? made : [made]).flatMap((m) => m.output ?? []);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const lines = outputs.map((o) => o.fileName + ' ' + sha(Buffer.from(o.type === 'chunk' ? o.code : o.source))).sort();
console.log(${JSON.stringify(MARK)} + JSON.stringify({ lines, read: [...read] }));
`;

/** One bundle of the tree at `root`: the lines of its sum, their one sum, and the files the bundle read. */
async function bundle(root: string): Promise<{ lines: string[]; sum: string; read: string[] }> {
  // The runner's own NODE_ENV is not the build's: the bundle is the one `npm run build` makes.
  const env = { ...process.env };
  delete env.NODE_ENV;
  const { stdout } = await run(process.execPath, ['--input-type=module', '-e', CHILD, join(ROOT, 'vite.config.ts')], { cwd: root, env, encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024 });
  const last = stdout.split('\n').filter((l) => l.startsWith(MARK)).pop();
  if (last === undefined) throw new Error(`the bundle of ${root} printed no lines: ${stdout.slice(-400)}`);
  const { lines, read } = JSON.parse(last.slice(MARK.length)) as { lines: string[]; read: string[] };
  // The sum is taken of the lines as tools/lib/dist-sum.mjs sorts and joins them.
  return { lines, sum: sumOfLines(lines), read };
}

/**
 * The second tree: a real copy, at the same path, of every file at the top of this tree and of every file of
 * this tree the first bundle read, and node_modules as a link to this tree's. It is what a worktree is, less
 * the files no bundle reads. Copies, not hard links: a hard link moves the change time of the file it is made
 * of, and git then reads every tracked file again.
 * @returns the files copied and their bytes
 */
function layTree(to: string, read: string[]): { files: number; bytes: number } {
  const top = readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isFile()).map((e) => e.name);
  const inside = read
    .map((id) => id.split('?')[0])
    .filter((file) => isAbsolute(file) && existsSync(file) && statSync(file).isFile())
    .map((file) => relative(ROOT, file))
    .filter((path) => !path.startsWith('..') && path.split(sep)[0] !== 'node_modules');
  const paths = [...new Set([...top, ...inside])];
  const bytes = paths.reduce((n, path) => n + statSync(join(ROOT, path)).size, 0);
  // A scratch is checked against the free room first (the lead's rule of Dec 4, 3:46 AM MT): twice its size.
  const disk = statfsSync(ROOT);
  const free = disk.bavail * disk.bsize;
  if (free < ROOM * bytes) throw new Error(`the second tree is ${bytes} bytes and the disk has ${free} free: not ${ROOM} times its size, so it is not laid`);
  for (const path of paths) {
    mkdirSync(dirname(join(to, path)), { recursive: true });
    copyFileSync(join(ROOT, path), join(to, path));
  }
  symlinkSync(realpathSync(join(ROOT, 'node_modules')), join(to, 'node_modules'), 'dir');
  return { files: paths.length, bytes };
}

afterAll(() => { rmSync(SECOND, { recursive: true, force: true }); });

describe('the build is the same with a real node_modules and with a linked one', () => {
  it('gives the same names and the same bytes, file by file', async () => {
    // The first bundle: this tree as it stands, on its real node_modules.
    const here = await bundle(ROOT);
    expect(here.lines.length).toBeGreaterThan(0);
    // The second: a tree of the same files whose node_modules is a link.
    rmSync(SECOND, { recursive: true, force: true });
    mkdirSync(SECOND, { recursive: true });
    expect(layTree(SECOND, here.read).files).toBeGreaterThan(0);
    const linked = await bundle(SECOND);
    // File by file first, so that a red names the files that moved; then the one sum.
    expect(linked.lines.filter((l) => !here.lines.includes(l))).toEqual([]);
    expect(here.lines.filter((l) => !linked.lines.includes(l))).toEqual([]);
    expect(linked.sum).toBe(here.sum);
  }, BUILD_LIMIT_MS);
});
