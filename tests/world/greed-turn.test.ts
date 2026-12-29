import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { moltenTrail } from '../../src/sim/boss/runner-la6';
import { GREED_TURN, greedTurn, paintGreedTurn } from '../../src/world/greed-turn';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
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

it('inlays only banked diamonds above a remaining trail coin, never another pickup', () => {
  const f = spill();
  tick(f);
  const coins = f.state.field.coins;
  coins.splice(0, 2);
  const [cue] = greedTurn(f.state);
  const last = coins.find(c => c.id === 4)!;
  expect(cue!.x).toBe(last.pos.x);
  expect(cue!.y).toBeCloseTo(last.pos.y - .36);
  const mark = item('prop', { look: GREED_TURN, x: cue!.x, y: cue!.y, t: cue!.left, value: cue!.swept });
  const { sink, parts } = recorder();
  const slots: number[] = [];
  const key = 'field-loot/coin';
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const art = { ...pack, frames: { [key]: frame } };
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect(y).toBe(mark.y);
    expect(rot).toBeCloseTo(Math.PI/4);
    expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([16, 24]);
    expect([y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy)))).toEqual([2, 10]);
    expect(Math.hypot(x1-x, y1-y)).toBeLessThan(.36*.17);
    slots.push(x);
  } };
  paintGreedTurn(mark, draw);
  expect(slots).toHaveLength(0);
  const fallback = parts.splice(0);
  hold(art);
  try {
    paintGreedTurn(mark, draw);
    expect(slots).toEqual([last.pos.x - .16, last.pos.x]);
    expect(parts).toEqual(fallback.filter(p => p.shape !== 'diamond' || p.x > last.pos.x || p.sx === .17));
    expect(coins.map(c => c.id)).toEqual([3, 4, 5]);
  } finally { drop(art); }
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
