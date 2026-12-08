// What the data offers, and which of it a file of the game takes.
//
// The typed modules of src/data/ are the doors of the data: every export of theirs is an offer (a reader such as
// `bossTimesS(level)`, a table, a type), and every view of src/data/views.json is a part of the plan made ready
// to read. An offer that no file of the game takes is a part of the plan that is in the data and may reach no
// player. This reader says, for each export and for each view, the FIRST of these ways it is taken:
//   game     a file of the game's code imports it from the data (a view: a file names it after the data's own
//            `views`, or imports an export that reaches it);
//   through  no file of the game imports it, but an export the game imports names it (an export only);
//   outside  only a file outside the game imports it: a test, a tool, a bot, a script of the data;
//   none     no file imports it.
// It is a reading of the files' letters and nothing more. "Taken" is an import, not a use: whether the game then
// does rightly by it is not said here. "Not taken" is not always "not in the game": a builder may read the same
// line of the plan by a way of his own (a card's words by a pattern, a setting by its name), and the list cannot
// see that; it is read by hand, with its file and line. A COMMENT IS NO READER: every file is read without its
// comments (pipeline/lib/nocomment.mjs). No name of the game is typed here.
import path from 'node:path';
import { withoutComments } from './nocomment.mjs';

export const TAKEN = Object.freeze({ game: 'game', through: 'through', outside: 'outside', none: 'none' });

const IMPORT = /\bimport\s+(type\s+)?(?:\*\s*as\s+([A-Za-z_$][\w$]*)|([A-Za-z_$][\w$]*)?\s*,?\s*(?:\{([^}]*)\})?)\s*from\s*(['"])([^'"]+)\5/g;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A name that begins where no word and no dot of a part stands before it (three dots spread a value: no part's dot).
const FREE = '(?<![\\w$])(?<!(?<!\\.)\\.)';
const ident = (name) => new RegExp(`${FREE}${esc(name)}(?![\\w$])`);
const bare = (text) => { const r = withoutComments(text); return r.told ? r.text : text; };

/**
 * The imports of a file that come from the data: each name as the data gives it (`default` for a file taken
 * whole, `*` for everything under one name), the name the file gives it, whether it is a type alone, and the
 * place the path leads to. The text is read as it is given (the caller takes the comments out).
 */
export function importsOf(file, text, dataDir) {
  const out = [];
  for (const m of text.matchAll(IMPORT)) {
    const [, typeAll, star, def, named, , spec] = m;
    if (!spec.startsWith('.')) continue;
    const from = path.posix.normalize(path.posix.join(path.posix.dirname(file), spec));
    if (from !== dataDir && !from.startsWith(`${dataDir}/`)) continue;
    if (star) { out.push({ name: '*', as: star, typeOnly: Boolean(typeAll), from }); continue; }
    if (def) out.push({ name: 'default', as: def, typeOnly: Boolean(typeAll), from });
    for (const part of (named ?? '').split(',')) {
      const p = /^\s*(type\s+)?([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?\s*$/.exec(part);
      if (p) out.push({ name: p[2], as: p[3] ?? p[2], typeOnly: Boolean(typeAll || p[1]), from });
    }
  }
  return out;
}

const OTHER_DOOR = /\bexport\s+(?:type\s+)?(?:\*(?:\s*as\s+[\w$]+)?|\{[^}]*\})\s*from\s*(['"])([^'"]+)\1|\b(?:import|require)\s*\(\s*(['"])([^'"]+)\3\s*\)/g;
const DECL = /^(export\s+)?(?:declare\s+)?(?:async\s+)?(function|const|let|type|interface|class|enum)\s+([A-Za-z_$][\w$]*)/;
const VALUE = new Set(['function', 'const', 'let', 'class', 'enum']);

/**
 * What a module offers: each declaration that begins at the start of a line, in the file's order, with its kind,
 * whether it is exported, and its own lines (up to the next declaration), comments taken out.
 */
export function offersOf(text) {
  const lines = bare(text).split('\n'), out = [];
  let open = null;
  for (const line of lines) {
    const m = DECL.exec(line);
    if (m) { open = { name: m[3], kind: m[2], exported: Boolean(m[1]), body: '' }; out.push(open); }
    else if (/^import\b/.test(line)) open = null;
    if (open) open.body += `${line}\n`;
  }
  return out;
}

/**
 * For each declaration, the declarations of the list its lines name, itself left out. A type names types alone:
 * the name of a part in a type's lines is no reader of a value of that name.
 */
function namedBy(decls) {
  const tests = decls.map((d) => ident(d.name));
  return decls.map((d) => decls.filter((o, i) => o !== d && (VALUE.has(d.kind) || !VALUE.has(o.kind)) && tests[i].test(d.body)));
}

/**
 * The views each declaration reaches. A declaration that holds a value reaches a view when its lines name it
 * after the data's own name of the views (`views.<view>`, `views['<view>']`), or hand its quoted name on in a
 * call (`rowOf('<view>', n)`), or name a declaration of a value that reaches it. A type reaches none.
 * @returns Map(name -> Set(view)), in the order of the declarations
 */
export function viewsReached(decls, viewNames, viewsName) {
  const direct = decls.map((d) => new Set(!VALUE.has(d.kind) ? [] : viewNames.filter((v) =>
    new RegExp(`${FREE}${esc(viewsName)}\\s*(?:\\.\\s*${esc(v)}(?![\\w$])|\\[\\s*['"]${esc(v)}['"]\\s*\\])`).test(d.body)
    || new RegExp(`[(,]\\s*['"]${esc(v)}['"]\\s*[,)]`).test(d.body))));
  const named = namedBy(decls);
  for (let moved = true; moved;) {
    moved = false;
    decls.forEach((d, i) => {
      if (!VALUE.has(d.kind)) return;
      for (const o of named[i]) {
        if (!VALUE.has(o.kind)) continue;
        for (const v of direct[decls.indexOf(o)]) if (!direct[i].has(v)) { direct[i].add(v); moved = true; }
      }
    });
  }
  return new Map(decls.map((d, i) => [d.name, direct[i]]));
}

/**
 * How each export of the data's modules and each view is taken.
 * @param modules [{ path, text }] the typed modules of the data
 * @param game [{ path, text }] the files of the game's code (not of the data, no test)
 * @param outside [{ path, text }] the code outside the game: tests, tools, bots, the scripts of the data
 * @param views the names of the views
 * @param dataDir the folder of the data, as the paths of the files write it
 * @param viewsName the export under which the data gives the views whole
 * @returns { exports: { name: { kind, module, how, typeOnly, game, through, outside } },
 *            views: { name: { how, whole, by, offers, outside } },
 *            files: { path of a file of the data taken whole: [files of the game] },
 *            wholeViews: the files of the game that take the views whole and name none of them after it,
 *            everything: the files of the game that take a module whole under one name }
 */
export function howTaken({ modules, game, outside, views, dataDir, viewsName }) {
  const decls = modules.flatMap((m) => offersOf(m.text).map((d) => ({ ...d, module: m.path })));
  const offered = decls.filter((d) => d.exported);
  const named = namedBy(decls), reach = viewsReached(decls, views, viewsName);
  // every declaration a declaration names, directly or through another
  const all = decls.map((_, i) => { const seen = new Set(); const walk = (k) => { for (const o of named[k]) { const j = decls.indexOf(o); if (!seen.has(j)) { seen.add(j); walk(j); } } }; walk(i); return seen; });

  const read = (files) => files.map((f) => { const text = bare(f.text); return { path: f.path, text, imports: importsOf(f.path, text, dataDir) }; });
  const gameRead = read(game), outsideRead = read(outside);
  const takers = (files, name) => files.filter((f) => f.imports.some((i) => i.name === name && !/\.json$/.test(i.from)));
  const exports = {}, files = {}, everything = [];
  for (const f of gameRead) for (const i of f.imports) {
    if (/\.json$/.test(i.from)) (files[i.from] ??= []).push(f.path);
    else if (i.name === '*' && !everything.includes(f.path)) everything.push(f.path);
  }
  const taken = new Set();
  for (const d of offered) {
    const g = takers(gameRead, d.name);
    if (g.length) taken.add(d.name);
    exports[d.name] = {
      kind: d.kind, module: d.module, how: TAKEN.none, game: g.map((f) => f.path), through: [],
      typeOnly: g.length > 0 && g.every((f) => f.imports.filter((i) => i.name === d.name).every((i) => i.typeOnly)),
      outside: takers(outsideRead, d.name).map((f) => f.path),
    };
  }
  for (const d of offered) {
    const e = exports[d.name], at = decls.indexOf(d);
    if (!e.game.length) e.through = offered.filter((o) => taken.has(o.name) && all[decls.indexOf(o)].has(at)).map((o) => o.name);
    e.how = e.game.length ? TAKEN.game : e.through.length ? TAKEN.through : e.outside.length ? TAKEN.outside : TAKEN.none;
  }

  // the views: named after the name a file gives the views whole, or reached by an export the file takes
  const after = (f, v) => f.imports.filter((i) => i.name === viewsName && !/\.json$/.test(i.from) && !i.typeOnly)
    .some((i) => new RegExp(`${FREE}${esc(i.as)}\\s*(?:\\.\\s*${esc(v)}(?![\\w$])|\\[\\s*['"]${esc(v)}['"]\\s*\\])`).test(f.text));
  const valueTakers = (files, name) => files.filter((f) => f.imports.some((i) => i.name === name && !i.typeOnly && !/\.json$/.test(i.from)));
  const outViews = {};
  for (const v of views) {
    const offers = offered.filter((d) => d.name !== viewsName && reach.get(d.name)?.has(v)).map((d) => d.name);
    const whole = gameRead.filter((f) => after(f, v)).map((f) => f.path);
    const by = offers.filter((n) => valueTakers(gameRead, n).length > 0);
    const out = [...new Set([...outsideRead.filter((f) => after(f, v)).map((f) => f.path), ...offers.flatMap((n) => valueTakers(outsideRead, n).map((f) => f.path))])];
    outViews[v] = { how: whole.length || by.length ? TAKEN.game : out.length ? TAKEN.outside : TAKEN.none, whole, by, offers, outside: out };
  }
  // a file that takes the views whole and hands the name on as a value (before a bracket's end, a comma, a
  // semicolon, the word "as", or an index that is no quoted name): what it reads of them the list cannot see
  const wholeViews = gameRead.filter((f) => f.imports.some((i) => {
    if (i.name !== viewsName || i.typeOnly || /\.json$/.test(i.from)) return false;
    const rest = f.text.replace(IMPORT, '');
    return new RegExp(`${FREE}${esc(i.as)}(?![\\w$])(?:\\s*[),;\\]}]|\\s+as\\b|\\s*\\[(?!\\s*['"]))`).test(rest);
  })).map((f) => f.path);
  // a file that hands the data on (`export ... from`) or asks for it while it runs (`import(...)`, `require(...)`):
  // the reader follows neither, so the file is told
  const inData = (f, spec) => { if (!spec.startsWith('.')) return false; const to = path.posix.normalize(path.posix.join(path.posix.dirname(f.path), spec)); return to === dataDir || to.startsWith(`${dataDir}/`); };
  const otherDoors = gameRead.filter((f) => [...f.text.matchAll(OTHER_DOOR)].some((m) => inData(f, m[2] ?? m[4]))).map((f) => f.path);
  return { exports, views: outViews, files, wholeViews, everything, otherDoors };
}

/**
 * The second doors: an export that holds a value, that no file of the game takes (a file outside alone, or none),
 * and whose views the game all takes otherwise, by another export or by the view's name after the views. One row
 * for each view of each such export, in the order of the names given: by which exports the game takes the view,
 * in which files it reads it by name, and the code outside the game that takes the export. An export that gives
 * a view no file of the game takes is no second door (the view's own row speaks for it), nor one of no view.
 * @param {ReturnType<typeof howTaken>} r
 * @param {string[]} names the exports that hold a value
 */
export function secondDoors(r, names) {
  const viewNames = Object.keys(r.views);
  const takenByGame = (v) => r.views[v].how === TAKEN.game;
  const rows = [];
  for (const name of names) {
    const e = r.exports[name];
    if (e === undefined || (e.how !== TAKEN.outside && e.how !== TAKEN.none)) continue;
    const gives = viewNames.filter((v) => r.views[v].offers.includes(name));
    if (gives.length === 0 || !gives.every(takenByGame)) continue;
    for (const view of gives) rows.push({ name, view, by: [...r.views[view].by], whole: [...r.views[view].whole], outside: [...e.outside] });
  }
  return rows;
}
