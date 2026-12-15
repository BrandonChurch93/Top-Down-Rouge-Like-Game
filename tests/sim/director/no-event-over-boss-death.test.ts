// NO EVENT IS TOLD ACROSS A BOSS'S DEATH (row O2706; lent to the weapons' helper by the enemies' builder,
// Dec 10, 2026, 11:19 AM MT: "after the death of a boss no event is told (no eventStarted, no hazard of an
// event born) until the death is over"; a failing test alone, no cure, no file of src).
//
// AS MAIN 57b00891 STANDS (MEASURED on replays/la1-5-all-seed-0.json, played anew): the first stampede is
// told at the wave second ev_stampede_first_s; its next time is that plus ev_stampede_every_s, which is the
// second of the level's first fight. The kind falls due on the very tick the boss's warning begins; the
// director's step returns before its events while a warning is due or the clock is held
// (src/sim/director/index.ts l.1762), and the wave clock stands. The boss dies; on the first tick the wave
// clock runs again `bossNear` no longer holds the kind (the fight is done) and the gap is long over: the
// event is told one tick after the death, across the body that falls.
//
// THE PLAN'S FIGURE OF A BOSS'S DEATH (game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of
// hitstop (a tiny freeze) and a shockwave of dust, then the body falls and fades in 1.0 s"; l.231: "after
// the 0.12 s hitstop the four keys take 0.25 s each of the 1.0 s fall and fade"): the data names the two
// times `boss_death_hitstop_s` and `boss_death_fall_s`, and the scene keeps a dead big body that long
// (src/scenes/level/bodies.ts l.213).
// PICK (the row says "until the death is over" and no line of the plan says when an event may follow a
// boss's death; the lead rules the figure before any cure): the death is over `boss_death_hitstop_s` and
// `boss_death_fall_s` after the tick `bossKilled` is told, in world ticks. To undo: change DEATH_S below, the
// one place it is reckoned.
//
// HELD HERE, on the director's bed with the boss's double (./driver.ts, bossDouble: a warning, a fight that
// holds the clock, a death that says `bossKilled` and calls the director's `resume`):
//  - as the plan's times fall, nothing set by hand, on the first ride's level and on the level of the stored
//    ride (whose stampede's turn is a Crow Sweep): a kind is due at the first boss's death, and from that
//    tick until the death is over no event is told, none stands in its warning, and no hazard of an event is
//    born;
//  - each kind alone, due on the second the fight begins and every other time far off: the same.
// Every number is the data's or the state's; none is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { RunStart, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS } from '../../../src/sim/director/index';
import { LEVEL_RIDE_LIMIT_MS, bossDouble, makeBed } from './driver';
import type { Bed } from './driver';

/** The seconds of a boss's death: the hitstop, then the fall and fade (the PICK above). */
const DEATH_S = settingNumber('boss_death_hitstop_s') + settingNumber('boss_death_fall_s');
/** The level of the stored ride the row was seen on (replays/la1-5-all-seed-0.json): a name, no number of the game. */
const SWEEP_LEVEL: RunStart['level'] = 'LA1.5';
/** How many lengths of the double's fight the wait for its death may take: a bound of this test's own. */
const FIGHTS = 2;

interface Own { next: Record<string, number>; pending: { kind: string }[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;

interface Seen {
  /** The tick `bossKilled` was told on, or -1. */
  killedAt: number;
  /** The kinds whose time had come on that tick. */
  due: string[];
  /** What was told or born from that tick until the death was over, each with its tick. */
  across: string[];
}

/**
 * A bed ridden to the death of its level's first boss and on until the death is over. `only`: that kind is
 * due on the second the fight begins and every other time lies past the level's end; without it the times
 * are the plan's own.
 */
function overDeath(bed: Bed, only?: string): Seen {
  const data = bed.sim.data;
  const level = data.level(bed.state.meta.start.level);
  const fight = level.fights[0]!;
  bed.steps(1);
  if (only !== undefined) {
    const own = ownOf(bed.state);
    for (const k of Object.keys(own.next)) own.next[k] = level.lengthS + level.lengthS;
    own.next[only] = fight.atS;
  }
  const seen: Seen = { killedAt: -1, due: [], across: [] };
  bed.toWave(fight.atS);
  // The double's fight is ev_min_gap_s long from its warning.
  const wait = FIGHTS * bed.sim.ctx.ticks(settingNumber('ev_min_gap_s'));
  for (let i = 0; i < wait && seen.killedAt < 0; i++) {
    bed.steps(1, (state, events) => {
      if (!events.some((e) => e.type === 'bossKilled')) return;
      seen.killedAt = state.clock.tick;
      const now = state.clock.wave / data.stepHz;
      seen.due = EVENT_KINDS.filter((k) => now >= ownOf(state).next[k]!);
    });
  }
  if (seen.killedAt < 0) return seen;
  const known = new Set(bed.state.hazards.map((h) => h.id));
  const over = seen.killedAt + bed.sim.ctx.ticks(DEATH_S);
  const bound = bed.sim.ctx.ticks(DEATH_S);
  for (let i = 0; i < bound && bed.state.clock.tick < over; i++) {
    bed.steps(1, (state, events) => {
      const tick = state.clock.tick;
      const after = tick - seen.killedAt;
      for (const e of events) if (e.type === 'eventStarted') seen.across.push(`eventStarted ${e.kind}, ${after} tick(s) after the death`);
      for (const p of ownOf(state).pending) seen.across.push(`a ${p.kind} stands in its warning, ${after} tick(s) after the death`);
      for (const h of state.hazards) {
        if (known.has(h.id)) continue;
        known.add(h.id);
        if (h.own['event'] !== undefined || h.mark?.kind === 'stampede') seen.across.push(`a hazard of an event is born (${h.attack}), ${after} tick(s) after the death`);
      }
    });
  }
  return seen;
}

describe('O2706: no event is told across a boss\'s death, as the plan\'s own times fall', () => {
  it('the first ride\'s level: a kind is due at the first boss\'s death, and nothing of an event comes until the death is over', () => {
    const seen = overDeath(makeBed({ modules: { boss: bossDouble() } }));
    expect(seen.killedAt, 'the tick of the death').toBeGreaterThan(0);
    expect(seen.due.length, 'the kinds due at the death').toBeGreaterThan(0);
    expect(seen.across.slice(0, 1)).toEqual([]);
  }, LEVEL_RIDE_LIMIT_MS);

  it('the stored ride\'s level, where the stampede\'s turn is a Crow Sweep: the same', () => {
    const seen = overDeath(makeBed({ modules: { boss: bossDouble() }, start: { level: SWEEP_LEVEL } }));
    expect(seen.killedAt, 'the tick of the death').toBeGreaterThan(0);
    expect(seen.due.length, 'the kinds due at the death').toBeGreaterThan(0);
    expect(seen.across.slice(0, 1)).toEqual([]);
  }, LEVEL_RIDE_LIMIT_MS);
});

describe('O2706: each kind alone, due on the second the fight begins', () => {
  for (const kind of EVENT_KINDS) {
    it(`${kind}: it is due at the death, and nothing of an event comes until the death is over`, () => {
      const seen = overDeath(makeBed({ modules: { boss: bossDouble() } }), kind);
      expect(seen.killedAt, 'the tick of the death').toBeGreaterThan(0);
      expect(seen.due).toEqual([kind]);
      expect(seen.across.slice(0, 1)).toEqual([]);
    }, LEVEL_RIDE_LIMIT_MS);
  }
});
