// The trailer check of the step before a push (row O2899; the lead's ruling by mail, Dec 10, 2026, 9:58 PM
// MT, tb194 (4): "the trailer check is typed against the full sha of main, read from GitHub by its one ref,
// and the line of the step before a push is yours to build: one head, a test with it").
//
// The fault it cures: the check as the standing order typed it, `git log origin/main..HEAD`, reads a ref of
// the clone. A seat that fetches main by its full sha (the disk order: "fetch it by its full sha") never
// moves that ref, so the check printed every commit since an old main, most of them another seat's
// (MEASURED Dec 10, 2026, 5:09 PM MT, on the tools' seat). Here main is asked of the remote by its one ref,
// and the commits read are those of the head over that sha.
//
// What it holds a commit to is rule 3 of the standing rules: "Every commit message ends with this trailer,
// once, as its last line", merge and revert commits too. Nothing here fetches an object: a main this clone
// does not hold is said with the one line that fetches it, and the call refuses.
//
// The walk of tests/tools/git-reads.test.ts reads no call in this file, since git is a hand given to it and
// the word is not written here in quotes: its one call of cat-file asks whether a COMMIT is held, with the
// bar on, and reads no blob. So it has no row in GIT_READERS (a row with no call read would be a red there).
//
// The words below are a tool's own; no number of the game stands here.

/** The trailer of rule 3, and where main is read. */
export const TRAILER = {
  key: 'Co-authored-by',
  value: 'Perplexity <noreply@perplexity.ai>',
  line: 'Co-authored-by: Perplexity <noreply@perplexity.ai>',
  remote: 'origin',
  ref: 'refs/heads/main',
  /** The most commits at fault one line names; the rest are counted. A working value of this tool. */
  most: 20,
};

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const SHA = /^[0-9a-f]{40}$/;

/**
 * The trailer in one commit message: how often its line stands, and whether it is the last line that holds
 * a word. @param {string} message @returns {{ times: number, last: boolean }}
 */
export function trailerOf(message) {
  const lines = String(message).split('\n').map((l) => l.trimEnd());
  const held = lines.filter((l) => l !== '');
  return { times: lines.filter((l) => l === TRAILER.line).length, last: held.at(-1) === TRAILER.line };
}

/**
 * The full sha of main, from what `git ls-remote <remote> <ref>` printed: one line, a full sha, the ref.
 * @param {string} text @returns {{ sha?: string, fault?: string }}
 */
export function mainOf(text) {
  const lines = String(text).split('\n').filter((l) => l.trim() !== '');
  if (lines.length === 0) return { fault: `${TRAILER.remote} answered no line for ${TRAILER.ref}` };
  if (lines.length > 1) return { fault: `${TRAILER.remote} answered ${lines.length} lines for the one ref ${TRAILER.ref}` };
  const [sha, ref] = lines[0].split(/\s+/);
  if (!SHA.test(sha ?? '') || ref !== TRAILER.ref) return { fault: `${TRAILER.remote} answered no full sha of ${TRAILER.ref} (${lines[0].trim().slice(0, 120)})` };
  return { sha };
}

/** The format `commitsOf` reads: a commit's full sha, a unit mark, its whole message, a record mark. */
export const LOG_FORMAT = '--format=%H%x1f%B%x1e';

/**
 * The commits of a log printed in LOG_FORMAT, newest first as git gives them.
 * @param {string} text @returns {{ sha: string, subject: string, times: number, last: boolean }[]}
 */
export function commitsOf(text) {
  return String(text).split('\x1e').map((record) => record.replace(/^\n+/, '')).filter((record) => record !== '').map((record) => {
    const at = record.indexOf('\x1f');
    const message = record.slice(at + 1);
    return { sha: record.slice(0, at), subject: message.split('\n')[0], ...trailerOf(message) };
  });
}

const whyOf = (c) => c.times === 0 ? 'no trailer' : c.times > 1 ? `the trailer ${c.times} times` : 'the trailer is not its last line';

/**
 * The line the step says and whether the push may go. Nothing is run here.
 * PICK (tb194 (4) names the check and where main is read; it does not say what a main that was not read
 * does to the step): what was not read refuses, as the data set does in tools/pre-push.mjs, since a line
 * that compared nothing is no leave to push. Easy to undo: the first return below.
 * @param {{ main?: string, commits?: { sha: string, subject: string, times: number, last: boolean }[], fault?: string }} m
 * @returns {{ ok: boolean, line: string, reason: string | null }}
 */
export function checkOf(m) {
  if (m.fault || !m.main || !m.commits) return { ok: false, line: `THE TRAILER NOT READ: ${m.fault ?? 'no main and no commit given'}`, reason: 'the trailers were not read' };
  const head = `the trailer: main ${m.main} (read from ${TRAILER.remote} by its one ref ${TRAILER.ref})`;
  if (m.commits.length === 0) return { ok: true, line: `${head}; no commit over it`, reason: null };
  const bad = m.commits.filter((c) => c.times !== 1 || !c.last);
  if (bad.length === 0) return { ok: true, line: `${head}; ${plural(m.commits.length, 'commit')} over it, each ends with the trailer once`, reason: null };
  const named = bad.slice(0, TRAILER.most).map((c) => `${c.sha.slice(0, 9)} "${c.subject}" (${whyOf(c)})`).join('; ');
  const more = bad.length > TRAILER.most ? ` and ${bad.length - TRAILER.most} more` : '';
  return {
    ok: false,
    line: `${head}; ${bad.length} of ${plural(m.commits.length, 'commit')} over it at fault: ${named}${more}`,
    reason: `the trailer is at fault in ${plural(bad.length, 'commit')}`,
  };
}

/**
 * Reads main from the remote, then the commits of the head over it, and judges them. Three calls of git:
 * one that asks the remote for its one ref (no object comes), one that asks whether this clone holds that
 * commit, one that reads the messages. The two that read objects carry GIT_NO_LAZY_FETCH=1, so a clone
 * that lacks an object says so and fetches nothing.
 * @param {(args: string[], env?: Record<string, string>) => { status: number | null, stdout: string, stderr: string }} git
 * @returns {{ ok: boolean, line: string, reason: string | null }}
 */
export function readTrailers(git) {
  const bar = { GIT_NO_LAZY_FETCH: '1' };
  const saidOf = (r) => { const first = String(r.stderr ?? '').split('\n').find((l) => l.trim() !== ''); return first ? ` (${first.trim().slice(0, 200)})` : ''; };
  const asked = git(['ls-remote', TRAILER.remote, TRAILER.ref]);
  if (asked.status !== 0) return checkOf({ fault: `git ls-remote ${TRAILER.remote} ${TRAILER.ref} ended with exit code ${asked.status}${saidOf(asked)}` });
  const main = mainOf(asked.stdout);
  if (!main.sha) return checkOf({ fault: main.fault });
  if (git(['cat-file', '-e', `${main.sha}^{commit}`], bar).status !== 0) {
    return checkOf({ fault: `this clone does not hold main ${main.sha}: fetch it by its full sha (git fetch ${TRAILER.remote} ${main.sha})` });
  }
  const log = git(['log', LOG_FORMAT, `${main.sha}..HEAD`], bar);
  if (log.status !== 0) return checkOf({ fault: `git log ${main.sha}..HEAD ended with exit code ${log.status}${saidOf(log)}` });
  return checkOf({ main: main.sha, commits: commitsOf(log.stdout) });
}
