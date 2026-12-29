import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { SceneModel } from '../../../src/scenes/level/model';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { basinStrike } from '../../../src/world/marks/strike-basin';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { at, enter, hazards, lordFixture, rideTo, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it.each(['B4', 'B6'] as const)('fits the Baron waterline to live %s boxes without bridging gaps', code => {
  const f = lordFixture({ land: 3 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 3.3));
  toPhase(f, code === 'B6' ? 3 : 2);
  untilStep(f, 'strike', code);
  ticks(f, f.ctx.ticks(code === 'B6' ? .6 : .72));
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const rows = scene.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === code && !i.edges && !i.line);
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'finale-la3/enemy_la3_the_drowned_baron_k6';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const n = paintNumbers(true), w = widths(n, 1/64, true, 1/96);
  const live = hazards(f).filter(h => h.phase === 'live');
  expect(live.length).toBeGreaterThan(0);
  hold(cut);
  try {
    for (const h of live) {
      const row = rows.find(i => i.id === h.id)!;
      const b = h.shape;
      if (b.kind !== 'box') throw Error('Expected a live water box');
      const half = Math.hypot(b.hx, b.hy), u = b.hx/half, v = b.hy/half;
      const paint = (now: number, flags = 0, wall = false) => {
        const { sink, parts } = recorder(.02, now);
        const lips: number[][] = [];
        const draw: PictureSink = { ...sink,
          picture() { throw Error('whole Baron at the waterline'); },
          part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
            expect(name).toBe(key);
            expect([x0,x1].map(p => Math.round(frame.w*(ax!+(p-x)/sx)))).toEqual([150,245]);
            expect([y0,y1].map(p => Math.round(frame.h*(ay!+(p-y)/sy)))).toEqual([159,184]);
            for (const i of [x0-x,x1-x]) for (const j of [y0-y,y1-y]) {
              const dx = x-b.x + i*Math.cos(rot) - j*Math.sin(rot);
              const dy = y-b.y + i*Math.sin(rot) + j*Math.cos(rot);
              expect(Math.abs(dx*u + dy*v)).toBeLessThan(half);
              expect(Math.abs(dy*u - dx*v)).toBeLessThan(b.w);
            }
            lips.push([x,y,rot]);
          },
        };
        const into = wall ? cutSink(draw, keepOf([[u,v, b.x*u + b.y*v - half - 1]]), .001) : draw;
        basinStrike({ ...row, flags }, cardOf(row), into, n, w);
        return { lips, parts };
      };
      const now = f.state.clock.tick;
      expect(paint(now).lips.length).toBeGreaterThan(0);
      expect(paint(row.liveAt!, REDUCE_MOTION_BIT)).toEqual(paint(row.endAt!-1, REDUCE_MOTION_BIT));
      expect(paint(now, 0, true).lips).toHaveLength(0);
    }
  } finally { drop(cut); }
  const row = rows.find(i => i.id === live[0]!.id)!;
  const { sink, parts } = recorder(.02, f.state.clock.tick);
  basinStrike(row, cardOf(row), { ...sink, part() { throw Error('unloaded water'); } } as PictureSink, n, w);
  expect(parts.some(p => p.colour === 0xdee4c6)).toBe(true);
});
