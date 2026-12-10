// THE GAME CARRIES NO LICENCE LINE OF ITS OWN (row O1218 of work/OWED.md; the lead's update 25, Decision 253 (c),
// `kit/PROGRESS.md`, as the keeper's row gives it: "the game carries NO copyright or licence line of its own (no
// licence file at the root, none in `package.json` or `index.html`); CARRIED beside the font Vollkorn is its SIL
// Open Font License 1.1"; the manager's BUILD-53, point 13: "OFL.txt STAYS."; "The row Licences, when it is
// built, shows the typefaces' notices alone and no line of the game's own.").
//
// That a font's licence stands beside it is held already (tests/doorways/rights.test.ts, M12.13;
// tests/world/kit/ui_kit.test.ts, "ships the face with its licence beside it"). What no test of main held is the
// other side of the decision, read here on the real files: no licence file at the root, no licence word in
// `package.json`, no licence or copyright line in `index.html`, and no licence file that ships but a font's own.
// What a licence is called and what a font is are the rights reader's words (src/app/doorways/rights.mjs), with
// no list of this file's own. The row Licences itself is not built on main; nothing of it is asked here.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { LICENCE_NAME, SHIPS_FROM, shipped } from '../../src/app/doorways/rights.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
// The test's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that reads
// carried files names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
/** A word of a licence or of a copyright, as a line of a page or a key of the package would carry it. */
const OWN_LINE = /licen[cs]e|copyright|©|&copy;|&#0*169;|&#x0*a9;/i;

/** Every file under a folder, as a path from the root with forward slashes. */
function under(folder: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(ROOT, folder), { withFileTypes: true })) {
    const path = `${folder}/${entry.name}`;
    if (entry.isDirectory()) out.push(...under(path)); else out.push(path);
  }
  return out;
}
const folderOf = (path: string): string => path.slice(0, path.lastIndexOf('/'));
const nameOf = (path: string): string => path.slice(path.lastIndexOf('/') + 1);

describe('the game carries no licence or copyright line of its own (Decision 253 (c); BUILD-53, point 13)', () => {
  it('no licence file stands at the root', () => {
    expect(readdirSync(ROOT).filter((name) => LICENCE_NAME.test(name))).toEqual([]);
  }, READ_MS);

  it('`package.json` names no licence', () => {
    const pack = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as Record<string, unknown>;
    expect(Object.keys(pack).filter((key) => OWN_LINE.test(key))).toEqual([]);
  }, READ_MS);

  it('`index.html` holds no licence or copyright line', () => {
    const lines = readFileSync(join(ROOT, 'index.html'), 'utf8').split('\n');
    expect(lines.filter((line) => OWN_LINE.test(line))).toEqual([]);
  }, READ_MS);

  it('every licence file that ships is a font\'s own: it stands in a font\'s folder, and one ships', () => {
    const fonts = new Set(shipped().filter((file) => file.kind === 'font').map((file) => folderOf(file.file)));
    const licences = SHIPS_FROM.flatMap((folder) => under(folder)).filter((path) => LICENCE_NAME.test(nameOf(path)));
    expect(licences.length, 'the font that ships carries its licence').toBeGreaterThan(0);
    expect(licences.filter((path) => !fonts.has(folderOf(path)))).toEqual([]);
  }, READ_MS);
});
