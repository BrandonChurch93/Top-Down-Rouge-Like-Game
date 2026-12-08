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
//
// A COMMENT IS NO READER. A file of the game's code is read without its comments (pipeline/lib/nocomment.mjs), so
// a key or a setting that only a comment names takes the next way that holds, and the comment is told beside it
// (`comment`: the files of the code whose comments name it whole). A file whose marks do not close is read whole.
import { HAS_COMMENTS, withoutComments } from './nocomment.mjs';

export const HOW = Object.freeze({ code: 'code', carried: 'carried', pattern: 'pattern', parts: 'parts', template: 'template', pieces: 'pieces', data: 'data', record: 'record', none: 'none' });
const KINDS = ['code', 'carried', 'data'];
/**
 * The files as the two readers read them: a file of the game's code without its comments, its text as it is kept
 * beside it (`whole`); every other file as it is.
 */
function bare(files) {
  return files.map((f) => {
    if (f.kind !== 'code' || !HAS_COMMENTS.test(f.path)) return f;
    const r = withoutComments(f.text);
    return r.told ? { ...f, text: r.text, whole: f.text } : f;
  });
}
/** The files of the game's code whose marks do not close for the reader of comments: each is read whole, comments and all. */
export function notTold(files) {
  return files.filter((f) => f.kind === 'code' && HAS_COMMENTS.test(f.path) && !withoutComments(f.text).told).map((f) => f.path);
}
/** Beside a name the code does not name: the files of the code whose comments name it, up to three. */
function said(out, name, files, stands) {
  if (out[name].how === HOW.code) return;
  const where = files.filter((f) => f.whole !== undefined && f.whole.includes(name) && stands(f.whole, name)).map((f) => f.path);
  if (where.length) out[name].comment = where.slice(0, 3);
}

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
 * @returns {Record<string, { how: string, where: string[], by?: string, comment?: string[] }>} by key; `where` holds up to three paths;
 *   `comment` the files of the code whose comments name a key that no line of the code names
 */
export function howRead(keys, given, words = {}) {
  for (const f of given) if (!KINDS.includes(f.kind)) throw new Error(`${f.path}: the kind "${f.kind}" is none of ${KINDS.join(', ')}`);
  const files = bare(given);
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
  for (const key of keys) said(out, key, files, standsWhole);
  return out;
}

// ---- the settings ----
// A setting is read by its name. A name is named as an identifier is: `settings.name`, `settingNumber('name')`.
// A name of two parts (`card.field`) is often read by its parts: the card is asked for once and its field is read
// off it, so the two parts stand apart in one file. The ways, first that holds:
//   code     the name stands in a file of the game's code;
//   carried  the name stands in a file the game carries;
//   parts    (a name of two parts or more) its first part and the rest both stand in one file of the game's code;
//   template the name fits a template with a hole of a file of the game's code (`up_${kind}`, `${name}_evolved`):
//            the letters before the first hole and after the last, three or more together with an underscore or
//            a dot at a hole, and the name longer; of the templates it fits, the one with the most letters;
//   pieces   (a name of three pieces or more between underscores, `w_bell_damage`) its start, a middle run of its
//            pieces and the whole rest all three stand quoted in one file of the game's code (`prefix: 'w'`,
//            `key: 'bell'` ... `row(f, 'damage')`): a row read by a start, a key and a stat that the code joins;
//   data     the name stands only in a file of the data beside the settings that is a view of the game (a view, a
//            card, a weapon's row);
//   record   (only when the caller says which files are the plan's record) the name stands only in the record: a
//            list of names, a table of the plan copied whole;
//   none     no file names it.

/** Whether the name stands in the text with no letter of a name and no hole of a template touching it. A dot may stand before or after. */
export function standsAsName(text, name) {
  for (let at = text.indexOf(name); at !== -1; at = text.indexOf(name, at + 1)) {
    const before = text[at - 1] ?? '', after = text[at + name.length] ?? '';
    if (PART.test(before) || PART.test(after)) continue;
    if (before === '}' || (after === '$' && text[at + name.length + 1] === '{')) continue; // a hole of a template touches it: a piece of a longer name
    return true;
  }
  return false;
}

/** The templates of a file: a name in backticks with one hole or more, its letters before the first hole and after the last. */
export function templatesOf(text) {
  const found = [];
  for (const m of text.matchAll(/`([A-Za-z0-9_.]*)\$\{[^`]*\}([A-Za-z0-9_.]*)`/g)) {
    const [, start, end] = m;
    const between = m[0].slice(1 + start.length, m[0].length - 1 - end.length);
    if (!/^(\$\{[^{}`]*\}|[A-Za-z0-9_.])+$/.test(between)) continue; // words with spaces between the holes: a sentence, no name
    if ((start + end).length < 3) continue;
    if (!/[_.]$/.test(start) && !/^[_.]/.test(end)) continue; // `snare${n}`: a made name with a number, no name of the plan with a hole
    if (!found.some((p) => p.start === start && p.end === end)) found.push({ start, end });
  }
  return found;
}

/** The splits of a name of three pieces or more: its start (the head), a middle run of pieces (the key) and the whole rest (the stat). */
function splitsOf(name) {
  const pieces = name.split('_'), out = [];
  for (let from = 1; from < pieces.length - 1; from += 1) {
    for (let to = from + 1; to < pieces.length; to += 1) out.push({ head: pieces.slice(0, from).join('_'), key: pieces.slice(from, to).join('_'), stat: pieces.slice(to).join('_') });
  }
  return out.filter((s) => s.head !== '' && s.key !== '' && s.stat !== '');
}
const quoted = (text, word) => text.includes(`'${word}'`) || text.includes(`"${word}"`);

/**
 * @param names the names of the settings
 * @param files [{ path, text, kind }], kind one of code, carried, data
 * @param record given, says of a path of the data whether it is the plan's record and no view of the game
 * @returns {Record<string, { how: string, where: string[], by?: string, comment?: string[] }>} by name; `where` holds up to three paths;
 *   `comment` the files of the code whose comments name a setting that no line of the code names
 */
export function howNamed(names, given, { record } = {}) {
  for (const f of given) if (!KINDS.includes(f.kind)) throw new Error(`${f.path}: the kind "${f.kind}" is none of ${KINDS.join(', ')}`);
  const files = bare(given);
  const of = (kind) => files.filter((f) => f.kind === kind);
  const stands = (name, list) => list.filter((f) => f.text.includes(name) && standsAsName(f.text, name)).map((f) => f.path);
  const templates = of('code').map((f) => [f.path, templatesOf(f.text)]).filter(([, list]) => list.length);
  const out = {};
  for (const name of names) {
    let where = stands(name, of('code'));
    if (where.length) { out[name] = { how: HOW.code, where: where.slice(0, 3) }; continue; }
    where = stands(name, of('carried'));
    if (where.length) { out[name] = { how: HOW.carried, where: where.slice(0, 3) }; continue; }
    const dot = name.indexOf('.');
    if (dot > 0) {
      const head = name.slice(0, dot), rest = name.slice(dot + 1);
      where = of('code').filter((f) => f.text.includes(rest) && standsAsName(f.text, rest) && standsAsName(f.text, head)).map((f) => f.path);
      if (where.length) { out[name] = { how: HOW.parts, where: where.slice(0, 3) }; continue; }
    }
    let fit;
    for (const [p, list] of templates) for (const x of list) if (fitsPattern(name, x) && (!fit || x.start.length + x.end.length > fit[1].start.length + fit[1].end.length)) fit = [p, x];
    if (fit) { out[name] = { how: HOW.template, where: [fit[0]], by: shown(fit[1]) }; continue; }
    let by;
    for (const s of splitsOf(name)) {
      const f = of('code').find((x) => quoted(x.text, s.key) && quoted(x.text, s.stat) && quoted(x.text, s.head));
      if (f) { by = { how: HOW.pieces, where: [f.path], by: `'${s.head}', '${s.key}' and '${s.stat}'` }; break; }
    }
    if (by) { out[name] = by; continue; }
    where = stands(name, of('data'));
    const views = record ? where.filter((p) => !record(p)) : where;
    if (views.length) { out[name] = { how: HOW.data, where: views.slice(0, 3) }; continue; }
    if (where.length) { out[name] = { how: HOW.record, where: where.slice(0, 3) }; continue; }
    out[name] = { how: HOW.none, where: [] };
  }
  for (const name of names) said(out, name, files, standsAsName);
  return out;
}

// ---- the tree ----
const CODE_FILE = /\.(ts|mjs|js|html|css)$/, CARRIED_FILE = /\.(json|tsv)$/, TEST_FILE = /\.test\.(ts|mjs|js)$/;
const NOTE_OF_NO_READER = /no build made today reads this file/;

/**
 * The files under src/ of a tree (or under the roots named), each with its kind: under src/data/ a file of the
 * data, elsewhere code or carried by its ending. Not read: the tests (unless asked for), the paths and folders
 * named, a file over the most bytes, and a carried file whose own note says no build reads it. What was left
 * is told.
 * @param io { readdir(rel) -> [{ name, dir }], read(rel) -> string, size(rel) -> number }
 */
export function readTree(io, { roots = ['src'], tests = false, notRead = [], notReadUnder = [], mostBytes = 8_000_000 } = {}) {
  const files = [], left = [];
  const walk = (rel) => {
    for (const e of io.readdir(rel)) {
      const p = `${rel}/${e.name}`;
      if (e.dir) { if (e.name !== 'node_modules') walk(p); continue; }
      if (notRead.includes(p) || notReadUnder.some((d) => p.startsWith(d)) || (!tests && TEST_FILE.test(p))) continue;
      const known = CODE_FILE.test(p) || CARRIED_FILE.test(p);
      const kind = !known ? undefined : p.startsWith('src/data/') ? 'data' : CODE_FILE.test(p) ? 'code' : 'carried';
      if (kind === undefined) continue;
      if (io.size(p) > mostBytes) { left.push(`${p} (over ${mostBytes} bytes)`); continue; }
      const text = io.read(p);
      if (kind === 'carried' && NOTE_OF_NO_READER.test(text.slice(0, 600))) { left.push(`${p} (its own note: no build reads it)`); continue; }
      files.push({ path: p, text, kind });
    }
  };
  for (const root of roots) walk(root);
  return { files, left };
}
