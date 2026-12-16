// M9 (the gate's seam; tools/GATE-2.md, row M9): a card whose plan line names a ground mark lays it before the
// hit, and a card the plan sets to none lays none. Every card of the 16 named elites is played once in the
// hand's bed and what it lays is held against the data's list card by card (pipeline/GROUND-MARKS.tsv, read
// as `attackCardLaysMark('elites', heading)` of src/data).
// A GROUND MARK is a hazard of the card first seen in its tell that is no neutral cue. A neutral cue (a rally's
// outline, a birth circle) is the contract's `Hazard.effect: 'none'` ("it is no danger mark").
// The one line the gate reads is printed by the last test; its two counts are the cards played here.
import { describe, expect, it, vi } from 'vitest';
import { attackCardLaysMark, attackCardsOf } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { makeEliteBed, PLAYS, runOut, start } from './bed';
import type { Play, PlayNumber } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

type N = PlayNumber;

interface Laid { marks: number; before: boolean; hurt: number; neutral: number; did: number }

/** Play one card to its end: its danger marks, whether each lay before it was live, what hurt, its neutral cues, and what it did beside (links, births). */
function play(p: Play): Laid {
  const n: N = (key) => eliteNumber(p.heading, key);
  const bed = makeEliteBed(p.heading.slice(p.heading.indexOf(',') + 1).trim());
  const spot = p.rider(n);
  bed.rider(spot.x, spot.y);
  p.setup?.(bed, n);
  const name = bed.cards.find((c) => c.heading === p.heading)!.name;
  const first = new Map<number, { phase: string; tick: number; liveAt: number; neutral: boolean }>();
  const live = new Set<number>();
  const note = (): void => {
    for (const h of bed.hazards()) {
      if (h.attack !== name) continue;
      if (!first.has(h.id)) first.set(h.id, { phase: h.phase, tick: bed.state.clock.tick, liveAt: h.liveAt, neutral: h.effect === 'none' });
      if (h.phase === 'live' && h.effect !== 'none') live.add(h.id);
    }
  };
  const at = start(bed, p.heading);
  note();
  runOut(bed, at, note);
  const seen = [...first.values()];
  const marks = seen.filter((s) => s.phase === 'tell' && !s.neutral);
  return { marks: marks.length, before: marks.every((s) => s.liveAt > s.tick), hurt: live.size, neutral: seen.filter((s) => s.neutral).length, did: bed.links.length + bed.children.length };
}

describe('M9: a named elite\'s card lays the ground mark its plan line names before the hit, and none where it says none', () => {
  const laid = new Map<string, Laid>();
  for (const p of PLAYS) {
    const plan = attackCardLaysMark('elites', p.heading);
    it(`M9: ${p.heading}: ${plan ? 'a mark before the hit' : 'no mark'}`, () => {
      const got = play(p);
      laid.set(p.heading, got);
      if (plan) {
        expect(got.marks).toBeGreaterThan(0);
        expect(got.before, 'every mark lies before it is live').toBe(true);
        expect(got.hurt, 'what hurts was warned: nothing live that was not first seen in its tell').toBeLessThanOrEqual(got.marks);
      } else {
        // The card was played (a link, a birth or a neutral cue), no danger mark lay and nothing of it hurt.
        expect(got.did + got.neutral).toBeGreaterThan(0);
        expect(got.marks).toBe(0);
        expect(got.hurt).toBe(0);
      }
    });
  }

  it('M9: the count of the elites\' cards with a ground mark and without, each beside the plan\'s', () => {
    // The cards played are the data's cards of the set, each once.
    expect(PLAYS.map((p) => p.heading)).toEqual(attackCardsOf('elites').map((c) => c.card));
    const withMark = PLAYS.filter((p) => (laid.get(p.heading)?.marks ?? 0) > 0).length;
    const without = PLAYS.filter((p) => laid.get(p.heading)?.marks === 0).length;
    const planWith = PLAYS.filter((p) => attackCardLaysMark('elites', p.heading)).length;
    const planWithout = PLAYS.length - planWith;
    console.log(`M9: the named elites' hand: with a ground mark ${withMark} (the plan's ${planWith}), without ${without} (the plan's ${planWithout}); ${PLAYS.length} cards played, the set elites of pipeline/GROUND-MARKS.tsv, each in the hand's bed`);
    expect([withMark, without]).toEqual([planWith, planWithout]);
  });
});
