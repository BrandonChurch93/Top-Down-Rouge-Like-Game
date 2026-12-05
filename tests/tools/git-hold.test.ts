// What the gate reads from git in a clone that holds no blob it did not check out (tools/lib/git-hold.mjs):
// the named paths alone are asked of the remote, by the names of their blobs, once, in the gate's first
// minutes; nothing is fetched by the way (GIT_NO_LAZY_FETCH), and the copy of M7 is laid from what is held.
//
// The case (Dec 5, 2026, 12:46 to 1:01 AM MT, the gate on d45fe8dc): `git archive HEAD <five paths>` in a
// blobless clone asked the remote for EVERY blob of the tree (36,062 blobs, 7,066 MB), and in the gate's
// fifth hour the remote could not be reached at all, so M7 read FAIL by the clone alone.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { entriesOf, holdBlobs, layBlobs, missingOf } from '../../tools/lib/git-hold.mjs';
import { textCheckLay, textCheckRun } from '../../tools/gate.mjs';
import { readTextCheck, TEXT_CHECK } from '../../tools/lib/gate2.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack or a carried file; no
 * test of this file rides the real loop). Each test makes a small git clone of its own.
 */
const FILE_LIMIT_MS = 120 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const C = TEXT_CHECK;
const STYLES = '{"a": 1}\n';
const PLAN_REPORT = 'the plan\'s kept report\n';
// A stand-in for the plan's check of record: it reads what a copy must hold and writes its report where the
// real one does (under DK_REPO), so a copy that lacks a file fails it.
const CHECK = [
  'import os, pathlib',
  'repo = pathlib.Path(os.environ["DK_REPO"])',
  `styles = (repo / "${C.folder}/styles.json").read_text()`,
  `fonts = sorted(p.name for p in (repo / "${C.folder}/fonts").iterdir())`,
  'plan = sorted(p.name for p in (repo / "game-plan").iterdir())',
  `out = repo / "${C.report}"`,
  'out.parent.mkdir(parents=True, exist_ok=True)',
  'out.write_text("fresh " + styles + " ".join(fonts) + " " + " ".join(plan) + "\\n")',
  'print("check: ok")',
  '',
].join('\n');
const FRESH = `fresh ${STYLES}NotoSans-var.ttf Vollkorn-wght.ttf PLAN.md\n`;
/** The files of the made remote: what M7 needs, the plan's kept report, and two files nothing asks for. */
const FILES: Record<string, string> = {
  [`${C.folder}/dk/__init__.py`]: '',
  [`${C.folder}/dk/tests/__init__.py`]: '',
  [`${C.folder}/dk/tests/check_text_real.py`]: CHECK,
  [`${C.folder}/styles.json`]: STYLES,
  [`${C.folder}/fonts/Vollkorn-wght.ttf`]: 'a font\n',
  [`${C.folder}/fonts/NotoSans-var.ttf`]: 'another font\n',
  [`${C.folder}/fonts/NotAsked.ttf`]: 'a font nothing asks for\n',
  'game-plan/PLAN.md': 'the plan\n',
  [C.report]: PLAN_REPORT,
  'other/big.bin': 'a file nothing asks for, as large as you like\n',
  'README.md': 'checked out\n',
};
const NOT_ASKED = ['other/big.bin', `${C.folder}/fonts/NotAsked.ttf`];

let dir = '';
let origin = '';
const git = (cwd: string, ...words: string[]) => execFileSync('git', words, { cwd, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' }, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
/** Whether a clone holds the blob of a path of its HEAD, asked without fetching. */
const holds = (clone: string, path: string) => spawnSync('git', ['cat-file', '-e', `HEAD:${path}`], { cwd: clone, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }).status === 0;
/**
 * The environment of the test's own preparing steps, which must fetch: the caller's with GIT_NO_LAZY_FETCH taken
 * out. The made clone's first checkout fetches README.md's blob by the way, and a run that exports the word (the
 * gate rides its whole length with it) could not make the clone. What is under test keeps the word (`git` and
 * `holds` above, and the tools' own calls).
 */
function preparing(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env.GIT_NO_LAZY_FETCH;
  return env;
}
/** A clone of the made remote that holds no blob but README.md's: research/, game-plan/ and other/ are not checked out. */
function clone(name: string) {
  const to = join(dir, name);
  execFileSync('git', ['clone', '--quiet', '--filter=blob:none', '--no-checkout', `file://${origin}`, to], { env: preparing(), stdio: 'ignore' });
  git(to, 'config', 'gc.auto', '0');
  git(to, 'sparse-checkout', 'set', '--no-cone', '/README.md');
  execFileSync('git', ['checkout', '--quiet'], { cwd: to, env: preparing(), stdio: 'ignore' });
  return to;
}

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'dk-hold-'));
  origin = join(dir, 'origin');
  mkdirSync(origin);
  git(origin, 'init', '--quiet', '--initial-branch=main');
  git(origin, 'config', 'uploadpack.allowFilter', 'true');
  git(origin, 'config', 'uploadpack.allowAnySHA1InWant', 'true');
  for (const [path, text] of Object.entries(FILES)) {
    mkdirSync(dirname(join(origin, path)), { recursive: true });
    writeFileSync(join(origin, path), text);
  }
  git(origin, 'add', '-A');
  git(origin, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '--quiet', '-m', 'the tree');
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe('the named paths of a commit, held by a clone that fetched no blob', () => {
  it('makes its clone in a run that exports GIT_NO_LAZY_FETCH=1, as the gate\'s whole run does', () => {
    const before = process.env.GIT_NO_LAZY_FETCH;
    process.env.GIT_NO_LAZY_FETCH = '1';
    try {
      const c = clone('word');
      expect(existsSync(join(c, 'README.md'))).toBe(true);
      expect(holds(c, 'README.md')).toBe(true);
      expect(holds(c, `${C.folder}/styles.json`)).toBe(false);
    } finally {
      if (before === undefined) delete process.env.GIT_NO_LAZY_FETCH;
      else process.env.GIT_NO_LAZY_FETCH = before;
    }
  });
  it('lists the blobs of the named paths and says which the clone lacks, fetching none', () => {
    const c = clone('list');
    const { entries, fault } = entriesOf(c, 'HEAD', C.needs);
    expect(fault).toBeNull();
    expect(entries.map((e) => e.path).sort()).toEqual(Object.keys(FILES).filter((p) => p !== C.report && p !== 'README.md' && !NOT_ASKED.includes(p)).sort());
    const lacks = missingOf(c, entries.map((e) => e.sha));
    expect(lacks.fault).toBeNull();
    expect(lacks.missing.length).toBe(new Set(entries.map((e) => e.sha)).size);
    expect(holds(c, `${C.folder}/styles.json`)).toBe(false);
  });

  it('fetches the blobs the clone lacks by name, and no other blob of the tree', () => {
    const c = clone('hold');
    const held = holdBlobs({ root: c, paths: [...C.needs, C.report] });
    expect(held.fault).toBeNull();
    expect(held.fetched).toBe(held.missing);
    expect(held.missing).toBeGreaterThan(0);
    for (const e of held.entries) expect(holds(c, e.path)).toBe(true);
    for (const path of NOT_ASKED) expect(holds(c, path)).toBe(false);
    // A second asking finds nothing to fetch.
    const again = holdBlobs({ root: c, paths: [...C.needs, C.report] });
    expect(again).toMatchObject({ fault: null, missing: 0, fetched: 0 });
  });

  it('holds only the paths a caller keeps: a file that is checked out is not asked for', () => {
    const c = clone('only');
    const held = holdBlobs({ root: c, paths: ['README.md', 'other', 'game-plan'], only: (path) => !existsSync(join(c, path)) && path !== 'other/big.bin' });
    expect(held.entries.map((e) => e.path)).toEqual(['game-plan/PLAN.md']);
    expect(holds(c, 'other/big.bin')).toBe(false);
  });

  it('says so, by number and by the remote\'s word, where the remote cannot be reached, and fetches nothing by the way', () => {
    const c = clone('gone');
    renameSync(origin, `${origin}.away`);
    try {
      const held = holdBlobs({ root: c, paths: C.needs });
      expect(held.fault).toContain(`${held.missing} of ${held.asked} blobs of ${C.needs.length} named paths are not in this clone and could not be fetched by name (git fetch exit code `);
      expect(held.fetched).toBe(0);
      // Not asked to fetch: it says what is missing and stops.
      const asked = holdBlobs({ root: c, paths: C.needs, fetch: false });
      expect(asked.fault).toContain('are not in this clone (nothing was fetched: ');
      const laid = layBlobs({ root: c, entries: held.entries, copy: join(c, 'out/copy') });
      expect(laid.fault).toContain('not in this clone');
      expect(existsSync(join(c, 'out/copy', `${C.folder}/styles.json`))).toBe(false);
    } finally {
      renameSync(`${origin}.away`, origin);
    }
  });

  it('lays a copy of what is held, byte for byte, with the remote gone', () => {
    const c = clone('lay');
    const held = holdBlobs({ root: c, paths: C.needs });
    expect(held.fault).toBeNull();
    renameSync(origin, `${origin}.away`);
    try {
      const laid = layBlobs({ root: c, entries: held.entries, copy: join(c, 'out/copy') });
      expect(laid).toMatchObject({ fault: null, files: held.entries.length });
      for (const e of held.entries) expect(readFileSync(join(c, 'out/copy', e.path), 'utf8')).toBe(FILES[e.path]);
      expect(existsSync(join(c, 'out/copy', C.report))).toBe(false);
    } finally {
      renameSync(`${origin}.away`, origin);
    }
  });

  it('says a path that is not in the commit', () => {
    const c = clone('nopath');
    const held = holdBlobs({ root: c, paths: ['game-plan', 'no/such/path'] });
    expect(held.fault).toContain('no/such/path is not in the commit');
  });
});

describe('M7: the plan\'s check of record on a copy, in a clone that fetched no blob', () => {
  it('lays the copy from the named paths alone, runs the check and reads the plan\'s kept report: no other blob of the tree is fetched', () => {
    const c = clone('m7');
    const run = textCheckRun(c);
    expect(run.fault).toBeNull();
    expect(run.code).toBe(0);
    expect(run.fresh).toBe(FRESH);
    expect(run.plan).toBe(PLAN_REPORT);
    expect(run.planFault).toBeNull();
    for (const path of NOT_ASKED) expect(holds(c, path)).toBe(false);
    // The plan's kept report is held, and not laid in the copy before the check writes its own there.
    expect(holds(c, C.report)).toBe(true);
  });

  it('is laid in the gate\'s first minutes and run hours later with the remote gone', () => {
    const c = clone('m7-first');
    const first = textCheckLay(c);
    expect(first.fault).toBeNull();
    expect(first.files).toBeGreaterThan(0);
    expect(first.shown).toContain(`${first.fetched} fetched by name`);
    renameSync(origin, `${origin}.away`);
    try {
      const run = textCheckRun(c, first);
      expect(run).toMatchObject({ fault: null, code: 0, fresh: FRESH, plan: PLAN_REPORT });
    } finally {
      renameSync(`${origin}.away`, origin);
    }
  });

  it('is not run where the first minutes could not lay it, and says why in the first minutes\' words', () => {
    const c = clone('m7-gone');
    renameSync(origin, `${origin}.away`);
    let first;
    try { first = textCheckLay(c); } finally { renameSync(`${origin}.away`, origin); }
    expect(first.fault).toContain('could not be fetched by name');
    // The remote is back, and the fifth hour does not ask it: the fault of the first minutes stands.
    const run = textCheckRun(c, first);
    expect(run.fault).toBe(first.fault);
    expect(run.code).toBeNull();
    for (const path of [...NOT_ASKED, `${C.folder}/styles.json`]) expect(holds(c, path)).toBe(false);
    const read = readTextCheck({ ...run, lastLine: '', copy: C.copy, keptPath: C.kept, planPath: C.report });
    expect(read.faults).toEqual([`the plan's check of record was not run: ${first.fault}`]);
  });

  it('says a kept report of the plan that the clone could not read, and does not call it missing from the commit', () => {
    const base = { shown: 'x', fault: null, code: 0, lastLine: 'ok', fresh: 'a\n', kept: 'a\n', copy: C.copy, freshPath: `${C.copy}/${C.report}`, keptPath: C.kept, planPath: C.report };
    expect(readTextCheck({ ...base, plan: null, planFault: null }).text).toContain(`the plan's kept report ${C.report} is not in the commit`);
    const text = readTextCheck({ ...base, plan: null, planFault: 'its blob is not in this clone' }).text;
    expect(text).toContain(`the plan's kept report ${C.report} could not be read (its blob is not in this clone)`);
    expect(text).not.toContain('is not in the commit');
    expect(readTextCheck({ ...base, plan: null, planFault: 'its blob is not in this clone' }).faults).toEqual([]);
  });
});
