import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, hazard, widths } from '../../../src/world/marks/paint';
import { wealdStrike } from '../../../src/world/marks/strike-weald';
import { at, enter, lordFixture, rideTo, ticks, toPhase, until, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder, type Part } from './raster';
import { inShape } from '../../../src/sim/boss/lords/geometry';

function contact(card: string, phase: number) {
  const f = lordFixture({ land: 2 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, .7, 3.3));
  toPhase(f, phase);
  untilStep(f, 'tell', card);
  until(f, () => f.state.hazards.some(h => h.card === card && h.phase === 'live'), card);
  const model = new SceneModel();
  function row() {
    model.tick(f.state, []);
    return model.list(f.state, .5).find(i => i.kind === 'hazard' && i.card === card && !i.edges && !i.line)!;
  }
  return { f, row };
}

function draw(row: WorldItem) {
  const { parts, sink } = recorder(.02);
  const n = paintNumbers();
  wealdStrike(row, cardOf(row), sink, n, widths(n, sink.pointL));
  return parts;
}

// Even the corners of each enclosing rectangle must stay on dangerous ground.
function corners(p: Part) {
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  return [-.5, .5].flatMap(a => [-.5, .5].map(b => ({
    x: p.x + c*a*p.sx - s*b*p.sy, y: p.y + s*a*p.sx + c*b*p.sy,
  })));
}

it('paints only the W3 forks and the moving W5 lips, retaining the open centre and bright border', () => {
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const root = 'field-la2/enemy_la2_root_creeper', log = 'props-la2/long';
  const cut = { ...pack, frames: { [root]: pack.frames[root]!, [log]: pack.frames[log]! } };
  const n = paintNumbers(), w = widths(n, .02);
  hold(cut);
  try {
    for (const card of ['W3', 'W5']) {
      const { f, row } = contact(card, card === 'W3' ? 1 : 2);
      for (const advance of card === 'W3' ? [0] : [0, 8]) {
        ticks(f, advance);
        const mark = row(), shape = cardOf(mark);
        const { sink, parts } = recorder(.02);
        const painted: string[] = [];
        const draw: PictureSink = { ...sink, part(name, x, y, _sx, _sy, rot, tint, alpha, _ax, _ay, _add, x0, y0, x1, y1) {
          painted.push(name);
          sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
        } };
        wealdStrike(mark, shape, draw, n, w);
        if (card === 'W5' && advance === 0) {
          expect(painted).toHaveLength(0);
          expect(parts.some(p => p.shape === 'tri')).toBe(true);
        } else expect(painted).toEqual(card === 'W3' ? [root, root, root] : [log, log, log, log]);
        const box = mark.liveBox;
        for (const p of parts.filter(p => p.shape === 'box')) {
          if (!box) {
            expect(Math.hypot(p.x-mark.x, p.y-mark.y) - Math.hypot(p.sx, p.sy)/2).toBeGreaterThan(.15*mark.size);
            for (const pt of corners(p)) expect(Math.hypot(pt.x-mark.x, pt.y-mark.y)).toBeLessThan(mark.size);
          } else {
            const half = Math.hypot(box.hx, box.hy);
            for (const pt of corners(p)) {
              const dx = pt.x-box.x, dy = pt.y-box.y;
              expect(Math.abs(dx*box.hx + dy*box.hy)/half).toBeLessThan(half-w.pale);
              expect(Math.abs(dy*box.hx - dx*box.hy)/half).toBeLessThan(box.w);
            }
          }
        }
        painted.length = parts.length = 0;
        wealdStrike({ ...mark, seen: 'spent' }, shape, draw, n, w);
        expect(painted).toHaveLength(0);
        const wall = box?.x ?? mark.x;
        wealdStrike(mark, shape, cutSink(draw, lessOf([[1, 0, wall]]), .001), n, w);
        expect(parts.length).toBeGreaterThan(0);
        for (const p of parts.filter(p => p.shape === 'box').flatMap(corners)) expect(p.x).toBeGreaterThanOrEqual(wall);
      }
    }
  } finally { drop(cut); }
});

it('breaches inside the Root Snare on contact only', () => {
  const { row } = contact('W3', 1);
  const mark = row();
  const parts = draw(mark);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  for (const p of parts.flatMap(corners)) expect(Math.hypot(p.x - mark.x, p.y - mark.y)).toBeLessThan(mark.size);
  expect(draw({ ...mark, form: 'tell' })).toEqual([]);
  expect(draw({ ...mark, seen: 'spent' })).toEqual([]);
  expect(draw({ ...mark, lordMark: undefined })).toEqual([]);
});

it('keeps the split soil inside the moving W5 head, not its locked path', () => {
  const { f, row } = contact('W5', 2);
  for (const advance of [0, 8]) {
    ticks(f, advance);
    const mark = row();
    const { x, y, hx, hy, w } = mark.liveBox!;
    const half = Math.hypot(hx, hy);
    const parts = draw(mark);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts.flatMap(corners)) {
      expect(Math.abs((p.x-x)*hx + (p.y-y)*hy)).toBeLessThan(half*half);
      expect(Math.abs((p.y-y)*hx - (p.x-x)*hy)).toBeLessThan(w*half);
    }
    expect(draw({ ...mark, seen: 'spent' })).toEqual([]);
  }
});

it('clears the diagonal W5 crossing behind the split while warning of the road ahead', () => {
  const { f, row } = contact('W5', 2);
  const start = row().liveBox!;
  const angle = Math.atan2(start.hy, start.hx);
  expect(Math.abs(Math.sin(2*angle))).toBeGreaterThan(.1);
  const crossing = at(start, angle, 1);
  rideTo(f, at(crossing, angle + Math.PI/2, 1.5));
  ticks(f, 16);
  const mark = row();
  const head = mark.liveBox!;
  const ahead = at(head, angle, 1);
  const live = f.state.hazards.find(h => h.id === mark.id)!;
  if (live.phase !== 'live' || live.shape.kind !== 'box') throw Error('Expected the moving W5 front');
  expect(inShape(live.shape, crossing, f.data.number('rider_hurt_radius_L'))).toBe(false);
  const { sink, parts } = recorder(.02, f.state.clock.tick);
  hazard(mark, sink);
  const tint = parts.filter(p => p.colour === paintNumbers().palette.fill);
  expect(tint.some(p => inPart(p, ahead.x, ahead.y))).toBe(true);
  expect(tint.some(p => inPart(p, crossing.x, crossing.y))).toBe(false);
});
