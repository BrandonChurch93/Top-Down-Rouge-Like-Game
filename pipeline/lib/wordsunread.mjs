// Which keys of the text no file of the game names, and how each of the others is named.
//
// A key of src/data/text.json is a line of words the plan gives. A screen shows it when some file of the game
// reads it. This reader says, for each key, the FIRST of these ways a file names it:
//   code     the key stands whole in a file of the game's code;
//   carried  the key stands whole in a file the game carries (a layout, a table);
//   pattern  no file holds the key whole, but a file of the game's code holds a start (a literal that ends with a
//            dot) or a template with a hole that the key fits;
//   data     the key is named, whole or by a pattern, only in a file of the data beside the text (a view, a card),
//            or its words (two words or more) stand in such a file: the data carries it on, and whether a screen
//            then shows it is not said here;
//   none     no file names it.
// It is a reading of the files' letters and nothing more: "named" is not "shown on a screen", and a key built in
// a way no pattern here sees is listed under none though it is read. The list is for a person to order from.

export const HOW = Object.freeze({ code: 'code', carried: 'carried', pattern: 'pattern', data: 'data', none: 'none' });
const KINDS = ['code', 'carried', 'data'];
/** A letter that can stand in a part of a key. */
const PART = /[A-Za-z0-9_]/;

/** Whether the key stands whole in the text: not the start, the middle or the end of a longer key. */
export function standsWhole(text, key) {
  for (let at = text.indexOf(key); at !== -1; at = text.indexOf(key, at + 1)) {
    const before = text[at - 1] ?? '', after = text[at + key.length] ?? '', next = text[at + key.length + 1] ?? '';
    if (PART.test(before) || before === '.') continue;
    if (PART.test(after)) continue;
    if (after === '.' && PART.test(next)) continue;
    return true;
  }
  return false;
}

/**
 * The patterns of a file: a quoted literal that ends with a dot (a start to which a name is added), and a template
 * with one hole or more (its letters before the first hole and after the last). A start of one part alone is kept
 * only when an end stands with it.
 */
export function patternsOf(text) {
  const found = [];
  const add = (start, end) => {
    if (start.split('.').length < 3 && end === '') return;
    if (!found.some((p) => p.start === start && p.end === end)) found.push({ start, end });
  };
  const START = '[a-z][a-z0-9_]*(?:\\.[a-z0-9_]+)*\\.';
  // a literal in single or double quotes that ends with a dot
  for (const m of text.matchAll(new RegExp(`(['"])(${START})\\1`, 'g'))) add(m[2], '');
  // a template: letters, a hole, then holes and letters, then the closing mark
  for (const m of text.matchAll(new RegExp('`(' + START + ')\\$\\{[^`]*?\\}((?:\\.[a-z0-9_]+)*)`', 'g'))) add(m[1], m[2]);
  return found;
}

const fitsPattern = (key, p) => key.length > p.start.length + p.end.length && key.startsWith(p.start) && key.endsWith(p.end);
const shown = (p) => `${p.start}<...>${p.end}`;

/**
 * @param keys the keys of the text
 * @param files [{ path, text, kind }], kind one of code, carried, data
 * @param words the words of each key, by key; given, a key whose words stand in a file of the data is carried on
 * @returns {Record<string, { how: string, where: string[], by?: string }>} by key; `where` holds up to three paths
 */
export function howRead(keys, files, words = {}) {
  for (const f of files) if (!KINDS.includes(f.kind)) throw new Error(`${f.path}: the kind "${f.kind}" is none of ${KINDS.join(', ')}`);
  const of = (kind) => files.filter((f) => f.kind === kind);
  const patterns = new Map(files.filter((f) => f.kind !== 'carried').map((f) => [f.path, patternsOf(f.text)]));
  const whole = (key, list) => list.filter((f) => f.text.includes(key) && standsWhole(f.text, key)).map((f) => f.path);
  const byPattern = (key, list) => {
    for (const f of list) { const p = patterns.get(f.path).find((x) => fitsPattern(key, x)); if (p) return { where: [f.path], by: shown(p) }; }
    return undefined;
  };
  const out = {};
  for (const key of keys) {
    let where = whole(key, of('code'));
    if (where.length) { out[key] = { how: HOW.code, where: where.slice(0, 3) }; continue; }
    where = whole(key, of('carried'));
    if (where.length) { out[key] = { how: HOW.carried, where: where.slice(0, 3) }; continue; }
    let p = byPattern(key, of('code'));
    if (p) { out[key] = { how: HOW.pattern, ...p }; continue; }
    where = whole(key, of('data'));
    if (where.length) { out[key] = { how: HOW.data, where: where.slice(0, 3) }; continue; }
    p = byPattern(key, of('data'));
    if (p) { out[key] = { how: HOW.data, ...p }; continue; }
    // its words in a file of the data, as a file of JSON writes them; one word alone proves nothing
    const w = words[key];
    if (typeof w === 'string' && /\S\s+\S/.test(w)) {
      const written = JSON.stringify(w).slice(1, -1);
      where = of('data').filter((f) => f.text.includes(written) || f.text.includes(w)).map((f) => f.path);
      if (where.length) { out[key] = { how: HOW.data, where: where.slice(0, 3), by: 'its words' }; continue; }
    }
    out[key] = { how: HOW.none, where: [] };
  }
  return out;
}
