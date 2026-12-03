// npm run marks: what each generated picture's own file says of its making, beside its row of ASSETS.md.
//
//   node tools/marks.mjs                 the pictures of this tree
//   node tools/marks.mjs --rev <commit>  the pictures and the ASSETS.md of a commit, read from git and not
//                                        checked out (a painter's branch before its merge)
//
// WHY (the lead's order of Dec 3, 2026, 1:15 AM MT; Partner's ruling of Dec 3, 2026, 1:11 AM MT, in ASSETS.md,
// "The model is named"): every kept generated picture's row says by which model it was made, and no take is
// made with the refused model or by the tool's default choice. The picture tool's PNG files carry a content
// credentials block that names the model (tools/lib/c2pa.mjs), so the file itself is asked.
//
// It reads every picture under assets-src/<part>/original/ and under references/working/: the ones a row of
// the table Pictures names, and the ones no row names (a take not kept), which are printed and held to the
// first rule alone. For each it prints: block or none, the model, the maker's service, the second of making.
// It fails, by name:
//   (1) a file with a block whose model is the refused maker's, or is not the one its row names (a row that
//       names no model names another than the file's);
//   (2) a kept original with no block and no line that says why, in its RECIPE.md or in its row;
//   and a file or a block it cannot read, and a file a row names that is not there: what it could not ask it
//   does not pass.
// It never writes a picture: it opens them to read, and writes one record, out/work/marks/marks.json.
// It checks no signature: a block is read for what it says.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOCK_CHUNK, markOf } from './lib/c2pa.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const MARKS = {
  ledger: 'ASSETS.md',
  pictures: 'Pictures',
  terms: 'Terms of the tools',
  record: 'out/work/marks/marks.json',
  // Where the tool's files are kept as they came (ASSETS.md, "The tool's file is kept as it comes").
  folders: [/^assets-src\/[^/]+\/original\//, /^references\/working\//],
  roots: ['assets-src', 'references/working'],
  picture: /\.(png|jpe?g|webp)$/i,
  recipe: 'RECIPE.md',
  // The line of ASSETS.md that names the refused model, and the words that say why a file has no block.
  refusedLine: /no take is made with `([^`]+)`/,
  noBlockWords: /no content credentials/i,
  noBlockSay: 'no content credentials',
  zone: 'America/Boise',
};

/** A model's name with every run of other signs as one `_`, in small letters: `gpt-image-2.6-flare` and `gpt_image_2_6_flare` are one name. */
export const norm = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

/** The cells of a table line; a `|` inside code marks is not a border. Null for a line that is no table line. */
export function cells(line) {
  const t = line.trim();
  if (!t.startsWith('|')) return null;
  const out = [];
  let cell = '';
  let code = false;
  for (const ch of t.slice(1)) {
    if (ch === '`') code = !code;
    if (ch === '|' && !code) { out.push(cell.trim()); cell = ''; } else cell += ch;
  }
  if (cell.trim() !== '') out.push(cell.trim());
  return out;
}

/** The words in code marks of a text, in their order. */
export const coded = (text) => [...String(text).matchAll(/`([^`]+)`/g)].map((m) => m[1]);

/**
 * The first table under a heading (`## <heading>`): its header and its rows, each with its line (from 1).
 * Null where the file has no such heading or no table under it.
 * @param {string} text
 * @param {string} heading
 */
export function tableOf(text, heading) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^#{1,6}\s/.test(l) && l.replace(/^#+\s*/, '').trim() === heading);
  if (start < 0) return null;
  let header = null;
  const rows = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^#{1,6}\s/.test(lines[i])) break;
    const c = cells(lines[i]);
    if (c === null) { if (header && lines[i].trim() !== '' && rows.length) break; continue; }
    if (header === null) { header = c; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    rows.push({ line: i + 1, cells: c });
  }
  return header ? { header, rows } : null;
}

const column = (header, begins) => header.findIndex((h) => h.toLowerCase().startsWith(begins));

/**
 * The models the ledger knows, each with its maker (the table Terms of the tools: the columns that begin
 * `Model` and `Maker`; a model is a word in code marks of the first).
 * @param {string} text
 * @returns {{ model: string, maker: string }[]}
 */
export function termsOf(text) {
  const t = tableOf(text, MARKS.terms);
  if (!t) return [];
  const m = column(t.header, 'model');
  const k = column(t.header, 'maker');
  if (m < 0 || k < 0) return [];
  return t.rows.flatMap((r) => coded(r.cells[m] ?? '').map((model) => ({ model, maker: r.cells[k] ?? '' })));
}

/**
 * The refused model of the ledger and how a block of its maker is told.
 * PICK (ASSETS.md, "The model is named": "no take is made with `seedream_5` until Brandon says"; the lead's
 * order of Dec 3, 2026, 1:15 AM MT: "a file with a block whose model is ByteDance's"; no file of that maker
 * has been measured, so what its block says is UNKNOWN): the refused model is read from that line of
 * ASSETS.md and its maker from its row of the terms table; a block is that maker's when its model is the
 * refused model or any model of the maker's row (the names compared with their signs evened out, one
 * allowed to be the start of the other), or when the model, the agent or the service it names holds one of
 * the maker's names (each word of the maker's cell that begins with a capital and has five letters or more)
 * or the letters the refused model's name begins with.
 * @param {string} text
 */
export function refusedOf(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => MARKS.refusedLine.test(l));
  if (at < 0) return null;
  const model = /** @type {RegExpExecArray} */ (MARKS.refusedLine.exec(lines[at]))[1];
  const terms = termsOf(text);
  const maker = terms.find((t) => norm(t.model) === norm(model))?.maker ?? null;
  const models = maker === null ? [model] : terms.filter((t) => t.maker === maker).map((t) => t.model);
  const names = new Set();
  for (const w of (maker ?? '').match(/[A-Z][A-Za-z]{4,}/g) ?? []) names.add(w.toLowerCase());
  for (const m of models) { const stem = /^[a-z]{5,}/.exec(m.toLowerCase())?.[0]; if (stem) names.add(stem); }
  return { model, line: at + 1, maker, models, names: [...names] };
}

const sameOrStart = (a, b) => a === b || a.startsWith(`${b}_`) || b.startsWith(`${a}_`);

/** Is a block that says these words the refused maker's? The word that tells it, or null. */
export function refusedWord(made, refused) {
  if (!refused || !made) return null;
  if (made.model !== null) {
    const hit = refused.models.find((m) => sameOrStart(norm(m), norm(made.model)));
    if (hit) return `its model ${made.model} is \`${hit}\``;
  }
  for (const w of made.words) {
    const name = refused.names.find((n) => w.toLowerCase().includes(n));
    if (name) return `it names "${w}"`;
  }
  return null;
}

const inFolders = (path) => MARKS.folders.some((f) => f.test(path)) && MARKS.picture.test(path);

/**
 * The rows of the table Pictures: the pictures each names under the kept folders, its model cell and
 * whether it is a row that drops a picture (ASSETS.md, How this file is kept: "one new row says `dropped`").
 * @param {string} text
 */
export function rowsOf(text) {
  const t = tableOf(text, MARKS.pictures);
  if (!t) return null;
  const f = column(t.header, 'file');
  const m = column(t.header, 'tool and model');
  if (f < 0 || m < 0) return null;
  return t.rows.map((r) => ({
    line: r.line,
    files: coded(r.cells[f] ?? '').filter(inFolders),
    model: r.cells[m] ?? '',
    dropped: r.cells.some((c) => coded(c).includes('dropped')),
  }));
}

/** The recipe of a picture among these paths: the part's for an original, the one whose name begins the picture's for a reference. */
export function recipeFor(path, paths) {
  const part = /^(assets-src\/[^/]+)\/original\//.exec(path);
  if (part) { const r = `${part[1]}/${MARKS.recipe}`; return paths.includes(r) ? r : null; }
  const dir = path.slice(0, path.lastIndexOf('/') + 1);
  const name = path.slice(dir.length);
  const named = paths.filter((p) => p.startsWith(dir) && p.endsWith(` - ${MARKS.recipe}`) && name.startsWith(p.slice(dir.length, -` - ${MARKS.recipe}`.length)));
  if (named.length) return named.sort((a, b) => b.length - a.length)[0];
  return paths.includes(`${dir}${MARKS.recipe}`) ? `${dir}${MARKS.recipe}` : null;
}

/** The second of a block's `when`, as it stands and by the Mountain clock; the words as given where they are no time. */
export function secondOf(when) {
  const m = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.\d+)?(Z|[+-]\d\d:\d\d)$/.exec(when ?? '');
  if (!m) return when ?? null;
  const date = new Date(`${m[1]}${m[2]}`);
  const mt = new Intl.DateTimeFormat('en-US', { timeZone: MARKS.zone, dateStyle: 'medium', timeStyle: 'medium' }).format(date);
  return `${m[1]}${m[2]} (${mt} MT)`;
}

/**
 * One picture, judged: the words of its line and its faults.
 * PICKS (the lead's order of Dec 3, 2026, 1:15 AM MT, (1) and (2); Partner's ruling of 1:11 AM MT, "A row says
 * that the picture was generated and by which model"): a row names the file's model when a word in code
 * marks of its cell `Tool and model` is that model (signs evened out); a row whose word is longer than the
 * file's (the file says `gpt-image`, the row `gpt_image_2_6_flare`) agrees as far as the file says and is
 * printed so, not failed; a row that names no model at all fails, with the word to write; a file with no
 * block is explained by the words `no content credentials` in its row's cell, or on a line of its recipe
 * that also holds the file's name; a file or block that cannot be read fails, since nothing was asked of it.
 * @param {{ path: string, mark: ReturnType<typeof markOf>, row: { line: number, model: string, dropped: boolean } | null, recipe: { path: string, text: string } | null, known: string[], refused: ReturnType<typeof refusedOf> }} m
 */
export function judge(m) {
  const faults = [];
  const said = [];
  const name = m.path.slice(m.path.lastIndexOf('/') + 1);
  const kept = m.row !== null && !m.row.dropped;
  const where = m.row === null ? 'no row of ASSETS.md (a take not kept)' : `row at ASSETS.md l.${m.row.line}${m.row.dropped ? ' (dropped)' : ''}`;
  if (m.mark.fault !== null && m.mark.block !== true) {
    faults.push(`${m.path}: the file cannot be read for a block (${m.mark.fault})`);
    return { text: `not read (${m.mark.fault}); ${where}`, faults };
  }
  if (m.mark.block === false) {
    said.push(`none (no chunk ${BLOCK_CHUNK})`, where);
    if (kept) {
      const inRow = MARKS.noBlockWords.test(m.row?.model ?? '');
      const inRecipe = m.recipe !== null && m.recipe.text.split('\n').some((l) => l.includes(name) && MARKS.noBlockWords.test(l));
      if (inRow) said.push('the row says so');
      else if (inRecipe) said.push(`${m.recipe?.path} says so`);
      else faults.push(`${m.path}: a kept original with no block and no line that says why (write \`${MARKS.noBlockSay}\` and the reason in the row's cell Tool and model, or on a line of ${m.recipe?.path ?? `its ${MARKS.recipe}`} that names the file)`);
    }
    return { text: said.join('; '), faults };
  }
  if (m.mark.made === null) {
    faults.push(`${m.path}: its block cannot be read (${m.mark.fault})`);
    return { text: `block (${BLOCK_CHUNK}, ${m.mark.bytes} bytes), not read (${m.mark.fault}); ${where}`, faults };
  }
  const made = m.mark.made;
  said.push(`block (${BLOCK_CHUNK}, ${m.mark.bytes} bytes)`, `model ${made.model ?? 'not named'}`, `service ${made.service ?? 'not named'}`, `made ${secondOf(made.when) ?? 'not said'}`);
  if (made.sourceType !== null) said.push(`source ${made.sourceType.slice(made.sourceType.lastIndexOf('/') + 1)}`);
  said.push(where);
  const refused = refusedWord(made, m.refused);
  if (refused) faults.push(`${m.path}: made by the refused maker (${m.refused?.maker ?? 'maker not in the terms table'}): ${refused}; no take is made with \`${m.refused?.model}\` (ASSETS.md l.${m.refused?.line})`);
  if (made.model === null) faults.push(`${m.path}: its block names no model`);
  else if (kept) {
    const words = coded(m.row?.model ?? '');
    const model = norm(made.model);
    const exact = words.find((w) => norm(w) === model);
    const longer = words.find((w) => norm(w).startsWith(`${model}_`) && m.known.some((k) => norm(k) === norm(w)));
    const others = words.filter((w) => m.known.some((k) => norm(k) === norm(w)));
    if (exact) said.push(`the row names it (\`${exact}\`)`);
    else if (longer && others.length === 1) said.push(`the row names \`${longer}\`, which the file bears out as far as it says`);
    else if (others.length) faults.push(`${m.path}: the file says ${made.model}, its row (ASSETS.md l.${m.row?.line}) names ${others.map((w) => `\`${w}\``).join(', ')}`);
    else faults.push(`${m.path}: the file says ${made.model}, its row (ASSETS.md l.${m.row?.line}) names no model: write \`${made.model}\` in its cell Tool and model`);
  }
  return { text: said.join('; '), faults };
}

/**
 * The whole check over a source of files. The rows are the source's own; the rules (the refused model, the
 * models of the terms table) are the source's too, and where its ledger does not yet hold the line of the
 * refused model (a branch made before the ruling) they are read from `rules`, the ledger of this tree,
 * which the result says.
 * @param {{ paths: string[], read: (path: string) => Uint8Array }} source every path under the kept folders and the ledger, and their bytes
 * @param {string | null} [rules] the words of a newer ledger, for the rules alone
 */
export function check(source, rules = null) {
  const text = (path) => new TextDecoder('utf-8').decode(source.read(path));
  const faults = [];
  const lines = [];
  if (!source.paths.includes(MARKS.ledger)) return { lines, faults: [`there is no ${MARKS.ledger}`], pictures: [], refused: null, lent: false };
  const ledger = text(MARKS.ledger);
  const rows = rowsOf(ledger);
  if (rows === null) return { lines, faults: [`${MARKS.ledger} holds no table ${MARKS.pictures} with the columns File and Tool and model`], pictures: [], refused: null, lent: false };
  const lent = refusedOf(ledger) === null && rules !== null && refusedOf(rules) !== null;
  const ruled = lent ? /** @type {string} */ (rules) : ledger;
  const refused = refusedOf(ruled);
  if (refused === null) faults.push(`${MARKS.ledger} names no refused model (no line "no take is made with \`<model>\`"): the first rule cannot be held`);
  const known = termsOf(ruled).map((t) => t.model);
  // The last row that names a file speaks for it (rows are only ever added at the end).
  const rowOf = new Map();
  for (const r of rows) for (const f of r.files) rowOf.set(f, r);
  const found = source.paths.filter(inFolders).sort();
  const pictures = [];
  for (const path of [...new Set([...found, ...rowOf.keys()])].sort()) {
    const row = rowOf.get(path) ?? null;
    if (!found.includes(path)) {
      if (row.dropped) lines.push(`${path}: not in the tree; row at ASSETS.md l.${row.line} (dropped)`);
      else { lines.push(`${path}: NOT THERE; row at ASSETS.md l.${row.line}`); faults.push(`${path}: the row at ASSETS.md l.${row.line} names it and it is not in the tree`); }
      pictures.push({ path, there: false, row: row.line });
      continue;
    }
    const mark = markOf(source.read(path));
    const recipePath = recipeFor(path, source.paths);
    const read = judge({ path, mark, row, recipe: recipePath ? { path: recipePath, text: text(recipePath) } : null, known, refused });
    lines.push(`${path}: ${read.text}${read.faults.length ? '; FAULT' : ''}`);
    faults.push(...read.faults);
    pictures.push({ path, there: true, row: row?.line ?? null, block: mark.block, bytes: mark.bytes, fault: mark.fault, made: mark.made, recipe: recipePath, faults: read.faults });
  }
  return { lines, faults, pictures, refused, lent };
}

// ---------------------------------------------------------------------------------------------------
// Where the files are read from.

const git = (args) => execFileSync('git', args, { cwd: ROOT, maxBuffer: 1 << 28 });
const listed = (args) => git(args).toString('utf8').split('\0').filter((p) => p !== '');

/** The files of a commit, read from git. */
export function commitSource(rev) {
  const paths = listed(['ls-tree', '-r', '-z', '--name-only', rev, '--', MARKS.ledger, ...MARKS.roots]);
  return { paths, read: (path) => new Uint8Array(git(['cat-file', 'blob', `${rev}:${path}`])) };
}

/** The files of this tree; a tracked file this clone did not check out is read from HEAD. */
export function treeSource() {
  const paths = new Set(listed(['ls-files', '-z', '--', MARKS.ledger, ...MARKS.roots]));
  const walk = (dir) => {
    for (const name of readdirSync(join(ROOT, dir)).sort()) {
      const path = `${dir}/${name}`;
      if (statSync(join(ROOT, path)).isDirectory()) walk(path); else paths.add(path);
    }
  };
  for (const root of MARKS.roots) if (existsSync(join(ROOT, root))) walk(root);
  if (existsSync(join(ROOT, MARKS.ledger))) paths.add(MARKS.ledger);
  return {
    paths: [...paths].sort(),
    read: (path) => (existsSync(join(ROOT, path)) ? new Uint8Array(readFileSync(join(ROOT, path))) : new Uint8Array(git(['cat-file', 'blob', `HEAD:${path}`]))),
  };
}

function main() {
  const args = process.argv.slice(2);
  const at = args.indexOf('--rev');
  const rev = at >= 0 ? args[at + 1] : null;
  if (at >= 0 && !rev) { console.log('marks: --rev needs a commit'); process.exit(2); }
  const from = rev ? `commit ${git(['rev-parse', '--short=8', rev]).toString().trim()} (${rev})` : 'this tree';
  const here = treeSource();
  const r = check(rev ? commitSource(rev) : here, rev && here.paths.includes(MARKS.ledger) ? new TextDecoder('utf-8').decode(here.read(MARKS.ledger)) : null);
  for (const l of r.lines) console.log(`marks: ${l}`);
  const there = r.pictures.filter((p) => p.there);
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const summary = `${count(there.length, 'picture')} read of ${from} (${there.filter((p) => p.row !== null).length} named by a row of ${MARKS.ledger}, ${there.filter((p) => p.row === null).length} with no row); ` +
    `${there.filter((p) => p.block === true).length} with a block, ${there.filter((p) => p.block === false).length} with none, ${there.filter((p) => p.block === null).length} not read; ` +
    `the refused model: ${r.refused ? `\`${r.refused.model}\` (${r.refused.maker ?? 'maker not in the terms table'})${r.lent ? `, read from this tree's ${MARKS.ledger} since the commit's does not name one yet` : ''}` : 'not named'}; ${count(r.faults.length, 'fault')}`;
  mkdirSync(dirname(join(ROOT, MARKS.record)), { recursive: true });
  writeFileSync(join(ROOT, MARKS.record), `${JSON.stringify({ from, rev, refused: r.refused, rulesFromThisTree: r.lent, pictures: r.pictures, faults: r.faults }, null, 1)}\n`);
  for (const f of r.faults) console.log(`marks: FAULT ${f}`);
  console.log(`marks: ${r.faults.length ? 'FAIL' : 'PASS'}  ${summary}; record: ${MARKS.record}`);
  process.exit(r.faults.length ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
