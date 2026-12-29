import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { breathTell } from '../../../src/world/marks/tell-b3';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { at, enter, lordFixture, rideTo, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from './raster';

it('B3 singles lead pairs, which keep orbiting after the shared tell clock caps', () => {
  const f = lordFixture({ land: 3 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 1));
  untilStep(f, 'tell', 'B3');
  const model = new SceneModel();
  model.tick(f.state, []);
  const rings = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'B3' && !i.edges && !i.line).map(i => {
    // Only at lock: the first geyser is exactly under the rider. Check the
    // scene's mapping when available; supply it locally on the isolated branch.
    const rider = f.state.rider.pos;
    const beat = Math.hypot(i.x - rider.x, i.y - rider.y) < 0.001 ? 1 : 2;
    if (i.strikeBeat !== undefined) expect(i.strikeBeat).toBe(beat);
    return { ...i, strikeBeat: beat };
  });
  expect(rings).toHaveLength(2);
  const n = paintNumbers(true, 'blue_yellow');
  const w = widths(n, 3 / 96.4, true, 1 / 96.4);
  function draw(beat: number, t: number, flags = 0, after = 0) {
    const ring = rings.find(i => i.strikeBeat === beat)!;
    const card = cardOf(ring);
    if (card.kind !== 'round') throw new Error('expected a landing disc');
    const { sink, parts } = recorder(0, ring.liveAt! + after);
    expect(breathTell({ ...ring, t, flags }, card, sink, n, w)).toBe(true);
    for (const p of parts) {
      expect(Math.hypot(p.x - card.x, p.y - card.y) + p.sx).toBeLessThan(card.r);
    }
    const bubbles = parts.filter(p => p.colour === n.palette.bright && p.sx >= 2 * w.pale);
    expect(bubbles).toHaveLength(3 * beat);
    return bubbles;
  }
  function speed(beat: number, t: number) {
    const a = draw(beat, t)[0]!, b = draw(beat, t + 0.01)[0]!;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  expect(speed(1, 0.3)).toBeGreaterThan(speed(2, 0.3));
  expect(speed(2, 0.95)).toBeGreaterThan(speed(1, 0.95));
  expect(draw(2, 1, 0, 2)).not.toEqual(draw(2, 1));
  for (const beat of [1, 2]) {
    expect(draw(beat, 0, REDUCE_MOTION_BIT)).toEqual(draw(beat, 1, REDUCE_MOTION_BIT, 2));
  }
  const { sink, parts } = recorder();
  const ring = rings[0]!;
  expect(breathTell({ ...ring, strikeBeat: undefined }, cardOf(ring), sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});

it('uses only the Baron’s crest bubble inside the unchanged near and far tell rims', () => {
  const key = 'finale-la3/enemy_la3_the_drowned_baron_k6';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const loaded = { ...pack, frames: { [key]: frame } };
  const n = paintNumbers(), w = widths(n, 1/96);
  for (const beat of [1, 2] as const) {
    const ring = item('hazard', { card: 'B3', look: 'circle.Hit', form: 'tell', lordMark: true, strikeBeat: beat, size: 1 });
    const card = cardOf(ring);
    function draw(t: number, flags = 0, clip = false, form = 'tell') {
      const { sink, parts } = recorder();
      const stamps: number[][] = [];
      const out: PictureSink = { ...sink, part(name, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect([x0,x1].map(u => Math.round(frame.w*(ax!+(u-x)/sx)))).toEqual([212,228]);
        expect([y0,y1].map(v => Math.round(frame.h*(ay!+(v-y)/sy)))).toEqual([159,174]);
        const ink = parts.at(-1)!;
        expect([x,y]).toEqual([ink.x,ink.y]);
        expect(Math.hypot(x1-x,y1-y)).toBeCloseTo(ink.sx);
        stamps.push([x,y]);
      } };
      breathTell({ ...ring, t, flags, form }, card, clip ? cutSink(out, lessOf([[1,0,0]]), .001) : out, n, w);
      return { parts, stamps };
    }
    const bare = draw(.6);
    expect(bare.stamps).toHaveLength(0);
    hold(loaded);
    try {
      const painted = draw(.6);
      expect(painted.stamps).toHaveLength(3*beat);
      expect(painted.parts).toEqual(bare.parts.filter((_, i) => i%4 !== 3));
      expect(draw(0, REDUCE_MOTION_BIT)).toEqual(draw(1, REDUCE_MOTION_BIT));
      expect(draw(.6, 0, true).stamps.length).toBeLessThan(3*beat);
      expect(draw(1, 0, false, 'live')).toEqual({ parts: [], stamps: [] });
    } finally { drop(loaded); }
  }
});
