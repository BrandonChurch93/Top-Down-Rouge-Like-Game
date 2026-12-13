// ROW O3515: FROM THE LOCK OF A LORD'S VICTORY ON, NO HAND AND NO CHEST OPENS, IN HIS DEATH AND AFTER IT.
//
// THE RULING (the lead's ld218 of Dec 12, 2026, 10:42 PM MT, on the lords' builder's question of 10:37 PM MT):
// "RULED (b) ... from the lock of his victory on, no hand and no chest opens: not in his death and not after
// it. A FAILING TEST FIRST, on a head over main: a threshold crossed in ticks 68 to 179 of a lords death opens
// no hand and no chest, in the death and after it, and the levels figure still moves without a draft."
// THE PLAN: game-plan/ENEMIES-lords.md l.43, End states: "On reaching zero in the final phase, lock victory
// immediately ... No chest. ... On final victory, cancel any offered hand, collect floor gems and coins and
// pay only gold from uncollected chests (LR26)."
// game-plan/GAME-PLAN-exact-rules.md l.85, F4: "Do not queue or open any hand here. Advance the displayed and
// recorded run level for thresholds crossed in the settlement without drafting; discard any pending
// entitlements ... There is no chest from the final kill".
//
// WHAT WAS MEASURED BEFORE THIS FILE (a probe in no commit, Dec 12, 2026, 10:36 PM MT, on the lords' fixture
// at 5d42e0df): the lock writes its tick on state.stats.bossKillTicks and Clear is marked only at the death's
// end, so the boss module's door `falling` (the word of a MIDDLE boss's fall, the loop's one hold over a hand
// and a chest) says true on the first ticks of a lord's death, for the middle boss's two times, and false on
// every tick after them until the death ends.
//
// THE RIDE: a lord's fight in the REAL loop (union-ride.ts: `createSim` with `buildModules()`, none a
// stand-in), every gate by a hit of his whole health, the last hit locking his victory. On a tick of his
// death the test lays one thing at the knight's own place by the real module's own door: a gem worth a whole
// level (field.place), or a chest (chests.drop, an elite's). The field's own step takes the gem, or notes the
// chest touched, on the next tick. The ride goes on through the death, the settlement and to the run's end.
// WHICH TICKS: the tick of the lock; the first tick the door `falling` no longer says true as built (the
// middle boss's two times past the lock); the last tick on which a thing laid is still taken inside the death.
// THE TEST'S HANDS, none a player's: the knight stands and his health is set whole before every tick; his
// weapons are taken away at the lock of the ring (union-ride.ts); an open hand or chest, if one opens, is
// answered by the bed's rider, so that a ride that opens one still reaches its end.
//
// THE DOOR'S WORD (the same ruling): "it says ONE thing through all 180 ticks. Which thing is your pick with
// the contract builder." THE PICK (the lords' builder's; the contract's builder, the owner of the door's word
// and of its one reader, 11:00 PM MT: "YES to TRUE"): TRUE. His two terms, held here: "TRUE already on the tick
// of the kill itself ... and on every tick until `finish` marks 'cleared'; no tick between on which the run is
// live, the clock not 'cleared' and the door false"; and "What the door says elsewhere does not move": a lord
// who fights and is not dying says what the built bosses' word says (tests/sim/boss/middle-boss-fall.test.ts
// holds a middle boss's fall and a Runner's escape, through the registry too).
//
// NOT ASKED HERE: the gold an unopened chest pays at Clear (exact-rules D9; the chests' own tests); whether
// xp.handQueue holds an entry inside the death (the HUD's waiting mark): the ruling's words are of what OPENS.
// No number of the game is typed here: every one is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { LANDS, REACH_CAP, data, lordRide } from './union-ride';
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

type Thing = 'gem' | 'chest';
/** Where in his death the thing is laid. */
type When = 'at the lock' | 'past the fall' | 'last';

interface Seen {
  /** The tick of the blow that locked his victory. */
  lockedAt: number;
  /** The tick his death ended (the ring's end, `bossKilled`). */
  endedAt: number;
  /** The tick the thing was laid on. */
  laidAt: number;
  /** The run level, and the hands shown, on the tick of the lock; and both at the run's end. */
  level: { before: number; after: number };
  shown: { before: number; after: number };
  /** The hands still owed at the run's end. */
  owed: number;
  /** The ticks a level was earned on, a hand opened on, a chest opened on, from the lock on. */
  earned: number[];
  hands: number[];
  chests: number[];
  /** The first tick the chest laid was touched or opened on; none: the lock's tick less one. */
  touchedAt: number;
}

/** The middle boss's fall in ticks, the two times of the data by their names, as the boss module counts them. */
const fall = (r: LordRide): number => r.ctx.ticks(data.number('boss_death_hitstop_s') + data.number('boss_death_fall_s'));

/** To his last phase, a target: each gate by a hit of his whole health, and its break ridden out. */
function toLastPhase(r: LordRide): void {
  for (let phase = ONCE; phase < r.phases; phase++) {
    r.strike();
    r.until(() => r.own().step !== 'break' && r.body().targetable, 'the next phase, a target');
  }
  expect(r.own().phase).toBe(r.phases);
}

/** A lord's fight to the lock of his victory, one thing laid at the knight's place in his death, and the ride to the run's end. */
function ride(land: number, thing: Thing, when: When): Seen {
  const r = lordRide(land, ONCE);
  const { state, ctx } = r;
  const m = r.sim.modules;
  toLastPhase(r);
  r.strike();
  expect(r.own().step).toBe('dying');
  const lockedAt = state.clock.tick;
  const dies = r.own().until - r.own().from;
  // A thing laid after a step is taken on the next: the last tick laid on is two before the death's end.
  const wait = when === 'at the lock' ? NONE : when === 'past the fall' ? fall(r) : dies - ONCE - ONCE;
  const level = state.xp.level;
  const shown = state.xp.handsShown;
  for (let i = NONE; i < wait; i++) r.step();
  expect(r.own().step, 'he is dying on the tick the thing is laid').toBe('dying');
  const laidAt = state.clock.tick;
  let chest = NONE - ONCE;
  if (thing === 'gem') m.field.place(state, ctx, { kind: 'gem', pos: { ...state.rider.pos }, xp: m.cards.xpForNextLevel(state, ctx) });
  else chest = m.chests.drop(state, ctx, { ...state.rider.pos }, 'elite').id;
  let touchedAt = lockedAt - ONCE;
  for (let i = NONE; state.run.end === null; i++) {
    if (i > REACH_CAP) throw new Error(`land ${land}: the run's end was not reached in ${REACH_CAP} ticks after the thing was laid`);
    r.step();
    const c = state.field.chests.find((x) => x.id === chest);
    if (touchedAt < lockedAt && c !== undefined && (c.touched || c.opened)) touchedAt = state.clock.tick;
  }
  const ends = r.events.filter((e) => e.type === 'bossKilled');
  expect(ends).toHaveLength(ONCE);
  const from = <T extends string>(type: T): number[] => r.events.flatMap((e) => (e.type === type && e.tick >= lockedAt ? [e.tick] : []));
  return {
    lockedAt,
    endedAt: ends[NONE]!.tick,
    laidAt,
    level: { before: level, after: state.xp.level },
    shown: { before: shown, after: state.xp.handsShown },
    owed: state.xp.handQueue.length,
    earned: from('levelEarned'),
    hands: from('handOpened'),
    chests: from('chestOpened'),
    touchedAt,
  };
}

/** Inside his death: after the lock's tick and before the tick the death ended. */
const inDeath = (s: Seen) => (tick: number): boolean => tick > s.lockedAt && tick < s.endedAt;

function gemHeld(land: number, when: When): void {
  const s = ride(land, 'gem', when);
  // The ground: the gem was laid in his death, and its level was earned on a tick of it.
  expect(s.endedAt).toBeGreaterThan(s.laidAt + ONCE);
  expect(s.earned.filter(inDeath(s)).length, 'a level is earned on a tick of his death').toBeGreaterThan(NONE);
  // The ruling: no hand opens, in the death and after it.
  expect(s.hands, 'no hand opens from the lock of his victory on').toEqual([]);
  // "the levels figure still moves without a draft".
  expect(s.level.after).toBeGreaterThan(s.level.before);
  expect(s.shown.after, 'no hand was shown').toBe(s.shown.before);
  expect(s.owed, 'no hand is owed at the run\'s end').toBe(NONE);
  expect(s.chests).toEqual([]);
}

function chestHeld(land: number, when: When): void {
  const s = ride(land, 'chest', when);
  // The ground: the chest was laid in the death and touched on a tick of it.
  expect(s.endedAt).toBeGreaterThan(s.laidAt + ONCE);
  expect(inDeath(s)(s.touchedAt), 'the chest is touched on a tick of his death').toBe(true);
  // The ruling: no chest opens, in the death and after it; and no hand.
  expect(s.chests, 'no chest opens from the lock of his victory on').toEqual([]);
  expect(s.hands).toEqual([]);
  expect(s.shown.after).toBe(s.shown.before);
}

describe('row O3515: from the lock of a lord\'s victory on, no hand and no chest opens, in his death and after it (ENEMIES-lords.md l.43; exact-rules F4)', () => {
  it('the ground of the test: every land has a lord, and a lord\'s death is longer than a middle boss\'s fall by more than the two ticks a thing laid needs', () => {
    expect(LANDS.length).toBeGreaterThan(NONE);
    for (const land of LANDS) {
      const r = lordRide(land, ONCE);
      expect(r.ctx.ticks(data.number('lord_death_s')), `land ${land}`).toBeGreaterThan(fall(r) + ONCE + ONCE);
      // His kill clears the level (the row's "after it" is the settlement): his fight is the level's last.
      expect(r.state.boss!.last, `land ${land}`).toBe(true);
    }
  });

  it.each(LANDS)('land %i: the door `falling` says one thing, TRUE, on every tick of his death, from the blow that locks his victory to the last tick before his ring breaks; false while he fights, and false once the level is cleared', (land) => {
    const r = lordRide(land, ONCE);
    const door = (): boolean => r.sim.modules.boss.falling?.(r.state, r.ctx) === true;
    toLastPhase(r);
    // Elsewhere the door does not move: a lord who fights, with no boss killed before him on this ride.
    expect(r.state.stats.bossKillTicks).toHaveLength(NONE);
    expect(door(), 'he fights').toBe(false);
    r.strike();
    expect(r.own().step).toBe('dying');
    // The first asking is on the tick of the kill itself, before any step.
    const said: boolean[] = [];
    while (r.state.boss !== null && r.state.boss.stage !== 'dead') {
      if (said.length > REACH_CAP) throw new Error(`land ${land}: his death did not end in ${REACH_CAP} ticks`);
      // The contract builder's term: on each of these ticks the run is live and the clock not 'cleared'.
      expect(r.state.run.phase).toBe('live');
      expect(r.state.clock.held).not.toBe('cleared');
      said.push(door());
      r.step();
    }
    expect(said).toHaveLength(r.ctx.ticks(data.number('lord_death_s')));
    expect([...new Set(said)], 'one thing').toHaveLength(ONCE);
    expect(said.filter((x) => !x), 'the ticks of his death the door says false on').toHaveLength(NONE);
    expect(r.state.clock.held).toBe('cleared');
    expect(door(), 'his ring broke, the level is cleared').toBe(false);
  });

  describe.each(LANDS)('land %i', (land) => {
    it('a gem worth a level, laid on the first tick the middle boss\'s fall is over: the level is earned in his death, the run level moves, and no hand opens to the run\'s end', () => {
      gemHeld(land, 'past the fall');
    });

    it('a chest laid at the knight\'s place on that tick: it is touched in his death and opens on no tick to the run\'s end', () => {
      chestHeld(land, 'past the fall');
    });
  });

  describe(`the other ticks of his death, land ${LANDS[NONE]}`, () => {
    it('a gem worth a level laid on the tick of the lock: no hand opens to the run\'s end', () => {
      gemHeld(LANDS[NONE]!, 'at the lock');
    });

    it('a gem worth a level laid so that it is taken on the last tick of his death: no hand opens to the run\'s end', () => {
      gemHeld(LANDS[NONE]!, 'last');
    });

    it('a chest laid on the tick of the lock: it opens on no tick to the run\'s end', () => {
      chestHeld(LANDS[NONE]!, 'at the lock');
    });

    it('a chest laid so that it is touched on the last tick of his death: it opens on no tick to the run\'s end', () => {
      chestHeld(LANDS[NONE]!, 'last');
    });
  });
});
