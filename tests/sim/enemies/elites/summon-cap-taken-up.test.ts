// A SUMMONER TAKEN UP FROM THE STORE BEARS NO CHILD OVER THE CAP OF HIS LIVE CHILDREN (the keeper's row O4345).
// THE PLAN: game-plan/ENEMIES-elites.md l.21, "Every summon cast clamps its spawn batch to `min(requested, LiveAdds -
//   current_live_adds, valid_sites)` (never overshooting `LiveAdds`, skipping the summon cleanly if zero slots or
//   zero valid sites ... fit"; game-plan/GAME-PLAN-exact-rules.md l.125, H4: "Respawn them with their matching
//   saved type and current health".
// THE ROW: O158 builds H4. The enemies' door `resumed` (src/sim/enemies/index.ts) lays the bag of every body anew
//   and lets its hand copy what is its own (src/sim/enemies/frame.ts, Hand.anew); a child keeps the word of who
//   called it, by the door itself. The elites' hand counts the cap against the list of the children he raised, in
//   his bag (src/sim/enemies/elites/play.ts): a hand that copies nothing begins behind a take-up with an empty
//   list while his children stand, and bears a whole cap more (O4345, measured by two probes on Dec 16, 2026).
// HOW IT RIDES: the real enemies on the module's own bed (../driver `makeBed`), the window itself by name.
//   AHEAD OF THE SAVE the cap is filled by his own casts, ONE cast a call (`cast`): the card is brought on as the
//   folder's own helpers bring a card on (./bed `start`; ./summon-cap.test.ts `ride`), his other cards waiting on
//   their cooldowns and this one's over. That writes the cooldowns of his bag: of the bag a take-up lays anew.
//   THE SAVE is the bed's state written and read as the store writes and reads a state (src/app/save/run-save.ts:
//   `runBody` writes "the state ... as it stands" by JSON.stringify, `readRun` reads it by JSON.parse and gives it
//   to the page, which hands it to `resumeRide`, src/app/core.ts); THE TAKE-UP is the loop's own door `resumeRide`
//   on it, the real enemies and a stub for every other module (the road of tests/sim/enemies/resumed.test.ts,
//   clause 11). BEHIND IT the loop's own step, for the time of every cooldown of his cards, the rider held on
//   every tick where the card's "When" has him; NOTHING of his bag is written, the hand picks its card itself.
// One clause a test, each for every card that summons by circles (a third, of the guard of the cure, at the end of the file):
//   1. the cap full at the save: on no tick behind the take-up do more of his children live than the cap;
//   2. one place free at the save (one child taken off by the enemies' own door `remove`, with no word): behind
//      the take-up he calls again, and his live children reach the cap and go no higher. It is the tooth against
//      a hand that would call no more behind a take-up.
// NOT HELD HERE: the real loop whole (the director's hour of an elite, the knight armed; ./take-up-elite.test.ts
//   rides that road for H4's own sentence); where a body stands behind a take-up (the director's); what else of
//   his bag a take-up keeps or lets go (the door's own remark names a place of the land's count; his cooldowns
//   begin anew); how many he bears on a cast and what is told of it (./summon-cap.test.ts).
// Not a test of the view. No number of the game is typed: each is read by name.
import { describe, expect, it } from 'vitest';
import { stubModules } from '../../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../../src/sim/contract/index';
import { eliteCards, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import type { Card } from '../../../../src/sim/enemies/elites/index';
import { resumeRide } from '../../../../src/sim/index';
import type { Sim } from '../../../../src/sim/index';
import { RIDE_LIMIT_MS, enemies, makeBed } from '../driver';
import type { Bed } from '../driver';
import { atWindowItself, idByName, NEVER, PLAYS } from './bed';

/** The time a test of this file may take: the bed's own limit of a ride (../driver), no number of the game. */
const LIMIT_MS = RIDE_LIMIT_MS;

/** How many of his children the bed takes off ahead of the save: counts of the test's own, none of the game. */
const NONE_OFF = 0;
const ONE_OFF = 1;

const probe = atWindowItself(makeBed());
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
/** The cards that summon by circles, as the hand holds them. */
const SUMMONS = all.filter((c) => c.summon !== null);

/** The cards of the card's elite, in the plan's order. */
const cardsOf = (card: Card): Card[] => all.filter((c) => c.elite === card.elite);

/** The time of every cooldown of his cards, in ticks: the bound of one cast and the length of the watch (as ./summon-cap.test.ts rides). */
const everyCooldown = (card: Card): number => cardsOf(card).reduce((sum, c) => sum + c.cooldown, 0);

/** The cap of his live children, as the card holds it of the data. */
const capOf = (card: Card): number => card.summon!.cap;

/** Where the card's "When" has the rider, from the body (./bed, PLAYS: as in the card's own test). */
const whereOf = (card: Card): { x: number; y: number } => PLAYS.find((p) => p.heading === card.heading)!.rider((key) => eliteNumber(card.heading, key));

/** The rider stands where the card's "When" has him from where the body is now (a body that waits walks). */
const hold = (card: Card, state: State, e: Enemy): void => {
  const where = whereOf(card);
  state.rider.pos = { x: e.pos.x + where.x, y: e.pos.y + where.y };
  state.rider.prev = { ...state.rider.pos };
};

/** His live children: the enemies' own bodies, not gone, that bear the word a summon writes on a child (`summon.by`). */
const childrenOf = (state: State, id: number): Enemy[] => state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && (o.ai['summon'] as unknown as { by?: number } | undefined)?.by === id);

/** The card's elite on a field of his own, the rider where the card's "When" has him; `at`: the card's place among his cards. */
const field = (card: Card): { bed: Bed; e: Enemy; at: number } => {
  const where = whereOf(card);
  const bed = atWindowItself(makeBed());
  const rider = bed.state.rider.pos;
  const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x - where.x, y: rider.y - where.y });
  return { bed, e, at: cardsOf(card).indexOf(card) };
};

/**
 * ONE cast of the card on the bed, ahead of the save. The card is brought on as the folder's own helpers bring
 * one on: his other cards wait on their cooldowns, this one's is over (it writes the cooldowns of his bag until
 * the card is under way). It ends on the tick the cast is over, or with the time of every cooldown of his cards.
 */
const cast = (card: Card, bed: Bed, e: Enemy, at: number): void => {
  hold(card, bed.state, e);
  let began = false;
  for (let left = everyCooldown(card); left > 0; left -= 1) {
    bed.step();
    const bag = e.ai['elite'] as { cds?: number[]; card?: number } | undefined;
    if (bag?.cds && !began) bag.cds = bag.cds.map((cd, i) => (i === at ? Math.min(cd, bed.state.clock.tick) : NEVER));
    if (bag?.card === at) began = true;
    else if (began) return;
  }
};

/**
 * The card's elite with the cap of his live children full by his own casts, and then `off` of them taken off by
 * the enemies' own door, with no word. A loop of a test has a bound: no more casts than the cap has places, and one.
 */
const filled = (card: Card, off: number): { bed: Bed; e: Enemy } => {
  const { bed, e, at } = field(card);
  const cap = capOf(card);
  for (let casts = 0; childrenOf(bed.state, e.id).length < cap && casts <= cap; casts += 1) cast(card, bed, e, at);
  expect(childrenOf(bed.state, e.id).length, 'the bed: his own casts fill the cap').toBe(cap);
  for (const child of childrenOf(bed.state, e.id).slice(0, off)) enemies.remove(bed.state, bed.ctx, child.id, 'silent');
  expect(childrenOf(bed.state, e.id).length, 'the bed: the children that stand at the save').toBe(cap - off);
  return { bed, e };
};

/** The save taken up: the bed's state as the store writes and reads it, by the loop's own door, the real enemies and a stub for every other module. */
const takenUp = (bed: Bed, e: Enemy): { sim: Sim; he: Enemy } => {
  const stored = JSON.parse(JSON.stringify(bed.state)) as State;
  const sim = resumeRide(stored, { ...stubModules(), enemies });
  const he = sim.state.enemies.find((o) => o.id === e.id);
  if (he === undefined) throw new Error('The elite does not stand behind the take-up');
  return { sim, he };
};

interface Seen {
  /** The most of his children that lived on a tick, the count at the take-up among them. */
  most: number;
  /** The 'summon' beats said of him. */
  calls: number;
}

const isCall = (ev: SimEvent, id: number): boolean => ev.type === 'enemyBeat' && ev.id === id && ev.beat === 'summon';

/** The ride behind the take-up: the loop's own step for the time of every cooldown of his cards, the rider held; nothing of his bag is written. */
const watch = (card: Card, sim: Sim, he: Enemy): Seen => {
  const seen: Seen = { most: childrenOf(sim.state, he.id).length, calls: 0 };
  for (let left = everyCooldown(card); left > 0; left -= 1) {
    hold(card, sim.state, he);
    const report = sim.step();
    seen.calls += report.events.filter((ev) => isCall(ev, he.id)).length;
    seen.most = Math.max(seen.most, childrenOf(sim.state, he.id).length);
  }
  return seen;
};

describe('a summoner taken up from the store, the real enemies by the loop\'s own door (ENEMIES-elites.md l.21; GAME-PLAN-exact-rules.md l.125, H4; O4345)', () => {
  it('the bed: the hand holds cards that summon by circles', () => {
    expect(SUMMONS.length).toBeGreaterThan(0);
  });

  describe.each(SUMMONS.map((c) => [c.heading, c] as const))('%s', (_heading, card) => {
    it('the cap of his live children full at the save: on no tick behind the take-up do more of them live than the cap', () => {
      const { bed, e } = filled(card, NONE_OFF);
      const { sim, he } = takenUp(bed, e);
      expect(childrenOf(sim.state, he.id).length, 'the bed: his children stand behind the take-up, each with the word of who called it').toBe(capOf(card));
      const seen = watch(card, sim, he);
      expect(seen.most, 'the most of his children that lived on a tick behind the take-up').toBe(capOf(card));
    }, LIMIT_MS);

    it('one place free at the save: behind the take-up he calls again, and his live children reach the cap and go no higher', () => {
      const { bed, e } = filled(card, ONE_OFF);
      const { sim, he } = takenUp(bed, e);
      expect(childrenOf(sim.state, he.id).length, 'the bed: his children stand behind the take-up, each with the word of who called it').toBe(capOf(card) - ONE_OFF);
      const seen = watch(card, sim, he);
      expect(seen.calls, 'the summon beats said of him behind the take-up').toBeGreaterThan(0);
      expect(seen.most, 'the most of his children that lived on a tick behind the take-up').toBe(capOf(card));
    }, LIMIT_MS);

    // THE GUARD OF THE CURE. The store turns a save away by the run's version and by the data set, not by the text of
    //   the hand (src/app/save/run-save.ts, `readRun`), so a save of an older text can reach the door, and the page
    //   takes a ride up inside a try and goes back on a throw (src/app/core.ts). A bag that bears no list of his
    //   children must be taken up all the same. The list is taken out of the save by the test itself; whether a save
    //   without one was ever written is not known. NOT HELD: what he bears behind such a take-up.
    it('a save whose bag bears no list of his children: it is taken up with no throw, and he stands with his children', () => {
      const { bed, e } = filled(card, NONE_OFF);
      const stored = JSON.parse(JSON.stringify(bed.state)) as State;
      const bag = stored.enemies.find((o) => o.id === e.id)?.ai['elite'] as unknown as { adds?: number[] } | undefined;
      expect(Array.isArray(bag?.adds), 'the bed: the saved bag bears the list of his children').toBe(true);
      if (bag !== undefined) delete bag.adds;
      const taken: Sim[] = [];
      expect(() => taken.push(resumeRide(stored, { ...stubModules(), enemies })), 'the take-up of a save whose bag bears no list of his children').not.toThrow();
      const [sim] = taken;
      if (sim === undefined) throw new Error('No ride behind the take-up');
      expect(sim.state.enemies.some((o) => o.id === e.id && !o.gone), 'he stands behind the take-up').toBe(true);
      expect(childrenOf(sim.state, e.id).length, 'his children stand behind the take-up, each with the word of who called it').toBe(capOf(card));
    }, LIMIT_MS);
  });
});
