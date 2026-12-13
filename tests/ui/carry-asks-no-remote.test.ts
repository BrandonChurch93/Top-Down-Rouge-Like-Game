// ROW O3328: A TEST OF MAIN DRAWS NOTHING FROM THE REMOTE BY ITSELF (the lead's ruling).
// src/ui/carry-screen.mjs reads a source from the commit on hand where the folder is not checked out, and in a
// partial clone some files of that source are not in the clone. What this file holds: started as a test starts
// it, or read through as a test reads through it, the carry asks the remote for none of them and stops, saying
// how many the clone lacks; only the word `--fetch`, typed by a hand, gives the leave, and then ONE request
// brings them all.
//
// WHAT WAS SO BEFORE THE CURE (src/ui/carry-screen.mjs at 02dfdff0, l.67 to l.81 and l.122 to l.123): every
// reading of a source from the commit went through `gather`, which fetched what the clone lacked from the
// promisor remote, and the batch after it was asked with no word against git's own fetching. Three tests reach
// that: tests/ui/carry.test.ts (l.183, the tool with --to), tests/ui/carry-screen.test.ts (l.58, the tool with
// --check) and tests/ui/carried-blanks.test.ts (l.148, `sourceOf`). The first two cases below are red there.
//
// THE RIG, named. No test may ask a real remote, so none is here. The carry's own file and
// src/ui/layouts/CARRY.json are copied, byte for byte, into a folder of the system's temporary place that holds
// no research/ folder, so the carry reads from "the commit"; and a stand-in named `git`, written by this file,
// is the first of the PATH the carry is started with. The stand-in answers as git answers (ls-tree, cat-file
// --batch-check and --batch, config, fetch) for a clone that lacks some files of the source, and keeps every
// line it was asked, with whether GIT_NO_LAZY_FETCH stood. Asked for a file it lacks with no such word, it
// "fetches it alone" as git does and keeps that too. The word is taken out of what the carry is started with,
// so that what is read is the carry's own asking and not the seat's.
// NOT HELD: a true partial clone and a true remote (a seat's own measure: the count of ids the store lacks
// before and after a ride); the tests that reach the carry, which stop with the carry's line where the store
// lacks; src/ui/carry-layouts.mjs and src/ui/carry-first-chest-lesson.mjs.
// No number of the game is typed. The families and the text sizes are CARRY.json's.
import './fit/limit-files';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import carry from '../../src/ui/layouts/CARRY.json';
import { SOURCE } from '../../src/ui/carry-screen.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const shared = carry as unknown as { families: string[]; textSizes: number[]; screens: Record<string, unknown> };
/** A screen of the rig's own: no screen of CARRY.json and no folder of any source. */
const SCREEN = 'o3328_rig_screen';
const MOMENT = 'm1';
/** The word of the command line that gives the leave (src/ui/carry-screen.mjs, `FETCH`). */
const LEAVE = '--fetch';
/** The remote the rig's clone names as its promisor. */
const REMOTE = 'far';
/** The name of the variable that tells git to fetch no file by itself. */
const NO_LAZY = 'GIT_NO_LAZY_FETCH';

/** One file of the rig's source: its path in the commit, its id and its words. */
interface Held { path: string; id: string; text: string }
/** One line the stand-in was asked: its words, what came by its input, whether the word against fetching stood; or a file it fetched alone. */
interface Asked { args?: string[]; input?: string; quiet?: boolean; alone?: string }

/** The layouts of the rig's screen: its one moment in every family and every text size, as the carry names them. */
const FILES: Held[] = shared.families.flatMap((family) => shared.textSizes.map((size) => {
  const name = `${MOMENT}_${family}${size === shared.textSizes[0] ? '' : `_t${size}`}.json`;
  const text = JSON.stringify({ rig: 'tests/ui/carry-asks-no-remote.test.ts', moment: MOMENT, family, size });
  return { path: `${SOURCE}/${SCREEN}/${name}`, id: createHash('sha1').update(text).digest('hex'), text };
}));
/** Every second file: the ones a clone of the rig lacks. */
const LACKED = FILES.filter((_, i) => i % 2 === 1).map((f) => f.id);

/** The stand-in, in the words of Node alone: a file named `git` that answers from clone.json and keeps what it was asked in asked.jsonl. */
const STAND_IN = `#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const at = path.join(__dirname, '..');
const clone = JSON.parse(fs.readFileSync(path.join(at, 'clone.json'), 'utf8'));
const args = process.argv.slice(2);
const byInput = args.some((word) => word === '--batch' || word === '--batch-check' || word === '--stdin');
const input = byInput ? fs.readFileSync(0, 'utf8') : '';
const lines = input.split('\\n').filter((line) => line !== '');
const quiet = process.env[${JSON.stringify(NO_LAZY)}] !== undefined;
const say = (line) => fs.appendFileSync(path.join(at, 'asked.jsonl'), JSON.stringify(line) + '\\n');
const broughtAt = path.join(at, 'brought');
const brought = () => (fs.existsSync(broughtAt) ? fs.readFileSync(broughtAt, 'utf8').split('\\n') : []);
const lacks = (id) => clone.lacked.includes(id) && !brought().includes(id);
const bring = (ids) => fs.appendFileSync(broughtAt, ids.map((id) => id + '\\n').join(''));
say({ args, input, quiet });
const out = [];
if (args[0] === 'ls-tree') {
  const folder = args[args.length - 1];
  for (const f of clone.files.filter((x) => x.path.startsWith(folder))) out.push(args.includes('--name-only') ? f.path + '\\n' : '100644 blob ' + f.id + '\\t' + f.path + '\\n');
} else if (args[0] === 'cat-file' && args.includes('--batch-check')) {
  for (const id of lines) {
    const f = clone.files.find((x) => x.id === id);
    out.push(!f || lacks(id) ? id + ' missing\\n' : id + ' blob ' + Buffer.byteLength(f.text) + '\\n');
  }
} else if (args[0] === 'cat-file' && args.includes('--batch')) {
  for (const name of lines) {
    const f = clone.files.find((x) => 'HEAD:' + x.path === name);
    if (!f || (lacks(f.id) && quiet)) { out.push(name + ' missing\\n'); continue; }
    if (lacks(f.id)) { say({ alone: f.id }); bring([f.id]); }
    out.push(f.id + ' blob ' + Buffer.byteLength(f.text) + '\\n' + f.text + '\\n');
  }
} else if (args[0] === 'config') {
  out.push('remote.' + clone.remote + '.promisor true\\n');
} else if (args.includes('fetch')) {
  bring(lines);
}
process.stdout.write(out.join(''));
`;
/** Reads one file of the rig's screen through the carry's `sourceOf`, as tests/ui/carried-blanks.test.ts reads a source, and prints what came. */
const READER = `import { SOURCE, sourceOf } from './src/ui/carry-screen.mjs';
const source = sourceOf(process.argv[2], SOURCE);
try { console.log(JSON.stringify({ read: source.read(source.names[0]).toString() })); }
catch (error) { console.log(JSON.stringify({ stopped: String(error.message) })); }
`;

const made: string[] = [];
afterAll(() => { for (const at of made) rmSync(at, { recursive: true, force: true }); });

/** A folder that holds the carry and a clone that lacks the files named, and how to start Node in it and read what the clone was asked. */
function rig(lacked: readonly string[]) {
  const at = mkdtempSync(join(tmpdir(), 'carry-asks-no-remote-'));
  made.push(at);
  mkdirSync(join(at, 'src', 'ui', 'layouts'), { recursive: true });
  mkdirSync(join(at, 'bin'));
  copyFileSync(join(root, 'src', 'ui', 'carry-screen.mjs'), join(at, 'src', 'ui', 'carry-screen.mjs'));
  copyFileSync(join(root, 'src', 'ui', 'layouts', 'CARRY.json'), join(at, 'src', 'ui', 'layouts', 'CARRY.json'));
  writeFileSync(join(at, 'bin', 'git'), STAND_IN);
  chmodSync(join(at, 'bin', 'git'), 0o755);
  writeFileSync(join(at, 'clone.json'), JSON.stringify({ remote: REMOTE, files: FILES, lacked }));
  writeFileSync(join(at, 'read.mjs'), READER);
  // What the carry is started with: the stand-in first on the PATH, then this Node's own folder (the stand-in is
  // started by `env node`), and no word against fetching of the seat's own.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => name !== NO_LAZY));
  env['PATH'] = [join(at, 'bin'), dirname(process.execPath), process.env['PATH'] ?? ''].join(delimiter);
  const node = (words: string[]) => spawnSync(process.execPath, words, { cwd: at, env, encoding: 'utf8' });
  const asked = (): Asked[] => (existsSync(join(at, 'asked.jsonl')) ? readFileSync(join(at, 'asked.jsonl'), 'utf8').split('\n').filter((line) => line !== '').map((line) => JSON.parse(line) as Asked) : []);
  return { at, aside: join(at, 'aside'), node, asked };
}
const fetches = (asked: Asked[]): Asked[] => asked.filter((a) => a.args?.includes('fetch'));
const alone = (asked: Asked[]): Asked[] => asked.filter((a) => a.alone !== undefined);
const objects = (asked: Asked[]): Asked[] => asked.filter((a) => a.args?.[0] === 'cat-file');
const copyOf = (aside: string, f: Held): string => join(aside, 'layouts', SCREEN, f.path.slice(f.path.lastIndexOf('/') + 1));

describe('row O3328, the lead\'s ruling: "a test of main draws nothing from the remote by itself"', () => {
  it('the rig is a rig: its screen is no screen of CARRY.json, and its clone lacks some files of the source and holds the others', () => {
    expect(Object.keys(shared.screens)).not.toContain(SCREEN);
    expect(LACKED.length).toBeGreaterThan(0);
    expect(LACKED.length).toBeLessThan(FILES.length);
    expect(existsSync(join(root, SOURCE, SCREEN))).toBe(false);
  });

  it('the carry started as a test starts it, on a clone that lacks files of the source: the remote is asked nothing, git is told to fetch nothing by itself, and the carry stops and says how many the clone lacks', () => {
    const { aside, node, asked } = rig(LACKED);
    const ran = node(['src/ui/carry-screen.mjs', SCREEN, '--to', aside]);
    expect(objects(asked()).length, 'the clone was asked what it holds').toBeGreaterThan(0);
    expect(fetches(asked()), 'a request to the remote').toEqual([]);
    expect(alone(asked()), 'a file git fetched by itself').toEqual([]);
    expect(objects(asked()).every((a) => a.quiet === true), `every asking of an object stands under ${NO_LAZY}`).toBe(true);
    expect(ran.status, 'the carry stops').not.toBe(0);
    expect(ran.stderr).toContain(`${LACKED.length} files of ${SOURCE}`);
    expect(ran.stderr).toContain(LEAVE);
    expect(existsSync(join(aside, 'layouts', SCREEN)), 'no copy is laid').toBe(false);
  });

  it('a source read through the carry, as a test reads it (`sourceOf`), on such a clone: the remote is asked nothing, git is told to fetch nothing by itself, and the reading stops and says how many the clone lacks', () => {
    const { node, asked } = rig(LACKED);
    const ran = node(['read.mjs', SCREEN]);
    expect(ran.status, ran.stderr).toBe(0);
    const told = JSON.parse(ran.stdout) as { read?: string; stopped?: string };
    expect(objects(asked()).length, 'the clone was asked what it holds').toBeGreaterThan(0);
    expect(fetches(asked()), 'a request to the remote').toEqual([]);
    expect(alone(asked()), 'a file git fetched by itself').toEqual([]);
    expect(objects(asked()).every((a) => a.quiet === true), `every asking of an object stands under ${NO_LAZY}`).toBe(true);
    expect(told.read, 'nothing is read').toBeUndefined();
    expect(told.stopped).toContain(`${LACKED.length} files of ${SOURCE}`);
    expect(told.stopped).toContain(LEAVE);
  });

  it(`THE LEAVE: started by a hand with ${LEAVE}, ONE request names every file the clone lacks to the remote the clone names, and every copy is its source's bytes`, () => {
    const { aside, node, asked } = rig(LACKED);
    const ran = node(['src/ui/carry-screen.mjs', SCREEN, LEAVE, '--to', aside]);
    expect(ran.status, ran.stderr).toBe(0);
    const sent = fetches(asked());
    expect(sent.length).toBe(1);
    expect(sent[0]!.args).toContain(REMOTE);
    expect(sent[0]!.input!.split('\n').filter((id) => id !== '')).toEqual(LACKED);
    expect(alone(asked()), 'a file git fetched by itself').toEqual([]);
    for (const f of FILES) expect(readFileSync(copyOf(aside, f), 'utf8'), f.path).toBe(f.text);
  });

  it('THE CONTROL: a clone that holds every file is carried with no leave and no request to the remote, and every copy is its source\'s bytes', () => {
    const { aside, node, asked } = rig([]);
    const ran = node(['src/ui/carry-screen.mjs', SCREEN, '--to', aside]);
    expect(ran.status, ran.stderr).toBe(0);
    expect(fetches(asked())).toEqual([]);
    expect(alone(asked())).toEqual([]);
    for (const f of FILES) expect(readFileSync(copyOf(aside, f), 'utf8'), f.path).toBe(f.text);
  });
});
