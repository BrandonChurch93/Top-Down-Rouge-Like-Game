// npm run pack: a reviewers' pack (kit/05-ARCHITECTURE.md, the helper commands: "reviewer packs", and "`pack`
// is the template's command for reviewer packs"; kit/07-QUALITY-BAR.md, Packs: "Use neutral file names,
// consistent formatting and full-detail crops where they show a fault. Send files, not repo access. Keep the
// key to the names private until the reviews are in."; kit/shared/quality-bar.md, point 30: a fresh reviewer
// "gets files only" and "File names are neutral").
//
//   node tools/pack.mjs --name <pack> <picture> <picture> ...        whole pictures
//   --crop <picture>:x,y,w,h    a part of a picture at full size, as often as needed (a fault's place)
//   --fit <w>x<h>               every picture made to fit one box (never larger), so that size tells nothing
//   --salt <word>               another order of the same pictures
//   --out <folder> --key <file> other places for the pack and for its key (the key never inside the pack)
//
// The pack is a folder of PNG files named 01.png, 02.png and so on, and nothing else: the folder is what is
// sent. Each file is written from the pixels alone, so it carries no name, no path, no text, no time and no
// maker's block of the picture it came from. The key (which number is which picture, with paths, boxes and
// sha256s, and the code and machine that made the pack) is written apart, in out/work/pack-keys/, and is not
// sent. The command judges nothing: exit 0 when the pack and its key were written.
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { relative } from 'node:path';
import { args, at } from './lib.mjs';
import { crop, fit, pixelsSha256, sha256 } from './lib/png.mjs';
import { boxOf, many, named, readPictures, sizeOf, sourceOf, writePicture, writeRecord } from './lib/picture-files.mjs';

export const PACK = { folder: 'out/work/pack', keys: 'out/work/pack-keys', own: /^\d+\.png$/ };

/** `<picture>:x,y,w,h` as its two parts; the last colon divides, so a path may hold one. */
export function cropAsked(words) {
  const cut = String(words).lastIndexOf(':');
  const box = cut > 0 ? boxOf(words.slice(cut + 1)) : null;
  if (!box) throw new Error(`--crop is <picture>:x,y,w,h in whole pixels, and "${words}" is not`);
  return { file: words.slice(0, cut), box };
}

/** A pack's name: letters, digits, dots, dashes and underscores, and no folder. */
export const packName = (word) => (typeof word === 'string' && /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(word) ? word : null);

/**
 * The order of a pack and its neutral names.
 * PICK (kit/07-QUALITY-BAR.md l.119, Packs: "Use neutral file names"; the kit does not say in what order the
 * files stand): the order is by the sha256 of each picture's pixels with the salt, so it follows neither the
 * order the builder named them in nor their paths, and the same pictures give the same pack again. Easiest to
 * undo: another order is one line here.
 * @param {{ pixels: string }[]} items each with the sha256 of its pixels
 * @param {string} [salt]
 */
export function neutralOrder(items, salt = '') {
  const keyed = items.map((item) => ({ item, key: sha256(`${salt}:${item.pixels}`) }));
  keyed.sort((p, q) => (p.key < q.key ? -1 : p.key > q.key ? 1 : 0));
  const digits = Math.max(2, String(items.length).length);
  return keyed.map(({ item }, i) => ({ ...item, name: `${String(i + 1).padStart(digits, '0')}.png` }));
}

/** Is a path inside a folder (or the folder itself)? */
export function inside(file, folder) {
  const rel = relative(at(folder), at(file));
  return rel === '' || (!rel.startsWith('..') && !/^([A-Za-z]:)?[\\/]/.test(rel));
}

/** What a reviewer could tell the pictures apart by, besides what they show: said in plain words, never a failure. */
export function tells(files, fitted = false) {
  const out = [];
  const sizes = new Set(files.map((f) => `${f.width} x ${f.height}`));
  if (sizes.size > 1) out.push(`the pictures are of ${sizes.size} sizes (${[...sizes].join('; ')})${fitted ? ', for their shapes differ or some are smaller than the box' : ': --fit <w>x<h> brings them into one box'}`);
  const seen = new Map();
  for (const f of files) seen.set(f.pixels, [...(seen.get(f.pixels) ?? []), f.name]);
  for (const names of seen.values()) if (names.length > 1) out.push(`${names.join(' and ')} show the same pixels`);
  return out;
}

async function main() {
  const a = args();
  const argv = process.argv.slice(2);
  const name = packName(a.name);
  if (!name) { console.error('pack: name the pack: --name <word of letters, digits, dots, dashes and underscores>, then the pictures.'); return 1; }
  const crops = many(argv, 'crop').map(cropAsked);
  if (a._.length + crops.length === 0) { console.error('pack: name the pictures of the pack, and --crop <picture>:x,y,w,h for a part at full size.'); return 1; }
  const box = a.fit === undefined ? null : sizeOf(a.fit);
  if (a.fit !== undefined && !box) { console.error(`pack: --fit is width x height in pixels, as 1920x1080, and "${a.fit}" is not.`); return 1; }
  const folder = typeof a.out === 'string' ? a.out : `${PACK.folder}/${name}`;
  const key = typeof a.key === 'string' ? a.key : `${PACK.keys}/${name}.json`;
  if (inside(key, folder)) { console.error(`pack: the key ${key} would lie in the pack ${folder}: the key is kept apart from the files that are sent.`); return 1; }
  if (existsSync(at(folder))) {
    const others = readdirSync(at(folder)).filter((f) => !PACK.own.test(f));
    if (others.length > 0) { console.error(`pack: the folder ${folder} holds what a pack does not write (${others.slice(0, 3).join(', ')}${others.length > 3 ? ', ...' : ''}): name another, or empty it.`); return 1; }
  }
  const read = await readPictures([...a._, ...crops.map((c) => c.file)]);
  // Whole pictures first, then the crops; each is cut and fitted before a file is written.
  const made = read.map((picture, i) => {
    const asked = i < a._.length ? null : crops[i - a._.length].box;
    const part = asked ? crop(picture, asked) : picture;
    const shown = box ? fit(part, box.w, box.h) : { width: part.width, height: part.height, data: part.data };
    return { from: sourceOf(picture), box: asked, scale: shown.width / part.width, picture: shown, pixels: pixelsSha256(shown) };
  });
  const ordered = neutralOrder(made, typeof a.salt === 'string' ? a.salt : '');
  if (existsSync(at(folder))) for (const f of readdirSync(at(folder))) rmSync(at(folder, f));
  mkdirSync(at(folder), { recursive: true });
  const files = ordered.map((o) => ({ name: o.name, ...writePicture(`${folder}/${o.name}`, o.picture), pixels: o.pixels, from: o.from, box: o.box, scale: o.scale }));
  const notes = tells(files, box !== null);
  const record = await writeRecord(key, {
    command: 'pack', pack: name, folder: named(folder), format: 'png', fit: box, salt: typeof a.salt === 'string' ? a.salt : '',
    note: 'The key to the names. It is not sent with the pack and is kept private until the reviews are in (kit/07-QUALITY-BAR.md, Packs).',
    tells: notes, files,
  });
  console.log(`pack: ${named(folder)}/  ${files.length} file${files.length === 1 ? '' : 's'}, ${files[0].name} to ${files[files.length - 1].name}, PNG, pixels alone${box ? `, each fitted into ${box.w} x ${box.h}` : ''}; ${crops.length} of them a crop at full size`);
  for (const n of notes) console.log(`pack: to know: ${n}`);
  console.log(`pack: the key (not sent): ${record}`);
  return 0;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/pack.mjs')) main().then((c) => process.exit(c), (e) => { console.error(`pack: ${e.message ?? e}`); process.exit(1); });
