// THE TICK A PIKE ROW'S END IS TOLD ON, AGAINST THE ROW'S OWN `until`, ON THE REAL LOOP (the scene builder's
// yes of Dec 5, 2026, 9:33 PM MT, on the lords' reading of 9:28 PM MT; the lead's row of 9:18 PM MT, the
// scene's words).
//
// O3163 (the keeper's row of Dec 11, 2026; R181, src/sim/contract/types.ts, BARRIER_ENDS): the row's end is told
// 'sunk', the plan's own word (ENEMIES-lords.md l.89: "the pikes sink before the next tell"; l.90: "a separate
// pike row rising, standing and sinking"), at every end the frame gives it. Before it the word was 'lowered':
//
// The scene reads how a barrier went from the event barrierEnded and, where the word is 'lowered', from two
// ticks: gone before its `until` it broke early (a row sinks), gone at its `until` it is spent (gone in one
// step). So the scene must know on which tick the lords' frame takes a row off (frame.ts, sinkProps, by
// field.lower) against the `until` the frame gave the field at the raise (vane.ts: the strike's end and the
// recovery's ticks).
//
// One clause, one test:
//   1. THE PLAIN END: at the recovery's end each row's end is told 'sunk' with the word 'pikes', once, and
//      ON the tick of the row's own `until`: the last tick the field holds it is the tick before;
//   2. AN EARLY END, by a gate: told 'sunk' with the word, BEFORE the row's `until`.
//
// The fight is Vane's of LA1.10 on the real loop (union-ride.ts, lordRide), struck to Phase II; the card is
// its first V3 Pike Wall. Nothing of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import type { Barrier, SimEvent } from '../../../../src/sim/contract/index';
import { VANE_LAND } from '../../../../src/sim/boss/lords/vane';
import { lordRide } from './union-ride';
import type { LordRide } from './union-ride';
import { GoneBarriers, goneTicks } from '../../../../src/scenes/level/gone-barriers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'V3';
const WORD = 'pikes';
type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;

const rows = (r: LordRide): Barrier[] => r.state.field.barriers ?? [];
const ended = (r: LordRide): Ended[] => r.events.filter((e): e is Ended => e.type === 'barrierEnded');

/** Vane in Phase II on the first tick the rows of his first Pike Wall stand; the rows as the field holds them. */
function standing(): { r: LordRide; stood: Barrier[] } {
  const r = lordRide(VANE_LAND, 1);
  r.strike();
  r.until(() => r.own().phase === 2 && r.own().card === CARD && rows(r).length > 0, 'the rows of the first Pike Wall stand');
  const stood = rows(r).map((b) => ({ ...b }));
  expect(stood).toHaveLength(2);
  for (const b of stood) expect(b).toMatchObject({ owner: 'boss', what: WORD, from: r.state.clock.tick });
  expect(ended(r)).toHaveLength(0);
  return { r, stood };
}

describe('the tick a pike row\'s end is told on, against its own until, on the real loop', () => {
  it('1. the plain end: told sunk with the word, once a row, ON the tick of the row\'s until; the field holds it to the tick before', () => {
    const { r, stood } = standing();
    const paint = new GoneBarriers();
    const until = stood[0]!.until;
    expect(stood[1]!.until).toBe(until);
    // The last tick the field holds a row.
    let last = r.state.clock.tick;
    r.until(() => {
      if (rows(r).length > 0) {
        last = r.state.clock.tick;
        paint.tick(r.state);
      }
      return rows(r).length === 0;
    }, 'the rows are taken off');
    const gone = r.state.clock.tick;
    const told = ended(r);
    paint.tick(r.state, told);
    expect(paint.gone).toHaveLength(0); // Already sank while solid; don't repaint a wall.
    expect(told.map((e) => e.id).sort()).toEqual(stood.map((b) => b.id).sort());
    for (const e of told) expect(e).toMatchObject({ how: 'sunk', what: WORD });
    // The frame took them off at the recovery's end: he is in the recovery no more.
    expect(r.own().step).not.toBe('recovery');
    console.log(`PIKES END TICK 1: raised at tick ${stood[0]!.from}, until ${until}; the last tick the field held them ${last}; told '${told[0]!.how}' on tick ${told[0]!.tick}, the first tick without them ${gone}; he is in '${r.own().step}'`);
    expect(told.map((e) => e.tick)).toEqual([until, until]);
    expect(gone).toBe(until);
    expect(last).toBe(until - 1);
    // Told once: nothing more of them on the tick after.
    r.step();
    expect(ended(r)).toHaveLength(2);
  });

  it('2. an early end, by a gate: told sunk with the word, BEFORE the row\'s until', () => {
    const { r, stood } = standing();
    const paint = new GoneBarriers();
    const until = stood[0]!.until;
    r.step();
    expect(rows(r)).toHaveLength(2);
    paint.tick(r.state);
    // The ride's hit is the test's lever, laid between two ticks: the gate takes the rows off in the call, and
    // what the call said comes with the next step's events, stamped with the tick the call was made on.
    r.strike();
    expect(rows(r)).toHaveLength(0);
    expect(r.own().step).toBe('break');
    r.step();
    const told = ended(r);
    paint.tick(r.state, told);
    expect(paint.gone.map(goneTicks)).toEqual(stood.map(b => r.state.clock.tick - b.from!));
    expect(told.map((e) => e.id).sort()).toEqual(stood.map((b) => b.id).sort());
    for (const e of told) expect(e).toMatchObject({ how: 'sunk', what: WORD });
    console.log(`PIKES END TICK 2: raised at tick ${stood[0]!.from}, until ${until}; told '${told[0]!.how}' on tick ${told[0]!.tick} by a gate, ${until - told[0]!.tick} ticks before; he is in '${r.own().step}'`);
    for (const e of told) expect(e.tick).toBeLessThan(until);
    // Told once: nothing more of them at the tick their until comes.
    r.until(() => r.state.clock.tick > until, 'the tick past their until');
    expect(ended(r)).toHaveLength(2);
  });
});
