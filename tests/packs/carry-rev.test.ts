// Row O3592 (K1's file, his YES BY PATH of Dec 13, 2026, 8:09:04 AM MT; written by the contract builder on the
// keeper's lend): where --rev names none, src/packs/carry.mjs reads the head under test.
//
// THE FAULT: on a seat where research/round7/compose/layouts is not checked out, the script reads its source
// from a commit by `git show`, and that commit was origin/main unless --rev named one: its --check could read
// an older tree than the head under test, and say that right copies differ.
//
// HOW IT IS HELD: a scratch store of the test's own under the machine's temp folder (git init; no remote, no
// promisor, so nothing can be asked of a network), two commits whose layouts differ, the name origin/main at
// the older and HEAD at the newer, the source folder not on disk, the newer's copies under src/packs/layouts,
// and this tree's src/packs/carry.mjs copied beside them (the script finds its root by its own place).
//   (1) --check with no --rev exits 0, names HEAD as what it read, and says no copy differs;
//   (2) the control: --check --rev origin/main on the same store exits 1 and names the copy that differs, so
//       the two commits are unlike to the script, and (1) is not green by a store that cannot tell them apart;
//   (3) --rev still rules where it is given: --check --rev HEAD reads as (1).
// The test types git only inside that store, reads and writes no global or system setting of git, and removes
// its folder itself.
// NOT HELD HERE: a blobless store (the prober's seat rule holds the flag); the carrying itself (no --check);
// a seat where the source folder is checked out (the script then reads the folder and no commit).
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join('src', 'packs', 'carry.mjs');
/** The source folder of the script (its own constant SOURCE), and one layout of a folder it carries whole. */
const SOURCE = join('research', 'round7', 'compose', 'layouts');
const LAYOUT = join('packs', 'list.json');
/** The two texts of that layout: the test's own, no layout of the game. */
const OLDER = `${JSON.stringify({ made: 'older' })}\n`;
const NEWER = `${JSON.stringify({ made: 'newer' })}\n`;
/** The older commit's name in the scratch store: the script's old default. */
const MAIN = 'origin/main';

let store = '';
/** The surroundings of every call: no global and no system setting of git is read or written, no network is asked. */
function env(): NodeJS.ProcessEnv {
  const out: NodeJS.ProcessEnv = {
    ...process.env,
    GIT_CONFIG_GLOBAL: devNull,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_TERMINAL_PROMPT: '0',
    GIT_NO_LAZY_FETCH: '1',
    GIT_AUTHOR_NAME: 'carry-rev test',
    GIT_AUTHOR_EMAIL: 'carry-rev@test.invalid',
    GIT_COMMITTER_NAME: 'carry-rev test',
    GIT_COMMITTER_EMAIL: 'carry-rev@test.invalid',
  };
  // A caller's own store must not reach the scratch one.
  for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY']) delete out[name];
  return out;
}
function git(...args: string[]): string {
  const r = spawnSync('git', args, { cwd: store, env: env(), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} in the scratch store: exit ${r.status}: ${r.stderr}`);
  return r.stdout.trim();
}
function commitLayout(text: string, subject: string): string {
  mkdirSync(dirname(join(store, SOURCE, LAYOUT)), { recursive: true });
  writeFileSync(join(store, SOURCE, LAYOUT), text);
  git('add', '--', join(SOURCE, LAYOUT));
  git('-c', 'commit.gpgsign=false', 'commit', '-q', '-m', subject);
  return git('rev-parse', 'HEAD');
}
/** The script's --check in the scratch store. */
function check(...more: string[]): { status: number | null; out: string; err: string } {
  const r = spawnSync(process.execPath, [SCRIPT, '--check', ...more], { cwd: store, env: env(), encoding: 'utf8' });
  return { status: r.status, out: r.stdout, err: r.stderr };
}

describe('O3592: src/packs/carry.mjs reads the head under test where --rev names none', () => {
  beforeAll(() => {
    store = mkdtempSync(join(tmpdir(), 'carry-rev-'));
    git('init', '-q');
    const older = commitLayout(OLDER, 'the older layouts');
    git('update-ref', `refs/remotes/${MAIN}`, older);
    const newer = commitLayout(NEWER, 'the newer layouts');
    expect(newer).not.toBe(older);
    expect(git('rev-parse', MAIN)).toBe(older);
    // The source folder is not on disk, as on a sparse seat: the script must read a commit.
    rmSync(join(store, 'research'), { recursive: true, force: true });
    // The copies of the head under test, and this tree's script beside them.
    mkdirSync(dirname(join(store, 'src', 'packs', 'layouts', LAYOUT)), { recursive: true });
    writeFileSync(join(store, 'src', 'packs', 'layouts', LAYOUT), NEWER);
    copyFileSync(join(here, '..', '..', SCRIPT), join(store, SCRIPT));
  });
  afterAll(() => {
    if (store) rmSync(store, { recursive: true, force: true });
  });

  it('(1) --check with no --rev reads HEAD: the copies of the head under test do not differ, though origin/main is older', () => {
    const r = check();
    expect(r.status, `${r.out}${r.err}`).toBe(0);
    expect(r.out).toContain('read from HEAD by git show');
    expect(r.out).toContain('; 0 copies differ');
  });

  it('(2) the control: --check --rev origin/main on the same store exits 1 and names the copy that differs', () => {
    const r = check('--rev', MAIN);
    expect(r.status, `${r.out}${r.err}`).toBe(1);
    expect(r.out).toContain(`read from ${MAIN} by git show`);
    expect(r.err.split('\n').filter(Boolean)).toEqual([LAYOUT.split('\\').join('/')]);
  });

  it('(3) --rev still rules where it is given: --check --rev HEAD reads as (1)', () => {
    const r = check('--rev', 'HEAD');
    expect(r.status, `${r.out}${r.err}`).toBe(0);
    expect(r.out).toContain('read from HEAD by git show');
  });
});
