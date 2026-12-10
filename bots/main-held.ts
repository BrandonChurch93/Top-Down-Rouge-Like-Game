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
// The words about it stay as they were ("The tree holds main <sha>; the last commit of each module: ..."), so
// the gate's comparison of a made table with the committed one, commits apart (bots/command.ts, comparable),
// reads the line as it did.

/** The words a landing on main opens its message with, as `git log --grep` reads them. Words of the lead's commits, no number of the game. */
export const LANDING = '^Land round .* on main: merge ';

/** One word of git for these arguments; '' when git does not say. */
export type GitWord = (...words: string[]) => string;

/** The main this tree holds, by its whole sha; '' when git says none. */
export function mainHeld(git: GitWord): string {
  const byRef = git('merge-base', 'HEAD', 'origin/main');
  const byLanding = git('log', '-1', '--format=%H', `--grep=${LANDING}`, 'HEAD');
  if (byRef === '' || byRef === byLanding) return byLanding;
  if (byLanding === '') return byRef;
  // Both lie under HEAD. Where one lies under the other their merge base is the older, and the main held is the newer.
  const older = git('merge-base', byRef, byLanding);
  return older === byRef ? byLanding : byRef;
}

/** The head's line on the rules under the riders: the main held and the last commit of each module; '' when git names no main. */
export function rulesLine(git: GitWord, modules: readonly string[]): string {
  const main = mainHeld(git);
  if (main === '') return '';
  return `The tree holds main ${main}; the last commit of each module: ${modules.map((name) => `${name} ${git('log', '-1', '--format=%h', '--', `src/sim/${name}`)}`).join(', ')}.`;
}
