// ROW O3526: THE LOCK OF A LORD'S VICTORY EMPTIES THE HAND QUEUE (the second caller of cards.atClear).
//
// THE WORD (the lead's ct141 of Dec 12, 2026, 11:38 PM MT, on the cards builder's ask and the contract
// builder's yes of 11:37 PM MT): "The lords frame may call the cards atClear in lock, on the tick a lords
// victory locks, as a second caller beside beginClear". Its terms held here: "(1) the lords builder writes
// the failing test first"; "(3) one clause holds that a second call changes nothing the first left"; "(5) no
// other caller is opened by this word".
// THE PLAN: game-plan/ENEMIES-lords.md l.43, End states: "On final victory, cancel any offered hand".
// game-plan/GAME-PLAN-exact-rules.md l.85, F4: "Do not queue or open any hand here. Advance the displayed and
// recorded run level for thresholds crossed in the settlement without drafting; discard any pending
// entitlements".
// THE CONTRACT (src/sim/contract/modules.ts, CardsModule.atClear): "The cards empty xp.handQueue in it and do
// nothing else."
//
// THE HEAD IT STANDS ON: the name agent/lords-resume-ride, over the head of row O3533; row O3515's door
// (`falling` true through a lord's death, src/sim/boss/lords/index.ts) lies under it.
//
// THE RIDE: a lord's fight in the REAL loop (union-ride.ts: `createSim` with `buildModules()`, none a
// stand-in), every gate by a hit of his whole health. Before the hit that locks his victory, on the same
// tick, a whole level is earned by the cards' own door (cards.gainXp with cards.xpForNextLevel, as the field
// calls it for a gem), so that one entry stands on xp.handQueue when the lock falls.
// THE TEST'S HANDS, none a player's: the knight stands and his health is set whole before every tick; his
// weapons are taken away at the lock of the ring (union-ride.ts).
// AS BUILT, before the cure (MEASURED Dec 13, 2026, 12:53 AM MT, on e4bab793): the first clause and the
// clause of the second call are red in every land (the entry stands on the queue through his death, and the
// call the test makes is the first to empty it); the three named `holding` are green.
// NOT ASKED HERE: what opens in his death (death-no-reward.test.ts); what the cards' own drafting says of a
// lord who dies (the cards builder's file and test); the gold of an unopened chest.
// No number of the game is typed here: every one is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { LANDS, REACH_CAP, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK: the least the rule names.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The word the field gives the cards for a gem collected (src/sim/field/index.ts). */
const GEM = 'gem';

/** To his last phase, a target: each gate by a hit of his whole health, and its break ridden out. */
function toLastPhase(r: LordRide): void {
  for (let phase = ONCE; phase < r.phases; phase++) {
    r.strike();
    r.until(() => r.own().step !== 'break' && r.body().targetable, 'the next phase, a target');
  }
  expect(r.own().phase).toBe(r.phases);
}

/** A whole level earned now by the cards' own door: one entry more on the hand queue. */
function earnLevel(r: LordRide): void {
  const { state, ctx } = r;
  const cards = r.sim.modules.cards;
  const had = state.xp.handQueue.length;
  cards.gainXp(state, ctx, cards.xpForNextLevel(state, ctx), GEM);
  expect(state.xp.handQueue.length, 'the ground: the level earned stands as an entry on the queue').toBe(had + ONCE);
  expect(state.run.overlay, 'the ground: no hand stands open').toBeNull();
}

/** The ride to the run's end; throws past REACH_CAP. */
function toEnd(r: LordRide): void {
  for (let i = NONE; r.state.run.end === null; i++) {
    if (i > REACH_CAP) throw new Error(`land ${r.land}: the run's end was not reached in ${REACH_CAP} ticks`);
    r.step();
  }
}

describe('row O3526: the lock of a lord\'s victory empties the hand queue (the lead\'s ct141: "on the tick a lords victory locks, as a second caller beside beginClear"), in the real loop', () => {
  for (const land of LANDS) {
    describe(`land ${land}`, () => {
      it('an entry pending on the hand queue when his victory locks is gone from the queue inside the killing hit, before any step; the level it was earned for stands', () => {
        const r = lordRide(land, ONCE);
        toLastPhase(r);
        earnLevel(r);
        const level = r.state.xp.level;
        const shown = r.state.xp.handsShown;
        r.strike();
        expect(r.own().step).toBe('dying');
        expect(r.state.xp.handQueue).toHaveLength(NONE);
        expect(r.state.xp.level).toBe(level);
        expect(r.state.xp.handsShown).toBe(shown);
        expect(r.state.run.overlay).toBeNull();
      });

      it('holding (so before this row, by row O3515\'s door and beginClear): from that lock to the run\'s end no hand opens, the queue is empty at the end, and the level earned is not taken back', () => {
        const r = lordRide(land, ONCE);
        toLastPhase(r);
        earnLevel(r);
        const level = r.state.xp.level;
        const shown = r.state.xp.handsShown;
        r.strike();
        const lockedAt = r.state.clock.tick;
        toEnd(r);
        expect(r.events.filter((e) => e.type === 'handOpened' && e.tick >= lockedAt)).toHaveLength(NONE);
        expect(r.state.xp.handQueue).toHaveLength(NONE);
        expect(r.state.xp.handsShown).toBe(shown);
        expect(r.state.xp.level).toBeGreaterThanOrEqual(level);
      });

      it('a second call changes nothing the first left (ct141, term 3): right after the lock the cards\' atClear called once more leaves the whole state as it stood', () => {
        const r = lordRide(land, ONCE);
        toLastPhase(r);
        earnLevel(r);
        r.strike();
        expect(r.own().step).toBe('dying');
        const stood = structuredClone(r.state);
        r.sim.modules.cards.atClear!(r.state, r.ctx);
        expect(r.state).toEqual(stood);
      });

      it('holding: a lock with nothing pending leaves the queue empty and the level and the hands shown as they stood', () => {
        const r = lordRide(land, ONCE);
        toLastPhase(r);
        expect(r.state.xp.handQueue).toHaveLength(NONE);
        const level = r.state.xp.level;
        const shown = r.state.xp.handsShown;
        r.strike();
        expect(r.own().step).toBe('dying');
        expect(r.state.xp.handQueue).toHaveLength(NONE);
        expect(r.state.xp.level).toBe(level);
        expect(r.state.xp.handsShown).toBe(shown);
      });

      it('holding (ct141, term 5: "no other caller is opened"): a hit that reaches a gate and locks no victory leaves the entry on the queue', () => {
        const r = lordRide(land, ONCE);
        // The ground: he has a gate before his last phase.
        expect(r.phases).toBeGreaterThan(ONCE);
        earnLevel(r);
        const queue = structuredClone(r.state.xp.handQueue);
        r.strike();
        expect(r.own().step).toBe('break');
        expect(r.state.xp.handQueue).toEqual(queue);
      });
    });
  }
});
