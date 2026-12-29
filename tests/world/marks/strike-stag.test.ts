import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { lordStrike } from '../../../src/world/marks/lord-strikes';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { stagStrike } from '../../../src/world/marks/strike-stag';
import { enter, lordFixture, own, rideRound, tick, until } from '../../sim/boss/lords/helpers';
import { outline, recorder, sidesOf, type Part } from './raster';

function attack(card: string) {
  const f = lordFixture({ land: 2 });
  enter(f);
  until(f, () => {
    rideRound(f, card === 'W1' ? 4 : 2, .7);
    return own(f).card === card && own(f).step === 'tell';
  }, card);
  const model = new SceneModel();
  return () => {
    tick(f);
    model.tick(f.state, []);
    return model.list(f.state, .5).filter(i => i.kind === 'hazard' && !i.edges && !i.line && i.card === card && !i.seen);
  };
}

function draw(mark: WorldItem) {
  const { parts, sink } = recorder(.02);
  const n = paintNumbers();
  stagStrike(mark, cardOf(mark), sink, n, widths(n, sink.pointL));
  return parts;
}

function vertices(p: Part) {
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  return [[.5, 0], [-.5, -.5], [-.5, .5]].map(([a, b]) => ({
    x: p.x + c*a!*p.sx - s*b!*p.sy, y: p.y + s*a!*p.sx + c*b!*p.sy,
  }));
}

it('lifts the crown and paints separate W1 points inside the two moving tips', () => {
  const step = attack('W1');
  const counts = new Set<number>();
  for (let i = 0; i < 150; i++) {
    const live = step().filter(m => m.form === 'live');
    if (!live.length) continue;
    counts.add(live.length);
    for (const mark of live) {
      const { x, y, hx, hy, w } = mark.liveBox!;
      const half = Math.hypot(hx, hy);
      const parts = draw(mark);
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts.flatMap(vertices)) {
        expect(Math.abs((p.x-x)*hx + (p.y-y)*hy)).toBeLessThan(half*half);
        expect(Math.abs((p.y-y)*hx - (p.x-x)*hy)).toBeLessThan(w*half);
      }
    }
  }
  expect([...counts]).toEqual([1, 2]);
});

it('keeps the W2 blade in the crossed arc and its hook outside the safe pocket', () => {
  const step = attack('W2');
  const angles = new Set<number>();
  for (let i = 0; i < 120; i++) {
    const mark = step().find(m => m.form === 'live');
    if (!mark) continue;
    const { angle, arc } = mark.part!;
    angles.add(angle!);
    const parts = draw(mark);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
    for (const p of parts) {
      if (p.shape === 'sector') {
        expect(p.sx*p.p1).toBeGreaterThan(mark.size2);
        expect(p.sx).toBeLessThan(mark.size);
        expect(Math.abs(p.rot - angle!) + p.p0).toBeLessThan(arc!);
      } else for (const v of vertices(p)) {
        const dx = v.x - mark.x, dy = v.y - mark.y;
        const off = Math.atan2(dy, dx) - angle!;
        expect(Math.abs(Math.atan2(Math.sin(off), Math.cos(off)))).toBeLessThan(arc!);
        expect(Math.hypot(dx, dy)).toBeLessThan(mark.size);
        expect(-dx*Math.cos(p.rot) - dy*Math.sin(p.rot)).toBeGreaterThan(mark.size2);
      }
    }
    expect(draw({ ...mark, form: 'tell' })).toEqual([]);
    expect(draw({ ...mark, seen: 'spent' })).toEqual([]);
    expect(draw({ ...mark, lordMark: undefined })).toEqual([]);
  }
  expect(angles.size).toBeGreaterThan(1);
});

it('uses only the live Warden antler tips and bronze toe, never the notch or safe pocket', () => {
  const key = 'field-la2/enemy_la2_the_horned_warden_strike';
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const n = paintNumbers();
  const { sink, parts } = recorder(.02);
  const w = widths(n, sink.pointL);
  const crops: number[][] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    const left = frame.w*ax!, top = frame.h*ay!;
    crops.push([left - frame.w*(x-x0)/Math.abs(sx), top - frame.h*(y-y0)/sy,
      left + frame.w*(x1-x)/Math.abs(sx), top + frame.h*(y1-y)/sy].map(Math.round));
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  const seen = new Set<string>();
  hold(cut);
  try {
    for (const name of ['W1', 'W2']) {
      const step = attack(name);
      for (let tick = 0; tick < 150; tick++) for (const mark of step()) {
        if (mark.form !== 'live') continue;
        const card = cardOf(mark);
        parts.length = crops.length = 0;
        lordStrike(mark, card, draw, n, w);
        if (mark.liveBox) {
          const { x, y, hx, hy, w: width } = mark.liveBox;
          const half = Math.hypot(hx,hy);
          const tip = width < .45;
          expect(crops).toEqual(tip ? [[173,20,192,63]] : [[116,18,173,67], [116,18,173,67]]);
          seen.add(tip ? 'tip' : 'crown');
          for (const p of parts.flatMap(p => outline(p, 4))) {
            expect(Math.abs((p.x-x)*hx + (p.y-y)*hy)).toBeLessThan(half*half);
            expect(Math.abs((p.y-y)*hx - (p.x-x)*hy)).toBeLessThan(width*half);
          }
        } else {
          expect(crops).toEqual([[283,62,313,105]]);
          seen.add('toe');
          const { angle, arc } = mark.part!;
          const span = Math.min(.42, 2*arc!);
          const middle = angle! + arc! - span/2;
          for (const v of outline(parts[0]!, 4)) {
            const x = v.x - mark.x, y = v.y - mark.y;
            const off = Math.atan2(y,x) - middle;
            expect(Math.abs(Math.atan2(Math.sin(off),Math.cos(off)))).toBeLessThan(span/2);
            expect(Math.hypot(x,y)).toBeLessThan(mark.size);
            expect(x*Math.cos(middle) + y*Math.sin(middle)).toBeGreaterThan(mark.size2);
          }
        }
        expect(parts).toHaveLength(crops.length);
        const x = parts[0]!.x;
        parts.length = crops.length = 0;
        lordStrike({ ...mark, seen: 'spent' }, card, draw, n, w);
        lordStrike({ ...mark, form: 'tell' }, card, draw, n, w);
        expect(parts).toHaveLength(0);
        lordStrike(mark, card, cutSink(draw, lessOf([[1,0,x]]), .001), n, w);
        expect(crops).toHaveLength(0);
        for (const p of parts) {
          const { sides, arcs } = sidesOf(p);
          for (const edge of sides) expect(Math.min(edge.ax, edge.bx)).toBeGreaterThanOrEqual(x - 1e-7);
          for (const arc of arcs) {
            const left = Math.PI + 2*Math.PI*Math.ceil((arc.from - Math.PI)/(2*Math.PI));
            if (left <= arc.to) expect(arc.x - arc.r).toBeGreaterThanOrEqual(x - 1e-7);
          }
        }
      }
    }
    expect([...seen]).toEqual(['crown','tip','toe']);
  } finally { drop(cut); }
});
