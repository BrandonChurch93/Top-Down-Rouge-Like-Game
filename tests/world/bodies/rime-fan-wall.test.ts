import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { solidCircle } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { JAVELIN, shotPainter } from '../../../src/world/effects/shots';
import { made, standOutStart, step } from '../../sim/weapons/made_loop';

it('stops the painted outer Rime spear at its own wall while the other two fly on', () => {
  const run = made('LA5.6', null);
  standOutStart(run);
  const { state, ctx, data } = run.sim;
  const { x, y } = state.rider.pos;
  const enemy = run.modules.enemies.spawn(state, ctx, {
    body: bodyId(data, 'LA5', 'Rime Javelineer'), form: 'elite',
    pos: { x: x - 3.5, y }, hpMult: 1, hp: null, slot: -1,
  });
  let wall = false;
  const scene = new SceneModel();
  const frames = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;
  const paint = shotPainter(key => frames[key]);
  for (let i = 0; i < 240; i++) {
    scene.tick(state, step(run));
    const lane = state.hazards.filter(h => h.ownerId === enemy.id && h.phase === 'tell' &&
      h.attack === 'Fan Shot')[2]?.shape;
    if (!wall && lane?.kind === 'capsule') {
      wall = true;
      run.modules.field.raise!(state, ctx, { owner: 'field', stopsShots: true,
        until: state.clock.tick + ctx.ticks(3),
        shape: solidCircle((lane.x0 + lane.x1) / 2, (lane.y0 + lane.y1) / 2, .25) });
    }
    const stop = state.hazards.find(h => h.ownerId === enemy.id && h.phase === 'live' && h.own['stopped']);
    if (!stop || stop.shape.kind !== 'capsule') continue;
    const shots = scene.list(state, 1).filter(q => q.kind === 'shot' && q.by === enemy.body);
    expect(shots).toHaveLength(3);
    const shot = shots.find(q => q.id === stop.id)!;
    let tipX = NaN;
    paint(shot, { now: state.clock.tick + 1, add() {}, picture(key, px, _py, w, _h, angle) {
      if (key === JAVELIN) tipX = px + w / 2 * Math.cos(angle);
    } });
    expect(tipX).toBeCloseTo(stop.shape.x1, 5);
    scene.tick(state, step(run));
    const next = scene.list(state, 1);
    expect(next.filter(q => q.kind === 'shot' && q.by === enemy.body)).toHaveLength(2);
    expect(next.find(q => q.state === 'javelin')).toMatchObject({ x: stop.shape.x1, y: stop.shape.y1 });
    return;
  }
  throw Error('No wall-clipped Fan Shot');
});
