// Which main a tree holds, for the head of a table ("The tree holds main ..."): the lead's word of Dec 9,
// 2026, 2:26 PM MT, "mend the heads word in your next sha of bots/ so that it names by sha the main it
// measured, your pick how".
//
// THE FAULT (MEASURED Dec 9, 2026, in a clone that fetches by full sha alone, as the disk rule has every clone
// do): the head read the merge base of HEAD with the clone's own `origin/main` ref and printed its first eight
// letters. A fetch by sha never moves that ref, so the head named a main four landings old (82bb6099) while
// the tree held 988badfc.
//
// PICK (no line of the plan; the lead's word leaves the how to me): the main a tree holds is the newer of two
// commits under HEAD: the merge base of HEAD with the clone's `origin/main` ref, as before, and the newest
// commit under HEAD whose message opens a line as main's own landings do (`LANDING`: every commit of main's
// first line of parents is one, MEASURED on main 988badfc for the rounds T54 to T61). A stale ref is mended by
// the second, a landing worded another way by the first; where both fail git has said nothing true of main and
// the head says nothing. It is printed whole, forty letters. To undo: read the merge base alone.
//
// A SECOND FAULT AND ITS CURE (the lead's word RB15 of Dec 10, 2026, 8:51 PM MT, "YES to the cure of
// bots/main-held.ts in your next sha"). MEASURED Dec 10, 2026: the fourth landing moved main to caf5e0f3, a
// commit of the trial line taken as it stood, whose message opens with no landing's words; in a clone whose
// ref stood landings behind, both commits above were old and the head named 57b00891 for a tree that held
// caf5e0f3. And a head that main has since taken in has itself for its merge base with main: with the ref
// at caf5e0f3 the merge base of a9866152 is a9866152, a commit of my own line, and the head of a table ridden
// on it would have named that where the tree held main 57b00891.
// PICK (no line of PLAN.md; the same word leaves the how to me): the main a tree holds is the newest commit
// of main's FIRST LINE OF PARENTS that lies under HEAD (heldOn: git counts the commits of that line that do
// not lie under HEAD, and the next one down the line is held), and main's tip is read from two places: the
// remote itself, asked for its ref (FAR; no object is fetched, and its answer counts only where the clone
// holds that commit already), and the clone's own ref as before. Of the commits so found and the newest
// landing by its words, the newest is named. Where git says nothing to a new question (an old git, no net,
// a clone that does not hold main's tip) the answer is the one the two commits above gave. To undo: drop
// byFar and heldOn from mainHeld.
//
// The words about it stay as they were ("The tree holds main <sha>; the last commit of each module: ..."), so
// the gate's comparison of a made table with the committed one, commits apart (bots/command.ts, comparable),
// reads the line as it did.

/** The words a landing on main opens its message with, as `git log --grep` reads them. Words of the lead's commits, no number of the game. */
export const LANDING = '^Land round .* on main: merge ';

/** The clone's own name for main's tip, which a fetch by sha never moves. */
export const REF = 'origin/main';

/**
 * The words that ask the remote where main stands: its answer is main's sha and the ref's name. No object is
 * fetched by it. The caller's git bounds its own wait (bots/run.mjs, GIT_WAIT_MS), and says '' with no net.
 */
export const FAR = ['ls-remote', 'origin', 'refs/heads/main'] as const;

/**
 * The words before a question that must not fetch what the clone lacks: a clone that fetches by sha may lack
 * main's tip, and git would fetch a commit it is asked about with its whole line under it (the disk rule of
 * the build: nothing is fetched but by a full sha, by hand). A git too old to know the word says ''.
 */
export const HELD_ALONE = '--no-lazy-fetch';

/** One word of git for these arguments; '' when git does not say. */
export type GitWord = (...words: string[]) => string;

/**
 * The newest commit of the first line of parents of `tip` that lies under HEAD; `base` where git does not
 * say. Git counts the commits of that line that do not lie under HEAD (every one of them stands over every
 * one that does, for what lies under a commit under HEAD lies under HEAD), and the commit that many first
 * parents down from the tip is the one held: the tip itself where the count is none. The count is git's own
 * word and is handed back to git as it came.
 */
export function heldOn(git: GitWord, tip: string, base: string): string {
  const over = git(HELD_ALONE, 'rev-list', '--first-parent', '--count', tip, '^HEAD');
  if (!/^[0-9]+$/.test(over)) return base;
  const held = git(HELD_ALONE, 'rev-parse', '--verify', '-q', `${tip}~${over}^{commit}`);
  return held === '' ? base : held;
}

/** The newer of two commits under HEAD, by git's word; the one there is where the other is ''; the first where neither lies under the other. */
function newer(git: GitWord, a: string, b: string): string {
  if (a === '' || a === b) return b;
  if (b === '') return a;
  // Both lie under HEAD. Where one lies under the other their merge base is the older, and the main held is the newer.
  return git('merge-base', a, b) === a ? b : a;
}

/** The main this tree holds, by its whole sha; '' when git says none. */
export function mainHeld(git: GitWord): string {
  const refBase = git('merge-base', 'HEAD', REF);
  const byRef = refBase === '' ? '' : heldOn(git, REF, refBase);
  const byLanding = git('log', '-1', '--format=%H', `--grep=${LANDING}`, 'HEAD');
  const near = newer(git, byRef, byLanding);
  // The remote's word: main's tip by its whole sha, where the clone holds that commit already.
  const said = git(...FAR).split(/\s+/)[0] ?? '';
  const tip = /^[0-9a-f]+$/.test(said) ? said : '';
  const farBase = tip === '' ? '' : git(HELD_ALONE, 'merge-base', 'HEAD', tip);
  const byFar = farBase === '' ? '' : heldOn(git, tip, farBase);
  return newer(git, byFar, near);
}

/** The head's line on the rules under the riders: the main held and the last commit of each module; '' when git names no main. */
export function rulesLine(git: GitWord, modules: readonly string[]): string {
  const main = mainHeld(git);
  if (main === '') return '';
  return `The tree holds main ${main}; the last commit of each module: ${modules.map((name) => `${name} ${git('log', '-1', '--format=%h', '--', `src/sim/${name}`)}`).join(', ')}.`;
}
