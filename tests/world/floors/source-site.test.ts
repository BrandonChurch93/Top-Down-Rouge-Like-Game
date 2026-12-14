// THE GAME'S OWN PAGE SERVED FROM THE SOURCE, ITS PACKS FROM A FOLDER OF out/ (row O1311 of work/OWED.md: "the game's
// own page with the cut in it"; the lead, Dec 10, 2026, 1:08 AM MT). A still of the game's own page needed a built
// site and the pack of the day under public/assets/; on a seat with little room neither is made. The door of
// tests/world/floors/dev/source-site.mjs answers the page's asking for a pack from a folder the game's own packer
// wrote under out/. THE RULE HELD HERE: a pack that folder holds is answered from it ALONE (never mixed with an older
// pack under public/assets/); a pack it does not hold is left to the page's own folder; nothing outside the folder is
// ever answered; the door reads no clock and no random number, and writes nothing into public/ nor into dist/.
import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { withoutLineComment } from './code';
import { packAnswer, PACKS_AT } from './dev/source-site.mjs';

const ROOT = join(__dirname, '..', '..', '..');
/** What the door and the still script may not read: a clock of the machine, an unseeded random number. */
const FORBIDDEN = [/Math\s*\.\s*random/, /Date\s*\.\s*now/, /performance\s*\.\s*now/, /new\s+Date\s*\(/, /\bsetInterval\s*\(/, /crypto\s*\.\s*getRandomValues/];
/** The lines of a script's text, each without its comment, that read one of those. */
const clockLines = (text: string): string[] => text.split('\n').map(withoutLineComment).filter((line) => FORBIDDEN.some((re) => re.test(line)));

function scratch(): string {
  const dir = mkdtempSync(join(tmpdir(), 'floors-source-site-'));
  mkdirSync(join(dir, 'la1'));
  writeFileSync(join(dir, 'la1', 'pack.json'), '{}');
  writeFileSync(join(dir, 'la1', 'sheet 0.png'), 'x');
  return dir;
}

describe('the door of the game\'s own page served from the source (tests/world/floors/dev/source-site.mjs)', () => {
  it('the page asks for its packs where the game\'s loader says they lie', () => {
    const load = readFileSync(join(ROOT, 'src', 'world', 'sheets', 'load.ts'), 'utf8');
    const said = /export const ASSETS = '\.\/(assets\/)';/.exec(load);
    expect(said, 'src/world/sheets/load.ts names where the packs lie').not.toBeNull();
    expect(PACKS_AT).toBe(`/${said![1]}`);
  });

  it('a file of a pack the folder holds is answered from the folder', () => {
    const dir = scratch();
    try {
      expect(packAnswer(`${PACKS_AT}la1/pack.json`, dir)).toEqual({ kind: 'file', file: join(dir, 'la1', 'pack.json') });
      expect(packAnswer(`${PACKS_AT}la1/pack.json?v=3`, dir), 'a question after the name is not a part of the name').toEqual({ kind: 'file', file: join(dir, 'la1', 'pack.json') });
      expect(packAnswer(`${PACKS_AT}la1/sheet%200.png`, dir), 'a name is read as the page wrote it').toEqual({ kind: 'file', file: join(dir, 'la1', 'sheet 0.png') });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it('a pack the folder holds is never mixed with another: a file it lacks is missing, not left to public/assets/', () => {
    const dir = scratch();
    try {
      expect(packAnswer(`${PACKS_AT}la1/sheet-9.png`, dir)).toEqual({ kind: 'missing' });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it('a pack the folder does not hold, and what is no pack at all, is left to the page\'s own folder', () => {
    const dir = scratch();
    try {
      expect(packAnswer(`${PACKS_AT}ui/pack.json`, dir)).toEqual({ kind: 'own' });
      expect(packAnswer('/src/main.ts', dir)).toEqual({ kind: 'own' });
      expect(packAnswer('/', dir)).toEqual({ kind: 'own' });
      expect(packAnswer(PACKS_AT, dir)).toEqual({ kind: 'own' });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

  it('nothing outside the folder is answered', () => {
    const dir = scratch();
    try {
      writeFileSync(join(dir, '..', 'floors-source-site-outside.txt'), 'x');
      for (const url of [`${PACKS_AT}la1/../../floors-source-site-outside.txt`, `${PACKS_AT}la1/%2e%2e/%2e%2e/floors-source-site-outside.txt`, `${PACKS_AT}../floors-source-site-outside.txt`]) {
        expect(packAnswer(url, dir).kind, url).not.toBe('file');
      }
    } finally { rmSync(dir, { recursive: true, force: true }); rmSync(join(dir, '..', 'floors-source-site-outside.txt'), { force: true }); }
  });

  it('the door and the still script read no clock of the machine and no unseeded random number, and write nothing into public/ nor dist/', () => {
    for (const file of ['source-site.mjs', 'game-still.mjs']) {
      const text = readFileSync(join(ROOT, 'tests', 'world', 'floors', 'dev', file), 'utf8');
      const code = text.split('\n').map(withoutLineComment);
      expect(clockLines(text), file).toEqual([]);
      expect(code.filter((line) => /(writeFileSync|mkdirSync|rmSync|copyFileSync)\s*\([^)]*['"`](public|dist)\b/.test(line)), file).toEqual([]);
    }
    const still = readFileSync(join(ROOT, 'tests', 'world', 'floors', 'dev', 'game-still.mjs'), 'utf8');
    expect(still, 'the still script can be asked for the page from the source').toMatch(/a\.source/);
    expect(still, 'from the source no site is built').toMatch(/if \(!FROM_SOURCE\) ensureBuilt\(\);/);
  });

  // THE CONTROL (row O3991 of work/OWED.md; a find of the floors' builder's own sweep of his tests' teeth, Dec 14,
  // 2026, by reads): the cut took a line from its first two slashes on, an address's too, so what a line reads
  // after an address was never read (the door's own l.75 holds such an address; no clock stands after it today).
  // CURED in code.ts: two slashes that follow a colon are no comment.
  // WHO NEEDS IT: THE RULE HELD HERE, "the door reads no clock and no random number"; and the same case of
  // courtyard.test.ts and walls.test.ts, which read by this cut. Made here, of no file: a line that reads the
  // clock after an address, the call put together from pieces.
  it('THE CONTROL (row O3991): a clock read after an address on a line is found, and a comment is still left alone', () => {
    const call = ['Date', 'now()'].join('.');
    expect(clockLines(`const base = 'http://127.0.0.1/'; const t = ${call};`), 'after an address').toHaveLength(1);
    expect(clockLines(`const base = 1; // ${call}`), 'in a comment').toEqual([]);
    expect(clockLines(`const t = ${call};`), 'on a line of its own').toHaveLength(1);
  });

  // THE CONTROL (row O4015 of work/OWED.md; a find of floor reader 2, measured by him on Dec 14, 2026): the cut of
  // code.ts kept the code after an address of two slashes; it still cut the code after an address of three
  // (file:) and after two slashes typed inside a string, so a clock read there was not read. CURED in code.ts:
  // two slashes begin a comment only outside a string and not after a colon or an address's slashes.
  // WHO NEEDS IT: code.ts's own words, "so the code after an address on a line is read"; THE RULE HELD HERE, "the
  // door reads no clock and no random number". Made here, of no file, the call put together from pieces. The
  // last ask keeps a cut that never cuts from passing: a clock named in a true comment, after such an address
  // and such a string, is not found. The fifth line holds the colon's rule of code.ts (floor reader 2, Dec 14,
  // 2026): its address stands outside any string, as on a line of a string of many lines; the cut before the
  // cure read it too, and a walk that knew strings alone would cut there, earlier than that cut did.
  it('THE CONTROL (row O4015): a clock read after an address of three slashes, or after two slashes inside a string, is found', () => {
    const call = ['Date', 'now()'].join('.');
    const read: [string, string][] = [
      ['after an address of three slashes', `const at = 'file:///tmp/x'; const t = ${call};`],
      ['after two slashes inside a string', `const sep = '//'; const t = ${call};`],
      ['after two slashes inside a string of the two other kinds', `const sep = "a//b" + \`c//d\`; const t = ${call};`],
      ['after two slashes inside a string that holds its own quote behind a backslash', `const sep = 'it\\'s//'; const t = ${call};`],
      ['after an address that stands outside any string', `open http://127.0.0.1/x then; const t = ${call};`],
    ];
    expect(read.filter(([, line]) => clockLines(line).length !== 1).map(([what]) => what), 'the lines whose clock read the cut hides').toEqual([]);
    expect(clockLines(`const at = 'file:///tmp/x'; const sep = '//'; // ${call}`), 'in a true comment after such an address and such a string').toEqual([]);
  });
});
