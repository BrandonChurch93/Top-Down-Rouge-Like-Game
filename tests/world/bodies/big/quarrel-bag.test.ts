import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { layeredPainter } from '../../../../src/world/bodies/big/layered';
import { quarrelmasterBody } from '../../../../src/world/bodies/big/quarrelmaster';
import type { PackJson } from '../../../../src/world/sheets/pack';
import { FLAG } from '../../../../src/world/sheets/words';
import { item } from '../../marks/raster';

it('drops only cloth at the Quarrelmaster’s boots on M3 and leaves it behind at launch', () => {
  const body = quarrelmasterBody();
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const key = 'props-la1/pouch';
  const fall = body.clips.attacks.find(a => a.prefix === 'fallback')!;
  const until = 20 + fall.tell.ticks;
  const paint = layeredPainter(body, name => pack.frames[name] ?? null);
  function draw(now: number, facing: 1 | -1, state = 'tell', card = 'fallback', flags = 0) {
    const out = { now, picture: vi.fn(), add: vi.fn(), part: vi.fn() };
    paint(item('enemy', { look: body.id, size: body.radiusL, form: 'boss', state, stateSince: 20,
      until, card, flags, facing, picture: facing === 1 ? 1 : 2 }), out);
    return out.part.mock.calls.filter(([name]) => name === key);
  }
  for (const facing of [1,-1] as const) {
    const start = draw(20, facing), settled = draw(until-1, facing);
    expect(settled).toHaveLength(2);
    expect(start[0]![2]).toBeLessThan(settled[0]![2]);
    expect(Math.sign(start[0]![1])).toBe(facing);
    expect(draw(20 + fall.tell.starts[1]!, facing)).toEqual(settled);
    expect(draw(20, facing, 'tell', 'M3', FLAG.reduceMotion)).toEqual(settled);
    for (const [,,y,,h,,,,,ay,,,top,,bottom] of settled) {
      expect(bottom).toBeLessThanOrEqual(0);
      for (const v of [top,bottom]) expect((ay+(v-y)/h)*56).toBeLessThanOrEqual(34.001);
    }
    expect(draw(20, facing, 'tell', 'M1')).toHaveLength(0);
    expect(draw(until, facing, 'strike')).toHaveLength(0);
  }
});
