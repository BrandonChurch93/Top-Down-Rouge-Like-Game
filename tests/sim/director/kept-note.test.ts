// The director carries a withdrawn elite's note beside its timers (ENEMIES-bosses.md l.71, "each keeping
// its own health and attack timers"; LandRule.keep, src/sim/enemies/frame.ts): the enemies write `note` in
// the body's own bag where a land rule keeps an entry of its carrier; the director keeps it as it is, reads
// none of it, and hands it back in the bag of the body that returns. Where there is none, none is kept.
// The values below are the test's own words: no number of the game.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Json } from '../../../src/sim/contract/index';
import { RIDE_LIMIT_MS, makeBed } from './driver';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const NOTE: Json = { mine: { at: 3, on: true, of: ['a', 'b'] } };
const isElite = (e: Enemy): boolean => !e.gone && (e.form === 'elite' || e.form === 'namedElite');

/** An elite arrives, leaves at a warning with `note` in its bag (or none), and returns: the body that came back, and what was kept. */
function ride(note: Json | undefined): { back: Enemy; kept: Json; left: Json | undefined } {
  const b = makeBed();
  const ctx = b.sim.ctx;
  const director = b.sim.modules.director;
  b.steps(1);
  // The loop's own word for it, written by hand: the first slot falls due on this tick.
  b.state.due.elites = [0];
  b.state.clock.tick += 1;
  director.spawn(b.state, ctx);
  b.state.due.elites = [];
  const first = b.state.enemies.find(isElite)!;
  if (note !== undefined) first.ai['note'] = note;
  director.withdrawElites(b.state, ctx);
  expect(b.state.director.heldElites.length).toBe(1);
  const left = first.ai['left'];
  const kept = (b.state.director.own['kept'] as Json[])[0]!;
  b.state.director.own['returnAt'] = b.state.clock.tick + 1;
  b.state.clock.tick += 1;
  director.spawn(b.state, ctx);
  expect(b.state.director.heldElites.length).toBe(0);
  const back = b.state.enemies.find((e) => isElite(e) && e.id !== first.id);
  if (!back) throw new Error('no elite came back');
  return { back, kept, left };
}

describe('an elite withdrawn with a note in its bag', () => {
  it('the note is kept as it is beside the timers, and handed back in the bag of the body that returns', () => {
    const { back, kept, left } = ride(NOTE);
    expect((kept as { [key: string]: Json })['note']).toEqual(NOTE);
    expect(back.ai['note']).toEqual(NOTE);
    // The timers go back as before.
    expect(back.ai['left']).toEqual(left);
  });

  it('with no note: none is kept and none handed back, not even an empty one', () => {
    const { back, kept, left } = ride(undefined);
    expect('note' in (kept as { [key: string]: Json })).toBe(false);
    expect('note' in back.ai).toBe(false);
    expect(back.ai['left']).toEqual(left);
  });
});
