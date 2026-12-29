import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract';
import { bodyId } from '../../../src/sim/enemies';
import { shotPainter } from '../../../src/world/effects/shots';
import { hazard } from '../../../src/world/marks/paint';
import { SHATTER_CARD } from '../../../src/world/marks/shatter-shards';
import { frameInfo, hold } from '../../../src/world/sheets/pack';
import { made, put, step } from '../../sim/weapons/made_loop';
import { recorder } from '../../scenes/level/run';

it('hands each Lit Fuse crystal to a moving shard on its own warned line', () => {
  const run = made('LA5.4', null);
  const { state, ctx, data } = run.sim;
  const scene = new SceneModel();
  for (const pack of ['common', 'la5']) hold(JSON.parse(readFileSync('public/assets/'+pack+'/pack.json', 'utf8')));
  const shot = shotPainter(frameInfo);
  const wisp = put(run, bodyId(data, 'LA5', 'Shatter Wisp'), { x: -2.4, y: 0 });
  for (let i = 0; i < ctx.ticks(4) && !wisp.act; i++) scene.tick(state, step(run));
  const rays = () => state.hazards.filter(h => h.card === SHATTER_CARD && h.mark?.kind === 'boltLine');
  for (let i = 0; i < ctx.ticks(2) && !rays().length; i++)
    scene.tick(state, step(run, [{ type: 'steer', x: 0, y: i < ctx.ticks(.55) ? STEER_GRID : 0 }]));
  expect(rays()).toHaveLength(3);
  const { liveAt, endAt } = rays()[0]!;
  for (; state.clock.tick < endAt; scene.tick(state, step(run))) {
    const live = state.clock.tick >= liveAt;
    const rows = scene.list(state, 1).filter(i => i.card === SHATTER_CARD && rays().some(h => h.id === i.id) &&
      i.kind === (live ? 'shot' : 'hazard') && !i.line && !i.edges);
    expect(rows).toHaveLength(3);
    for (const ray of rays()) {
      const row = rows.find(i => i.id === ray.id)!;
      const s = ray.shape;
      if (s.kind !== 'capsule') throw Error('missing shard track');
      const { sink, pictures } = recorder();
      (live ? shot : hazard)(row, { ...sink, now: state.clock.tick });
      if (live) {
        expect([row.x2, row.y2, row.x, row.y, row.size]).toEqual([s.x0, s.y0, s.x1, s.y1, s.r]);
        expect(pictures.map(p => p.frame)).toContain('body-ice/chunk');
      } else {
        expect([row.x, row.y, row.x2, row.y2]).toEqual([s.x0, s.y0, s.x1, s.y1]);
        if (row.t < 1/3) continue;
        const p = pictures.find(pic => pic.frame === 'body-ice/pane-2')!;
        const a = Math.atan2(s.y1 - s.y0, s.x1 - s.x0);
        expect(p.rot - Math.atan2(p.sy, p.sx)).toBeCloseTo(a);
        expect(p.sx).toBeLessThan(s.r);
        expect(Math.hypot(p.x-s.x0, p.y-s.y0) + Math.hypot(p.sx, p.sy)/2)
          .toBeLessThanOrEqual(Math.hypot(s.x1-s.x0, s.y1-s.y0));
      }
    }
  }
});
