// THE LEVER STANDS AT FILLED, AND THE PLAIN TRAIN WEARS THREES (the lead's ruling of Dec 5, 2026, 4:02 PM MT
// on the third sheet: "(1) WAY (b), IN THREES WITH A GAP AS LONG AS A THREE: YES, the working pick. ... (c)
// ... is OUT; (a) is OUT (the band across the screen)"; and of 3:13 PM MT: "FILLED stays the working pick for
// both lanes once the shape is sharp; in the code it stands at OPEN until the third sheet is ruled").
//
// THE LAW ASKED (numbers.ts, CHEVRON; paint.ts, WAYS_A):
//   The lever (`CHEVRON.filled`) is true. So the plain words, the only ones the game will carry, wear:
//     `word` (a lane's two): the filled two, part for part what the word asked by name `asFilled` lays.
//     `train` (a crossing's): the filled train IN THREES, part for part what the word asked by name
//       `asFilled` and `asThrees` lays; not the whole filled train and not the open one.
//   The same with Reduce Motion's bit (chevron-step.test.ts): the plain word stepped is the named word stepped.
//   The words by name stay askable, for a dev page alone: the open two and train, the whole filled train (a)
//   and the lead three (c) lay what they laid.
//
// Written BEFORE the lever is moved (red first). The items carry the words by hand. No picture is read.
// THE RED (Dec 5, 2026, 4:08 PM MT, on the painter of b1fef279): 9 failed, 2 passed of 11. The 2 green: the
// plain train is neither (a) nor (c), and the four words by name are each their own (today's painter's own).
// No edit of this file after the red but this note. Three tests that held the lever at open went red with it
// and are restated, each with its note: chevron-look.test.ts, chevron-sharp.test.ts, chevrons.test.ts.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { CHEVRON, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import type { Part } from './raster';
import { LANES, laid, rowOf, same, type Rect } from './chevron-read';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const SHARES = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
const FILLED = `.${CHEVRON.asFilled}`;
const OPEN = `.${CHEVRON.asOpen}`;
const THREES = `${FILLED}.${CHEVRON.asThrees}`;
const LEAD = `${FILLED}.${CHEVRON.asLead}`;

const of = (r: Rect, t: number, word: string, flags = 0): Part[] => laid(rowOf(r, { t, mark: word, flags } as Partial<WorldItem>));
const alike = (a: readonly Part[], b: readonly Part[]): boolean => a.length === b.length && a.every((p, i) => same(p, b[i]!));
/** Whether two words lay the same at every share of the tell; and at how many shares they differ. */
function differs(r: Rect, a: string, b: string, flags = 0): number {
  let n = 0;
  for (const t of SHARES) if (!alike(of(r, t, a, flags), of(r, t, b, flags))) n++;
  return n;
}

describe('the chevrons\' lever at filled', () => {
  it('the lever is true', () => {
    expect(CHEVRON.filled).toBe(true);
  });

  for (const [name, r] of Object.entries(LANES)) {
    it(`${name}: the plain word of a lane's two lays the filled two, part for part, also with Reduce Motion's bit`, () => {
      for (const flags of [0, REDUCE_MOTION_BIT]) {
        expect(differs(r, CHEVRON.word, CHEVRON.word + FILLED, flags), `bit ${flags}`).toBe(0);
        expect(differs(r, CHEVRON.word, CHEVRON.word + OPEN, flags), `bit ${flags}: not for nothing`).toBeGreaterThan(0);
      }
    });

    it(`${name}: the plain word of a train lays the filled train in threes, part for part, also with Reduce Motion's bit`, () => {
      for (const flags of [0, REDUCE_MOTION_BIT]) {
        expect(differs(r, CHEVRON.train, CHEVRON.train + THREES, flags), `bit ${flags}`).toBe(0);
        expect(differs(r, CHEVRON.train, CHEVRON.train + OPEN, flags), `bit ${flags}: not for nothing`).toBeGreaterThan(0);
      }
    });
  }

  it('on the crossing the plain train is neither the whole filled train nor the lead three', () => {
    const r = LANES.crossing!;
    expect(differs(r, CHEVRON.train, CHEVRON.train + FILLED)).toBeGreaterThan(0);
    expect(differs(r, CHEVRON.train, CHEVRON.train + LEAD)).toBeGreaterThan(0);
  });

  it('the words by name stay askable and are each their own on the crossing: open, the whole filled train, the threes, the lead three', () => {
    const r = LANES.crossing!;
    const words = [OPEN, FILLED, THREES, LEAD].map((tail) => CHEVRON.train + tail);
    for (let i = 0; i < words.length; i++) {
      expect(of(r, 0.9, words[i]!).length, words[i]).toBeGreaterThan(0);
      for (let j = i + 1; j < words.length; j++) expect(differs(r, words[i]!, words[j]!), `${words[i]} and ${words[j]}`).toBeGreaterThan(0);
    }
  });
});
