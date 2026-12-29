import { expect, it } from 'vitest';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { moltenTrail } from '../../src/sim/boss/runner-la6';
import { GREED_TURN, greedTurn, paintGreedTurn } from '../../src/world/greed-turn';
import { rideTo, tick, ticks } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { item, recorder } from './marks/raster';

function spill() {
  const sign = moltenTrail();
  const f = landFixture(frame => runner(frame, [sign]), 6, 'Runner', false);
  rideTo(f, { x: f.body.pos.x + 12, y: f.body.pos.y });
  tick(f);
  const { x, y } = f.fight.ring!;
  for (let id = 1; id <= 5; id++) {
    const pos = { x: x + id, y };
    if (id !== 5) expect(sign.seams.cooled!(f.state, f.ctx, f.fight, f.body, pos)?.coins).toBe(1);
    f.state.field.coins.push({ id, pos, gold: 1, line: 'coin' });
  }
  return f;
}

it('counts only this trail, then yields to the real opening despite leftover gold', () => {
  const f = spill();
  expect(greedTurn(f.state)).toMatchObject([{ swept: 0, left: 1 }]);
  tick(f);
  f.state.field.coins = f.state.field.coins.filter(c => c.id === 3 || c.id === 4);
  tick(f);
  const [cue] = greedTurn(f.state);
  expect(cue.swept).toBe(2);
  const { sink, parts } = recorder();
  paintGreedTurn(item('prop', { look: GREED_TURN, x: cue.x, y: cue.y, value: cue.swept, t: cue.left }), sink);
  expect(parts.filter(p => p.shape === 'diamond')).toHaveLength(7);
  f.state.field.coins.shift();
  tick(f);
  expect(runnerOwn(f.fight).shied).toBe(true);
  expect(f.fight.open).toBe(true);
  expect(greedTurn(f.state)).toEqual([]);
});

it.each([
  ['freshness', 0, true],
  ['freshness', 1, false],
  ['escape', 0, true],
  ['escape', 1, false],
] as const)('matches the next Greed Turn check at %s cutoff +%i', (boundary, late, eligible) => {
  const f = spill();
  const role = runnerOwn(f.fight);
  const span = f.ctx.ticks(f.data.number('tithe_rider.greed_window_s'));
  if (boundary === 'escape') {
    role.lived = f.ctx.ticks(f.data.number('runner.escape_s')) - 3;
    ticks(f, 1 + late);
    expect(f.fight.escapeLeft).toBe(2 - late);
  } else {
    ticks(f, span - 1 + late);
  }
  expect(greedTurn(f.state).map(c => c.left)).toEqual(eligible ? [1 / span] : []);
  // Field collection follows the boss step. The role sees the three
  // missing ids on the next tick, with the fourth still collectible.
  f.state.field.coins.splice(0, 3);
  tick(f);
  expect(role.shied).toBe(eligible);
  expect(f.state.field.coins.some(c => c.id === 4)).toBe(true);
  expect(greedTurn(f.state)).toEqual([]);
});
