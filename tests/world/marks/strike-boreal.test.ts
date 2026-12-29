import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { asWorldItem, blankItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { lane } from '../../../src/sim/boss/lords/geometry';
import { chevronStep, paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { borealStrike } from '../../../src/world/marks/strike-boreal';
import { enter, hazards, lordFixture, own, tick, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

const n = paintNumbers(), w = widths(n, .018);
const fan = { kind: 'wedge', x: 3, y: -2, dir: 3, half: 40 * Math.PI / 180, r: 6.5, hole: 0 } as const;
const wide = .75;
const live: WorldItem = { ...asWorldItem(blankItem()), kind: 'hazard', form: 'live', card: 'F1',
  lordMark: true, mark: 'sweep.beam', part: { wide, angle: fan.dir } };

function draw(item: WorldItem) {
  const pieces: Parameters<WorldSink['add']>[] = [];
  borealStrike(item, fan, { add: (...a) => pieces.push(a), picture: () => { throw Error('unexpected sprite'); } }, n, w);
  return pieces;
}

it('previews the full sweep, resets to the start and aims the split staff head down the actual F1 capsule', () => {
  const f = lordFixture({ land: 5 });
  enter(f);
  untilStep(f, 'tell', 'F1');
  const scene = new SceneModel();
  const fan = hazards(f)[0]!.mark!.shape;
  if (fan.kind !== 'sector') throw Error('Expected the locked F1 fan');
  const preview: number[] = [], strike: number[] = [];
  for (let i = 0; i < f.ctx.ticks(5) && (own(f).step === 'tell' || own(f).step === 'strike'); i++) {
    scene.tick(f.state, []);
    const h = hazards(f)[0]!;
    const row = scene.list(f.state, .5).find(i => i.kind === 'hazard' && i.id === h.id && !i.edges && !i.line)!;
    const { sink, parts } = recorder(.018, f.state.clock.tick + .5);
    hazard(row, sink);
    if (row.form === 'tell') {
      const stripe = parts.find(p => p.colour === n.palette.bright && p.shape === 'box' && Math.abs(p.sy - wide) < 1e-6)!;
      expect(stripe.sx).toBeCloseTo(fan.rOuter - wide);
      expect(stripe.x).toBeCloseTo(fan.x + Math.cos(stripe.rot) * fan.rOuter / 2);
      expect(stripe.y).toBeCloseTo(fan.y + Math.sin(stripe.rot) * fan.rOuter / 2);
      const offset = Math.atan2(Math.sin(stripe.rot - fan.dir), Math.cos(stripe.rot - fan.dir));
      expect(offset).toBeCloseTo((2 * row.t - 1) * fan.halfAngle);
      // The teeth ride the advancing (clockwise) half of the preview,
      // including when Reduce Motion holds the stripe at a fixed step.
      for (const reduced of [false, true]) {
        const rec = recorder(.018, f.state.clock.tick + .5);
        if (reduced) hazard({ ...row, flags: row.flags | REDUCE_MOTION_BIT }, rec.sink);
        const angle = fan.dir + (2 * (reduced ? chevronStep(row.t) : row.t) - 1) * fan.halfAngle;
        const ice = (reduced ? rec.parts : parts).filter(p => p.shape === 'tri' && p.colour === 0x317baa);
        expect(ice.length).toBeGreaterThan(1);
        for (const p of ice) {
          const cross = (p.y - fan.y) * Math.cos(angle) - (p.x - fan.x) * Math.sin(angle);
          expect(Math.abs(Math.cos(p.rot - angle))).toBeCloseTo(1);
          expect(cross).toBeGreaterThan(0);
          expect(cross + p.sy / 2).toBeLessThan(wide / 2);
        }
      }
      preview.push(offset);
    } else {
      const b = h.shape;
      if (b.kind !== 'capsule') throw Error('Expected the live beam');
      const angle = Math.atan2(b.y1 - b.y0, b.x1 - b.x0);
      const ux = Math.cos(angle), uy = Math.sin(angle);
      const head = parts.filter(p => p.shape === 'tri' && p.colour === 0x04070d &&
        (p.x - b.x0) * ux + (p.y - b.y0) * uy < 1);
      expect(head).toHaveLength(3);
      for (const p of head) {
        expect(Math.cos(p.rot - angle)).toBeCloseTo(1);
        const across = (p.y - b.y0) * ux - (p.x - b.x0) * uy;
        expect(Math.abs(across) + p.sy / 2).toBeLessThan(b.r);
      }
      const center = head.reduce((a, b) => a.sx > b.sx ? a : b);
      expect((center.y - b.y0) * ux - (center.x - b.x0) * uy).toBeCloseTo(0);
      expect(parts.some(p => p.colour === n.palette.core && inPart(p, b.x1, b.y1))).toBe(true);
      strike.push(Math.atan2(Math.sin(angle - fan.dir), Math.cos(angle - fan.dir)));
    }
    tick(f);
  }
  expect(preview[0]).toBeCloseTo(-fan.halfAngle, 1);
  expect(preview.at(-1)).toBeCloseTo(fan.halfAngle, 1);
  expect(strike[0]).toBeCloseTo(-fan.halfAngle);
  expect(strike.at(-1)).toBeCloseTo(fan.halfAngle);
});

it('F1 turns the facets with the live capsule, not the locked aim or crossed fan', () => {
  for (const bearing of [fan.dir - fan.half, fan.dir, fan.dir + fan.half]) {
    const beam = lane(fan, bearing, fan.r, wide);
    const angle = Math.atan2(beam.y1 - beam.y0, beam.x1 - beam.x0);
    const strokes = draw({ ...live, part: { angle, wide } });
    const c = Math.cos(angle), s = Math.sin(angle);
    expect(strokes.some(a => a[6] === 0x04070d)).toBe(true);
    expect(strokes.some(a => a[6] === 0xe5fcff)).toBe(true);
    for (const [shape, x, y, length, breadth, rot] of strokes) {
      expect(shape).toBe('tri');
      for (const [u, v] of [[.5, 0], [-.5, -.5], [-.5, .5]] as const) {
        const dx = x + u * length * Math.cos(rot) - v * breadth * Math.sin(rot) - beam.x0;
        const dy = y + u * length * Math.sin(rot) + v * breadth * Math.cos(rot) - beam.y0;
        const depth = dx * c + dy * s;
        expect(depth).toBeGreaterThan(0);
        expect(depth).toBeLessThan(Math.hypot(beam.x1 - beam.x0, beam.y1 - beam.y0));
        expect(Math.abs(dy * c - dx * s)).toBeLessThan(wide / 2 - w.pale);
      }
    }
  }
});

it('ignores previews, spent rays, other marks and absent or invalid live geometry', () => {
  for (const skip of [{ form: 'tell' }, { seen: 'spent' }, { lordMark: undefined }, { card: 'F2' },
    { mark: 'sweep' }, { part: undefined }, { part: { wide } }, { part: { wide, angle: 0 } },
    { part: { wide: 0, angle: fan.dir } }] as const) {
    expect(draw({ ...live, ...skip })).toEqual([]);
  }
});
