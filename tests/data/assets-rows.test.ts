// No table row of ASSETS.md stands twice (the lead's ruling of Dec 4, 2026, 10:14 PM MT). The ledger is merged
// by union (.gitattributes), so a row two branches both carry stands twice after a join; the cure is
// `node pipeline/assets-rows.mjs --write`, which keeps the first copy of each. Two rows of one picture that
// differ in a word are not the same row and are not looked at here.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
// @ts-expect-error a script of the pipeline, with no types of its own
import { doubledRows, LEDGER } from '../../pipeline/assets-rows.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads a carried file.
const READS_A_CARRIED_FILE_MS = 60_000;
type Doubled = { rows: number; groups: { first: number; later: number[]; text: string }[]; kept: string[]; removed: number[] };

describe('the rows of the assets ledger', () => {
  const text = fs.readFileSync(path.join(__dirname, '..', '..', LEDGER as string), 'utf8');
  const found = doubledRows(text) as Doubled;

  it('holds table rows to look at', () => {
    expect(found.rows).toBeGreaterThan(0);
  }, READS_A_CARRIED_FILE_MS);

  it('holds no table row twice, byte for byte', () => {
    const said = found.groups.map((g) => `line ${g.first} again at ${g.later.join(', ')}: ${g.text.slice(0, 80)}`);
    expect(said, 'cure: node pipeline/assets-rows.mjs --write').toEqual([]);
  }, READS_A_CARRIED_FILE_MS);

  it('finds a row laid twice, keeps its first copy and every other line, and never takes a table\'s heading', () => {
    const lines = text.split('\n');
    const at = lines.findIndex((l, i) => l.startsWith('| ') && !/^\|[-: |]+\|?\s*$/.test(l) && !/^\|[-: |]+\|?\s*$/.test(lines[i + 1] ?? ''));
    const head = lines.findIndex((l, i) => l.startsWith('| ') && /^\|[-: |]+\|?\s*$/.test(lines[i + 1] ?? ''));
    expect(at).toBeGreaterThanOrEqual(0);
    expect(head).toBeGreaterThanOrEqual(0);
    const twice = [...lines, lines[at]!, lines[head]!];
    const again = doubledRows(twice.join('\n')) as Doubled;
    expect(again.removed).toEqual([...found.removed, lines.length + 1]);
    expect(again.kept).toEqual([...found.kept, lines[head]!]);
  }, READS_A_CARRIED_FILE_MS);
});
