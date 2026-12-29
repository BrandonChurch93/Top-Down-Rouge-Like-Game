import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { lordStrike } from '../../../src/world/marks/lord-strikes';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { at, enter, hazards, kit, lordFixture, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from './raster';

it('keeps both Low Diamonds in their moving boxes and drops the short one as it reaches the wall', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  const body = enter(f);
  toPhase(f, 2);
  toTell(f, 'F4', () => rideTo(f, at(body.pos, -Math.PI/2, body.hurtRadius + kit(f).riderBodyR)));
  const n = paintNumbers(), w = widths(n, 1/24, true, 1/48);
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json','utf8')) as PackJson;
  const counts = new Set<number>();
  hold(pack);
  try {
    untilStep(f, 'strike', 'F4');
    for (let i = 0; i < 100; i++) {
      scene.tick(f.state, f.ctx.takeEvents());
      const live = hazards(f).filter(h => h.card === 'F4' && h.phase === 'live');
      const ids: number[] = [];
      for (const row of scene.list(f.state, 0)) {
        if (row.card !== 'F4' || row.kind !== 'hazard') continue;
        const { sink } = recorder(1/24, f.state.clock.tick);
        const paint: PictureSink = { ...sink,
          part(key, x, y, _sx, _sy, rot, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) {
            expect(key).toBe('field-la5/enemy_la5_the_winter_sovereign_phase3_strike');
            ids.push(row.id);
            const box = live.find(h => h.id === row.id)!.shape;
            if (box.kind !== 'box') throw Error('Expected a live F4 head');
            const half = Math.hypot(box.hx,box.hy), c = box.hx/half, s = box.hy/half;
            for (const u of [x0-x,x1-x]) for (const v of [y0-y,y1-y]) {
              const dx = x-box.x + u*Math.cos(rot) - v*Math.sin(rot);
              const dy = y-box.y + u*Math.sin(rot) + v*Math.cos(rot);
              expect(dx*c+dy*s).toBeGreaterThan(-half);
              expect(dx*c+dy*s).toBeLessThan(half-Math.min(w.pale,half/2));
              expect(Math.abs(dy*c-dx*s)).toBeLessThan(box.w);
            }
          },
        };
        lordStrike(row, cardOf(row), paint, n, w);
        paint.riderBox = () => ({ x0: -100, y0: -100, x1: 100, y1: 100 });
        lordStrike(row, cardOf(row), paint, n, w);
      }
      expect(ids.sort()).toEqual(live.map(h => h.id).sort());
      counts.add(ids.length);
      if (!live.length) break;
      tick(f);
    }
    expect([...counts]).toEqual([2,1,0]);
  } finally { drop(pack); }
});
