// The lesson's beat and an elite's moves (game-plan/ENEMIES-behaviours.md l.646: "The 18 s `lesson_beat_s`
// reserves the new role's first display ... A timed elite still arrives but cannot steal that first tell place
// or debut another unlearned move during the beat"). The place is the module's (tests/sim/enemies/lesson.test.ts);
// the move is the hand's: while the beat runs a body begins no card it has not begun before. The bed has no
// director: the test writes the beat's end into the director's bag as the director does. Every number is read
// from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { beatsOf, half, makeEliteBed, NEVER } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ELITE = 'Alpha Dire Wolf';
const FIRST = 'Triple Briar Lunge, Alpha Dire Wolf';
const OTHER = 'Pack Snarl, Alpha Dire Wolf';

const beatOf = (bed: EliteBed): number => bed.ctx.ticks(proseNumber('lesson_beat_s'));
/** The beat begins on this tick, as the director writes it; its end is the answer. */
const beginBeat = (bed: EliteBed): number => (bed.state.director.own['lessonUntil'] = bed.state.clock.tick + beatOf(bed)) as number;
/** A bed whose rider stands where the first card's "When" holds, both cards ready. */
function ready(): EliteBed {
  const bed = makeEliteBed(ELITE);
  bed.rider(half(eliteNumber(FIRST, 'rangeFrom_L') + eliteNumber(FIRST, 'range_L')), 0);
  return bed;
}
/** The rider is kept where he stood from the elite, whatever the elite did. */
const follow = (bed: EliteBed, d: number) => (): void => bed.rider(bed.e.pos.x + d, bed.e.pos.y);

describe('an elite in the lesson\'s beat (ENEMIES-behaviours.md l.646)', () => {
  it('with no beat, the card begins on the first tick its "When" holds', () => {
    const bed = ready();
    bed.step();
    expect(bed.bag().card).toBeGreaterThanOrEqual(0);
    expect(bed.cards[bed.bag().card]!.heading).toBe(FIRST);
  });

  it('a body that has shown no card begins none while the beat runs: no mark, no warning, no place; it begins on the tick the beat ends', () => {
    const bed = ready();
    const d = bed.state.rider.pos.x - bed.e.pos.x;
    const until = beginBeat(bed);
    bed.step(until - bed.state.clock.tick - 1, () => {
      expect(bed.bag().card).toBe(-1);
      expect(bed.hazards().length).toBe(0);
      follow(bed, d)();
    });
    expect(bed.state.clock.tick).toBeLessThan(until);
    expect(beatsOf(bed).length).toBe(0);
    expect(bed.places.took.length).toBe(0);
    expect(bed.bag().shown ?? []).toEqual([]);
    // The beat's last tick is over: its first card begins.
    bed.step(1 + 1, () => { if (bed.bag().card < 0) follow(bed, d)(); });
    expect(bed.bag().card).toBeGreaterThanOrEqual(0);
    expect(bed.bag().shown).toEqual([bed.bag().card]);
  });

  it('a body that showed one card before the beat plays that card again in it and never its other', () => {
    const bed = ready();
    const d = bed.state.rider.pos.x - bed.e.pos.x;
    bed.step();
    const first = bed.bag().card;
    expect(first).toBeGreaterThanOrEqual(0);
    const until = beginBeat(bed);
    const begun: number[] = [];
    let was = first;
    bed.step(until - bed.state.clock.tick - 1, () => {
      const now = bed.bag().card;
      if (now >= 0 && was < 0) begun.push(now);
      was = now;
      // Between cards every card is ready and the rider stands where the first one's "When" holds.
      if (now < 0) {
        bed.bag().cds = bed.bag().cds.map(() => 0);
        follow(bed, d)();
      }
    });
    expect(begun.length).toBeGreaterThan(0);
    expect(begun.every((at) => at === first)).toBe(true);
    expect(bed.bag().shown).toEqual([first]);
  });

  it('its other card, ready and its "When" holding, is not begun in the beat, and is on the tick the beat ends', () => {
    const snarl = (): EliteBed => {
      const bed = makeEliteBed(ELITE);
      // Pack Snarl's "When" (alpha-dire-wolf.test.ts): the rider at its reach, a regular inside it.
      bed.rider(eliteNumber(OTHER, 'reach_L'), 0);
      bed.regular(half(eliteNumber(OTHER, 'reach_L')), 0);
      const at = bed.cards.findIndex((c) => c.heading === OTHER);
      bed.bag().cds = bed.bag().cds.map((_, i) => (i === at ? 0 : NEVER));
      return bed;
    };
    // With no beat it begins on the first tick.
    const free = snarl();
    free.step();
    expect(free.cards[free.bag().card]?.heading).toBe(OTHER);
    // The Wolf has shown his lunge alone: the beat holds the snarl.
    const bed = snarl();
    bed.bag().shown = [bed.cards.findIndex((c) => c.heading === FIRST)];
    const until = beginBeat(bed);
    bed.step(until - bed.state.clock.tick - 1, () => {
      expect(bed.bag().card).toBe(-1);
      expect(bed.hazards().length).toBe(0);
    });
    expect(bed.places.took.length).toBe(0);
    bed.step(1 + 1);
    expect(bed.cards[bed.bag().card]?.heading).toBe(OTHER);
    expect(bed.places.took.length).toBe(1);
  });
});
