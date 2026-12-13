// THE PART OF THE FIVE STATUS MARKS, LAID FROM THE MARKS PAINTER'S CUT (the lead's order of Dec 8, 2026,
// 8:57 AM MT and his ruling of 9:18 AM MT: the pack `common`, the folder assets-src/status-mark/ the sheets
// builder's, "the copies of the five cuts and of the two references are held byte for byte to the marks
// painters files by your test; his files stay the ones of record; a recut is his, and your script lays the
// copies anew").
//
//   node pipeline/art/dev/status-mark.mjs            lays assets-src/status-mark/ anew (the copies and part.json)
//   node pipeline/art/dev/status-mark.mjs --check    writes nothing; exit 1 where the folder is not what it would lay
//
// WHY COPIES: the packer takes a part's files from the part's own folder alone (PACK.md, "A part's folder";
// a path that leaves it is refused), and a frame's `from` must lie in it. The marks painter's cut stays where
// he cuts it (assets-src/marks/status/, written by src/world/marks/dev/status-cut.mjs), with his list in the
// packs' own form beside it. That list is read here for everything: which five, the file of each and its
// sha256, the references each was cut from and theirs, and the pixels his cut holds to 1 L. Nothing is typed
// here but the names of the two folders, the pack and the word of the closer cut.
//
// Each file is checked by the sha256 his list says BEFORE it is copied: a cut that moved beside its list is
// refused by name and nothing is written. A list that is no JSON, no { }, or whose frame or sheet is not of
// the shape read here is refused by the list's path and the fault, never by a parser's word alone
// (tests/world/sheets/status-mark-words.test.ts). The same bytes on every run; no clock is read.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, SHARED_PACK } from '../pack.mjs';

export const STATUS_MARK = {
  /** The part's folder: the sheets builder's. Its last name is the part's name, by which the frames reach the game. */
  part: 'assets-src/status-mark',
  /** The marks painter's list of his cut, in the packs' own form; his files lie beside it. */
  list: 'assets-src/marks/status/pack.json',
  /** The pack every land loads (the lead's ruling of 9:18 AM MT: "THE PACK common: YES"). */
  pack: SHARED_PACK,
  /**
   * THE WORD OF THE CLOSER CUT the part says: the list of the starts a ride may begin at, whose least row the
   * packer takes (his ruling, way (A)). His cut lies at the pack's size over that row, so the five go in pixel
   * for pixel.
   */
  closer: 'field_zoom_start_choices',
  /** Where the references lie in the part's folder (PACK.md, THE MARK: `original/...`). */
  originals: 'original',
};

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * What the folder holds when it is laid: every file by its path in the folder with its bytes. Throws by name
 * where his list and his files do not agree, or where the list is not of the shape read here.
 * @param {string} [root]
 * @returns {Map<string, Buffer>}
 */
export function plan(root = ROOT) {
  const listText = readFileSync(join(root, STATUS_MARK.list), 'utf8');
  const from = dirname(STATUS_MARK.list);
  const part = basename(STATUS_MARK.part);
  const say = (m) => { throw new Error(`${STATUS_MARK.list}: ${m}`); };
  const own = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
  let list;
  try { list = JSON.parse(listText); } catch (e) { say(`is not JSON (${e.message})`); }
  if (!own(list)) say('holds no list (a { } with its "frames")');
  if (!(list.pxPerL > 0)) say('no "pxPerL"');
  const files = new Map();
  const frames = [];
  for (const [name, f] of Object.entries(list.frames ?? {})) {
    const [of, look, ...more] = name.split('/');
    if (of !== part || !look || more.length) say(`the frame ${name} is not one of the part ${part}`);
    if (!own(f)) say(`the frame ${name} is no { } of its own`);
    const sheet = list.sheets?.[f.sheet];
    if (!own(sheet)) say(`the frame ${name} names no sheet`);
    if (typeof sheet.file !== 'string' || !sheet.file) say(`the frame ${name} names a sheet of no file`);
    // a cut file is one mark, whole: the part's frame is the file
    if (f.x !== 0 || f.y !== 0 || f.w !== sheet.width || f.h !== sheet.height) say(`the frame ${name} is not the whole of ${sheet.file}`);
    const cut = readFileSync(join(root, from, sheet.file));
    if (sha256(cut) !== sheet.sha256) say(`${from}/${sheet.file} is not the file the list names (sha256 ${sha256(cut)}, listed ${sheet.sha256})`);
    files.set(`${look}.png`, cut);
    const made = [];
    for (const sum of Array.isArray(f.from) ? f.from : []) {
      const path = list.originals?.[sum];
      if (typeof path !== 'string') say(`the frame ${name} is cut from ${sum}, which the list's "originals" does not name`);
      const bytes = readFileSync(join(root, path));
      if (sha256(bytes) !== sum) say(`${path} is not the reference the list names (sha256 ${sha256(bytes)}, listed ${sum})`);
      const to = posix.join(STATUS_MARK.originals, basename(path));
      if (files.has(to) && Buffer.compare(files.get(to), bytes) !== 0) say(`two references are named ${basename(path)}`);
      files.set(to, bytes);
      made.push(to);
    }
    if (!made.length) say(`the frame ${name} names no reference it was cut from`);
    frames.push({ name: look, file: `${look}.png`, from: made.length === 1 ? made[0] : made });
  }
  if (!frames.length) say('no frame');
  const line = listText.split('\n').findIndex((l) => /^\s*"pxPerL"\s*:/.test(l)) + 1;
  const manifest = {
    part,
    pack: STATUS_MARK.pack,
    size: {
      px: list.pxPerL,
      L: 1,
      closer: STATUS_MARK.closer,
      pick: `${STATUS_MARK.list} l.${line}: the marks painter's cut holds this many px to 1 L (his src/world/marks/dev/status-cut.mjs: the pack's size over the least start of the view). A size of his files, written here by pipeline/art/dev/status-mark.mjs, and no number of the game.`,
    },
    anchor: 'centre',
    alpha: 'asis',
    frames,
  };
  files.set('part.json', Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`));
  return files;
}

/** Every file under a folder, by its path in it with `/`. */
function under(dir, at = '') {
  const out = [];
  for (const name of readdirSync(join(dir, at)).sort()) {
    const rel = at ? `${at}/${name}` : name;
    if (statSync(join(dir, rel)).isDirectory()) out.push(...under(dir, rel));
    else out.push(rel);
  }
  return out;
}

/** Proof pictures of the part may lie in the folder (the rule of the proofs): no file of the pack. */
const PROOF = 'proof/';

/**
 * What stands between the folder and what the script would lay: one line a fault, none where it is laid.
 * @param {string} [root]
 * @returns {string[]}
 */
export function laid(root = ROOT) {
  const want = plan(root);
  const dir = join(root, STATUS_MARK.part);
  const faults = [];
  if (!existsSync(dir)) return [`${STATUS_MARK.part} is not there (run node pipeline/art/dev/status-mark.mjs)`];
  for (const [rel, bytes] of want) {
    const path = join(dir, rel);
    if (!existsSync(path)) faults.push(`${STATUS_MARK.part}/${rel} is not there`);
    else if (Buffer.compare(readFileSync(path), bytes) !== 0) faults.push(`${STATUS_MARK.part}/${rel} is not the marks painter's file byte for byte (run node pipeline/art/dev/status-mark.mjs)`);
  }
  for (const rel of under(dir)) if (!want.has(rel) && !rel.startsWith(PROOF)) faults.push(`${STATUS_MARK.part}/${rel} is no file this script lays`);
  return faults;
}

/** Lay the folder anew: what the script does not lay is taken out (but for the proofs), then every file written. */
export function write(root = ROOT) {
  const want = plan(root);
  const dir = join(root, STATUS_MARK.part);
  if (existsSync(dir)) for (const rel of under(dir)) if (!want.has(rel) && !rel.startsWith(PROOF)) rmSync(join(dir, rel));
  for (const [rel, bytes] of want) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), bytes);
  }
  return want;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const faults = laid();
    for (const f of faults) console.error(`status-mark: ${f}`);
    if (faults.length) process.exit(1);
    console.log(`status-mark: ${STATUS_MARK.part} is as the marks painter's cut lays it`);
  } else {
    const files = write();
    let sum = 0;
    for (const [rel, bytes] of files) { sum += bytes.length; console.log(`status-mark: ${posix.join(STATUS_MARK.part, rel)}  ${bytes.length} bytes  ${sha256(bytes).slice(0, 12)}`); }
    console.log(`status-mark: ${files.size} files, ${sum} bytes; then: npm run art`);
  }
}
