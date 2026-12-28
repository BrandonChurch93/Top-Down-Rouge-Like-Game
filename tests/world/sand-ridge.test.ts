import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { SceneModel } from '../../src/scenes/level/model';
import { firstHit, makeFixture, solidsOf, stubModules } from '../../src/sim/contract/index';
import { bodyId, enemies, hostOf } from '../../src/sim/enemies/index';
import { RIDGE_CARRIERS, ridgeSolid, ridges } from '../../src/sim/enemies/ridges';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../src/sim/field/barriers';
import { sandRidge } from '../../src/world/floors/sand-ridge';
import { warning } from '../../src/world/marks/paint';
import { inPart, recorder } from './marks/raster';
import { lookFor, register, unregister } from '../../src/world/index';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';

it('closes only the real Cut-in ridge, reopening on the first frame of the flat crumble', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  hold(pack);
  register('solid', 'barrier', 'ridge', sandRidge);
  try {
    const stubs = stubModules();
    const { state, ctx, data } = makeFixture({ start: { level: 'LA4.1' }, modules: { ...stubs, enemies,
      field: { ...stubs.field, raise: raiseBarrier, lower: (s, _c, id) => lowerBarrier(s, id) } } });
    const scene = new SceneModel();
    const { x, y } = state.rider.pos;
    const e = enemies.spawn(state, ctx, { body: bodyId(data, 'LA4', RIDGE_CARRIERS[0]!), form: 'regular',
      pos: { x: x - state.view.w*4, y }, hpMult: 1, hp: null, slot: -1 });
    ridges.ended!(state, ctx, hostOf(state, ctx), e, {
      at: { x: x + 3, y }, dir: { x: .6, y: .8 }, card: 'Cut-in, Pack Flanker', blocked: false,
    });
    const h = state.hazards.find(v => v.effect === 'solid')!;
    const s = ridgeSolid(h);
    if (s.kind !== 'capsule') throw Error('missing ridge');
    const half = Math.hypot(s.hx, s.hy), extent = half + s.r;
    const radius = data.number('rider_body_radius_L');
    const blocked = (along: number) => {
      const u = s.x + s.hx * along / half, v = s.y + s.hy * along / half;
      return !!firstHit(solidsOf(state), u - .6, v - .8, u + .6, v + .8, radius);
    };
    const draw = (tick: number) => {
      while (state.clock.tick < tick) {
        state.clock.tick++;
        enemies.move(state, ctx);
        enemies.cleanUp(state, ctx);
        barriersStep(state, ctx);
        scene.tick(state, ctx.takeEvents());
      }
      const items = scene.list(state, 0);
      const mark = items.find(v => v.kind === 'warning' && v.id === h.id);
      const { sink, parts } = recorder(0, tick);
      if (mark) warning(mark, sink);
      // The hollow preview may not survive as a gap through a blocking crest.
      for (const d of [-.99, 0, .99, 1.02]) {
        const along = d * extent / half;
        const packed = parts.some(p => inPart(p, s.x + s.hx * along, s.y + s.hy * along));
        if (tick >= h.liveAt) expect(packed).toBe(tick < h.endAt && Math.abs(d) < 1);
      }
      const rows = items.filter(v => v.what === 'ridge' && v.form !== 'foot');
      const pics: Parameters<WorldSink['picture']>[] = [];
      for (const row of rows) lookFor(row.kind, row.look, row.form!)!(row, {
        now: tick, picture(...args) { pics.push(args); }, add() { throw Error('expected shipped LA4 frames'); },
      });
      return pics;
    };
    expect(draw(h.liveAt - 1)).toHaveLength(0);
    expect(blocked(0)).toBe(false);
    for (const tick of [h.liveAt, h.endAt - 1]) {
      const pics = draw(tick);
      expect(blocked(0)).toBe(true);
      expect(blocked(extent + radius + .01)).toBe(false);
      expect(pics[0]!.slice(1, 6)).toEqual([s.x, s.y, 2*extent, 2*s.r, Math.atan2(s.hy, s.hx)]);
      for (const [, u, v, width, height] of pics) {
        expect(Math.hypot(u-s.x, v-s.y) + width/2).toBeLessThanOrEqual(extent);
        expect(height).toBeLessThanOrEqual(2*s.r);
      }
    }
    const broken = draw(h.endAt);
    expect(blocked(0)).toBe(false);
    expect(broken.length).toBeGreaterThan(0);
    for (const [, u, v, width] of broken) expect(Math.hypot(u-s.x, v-s.y)).toBeGreaterThan(width/2);
    const clear = h.endAt + ctx.ticks(.3);
    const dust = draw(clear - 1);
    expect(dust.map(p => p[0])).toEqual(['floor-la4/grit_0', 'floor-la4/grit_0']);
    expect(draw(clear)).toHaveLength(0);
  } finally {
    unregister('solid', 'barrier', 'ridge');
    drop(pack);
  }
});
