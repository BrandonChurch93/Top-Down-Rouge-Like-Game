// `WorldPainter.wholeOverFoes` (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's ask of 9:26 AM
// MT: one word on the painter, beside `dimInMark`; the lead's rulings of 9:29 and 11:22 AM MT, as the
// scene's builder carried them: FOES ONLY, "the block never thins over a foe; it thins for a danger mark
// under it and for the knight behind it"; the name is the scene's builder's, 11:21 AM MT): an optional
// word on a world painter by which the painter of a standing thing says the scene thins no part of its
// picture for a foe hidden behind it. The form alone is held here: the scene reads it where it asks
// lookFor, the painter sets it, and the rule of giving way itself is the scene's, held by its own tests.
import { describe, expect, it } from 'vitest';
import type { LookFor, WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

/** A painter as every painter is written today: a bare function. */
const bare: WorldPainter = () => {};
/** A painter of a thing that stays whole over a foe: the same function with the word on it. */
const whole: WorldPainter = Object.assign((_item: WorldItem, _sink: WorldSink): void => {}, { wholeOverFoes: true as const });

/** A reader's guarded reading of an answer of lookFor: a stand-in (no painter) says nothing. */
function staysWhole(painter: WorldPainter | null): boolean {
  return painter?.wholeOverFoes === true;
}

describe('WorldPainter.wholeOverFoes: the word of a picture that is never thinned for a foe behind it', () => {
  it('is optional: a bare function is a painter still, and says nothing', () => {
    expect(typeof bare).toBe('function');
    expect(bare.wholeOverFoes).toBeUndefined();
    expect('wholeOverFoes' in bare).toBe(false);
    expect(staysWhole(bare)).toBe(false);
  });

  it('is said as true alone, on the painter itself, and the painter is called as before', () => {
    expect(whole.wholeOverFoes).toBe(true);
    expect(staysWhole(whole)).toBe(true);
    let called = 0;
    const counted: WorldPainter = Object.assign((): void => { called++; }, { wholeOverFoes: true as const });
    counted({} as WorldItem, {} as WorldSink);
    expect(called).toBeGreaterThan(0);
    // @ts-expect-error the word is true or absent: a picture that gives way to a foe says nothing
    const no: WorldPainter = Object.assign((): void => {}, { wholeOverFoes: false as const });
    expect(staysWhole(no)).toBe(false);
  });

  it('stands beside dimInMark: a painter may say either, both or neither', () => {
    const both: WorldPainter = Object.assign((): void => {}, { wholeOverFoes: true as const, dimInMark: true as const });
    expect(staysWhole(both)).toBe(true);
    expect(both.dimInMark).toBe(true);
    expect(whole.dimInMark).toBeUndefined();
  });

  it('is read off the answer of lookFor, and a stand-in never says it', () => {
    const lookFor: LookFor = (kind) => (kind === 'solid' ? whole : kind === 'enemy' ? bare : null);
    expect(staysWhole(lookFor('solid', '', ''))).toBe(true);
    expect(staysWhole(lookFor('enemy', '', ''))).toBe(false);
    expect(lookFor('hazard', '', '')).toBeNull();
    expect(staysWhole(lookFor('hazard', '', ''))).toBe(false);
  });
});
