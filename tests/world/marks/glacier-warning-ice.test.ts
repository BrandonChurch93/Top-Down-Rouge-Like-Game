import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { warning } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, rideTo, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('fits the waiting ice inside separate F3 dashes and leaves the closing doorway clear', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  enter(f);
  toPhase(f, 2);
  const ring = f.state.boss!.ring!;
  const future = () => {
    scene.tick(f.state, f.ctx.takeEvents());
    return scene.list(f.state, .5).find(q => q.kind === 'warning' && q.shape === 'ring' && q.id < 0)!;
  };
  const tell = { ...future() };
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json','utf8')) as PackJson;
  const draw = (row: typeof tell) => {
    const { sink, parts } = recorder(1/64);
    const stones = new Set<number>();
    warning(row, { ...sink, picture(key, x, y, w, h, rot, _tint, alpha, ax, ay) {
      expect(key).toMatch(/^arena-la5\/rim_(8|9|10)$/);
      expect([ax,ay]).toEqual([.5,.5]);
      const dash = parts.find(p => p.shape === 'sector' && inPart(p,x,y))!;
      expect(alpha).toBe(dash.alpha);
      expect(stones.has(dash.rot)).toBe(false);
      stones.add(dash.rot);
      for (const u of [-w/2,w/2]) for (const v of [-h/2,h/2]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + v*Math.cos(rot) + u*Math.sin(rot);
        expect(inPart(dash,px,py)).toBe(true);
        if (row.state === 'inward') {
          const offset = Math.atan2(py-row.y,px-row.x) - row.angle;
          expect(Math.acos(Math.cos(offset))).toBeGreaterThan(.57*Math.PI/6);
        }
      }
    } });
    return { stones, parts };
  };
  const bare = draw(tell);
  expect(bare.stones.size).toBe(0);
  hold(pack);
  try {
    const full = draw(tell);
    expect(full.stones.size).toBe(12);
    expect(full.parts).toEqual(bare.parts);
    rideTo(f, { x: ring.x+ring.r-f.data.number('rider_body_radius_L')-.1, y: ring.y-.1 });
    untilStep(f,'strike','F3');
    const inward = future();
    expect(inward.state).toBe('inward');
    const wait = draw(inward);
    expect(wait.stones.size).toBeGreaterThan(0);
    expect(wait.stones.size).toBeLessThan(full.stones.size);
    const thin = draw({ ...inward, size: inward.size2+.01 });
    expect(thin.stones.size).toBe(0);
    expect(thin.parts.some(p => p.shape === 'box')).toBe(true);
    expect(draw({ ...inward, size: inward.size2 }).parts).toHaveLength(0);
  } finally { drop(pack); }
});
