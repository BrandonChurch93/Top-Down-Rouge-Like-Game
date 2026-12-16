// A FIRST CARD MADE AND COOLED BEFORE AN ELITE LEFT IS STILL MADE WHEN HE IS BACK: the Frost Giant Jarl's
// Frost-Wake Drag after his return from a boss's warning (the keeper's row O3827).
//
// THE PLAN'S LINES.
//  - game-plan/ENEMIES-elites.md l.317, the Drag: "Rider within 0.90 to 2.40 L in front while Glacial Cleave is
//    on cooldown, clear floor and safe route."
//  - game-plan/ENEMIES-elites.md l.306, the Cleave: "Rider within 2.80 L with clear footing and safe route."
//  - game-plan/ENEMIES-elites.md l.19: "Health and attack cooldown remainder are preserved ... resuming
//    cooldown after grace without restoring an old aimed strike."
//  - THE LEAD'S RULING of Dec 9, 2026, 7:35 PM MT on the word "while ... is on cooldown" of the six second
//    cards whose When names the rider (src/sim/enemies/elites/cards.ts, `Card.after`): the second card comes
//    "once that card has been made in this fight". The hand reads "in this fight" as the elite's whole time on
//    the field, away and back (src/sim/enemies/elites/play.ts, where a body that returns takes up its timers).
//
// WHAT THIS FILE HOLDS. The Jarl's Drag is the one second card with neither `instead` nor `arrives`: it waits
// on the Cleave's making and on nothing else. A Jarl who has made his Cleave, whose two cooldowns have both
// run out, leaves at a warning and comes back THE REAL WAY: the module's `remove` with `withdrawn`, the
// contract's carryOf, a new body by the module's `spawn`, the contract's carryBack (as the director does it,
// src/sim/director/index.ts). Back, he stands by the window's side where the Cleave's ring is cut by that
// side (ENEMIES-behaviours.md l.37: no card begins whose painted shape the window does not show whole) and
// the Drag's cone, turned inward at the rider, is whole in it. The Drag is owed there: the Cleave was made.
//
// THE CONTROLS, in the same ride, before he leaves: at that very place, the rider at that very place, the
// Drag begins and no Cleave does (so the place is one where the Cleave may not begin and the Drag may); and
// what he leaves with is nothing left of either cooldown (so the case is "made and cooled" and no other).
// The sibling ./second-card-after-first.test.ts holds the leave and the return on the hand's own bed, where
// the bag is the same one before and after, and on two elites whom `instead` and `arrives` carry either way.
//
// Each view the data names is ridden: the view of 1 and every closer row (../driver closerViews).

import { describe, expect, it } from 'vitest';
import { buildData, carryBack, carryOf } from '../../../../src/sim/contract/index';
import type { Enemy } from '../../../../src/sim/contract/index';
import { eliteCards, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { EliteBag } from '../../../../src/sim/enemies/elites/index';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, closerViews, makeBed } from '../driver';
import { boundOf, half, idByName, loopBound } from './bed';

const JARL = 'Frost Giant Jarl';
const CLEAVE = 'Glacial Cleave, Frost Giant Jarl';
const DRAG = 'Frost-Wake Drag, Frost Giant Jarl';
/** The hand's word for no card in play (play.ts, the bag as it is made). */
const NONE = -1;
const VIEWS: readonly number[] = [VIEW_OF_ONE, ...closerViews(buildData())];

interface Place { x: number; y: number }

/** The hand's bag of a body, read and never made here: none before the hand's first tick with it. */
const bagAt = (e: Enemy): EliteBag | undefined => e.ai['elite'] as unknown as EliteBag | undefined;

describe('the Frost Giant Jarl back from a boss\'s warning, his Glacial Cleave made and cooled before he left (ENEMIES-elites.md l.317, l.19; the lead\'s ruling of Dec 9, 2026, 7:35 PM MT; row O3827)', () => {
  for (const view of VIEWS) {
    it(`at a view of ${view}: by the window's side, where the Cleave's ring is cut and the Drag's cone is whole, the first card he begins when he is back is the Drag, as it was at that place before he left`, () => {
      const bed = makeBed(undefined, view);
      const cards = eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz).filter((c) => c.elite === JARL);
      expect(cards.map((c) => c.heading), 'his two cards, in the plan\'s order').toEqual([CLEAVE, DRAG]);
      const cleave = cards.findIndex((c) => c.heading === CLEAVE);
      const window = bed.state.view;
      /** The rider in front of him, in the middle of the Drag's range; inside the Cleave's too (it names no least range). */
      const inFront = half(eliteNumber(DRAG, 'rangeFrom_L') + eliteNumber(DRAG, 'range_L'));
      /** The rider past the reach of both cards. */
      const away = eliteNumber(CLEAVE, 'range_L') + eliteNumber(CLEAVE, 'range_L');
      const middle: Place = { x: window.x, y: window.y };
      /** Half the reach of the Cleave's ring inside the window's left side: the ring passes that side, the cone turned inward does not. */
      const bySide: Place = { x: window.x - half(window.w) + half(eliteNumber(CLEAVE, 'reach_L')), y: window.y };
      /** He is held at a place, the rider `off` to his right: every tick, before the module moves. */
      const hold = (e: Enemy, at: Place, off: number): void => {
        e.pos = { x: at.x, y: at.y };
        bed.state.rider.pos = { x: at.x + off, y: at.y };
      };
      /** One tick with him held; the heading of a card he began on it, or null. */
      const tick = (e: Enemy, at: Place, off: number): string | null => {
        const before = bagAt(e)?.cast;
        hold(e, at, off);
        bed.step();
        const bag = bagAt(e);
        return bag !== undefined && bag.cast !== before && bag.card !== NONE ? cards[bag.card]!.heading : null;
      };
      /** Ticks with him held until `done`, within the bound of a loop; every card he began, in order. */
      const ride = (e: Enemy, at: Place, off: number, done: (began: string[]) => boolean, what: string): string[] => {
        const began: string[] = [];
        const turn = loopBound(bed, what);
        while (!done(began)) {
          turn();
          const card = tick(e, at, off);
          if (card !== null) began.push(card);
        }
        return began;
      };
      const idle = (e: Enemy): boolean => {
        const bag = bagAt(e);
        return bag !== undefined && bag.card === NONE && bag.cds.every((cd) => bed.state.clock.tick >= cd);
      };

      const e = bed.put(idByName(JARL).id, 'namedElite', middle);
      // In the window's middle, the rider in front: the Cleave is made (its cooldown is written as its recovery ends).
      const first = ride(e, middle, inFront, () => (bagAt(e)?.cds[cleave] ?? 0) > 0, 'the Cleave is made in the window\'s middle');
      expect(first[0], 'the first card he begins, the rider inside both ranges').toBe(CLEAVE);
      // CONTROL, the place: by the window's side, the rider as near in front, the Drag begins and no Cleave.
      ride(e, bySide, away, () => idle(e), 'both cooldowns end, the rider away');
      const there = ride(e, bySide, inFront, (began) => began.length > 0, 'a card begins by the window\'s side before he leaves');
      expect(there, 'CONTROL: by the window\'s side the Cleave may not begin and the Drag does, the Cleave made').toEqual([DRAG]);
      // Both cooldowns run out with the rider away; he leaves at the warning with nothing left of either.
      const waited = ride(e, bySide, away, () => idle(e), 'the Drag ends and both cooldowns end, the rider away');
      expect(waited, 'no card begins for a rider past both ranges').toEqual([]);
      bed.modules.enemies.remove(bed.state, bed.ctx, e.id, 'withdrawn');
      const kept = carryOf(e);
      expect(kept['left'], 'CONTROL: what is left of each cooldown as he leaves: nothing, both cooled').toEqual(cards.map(() => 0));
      bed.step();

      // Back: a new body, what the old one left with handed into its bag (the director's own two calls).
      const back = bed.put(idByName(JARL).id, 'namedElite', bySide);
      carryBack(back, kept);
      expect(back.id, 'the one come back is a new body').not.toBe(e.id);
      const began: string[] = [];
      for (let turns = boundOf(bed); turns > 0 && began.length === 0; turns--) {
        const card = tick(back, bySide, inFront);
        if (card !== null) began.push(card);
      }
      expect(began, 'the first card he begins when he is back, at the place and with the rider where the Drag began before he left').toEqual([DRAG]);
    }, RIDE_LIMIT_MS);
  }
});
