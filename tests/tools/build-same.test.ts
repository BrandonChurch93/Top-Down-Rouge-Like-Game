// The built site is the same bytes and the same names wherever its node_modules stands: a real folder in the
// tree, or a link to another tree's (a worktree of an agent). The gate holds the sum of a fresh dist/ against
// the sum in the play proof's record (tools/lib/dist-sum.mjs). MEASURED on main 43ae4af6, Dec 4, 2026, 3:38 to
// 3:44 AM MT: a linked node_modules gave the chunk of the picture library another hash in its file name (its
// bytes equal), and four files that name it moved with it, so two builds of one commit had two sums. The cure is
// one line of vite.config.ts, `resolve: { preserveSymlinks: true }` (the lead's ruling of Dec 4, 3:46 AM MT).
// What is handed out is still built on a real node_modules of a clean install (the manager's BUILD-46, 3): this
// test bundles once on each kind of folder and holds the two sums equal.
//
// AND THE SAME WHATEVER NODE_ENV ITS CALLER CARRIES (the keeper's row O2896, what the closed row O2562 left: "no
// test builds the site under the development variable, tests/tools/build-same.test.ts still takes it out by its
// own hand"). tests/tools/build-env.test.ts holds the words: tools/build.mjs hands `siteEnv(process.env)` to the
// step that bundles the site. Held here by bundling: the bundler started in siteEnv of a caller that carries
// `development` makes the site of a caller that carries no word, and every bundle of this file is made in the
// environment of the build's own making (siteEnv), none in one this file cut by hand.
// PICK (the lead's yes by mail of Dec 7, 2026, 5:23 AM MT, tools/pre-push.mjs l.38: "build-same out of the quick
// check into the step after a push"): the test stands in this file, which the quick check already leaves for its
// bundles, and not in one of its own, which would lay its bundles on every push or ask a second row of that list.
import { execFile } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, statfsSync, statSync, symlinkSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, describe, expect, it } from 'vitest';
import { NODE_ENV, siteEnv } from '../../tools/lib/build-env.mjs';
import { sumOfLines } from '../../tools/lib/dist-sum.mjs';

const run = promisify(execFile);

/**
 * The time limit of the test that bundles the site twice, in milliseconds, named here (the lead's rule of
 * Dec 4, 1:22 AM MT: no test stands on the runner's own). Each of the two bundles is given the limit the
 * rule names for a test that rides the real loop. MEASURED alone, Dec 4, 2026: the two take 55 seconds.
 */
const BUNDLE_LIMIT_MS = 240 * 1000;
const BUNDLES = 2;
const BUILD_LIMIT_MS = BUNDLES * BUNDLE_LIMIT_MS;
/**
 * The time limit of the test of the caller's NODE_ENV, in milliseconds: three bundles at the most (the site of
 * a caller with no word, where the test rides alone; the word handed on; the word through siteEnv), each given
 * its own.
 */
const ENV_BUNDLES = 3;
const ENV_LIMIT_MS = ENV_BUNDLES * BUNDLE_LIMIT_MS;
/** The word a tool that opened Vite's server carries (tools/lib/build-env.mjs: "WRITES `development`"). */
const CARRIED = 'development';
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

/** What one bundle gives: the lines of its sum, their one sum, and the files the bundle read. */
interface Bundle { lines: string[]; sum: string; read: string[] }

/**
 * One bundle of the tree at `root`, in the environment `env`, the whole of what the bundler's process sees.
 * With none named it is the one `npm run build` makes: the environment tools/build.mjs hands its step
 * (tools/lib/build-env.mjs, siteEnv), so the runner's own NODE_ENV is not the build's.
 */
async function bundle(root: string, env: NodeJS.ProcessEnv = siteEnv(process.env)): Promise<Bundle> {
  const { stdout } = await run(process.execPath, ['--input-type=module', '-e', CHILD, join(ROOT, 'vite.config.ts')], { cwd: root, env, encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024 });
  const last = stdout.split('\n').filter((l) => l.startsWith(MARK)).pop();
  if (last === undefined) throw new Error(`the bundle of ${root} printed no lines: ${stdout.slice(-400)}`);
  const { lines, read } = JSON.parse(last.slice(MARK.length)) as { lines: string[]; read: string[] };
  // The sum is taken of the lines as tools/lib/dist-sum.mjs sorts and joins them.
  return { lines, sum: sumOfLines(lines), read };
}

/**
 * The words of a module's text by which it reads what the bundler sets from NODE_ENV: Vite's own three of
 * import.meta.env, the word of Node the libraries read, and the dev server's handle.
 */
const FLAG_WORDS = [/import\.meta\.env\.(DEV|PROD|MODE)\b/, /process\.env\.NODE_ENV/, /import\.meta\.hot\b/];

/**
 * The files a bundle read whose text holds one of FLAG_WORDS, as paths from the root, sorted. Read from the
 * disk as they stand (before the bundler puts a word's value in); a module that is no file (made by a plugin)
 * is left: its text is its maker's.
 */
function flagReaders(read: string[]): string[] {
  const files = [...new Set(read.map((id) => id.split('?')[0] ?? id))].filter((id) => isAbsolute(id) && existsSync(id) && statSync(id).isFile());
  return files.filter((file) => { const text = readFileSync(file, 'utf8'); return FLAG_WORDS.some((w) => w.test(text)); }).map((file) => relative(ROOT, file).split(sep).join('/')).sort();
}

/** This tree as it stands, on its real node_modules, bundled as `npm run build` bundles it: made once, by the test that asks first. */
let asBuilt: Promise<Bundle> | undefined;
const built = (): Promise<Bundle> => (asBuilt ??= bundle(ROOT));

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
    const here = await built();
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

describe('the build is the same for a caller that carries NODE_ENV=development (row O2896)', () => {
  it('gives the same names and the same bytes through the build\'s own environment; and the word handed on as it stands makes another site', async () => {
    // The site as `npm run build` makes it for a caller that carries no word.
    const clean = await built();
    expect(clean.lines.length).toBeGreaterThan(0);
    // The caller of this test is made here: the runner's own word is not it.
    const carrying: NodeJS.ProcessEnv = { ...siteEnv(process.env), [NODE_ENV]: CARRIED };

    // RED CONTROL: the caller's word handed to the bundler as it stands makes another site, so the measure
    // sees the fault it holds off.
    const handedOn = await bundle(ROOT, carrying);
    const moved = handedOn.lines.filter((l) => !clean.lines.includes(l));
    expect(moved.length, 'the site built through siteEnv is the site of the word handed on as it stands: either siteEnv takes nothing out, or the word moves nothing and this measure sees nothing').toBeGreaterThan(0);
    expect(handedOn.sum).not.toBe(clean.sum);

    // The build's own way (tools/build.mjs, the step `vite build`): the caller's environment through siteEnv.
    const through = await bundle(ROOT, siteEnv(carrying));
    // File by file first, so that a red names the files that moved; then the one sum.
    expect(through.lines.filter((l) => !clean.lines.includes(l))).toEqual([]);
    expect(clean.lines.filter((l) => !through.lines.includes(l))).toEqual([]);
    expect(through.sum).toBe(clean.sum);
    // The caller's own environment is as it was.
    expect(carrying[NODE_ENV]).toBe(CARRIED);

    // WHAT RIDES WITH THE WORD (the row: "what else ... rides with the build tool's flag was not looked at"):
    // the files of the bundle's whole graph that read it, printed at every run, not typed. A graph with no
    // reader could not move, and the control above would have said so.
    const readers = flagReaders(clean.read);
    expect(readers.length).toBeGreaterThan(0);
    console.log(`build-same: of ${clean.read.length} modules of the bundle's graph, ${readers.length} read a word the bundler sets by ${NODE_ENV}: ${readers.join(', ')}`);
    console.log(`build-same: ${clean.lines.length} files in the bundle; ${moved.length} lines of the sum move when ${NODE_ENV}=${CARRIED} is handed on as it stands; none through siteEnv`);
  }, ENV_LIMIT_MS);
});
