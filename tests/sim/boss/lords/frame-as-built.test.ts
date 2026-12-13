// THE LORDS' FRAME AS BUILT, where no sentence of the plan speaks (the lead's word of Dec 12, 2026, as the prober
// gave it at 6:36 PM MT: such a clause is the builder's own pick inside his piece; "its name says that it holds
// the game as built and no sentence of the plan, and it rides in its own commit").
//
// Each clause here holds one line of src/sim/boss/lords/frame.ts that stood changed with the whole folder green
// (the lead's ld9; lot 16, the rows FD199, FD200, FD204, FD205, FD299 and FD300), that a ride of the game can
// show, and that the plan does not name (game-plan/ENEMIES-lords.md l.43 names no window, l.40 no Rise again).
// PICK, mine, resting on the lead's word above: the game is held as it is built. To undo: drop this file; if
// the plan comes to say otherwise of his body on the walk in or at the lock, or of his open window at a Rise
// again, the plan's word stands and the clause goes.
//
// The fight is the stub rider's of LA7.10 (helpers.ts, lordFixture). No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { atan2, cos, sin } from '../../../../src/core/math';
import type { Vec } from '../../../../src/sim/contract/index';
import { lordOwn } from '../../../../src/sim/boss/lords/index';
import { enter, kit, lordBody, lordFixture, rideTo, until, warn } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). A limit of the
 * clock only: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 7;

describe('AS BUILT, no sentence of the plan: the lock leaves him standing (frame.ts, moveLord, at the lock, as the frame writes it: his place of the tick before is written as his place, and his speed is counted from the two; types.ts, `prev`: "the swept tests and the drawing between two states read it")', () => {
  it('on the tick the ring locks his body stands where the walk put it: though that tick moved him on both axes (he walked in, and the faint ring rode with a rider who rode across the gate line), the place before is the place now and his speed is nought on both axes', () => {
    const f = lordFixture({ land: LAND });
    warn(f);
    const body = lordBody(f);
    const gate = atan2(body.pos.y - f.state.rider.pos.y, body.pos.x - f.state.rider.pos.x);
    const stride = kit(f).rideLs / f.data.stepHz;
    let before: Vec = { x: body.pos.x, y: body.pos.y };
    until(f, () => {
      if (f.state.boss!.stage === 'fight') return true;
      before = { x: body.pos.x, y: body.pos.y };
      // The knight rides across the gate line at his plain speed for the whole warning: the faint ring rides with him.
      const at = f.state.rider.pos;
      rideTo(f, { x: at.x - sin(gate) * stride, y: at.y + cos(gate) * stride });
      return false;
    }, 'the ring locks');
    // The ground made: the tick of the lock moved him on both axes.
    expect(body.pos.x).not.toBe(before.x);
    expect(body.pos.y).not.toBe(before.y);
    expect({ x: body.prev.x, y: body.prev.y }).toEqual({ x: body.pos.x, y: body.pos.y });
    expect(Math.abs(body.vel.x)).toBe(0);
    expect(Math.abs(body.vel.y)).toBe(0);
  });
});

describe('AS BUILT, no sentence of the plan: his walk in is written on his body as a speed (frame.ts, moveLord, in the warning, as the frame writes it: his speed is his step of the tick, from his place of the tick before to his place, by the steps in a second)', () => {
  it('on every tick of the warning before the lock his speed on each axis is that tick\'s step by the steps in a second, and there are ticks that moved him on both axes: he walks in, and the faint ring rides with a rider who rides across the gate line', () => {
    const f = lordFixture({ land: LAND });
    warn(f);
    const body = lordBody(f);
    const gate = atan2(body.pos.y - f.state.rider.pos.y, body.pos.x - f.state.rider.pos.x);
    const stride = kit(f).rideLs / f.data.stepHz;
    let before: Vec | null = null;
    let onBoth = 0;
    until(f, () => {
      const locked = f.state.boss!.stage === 'fight';
      // The tick just run was one of the warning and did not lock: its step, as a speed.
      if (before !== null && !locked) {
        const want = { x: (body.pos.x - before.x) * f.data.stepHz, y: (body.pos.y - before.y) * f.data.stepHz };
        expect(body.vel.x).toBe(want.x);
        expect(body.vel.y).toBe(want.y);
        if (want.x !== 0 && want.y !== 0) onBoth += 1;
      }
      if (locked) return true;
      before = { x: body.pos.x, y: body.pos.y };
      // The knight rides across the gate line at his plain speed for the whole warning: the faint ring rides with him.
      const at = f.state.rider.pos;
      rideTo(f, { x: at.x - sin(gate) * stride, y: at.y + cos(gate) * stride });
      return false;
    }, 'the ring locks');
    // The ground made: ticks of the warning moved him on both axes.
    expect(onBoth).toBeGreaterThan(0);
  });
});

describe('AS BUILT, no sentence of the plan: a Rise again shuts his open window (frame.ts, restLord, as the frame writes it: `if (fight.open) setOpen(state, ctx, fight, false, tick)`; ENEMIES-lords.md l.43 clears "every attack in flight and its mark" and poses him "harmlessly at rest", and names no window; l.40 gives a recovery "an open duration" and says no word of a Rise inside it)', () => {
  it('a Rise while his window stands open shuts it on the tick of the Rise, sooner than its own clock would have: he rests, and the window ended on that tick', () => {
    const f = lordFixture({ land: LAND });
    enter(f);
    const fight = f.state.boss!;
    until(f, () => fight.open, 'a window opens');
    const ends = fight.openUntil;
    // The ground made: the end of the window lies ahead.
    expect(ends).toBeGreaterThan(f.state.clock.tick);
    // The door `rest` as the rider calls it after a Rise (src/sim/rider/index.ts), with the data's own rest.
    f.modules.boss.rest?.(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
    const risen = f.state.clock.tick;
    // The ground made: he rests.
    expect(lordOwn(fight).step).toBe('rest');
    expect([fight.open, fight.openUntil]).toEqual([false, risen]);
    expect(risen).toBeLessThan(ends);
  });
});
