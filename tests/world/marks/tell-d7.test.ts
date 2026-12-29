import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { boxHole, cutSink, lessOf, sidesOf } from '../../../src/world/marks/hole';
import { lordTell } from '../../../src/world/marks/lord-tells';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { pillarsTell } from '../../../src/world/marks/tell-d7';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 0.02);
const lane = { kind: 'lane', x: 2, y: -1, x2: 8, y2: 7, r: 0.625 } as const;

function draw(strikeBeat: number | undefined, t: number, flags = 0, card: Card = lane) {
  const { sink, parts } = recorder();
  const used = pillarsTell(item('hazard', { strikeBeat, t, flags }), card, sink, n, w);
  return { used, parts };
}

it.each([1, 2])('keeps beat %i countable and inside the rotated Bolt from lock through launch', beat => {
  for (const t of [0, 0.5, 1]) {
    const { used, parts } = draw(beat, t);
    expect(used).toBe(true);
    const rows: number[] = [];
    for (const p of parts) {
      const along = (p.x - 2) * 0.6 + (p.y + 1) * 0.8;
      const across = (p.y + 1) * 0.6 - (p.x - 2) * 0.8;
      expect(p.rot).toBeCloseTo(Math.atan2(8, 6));
      expect(Math.abs(across) + p.sy / 2).toBeLessThan(lane.r);
      expect(Math.abs(along - 5) + p.sx / 2).toBeLessThan(5);
      if (p.colour === n.palette.bright && !rows.some(v => Math.abs(v - across) < 1e-6)) rows.push(across);
    }
    expect(rows.length).toBe(beat);
  }
});

it('moves the inlays forward but keeps their positions fixed under reduced motion', () => {
  const lights = (t: number, flags = 0) => draw(2, t, flags).parts.filter(p => p.colour === n.palette.bright);
  expect(lights(1)[0]!.x).toBeGreaterThan(lights(0)[0]!.x);
  const lock = lights(0, REDUCE_MOTION_BIT);
  const launch = lights(1, REDUCE_MOTION_BIT);
  expect(lock.map(p => [p.x, p.y])).toEqual(launch.map(p => [p.x, p.y]));
  expect(launch[0]!.alpha).toBeGreaterThan(lock[0]!.alpha);
});

it('leaves the regular front untouched without a valid beat or room for the signs', () => {
  const fallback = { used: false, parts: [] };
  expect(draw(undefined, 0)).toEqual(fallback);
  expect(draw(3, 0)).toEqual(fallback);
  expect(draw(1, 0, 0, { ...lane, r: 0.01 })).toEqual(fallback);
  expect(draw(2, 0, 0, { kind: 'round', x: 0, y: 0, r: 1, hole: 0 })).toEqual(fallback);
});

it('replaces only the tile cores in the waiting D7 pairs through the harmless pivot', ({ onTestFinished }) => {
  const f = lordFixture({ land: 4 });
  enter(f);
  toPhase(f, 3);
  toTell(f, 'D7', () => inRange(f));
  const model = new SceneModel();
  const key = 'field-la4/enemy_la4_pharaoh_of_dust_phase2_strike';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  function waiting() {
    model.tick(f.state, []);
    const marks = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'D7' && !i.edges && !i.line);
    return marks.filter(mark => {
      const card = cardOf(mark);
      const plain = recorder(), { sink, parts } = recorder();
      lordTell(mark, card, plain.sink, n, w);
      const cores = plain.parts.filter(p => p.colour === n.palette.core);
      const tiles: [number, number, number, number, number][] = [];
      const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
        part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
          expect([name, alpha]).toEqual([key, 1]);
          const { w, h } = pack.frames[key]!;
          expect([x0,x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([216,284]);
          expect([y0,y1].map(v => Math.round(h * (ay! + (v-y)/sy)))).toEqual([57,91]);
          tiles.push([x, y, rot, x1-x0, y1-y0]);
        } };
      lordTell(mark, card, out, n, w);
      expect(parts).toEqual(plain.parts.filter(p => p.colour !== n.palette.core));
      expect(tiles).toHaveLength(cores.length);
      tiles.forEach(([x, y, rot, width, height], i) => {
        const core = cores[i]!;
        expect([x,y,rot]).toEqual([core.x,core.y,core.rot]);
        expect(width).toBeCloseTo(core.sx);
        expect(height).toBeCloseTo(core.sy);
      });
      if (!tiles.length) return false;
      const [x,y] = tiles[0]!;
      tiles.length = 0;
      const hole = boxHole(x-.05, y-.05, x+.05, y+.05)!;
      lordTell(mark, card, cutSink(out, lessOf(sidesOf(hole)), .001), n, w);
      expect(tiles.some(([px,py]) => px === x && py === y)).toBe(false);
      return true;
    }).map(i => i.strikeBeat).sort();
  }
  expect(waiting()).toEqual([1,1,2,2]);
  untilStep(f, 'strike', 'D7');
  expect(waiting()).toEqual([2,2]);
  ticks(f, f.ctx.ticks(.45));
  expect(waiting()).toEqual([2,2]);
  ticks(f, f.ctx.ticks(1.10) - f.ctx.ticks(.45));
  expect(waiting()).toEqual([]);
});
