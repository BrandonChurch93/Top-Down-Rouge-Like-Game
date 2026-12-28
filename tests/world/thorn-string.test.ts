import { expect, it } from 'vitest';
import type { Shot } from '../../src/sim/boss/marksman';
import { thornOwn, thornStakes } from '../../src/sim/boss/marksman-la2';
import type { BossFight, Ctx, Enemy, State } from '../../src/sim/contract/index';
import { thornString } from '../../src/world/thorn-string';
import { recorder } from './marks/raster';

const burst: Shot = {
  id: 35, attack: 'burst', nth: 1, x0: 2, y0: -3, x1: 2, y1: 6,
  liveAt: 130, endAt: 145, wideL: 0.4,
};
function setup(...shots: Shot[]) {
  const fight = { stage: 'fight', own: {
    marksman: { shots },
    'marksman.la2': { stakes: [{ x: -3, y: 0, solid: -1 }, { x: 7, y: 4, solid: -2 }], tether: true, until: 150, earned: false },
  } } as unknown as BossFight;
  const state = { boss: fight, clock: { tick: 109 } } as State;
  const draw = () => {
    const { sink, parts } = recorder(0.02);
    thornString(state, sink);
    return parts;
  };
  return { fight, state, draw, vine: thornOwn(fight) };
}

it('spans the real post centres in the rest, not the offered sprouts or leftover solids', () => {
  const { vine, state, draw } = setup();
  const parts = draw();
  expect(parts).toHaveLength(2);
  for (const p of parts) {
    expect([p.shape, p.x, p.y]).toEqual(['box', 2, 2]);
    expect(p.sx * Math.cos(p.rot)).toBeCloseTo(10);
    expect(p.sx * Math.sin(p.rot)).toBeCloseTo(4);
  }
  state.clock.tick = vine.until;
  expect(draw()).toEqual([]);
  state.clock.tick = 109;
  vine.tether = false;
  vine.reserved = true;
  expect(draw()).toEqual([]);
});

it('marks only the first locked shot that finishes across the string before expiry', () => {
  const late = { ...burst, x0: 4, x1: 4, endAt: 148 };
  const { draw, state } = setup(late, burst);
  const marks = draw().filter(p => p.shape === 'sector');
  expect(marks).toHaveLength(4);
  for (const p of marks) expect([p.x, p.y]).toEqual([2, 2]);
  state.clock.tick = 144;
  expect(draw().filter(p => p.shape === 'sector')).toEqual(marks);
  expect(setup({ ...burst, endAt: 150 }).draw()).toHaveLength(2);
  expect(setup({ ...burst, attack: 'fan' }).draw()).toHaveLength(2);
});

it('agrees with real flown() on endpoints, hits, collinear travel, and a near miss', () => {
  for (const shot of [burst, { ...burst, x0: 7, x1: 7 }, { ...burst, x0: 7.01, x1: 7.01 },
    { ...burst, x0: -3, y0: 0, x1: 7, y1: 4 }, { ...burst, y1: 1.99 }]) {
    const { draw, state, fight, vine } = setup(shot);
    const marked = draw().some(p => p.shape === 'sector');
    state.clock.tick = shot.endAt;
    thornStakes().seams.flown!(state, { emit() {} } as unknown as Ctx, fight,
      { id: 1, body: 'enemy_la2_briar_huntmistress' } as Enemy, { ...shot, hit: true });
    expect(marked).toBe(vine.earned);
    expect(draw()).toHaveLength(vine.earned ? 0 : 2);
  }
});
