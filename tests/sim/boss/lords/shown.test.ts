// Two places the frame leaves to a lord (frame.ts): `Lord.shown`, called wherever the frame has written what
// the fight says of itself, and `LordOwn.keep`, his memory that outlives a card. On a lord of plain cards made
// here for the test. No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { lordRest, registerLord } from '../../../../src/sim/boss/lords/frame';
import type { Lord, LordCard } from '../../../../src/sim/boss/lords/frame';
import { lordKit } from '../../../../src/sim/boss/lords/index';
import { hit, lordBody, lordFixture, own, tick, toGate, untilStep, warn } from './helpers';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const LAND = 3;

/** Each call of the lord's `shown`: the tick, the step of his bag and the pose the fight showed when it ran. */
const calls: { tick: number; step: string; pose: string | undefined }[] = [];

registerLord(LAND, (_ctx, sec, kit): Lord => {
  const cards: Record<string, LordCard> = {};
  for (const code of Object.keys(sec.cardHeading)) {
    cards[code] = {
      code, name: sec.cardHeading[code]!, cls: 'Hit', tellS: kit.approachS, recoveryS: kit.restS, openS: null, call: false,
      ready: () => true,
      tell(c) {
        // A count of the lord's own, a tell after a tell.
        c.own.keep = { tells: ((c.own.keep?.['tells'] as number | undefined) ?? 0) + 1 };
        c.own.mem['seen'] = true;
        return 1;
      },
      strike: () => undefined,
    };
  }
  return {
    section: sec,
    cards,
    helpers: null,
    shown(c) {
      calls.push({ tick: c.state.clock.tick, step: c.own.step, pose: c.fight.pose });
    },
  };
});

describe('Lord.shown: the lord\'s own words on the fight, right after the frame\'s', () => {
  it('runs at the warning, after every move, after a hit and after a Rise again\'s rest, once each, and sees the fight as the frame just wrote it', () => {
    const f = lordFixture({ land: LAND });
    calls.length = 0;
    warn(f);
    expect(calls).toEqual([{ tick: f.state.clock.tick, step: 'warning', pose: 'entry' }]);
    tick(f);
    expect(calls).toHaveLength(2);
    untilStep(f, 'tell');
    const moved = calls.length;
    expect(calls[moved - 1]).toEqual({ tick: f.state.clock.tick, step: 'tell', pose: 'tell' });
    // A hit that reaches no gate, then one that does: each is one call, and the gate's shows the break.
    hit(f, lordBody(f).maxHp / f.ctx.ticks(lordKit(f.data, LAND).approachS) / f.data.stepHz);
    expect(calls).toHaveLength(moved + 1);
    toGate(f);
    expect(calls).toHaveLength(moved + 2);
    expect(calls[moved + 1]).toEqual({ tick: f.state.clock.tick, step: 'break', pose: 'break' });
    untilStep(f, 'tell');
    const then = calls.length;
    lordRest(f.state, f.ctx, f.data.number('lord_phase_break_s'));
    expect(calls).toHaveLength(then + 1);
    expect(calls[then]).toEqual({ tick: f.state.clock.tick, step: 'rest', pose: 'rest' });
  });

  it('a lord with no `shown` is asked nothing (the eight as they stand): the frame\'s own words are written all the same', () => {
    const f = lordFixture({ land: LAND });
    calls.length = 0;
    warn(f);
    expect(f.state.boss).toMatchObject({ role: 'lord', pose: 'entry' });
  });
});

describe('LordOwn.keep: the lord\'s memory that outlives a card', () => {
  it('is absent until he writes it; a tell empties `mem` and leaves it; a gate and a Rise again leave it', () => {
    const f = lordFixture({ land: LAND });
    warn(f);
    expect('keep' in own(f)).toBe(false);
    untilStep(f, 'tell');
    expect(own(f).keep).toEqual({ tells: 1 });
    untilStep(f, 'rest');
    untilStep(f, 'tell');
    expect(own(f).keep).toEqual({ tells: 2 });
    toGate(f);
    expect(own(f).mem).toEqual({});
    expect(own(f).keep).toEqual({ tells: 2 });
    untilStep(f, 'tell');
    expect(own(f).keep).toEqual({ tells: 3 });
    lordRest(f.state, f.ctx, f.data.number('lord_phase_break_s'));
    expect(own(f).mem).toEqual({});
    expect(own(f).keep).toEqual({ tells: 3 });
  });
});
