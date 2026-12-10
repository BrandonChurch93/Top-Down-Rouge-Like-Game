// `WorldPainter.dimInMark` (R88, the lead's ruling of Dec 4, 2026, 5:57 AM MT, on the scene's line of the 40
// percent rule inside a danger mark; game-plan/BALANCE-weapons.md l.1208, the weapons that "must hold their
// brightness down inside a mark", and l.1210, "inside an enemy danger mark, the listed weapons draw at this
// share of their opacity ...; the mark itself is never dimmed"): an optional word on a world painter by
// which the effects' painter says a look is one of the listed. The form alone is held here: the scene
// reads it where it asks lookFor, the effects' painter sets it on the listed looks, and the rule itself is
// each of theirs, held by their own tests.
import { describe, expect, it } from 'vitest';
import type { LookFor, WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

/** A painter as every painter is written today: a bare function. */
const bare: WorldPainter = () => {};
/** A painter of a listed look: the same function with the word on it. */
const listed: WorldPainter = Object.assign((_item: WorldItem, _sink: WorldSink): void => {}, { dimInMark: true as const });

/**
 * A reader's guarded reading of the word off an answer of lookFor: a stand-in (no painter) carries no word.
 * That says nothing of what the scene does with its own stand-in of a listed weapon: whether it thins it is
 * the scene's rule (the lead's ruling of Dec 8, 2026, 9:43 PM MT), held by the scene's own tests.
 */
function dims(painter: WorldPainter | null): boolean {
  return painter?.dimInMark === true;
}

describe('WorldPainter.dimInMark: the word of a look that is dimmed inside a danger mark', () => {
  it('is optional: a bare function is a painter still, and says nothing', () => {
    expect(typeof bare).toBe('function');
    expect(bare.dimInMark).toBeUndefined();
    expect('dimInMark' in bare).toBe(false);
    expect(dims(bare)).toBe(false);
  });

  it('is said as true alone, on the painter itself, and the painter is called as before', () => {
    expect(listed.dimInMark).toBe(true);
    expect(dims(listed)).toBe(true);
    let called = 0;
    const counted: WorldPainter = Object.assign((): void => { called++; }, { dimInMark: true as const });
    counted({} as WorldItem, {} as WorldSink);
    expect(called).toBeGreaterThan(0);
    // @ts-expect-error the word is true or absent: a look that is not listed says nothing
    const no: WorldPainter = Object.assign((): void => {}, { dimInMark: false as const });
    expect(dims(no)).toBe(false);
  });

  it('is read off the answer of lookFor, and a stand-in carries no word', () => {
    const lookFor: LookFor = (kind) => (kind === 'swing' ? listed : kind === 'enemy' ? bare : null);
    expect(dims(lookFor('swing', '', ''))).toBe(true);
    expect(dims(lookFor('enemy', '', ''))).toBe(false);
    const standIn = lookFor('hazard', '', '');
    expect(standIn).toBeNull();
    expect(standIn?.dimInMark).toBeUndefined();
    expect(dims(standIn)).toBe(false);
  });
});
