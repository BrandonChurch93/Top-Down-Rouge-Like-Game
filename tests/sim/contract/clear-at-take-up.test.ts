// The sentence of `BossFight.clearAt` names the fight made anew at a take-up (row O3494 under O158; the
// keeper's line of Dec 13, 2026, 1:49 AM MT). The sentence said "written where the fight is made, and never
// moved after" and named no take-up from the store, where the fight is made anew (H4, "replay its full
// warning") and a writer that tells the tick writes it again. Words alone are held here: what a lord's frame
// writes at a take-up is held by the lords' own tests. No number of the game is typed.

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const TYPES = 'src/sim/contract/types.ts';
const README = 'src/sim/contract/README.md';
const KEY_LINE = '  clearAt?: Tick;';
const ROW = '- `BossFight.clearAt?: Tick`';
const NONE = -1;

/** The comment that stands over a line of the contract's types, as one run of words. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, TYPES), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line}" in ${TYPES}`).toBeGreaterThan(NONE);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/\s+/g, ' ').trim();
}

describe('BossFight.clearAt: the sentence names the fight made anew at a take-up', () => {
  it('the sentence keeps what it said of a fight of play', () => {
    const said = sentenceOver(KEY_LINE);
    expect(said).toContain('Written by the boss module where the fight is made, beside `warningUntil`, and never moved after');
    expect(said).toContain('Absent = not told: the reader counts back as before.');
  });

  it('it names the take-up from the store, the door that makes the fight anew, and the tick written again', () => {
    const said = sentenceOver(KEY_LINE);
    expect(said).toContain('a take-up from the store makes the fight anew');
    expect(said).toContain('`Resumable.resumed`');
    expect(said).toContain('writes it again at that making, once');
  });

  it('it says both ways of the tick written again: as saved where the field was cleared, else the warning\'s own', () => {
    const said = sentenceOver(KEY_LINE);
    expect(said).toContain('as saved, behind the world\'s tick, where the field was cleared before the save');
    expect(said).toContain('else the clearing\'s tick of the warning replayed');
  });

  it('it sends a fight that tells no tick to the key below', () => {
    expect(sentenceOver(KEY_LINE)).toContain('A fight that tells none says a clearing behind it by `clearedBefore`, below.');
  });

  it('the README\'s row of the key names the take-up and sends its reader to the sentence', () => {
    const rows = fs.readFileSync(path.join(ROOT, README), 'utf8').split('\n').filter((text) => text.startsWith(ROW));
    expect(rows.length).toBe([ROW].length);
    expect(rows[0]).toContain('At a take-up from the store');
    expect(rows[0]).toContain('`types.ts`');
  });
});
