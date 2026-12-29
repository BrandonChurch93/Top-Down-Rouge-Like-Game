import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { boxHole, cutSink, lessOf, sidesOf as holeSides } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { glassesTell } from '../../../src/world/marks/tell-d6';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { at, enter, lordFixture, rideTo, toPhase, untilStep, view } from '../../sim/boss/lords/helpers';
import { inPart, item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 0.02);

function draw(strikeBeat: number | undefined, t: number, flags = 0, hole = 0) {
  const { sink, parts } = recorder();
  const x = strikeBeat === 2 ? -2.4 : 2.4;
  const used = glassesTell(item('hazard', { strikeBeat, t, flags }),
    { kind: 'round', x, y: 0, r: 1, hole }, sink, n, w);
  return { used, parts, x };
}

it('fills the solo or near glass outward without a notch, and only the second inward with a notch', () => {
  for (const beat of [1, 2]) {
    const fronts = [0, 0.5, 1].map(t => {
      const { used, parts, x } = draw(beat, t);
      expect(used).toBe(true);
      expect(parts[0]!.shape).toBe(beat === 1 ? 'discBig' : 'annulus');
      expect(parts.filter(p => p.shape === 'tri' && p.colour === n.palette.bright)).toHaveLength(beat - 1);
      for (const p of parts) {
        if (p.shape === 'tri') {
          for (const side of sidesOf(p).sides) expect(Math.hypot(side.ax - x, side.ay)).toBeLessThan(1);
        } else {
          expect(p.x).toBe(x);
          expect(p.sx).toBeLessThanOrEqual(1);
          expect(p.p0).toBeGreaterThanOrEqual(0);
        }
      }
      return parts.find(p => p.shape === 'annulus' && p.colour === n.palette.bright)!.sx;
    });
    const direction = beat === 1 ? 1 : -1;
    expect(direction * (fronts[1]! - fronts[0]!)).toBeGreaterThan(0);
    expect(direction * (fronts[2]! - fronts[1]!)).toBeGreaterThan(0);
  }
});

it('steps reduced motion while retaining the far notch through launch', () => {
  const lock = draw(2, 0, REDUCE_MOTION_BIT);
  expect(draw(2, 0.001, REDUCE_MOTION_BIT)).toEqual(lock);
  const release = draw(2, 1, REDUCE_MOTION_BIT);
  expect(release).not.toEqual(lock);
  expect(release.parts.filter(p => p.shape === 'tri')).toEqual(lock.parts.filter(p => p.shape === 'tri'));
});

it('does not guess order from position or overwrite a hollow ring', () => {
  for (const result of [draw(undefined, 0), draw(3, 0), draw(1, 0, 0, 0.5)]) {
    expect(result.used).toBe(false);
    expect(result.parts).toHaveLength(0);
  }
});

it('keeps the live glass collar inside the far notch and out of the rider and wall cuts', ({ onTestFinished }) => {
  const f = lordFixture({ land: 4, rider: true });
  enter(f);
  toPhase(f, 2);
  untilStep(f, 'recovery', 'D3');
  const ring = f.state.boss!.ring!;
  rideTo(f, at(ring, view(f).gate + Math.PI / 2, ring.r - 3.5));
  untilStep(f, 'tell', 'D6');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const marks = scene.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'D6' && !i.edges && !i.line);
  expect(marks.map(i => i.strikeBeat).sort()).toEqual([1, 2]);
  const near = marks.find(i => i.strikeBeat === 1)!, far = marks.find(i => i.strikeBeat === 2)!;
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'field-la4/enemy_la4_pharaoh_of_dust_strike';
  const { parts, sink } = recorder(.02, f.state.clock.tick);
  const caps: [number, number][] = [];
  const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
    part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect([name, rot, alpha]).toEqual([key, 0, 1]);
      const { w, h } = pack.frames[key]!;
      expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([90, 43]);
      expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)))).toEqual([105, 131]);
      const notch = parts.find(p => p.shape === 'tri' && p.colour === n.edge)!;
      for (const u of [x0, x1]) for (const v of [y0, y1]) expect(inPart(notch, u, v)).toBe(true);
      caps.push([x, y]);
    } };
  hazard(far, out);
  expect(caps).toHaveLength(0);
  const fallback = parts.splice(0);
  hold(pack);
  onTestFinished(() => drop(pack));
  hazard(near, out);
  expect(caps).toHaveLength(0);
  parts.length = 0;
  hazard(far, out);
  expect(parts).toEqual(fallback);
  expect(caps).toHaveLength(1);
  const [x, y] = caps.pop()!;
  hazard(far, { ...out, riderBox: () => ({ x0: x-.05, x1: x+.05, y0: y-.05, y1: y+.05 }) });
  hazard(far, cutSink(out, lessOf(holeSides(boxHole(x-.05, y-.05, x+.05, y+.05)!)), .001));
  expect(caps).toHaveLength(0);
});
