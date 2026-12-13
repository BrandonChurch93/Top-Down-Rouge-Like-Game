// THE KEY OF PACKET 3 OF THE BLIND READING SAYS WHICH ROW OF TUFTS ITS PICTURES HOLD (row O2869 of work/OWED.md;
// the lead's fb83 of Dec 12, 2026, 6:29 PM MT: "the head of packet 3s key gets one line saying its tufts are the old
// row; the packet is not laid anew").
// WHY: reading.test.ts lays every packet's small stones and flowers by the row AS IT WAS (./tufts-were.ts, DECALS_WERE:
// as painted, upright, lying on the paving still), so that the packets' records are of one row of tufts; the paving
// of packet 3 is today's. The key's head says "THE FLOOR AS THE GAME LAYS IT TODAY" and nothing of the tufts, so floor
// reader 8 and floor reader 5 each named small stones and flowers ON slabs as a finding of the game's floor, which
// keeps both off the paving (stones-off-paving.test.ts, flowers-off-paving.test.ts, off-paving-laid.test.ts). The
// wrong word was the key's, the builder's.
// THIS FILE HOLDS: while the packets are laid by the row as it was, the key of packet 3 says so in a line of its own,
// and the packet's maker holds the same line word for word (so that it writes the key again as it stands). A packet
// laid by the game's own row one day makes the first clause's ground fall away: then this file and the line go.
// RED UNTIL THE CURE. It is not about the view and lays no bed: three files read as text. It types no number of the
// game.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..');
const read = (...path: string[]): string => readFileSync(join(ROOT, ...path), 'utf8');
/** The test's own words, none a number of the game: the file that holds the row as it was, and what the line must say. */
const ROW_AS_IT_WAS = 'tests/world/floors/tufts-were.ts';
const SAYS = ['THE TUFTS', 'NOT THE GAME', ROW_AS_IT_WAS, 'offLots'];

describe('the key of packet 3 of the blind reading (assets-src/floor-la1/proof/reading-3-key.md)', () => {
  it('the packets are laid with the tufts as they were (the ground of the line below)', () => {
    expect(read('tests', 'world', 'floors', 'reading.test.ts')).toContain('decalsBy(DECALS_WERE,');
  });

  it('says in a line of its own that its tufts are the row as it was, not the game\'s of today', () => {
    const lines = read('assets-src', 'floor-la1', 'proof', 'reading-3-key.md').split('\n');
    const said = lines.filter((l) => SAYS.every((w) => l.includes(w)));
    expect(said.length, `lines of the key that hold all of ${JSON.stringify(SAYS)}`).toBe(1);
    // Not the head and not a row of the table: a line of its own, before the table.
    const at = lines.indexOf(said[0]!);
    expect(said[0]!.startsWith('#') || said[0]!.startsWith('|')).toBe(false);
    expect(at).toBeLessThan(lines.findIndex((l) => l.startsWith('|')));
  });

  it('the packet\'s maker holds the same line word for word', () => {
    const lines = read('assets-src', 'floor-la1', 'proof', 'reading-3-key.md').split('\n');
    const said = lines.filter((l) => SAYS.every((w) => l.includes(w)));
    expect(said.length).toBe(1);
    expect(read('assets-src', 'floor-la1', 'reading_packet.py')).toContain(said[0]!);
  });
});
