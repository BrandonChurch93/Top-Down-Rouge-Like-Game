// THE MARKS OF ONE CARD OF A LORD ARE ONE CAST: they carry one number, the contract's Hazard.group.
//
// The plan: game-plan/ENEMIES-lords.md l.34, "One damage event per card, even if more than one patch overlaps
// the rider or the rider re-enters"; l.697 (R4 Marble Sentence), "Lock four adjacent 2.25 L square slabs in a
// checkerboard". The contract: src/sim/contract/types.ts, H2 (Hazard.group, on l.33 and l.34 of that file of
// the plan): "the hazards of one cast share one hit. A landed hit spends every live `once` hazard of its
// group ... The number is its maker's, taken once for the whole cast (a hazard id of the cast serves)". The
// scene reads the same number to hand the boxes of one cast as one board and the discs of one cast as one
// wash (src/contracts/world.ts, `board` of the contract builder's row O2228, his ask of Dec 9, 2026, 7:56 PM
// MT; `cast`).
//
// PICK (the ask names "the cards whose boxes make one board (R4 Marble Sentence first)"; l.34 says one damage
// event of EVERY card): every mark `lay` lays carries the number of its card's play, on every card of every
// lord, so that no card is told from another by an if. A later play of the same card takes a number of its own.
//
// No number of the game is typed: a lord is found by his name, a card by its code, a count by the plan's line.
import { describe, expect, it, vi } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { events, hazards, lordFixture, tick, until } from './helpers';
import type { LordFixture } from './helpers';
import { fightOf, landOf, lands, onStep, put, toCard } from './plays';
import { take, takeWords } from './plan-lords';

/** The lead's rule of Dec 4, 2026, 1:22 AM MT: a test that rides the real loop names its own limit, the least the rule names. */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ARCHON = 'The Dawn Archon';
const R4 = `R4. Marble Sentence, ${ARCHON}`;
const R4_CODE = 'R4';
const R4_NAME = 'Marble Sentence';
/** Words of the plan's prose for a count: words of English, no numbers of the game. */
const COUNTS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];

describe('the marks of one card of a lord are one cast (ENEMIES-lords.md l.34; the contract\'s Hazard.group)', () => {
  it('every mark a lord lays carries a number, a whole number: on every card of a loop of every phase of every lord', () => {
    for (const land of lands()) {
      const marks = fightOf(land);
      expect(marks.length, `the marks of the lord of land ${land}`).toBeGreaterThan(0);
      for (const m of marks) {
        expect(m.group, `land ${land}, ${m.card}, mark ${m.id}: its number`).toBeTypeOf('number');
        expect(Number.isInteger(m.group), `land ${land}, ${m.card}, mark ${m.id}: a whole number`).toBe(true);
      }
    }
  });

  it('the marks of one play of a card carry the same number', () => {
    for (const land of lands()) {
      const plays = new Map<number, Set<number | undefined>>();
      for (const m of fightOf(land)) plays.set(m.play, (plays.get(m.play) ?? new Set()).add(m.group));
      let many = 0;
      for (const [play, groups] of plays) {
        expect(groups.size, `land ${land}: the numbers of the marks of play ${play}`).toBe(1);
        expect(groups.has(undefined), `land ${land}: a mark of play ${play} with no number`).toBe(false);
        if (fightOf(land).filter((m) => m.play === play).length > 1) many += 1;
      }
      // The clause asks something of this lord: a play of his lays more than one mark.
      expect(many, `land ${land}: the plays that lay more than one mark`).toBeGreaterThan(0);
    }
  });

  it('no two plays share a number: a later play of a card, and another card, take a number of their own', () => {
    for (const land of lands()) {
      const byGroup = new Map<number | undefined, Set<number>>();
      for (const m of fightOf(land)) byGroup.set(m.group, (byGroup.get(m.group) ?? new Set()).add(m.play));
      for (const [group, plays] of byGroup) expect(plays.size, `land ${land}: the plays under the number ${group}`).toBe(1);
      // The clause asks something of this lord: a card of his was played more than once.
      const cards = new Map<string, Set<number>>();
      for (const m of fightOf(land)) cards.set(m.card, (cards.get(m.card) ?? new Set()).add(m.play));
      expect(Math.max(...[...cards.values()].map((p) => p.size)), `land ${land}: the most plays of one card`).toBeGreaterThan(1);
    }
  });
});

describe('R4 Marble Sentence: the four slabs are one cast (l.697; the board of row O2228)', () => {
  const [slabsWord] = takeWords(R4, 'Tell', '^(\\w+) square Landing patches');
  const slabs = COUNTS.indexOf(slabsWord!.toLowerCase());
  const [, , firstOff] = take(R4, 'Strike', '^NUM s, Heavy once\\. At NUM s one wing stamps and the first opposite pair rises instantly, live through NUM s\\.');
  const marks = (f: LordFixture): Hazard[] => hazards(f).filter((h) => h.attack === R4_NAME);
  const isR4 = (f: LordFixture, step: string): boolean => onStep(f, step, R4_CODE);
  const toR4 = (f: LordFixture): void => toCard(f, R4_CODE);

  it('the four slabs carry one number from the tick they are laid, the first pair and the second alike', () => {
    const f = lordFixture({ land: landOf(ARCHON) });
    toR4(f);
    const laid = marks(f);
    expect(laid).toHaveLength(slabs);
    expect(laid.map((h) => h.own['part']).sort()).toEqual(['first', 'first', 'second', 'second']);
    expect(new Set(laid.map((h) => h.group)).size).toBe(1);
    expect(laid[0]!.group).toBeTypeOf('number');
    // "a hazard id of the cast serves" (types.ts, H2): the number is no other play's.
    expect(laid.map((h) => h.id)).toContain(laid[0]!.group);
  });

  it('a hit of one slab of the first pair spends the other slab of the pair in the same step (H2: "A landed hit spends every live `once` hazard of its group")', () => {
    const f = lordFixture({ land: landOf(ARCHON), rider: true });
    toR4(f);
    const [stood, fellow] = marks(f).filter((h) => h.own['part'] === 'first');
    expect(stood).toBeDefined();
    expect(fellow).toBeDefined();
    const shape = stood!.shape as { x: number; y: number };
    const stand: Vec = { x: shape.x, y: shape.y };
    const hitNow = (): boolean => events(f, 'riderHit').some((e) => e.attack === R4_NAME);
    // To the tick before the first pair rises, then tick by tick to the hit: what stands after the hit's
    // own tick is read before the frame's next step.
    until(f, () => { put(f, stand); return isR4(f, 'strike'); }, 'the strike of R4');
    let ticksIn = 0;
    while (!hitNow()) {
      expect(ticksIn, 'the hit lands in the first pair\'s beat').toBeLessThan(f.ctx.ticks(firstOff!));
      put(f, stand);
      tick(f);
      ticksIn += 1;
    }
    expect(events(f, 'riderHit').filter((e) => e.attack === R4_NAME)).toHaveLength(1);
    expect(fellow!.phase, 'the other slab of the first pair, on the tick of the hit').toBe('spent');
  });
});
