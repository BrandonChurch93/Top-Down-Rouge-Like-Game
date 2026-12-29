import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { sunStrike } from '../../../src/world/marks/strike-sun';
import { enter, hazards, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { reader, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48, true, 1 / 96);

function painted(mark: WorldItem, now: number) {
  const key = 'field-la4/enemy_la4_pharaoh_of_dust_phase2_strike';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const { sink, parts } = recorder(0, now);
  const heads: [number, number][] = [];
  const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([216, 284]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)))).toEqual([57, 91]);
    heads.push([x,y]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  const card = cardOf(mark);
  sunStrike(mark, card, out, n, w);
  expect(heads).toHaveLength(0);
  const centers = parts.splice(0).filter(p => p.colour === 0xa56e42).map(p => [p.x, p.y]);
  expect(centers.length).toBeGreaterThan(0);
  hold(sheet);
  try {
    sunStrike({ ...mark, form: 'tell' }, card, out, n, w);
    expect(heads).toHaveLength(0);
    sunStrike(mark, card, out, n, w);
    expect(heads).toEqual(centers);
    expect(parts.some(p => p.colour === 0xa56e42)).toBe(false);
    const [cx, cy] = heads[0]!;
    const clipped = { ...out, riderBox: () => ({
      x0: cx - .05, x1: cx + .05, y0: cy - .05, y1: cy + .05,
    }) };
    const full = parts.splice(0);
    heads.length = 0;
    sunStrike(mark, card, clipped, n, w);
    expect(heads.some(([x,y]) => x === cx && y === cy)).toBe(false);
    expect(reader(parts)(cx, cy)).toBe(0);
    return full;
  } finally { drop(sheet); }
}

function paint(mark: WorldItem, now: number, rider = false) {
  const { sink, parts } = recorder(0, now);
  if (rider) {
    const x = (mark.x + mark.x2) / 2, y = (mark.y + mark.y2) / 2;
    sink.riderBox = () => ({ x0: x - .4, y0: y - .4, x1: x + .4, y1: y + .4 });
  }
  sunStrike(mark, cardOf(mark), sink, n, w);
  return parts;
}

it.each([
  { code: 'D1', start: .22, stop: .45, again: .45, end: .45, lanes: 2 },
  { code: 'D5', start: 0, stop: .25, again: .60, end: .85, lanes: 1 },
  { code: 'D7', start: 0, stop: .45, again: 1.10, end: 1.70, lanes: 2 },
])('$code lights only the active Pharaoh beams, including both sides of every cutoff', spec => {
  const f = lordFixture({ land: 4 });
  enter(f);
  if (spec.code !== 'D1') toPhase(f, 3);
  toTell(f, spec.code, () => inRange(f));
  const model = new SceneModel();
  const ground = () => {
    model.tick(f.state, []);
    return model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === spec.code && !i.edges && !i.line) as WorldItem[];
  };
  const tells = ground();
  expect(tells.length).toBe(spec.code === 'D7' ? 4 : 2);
  for (const mark of tells) expect(paint(mark, f.state.clock.tick)).toHaveLength(0);
  untilStep(f, 'strike', spec.code);
  const start = f.ctx.ticks(spec.start), stop = f.ctx.ticks(spec.stop);
  const again = f.ctx.ticks(spec.again), end = f.ctx.ticks(spec.end);
  for (let t = 0; t <= end; t++, tick(f)) {
    const now = f.state.clock.tick;
    const rows = ground().map(mark => ({ mark, parts: paint(mark, now) })).filter(row => row.parts.length);
    const beat = t >= start && t < stop ? 1 : t >= again && t < end ? 2 : 0;
    expect(rows.length, `tick +${t}`).toBe(beat ? spec.lanes : 0);
    if (t !== start && t !== again) continue;
    for (const { mark, parts } of rows) {
      expect(mark.strikeBeat ?? 1).toBe(beat);
      const h = hazards(f).find(h => h.id === mark.id && h.phase === 'live');
      const s = h?.shape;
      if (s?.kind !== 'box') throw new Error('no corresponding live beam');
      const half = Math.hypot(s.hx, s.hy), ux = s.hx / half, uy = s.hy / half;
      // Every corner, including the angled stone caps, stays in its own
      // collision rectangle. No overlay can bridge the 2.1 L corridor.
      for (const p of [...parts, ...painted(mark, now)]) for (const q of sidesOf(p).sides) {
        const x = q.ax - s.x, y = q.ay - s.y;
        expect(Math.abs(x * ux + y * uy)).toBeLessThan(half);
        expect(Math.abs(y * ux - x * uy)).toBeLessThan(s.w);
      }
      const lit = reader(parts.filter(p => p.colour !== n.edge));
      for (const a of [-.9, 0, .9]) expect(lit(s.x + a * s.hx, s.y + a * s.hy)).toBeGreaterThan(0);
      expect(reader(paint(mark, now, true))(s.x, s.y)).toBe(0);
      expect(paint({ ...mark, seen: 'spent' }, now)).toHaveLength(0);
      expect(paint({ ...mark, lordMark: undefined }, now)).toHaveLength(0);
      expect(paint(mark, now + 1)).toEqual(parts);
    }
  }
});
