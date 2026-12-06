// A footprint kept marked whole while the front that hurts travels inside it: the clauses, one test each,
// that every such card of a lord is held to (T53).
//
// THE FINDING (LORD 59, MEASURED on eight cards by tests/sim/boss/lords/live-shape.measure.test.ts): the told
// footprint left the scene's list at the strike's first tick, and the moving front alone was listed.
// THE RULING (the lead, Dec 6, 2026, 10:16 AM MT): "the told footprint is kept as the mark to the last live
// tick (plan l.28 and l.31), Hazard.shape the front, red first a card, AFTER the contract's word for a front
// travelling inside a kept mark".
// THE PLAN (game-plan/ENEMIES-lords.md): "Marks never track after lock" (l.28); "Every card marks its exact
// reachable danger" and "Marks that outlast the wind-up remain as an active outline until the last damaging
// frame" (l.31).
// THE WORDS (src/sim/contract/types.ts, DANGER_MARK_KINDS; src/sim/contract/marks.ts, markFrontOf and
// frontStrays): 'cone.front' of a footprint that is a fan (a sector), 'ring.front' of one that is a ring.
//
// No number of the game is typed here, and none is asked: the shapes are the card's own as laid.
import { describe, expect, it, vi } from 'vitest';
import { frontStrays, markFrontOf } from '../../../../src/sim/contract/index';
import type { Hazard } from '../../../../src/sim/contract/index';
import { enter, lordFixture, own, tick, toPhase, until } from './helpers';
import type { LordFixture } from './helpers';
import { inRange, toTell } from './lord-suite';

/** The limit of one test of a file of this suite on the machine's own clock, named. Of the test alone. */
export const FRONT_LIMIT_MS = 240_000;

export interface FrontCard {
  /** The card's name as a reader says it: "B2 Bog Gates". */
  readonly name: string;
  /** The lord's land. */
  readonly land: number;
  /** The card's code in the lord's order. */
  readonly card: string;
  /** The phase of the fight whose loop plays the card. */
  readonly phase: number;
  /** The contract's word the footprint is marked with. */
  readonly word: 'cone.front' | 'ring.front';
  /** The hazards of the card that carry the footprint, of all the lord's hazards on a tick. */
  readonly prints: (f: LordFixture) => Hazard[];
  /**
   * How the fight is brought from the lord's entry to the first tick of the card's tell, where the card
   * needs more than its phase and a rider in range (a card that falls back when it does not fit).
   */
  readonly reach?: (f: LordFixture) => void;
}

/** The lord at the first tick of the card's tell, with the hazards that carry the footprint. */
function atLock(of: FrontCard): { f: LordFixture; marks: Hazard[] } {
  const f = lordFixture({ land: of.land });
  enter(f);
  if (of.reach) of.reach(f);
  else {
    toPhase(f, of.phase);
    toTell(f, of.card, () => inRange(f));
  }
  expect(own(f)).toMatchObject({ step: 'tell', card: of.card, phase: of.phase, fallback: false });
  expect(own(f).from).toBe(f.state.clock.tick);
  const marks = of.prints(f);
  expect(marks.length).toBeGreaterThan(0);
  return { f, marks };
}

/** Every tick of the step under way, the footprint's hazards handed to `see`; gives the ticks seen. */
function through(of: FrontCard, f: LordFixture, step: 'tell' | 'strike', see: (h: Hazard, t: number) => void): number {
  until(f, () => own(f).step === step, `the ${step} of ${of.card}`);
  let seen = 0;
  while (own(f).step === step && own(f).card === of.card) {
    for (const h of of.prints(f)) see(h, seen);
    seen += 1;
    tick(f);
  }
  return seen;
}

/** The ticks of a step on which a footprint's mark is not what it was at the lock, in words. */
function movedIn(of: FrontCard, step: 'tell' | 'strike'): { moved: string[]; seen: number } {
  const { f, marks } = atLock(of);
  const was = new Map(marks.map((h) => [h.id, { shape: h.mark === undefined ? undefined : JSON.stringify(h.mark.shape), from: h.mark?.from }]));
  const moved: string[] = [];
  let seen = 0;
  through(of, f, step, (now, t) => {
    seen += 1;
    const then = was.get(now.id);
    if (now.mark === undefined) moved.push(`tick ${t} of the ${step}: hazard ${now.id} has no mark`);
    else if (then === undefined || JSON.stringify(now.mark.shape) !== then.shape || now.mark.from !== then.from) moved.push(`tick ${t} of the ${step}: the mark of hazard ${now.id} moved`);
  });
  return { moved, seen };
}

/** The clauses of a card whose footprint is kept marked whole while its front travels. */
export function frontMarkSuite(of: FrontCard): void {
  vi.setConfig({ testTimeout: FRONT_LIMIT_MS });

  describe(`${of.name} prints its footprint under the word of a front that travels inside it`, () => {
    it(`at the lock every hazard of the footprint carries the mark ${of.word}`, () => {
      const { marks } = atLock(of);
      expect(marks.map((h) => h.mark?.kind)).toEqual(marks.map(() => of.word));
    });

    it('the word\'s front is a band, by the contract\'s own function', () => {
      const { marks } = atLock(of);
      expect(marks.map((h) => markFrontOf(h.mark?.kind ?? ''))).toEqual(marks.map(() => 'band'));
    });

    it('the mark\'s shape is the WHOLE footprint as laid at the lock', () => {
      const { marks } = atLock(of);
      expect(marks.map((h) => h.mark?.shape)).toEqual(marks.map((h) => h.shape));
    });

    it('the mark\'s shape is no shape shared with the hazard\'s own', () => {
      const { marks } = atLock(of);
      expect(marks.every((h) => h.mark !== undefined && h.mark.shape !== h.shape)).toBe(true);
    });

    it('the mark is from the tell\'s first tick', () => {
      const { f, marks } = atLock(of);
      expect(marks.map((h) => h.mark?.from)).toEqual(marks.map(() => own(f).from));
    });

    it('the mark carries no breadth: that is a beam\'s alone', () => {
      const { marks } = atLock(of);
      expect(marks.every((h) => h.mark !== undefined && h.mark.wide === undefined)).toBe(true);
    });
  });

  describe(`${of.name}: the mark never tracks after the lock`, () => {
    it('through the tell: mark.shape and mark.from are on every tick what they were at the lock', () => {
      const { moved, seen } = movedIn(of, 'tell');
      expect(seen).toBeGreaterThan(0);
      expect(moved).toEqual([]);
    });

    it('through the strike, to the footprint\'s last tick: mark.shape and mark.from are what they were at the lock', () => {
      const { moved, seen } = movedIn(of, 'strike');
      expect(seen).toBeGreaterThan(0);
      expect(moved).toEqual([]);
    });
  });

  describe(`${of.name}: the part that hurts is the front, inside the footprint`, () => {
    it('on a live tick Hazard.shape is the front and not the whole footprint: the front travels', () => {
      const { f, marks } = atLock(of);
      const whole = new Map(marks.map((h) => [h.id, JSON.stringify(h.shape)]));
      let live = 0;
      let fronts = 0;
      through(of, f, 'strike', (now) => {
        if (now.phase !== 'live') return;
        live += 1;
        if (JSON.stringify(now.shape) !== whole.get(now.id)) fronts += 1;
      });
      expect(live).toBeGreaterThan(0);
      expect(fronts).toBeGreaterThan(0);
    });

    it('on every tick of the tell and of the strike the hazard breaks nothing of the contract\'s rule of a kept mark (frontStrays), and is asked by it', () => {
      const { f } = atLock(of);
      const faults: string[] = [];
      let asked = 0;
      for (const step of ['tell', 'strike'] as const) {
        through(of, f, step, (now, t) => {
          if (markFrontOf(now.mark?.kind ?? '') !== null) asked += 1;
          for (const fault of frontStrays(now)) faults.push(`tick ${t} of the ${step}: hazard ${now.id}: ${fault}`);
        });
      }
      expect(asked).toBeGreaterThan(0);
      expect(faults).toEqual([]);
    });
  });
}
