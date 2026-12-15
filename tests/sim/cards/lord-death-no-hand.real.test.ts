// FROM THE LOCK OF A LORD'S VICTORY NO HAND IS QUEUED OR OPENED, AND A PENDING ONE IS DISCARDED, ON THE REAL
// LOOP (the keeper's row O3526, the cards' owner's; beside row O3515, the lords' builder's door of the rewards).
//
// THE PLAN.
//   game-plan/GAME-PLAN-exact-rules.md l.85 (F4): "When the last boss dies, mark Clear ... Do not queue or open
//   any hand here. Advance the displayed and recorded run level for thresholds crossed in the settlement without
//   drafting; discard any pending entitlements".
//   game-plan/ENEMIES-lords.md l.43: "On reaching zero in the final phase, lock victory immediately ... and play
//   its six death keys ... in `lord_death_s`"; "The fight pays its experience once when the ring breaks into
//   gems"; "No chest."
// A lord is the last fight of his level, and his victory is locked on the hit that brings him to nothing; the
// ring breaks `lord_death_s` later. Between the two the run is still live and its clock is held for the fight,
// so what the cards do there is theirs to hold: this file.
//
// THE CLAUSES, each for every lord, each on a ride of its own:
//   1. PENDING AT THE LOCK: a level earned in live play just before the killing hit owes a hand (the bed: it is
//      on the queue). From the lock to the ring's break that hand is never opened and no reward stands over
//      the play, and at the break the queue is empty.
//   2. EARNED INSIDE THE DEATH: a gem laid on the knight by the field's own call after the lock is collected
//      (the bed) and the run level advances for the threshold crossed, said by `levelEarned`; no hand is queued
//      for it and none is opened, to the ring's break.
//
// WHO READS THE QUEUE: the HUD says "level-ups waiting" while xp.handQueue holds an entry (src/ui/flow.ts,
// `hud_levelups_waiting`), so an entry left on it through his death is told to the player for a hand that
// never comes.
//
// WHAT THIS FILE DOES NOT HOLD: the step on which the entry of clause 1 leaves the queue. The cards are called
// by no one between the lock and the ring's break unless a gem is collected, so the entry leaves on the lock's
// own step only where the lock calls the cards (`atClear`): the lords' builder's line in his own file, with a
// failing test of his own first (his word of Dec 12, 2026, 11:31 PM MT, on row O3526).
//
// THE LOCK, as the cards read it: the contract's BossStage 'dying' on state.boss.stage (src/sim/contract/types.ts;
// the lords' frame writes it inside the killing hit). The bed of every clause says it on the real loop.
//
// The fight is the lord's of his land's tenth level on the real loop (tests/sim/boss/lords/union-ride.ts,
// lordRide: read, not written, by this file), struck to his last phase by the boss's own damage. The gain of
// clause 1 is the cards' own call between two ticks, as the killing hit is the boss's. No number of the game
// is typed here.
import { describe, expect, it, vi } from 'vitest';
import type { SimEvent } from '../../../src/sim/index';
import { xpNeed } from '../../../src/sim/cards/xp';
import { LANDS, lordRide } from '../boss/lords/union-ride';
import type { LordRide } from '../boss/lords/union-ride';
import { REAL_RIDE_MS } from './helpers';

/** Every test of this file rides the real rules: its time limit is the ride's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** Counts, not numbers of the game: one entry, one level, one kill; and none. */
const FIRST = 1;
const NONE = 0;

function of<T extends SimEvent['type']>(events: SimEvent[], type: T): Extract<SimEvent, { type: T }>[] {
  return events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
}

/** The lord of a land in his last phase, where the boss's own damage can reach him; the knight never falls. */
function atLastPhase(land: number): LordRide {
  const r = lordRide(land, FIRST);
  for (let p = FIRST; p < r.phases; p++) {
    r.strike();
    r.until(() => r.own().step === 'break', `the break after phase ${p}`, 'in');
    r.until(() => r.own().step !== 'break', `the end of the break after phase ${p}`, 'in');
  }
  // A hit is turned away in his warning, in a break and under a shield (the lords' frame): none of them now.
  r.until(() => r.state.run.overlay === null && r.own().step !== 'warning' && r.own().step !== 'break' && !r.own().shielded, 'a lord who can be hit, no reward standing', 'in');
  return r;
}

/** What is watched from the lock of victory to the ring's break. */
interface Through {
  /** The steps ridden from the lock to the break. */
  ticks: number;
  /** The most entries the queue held after a step of the death, and the steps after which a reward stood over the play. */
  mostQueued: number;
  overlays: number;
  /** Every event from the killing hit on. */
  events: SimEvent[];
}

/** The killing hit, then the ride to the ring's break; `first` is called once, after the lock and before the first step. */
function death(r: LordRide, first: () => void): Through {
  const from = r.events.length;
  r.strike();
  // The bed of every clause: victory is locked, and the fight is not over.
  expect(r.own().step).toBe('dying');
  expect(r.state.boss?.stage).toBe('dying');
  expect(r.state.run.phase).toBe('live');
  first();
  const out: Through = { ticks: NONE, mostQueued: NONE, overlays: NONE, events: [] };
  // To the ring's break, by the ride's own cap (a reward that stands over the play holds the world's clock, so
  // the steps of a death are not bound by `lord_death_s` where a hand was opened in it).
  r.until(() => {
    if (out.ticks > NONE) {
      out.mostQueued = Math.max(out.mostQueued, r.state.xp.handQueue.length);
      if (r.state.run.overlay !== null) out.overlays += FIRST;
    }
    if (r.state.boss === null || r.state.boss.stage === 'dead') return true;
    out.ticks += FIRST;
    return false;
  }, 'the tick the ring breaks', 'in');
  out.events = r.events.slice(from);
  expect(of(out.events, 'lordKilled')).toHaveLength(FIRST);
  return out;
}

describe('from the lock of a lord\'s victory no hand is queued or opened, a pending one is discarded, and the level still advances (GAME-PLAN-exact-rules.md l.85, F4; ENEMIES-lords.md l.43; row O3526)', () => {
  for (const land of LANDS) {
    it(`land ${land}, clause 1: a hand owed at the lock is never opened; to the ring's break no reward stands over the play, and at the break the queue is empty`, () => {
      const r = atLastPhase(land);
      const { state, ctx } = r;
      const level = state.xp.level;
      // An entitlement earned in live play just before the killing hit: it is pending when victory locks.
      r.sim.modules.cards.gainXp(state, ctx, xpNeed(level), 'gem');
      // The bed: the level was earned and its hand is owed.
      expect(state.xp.level).toBeGreaterThan(level);
      expect(state.xp.handQueue).toHaveLength(state.xp.level - level);
      const shown = state.xp.handsShown;
      const d = death(r, () => undefined);
      // F4: no hand is opened for the pending entitlement, and it is discarded.
      expect({ overlays: d.overlays, opened: of(d.events, 'handOpened').length, shown: state.xp.handsShown - shown }).toEqual({ overlays: NONE, opened: NONE, shown: NONE });
      expect(state.xp.handQueue).toEqual([]);
    });

    it(`land ${land}, clause 2: a gem collected inside his death advances the run level and queues no hand; none is opened to the ring's break`, () => {
      const r = atLastPhase(land);
      const { state, ctx } = r;
      const shown = state.xp.handsShown;
      let level = state.xp.level;
      const d = death(r, () => {
        level = state.xp.level;
        // A gem worth the level's whole need, on the knight: the field's own call, collected on the next step.
        r.sim.modules.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: xpNeed(level) });
      });
      // The bed: the gem was collected inside the death, before the fight paid (the payment's source is 'boss').
      const pays = d.events.findIndex((e) => e.type === 'xpGained' && e.source === 'boss');
      const inside = pays < NONE ? d.events : d.events.slice(NONE, pays);
      expect(of(inside, 'pickupCollected').filter((e) => e.kind === 'gem')).toHaveLength(FIRST);
      // F4: the level advances for the threshold crossed, without drafting.
      expect(of(inside, 'levelEarned').length).toBeGreaterThanOrEqual(FIRST);
      expect(state.xp.level - level).toBe(of(d.events, 'levelEarned').length);
      expect({ queued: d.mostQueued, overlays: d.overlays, opened: of(d.events, 'handOpened').length, shown: state.xp.handsShown - shown }).toEqual({ queued: NONE, overlays: NONE, opened: NONE, shown: NONE });
      expect(state.xp.handQueue).toEqual([]);
    });
  }
});
