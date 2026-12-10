// The kept look of the swept strike, wired (the lead's order of Dec 6, 2026, 4:46 PM MT: "wire the kept look
// of the swept strike. The marks painters MARKS 79 e01af674 ... holds SWEEP.liveOf = stroke (the part crossed
// stands at the plans strength of a filled front, GAME-PLAN-settings.md l.137); the lever strikeInGame still
// stands at crossed and is yours. ... turn the lever, red first").
//
// The law asked: the word a swept fan of a lord prints on a LIVE tick of its strike (the contract's
// sweepWordOf, the word alone, no look named after it) is read by the picture (src/world/marks/sweep.ts,
// sweepAsk) as the strike that KEEPS the tell's fill on the whole fan, the part crossed over it
// (numbers.ts, SWEEP.asKept; the lead's ruling of 3:19 PM MT: "the part swept takes the live colour ..., the
// rest stays at the strength of the last tick of the tell, and the fill does NOT fall back at the tick the
// danger begins"; of 4:12 PM MT: the part crossed at the plan's strength, l.137). The three swept fans of the
// rules: V1 Gate Sweep and V5 Banner Reversal (game-plan/ENEMIES-lords.md l.64, l.108) and W2 Crooked Axe
// (l.153). The beam of F1 wears its own look and is not asked here.
//
// No number of the game is typed here: the measures are the plan's own lines (plan-lords.ts).
import { describe, expect, it, vi } from 'vitest';
import { sweepWordOf } from '../../../../src/sim/contract/index';
import type { Hazard } from '../../../../src/sim/contract/index';
import { sweepAsk } from '../../../../src/world/marks/sweep';
import { NEAR, enter, hazards, lordFixture, own, rideRound, toPhase, until, untilStep } from './helpers';
import type { LordFixture } from './helpers';
import { toTell } from './lord-suite';
import { take } from './plan-lords';

/** The limit of one test of this file on the machine's own clock, named. Of the test alone. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const V1 = 'V1. Gate Sweep, Castellan Vane';
const V5 = 'V5. Banner Reversal, Castellan Vane';
const W2 = 'W2. Crooked Axe, The Horned Warden';
const SOUTH = Math.PI / 2;
/** The Warden's land (the second lord of the map). */
const WARDEN_LAND = 2;

const [v1Within] = take(V1, 'When', '^Rider within NUM L');
const [v5Within] = take(V5, 'When', '^Rider within NUM L');
const [w2Within] = take(W2, 'When', '^Within NUM L');

/** The fan of the card under way on the first live tick of its strike. */
function atStrike(f: LordFixture): Hazard {
  until(f, () => own(f).step === 'strike', 'the strike');
  const h = hazards(f)[0]!;
  expect(h.phase).toBe('live');
  return h;
}

/** What the picture reads of the word a live fan prints: the strike that keeps the tell's fill. */
function wearsKept(h: Hazard, turn: 1 | -1): void {
  // The word alone, by its turn: no look is named after it, so the game's own look is the one worn.
  expect(h.mark?.kind).toBe(sweepWordOf(turn));
  const ask = sweepAsk(h.mark?.kind, false);
  expect(ask).not.toBeNull();
  expect(ask!.turn).toBe(turn);
  expect(ask!.beam).toBe(false);
  expect(ask!.head).toBe(false);
  expect(ask!.kept).toBe(true);
}

describe('the swept strike of a lord wears the kept look in the game: the tell\'s fill on the whole fan, the part crossed over it', () => {
  it('V1 Gate Sweep, on the first live tick of its strike', () => {
    const f = lordFixture();
    enter(f);
    rideRound(f, v1Within! - NEAR, SOUTH);
    untilStep(f, 'tell', 'V1');
    wearsKept(atStrike(f), 1);
  });

  it('V5 Banner Reversal, the fan that crosses against V1, on the first live tick of its strike', () => {
    const f = lordFixture();
    enter(f);
    toPhase(f, 3);
    until(f, () => { rideRound(f, v5Within! - NEAR, SOUTH); return own(f).step === 'tell'; }, 'the tell of V5');
    expect(own(f)).toMatchObject({ card: 'V5', fallback: false });
    wearsKept(atStrike(f), -1);
  });

  it('W2 Crooked Axe, the Warden\'s hooked fan, on the first live tick of its strike', () => {
    const f = lordFixture({ land: WARDEN_LAND });
    enter(f);
    toTell(f, 'W2', () => rideRound(f, w2Within! - NEAR, SOUTH));
    wearsKept(atStrike(f), 1);
  });
});
