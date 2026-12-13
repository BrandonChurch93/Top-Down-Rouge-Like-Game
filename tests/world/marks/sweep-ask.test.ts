// WHAT A WORD OF A MARK ASKS OF THE SWEEP (src/world/marks/sweep.ts, sweepAsk): two written lines that no
// test held. Written Dec 13, 2026 (the keeper's rows O2686 and O2699, the sweep of small changes: four changed
// copies of sweepAsk stood every test of the folder, the slow tests/world/marks/sweep.test.ts too).
// NO PAINTER IS CHANGED.
//
// THE WORDS:
//   sweep.ts, sweepAsk: "A word with a part this file does not know asks none: a cone so named wears its
//     crescent."
//   numbers.ts, SWEEP: "`filled`: the lever of the fill behind the edge ... `asBare` and `asFilled` ask a look
//     by its name whatever the lever says (the sheet's two)."
//   numbers.ts, SWEEP: "Two looks asked by name after the beam's word, as `bare` and `filled` are asked of a
//     swept edge: no builder writes them (the beam's word alone wears the look `stripeInGame` names, above)."
//   numbers.ts, SWEEP: "With `asKept` after the sweep's word the strike of a swept cone lays the tell's last
//     fill on the WHOLE painted fan ... `strikeInGame` names the look the sweep's word alone wears".
//
// HOW IT IS ASKED: a lever is a word of SWEEP read when a mark is asked. The second test turns each lever
// to its other setting in the test and lays all three back after every test; nothing of the game is turned.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SWEEP } from '../../../src/world/marks/numbers';
import { sweepAsk } from '../../../src/world/marks/sweep';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Levers { filled: boolean; stripeInGame: 'full' | 'soft' | 'softer'; strikeInGame: 'crossed' | 'kept' }
const LEVERS = SWEEP as unknown as Levers;
const AS_BUILT: Levers = { filled: SWEEP.filled, stripeInGame: SWEEP.stripeInGame, strikeInGame: SWEEP.strikeInGame };
const W = SWEEP.word;

afterEach(() => {
  Object.assign(LEVERS, AS_BUILT);
});

describe("what a word of a mark asks of the sweep (sweep.ts, sweepAsk)", () => {
  it('a word with a part the file does not know asks none; the word alone asks a sweep', () => {
    expect(sweepAsk(`${W}.a-part-nobody-wrote`, false)).toBeNull();
    // A guard against a green for nothing: the word alone is answered.
    expect(sweepAsk(W, false)).not.toBeNull();
  });

  it('a look asked by its name is that look whatever its lever says, and the word alone wears what the lever names', () => {
    // The fill behind the edge.
    LEVERS.filled = false;
    expect(sweepAsk(W, false)?.filled).toBe(false);
    expect(sweepAsk(`${W}.${SWEEP.asFilled}`, false)?.filled).toBe(true);
    // The stripe of a beam's tell.
    LEVERS.stripeInGame = 'full';
    expect(sweepAsk(`${W}.${SWEEP.asBeam}`, false)?.stripe).toBe(SWEEP.stripeOf.full);
    expect(sweepAsk(`${W}.${SWEEP.asBeam}.${SWEEP.asSofter}`, false)?.stripe).toBe(SWEEP.stripeOf.softer);
    // The strike of a swept cone.
    LEVERS.strikeInGame = 'crossed';
    expect(sweepAsk(W, false)?.kept).toBe(false);
    expect(sweepAsk(`${W}.${SWEEP.asKept}`, false)?.kept).toBe(true);
  });
});
