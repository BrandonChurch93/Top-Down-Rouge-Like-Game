import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { bloomStrike } from '../../../src/world/marks/strike-bloom';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, hazards, lordFixture, tick, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);

it('keeps each painted wand bud inside the live front, with a clear rim and cuttable wall fallback', () => {
  const key = 'field-la7/enemy_la7_the_gloaming_queen_strike';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  const card = { kind: 'wedge' as const, x: 0, y: 0, r: 2.6, hole: 0, dir: 0, half: .96 };
  const row = item('hazard', { lordMark: true, card: 'G1', mark: 'cone.front', form: 'live',
    part: { inner: 2.05, outer: 2.6, angle: 0, arc: .96 } });
  function draw(wall = false) {
    const { sink, parts } = recorder();
    const buds: number[] = [];
    const part: PictureSink['part'] = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      expect(add).toBe(false);
      expect(alpha).toBe(1);
      expect(tint).not.toBe(0xffffff);
      const gutter = Math.max(w.point, w.dark + w.pale - n.outsetL, .015);
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        expect(Math.abs((ax! + u/sx)*206 - 188)).toBeCloseTo(16);
        expect(Math.abs((ay! + v/sy)*320 - 281)).toBeCloseTo(29);
        const px = x + u*Math.cos(rot) - v*Math.sin(rot);
        const py = y + u*Math.sin(rot) + v*Math.cos(rot);
        const d = Math.hypot(px, py);
        expect(d).toBeGreaterThan(2.05 + gutter);
        expect(d).toBeLessThan(2.6 - gutter);
        expect(d*Math.sin(card.half - Math.abs(Math.atan2(py, px)))).toBeGreaterThan(gutter);
      }
      buds.push(y);
    };
    const into = Object.assign(sink, { part });
    bloomStrike(row, card, wall ? cutSink(into, lessOf([[0, 1, 0]]), .001) : into, n, w);
    return { buds, parts };
  }
  const fallback = draw();
  expect(fallback.parts.length).toBeGreaterThan(0);
  hold(art);
  try {
    const full = draw();
    expect(full.parts).toHaveLength(0);
    expect(full.buds).toHaveLength(9);
    const cut = draw(true);
    expect(cut.buds).toEqual(full.buds.filter(y => y > 0));
    expect(cut.parts.length).toBeGreaterThan(0);
  } finally { drop(art); }
});

it('unrolls the Queen’s G1 thorns only in the real moving front, including their ink', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  untilStep(f, 'tell', 'G1');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  untilStep(f, 'strike', 'G1');
  const counts = new Set<number>();
  for (let i = 0; i < f.ctx.ticks(.85); i++) {
    const h = hazards(f)[0]!;
    scene.tick(f.state, []);
    const row = scene.list(f.state, 0).find(r => r.kind === 'hazard' && r.id === h.id && !r.line && !r.edges);
    const live = h.shape;
    if (!row || live.kind !== 'sector') throw new Error('missing G1 front');
    const { sink, parts } = recorder();
    bloomStrike(row, cardOf(row), sink, n, w);
    if (live.rOuter > .4) expect(parts.length).toBeGreaterThan(0);
    counts.add(parts.length);
    for (const p of parts) {
      expect(p.shape).toBe('tri');
      // Enclose the full triangle (not just its vertices) in a disc on the
      // middle radius. Its nearest side and both radial stops must be dry.
      const a = Math.atan2(p.y - live.y, p.x - live.x);
      const mid = (live.rInner + live.rOuter) / 2;
      const x = live.x + Math.cos(a) * mid;
      const y = live.y + Math.sin(a) * mid;
      const corners = [[.5, 0], [-.5, .5], [-.5, -.5]] as const;
      for (const [u, v] of corners) {
        const px = p.x + u * p.sx * Math.cos(p.rot) - v * p.sy * Math.sin(p.rot);
        const py = p.y + u * p.sx * Math.sin(p.rot) + v * p.sy * Math.cos(p.rot);
        const d = Math.hypot(px - live.x, py - live.y);
        expect(d).toBeGreaterThan(live.rInner);
        expect(d).toBeLessThan(live.rOuter);
        expect(Math.acos(Math.cos(Math.atan2(py - live.y, px - live.x) - live.dir))).toBeLessThan(live.halfAngle);
        expect(Math.hypot(px - x, py - y)).toBeLessThan(mid - live.rInner);
      }
    }
    tick(f);
  }
  expect(counts.size).toBeGreaterThan(3);
});

it('leaves tells, spent strikes, non-lords and missing live geometry untouched', () => {
  const { sink, parts } = recorder();
  const card = { kind: 'wedge' as const, x: 0, y: 0, r: 2.6, hole: 0, dir: 0, half: .96 };
  const row = item('hazard', { lordMark: true, card: 'G1', mark: 'cone.front', form: 'live',
    part: { inner: 1, outer: 1.55, angle: 0, arc: .96 } });
  for (const change of [{ form: 'tell' }, { seen: 'spent' as const }, { lordMark: undefined },
    { card: 'G8' }, { part: undefined }]) bloomStrike({ ...row, ...change }, card, sink, n, w);
  expect(parts).toHaveLength(0);
});
