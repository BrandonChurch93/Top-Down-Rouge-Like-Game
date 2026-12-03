// The rights of what ships (game-plan/STORES.md section 4, l.180: "Rights: the ledger has a row for every file
// that ships, with the tool, the account, the plan and the date. Licence files stand beside the fonts.").
// Read by tests/doorways/rights.test.ts (M12.13).
//
// What this file does: it finds the pictures, the sounds and the fonts that ship, and says which of them the
// ledger does not cover. It does not read ASSETS.md itself: the one reader of the ledger is the tools agent's
// (tools/marks.mjs, `npm run marks`; the lead's mail of Dec 3, 2026, 1:46 AM MT, "One reader of it, not two").
// A shipped picture is a packed sheet: its row is the packer's pack.json, which names each original's path;
// the original's row is in ASSETS.md, and the reader joins the two by that path. A sound has a row a file. A
// font has a licence file beside it, laid by whoever lays the font.
//
// PICK (kit/05-ARCHITECTURE.md l.36, "public/ what ships"): a file ships when it lies under public/, or under
// src/ where a module can import it. The account and the plan stand in no file of the repo (the lead, the
// same mail, point 1), so no cell of them is asked here.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PICTURE_ENDINGS } from './picture-memory.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const SHIPS_FROM = ['public', 'src'];
export const READER = 'tools/marks.mjs';
export const READER_CALL = 'rightsOf';
export const ENDINGS = {
  picture: PICTURE_ENDINGS,
  sound: ['ogg', 'oga', 'opus', 'mp3', 'm4a', 'aac', 'wav', 'flac', 'weba'],
  font: ['ttf', 'otf', 'woff', 'woff2'],
};
/** A licence file's name: the fonts of the plan are under the Open Font License (game-plan/STORES.md section 7). */
export const LICENCE_NAME = /^(OFL|LICEN[CS]E|COPYING)(\b|[._-])/i;

const kindOf = (name) => {
  const ending = name.split('.').pop().toLowerCase();
  return Object.keys(ENDINGS).find((k) => ENDINGS[k].includes(ending)) ?? null;
};

/** The pictures, sounds and fonts that ship, each by its path from the repo's root. */
export function shipped(root = ROOT) {
  const found = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else {
        const kind = kindOf(name);
        if (kind !== null) found.push({ kind, file: relative(root, path).split(sep).join('/') });
      }
    }
  };
  for (const from of SHIPS_FROM) if (existsSync(join(root, from))) walk(join(root, from));
  return found;
}

/** Whether a licence file stands in a font's own folder. */
export function licenceBeside(file, root = ROOT) {
  const dir = join(root, dirname(file));
  return existsSync(dir) && readdirSync(dir).some((name) => LICENCE_NAME.test(name));
}

/**
 * What the ledger owes for a list of shipped files.
 * `read` is the reader's answer for the pictures and the sounds, or null where no reader stands:
 *   pictures: for each file, the originals its sheet was packed from, each with the line of its row of
 *             ASSETS.md or null; `originals: null` where no pack.json names the sheet; `code`, the parts
 *             on the sheet that code made, with no generated picture behind them;
 *   sounds:   for each file, the line of its row of ASSETS.md, or null.
 */
export function owed(files, read, licence = licenceBeside) {
  const faults = [];
  const pictures = files.filter((f) => f.kind === 'picture');
  const sounds = files.filter((f) => f.kind === 'sound');
  if ((pictures.length > 0 || sounds.length > 0) && read === null) {
    faults.push(`${pictures.length} pictures and ${sounds.length} sounds ship and the reader of the ledger (${READER}, \`${READER_CALL}\`) is not in this tree`);
  } else {
    for (const { file } of pictures) {
      const got = read.pictures.find((p) => p.file === file);
      if (!got || got.originals === null) faults.push(`${file}: a picture that ships with no pack.json that names it`);
      // A sheet of parts that code made has no original by right (the reader's `code`: the parts whose
      // manifest says "made": "code", the bodies' contact shadow for one).
      else if (got.originals.length === 0 && (got.code ?? []).length === 0) faults.push(`${file}: its pack.json names no original, and no part of it is made by code`);
      else for (const o of got.originals) if (o.row === null) faults.push(`${file}: its original ${o.path} has no row in ASSETS.md`);
    }
    for (const { file } of sounds) {
      const got = read.sounds.find((s) => s.file === file);
      if (!got || got.row === null) faults.push(`${file}: a sound that ships with no row in ASSETS.md`);
    }
  }
  for (const { file } of files.filter((f) => f.kind === 'font')) {
    if (!licence(file)) faults.push(`${file}: a font that ships with no licence file beside it`);
  }
  return faults;
}

/** The reader's answer for these files; null where the reader, or its call, is not in this tree. */
export async function readLedger(files, root = ROOT) {
  const path = join(root, READER);
  if (!existsSync(path)) return null;
  const reader = await import(pathToFileURL(path).href);
  if (typeof reader[READER_CALL] !== 'function') return null;
  return reader[READER_CALL]({
    pictures: files.filter((f) => f.kind === 'picture').map((f) => f.file),
    sounds: files.filter((f) => f.kind === 'sound').map((f) => f.file),
  });
}
