import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { boxHole, cutSink, lessOf, sidesOf as holeSides } from '../../../src/world/marks/hole';
import { lordTell } from '../../../src/world/marks/lord-tells';
import { REDUCE_MOTION_BIT, paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { horizonsTell } from '../../../src/world/marks/tell-d5';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture, toPhase } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 0.02);

function draw(beat: number | undefined, t: number, flags = 0, r = 0.5) {
  const way = beat === 1 ? Math.PI / 4 : 3 * Math.PI / 4;
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  const card: Card = { kind: 'lane', x: 1, y: 2, x2: 1 + 12 * ux, y2: 2 + 12 * uy,
    square: true, way, reach: r, r };
  const { sink, parts } = recorder();
  const used = horizonsTell(item('hazard', { strikeBeat: beat, t, flags }), card, sink, n, w);
  return { used, parts, ux, uy };
}

it.each([1, 2])('keeps beat %i legible pointing along its stone aim, inside the diagonal', beat => {
  for (const t of [0, 0.5, 1]) {
    const { used, parts, ux, uy } = draw(beat, t);
    expect(used).toBe(true);
    const signs = parts.filter(p => p.colour === n.edge);
    const arrows = signs.filter(p => p.shape === 'tri');
    expect(arrows.length).toBeGreaterThan(0);
    expect(signs.filter(p => p.shape === 'box')).toHaveLength(beat * arrows.length);
    for (const p of parts) {
      expect(Math.cos(p.rot) * ux + Math.sin(p.rot) * uy).toBeCloseTo(1);
      for (const { ax, ay } of sidesOf(p).sides) {
        const along = (ax - 1) * ux + (ay - 2) * uy;
        expect(Math.abs(along - 6)).toBeLessThan(6.5);
        expect(Math.abs((ay - 2) * ux - (ax - 1) * uy)).toBeLessThan(0.5);
      }
    }
  }
});

it('travels toward the second end, retaining a brightness countdown without motion', () => {
  const stripe = (t: number, flags = 0) => draw(2, t, flags).parts.find(p => p.shape === 'box' && p.colour === n.palette.bright)!;
  expect(stripe(1).x).toBeLessThan(stripe(0).x);
  expect(stripe(1).y).toBeGreaterThan(stripe(0).y);
  const lock = stripe(0, REDUCE_MOTION_BIT);
  const launch = stripe(1, REDUCE_MOTION_BIT);
  expect([lock.x, lock.y]).toEqual([launch.x, launch.y]);
  expect(lock.alpha).toBeLessThan(launch.alpha);
});

it('emits nothing when the beat is absent or the lane cannot fit a head', () => {
  for (const result of [draw(undefined, 0), draw(3, 1), draw(1, 0, 0, 0.01)]) {
    expect(result.used).toBe(false);
    expect(result.parts).toHaveLength(0);
  }
});

it('fits the two painted aiming stones to their respective D5 dashes without crossing a cut', ({ onTestFinished }) => {
  const f = lordFixture({ land: 4 });
  enter(f);
  toPhase(f, 3);
  toTell(f, 'D5', () => inRange(f));
  const model = new SceneModel();
  model.tick(f.state, []);
  const lanes = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'D5' && !i.edges && !i.line);
  expect(lanes.map(i => i.strikeBeat).sort()).toEqual([1, 2]);
  const key = 'field-la4/enemy_la4_pharaoh_of_dust_phase2_tell';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  for (const mark of lanes) {
    const card = cardOf(mark);
    const { sink, parts } = recorder();
    const locks: [number, number][] = [];
    const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
      part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect([name, alpha]).toEqual([key, 1]);
        const { w, h } = pack.frames[key]!;
        const crop = [x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))
          .concat([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy))));
        expect(crop).toEqual(mark.strikeBeat === 1 ? [21, 71, 11, 87] : [217, 267, 14, 90]);
        const dash = parts.filter(p => p.shape === 'box' && p.colour === n.edge).at(-1)!;
        expect(Math.sin(rot - dash.rot)).toBeCloseTo(1);
        expect(Math.hypot(x-dash.x, y-dash.y) + (y1-y0)/2).toBeLessThan(dash.sx/2);
        expect(x1-x0).toBeLessThan(dash.sy);
        locks.push([x, y]);
      } };
    expect(lordTell(mark, card, out, n, w)).toBe(true);
    const heads = parts.filter(p => p.shape === 'tri' && p.colour === n.edge);
    expect(heads.length).toBeGreaterThan(0);
    expect(locks).toHaveLength(heads.length * mark.strikeBeat!);
    const [x, y] = locks[0]!;
    locks.length = 0;
    const cut = lessOf(holeSides(boxHole(x-.05, y-.05, x+.05, y+.05)!));
    lordTell(mark, card, cutSink(out, cut, .001), n, w);
    expect(locks).not.toContainEqual([x, y]);
  }
});
