// A STONE'S WAY IN THE PICTURE (T52; the effects' painter's two lines of Dec 6, 2026, 2:49 and 3:04 AM MT;
// the lead's ruling of 3:02 and 3:04 AM MT: "world.ts is yours to write for them, red first, in the round
// after tonight's"). Two sentences of src/contracts/world.ts, one clause each:
//  (A) at `look`: a ring of the look `stoneBounce`, laid where a stone bounced (the `pos` of a `weaponFired`
//      of the stones whose beat is `bounce`), listed for the scene's life of a spark, with the stone's new
//      way in `angle` where the scene can reckon it and `size2` 1 then, 0 where not;
//  (B) at `shape`: a circle whose rules' shape says `flight` carries the way of its last move in `angle`
//      and that step's length in `size2`, 0 where not told.
// Both keep ONE door: a painter reads `size2` before `angle`, since a way straight to the right and no way
// told read the same in `angle`. The scene's writing and the painter's reading (src/world/effects/stones.ts)
// are held by their own tests; held here are the contract's words, and that the words they lean on are the
// rules' own (the weapon's id of the data, the beat of WEAPON_BEATS, WeaponShape.flight).
// No number of the game is typed: the two figures of `size2` are the door's own words, read from the sentence.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { catalogue } from '../../../src/data/index';
import { WEAPON_BEATS } from '../../../src/sim/contract/index';
import type { SimEvent, WeaponShape } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The weapon whose stones bounce and the beat of a bounce, as the effects' painter's line names them. */
const STONES = 'rune_stones';
const BOUNCE = 'bounce';
/** The ring's look, the painter's word. */
const LOOK = 'stoneBounce';

/** The comment over one key of WorldItem, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(key: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf(`  readonly ${key}`);
  expect(at, `the key \`${key}\` in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** A run of words from the phrase that opens a clause on, so that a word asked for is not found before it. */
function clauseFrom(words: string, start: RegExp): string {
  const at = words.search(start);
  expect(at, `the clause that begins ${String(start)}`).toBeGreaterThan(-1);
  return words.slice(at);
}

describe('(A) WorldItem.look: the ring of a stone that bounced', () => {
  it('the words it leans on are the rules\' own: the stones are a weapon of the data and `bounce` a beat of a weapon', () => {
    expect(catalogue['Armoury and build IDs']!.order).toContain(STONES);
    const beats: readonly string[] = WEAPON_BEATS;
    expect(beats).toContain(BOUNCE);
    // The event the ring is laid at, as the contract types it (held by tsc).
    const fired: Extract<SimEvent, { type: 'weaponFired' }> = { type: 'weaponFired', tick: 0, slot: 0, weapon: STONES, form: 'base', beat: BOUNCE, pos: { x: 0, y: 0 } };
    expect(fired.beat).toBe(BOUNCE);
  });

  it('the contract says so over `look`: a ring of the look stoneBounce at the pos of a weaponFired of the stones whose beat is bounce, for the scene\'s life of a spark', () => {
    const words = clauseFrom(sentenceOver('look: string;'), new RegExp(`ring, the look ${LOOK}`));
    expect(words).toMatch(/weaponFired/);
    expect(words).toContain(STONES);
    expect(words).toMatch(new RegExp(`beat is ${BOUNCE}`));
    expect(words).toMatch(/the pos of/);
    expect(words).toMatch(/the scene's life of a spark/);
    expect(words).toMatch(/stateSince the bounce's tick/);
  });

  it('`angle` is the stone\'s NEW way where the scene can reckon it, and `size2` says whether it is told: 1 told, 0 not', () => {
    const words = clauseFrom(sentenceOver('look: string;'), new RegExp(`ring, the look ${LOOK}`));
    expect(words).toMatch(/angle the stone's NEW way/);
    expect(words).toMatch(/atan2\(dy, dx\)/);
    expect(words).toMatch(/where the scene can reckon it/);
    expect(words).toMatch(/size2 1 where angle is told/);
    expect(words).toMatch(/size2 0 and angle 0 where it is not/);
    expect(words).toMatch(/a painter reads size2 before angle/);
  });

  it('the list of what `size2` is names the ring and the flown circle, so a reader of `size2` finds the door', () => {
    const words = sentenceOver('size2: number;');
    expect(words).toMatch(new RegExp(`ring of the look ${LOOK}`));
    expect(words).toMatch(/a flown circle/);
    expect(words).toMatch(/see look/);
    expect(words).toMatch(/see shape/);
  });
});

describe('(B) WorldItem.shape: a flown circle carries the way of its last move', () => {
  it('the word it leans on is the rules\' own: a shape of a weapon says `flight` (held by tsc)', () => {
    const flown: Pick<WeaponShape, 'flight'> = { flight: true };
    expect(flown.flight).toBe(true);
  });

  it('the contract says so over `shape`: on a circle whose rules\' shape says flight, `angle` is the way of its last move and `size2` that step\'s length in L', () => {
    const words = clauseFrom(sentenceOver('shape?: string | undefined;'), /A flown circle/);
    expect(words).toMatch(/WeaponShape\.flight/);
    expect(words).toMatch(/angle the way of its last move/);
    expect(words).toMatch(/atan2\(dy, dx\)/);
    expect(words).toMatch(/size2 that step's length in L/);
  });

  it('a length of 0 says the way is not told, and a painter reads `size2` before `angle`; a circle of no flight carries 0 in both, as before the words', () => {
    const words = clauseFrom(sentenceOver('shape?: string | undefined;'), /A flown circle/);
    expect(words).toMatch(/size2 0: not told/);
    expect(words).toMatch(/a painter reads size2 before angle/);
    expect(words).toMatch(/A circle of no flight carries 0 in both, as before the words/);
  });

  it('an item so written is an item of the contract as it stands: no new key (held by tsc)', () => {
    const stone: WorldItem = {
      kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 1, angle: 0, arc: 0, facing: 1,
      look: STONES, form: 'base', t: 0, value: 0, flags: 0, shape: 'circle',
    };
    const ring: WorldItem = { ...stone, kind: 'ring', look: LOOK, form: '', shape: undefined, stateSince: 0 };
    expect(stone.shape).toBe('circle');
    expect(ring.look).toBe(LOOK);
  });
});

// (C) T55 (the lead's loan of Dec 6, 2026, 6:01 PM MT: "on a flown circle the word arc is that way in L,
// 0 = not told or nought; red first by you in src/contracts/world.ts, the scene builder the writer; one
// sentence, no key"; the effects' painter's pick and the scene builder's, 5:46 PM MT): the rules' word
// WeaponShape.sinceTurn handed on, so that the trace behind a stone does not lie on the new way past a corner.
describe('(C) WorldItem.shape: a flown circle says how far it has flown since its way last turned', () => {
  it('the word it leans on is the rules\' own: a shape of a weapon says `sinceTurn`, a number (held by tsc)', () => {
    const optional: undefined extends WeaponShape['sinceTurn'] ? true : false = true;
    const length: [NonNullable<WeaponShape['sinceTurn']>] extends [number] ? true : false = true;
    expect([optional, length]).toEqual([true, true]);
  });

  it('the contract says so over `shape`: on a flown circle `arc` is that way in L, to its place on this tick, the rules\' WeaponShape.sinceTurn', () => {
    const words = clauseFrom(sentenceOver('shape?: string | undefined;'), /on a flown circle arc/);
    expect(words).toMatch(/arc how far it has flown since its way last turned, in L/);
    expect(words).toMatch(/to its place on this tick/);
    expect(words).toMatch(/WeaponShape\.sinceTurn/);
  });

  // RESTATED Dec 10, 2026 (the lead's ct75 of 5:07 PM MT, on the effects' painter's ask of his hand-in
  // ec18a4e1): one number said both "not told" and "nought", and on the one step where an edge sets the
  // stone on itself the rules say nought, so the whole trace lay against the move of that set. Each has its
  // own now: 0 is nought and lays no trace; below 0 is not told and is drawn as before the word.
  it('on a flown circle `arc` 0 says nought, the tick of a turn or of the release, and no trace is laid behind it on that tick', () => {
    const words = clauseFrom(sentenceOver('shape?: string | undefined;'), /on a flown circle arc/);
    expect(words).toMatch(/arc 0 on a flown circle: nought, the tick of a turn or of the release/);
    expect(words).toMatch(/no trace is laid behind it on that tick/);
    expect(words).not.toMatch(/not told or nought/);
  });

  it('on a flown circle `arc` below 0 says not told, the trace is then drawn as before the word, and a circle of no flight carries 0', () => {
    const words = clauseFrom(sentenceOver('shape?: string | undefined;'), /on a flown circle arc/);
    expect(words).toMatch(/arc below 0 on a flown circle: not told/);
    expect(words).toMatch(/the trace is then drawn as before the word/);
    expect(words).toMatch(/a circle of no flight carries 0 in arc, as before the word/);
  });

  it('an item that says not told is an item of the contract as it stands: `arc` is a number and no new key (held by tsc)', () => {
    const below = -1;
    const stone: WorldItem = {
      kind: 'shape', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 1, size2: 1, angle: 0, arc: below, facing: 1,
      look: STONES, form: 'base', t: 0, value: 0, flags: 0, shape: 'circle',
    };
    expect(stone.arc).toBeLessThan(0);
  });

  it('the sentence stands after the clause of the last move, which is not moved', () => {
    const words = sentenceOver('shape?: string | undefined;');
    expect(words.indexOf('A circle of no flight carries 0 in both, as before the words')).toBeGreaterThan(-1);
    expect(words.search(/on a flown circle arc/)).toBeGreaterThan(words.indexOf('A circle of no flight carries 0 in both, as before the words'));
  });
});
