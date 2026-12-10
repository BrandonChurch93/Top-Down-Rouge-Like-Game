// THE WAY A HIT THROWS THE KNIGHT, on the picture's seam (kit/REQUESTS.md R213, the scene builder's ask of
// Dec 9, 2026, 8:26 PM MT; the lead's yes of 8:36 PM MT and his lend of this ONE sentence of
// src/contracts/world.ts in his ct39 of 8:59 PM MT; row O1881 of work/OWED.md): the rider's `angle`.
// The sentence said "away from the body that struck, or against his facing where no body did (the rules'
// event names no place of such a hit)". The rules' event has named a place since row O199
// (src/sim/contract/events.ts, riderHit, `pos`), and the scene reads it first.
// Held here: the three arms of the sentence in their order, that the old words are gone, that the event
// the sentence names holds such a place (by tsc too), and that the sentences on either side stand.
// WHO WRITES THE ANGLE is the scene (src/scenes/level/model.ts, the event riderHit) and is held by the
// scene's own tests. Words only: no field, no rule and no stored ride moves. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { SimEvent, Vec } from '../../../src/sim/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
const EVENTS = 'src/sim/contract/events.ts';
const HITS = 'src/sim/contract/hits.ts';
/** The field the comment of the moments stands over. */
const OVER = '  readonly speed?: number | undefined;';
/** A count of the test, no number of the game. */
const NONE = -1;

/** The rules' event of a hit on the knight. */
type RiderHit = Extract<SimEvent, { type: 'riderHit' }>;

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** A comment's words as one run: its stars, its ticks and its line ends taken out. */
const words = (text: string): string => text.replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();

/** The comment over a line of the file, as one run of words. */
function sentenceOver(file: string, line: string): string {
  const text = read(file);
  const at = text.indexOf(line);
  expect(at, `${line} in ${file}`).toBeGreaterThan(NONE);
  return words(text.slice(text.lastIndexOf('/**', at), at));
}

describe('the rider\'s angle: the way a hit throws him', () => {
  it('the sentence says the three arms in their order: the hit\'s place, the body that struck, against his riding', () => {
    const said = sentenceOver(FILE, OVER);
    const bounds = [
      'hitAt, the tick of his last hit, absent where he was never hit, and with it angle, the direction the hit threw him, in radians:',
      'away from the place the hit came from, where the rules\' event names one that is another place than his (src/sim/contract/events.ts, riderHit, pos)',
      'else away from the body that struck, where it stands on the field at another place than his',
      'else against his riding',
      '(row O1881 of work/OWED.md; kit/REQUESTS.md R213)',
      '; since, the tick his facing last changed, absent while it has not',
    ];
    for (const bound of bounds) expect(said, bound).toContain(bound);
    const places = bounds.map((bound) => said.indexOf(bound));
    expect(places).toEqual([...places].sort((p, q) => p - q));
  });

  it('the words that said the event names no place are gone', () => {
    const said = sentenceOver(FILE, OVER);
    expect(said).not.toContain('names no place of such a hit');
    expect(said).not.toContain('against his facing where no body did');
  });

  it('the event the sentence names holds a place that may be absent, and the id of a body (held by tsc)', () => {
    const optional: undefined extends RiderHit['pos'] ? true : false = true;
    const place: NonNullable<RiderHit['pos']> extends Vec ? true : false = true;
    const body: RiderHit['from'] extends number ? true : false = true;
    expect([optional, place, body]).toEqual([true, true, true]);
    const angle: WorldItem['angle'] extends number ? true : false = true;
    expect(angle).toBe(true);
  });

  it('the rules\' own words the sentence leans on still stand: the place of a hit, and a body on the place itself', () => {
    const events = words(read(EVENTS));
    expect(events).toContain('pos is the place the hit came from, on the state\'s ground');
    expect(events).toContain('Absent where the hit names none: a reader then reads from as before');
    expect(words(read(HITS))).toContain('A body that stands on the place itself has no side of it');
  });
});
