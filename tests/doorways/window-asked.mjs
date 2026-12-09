// The windows a played check opens, by what was typed after its name (tests/doorways/window-asked.test.ts).
// No `--window=` asks for every window of the window rule (tools/lib.mjs `config().windows`); `--window=NAME`
// asks for that one alone. A name that is no window's, an empty name, the word with no `=NAME` after it, or the
// word typed twice is a FAULT: the check that reads it plays nothing and must end red, never green on an empty
// list (the kit builder's finding of Dec 7, 2026, 4:59 PM MT, on the stand-in check).

/** The word a window is asked by. */
export const WINDOW_WORD = '--window';

/**
 * @param {readonly string[]} argv what was typed after the check's name
 * @param {readonly (readonly [string, unknown])[]} windows the windows of the window rule, name and size
 * @returns {{ windows: (readonly [string, unknown])[], asked: string | null, fault: string | null }} the windows to
 *   play; `asked` the one name asked for (null: all); `fault` what is wrong with the asking (then `windows` is empty).
 */
export function windowsAsked(argv, windows) {
  const names = windows.map(([name]) => name);
  const there = `the windows are ${names.join(', ') || 'none'}`;
  const typed = argv.filter((a) => a === WINDOW_WORD || a.startsWith(`${WINDOW_WORD}=`));
  if (typed.length === 0) return { windows: [...windows], asked: null, fault: null };
  const refuse = (fault) => ({ windows: [], asked: null, fault });
  if (typed.length > 1) return refuse(`${WINDOW_WORD} is typed ${typed.length} times (${typed.join(' ')}): one window is asked for, or none; ${there}`);
  if (typed[0] === WINDOW_WORD) return refuse(`${WINDOW_WORD} stands with no name: it is written ${WINDOW_WORD}=NAME; ${there}`);
  const asked = typed[0].slice(WINDOW_WORD.length + 1);
  if (asked === '') return refuse(`${WINDOW_WORD}= names no window: it is written ${WINDOW_WORD}=NAME; ${there}`);
  const mine = windows.filter(([name]) => name === asked);
  if (mine.length === 0) return refuse(`${WINDOW_WORD}=${asked} names no window of the window rule, and nothing was played; ${there}`);
  return { windows: mine, asked, fault: null };
}
