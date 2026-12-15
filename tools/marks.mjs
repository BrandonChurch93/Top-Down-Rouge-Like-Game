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
// A SOUND file's own mark is NOT READ (row O151): this tool asks no sound file. Each sound file among the
// paths it reads is said so by name, with its row of the table Sounds or without, none is opened, and the
// last line counts them beside its PASS or FAIL, so that the line is never quoted as a measure of a sound.
//
// It reads every picture under assets-src/<part>/original/ and under references/working/: the ones a row of
// the table Pictures names, and the ones no row names (a take not kept), which are printed and held to the
// first rule alone. For each it prints: block or none, the model, the maker's service, the second of making.
// It fails, by name:
//   (1) a file with a block whose model is the refused maker's, or is not the one its row names (a row that
//       names no model names another than the file's); and a block that names no model, but for one case
//       (R133, the lead's mail of Dec 5, 2026, 12:51 AM MT): a kept picture whose block is signed and holds,
//       names its maker and no model, and whose row names a model the terms table gives that maker; there
//       the row's model stands for the file, and the line says so;
//   (2) a kept original with no block and no line that says why, in its RECIPE.md or in its row;
//   and a file or a block it cannot read, and a file a row names that is not there: what it could not ask it
//   does not pass. A block is read from a PNG file (the chunk caBX), a JPEG file (its APP11 segments) and a
//   WebP file (the chunk C2PA).
//   (4) a block that does not hold together or is not this file's (tools/lib/c2pa-proof.mjs): an assertion
//       that is not the one the claim holds the hash of (the model's name stands in one), a hash of the
//       picture that is not this picture's (a block lifted from another file, or a picture changed after it
//       was signed: "an original is never changed"), a signature that does not hold under the certificate
//       the block carries, certificates that do not sign one another or were not good at the second of making.
//   (3) a file that ships with no row that traces it to its marked original (Partner, Dec 3, 2026, 1:16 AM MT,
//       by the lead's mail of 1:28 AM, H: "the script that makes a game file writes the original's path and
//       sha256 into that piece's row, so that each shipped file can be traced to its marked original"). The
//       row is the packer's public/assets/<pack>/pack.json (`npm run art`; pipeline/art/PACK.md). For every
//       file under public/assets/: its pack.json names it; every frame on it names the originals it was made
//       from, or its part's manifest says it is made by code; each original is in the repo, its sha256 is
//       the one the row holds, it carries its block (or a line says why it has none, as in (2)), and it has
//       its own row in the table Pictures. No tool carries the block into a shipped file, and none is asked
//       of one.
//       Beside the packs, a picture under public/ outside public/assets/, or under src/, ships too, and no
//       pack.json traces it: it fails by name.
//   A typeface (R13 of kit/REQUESTS.md, the lead's mail of Dec 3, 2026, 3:10 AM MT) is no picture and no tool
//   made it: a file named as one (.ttf, .otf, .woff, .woff2) under assets-src/ whose first bytes are a
//   typeface's is asked for no block. It is held to the rest: its row in the table Pictures, the sha256 its
//   pack.json holds, and a line that says why it has no block. A file named as a typeface whose bytes are a
//   picture's fails by name, so no picture passes under a typeface's name.
//   A licence's text (R49 of kit/REQUESTS.md, the lead's mail of Dec 3, 2026, 6:11 AM MT; game-plan/STORES.md
//   l.180, "Licence files stand beside the fonts") is no picture either: an original whose every shipped file
//   is a licence beside a font (tools/lib/outside.mjs, the build's own rule) is a text original. It is held by
//   its sha256 as its pack.json holds it, it must be a text by its bytes, and the shipped file must be its copy
//   byte for byte. No block, no row and no why-line are asked of it. A picture under a licence's name fails.
// It never writes a picture: it opens them to read, and writes one record, out/work/marks/marks.json.
// What it does not check, and says in every line: whether the certificate a block carries leads to a root
// anybody trusts (no list of roots is held here), and whether it was revoked. A block that passes is whole,
// is its file's, and was signed by the holder of the key of the certificate it carries.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOCK_PLACE, kindOf as kindOfPicture, markOf } from './lib/c2pa.mjs';
import { proofOf } from './lib/c2pa-proof.mjs';
import { licencesBesideFonts } from './lib/outside.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const MARKS = {
  ledger: 'ASSETS.md',
  pictures: 'Pictures',
  terms: 'Terms of the tools',
  record: 'out/work/marks/marks.json',
  // Where the tool's files are kept as they came (ASSETS.md, "The tool's file is kept as it comes").
  folders: [/^assets-src\/[^/]+\/original\//, /^references\/working\//],
  roots: ['assets-src', 'references/working', 'public', 'src'],
  // What ships and the row that traces it (pipeline/art/PACK.md, pack.json: `sheets[]`, `frames{}` with `sheet` and `from`, `sources{}`, `originals{}`).
  shipped: 'public/assets',
  // Where else a picture ships from: the site's public folder is copied whole, and a picture under src/ is bundled.
  shipsToo: [/^public\//, /^src\//],
  pack: 'pack.json',
  manifest: 'part.json',
  madeByCode: 'code',
  sounds: 'Sounds',
  // A sound file by its ending: the endings of a sound that ships (src/app/doorways/rights.mjs, ENDINGS.sound;
  // tests/tools/marks-sounds.test.ts holds the two equal).
  sound: /\.(ogg|oga|opus|mp3|m4a|aac|wav|flac|weba)$/i,
  picture: /\.(png|jpe?g|webp)$/i,
  // A typeface a part keeps: its name, where it lies, and the first four bytes of the kinds of file
  // (TrueType, OpenType with CFF, Apple's TrueType, a collection, WOFF, WOFF2).
  typeface: /\.(ttf|otf|woff2?)$/i,
  typefaceUnder: /^assets-src\/[^/]+\//,
  typefaceSigns: ['\u0000\u0001\u0000\u0000', 'OTTO', 'true', 'ttcf', 'wOFF', 'wOF2'],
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
  for (const w of makerNames(maker ?? '')) names.add(w);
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

/**
 * The names a maker is told by, from its cell of the terms table: each word of the cell that begins with a
 * capital and has five letters or more, in small letters (`Google` of "Google", `bytedance` and `byteplus`
 * of "ByteDance (BytePlus Pte. Ltd.)").
 * @param {string} maker
 * @returns {string[]}
 */
export const makerNames = (maker) => [...new Set((String(maker ?? '').match(/[A-Z][A-Za-z]{4,}/g) ?? []).map((w) => w.toLowerCase()))];

/**
 * The makers of the terms table a block names: a maker is named when a word the block says of its making
 * (its model, its agent, its service) holds one of the maker's names. Each maker once, with the word.
 * @param {{ words: string[] }} made @param {{ model: string, maker: string }[]} terms
 * @returns {{ maker: string, word: string }[]}
 */
export function makersNamed(made, terms) {
  const out = [];
  for (const maker of new Set(terms.map((t) => t.maker))) {
    const names = makerNames(maker);
    const word = made.words.find((w) => names.some((n) => w.toLowerCase().includes(n)));
    if (word !== undefined) out.push({ maker, word });
  }
  return out;
}

/**
 * The models of the terms table a row's cell `Tool and model` names, by the table's own names, each once in
 * the row's order.
 * PICK (ASSETS.md, the table Pictures: 532 lines of main f66c178e write the model as the call wrote it,
 * `model: "gpt_image_2_6_flare"`, and the kit's Title rows of f6e81ca7 write `model: nano_banana_pro`; the
 * lead's mail of Dec 5, 2026, 12:51 AM MT, R133, "the row's model"): a word in code marks names a model when
 * it is the model, or is `model:` and the model, with or without quote marks (signs evened out). This
 * reading is used only where the file's block names no model; the reading of a row against a model the file
 * names is unchanged.
 * @param {string} cell @param {{ model: string, maker: string }[]} terms
 * @returns {string[]}
 */
export function rowModels(cell, terms) {
  const out = [];
  for (const w of coded(cell)) {
    const word = norm(/^\s*model\s*:\s*(.+)$/i.exec(w)?.[1] ?? w);
    const hit = terms.find((t) => norm(t.model) === word);
    if (hit && !out.includes(hit.model)) out.push(hit.model);
  }
  return out;
}

/**
 * A block that names no model (R133, the lead's mail of Dec 5, 2026, 12:51 AM MT: "a signed block that names
 * its maker and no model [is taken] as borne out by the row's model where the terms table gives that model
 * that maker"; the case: the kit's Title pictures, agent/world-kit f6e81ca7, whose blocks say "Google C2PA
 * Core Generator Library" and no softwareAgent). The row's model stands for the file when all of these hold:
 * the picture is kept (a row that does not drop it); the block was asked and holds together, is the file's
 * and is signed; a word the block says of its making names a maker of the terms table; the row names a model
 * of the terms table; and every model the row names is of a maker the block names.
 * PICK (the same mail; ASSETS.md, "The model is named"): the maker is read from what the block says of its
 * making (its service, its agent), not from the certificate it is signed under, whose holder no root here
 * vouches for; a take with no row keeps the fault, since no row bears it out; a judge given no terms table
 * or no proof keeps it too.
 * @returns {{ said: string | null, fault: string | null }}
 */
function borneByRow(m, kept) {
  const base = `${m.path}: its block names no model`;
  const made = m.mark.made;
  if (!kept) return { said: null, fault: base };
  if (!(m.proof && m.proof.signed === true && m.proof.faults.length === 0)) return { said: null, fault: `${base}, and it is not a signed block that holds${m.proof ? '' : ' (it was not asked)'}, so its row's model does not stand for it` };
  const terms = m.terms ?? [];
  const makers = makersNamed(made, terms);
  if (makers.length === 0) return { said: null, fault: `${base} and names no maker of the terms table (it names: ${made.words.join(', ') || 'nothing'})` };
  const names = makers.map((k) => `${k.maker}: "${k.word}"`).join('; ');
  const models = rowModels(m.row?.model ?? '', terms);
  if (models.length === 0) return { said: null, fault: `${base}; it names its maker (${names}), and its row (ASSETS.md l.${m.row?.line}) names no model of the terms table: write the model the call named in its cell Tool and model` };
  const other = models.map((model) => ({ model, maker: terms.find((t) => t.model === model)?.maker ?? '' })).filter((x) => !makers.some((k) => k.maker === x.maker));
  if (other.length) return { said: null, fault: `${base}; it names its maker (${names}), and its row (ASSETS.md l.${m.row?.line}) names ${other.map((x) => `\`${x.model}\`, which the terms table gives ${x.maker}`).join(', and ')}` };
  return { said: `the block names no model and names its maker (${names}); the row names ${models.map((x) => `\`${x}\``).join(', ')}, which the terms table gives that maker`, fault: null };
}

const inFolders = (path) => MARKS.folders.some((f) => f.test(path)) && MARKS.picture.test(path);
/** Is this path named as a typeface a part keeps? */
const namedFace = (path) => MARKS.typefaceUnder.test(path) && MARKS.typeface.test(path);
/** Are these the bytes of a typeface, by their first four? */
export const isTypeface = (bytes) => bytes.length >= 4 && MARKS.typefaceSigns.includes(String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]));
/** Are these the bytes of a text: some, no picture's and no typeface's by their first, whole UTF-8, with no zero byte? */
export function isPlainText(bytes) {
  if (bytes.length === 0 || kindOfPicture(bytes) || isTypeface(bytes) || bytes.includes(0)) return false;
  try { new TextDecoder('utf-8', { fatal: true }).decode(bytes); return true; } catch { return false; }
}

/**
 * The rows of the table Pictures: the pictures each names under the kept folders, the typefaces it names
 * under assets-src/, its model cell and whether it is a row that drops a picture (ASSETS.md, How this file is kept: "one new row says `dropped`").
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
    // The typefaces the row names: no pictures, so they are not among `files`.
    faces: coded(r.cells[f] ?? '').filter(namedFace),
    model: r.cells[m] ?? '',
    // A row drops its pictures by the word `dropped` in code marks, or by beginning its first cell with that word.
    dropped: r.cells.some((c) => coded(c).includes('dropped')) || /^dropped\b/i.test(r.cells[f] ?? ''),
  }));
}

/** The recipe of a picture among these paths: the part's for an original or a typeface, the one whose name begins the picture's for a reference. */
export function recipeFor(path, paths) {
  const part = /^(assets-src\/[^/]+)\/original\//.exec(path) ?? (namedFace(path) ? /^(assets-src\/[^/]+)\//.exec(path) : null);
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
 * Who says why a file has no block: its row's cell Tool and model, or a line of its recipe that names the file. Null where nobody does.
 * @param {string} path @param {{ model: string } | null} row @param {{ path: string, text: string } | null} recipe
 */
export function saysWhy(path, row, recipe) {
  const name = path.slice(path.lastIndexOf('/') + 1);
  if (MARKS.noBlockWords.test(row?.model ?? '')) return 'the row says so';
  if (recipe !== null && recipe.text.split('\n').some((l) => l.includes(name) && MARKS.noBlockWords.test(l))) return `${recipe.path} says so`;
  return null;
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
 * PICK (the same order, "what each generated picture's own file says of its making"; ASSETS.md, "The tool's file
 * is kept as it comes"; the mapper's row O150, "no signature is checked"): a block that does not hold together
 * or is not its file's (rule 4) fails every picture that carries it, kept or not, since what such a block
 * says of the model was not asked of the file; `proof` not given means it was not asked, and the line says so.
 * @param {{ path: string, mark: ReturnType<typeof markOf>, row: { line: number, model: string, dropped: boolean } | null, recipe: { path: string, text: string } | null, known: string[], refused: ReturnType<typeof refusedOf>, proof?: ReturnType<typeof proofOf> | null, terms?: { model: string, maker: string }[] }} m
 */
/** The words for a file that holds no block, by where a file of its kind would hold one. */
const noneWords = (place) => (place === BLOCK_PLACE.jpeg ? 'no block in its APP11 segments' : `no chunk ${place ?? BLOCK_PLACE.png}`);

/** The moment of a block's `when`, or null where it is no time. */
const momentOf = (when) => { const d = new Date(String(when ?? '')); return Number.isNaN(d.getTime()) ? null : d; };

/** A file's block and, where it has one that can be read, whether it holds together and is the file's. */
export function askOf(bytes) {
  const mark = markOf(bytes);
  const proof = mark.block === true && mark.made !== null && mark.data ? proofOf(bytes, mark.data, { at: momentOf(mark.made.when) }) : null;
  return { mark, proof };
}

export function judge(m) {
  const faults = [];
  const said = [];
  const kept = m.row !== null && !m.row.dropped;
  const where = m.row === null ? 'no row of ASSETS.md (a take not kept)' : `row at ASSETS.md l.${m.row.line}${m.row.dropped ? ' (dropped)' : ''}`;
  if (m.mark.fault !== null && m.mark.block !== true) {
    faults.push(`${m.path}: the file cannot be read for a block (${m.mark.fault})`);
    return { text: `not read (${m.mark.fault}); ${where}`, faults };
  }
  if (m.mark.block === false) {
    said.push(`none (${noneWords(m.mark.place)})`, where);
    if (kept) {
      const why = saysWhy(m.path, m.row, m.recipe);
      if (why) said.push(why);
      else faults.push(`${m.path}: a kept original with no block and no line that says why (write \`${MARKS.noBlockSay}\` and the reason in the row's cell Tool and model, or on a line of ${m.recipe?.path ?? `its ${MARKS.recipe}`} that names the file)`);
    }
    return { text: said.join('; '), faults };
  }
  if (m.mark.made === null) {
    faults.push(`${m.path}: its block cannot be read (${m.mark.fault})`);
    return { text: `block (${m.mark.place ?? BLOCK_PLACE.png}, ${m.mark.bytes} bytes), not read (${m.mark.fault}); ${where}`, faults };
  }
  const made = m.mark.made;
  said.push(`block (${m.mark.place ?? BLOCK_PLACE.png}, ${m.mark.bytes} bytes)`, `model ${made.model ?? 'not named'}`, `service ${made.service ?? 'not named'}`, `made ${secondOf(made.when) ?? 'not said'}`);
  if (made.sourceType !== null) said.push(`source ${made.sourceType.slice(made.sourceType.lastIndexOf('/') + 1)}`);
  said.push(where);
  if (m.proof) { said.push(m.proof.said); for (const f of m.proof.faults) faults.push(`${m.path}: its block does not hold: ${f}`); }
  else said.push('whether the block holds together was not asked');
  const refused = refusedWord(made, m.refused);
  if (refused) faults.push(`${m.path}: made by the refused maker (${m.refused?.maker ?? 'maker not in the terms table'}): ${refused}; no take is made with \`${m.refused?.model}\` (ASSETS.md l.${m.refused?.line})`);
  if (made.model === null) {
    const borne = borneByRow(m, kept);
    if (borne.fault !== null) faults.push(borne.fault); else said.push(/** @type {string} */ (borne.said));
  } else if (kept) {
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
 * A file named as a typeface, judged: it is one by its first bytes, and a line says why it has no block
 * (its row's cell Tool and model, or a line of its part's recipe that names it). Nothing is asked of a block.
 * @param {string} path @param {Uint8Array} bytes @param {{ model: string } | null} row @param {string | null} recipePath @param {(path: string) => string} text
 */
function faceOf(path, bytes, row, recipePath, text) {
  const faults = [];
  const typeface = isTypeface(bytes);
  const kind = typeface ? null : kindOfPicture(bytes);
  if (!typeface) faults.push(`${path}: it is named as a typeface and its first bytes are ${kind ? `a picture's (${kind}): a picture is kept under a picture's name, where its block is read` : 'no typeface\'s'}`);
  const why = saysWhy(path, row, recipePath ? { path: recipePath, text: text(recipePath) } : null);
  if (typeface && why === null) faults.push(`${path}: a typeface with no line that says why it has no block (write \`${MARKS.noBlockSay}\` and the reason in the row's cell Tool and model, or on a line of its part's ${MARKS.recipe} that names the file)`);
  return { typeface, why, faults, text: typeface ? `a typeface, no picture: no block is asked of it; ${why ?? 'NO line says why'}` : `named as a typeface, NOT one by its bytes${kind ? ` (a ${kind} picture)` : ''}` };
}

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * What ships, traced to its originals (rule 3). Reads the pack.json of every folder under public/assets/.
 * PICKS (the lead's mail of Dec 3, 2026, 1:28 AM MT, H; pipeline/art/PACK.md, "pack.json", on agent/world-sheets):
 * the row of a shipped file is its line in `sheets[]` of the pack.json in its own folder, with the frames whose
 * `sheet` is that line's place and their `from`; pack.json itself is the row and is not asked for one; a frame
 * with no `from` passes only where the manifest of its part (a `part.json` among the pack's `sources`, whose
 * `part` is the frame's first word) says `"made": "code"`; a sheet no frame lies on is a fault, since
 * nothing says what it was made from.
 * PICK (the mapper's row O150, "a shipped file outside public/assets/ is not held by rule 3"; kit/05, the
 * built site is `public/` copied whole and `src/` bundled): a picture (`MARKS.picture`) under public/ outside
 * public/assets/, or under src/, ships with no pack.json that could trace it, so it fails by name; the mend
 * is to move it into a pack. Out of this reach, and said in the report: a picture written into code or a
 * style sheet as a data address, a picture of a kind `MARKS.picture` does not name, and one a script draws.
 * PICK (Partner's ruling of Dec 3, 2026, 1:16 AM MT, by the lead's mail of 1:28 AM, H, names the row of the
 * shipped piece and not whether its original needs a row of its own): an original behind a shipped file must
 * have its own row in the table Pictures (a take not kept cannot stand behind a shipped file), since the row
 * is where its model is named and held. Easy to undo: the fault "has no row in the table" below.
 * @param {{ paths: string[], read: (path: string) => Uint8Array }} source
 * @returns {{ files: { file: string, pack: string | null, sheet: number | null, frames: number, code: string[], originals: string[] | null, faults: string[] }[], originals: Map<string, { sha256: string | null, files: string[] }>, faults: string[] }}
 */
export function tracesOf(source) {
  const text = (path) => new TextDecoder('utf-8').decode(source.read(path));
  const under = `${MARKS.shipped}/`;
  const all = source.paths.filter((p) => p.startsWith(under)).sort();
  const packs = new Map();
  const faults = [];
  for (const path of all.filter((p) => p.endsWith(`/${MARKS.pack}`))) {
    const dir = path.slice(0, -MARKS.pack.length);
    try {
      const json = JSON.parse(text(path));
      if (!Array.isArray(json.sheets) || typeof json.frames !== 'object' || json.frames === null) throw new Error('it holds no `sheets` list or no `frames`');
      // Which parts the pack's manifests say are made by code.
      const code = new Set();
      for (const src of Object.keys(json.sources ?? {}).filter((k) => k.endsWith(`/${MARKS.manifest}`))) {
        if (!source.paths.includes(src)) continue;
        try { const m = JSON.parse(text(src)); if (m.made === MARKS.madeByCode && typeof m.part === 'string') code.add(m.part); } catch { /* a manifest that cannot be read says nothing */ }
      }
      packs.set(dir, { path, json, code });
    } catch (e) {
      packs.set(dir, { path, json: null, code: new Set() });
      faults.push(`${path}: the row of what ships cannot be read (${e.message})`);
    }
  }
  const originals = new Map();
  const files = [];
  for (const file of all.filter((p) => !p.endsWith(`/${MARKS.pack}`))) {
    const dir = [...packs.keys()].filter((d) => file.startsWith(d)).sort((a, b) => b.length - a.length)[0] ?? null;
    const out = { file, pack: dir === null ? null : packs.get(dir).path, sheet: null, frames: 0, code: [], originals: null, faults: [] };
    files.push(out);
    if (dir === null) { out.faults.push(`${file}: a file that ships with no ${MARKS.pack} in its folder: nothing traces it to an original`); continue; }
    const { path, json, code } = packs.get(dir);
    if (json === null) { out.faults.push(`${file}: its row (${path}) cannot be read`); continue; }
    const at = json.sheets.findIndex((s) => s && s.file === file.slice(dir.length));
    if (at < 0) { out.faults.push(`${file}: ${path} does not name it`); continue; }
    out.sheet = at;
    out.originals = [];
    const frames = Object.entries(json.frames).filter(([, f]) => f && f.sheet === at);
    out.frames = frames.length;
    if (frames.length === 0) out.faults.push(`${file}: ${path} names no frame on it, so nothing says what it was made from`);
    const bare = [];
    for (const [key, f] of frames) {
      const from = Array.isArray(f.from) ? f.from : [];
      const part = key.split('/')[0];
      if (from.length === 0) { if (code.has(part)) { if (!out.code.includes(part)) out.code.push(part); } else bare.push(key); }
      for (const o of from) {
        if (!out.originals.includes(o)) out.originals.push(o);
        const held = typeof json.originals?.[o] === 'string' ? json.originals[o] : null;
        const seen = originals.get(o) ?? { sha256: held, files: [] };
        if (held !== null && seen.sha256 !== null && held !== seen.sha256) out.faults.push(`${file}: ${path} holds another sha256 for ${o} than another pack does`);
        if (held === null) out.faults.push(`${file}: ${path} names the original ${o} (frame ${key}) with no sha256 under \`originals\``);
        if (!seen.files.includes(file)) seen.files.push(file);
        originals.set(o, seen);
      }
    }
    if (bare.length) out.faults.push(`${file}: ${bare.length} frame${bare.length === 1 ? '' : 's'} on it (${bare.slice(0, 3).join(', ')}${bare.length > 3 ? ', ...' : ''}) name no original (\`from\`), and the part's manifest does not say \`"made": "${MARKS.madeByCode}"\``);
    out.originals.sort();
  }
  for (const file of source.paths.filter((p) => !p.startsWith(under) && MARKS.picture.test(p) && MARKS.shipsToo.some((re) => re.test(p))).sort()) {
    files.push({ file, pack: null, sheet: null, frames: 0, code: [], originals: null, faults: [`${file}: a picture that ships from outside ${MARKS.shipped}/, where no ${MARKS.pack} can trace it to an original: move it into a pack`] });
  }
  for (const f of files) faults.push(...f.faults);
  return { files, originals, faults };
}

/**
 * The line of each sound's row in the table Sounds, by the file the row names.
 * @param {string} ledger the words of ASSETS.md @returns {Map<string, number>}
 */
export function soundRows(ledger) {
  const table = tableOf(ledger, MARKS.sounds);
  const fileCell = table ? column(table.header, 'file') : -1;
  const soundRow = new Map();
  if (table && fileCell >= 0) for (const r of table.rows) for (const f of coded(r.cells[fileCell] ?? '')) soundRow.set(f, r.line);
  return soundRow;
}

/**
 * Row O151 ("MARKS: no sound file's own mark is read"): this tool asks a PICTURE's own file of its making and
 * asks no sound file. So that no run passes that by not seeing it, every sound file among the paths read is
 * SAID, with the line of its row in the table Sounds or null, and its bytes are not opened.
 * PICK (the row names no line; kit/06-ASSETS.md l.334 gives a kept sound a row and a record and names no mark
 * of its own): a sound is said NOT READ and is no fault here; the row it owes is held where it ships
 * (tests/doorways/rights.test.ts, M12.13). Easy to undo: this function and the lines that call it.
 * @param {{ paths: string[] }} source @param {string} ledger the words of ASSETS.md, or '' where there is none
 * @returns {{ file: string, row: number | null }[]}
 */
export function soundsOf(source, ledger) {
  const rowOfSound = soundRows(ledger);
  return source.paths.filter((p) => MARKS.sound.test(p)).sort().map((file) => ({ file, row: rowOfSound.get(file) ?? null }));
}

/** What a sound's line says: that its own mark is NOT READ, and its row. @param {{ file: string, row: number | null }} s */
export const soundLine = (s) => `${s.file}: a sound; its own mark NOT READ (this tool asks no sound file); ${s.row === null ? `no row in the table ${MARKS.sounds} of ${MARKS.ledger}` : `row at ${MARKS.ledger} l.${s.row}`}`;

/**
 * What the tool's last line says of the sounds beside its PASS or FAIL: nothing where there is none, else how
 * many were NOT READ, so that the line is never quoted as a measure of them.
 * @param {{ file: string }[]} sounds
 */
export const soundGap = (sounds) => (sounds.length === 0 ? '' : `; ${sounds.length} sound ${sounds.length === 1 ? 'file' : 'files'} in the tree, ${sounds.length === 1 ? 'its' : 'their'} own ${sounds.length === 1 ? 'mark' : 'marks'} NOT READ`);

/**
 * The one reader of the ledger for what ships (the lead's mail of Dec 3, 2026, 1:46 AM MT to the packs' agent:
 * "one reader of the ledger, not two"; the call is the one tests/doorways/rights.test.ts makes for M12.13).
 * For each shipped picture: the originals its sheet was packed from, each with the line of its row in the
 * table Pictures or null; `originals: null` where no pack.json names the file; `code`, the parts on it that
 * a manifest says are made by code (a sheet of such parts alone has no original and owes none).
 * For each shipped sound: the line of its row in the table Sounds, or null.
 * @param {{ pictures?: string[], sounds?: string[] }} files paths from the repo's root
 * @param {{ paths: string[], read: (path: string) => Uint8Array }} [source] this tree, where none is given
 */
export function rightsOf({ pictures = [], sounds = [] } = {}, source = treeSource()) {
  const ledger = source.paths.includes(MARKS.ledger) ? new TextDecoder('utf-8').decode(source.read(MARKS.ledger)) : '';
  const rows = rowsOf(ledger) ?? [];
  const pictureRow = new Map();
  // The last row that names a file speaks for it; a row that drops it leaves it with none.
  for (const r of rows) for (const f of r.files) pictureRow.set(f, r.dropped ? null : r.line);
  const traced = new Map(tracesOf(source).files.map((f) => [f.file, f]));
  const soundRow = soundRows(ledger);
  return {
    pictures: pictures.map((file) => {
      const t = traced.get(file);
      return { file, originals: !t || t.originals === null ? null : t.originals.map((path) => ({ path, row: pictureRow.get(path) ?? null })), code: t ? t.code : [] };
    }),
    sounds: sounds.map((file) => ({ file, row: soundRow.get(file) ?? null })),
  };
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
  // Row O151: the sound files are said whatever else the tool can read; none of them is opened.
  if (!source.paths.includes(MARKS.ledger)) {
    const sounds = soundsOf(source, '');
    return { lines: sounds.map(soundLine), faults: [`there is no ${MARKS.ledger}`], pictures: [], faces: [], texts: [], refused: null, lent: false, shipped: [], sounds };
  }
  const ledger = text(MARKS.ledger);
  const sounds = soundsOf(source, ledger);
  const rows = rowsOf(ledger);
  if (rows === null) return { lines: sounds.map(soundLine), faults: [`${MARKS.ledger} holds no table ${MARKS.pictures} with the columns File and Tool and model`], pictures: [], faces: [], texts: [], refused: null, lent: false, shipped: [], sounds };
  const lent = refusedOf(ledger) === null && rules !== null && refusedOf(rules) !== null;
  const ruled = lent ? /** @type {string} */ (rules) : ledger;
  const refused = refusedOf(ruled);
  if (refused === null) faults.push(`${MARKS.ledger} names no refused model (no line "no take is made with \`<model>\`"): the first rule cannot be held`);
  const terms = termsOf(ruled);
  const known = terms.map((t) => t.model);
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
    const { mark, proof } = askOf(source.read(path));
    const recipePath = recipeFor(path, source.paths);
    const read = judge({ path, mark, row, recipe: recipePath ? { path: recipePath, text: text(recipePath) } : null, known, refused, proof, terms });
    lines.push(`${path}: ${read.text}${read.faults.length ? '; FAULT' : ''}`);
    faults.push(...read.faults);
    pictures.push({ path, there: true, row: row?.line ?? null, block: mark.block, place: mark.place, bytes: mark.bytes, fault: mark.fault, made: mark.made, proof: proof ? { assertions: proof.assertions, bound: proof.bound, signed: proof.signed, chain: proof.chain, alg: proof.alg, signer: proof.signer, issuer: proof.issuer, certificates: proof.certificates } : null, recipe: recipePath, faults: read.faults });
  }
  // The typefaces a row names: no block is asked of one; it is there, it is a typeface, and a line says why.
  // PICK (R13 of kit/REQUESTS.md by the lead's mail of Dec 3, 2026, 3:10 AM MT: "holds ... a typeface file to
  // its row's sha256 and its why-line"; no file says how a typeface is told): by its name and its first four
  // bytes, both; a file named as a typeface whose bytes are a picture's fails. Easy to undo: `MARKS.typeface`.
  const faceRow = new Map();
  for (const r of rows) for (const f of r.faces) faceRow.set(f, r);
  const faces = [];
  for (const [path, row] of [...faceRow].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (!source.paths.includes(path)) {
      if (row.dropped) lines.push(`${path}: not in the tree; row at ASSETS.md l.${row.line} (dropped)`);
      else { lines.push(`${path}: NOT THERE; row at ASSETS.md l.${row.line}`); faults.push(`${path}: the row at ASSETS.md l.${row.line} names it and it is not in the tree`); }
      faces.push({ path, there: false, row: row.line });
      continue;
    }
    const face = faceOf(path, source.read(path), row, recipeFor(path, source.paths), text);
    lines.push(`${path}: ${face.text}; row at ASSETS.md l.${row.line}${row.dropped ? ' (dropped)' : ''}${face.faults.length ? '; FAULT' : ''}`);
    faults.push(...face.faults);
    faces.push({ path, there: true, row: row.line, typeface: face.typeface, why: face.why, faults: face.faults });
  }
  // (3) What ships, traced to its marked originals.
  const traced = tracesOf(source);
  const state = new Map();
  // The licences that ship beside a font, by the build's own rule, and the texts they are copies of.
  const licences = licencesBesideFonts(source.paths.filter((p) => p.startsWith(`${MARKS.shipped}/`)));
  const texts = [];
  for (const [path, held] of [...traced.originals].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const of = `an original of ${held.files.length === 1 ? held.files[0] : `${held.files.length} shipped files (${held.files[0]} the first)`}`;
    const own = [];
    let words;
    if (!source.paths.includes(path)) { own.push(`${path}: ${of} is not in the repo`); words = 'NOT THERE'; }
    else {
      const bytes = source.read(path);
      const now = sha256(bytes);
      const recipePath = recipeFor(path, source.paths);
      if (held.files.every((f) => licences.has(f))) {
        // A licence's text among the originals: its sha256 as its pack's row holds it, a text by its bytes,
        // and each shipped file its copy byte for byte.
        // PICK (R49 of kit/REQUESTS.md by the lead's mail of Dec 3, 2026, 6:11 AM MT: "knows a licence text
        // beside a font ... as a text original by its sha256"; game-plan/STORES.md l.180; no file says how a
        // licence's text is told or what else is held of it): it is told by what ships from it, a licence
        // beside a font by the build's own rule, and never by its own name; the copy must be whole because the
        // licence asks that its text travel with the font. Easy to undo: this branch alone.
        const kind = kindOfPicture(bytes);
        const isText = isPlainText(bytes);
        if (held.sha256 !== null && now !== held.sha256) own.push(`${path}: ${of} is not the file the row was written from (sha256 now ${now.slice(0, 12)}, the row's ${held.sha256.slice(0, 12)}): an original is never changed`);
        if (!isText) own.push(`${path}: ${of}: a licence's original is a text, and its bytes are ${kind ? `a picture's (${kind}): a picture is kept under a picture's name, where its block is read` : isTypeface(bytes) ? 'a typeface\'s' : 'no text (empty, or not whole UTF-8)'}`);
        const changed = held.files.filter((f) => sha256(source.read(f)) !== now);
        for (const f of changed) own.push(`${f}: a licence that ships beside a font is not its original ${path} byte for byte: a licence's text travels unchanged`);
        words = `sha256 ${held.sha256 === null ? 'not in the row' : now === held.sha256 ? 'as the row holds' : 'NOT the row\'s'}, ${isText ? 'a licence\'s text beside a font: no block and no row are asked of it' : 'NOT a text by its bytes'}, ${changed.length ? 'the shipped file is NOT its copy' : 'the shipped file its copy byte for byte'}`;
        texts.push({ path, files: held.files, text: isText, sha256: held.sha256 === null ? null : now === held.sha256, copies: changed.length === 0, faults: own });
        state.set(path, words);
        faults.push(...own);
        continue;
      }
      if (namedFace(path)) {
        // A typeface among the originals: its sha256 as its pack's row holds it, its own row, its why-line.
        const row = faceRow.get(path) ?? null;
        const face = faceOf(path, bytes, row, recipePath, text);
        if (held.sha256 !== null && now !== held.sha256) own.push(`${path}: ${of} is not the file the row was written from (sha256 now ${now.slice(0, 12)}, the row's ${held.sha256.slice(0, 12)}): an original is never changed`);
        // Its own faults are said once, where its row is read; with no row of its own they are said here.
        if (row === null || row.dropped) own.push(...face.faults.map((f) => f.replace(`${path}: `, `${path}: ${of}: `)), `${path}: ${of} has no row in the table ${MARKS.pictures} of ${MARKS.ledger}`);
        words = `sha256 ${held.sha256 === null ? 'not in the row' : now === held.sha256 ? 'as the row holds' : 'NOT the row\'s'}, ${face.typeface ? `a typeface, ${face.why ? `no block (${face.why})` : 'NO line that says why it has no block'}` : 'NOT a typeface by its bytes'}, ${row === null || row.dropped ? 'NO row' : `row l.${row.line}`}`;
        state.set(path, words);
        faults.push(...own);
        continue;
      }
      const { mark, proof } = askOf(bytes);
      const row = rowOf.get(path) ?? null;
      const why = mark.block === true ? null : saysWhy(path, row, recipePath ? { path: recipePath, text: text(recipePath) } : null);
      if (held.sha256 !== null && now !== held.sha256) own.push(`${path}: ${of} is not the file the row was written from (sha256 now ${now.slice(0, 12)}, the row's ${held.sha256.slice(0, 12)}): an original is never changed`);
      if (mark.block !== true && why === null) own.push(`${path}: ${of} carries no block${mark.fault ? ` (${mark.fault})` : ''} and no line says why`);
      // An original outside the kept folders is judged nowhere else: its block must hold here.
      if (proof && proof.faults.length && !inFolders(path)) own.push(...proof.faults.map((f) => `${path}: ${of}: its block does not hold: ${f}`));
      if (row === null || row.dropped) own.push(`${path}: ${of} has no row in the table ${MARKS.pictures} of ${MARKS.ledger}`);
      words = `sha256 ${held.sha256 === null ? 'not in the row' : now === held.sha256 ? 'as the row holds' : 'NOT the row\'s'}, ${mark.block === true ? 'block' : why ? `no block (${why})` : 'NO block'}, ${row === null || row.dropped ? 'NO row' : `row l.${row.line}`}`;
    }
    state.set(path, words);
    faults.push(...own);
  }
  for (const f of traced.files) {
    const parts = [];
    if (f.sheet === null) parts.push('no row');
    else {
      parts.push(`${f.pack}, sheet ${f.sheet}, ${f.frames} frame${f.frames === 1 ? '' : 's'}`);
      if (f.code.length) parts.push(`made by code: ${f.code.join(', ')}`);
      for (const o of f.originals ?? []) parts.push(`from ${o} (${state.get(o)})`);
    }
    lines.push(`${f.file}: ships; ${parts.join('; ')}${f.faults.length ? '; FAULT' : ''}`);
  }
  faults.push(...traced.faults);
  lines.push(...sounds.map(soundLine));
  return { lines, faults, pictures, faces, texts, refused, lent, shipped: traced.files, sounds };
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
    `${r.faces.length ? `${count(r.faces.filter((f) => f.there).length, 'typeface')} named by a row; ` : ''}${r.texts.length ? `${count(r.texts.length, 'licence text')} beside a font held by sha256; ` : ''}${there.filter((p) => p.block === true).length} with a block, ${there.filter((p) => p.block === false).length} with none, ${there.filter((p) => p.block === null).length} not read; ` +
    `the refused model: ${r.refused ? `\`${r.refused.model}\` (${r.refused.maker ?? 'maker not in the terms table'})${r.lent ? `, read from this tree's ${MARKS.ledger} since the commit's does not name one yet` : ''}` : 'not named'}; ` +
    `${count(r.shipped.filter((f) => f.file.startsWith(`${MARKS.shipped}/`)).length, 'file')} under ${MARKS.shipped}/, ${count(r.shipped.filter((f) => !f.file.startsWith(`${MARKS.shipped}/`)).length, 'picture')} that ship from elsewhere, ${r.shipped.filter((f) => f.faults.length === 0).length} traced to ${r.shipped.some((f) => f.code.length) ? 'marked originals or to code' : 'marked originals'}; ${count(r.faults.length, 'fault')}`;
  mkdirSync(dirname(join(ROOT, MARKS.record)), { recursive: true });
  writeFileSync(join(ROOT, MARKS.record), `${JSON.stringify({ from, rev, refused: r.refused, rulesFromThisTree: r.lent, pictures: r.pictures, faces: r.faces, texts: r.texts, shipped: r.shipped, sounds: r.sounds, faults: r.faults }, null, 1)}\n`);
  for (const f of r.faults) console.log(`marks: FAULT ${f}`);
  console.log(`marks: ${r.faults.length ? 'FAIL' : 'PASS'}  ${summary}${soundGap(r.sounds)}; record: ${MARKS.record}`);
  process.exit(r.faults.length ? 1 : 0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
