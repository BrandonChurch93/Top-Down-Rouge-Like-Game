// The screens of live play, for the node checks of tests/doorways/ that play the built page: the HUD and each
// screen that is the HUD with a thing of its own over it (src/ui/flow.ts, `LIVE_SCREENS`: "The rider is steered
// on them and Pause is theirs"). A node file cannot import that TypeScript file, so the list is read from its
// text by the list's own name; no id is typed here. tests/doorways/live-screens.test.ts holds the reading to
// the list itself.
import { readFileSync } from 'node:fs';
import { at } from '../../tools/lib.mjs';

/** The file that holds the list, and the list's name in it. */
export const LIVE_FILE = 'src/ui/flow.ts';
export const LIVE_NAME = 'LIVE_SCREENS';

/** The ids of the list named `LIVE_NAME` in a TypeScript text; a throw where the list is not there whole. */
export function readLive(text) {
  const found = new RegExp(`export const ${LIVE_NAME}\\b[^=\\n]*=\\s*\\[([^\\]]*)\\]`).exec(text);
  if (!found) throw new Error(`${LIVE_NAME} is not declared as a list in ${LIVE_FILE}: the played checks cannot tell a live ride.`);
  const parts = found[1].split(',').map((p) => p.trim()).filter((p) => p !== '');
  const ids = parts.map((p) => /^'([a-z0-9_]+)'$/.exec(p)?.[1] ?? null);
  if (ids.length === 0 || ids.includes(null)) throw new Error(`${LIVE_NAME} of ${LIVE_FILE} is not a list of plain ids (${found[1].trim() || 'empty'}): the played checks cannot tell a live ride.`);
  return ids;
}

/** The screens of live play, as the game's own file lists them. */
export const liveScreens = () => readLive(readFileSync(at(LIVE_FILE), 'utf8'));
