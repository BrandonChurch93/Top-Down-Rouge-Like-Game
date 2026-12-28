// The notes of the store seams' ledger (tools/store-seams.tsv) say what is in the tree (row O328 of work/OWED.md:
// l.28 and l.29 said of two seams "no test is titled ... yet" while tests/app/store-seams.test.ts opened tests
// under those titles). The gate reads a seam's tests by their titles and never by a note, so a stale note turned
// no line red: this file holds the notes themselves.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SEAMS, noteFaults, seamsTitled } from '../../tools/seams.mjs';
import { seamsLedger } from '../../tools/lib/game-data.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const row = (n: number, how: string, proof: string, note: string) => ({ n: String(n), opens: 'x', due: '', how, proof, owner: 'an owner', note });
const A = 'tests/a/one.test.ts';
const B = 'tests/b/two.test.ts';

describe('the seams a test file is titled for', () => {
  it('reads the number after M12. where a title opens with it, in any of the three quotes', () => {
    const text = [
      "describe('M12.3: a doorway', () => {",
      '  it("M12.3: waits", () => {});',
      '  it(`M12.11: ${shape}: a card`, () => {});',
      "  it('reads M12.4 in its words and is not titled so', () => {});",
      '});',
    ].join('\n');
    expect(seamsTitled(text)).toEqual([3, 11]);
    expect(seamsTitled('no seam here')).toEqual([]);
  });
});

describe('the faults of the ledger\'s notes', () => {
  const tests = [{ file: A, seams: [3] }, { file: B, seams: [3, 4] }];
  it('a row with no proof of its own, whose seam has tests, names one of their files', () => {
    expect(noteFaults([row(3, 'none', 'none', '')], tests)).toEqual([
      `seam 3: its row names no proof and its note names none of the files whose tests are titled M12.3: (${A}, ${B})`,
    ]);
    expect(noteFaults([row(3, 'none', 'none', `the owner's tests titled \`M12.3: ...\` in ${B}`)], tests)).toEqual([]);
  });
  it('a row with no proof whose seam has no test says nothing of a file and is no fault', () => {
    expect(noteFaults([row(15, 'none', 'none', 'the lead ruled this line Phase 6')], tests)).toEqual([]);
  });
  it('a row with a proof of its own need name no test file', () => {
    expect(noteFaults([row(4, 'command', 'node a/check.mjs', 'the owner\'s check')], tests)).toEqual([]);
  });
  it('a test file a note names is in the tree and holds a title of that seam, whatever the row\'s proof', () => {
    expect(noteFaults([row(4, 'command', 'node a/check.mjs', `beside it the test in ${A}`)], tests)).toEqual([
      `seam 4: its note names ${A}, which holds no test titled M12.4:`,
    ]);
    expect(noteFaults([row(3, 'none', 'none', `in ${A} and in tests/gone/none.test.ts`)], tests)).toEqual([
      'seam 3: its note names tests/gone/none.test.ts, which holds no test titled M12.3:',
    ]);
  });
  it('no note says that no test is titled so: the tree says it, and the note goes stale', () => {
    expect(noteFaults([row(10, 'none', 'none', 'proved by the four shapes; no test is titled M12.10 yet')], tests)).toEqual([
      'seam 10: its note says "no test is titled": a note says where a proof is and never that there is none',
    ]);
  });
});

/** Every test file under a folder, but the tools' own (their titles are made-up rows of a ledger, no seam's proof). */
function testFiles(dir: string, rel: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const r = `${rel}/${name}`;
    if (statSync(p).isDirectory()) { if (r !== 'tests/tools') testFiles(p, r, out); }
    else if (name.endsWith('.test.ts')) out.push(r);
  }
  return out;
}

describe('the ledger of this tree', () => {
  const ledger = seamsLedger(readFileSync(join(ROOT, SEAMS.ledger), 'utf8'));
  const tests = testFiles(join(ROOT, 'tests'), 'tests')
    .map((file) => ({ file, seams: seamsTitled(readFileSync(join(ROOT, file), 'utf8')) }))
    .filter((t) => t.seams.length > 0);

  it('finds the tests of the two seams row O328 names, where the row says they are', () => {
    const at = (n: number) => tests.filter((t) => t.seams.includes(n)).map((t) => t.file);
    const layout = ledger.find((r) => r.opens === 'Layout')!;
    const input = ledger.find((r) => r.opens === 'Input')!;
    expect(at(Number(layout.n))).toEqual(['tests/app/store-seams.test.ts']);
    expect(at(Number(input.n))).toEqual(['tests/app/store-seams.test.ts']);
  });
  it('has no fault in its notes', () => {
    expect(tests.length).toBeGreaterThan(0);
    expect(noteFaults(ledger, tests)).toEqual([]);
  });
});
