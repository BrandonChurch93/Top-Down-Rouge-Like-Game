import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { asWorldItem, blankItem } from '../../../src/scenes/level/kinds';
import { lane } from '../../../src/sim/boss/lords/geometry';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { borealStrike } from '../../../src/world/marks/strike-boreal';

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
