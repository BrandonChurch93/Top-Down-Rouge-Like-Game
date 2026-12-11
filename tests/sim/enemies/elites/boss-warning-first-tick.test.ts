// NO HURT COMES FROM A NAMED ELITE FROM THE INSTANT A BOSS'S OR A LORD'S WARNING BEGINS (the keeper's row O3067;
// RULED A FAULT by the lead, el51, Dec 11, 2026, 6:45 AM MT, on floor reader 4's reading). A RED: a test
// alone, no line of src is changed with it.
//
// THE PLAN. game-plan/ENEMIES-elites.md l.19: "The instant a boss or lord `boss_warning_s` 3.00 s warning
// begins ..., every living elite halts, cancels any in-progress attack tell, active ground hazard, rally link
// or pending summon, and withdraws". game-plan/ENEMIES-behaviours.md l.697: "An elite alive when the warning
// starts withdraws with an edge cue: remove any in-progress marks or effects". The lead's ruling: "So no hurt
// comes from an elite from that instant, the step of the withdrawal among them"; and his WORKING PICK where
// the plan is silent: "a shot of an elite already in flight at that instant is removed with its mark and
// hurts no one".
//
// THE GAME AS BUILT. In one step of the loop (src/sim/contract/steps.ts) the warning falls due at step 3
// (State.due.bossWarning, "What falls due on this tick (step 3). The loop writes it"), the enemies move and
// their marks go live at step 6, the knight takes his hits at step 10, and only at step 14 the warning starts
// and the withdrawal takes the elite and his marks off. So on the warning's first tick a mark of an elite
// that is live hurts a knight who stands in it. Floor reader 4 holds it red in the real loop
// (tests/sim/boss/elites-t0-strike.test.ts, his head edcfc723 on agent/floor_reader_4-red-o3067).
//
// WHAT IS ASKED HERE, of the hand alone, on its bed (the module's flip of the marks, the hand's tick and its
// think, then the knight's own takeHits, as the loop orders them): each card whose play lands a hit on the
// knight is played twice, the same to the tick. With no warning the hit lands on a tick T (the control: the
// made state holds). With a warning due on T, written before the step as the loop writes it, no hit of the
// elite lands on T and no mark of his that hurts is left live once the knight has taken his hits. The first hit of a
// shot lands in its flight, so the lead's working pick of a shot in flight is asked by the same test.
// Which lines give way is the cure's; no number of the game is typed.
// WHAT THIS FILE CANNOT SEE: it holds the row where the lead put it, in the hand (the hand's tick and think and
// the knight's takeHits are all it runs). Were the cure made in the loop's order of steps instead, nothing
// this bed runs would change: the file then falls with that cure, and floor reader 4's holds the row.
import { describe, expect, it } from 'vitest';
import { eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { loopBound, makeEliteBed, PLAYS, start } from './bed';
import type { EliteBed, Play } from './bed';

/** The time limit of a test of this file, in milliseconds: a count of the test, of its own (it reads the data's cards in a bed, no ride of the loop). */
const LIMIT_MS = 60_000;
/** The fight whose warning falls due: the level's first, by its place in the list (Due.bossWarning is an index). */
const FIRST_FIGHT = 0;

const eliteOf = (heading: string): string => heading.slice(heading.indexOf(',') + 1).trim();

/** The card's elite with the knight's own module taking hits, the knight where the card's "When" has him, the card begun. */
function begun(p: Play, veteran: boolean): { bed: EliteBed; at: number } {
  const bed = makeEliteBed(eliteOf(p.heading), true, veteran);
  const n = (key: string): number => (eliteHas(p.heading, key) ? eliteNumber(p.heading, key) : 0);
  const spot = p.rider(n);
  bed.rider(spot.x, spot.y);
  p.setup?.(bed, n);
  return { bed, at: start(bed, p.heading) };
}

/** The tick the card's first hit lands on the knight, with no warning; null where the play lands none. */
function firstHit(p: Play, veteran: boolean): number | null {
  const { bed, at } = begun(p, veteran);
  const turn = loopBound(bed, p.heading);
  while (bed.bag().card === at && bed.hits.length === 0) {
    turn();
    bed.step();
  }
  return bed.hits.length > 0 ? bed.hits[0]!.tick : null;
}

describe('a named elite\'s mark on the first tick of a boss\'s or a lord\'s warning (ENEMIES-elites.md l.19; ENEMIES-behaviours.md l.697; O3067)', () => {
  it.each([false, true])('veteran %s: a hit that lands with no warning does not land on the tick a warning falls due, and no mark of the elite that hurts is live on it', (veteran) => {
    const landed: string[] = [];
    const hurt: string[] = [];
    for (const p of PLAYS) {
      const tick = firstHit(p, veteran);
      if (tick === null) continue;
      landed.push(p.heading);
      // The same ride to the tick before; the warning falls due on the hit's tick (the loop's step 3).
      const { bed } = begun(p, veteran);
      expect(bed.state.due.bossWarning, p.heading).toBeNull();
      while (bed.state.clock.tick < tick - 1) bed.step();
      expect(bed.hits, `${p.heading}: no hit before the tick`).toEqual([]);
      bed.state.due.bossWarning = FIRST_FIGHT;
      let live: string[] = [];
      bed.step(1, () => {
        live = bed.hazards().filter((h) => h.phase === 'live' && h.own['harm'] === true).map((h) => `${h.attack} (${String(h.own['form'])})`);
      });
      expect(bed.state.clock.tick, p.heading).toBe(tick);
      if (bed.hits.length > 0 || live.length > 0) hurt.push(`${p.heading}, tick ${tick}: ${bed.hits.length} hit${bed.hits.length === 1 ? '' : 's'} (${bed.hits.map((h) => h.attack).join(', ')}), live marks that hurt: ${live.join(', ') || 'none'}`);
    }
    // The control: the plays of the hand do land hits with no warning, a shot's among them.
    expect(landed.length, 'cards whose play lands a hit on the knight').toBeGreaterThan(0);
    expect(hurt).toEqual([]);
  }, LIMIT_MS);
});
