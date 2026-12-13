// ROW O2152 of the keeper's book (Dec 12, 2026): THE TAKES OF THE PREPARED GIANTS THAT ARE NOT KEPT AND HOLD NO ROW.
//
// ASSETS.md, How this file is kept: "A take that is not kept gets no row here; it is counted in the part's
// `RECIPE.md` (how many takes, why this one was kept)." The list of pictures counts a picture under a part's
// `original/` that no row names as a picture WITH NO ROW, unless it stands under `original/not-kept/`
// (tests/tools/marks.test.ts holds that rule of the tool; the bodies' builder's parts keep theirs so). On
// 02dfdff035c829feb1a1b9021385ca3a125d15e6 thirteen takes of six prepared giants stood so, by floor reader 1's
// count by names: booked NOT KEPT in the part's takes.json with the cause, named by no row, and lying beside the
// kept takes under `original/`.
//
// WHAT IS HELD: a take a part's book says is not kept, and that no row of ASSETS.md names, stands under the
// part's `original/not-kept/` and nowhere else; nothing else stands there; and what stands there is named by no
// row. A take that is not kept but HAS a row (it was kept first and its row was written then, or its row says why
// it is not in use: "Rows are only ever added", "A picture that is dropped later keeps its row") stays where its
// row names it: no row is rewritten for this.
//
// The rule is one function over what a part's book says, which files stand and which rows stand, so that each
// clause is shown red here by a book made wrong in memory. It reads what is committed; it runs no script and no
// picture model. No number of the game is typed.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** The tests run from the repository's root, as the folder's other tests read it. */
const ROOT = '.';
const SRC = 'assets-src';
const ASIDE = 'original/not-kept';

/** A take as a part's prepared.json books it (written by src/world/bodies/big/dev/prepare.py from takes.json). */
interface Made { file: string; kept: boolean }

/** What the rule finds wrong in one part: `stands` says whether a path of the part is a file, `rowOf` whether a row names it. */
function faults(folder: string, made: Made[], aside: string[], stands: (path: string) => boolean, rowOf: (path: string) => boolean): string[] {
  const out: string[] = [];
  const here = (m: Made): string => `original/${m.file}.png`, there = (m: Made): string => `${ASIDE}/${m.file}.png`;
  for (const m of made) {
    const row = rowOf(`${SRC}/${folder}/${here(m)}`);
    if (m.kept || row) {
      // kept, or named by a row: it stays where the row names it
      if (!stands(here(m))) out.push(`${folder}/${here(m)}: ${m.kept ? 'a kept take' : 'a take a row names'} does not stand under original/`);
      if (stands(there(m))) out.push(`${folder}/${there(m)}: ${m.kept ? 'a kept take' : 'a take a row names'} stands under not-kept/`);
    } else {
      if (stands(here(m))) out.push(`${folder}/${here(m)}: not kept and named by no row, it stands beside the kept takes`);
      if (!stands(there(m))) out.push(`${folder}/${there(m)}: not kept and named by no row, it does not stand under not-kept/`);
    }
  }
  const booked = new Set(made.filter((m) => !m.kept).map((m) => `${m.file}.png`));
  for (const f of aside) {
    if (!booked.has(f)) out.push(`${folder}/${ASIDE}/${f}: the part's book names no such take that is not kept`);
    if (rowOf(`${SRC}/${folder}/${ASIDE}/${f}`)) out.push(`${folder}/${ASIDE}/${f}: a row of ASSETS.md names a take that is not kept`);
  }
  return out;
}

const folders = readdirSync(SRC).filter((f) => existsSync(join(SRC, f, 'prepared.json'))).sort();
const rows = readFileSync(join(ROOT, 'ASSETS.md'), 'utf8').split('\n').filter((l) => l.startsWith('| `'));
const rowOf = (path: string): boolean => rows.some((l) => l.startsWith(`| \`${path}\``));

describe('O2152: a take of a prepared giant that is not kept and holds no row stands under original/not-kept/', () => {
  it('reads the book of every prepared giant, and takes that are not kept stand in it', () => {
    expect(folders.length).toBeGreaterThan(0);
    const made = folders.flatMap((folder) => (JSON.parse(readFileSync(join(SRC, folder, 'prepared.json'), 'utf8')) as { made?: Made[] }).made ?? []);
    expect(made.filter((m) => !m.kept).length).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
  });

  it('on the committed folders: no such take stands beside the kept ones, and not-kept/ holds those and nothing else', () => {
    const off: string[] = [];
    for (const folder of folders) {
      const made = (JSON.parse(readFileSync(join(SRC, folder, 'prepared.json'), 'utf8')) as { made?: Made[] }).made ?? [];
      const dir = join(SRC, folder, ASIDE);
      const aside = existsSync(dir) ? readdirSync(dir).sort() : [];
      off.push(...faults(folder, made, aside, (p) => existsSync(join(SRC, folder, p)), rowOf));
    }
    expect(off).toEqual([]);
  });

  // THE CONTROLS: one part in memory, `a` kept with a row, `b` not kept with a row, `c` not kept with none.
  const MADE: Made[] = [{ file: 't1_a', kept: true }, { file: 't1_b', kept: false }, { file: 't1_c', kept: false }];
  const ROWS = new Set(['assets-src/p/original/t1_a.png', 'assets-src/p/original/t1_b.png']);
  const right = new Set(['original/t1_a.png', 'original/t1_b.png', 'original/not-kept/t1_c.png']);
  const check = (files: Set<string>, rowed = ROWS, made = MADE): string[] =>
    faults('p', made, [...files].filter((f) => f.startsWith(`${ASIDE}/`)).map((f) => f.slice(ASIDE.length + 1)), (p) => files.has(p), (p) => rowed.has(p));

  it('control: the part laid right has no fault', () => {
    expect(check(right)).toEqual([]);
  });

  it('control: a take not kept and with no row, left beside the kept ones, is named twice (it stands there; it does not stand aside)', () => {
    expect(check(new Set(['original/t1_a.png', 'original/t1_b.png', 'original/t1_c.png']))).toEqual([
      'p/original/t1_c.png: not kept and named by no row, it stands beside the kept takes',
      'p/original/not-kept/t1_c.png: not kept and named by no row, it does not stand under not-kept/',
    ]);
  });

  it('control: a kept take, and a take a row names, moved aside are each named', () => {
    expect(check(new Set(['original/not-kept/t1_a.png', 'original/t1_b.png', 'original/not-kept/t1_c.png']))).toEqual([
      'p/original/t1_a.png: a kept take does not stand under original/',
      'p/original/not-kept/t1_a.png: a kept take stands under not-kept/',
      'p/original/not-kept/t1_a.png: the part\'s book names no such take that is not kept',
    ]);
    expect(check(new Set(['original/t1_a.png', 'original/not-kept/t1_b.png', 'original/not-kept/t1_c.png']))).toEqual([
      'p/original/t1_b.png: a take a row names does not stand under original/',
      'p/original/not-kept/t1_b.png: a take a row names stands under not-kept/',
    ]);
  });

  it('control: a file under not-kept/ that the book does not name, and a row that names a take under not-kept/, are each named', () => {
    expect(check(new Set([...right, 'original/not-kept/t9_x.png']))).toEqual(['p/original/not-kept/t9_x.png: the part\'s book names no such take that is not kept']);
    expect(check(right, new Set([...ROWS, 'assets-src/p/original/not-kept/t1_c.png']))).toEqual(['p/original/not-kept/t1_c.png: a row of ASSETS.md names a take that is not kept']);
  });
});
