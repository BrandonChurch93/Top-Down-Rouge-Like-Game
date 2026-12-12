// The trailer check of the step before a push (row O2899; the lead's tb194 (4): "the trailer check is typed
// against the full sha of main, read from GitHub by its one ref, and the line of the step before a push is
// yours to build: one head, a test with it"). The fault it cures: the check as it was typed,
// `git log origin/main..HEAD`, reads a ref that a seat which fetches main by its full sha never moves, and
// printed every commit since an old main (MEASURED Dec 10, 2026, 5:09 PM MT, on the tools' seat).
// The repos here are of this file's own making under the machine's temp folder: an `origin` that is a bare
// folder beside the clone, so no call leaves this machine.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { TRAILER, checkOf, commitsOf, mainOf, readTrailers, trailerOf } from '../../tools/lib/trailers.mjs';
import { PRE_PUSH, closingOf, wordsOf } from '../../tools/pre-push.mjs';

/** This file makes repos of its own and calls git in them: carried files, no ride of the real loop. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const SHA_A = 'a'.repeat(40), SHA_B = 'b'.repeat(40);
const withTrailer = (subject: string): string => `${subject}\n\nA body.\n\n${TRAILER.line}\n`;

describe('the trailer of a commit message, read from its text (row O2899)', () => {
  it('is the line of rule 3, made of its key and its value', () => {
    expect(TRAILER.line).toBe(`${TRAILER.key}: ${TRAILER.value}`);
    expect(TRAILER.ref).toBe('refs/heads/main');
  });

  it('counts the line and says whether it is the last', () => {
    expect(trailerOf(withTrailer('a subject'))).toEqual({ times: 1, last: true });
    expect(trailerOf('a subject\n\nno trailer\n')).toEqual({ times: 0, last: false });
    expect(trailerOf(`a subject\n\n${TRAILER.line}\n${TRAILER.line}\n`)).toEqual({ times: 2, last: true });
    expect(trailerOf(`a subject\n\n${TRAILER.line}\n\nwords after it\n`)).toEqual({ times: 1, last: false });
    // Another seat's name under the same key is not this trailer; another trailer before it is let by.
    expect(trailerOf(`a subject\n\n${TRAILER.key}: Someone <someone@example.com>\n`)).toEqual({ times: 0, last: false });
    expect(trailerOf(`a subject\n\nSigned-off-by: Someone <someone@example.com>\n${TRAILER.line}\n`)).toEqual({ times: 1, last: true });
  });

  it('reads the full sha of main from the one line the remote answers, and nothing else', () => {
    expect(mainOf(`${SHA_A}\t${TRAILER.ref}\n`)).toEqual({ sha: SHA_A });
    expect(mainOf('').fault).toMatch(/no line/);
    expect(mainOf(`${SHA_A}\t${TRAILER.ref}\n${SHA_B}\trefs/heads/main2\n`).fault).toMatch(/2 lines/);
    expect(mainOf(`${SHA_A.slice(0, 12)}\t${TRAILER.ref}\n`).fault).toMatch(/no full sha/);
    expect(mainOf(`${SHA_A}\trefs/heads/other\n`).fault).toMatch(/no full sha/);
  });

  it('reads the commits of a log, each by its sha and its whole message', () => {
    const log = `${SHA_A}\x1f${withTrailer('one')}\x1e\n${SHA_B}\x1ftwo\n\nno trailer\n\x1e\n`;
    expect(commitsOf(log)).toEqual([{ sha: SHA_A, subject: 'one', times: 1, last: true }, { sha: SHA_B, subject: 'two', times: 0, last: false }]);
    expect(commitsOf('')).toEqual([]);
  });

  it('passes where every commit over main ends with the trailer once, and where there is none', () => {
    const ok = checkOf({ main: SHA_A, commits: [{ sha: SHA_B, subject: 'one', times: 1, last: true }] });
    expect(ok.ok).toBe(true);
    expect(ok.line).toBe(`the trailer: main ${SHA_A} (read from ${TRAILER.remote} by its one ref ${TRAILER.ref}); 1 commit over it, each ends with the trailer once`);
    expect(checkOf({ main: SHA_A, commits: [] })).toEqual({ ok: true, line: `the trailer: main ${SHA_A} (read from ${TRAILER.remote} by its one ref ${TRAILER.ref}); no commit over it`, reason: null });
  });

  it('refuses and names each commit at fault with what is wrong in it', () => {
    const bad = checkOf({ main: SHA_A, commits: [
      { sha: SHA_B, subject: 'none', times: 0, last: false }, { sha: SHA_A, subject: 'good', times: 1, last: true },
      { sha: 'c'.repeat(40), subject: 'twice', times: 2, last: true }, { sha: 'd'.repeat(40), subject: 'not last', times: 1, last: false },
    ] });
    expect(bad.ok).toBe(false);
    expect(bad.line).toContain('3 of 4 commits over it at fault');
    expect(bad.line).toContain(`${SHA_B.slice(0, 9)} "none" (no trailer)`);
    expect(bad.line).toContain(`${'c'.repeat(9)} "twice" (the trailer 2 times)`);
    expect(bad.line).toContain(`${'d'.repeat(9)} "not last" (the trailer is not its last line)`);
    expect(bad.line).not.toContain('"good"');
    expect(bad.reason).toBe('the trailer is at fault in 3 commits');
  });

  it('refuses where main or the commits were not read: a line that compared nothing is no leave to push', () => {
    const none = checkOf({ fault: 'the remote did not answer' });
    expect(none).toEqual({ ok: false, line: 'THE TRAILER NOT READ: the remote did not answer', reason: 'the trailers were not read' });
  });
});

describe('the trailer check in repos of its own making (row O2899)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'trailers-'));
  const origin = join(dir, 'origin.git'), seat = join(dir, 'seat'), other = join(dir, 'other');
  const ID = ['-c', 'user.name=A Seat', '-c', 'user.email=seat@example.com', '-c', 'commit.gpgsign=false', '-c', 'init.defaultBranch=main', '-c', 'protocol.file.allow=always'];
  const git = (cwd: string, ...args: string[]): string => execFileSync('git', [...ID, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const commit = (cwd: string, message: string): string => { git(cwd, 'commit', '-q', '--allow-empty', '--cleanup=verbatim', '-m', message); return git(cwd, 'rev-parse', 'HEAD'); };
  /** The runner the step hands the reader: git in a folder, with the status and both prints. */
  const runner = (cwd: string) => (args: string[], env: Record<string, string> = {}) => {
    const r = spawnSync('git', [...ID, ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
    return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
  };
  let first = '', oldMain = '', newMain = '';

  beforeAll(() => {
    git(dir, 'init', '-q', '--bare', origin);
    git(dir, 'init', '-q', seat);
    git(seat, 'remote', 'add', 'origin', origin);
    first = commit(seat, withTrailer('the first commit of main'));
    oldMain = commit(seat, withTrailer('the second commit of main'));
    git(seat, 'push', '-q', 'origin', 'HEAD:refs/heads/main');
    git(seat, 'fetch', '-q', 'origin');
    // Another seat lands a commit on main; this seat's origin/main stays on the old one.
    git(dir, 'clone', '-q', origin, other);
    newMain = commit(other, withTrailer('landed by another seat'));
    git(other, 'push', '-q', 'origin', 'HEAD:refs/heads/main');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('refuses, and says how to hold it, where the clone does not hold the main the remote names', () => {
    expect(git(seat, 'rev-parse', 'refs/remotes/origin/main')).toBe(oldMain);
    const r = readTrailers(runner(seat));
    expect(r.ok).toBe(false);
    expect(r.line).toBe(`THE TRAILER NOT READ: this clone does not hold main ${newMain}: fetch it by its full sha (git fetch ${TRAILER.remote} ${newMain})`);
  });

  it('checks against the main the remote names now, not against a ref of the clone that stayed behind', () => {
    // The seat fetches main by its full sha, as the rule has it: its origin/main does not move.
    git(seat, 'fetch', '-q', 'origin', newMain);
    expect(git(seat, 'rev-parse', 'refs/remotes/origin/main')).toBe(oldMain);
    git(seat, 'checkout', '-q', '-b', 'work', newMain);
    const mine = commit(seat, withTrailer('a commit of the seat'));
    const r = readTrailers(runner(seat));
    expect(r).toEqual({ ok: true, line: `the trailer: main ${newMain} (read from ${TRAILER.remote} by its one ref ${TRAILER.ref}); 1 commit over it, each ends with the trailer once`, reason: null });
    // The red control: the same head read against the stale ref counts the commit another seat landed too.
    expect(git(seat, 'rev-list', '--count', 'refs/remotes/origin/main..HEAD')).toBe('2');
    expect(git(seat, 'rev-list', '--count', `${newMain}..HEAD`)).toBe('1');
    expect(mine).not.toBe(newMain);
    expect(first).not.toBe(oldMain);
  });

  it('names a commit with no trailer, one with it twice, one where it is not last, and a merge commit without it', () => {
    const none = commit(seat, 'a commit with no trailer\n');
    const twice = commit(seat, `the trailer twice\n\n${TRAILER.line}\n${TRAILER.line}\n`);
    const notLast = commit(seat, `the trailer and words after it\n\n${TRAILER.line}\n\nwords after it\n`);
    git(seat, 'checkout', '-q', '-b', 'side', newMain);
    commit(seat, withTrailer('a commit of a side branch'));
    git(seat, 'checkout', '-q', 'work');
    git(seat, 'merge', '-q', '--no-ff', '-m', 'a merge commit with no trailer', 'side');
    const merge = git(seat, 'rev-parse', 'HEAD');
    const r = readTrailers(runner(seat));
    expect(r.ok).toBe(false);
    expect(r.line).toContain('4 of 6 commits over it at fault');
    expect(r.line).toContain(`${none.slice(0, 9)} "a commit with no trailer" (no trailer)`);
    expect(r.line).toContain(`${twice.slice(0, 9)} "the trailer twice" (the trailer 2 times)`);
    expect(r.line).toContain(`${notLast.slice(0, 9)} "the trailer and words after it" (the trailer is not its last line)`);
    expect(r.line).toContain(`${merge.slice(0, 9)} "a merge commit with no trailer" (no trailer)`);
    expect(r.reason).toBe('the trailer is at fault in 4 commits');
  });

  it('refuses where the remote does not answer', () => {
    git(seat, 'remote', 'set-url', 'origin', join(dir, 'no-such-remote.git'));
    const r = readTrailers(runner(seat));
    expect(r.ok).toBe(false);
    expect(r.line).toMatch(new RegExp(`^THE TRAILER NOT READ: git ls-remote ${TRAILER.remote} ${TRAILER.ref} ended with exit code \\d+`));
    git(seat, 'remote', 'set-url', 'origin', origin);
  });
});

describe('the step before a push: its word for the trailers and its last line (row O2899)', () => {
  const green = { ok: true, lines: ['PASS: the push may go'] };
  const equal = { state: 'EQUAL', rides: 2, words: '' };

  it('takes the word that reads the trailers alone, and no folder beside it', () => {
    expect(wordsOf([PRE_PUSH.trailers])).toEqual({ folders: [], moves: false, trailers: true, fault: null });
    expect(wordsOf([]).trailers).toBe(false);
    expect(wordsOf([PRE_PUSH.trailers, 'tests/tools']).fault).toMatch(/--trailers reads the trailers alone/);
  });

  it('refuses a green step whose trailers are at fault or were not read, and says why in its last line', () => {
    const bad = checkOf({ main: SHA_A, commits: [{ sha: SHA_B, subject: 'none', times: 0, last: false }] });
    expect(closingOf(green, equal, false, bad)).toEqual({ ok: false, last: 'REFUSED: the trailer is at fault in 1 commit: no push' });
    expect(closingOf(green, equal, false, checkOf({ fault: 'x' }))).toEqual({ ok: false, last: 'REFUSED: the trailers were not read: no push' });
    expect(closingOf(green, equal, false, checkOf({ main: SHA_A, commits: [] }))).toEqual({ ok: true, last: 'PASS: the push may go' });
    // A call that names its folders reads no trailer: nothing of them in its last line.
    expect(closingOf(green, equal, false)).toEqual({ ok: true, last: 'PASS: the push may go' });
  });
});
