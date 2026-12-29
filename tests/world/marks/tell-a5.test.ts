import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { litanyTell } from '../../../src/world/marks/tell-a5';
import { enter, hazards, lordFixture, tick, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from './raster';

it('keeps one or two painted ember points on their falling dashes through the delayed pair’s gap', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'field-la6/enemy_la6_the_ashen_monarch_phase3_strike';
  const n = paintNumbers(), w = widths(n, 1/64);
  const disk = { kind: 'round', x: 1, y: 2, r: .95, hole: 0 } as const;
  const draw = (beat: 1 | 2, now: number, mode = '') => {
    const row = item('hazard', { card: 'A5', lordMark: true, form: 'tell', strikeBeat: beat,
      t: 1, liveAt: 100, lingeringSector: beat === 2 ? true : undefined, flags: mode === 'quiet' ? REDUCE_MOTION_BIT : 0 });
    const { sink, parts } = recorder(1/64, now);
    const points: number[][] = [];
    const paint: PictureSink = { ...sink,
      riderBox: () => mode === 'rider' ? { x0: 1.01, x1: 2, y0: 1, y1: 3 } : null,
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect(rot).toBeCloseTo(Math.PI/2);
        const f = pack.frames[key]!;
        expect([x0,x1].map(u => Math.round(f.w*(ax!+(u-x)/sx)))).toEqual([266,308]);
        expect([y0,y1].map(v => Math.round(f.h*(ay!+(v-y)/sy)))).toEqual([89,101]);
        points.push([x,y,y1-y0,x1-x0].map(v => +v.toFixed(6)));
      },
    };
    litanyTell(row, disk, mode === 'wall' ? cutSink(paint, keepOf([[1,0,1]]), .001) : paint, n, w);
    return { points, parts };
  };
  const plain = [draw(1,100), draw(2,100), draw(2,121)];
  hold(pack);
  onTestFinished(() => drop(pack));
  for (const [i, beat] of ([1,2,2] as const).entries()) {
    const { points, parts } = draw(beat, i === 2 ? 121 : 100);
    const dashes = plain[i]!.parts.filter(p => p.shape === 'box' && p.colour === n.palette.bright);
    expect(points).toHaveLength(beat);
    expect(points).toEqual(dashes.map(p => [p.x,p.y,p.sx,p.sy].map(v => +v.toFixed(6))));
    expect(parts).toEqual(plain[i]!.parts.filter(p => !dashes.includes(p)));
  }
  expect(draw(2,121,'wall').points).toHaveLength(0);
  expect(draw(2,121,'rider')).toEqual(plain[2]);
  expect(draw(2,121,'quiet')).toEqual(draw(2,121.01,'quiet'));
});

it('times both Litany pairs to their actual landing and marks only the disk that survives into A4', () => {
  const f = lordFixture({ land: 6, rider: false }), scene = new SceneModel();
  enter(f);
  toPhase(f, 3);
  untilStep(f, 'tell', 'A5');
  const disks = hazards(f).filter(h => h.card === 'A5');
  expect(disks.map(h => h.strikeBeat)).toEqual([1, 1, 2, 2]);
  const n = paintNumbers(), w = widths(n, 1/64);
  function draw() {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 0);
    return disks.flatMap(h => {
      const row = rows.find(r => r.kind === 'hazard' && !r.line && !r.edges && r.id === h.id);
      if (!row) return [];
      const { sink, parts } = recorder(1/64, f.state.clock.tick);
      const used = litanyTell(row, cardOf(row), sink, n, w);
      expect(used).toBe(h.phase === 'tell');
      if (!used) return [];
      const fill = parts.find(p => p.shape === 'discBig')!;
      expect([fill.x, fill.y]).toEqual([row.x, row.y]);
      const dashes = parts.filter(p => p.shape === 'box' && p.colour === n.palette.bright);
      expect(dashes).toHaveLength(h.strikeBeat!);
      return [{ id: h.id, front: fill.sx, fall: dashes[0]!.y - row.y, dotted: parts.some(p => p.shape === 'disc') }];
    });
  }
  const lock = draw();
  expect(lock).toHaveLength(4);
  const marked = lock.filter(p => p.dotted);
  expect(marked).toHaveLength(1);
  untilStep(f, 'strike', 'A5');
  const first = draw();
  expect(first).toHaveLength(2);
  ticks(f, f.ctx.ticks(.3));
  expect(hazards(f).some(h => h.phase === 'live')).toBe(false);
  const gap = draw();
  ticks(f, f.ctx.ticks(.75) - f.ctx.ticks(.3) - 1);
  const last = draw();
  for (const id of first.map(p => p.id)) {
    const sequence = [lock, first, gap, last].map(list => list.find(p => p.id === id)!);
    for (let i = 1; i < sequence.length; i++) {
      expect(sequence[i]!.front).toBeGreaterThan(sequence[i-1]!.front);
      expect(sequence[i]!.fall).toBeGreaterThan(sequence[i-1]!.fall);
    }
  }
  tick(f);
  expect(draw()).toEqual([]);
  expect(hazards(f).filter(h => h.phase === 'live').map(h => h.id)).toEqual(first.map(p => p.id));
  untilStep(f, 'tell', 'A4');
  expect(hazards(f).filter(h => h.card === 'A5' && h.phase === 'live').map(h => h.id)).toEqual([marked[0]!.id]);
  scene.tick(f.state, []);
  const held = scene.list(f.state, 0).find(r => r.kind === 'hazard' && !r.line && !r.edges && r.id === marked[0]!.id)!;
  const { sink, parts } = recorder(1/64, f.state.clock.tick);
  hazard(held, sink);
  expect(parts.filter(p => p.shape === 'disc' && p.colour === n.palette.bright).length).toBeGreaterThan(2);
  expect(parts.some(p => p.shape === 'diamond')).toBe(false);
});
