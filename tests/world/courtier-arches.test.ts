import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { kitCardNumber } from '../../src/data/index';
import { addHazard } from '../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../src/sim/boss/marksman';
import { archesOf, followHerThrough } from '../../src/sim/boss/marksman-la7';
import { rider } from '../../src/sim/rider/index';
import { field } from '../../src/sim/field/index';
import { courtierArches, courtierArchesOf } from '../../src/world/courtier-arches';
import { rideTo, roleFixture, tick, ticks, until } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';
import { ANY, register, unregister } from '../../src/world/index';

it('keeps the accepted landing print above the Courtier without lifting the vine arch', () => {
  const { f, read } = standing(false);
  const row = read()!;
  register('warning', row.look, ANY, courtierArches);
  try {
    const scene = new SceneModel();
    const items = scene.list(f.state, 1);
    const boss = items.findIndex(i => i.kind === 'enemy' && i.id === f.body.id);
    const ground = items.findIndex(i => i.look === row.look && !i.form);
    const print = items.findIndex(i => i.look === row.look && i.form === 'hoof');
    expect(ground).toBeGreaterThanOrEqual(0);
    expect(ground).toBeLessThan(boss);
    expect(print).toBeGreaterThan(boss);
    expect(print).toBeLessThan(items.findIndex(i => i.kind === 'rider' && !i.form));
    const { sink, parts } = recorder();
    courtierArches(asWorldItem(items[print]!), sink);
    const exit = row.path[0]!;
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.every(p => Math.hypot(p.x - exit.x, p.y - exit.y) < row.size)).toBe(true);
    f.state.field.bounds = { x0: row.x-.75, x1: row.x+.75, y0: row.y-.75, y1: row.y+.75 };
    expect(scene.list(f.state, 1).some(i => i.look === row.look && i.form === 'hoof')).toBe(false);
  } finally {
    unregister('warning', row.look, ANY);
  }
});

function standing(strong: boolean) {
  const f = roleFixture(frame => marksman(frame, [followHerThrough()]), 'Marksman', strong, 7);
  Object.assign(f.ctx.modules, { rider, field });
  const read = () => courtierArchesOf(f.state, f.fight);
  const scene = new SceneModel();
  const paint = () => {
    const { sink, parts } = recorder();
    const row = read()!;
    const items = scene.list(f.state, 1);
    expect(items.some(it => it.kind === 'enemy' && it.id === f.body.id)).toBe(row.state !== 'travels');
    const actual = archesOf(f.state, f.ctx, f.fight, f.body)!;
    expect([row.x, row.y, row.x2, row.y2]).toEqual([actual.near.x, actual.near.y, actual.far.x, actual.far.y]);
    expect(row.path).toEqual(actual.exit ? [actual.exit] : []);
    expect(row.until).toBe(actual.until);
    courtierArches(item('warning', row), sink);
    expect(parts.some(p => p.x === row.x - row.size)).toBe(true);
    expect(parts.some(p => p.x === row.x2 + row.size)).toBe(true);
    return parts.filter(p => p.shape === 'diamond').length;
  };
  expect(read()).toBeNull();
  until(f, () => marksmanOwn(f.fight).phase === 'rest', 'first rest');
  const { x, y } = f.fight.ring!;
  const her = f.body.pos;
  const t = kitCardNumber('M3', 'When', 'within_L') / (2 * Math.hypot(x-her.x,y-her.y));
  rideTo(f, { x: her.x+(x-her.x)*t, y: her.y+(y-her.y)*t });
  tick(f);
  expect(read()?.state).toBe('grows');
  expect(paint()).toBe(0);
  rideTo(f, { x, y });
  until(f, () => read()?.state === 'travels', 'Courtier travels');
  expect(paint()).toBe(0);
  until(f, () => read()?.state === 'stands', 'mouth opens');
  expect(paint()).toBe(4);
  return { f, read, paint };
}

it('the lit mouth carries to the shown hoof, keeps its destination and then wilts', () => {
  const { f, read, paint } = standing(false);
  const near = read()!;
  rideTo(f, { x: near.x, y: near.y });
  tick(f);
  const pass = read()!;
  expect(pass.state).toBe('passes');
  expect(f.state.rider.carry?.to).toEqual(near.path[0]);
  expect(pass.path).toEqual(near.path);
  expect(pass.until).toBe(f.state.rider.carry?.at);
  expect(paint()).toBe(0);
  ticks(f, pass.until - f.state.clock.tick);
  expect(read()?.state).toBe('wilts');
  expect(read()?.path).toEqual([]);
  expect(paint()).toBe(0);
  ticks(f, read()!.until - f.state.clock.tick);
  expect(read()).toBeNull();
});

it('the unused Dread crossing extinguishes its flowers on the exact closing tick', () => {
  const { f, read, paint } = standing(true);
  ticks(f, read()!.until - f.state.clock.tick - 1);
  expect(paint()).toBe(4);
  tick(f);
  expect(read()?.state).toBe('wilts');
  expect(paint()).toBe(0);
  expect(f.state.rider.carry).toBeUndefined();
});

it('a blocked destination leaves no false landing print or lit invitation', () => {
  const { f, read, paint } = standing(false);
  const near = read()!;
  // No point on the far side will fit inside these walls.
  f.state.field.bounds = { x0: near.x-.75, x1: near.x+.75, y0: near.y-.75, y1: near.y+.75 };
  expect(read()?.path).toEqual([]);
  expect(paint()).toBe(0);
  rideTo(f, { x: near.x, y: near.y });
  tick(f);
  expect(read()?.state).toBe('wilts');
  expect(f.state.rider.carry).toBeUndefined();
});

it('extinguishes the invitation when a warning covers the landing before entry', () => {
  const { f, read, paint } = standing(false);
  const near = read()!, exit = near.path[0]!;
  const thorn = f.state.hazards.find(h => h.phase === 'live' && h.effect === undefined)!;
  expect(thorn).toBeDefined();
  addHazard(f.state, {
    ...thorn, phase: 'tell', liveAt: f.state.clock.tick + 2,
    shape: { kind: 'circle', x: exit.x, y: exit.y, r: .25 },
  });
  expect(read()?.path).toEqual([]);
  expect(paint()).toBe(0);
  rideTo(f, { x: near.x, y: near.y });
  tick(f);
  expect(read()?.state).toBe('wilts');
  expect(f.state.rider.carry).toBeUndefined();
});
