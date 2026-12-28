import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { bodyDef } from '../../src/sim/enemies/bodies';
import { copyOf, formed, glamourMeasures } from '../../src/sim/enemies/glamour';
import { bodyId } from '../../src/sim/enemies/index';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { SHADOW_FRAME } from '../../src/world/bodies/regular';
import { hold } from '../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { recorder } from './marks/raster';

it('plants and crosses to the locked outline with one travelling shadow before the real Cut-in', () => {
  for (const pack of ['common', 'la7']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const bed = makeBed(undefined, VIEW_OF_ONE, 'LA7.1');
  const { state } = bed;
  const body = bodyId(bed.data, 'LA7', 'Gloam Hound');
  const card = bodyDef(bed.data, body, 'regular').cards[0]!;
  const e = bed.put(body, 'regular', { x: state.rider.pos.x + card.rangeL + state.view.w / 6, y: state.rider.pos.y });
  for (let i = 0; i < bed.ctx.ticks(2); i++) {
    const h = copyOf(state, e);
    if (h && formed(state, h)) break;
    bed.step();
  }
  const target = copyOf(state, e)!.shape;
  if (target.kind !== 'circle') throw Error('expected a pop-only circle');
  const dx = target.x - e.pos.x, dy = target.y - e.pos.y;
  const k = (card.minL + card.rangeL) / (2 * Math.hypot(dx, dy));
  state.rider.pos = { x: target.x + k * dx, y: target.y + k * dy };
  state.rider.prev = { ...state.rider.pos };
  const scene = new SceneModel();
  const span = bed.ctx.ticks(glamourMeasures().step);
  bed.step();
  const locked = copyOf(state, e)!.shape;
  if (locked.kind !== 'circle') throw Error('expected the locked copy');
  const heights: number[] = [];
  for (let i = 0; i <= span; i++) {
    if (i) bed.step();
    scene.tick(state, []);
    const q = scene.list(state, 1).find(v => v.kind === 'enemy' && v.id === e.id)!;
    const { sink, parts } = recorder(0, state.clock.tick);
    const shadows: number[][] = [];
    sink.picture = (key, x, y, w, h) => {
      if (key === SHADOW_FRAME) shadows.push([x, y]);
      else if (i < span) {
        expect(key).toBe('field-la7/' + body);
        expect(y).toBeCloseTo(e.pos.y);
        if (Math.abs(locked.x - e.pos.x) > .02) expect(Math.sign(w)).toBe(Math.sign(locked.x - e.pos.x));
        heights.push(h);
      } else expect(key).toBe('field-la7/' + body + '_tell');
    };
    fieldPainter(q.look)!(q, sink);
    expect(shadows).toEqual([[e.pos.x, e.pos.y]]);
    expect(parts.filter(v => v.colour === 0x7be3da)).toHaveLength(i < span ? 2 : 0);
    if (i < span) expect(q.glamour?.step).toBe(true);
    else expect(q.glamour).toBeUndefined();
  }
  expect(heights[Math.floor(span / 2)]!).toBeGreaterThan(heights[0]!);
  expect(e.pos.x).toBeCloseTo(locked.x);
  expect(e.pos.y).toBeCloseTo(locked.y);
  expect(e.act?.state).toBe('tell');
});
