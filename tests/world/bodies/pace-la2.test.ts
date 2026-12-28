import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paceLA2 } from '../../../src/world/bodies/pace-la2';

it('plants the Blackwood feet through alternating cuts and carries the shield past heel contact', () => {
  function at(name: string, cycle: number, side = 1, state?: string) {
    const named = name === 'alpha_dire_wolf' || name === 'elder_briar_witch';
    const look = 'enemy_la2_' + name;
    const item: WorldItem = {
      kind: 'enemy', look, form: named ? 'namedElite' : 'regular', id: 1, flags: 0, facing: side < 0 ? -1 : 1,
      x: 0, y: 0, x2: 0, y2: 0, size: .4, size2: 0, angle: 0, arc: 0, t: 0, value: 0, speed: 1, state,
    };
    const key = named ? 'field-la2-veteran/' + look : 'field-la2-tough/' + look + (cycle < .5 ? '_stride' : '');
    return paceLA2(item, key, side*1.3, 1, side*.08, cycle);
  }
  for (const name of ['briar_thrall', 'dire_wolf', 'barkskin_treant', 'alpha_dire_wolf', 'elder_briar_witch']) {
    const a = at(name, 0)!, b = at(name, .25)!, mirror = at(name, .25, -1)!;
    expect(a.from).toBeLessThan(-.15);
    expect(a.to).toBeLessThan(a.from);
    expect(at(name, 1)!.dx).toBeCloseTo(a.dx);
    expect(mirror.dx).toBeCloseTo(-b.dx);
    expect(mirror.dy).toBeCloseTo(b.dy);
    expect(Math.abs(b.dx - at(name, .75)!.dx)).toBeGreaterThan(.02);
  }
  expect(at('barkskin_treant', .065)!.dy).toBeGreaterThan(at('barkskin_treant', 0)!.dy);
  expect(at('dire_wolf', .75)!.dx).toBeGreaterThan(at('dire_wolf', .25)!.dx);
  expect(at('briar_thrall', .2, 1, 'tell')).toBeUndefined();
  expect(at('relic_stag', .2)).toBeUndefined();
});

it('keeps the five remaining ground cuts planted and leaves casts and tunnelling alone', () => {
  function walk(name: string, cycle: number, patch: Partial<WorldItem> = {}) {
    const look = 'enemy_la2_' + name;
    const item: WorldItem = {
      kind: 'enemy', look, form: 'helper', id: 1, flags: 0, facing: 1,
      x: 0, y: 0, x2: 0, y2: 0, size: .4, size2: 0, angle: 0, arc: 0, t: 0, value: 0, speed: 1, ...patch,
    };
    return paceLA2(item, 'field-la2-tough/' + look + (cycle < .5 ? '_stride' : ''), 1, 1, 0, cycle);
  }
  for (const name of ['thorn_archer', 'spore_puff', 'bramble_pod', 'coven_hexer', 'root_creeper']) {
    const near = walk(name, .25)!, far = walk(name, .75)!;
    expect(near.from).toBeLessThan(-.15);
    expect(near.to).toBeLessThan(near.from);
    expect(near.dx * far.dx).toBeLessThan(0);
    expect(walk(name, .5 - 1e-6)!.dy).toBeCloseTo(walk(name, .5)!.dy, 4);
  }
  expect(walk('root_creeper', .25, { pose: 'under' })).toBeUndefined();
  expect(walk('thorn_archer', .25, { card: 'Single Bolt, Skirmisher' })).toBeUndefined();
});
