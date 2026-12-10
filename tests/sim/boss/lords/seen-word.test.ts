// Seen and hurting no more: the lords' side of the contract's word Hazard.seen (the lead's order of Dec 6,
// 2026, 3:30 PM MT: "a hazard that is seen and hurts no more stays in the lists to the end of its strike"; of
// 4:06 PM MT: "you write hurting and read seenSpent in noteLanded, frame.ts ... Merge it by its full name, red
// first"; the contract's 700a5c41, src/sim/contract/types.ts Hazard.seen, seen.ts seenSpent and seenStrays).
//
// The plan: "One damage event per card, even if more than one patch overlaps the rider or the rider
// re-enters" (game-plan/ENEMIES-lords.md l.34): the hurt ends at the hit. And the strike goes on before the
// player's eyes: V1 "The blade crosses a 115-degree fan" (l.66), F1 "sweeps the marked angle at steady pace;
// only the beam hurts" (l.389), "Marks that outlast the wind-up remain as an active outline until the last
// damaging frame" (l.31). Before the word, the rider's rule spent the hazard at its hit and the floor went
// bare for the rest of the strike (the marks painter's finding of 2:58 and 3:14 PM MT).
//
// WHAT IS HELD: (1) the swept strikes say 'hurting' from the tick they are laid; (2) the contract's guard of
// the word finds no fault on any tick; (3) once the word says 'spent' the frame counts the card's one hit as
// landed, once, and the hazard stays, live, its mark where it was, its shape rewritten by the strike to the
// strike's last tick, and ends with the strike as it ended before.
//
// THE RIDER'S HAND IS PLAYED BY THE TEST: 'spent' is written by the rider's rule and by no other hand (the
// contract), and that rule is the rider and field builder's, not on this head; here the test writes the word
// on the hazard as that rule will, between two ticks.
//
// PICK (the lead names V1 and the Sovereign; l.34 and l.31 are of every card): the word is written by the
// maker of the swept fan, so V5 Banner Reversal and W2 Crooked Axe, the same maker's, say it too.
//
// No number of the game is typed here: the measures are the plan's own lines (plan-lords.ts).
import { describe, expect, it, vi } from 'vitest';
import { HAZARD_SEENS, seenSpent, seenStrays } from '../../../../src/sim/contract/index';
import type { Hazard } from '../../../../src/sim/contract/index';
import { NEAR, enter, hazards, lordFixture, own, rideRound, tick, toPhase, until, untilStep } from './helpers';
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
/** The Warden's land (the second lord of the map) and the Winter Sovereign's (the fifth). */
const WARDEN_LAND = 2;
const SOVEREIGN_LAND = 5;

/** The contract's two words, by their place in its list: laid to be seen to its end; seen and hurting no more. */
const [HURTING, SPENT] = HAZARD_SEENS;

const [v1Within] = take(V1, 'When', '^Rider within NUM L');
const [v5Within] = take(V5, 'When', '^Rider within NUM L');
const [w2Within] = take(W2, 'When', '^Within NUM L');

type Laid = { f: LordFixture; h: Hazard };

/** Vane at the first tick of V1's tell, the rider inside its reach to the south. */
function atV1(): Laid {
  const f = lordFixture();
  enter(f);
  rideRound(f, v1Within! - NEAR, SOUTH);
  untilStep(f, 'tell', 'V1');
  return { f, h: hazards(f)[0]! };
}

/** Vane at the first tick of V5's tell (Phase III, its first slot). */
function atV5(): Laid {
  const f = lordFixture();
  enter(f);
  toPhase(f, 3);
  until(f, () => { rideRound(f, v5Within! - NEAR, SOUTH); return own(f).step === 'tell'; }, 'the tell of V5');
  expect(own(f)).toMatchObject({ card: 'V5', fallback: false });
  return { f, h: hazards(f)[0]! };
}

/** The Horned Warden at the first tick of W2's tell, the rider inside its range to the south. */
function atW2(): Laid {
  const f = lordFixture({ land: WARDEN_LAND });
  enter(f);
  toTell(f, 'W2', () => rideRound(f, w2Within! - NEAR, SOUTH));
  return { f, h: hazards(f)[0]! };
}

/** The Winter Sovereign at the first tick of F1's tell: his first card as the ring locks. */
function atF1(): Laid {
  const f = lordFixture({ land: SOVEREIGN_LAND });
  enter(f);
  expect(own(f)).toMatchObject({ step: 'tell', card: 'F1', fallback: false });
  return { f, h: hazards(f)[0]! };
}

const SWEPT: [string, () => Laid][] = [['V1 Gate Sweep', atV1], ['V5 Banner Reversal', atV5], ['W2 Crooked Axe', atW2], ['F1 Boreal Sweep', atF1]];
/** The two the lead names: the fan a blade crosses and the fan a beam turns across. */
const NAMED: [string, () => Laid][] = [['V1 Gate Sweep', atV1], ['F1 Boreal Sweep', atF1]];

/** The hazard of that id as it stands in the state's own list, spent or not; undefined where it has left it. */
const inList = (f: LordFixture, id: number): Hazard | undefined => f.state.hazards.find((x) => x.id === id);

describe('a swept strike of a lord is laid to be seen to its end: the contract\'s word on the hazard', () => {
  for (const [name, at] of SWEPT) {
    it(`${name}: from the first tick of its tell the hazard says 'hurting', and it is one a hit spends`, () => {
      const { h } = at();
      expect(h.seen).toBe(HURTING);
      expect(h.once).toBe(true);
      expect(seenSpent(h)).toBe(false);
    });
  }

  for (const [name, at] of NAMED) {
    it(`${name}: the contract's guard of the word (seenStrays) finds no fault on any tick, from the tell's first to the strike's last`, () => {
      const { f } = at();
      const card = own(f).card;
      let asked = 0;
      let struck = 0;
      while (own(f).card === card && (own(f).step === 'tell' || own(f).step === 'strike')) {
        expect(seenStrays(f.state.hazards), `tick ${f.state.clock.tick}`).toEqual([]);
        asked += 1;
        if (own(f).step === 'strike') struck += 1;
        tick(f);
      }
      expect(asked).toBeGreaterThan(struck);
      expect(struck).toBeGreaterThan(0);
    });
  }
});

describe('once the word says \'spent\' (the rider\'s rule, played here by the test) the hit is counted once and the hazard stays to the end of its strike', () => {
  for (const [name, at] of NAMED) {
    it(`${name}: the frame notes the hit on the tick after the word and on no later tick; the hazard stays live with its id and its mark, its shape rewritten each tick, and ends with the strike`, () => {
      const { f, h } = at();
      const card = own(f).card;
      until(f, () => own(f).step === 'strike', 'the strike');
      const last = own(f).until;
      // A strike long enough to be watched after its hit.
      expect(last - f.state.clock.tick).toBeGreaterThan(3);
      expect(h.phase).toBe('live');
      expect(own(f).landedAt).toBeLessThan(own(f).from);
      const mark = JSON.stringify(h.mark);
      // The rider's hand: the hit lands on this tick; the phase is left as it was (the contract's key).
      h.seen = SPENT;
      const hitAt = f.state.clock.tick;
      let shape = JSON.stringify(h.shape);
      let watched = 0;
      for (;;) {
        tick(f);
        if (!(own(f).card === card && own(f).step === 'strike')) break;
        const now = f.state.clock.tick;
        // One damage event a card (l.34): the frame counts it as landed, once, on the tick after the word.
        expect(own(f).landedAt, `tick ${now}`).toBe(hitAt + 1);
        // It stays in the list, the same hazard, live to the eye and hurting no more.
        const stood = inList(f, h.id);
        expect(stood, `tick ${now}`).toBe(h);
        expect(h.phase, `tick ${now}`).toBe('live');
        expect(seenSpent(h), `tick ${now}`).toBe(true);
        expect(hazards(f).map((x) => x.id), `tick ${now}`).toEqual([h.id]);
        expect(JSON.stringify(h.mark), `tick ${now}`).toBe(mark);
        // The strike goes on: the part the blade has crossed, or the beam's lane, is written anew each tick.
        const next = JSON.stringify(h.shape);
        expect(next, `tick ${now}`).not.toBe(shape);
        shape = next;
        expect(seenStrays(f.state.hazards), `tick ${now}`).toEqual([]);
        watched += 1;
      }
      // Every live tick after the hit was watched, to the strike's last.
      expect(watched).toBe(last - hitAt - 1);
      // The strike over, it ends as it ended before the word: spent, or swept from the list.
      const after = inList(f, h.id);
      expect(after === undefined || after.phase === 'spent').toBe(true);
    });
  }
});
