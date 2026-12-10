// The settings a file of the game names and no test names: no test would see one move (row O1950 of the list
// of what is owed; the keeper's pick of Dec 9, 2026, 3:12 PM MT).
//
// A reading of letters, by the same reader as the three other lists (pipeline/lib/wordsunread.mjs, howNamed):
//   in the game   the name stands whole in a file of the game's code (read without its comments) or in a file
//                 the game carries (a layout, a table), outside src/data;
//   in a test     how the files of the tests name it, by the first way that holds: whole (code, carried), by
//                 its two parts, by a template with a hole, by its three pieces; or by none.
// A setting named in the game and by NO way in a test is listed as not asked. One a test reaches only by a way
// with a hole (parts, template, pieces) is listed apart: the test may ask it, the letters do not say.
// WHAT IT CANNOT SEE: a test that reaches a setting through a table, a view or a ride without its name (then
// the setting is listed though a test would see it move), and a test that names a setting and asks nothing of
// it (then it is not listed). A comment is no reader, in the game and in a test alike. No name is typed here.
import { HOW, howNamed, standsAsName } from './wordsunread.mjs';
import { HAS_COMMENTS, withoutComments } from './nocomment.mjs';

/** The ways a test names a setting whole. */
export const WHOLE = Object.freeze([HOW.code, HOW.carried]);
/** The ways a test may reach a setting without its whole name. */
export const BY_A_HOLE = Object.freeze([HOW.parts, HOW.template, HOW.pieces]);

/** The folder a file of the game is listed under: its first `depth` parts, or the file itself where it lies higher. */
export const folderOf = (p, depth = 3) => { const parts = p.split('/'); return parts.length > depth ? parts.slice(0, depth).join('/') : p; };

/**
 * @param {string[]} names the names of the settings
 * @param {{path: string, text: string, kind: 'code' | 'carried'}[]} game the files of the game, outside the data
 * @param {{path: string, text: string, kind: 'code' | 'carried'}[]} tests the files of the tests
 * @returns {{inGame: string[], notAsked: {name: string, folders: string[], files: string[]}[], byAHole: {name: string, folders: string[], files: string[], how: string, where: string, by: string | null}[], asked: number}}
 */
export function settingsUntested(names, game, tests) {
  for (const f of [...game, ...tests]) if (f.kind !== 'code' && f.kind !== 'carried') throw new Error(`${f.path}: the kind "${f.kind}" is neither code nor carried`);
  const gameHow = howNamed(names, game), testHow = howNamed(names, tests);
  // every file of the game that names it whole, not the first three alone
  const bare = game.map((f) => { if (f.kind !== 'code' || !HAS_COMMENTS.test(f.path)) return f; const r = withoutComments(f.text); return r.told ? { ...f, text: r.text } : f; });
  const filesOf = (name) => bare.filter((f) => f.text.includes(name) && standsAsName(f.text, name)).map((f) => f.path).sort();
  const inGame = names.filter((n) => WHOLE.includes(gameHow[n].how));
  const notAsked = [], byAHole = [];
  let asked = 0;
  for (const name of inGame) {
    const t = testHow[name], files = filesOf(name), folders = [...new Set(files.map((p) => folderOf(p)))].sort();
    if (WHOLE.includes(t.how)) { asked++; continue; }
    if (BY_A_HOLE.includes(t.how)) { byAHole.push({ name, folders, files, how: t.how, where: t.where[0], by: t.by ?? null }); continue; }
    notAsked.push({ name, folders, files });
  }
  return { inGame, notAsked, byAHole, asked };
}
