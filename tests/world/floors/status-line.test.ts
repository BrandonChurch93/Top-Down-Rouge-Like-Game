// THE STATUS LINE IN THE FLOORS' SCRIPTS (row O2083 of work/OWED.md; the lead, Dec 10, 2026, 1:08 AM MT).
// Three scripts of the floors drew at a page's foot a sentence the lead withdrew; since 5c3ea6fb each draws the status
// line in its place. THE RULE HELD HERE: (1) no script of the floors' folders writes the withdrawn sentence; (2) a
// script that names the ruling writes the status line WHOLE, word for word; (3) on the three pages the line, which
// is drawn as one line and never wrapped, is no longer than the page's room, MEASURED with each script's own type by
// assets-src/floor-la1/status_line.py into proof/status-line-fit.json, and no script changed since that measure.
import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..', '..', '..');
const LINE = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.";
/** The withdrawn sentence, in pieces so that this file holds neither it nor its end. */
const WITHDRAWN = ['Whether generated pictures may ship in the game that is sold', ' is open until Brandon names the acc', "ount's plan."].join('');
/** The withdrawn sentence's last words, by their count of letters: a script that kept only its end is found too. */
const TAIL = 'names the account.s plan.'.length;
const FOLDERS = ['assets-src/floor-la1', 'assets-src/walls-la1', 'assets-src/props-la1', 'assets-src/floor-la2', 'assets-src/walls-la2', 'assets-src/props-la2', 'assets-src/ui-ribbon-card', 'tests/world/floors', 'src/world/floors'];
const THREE = ['assets-src/floor-la1/proof_lay.py', 'assets-src/floor-la1/proof_crowd.py', 'assets-src/walls-la1/proof.py'];
const RECORD = 'assets-src/floor-la1/proof/status-line-fit.json';

function scripts(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === 'proof' || n === 'original' || n === 'node_modules' || n === '__pycache__' ? [] : scripts(p);
    return /\.(py|mjs|ts)$/.test(n) ? [p] : [];
  });
}
/** A script's text as the words it writes: a quote's escape taken away, two pieces of one sentence on two lines joined. */
function words(file: string): string {
  return readFileSync(file, 'utf8').split("\\'").join("'").replace(/['"]\s*\n\s*f?['"]/g, '');
}
const rel = (p: string) => p.slice(ROOT.length + 1).split('\\').join('/');
const ALL = FOLDERS.flatMap((f) => scripts(join(ROOT, f)));

describe('the status line in the floors\' scripts (row O2083)', () => {
  it('no script of the floors\' folders writes the withdrawn sentence', () => {
    expect(ALL.length).toBeGreaterThan(THREE.length);
    expect(ALL.filter((p) => words(p).includes(WITHDRAWN) || words(p).includes(WITHDRAWN.slice(-TAIL))).map(rel)).toEqual([]);
  });

  it('a script that names the ruling writes the status line whole, word for word', () => {
    const naming = ALL.filter((p) => /Generated pictures are in the game|Partner's ruling of Dec 4/.test(words(p)));
    expect(naming.map(rel)).toEqual(expect.arrayContaining(THREE));
    expect(naming.filter((p) => !words(p).includes(LINE)).map(rel)).toEqual([]);
  });

  it('on the three pages the line is no longer than the page\'s room, measured with each script\'s own type; no script changed since', () => {
    expect(existsSync(join(ROOT, RECORD)), `${RECORD}: python3 assets-src/floor-la1/status_line.py`).toBe(true);
    const record = JSON.parse(readFileSync(join(ROOT, RECORD), 'utf8')) as { line: string; pages: { script: string; sha256: string; width: number; margin: number; room_px: number; line_px: number; fits: boolean }[] };
    expect(record.line).toBe(LINE);
    expect(record.pages.map((p) => p.script)).toEqual(THREE);
    for (const p of record.pages) {
      expect(createHash('sha256').update(readFileSync(join(ROOT, p.script))).digest('hex'), `${p.script} changed since the measure: python3 assets-src/floor-la1/status_line.py`).toBe(p.sha256);
      expect(p.room_px, p.script).toBe(p.width - 2 * p.margin);
      expect(p.line_px, p.script).toBeGreaterThan(0);
      expect(p.line_px, `${p.script}: the line runs past the page`).toBeLessThanOrEqual(p.room_px);
      expect(p.fits, p.script).toBe(true);
    }
  });

  // THE SWEEP REACHES THE WHOLE PIECE (row O3986 of work/OWED.md; a find of the floors' builder's own sweep of his
  // tests' teeth, Dec 14, 2026, by reads): the list of this file names nine folders where its sister file
  // git-words.test.ts names twelve, so the scripts of the light and of the look are read by neither case above.
  // WHO NEEDS IT: the first clause of THE RULE HELD HERE, "no script of the floors' folders", and the sister's list,
  // which holds these three among the floors' folders. The three are named here once more, as the row's own memory.
  it('the sweep reaches the scripts of the light and of the look too, as its sister file git-words.test.ts does (row O3986)', () => {
    for (const folder of ['tests/world/light', 'src/world/light', 'src/core/look']) {
      expect(ALL.map(rel).filter((p) => p.startsWith(`${folder}/`)).length, `${folder}: its scripts in the sweep`).toBeGreaterThan(0);
    }
  });
});
