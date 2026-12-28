import { expect, it } from 'vitest';
import { behaviourAttackNumber } from '../../src/data/index';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import type { DrawItem } from '../../src/scenes/level/kinds';
import { ticksOf } from '../../src/sim/contract/index';
import { enemies } from '../../src/sim/enemies/index';
import { bodyId } from '../../src/sim/enemies/bodies';
import { register, unregister } from '../../src/world/index';
import { broodBirth } from '../../src/world/brood-birth';
import { recorder } from '../scenes/level/run';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';

it('a Bramble Pod leaves harmless spawn circles, then rising seeds with no touch during ChildGrace', () => {
  const bed = makeBed(1, VIEW_OF_ONE, 'LA2.3');
  const { state, ctx } = bed;
  const pod = bed.put(bodyId(ctx.data, 'LA2', 'Bramble Pod'), 'regular', { x: state.rider.pos.x + 3, y: state.rider.pos.y });
  const model = new SceneModel();
  const list = () => {
    model.tick(state, bed.events.splice(0));
    return model.list(state, 0.5);
  };
  const paint = (item: DrawItem) => {
    const rec = recorder();
    register(item.kind, item.look, item.form, (i, s) => { expect(broodBirth(i, s, state)).toBe(true); });
    try {
      expect(layItem(item, rec.sink, undefined, false, state)).toBe(true);
    } finally {
      unregister(item.kind, item.look, item.form);
    }
    return rec.parts;
  };
  bed.step();
  const parent = list().find(o => o.kind === 'enemy' && o.id === pod.id)!;
  expect(broodBirth(parent, recorder().sink, state)).toBe(false);
  enemies.kill(state, ctx, pod.id, null);
  bed.step();
  const tells = state.hazards.filter(h => h.own['hand'] === 'splitter.birth');
  expect(tells).toHaveLength(3);
  const warnings = list().filter(o => o.kind === 'warning' && tells.some(h => h.id === o.id));
  expect(warnings).toHaveLength(tells.length);
  const points = warnings.map(o => ({ x: o.x, y: o.y }));
  for (const h of tells) {
    expect(h).toMatchObject({ effect: 'none', raw: 0, phase: 'tell', endAt: h.liveAt });
    const mark = warnings.find(o => o.id === h.id)!;
    expect(paint(mark).length).toBeGreaterThan(1);
  }
  const extent = (mark: DrawItem) => Math.max(...paint(mark).map(p => Math.hypot(p.x - mark.x, p.y - mark.y)));
  const outer = warnings.map(extent);
  bed.step(tells[0]!.liveAt - state.clock.tick - 1);
  const last = list().filter(o => o.kind === 'warning' && tells.some(h => h.id === o.id));
  expect(last).toHaveLength(3);
  last.forEach((o, i) => expect(extent(o)).toBeLessThan(outer[i]!));
  bed.step();
  const children = state.enemies.filter(e => e.parent === pod.id);
  expect(children).toHaveLength(3);
  const seeds = () => list().filter(o => o.kind === 'enemy' && children.some(e => e.id === o.id));
  const born = seeds();
  expect(born.map(o => ({ x: o.x, y: o.y }))).toEqual(expect.arrayContaining(points));
  const height = (o: DrawItem) => Math.max(...paint(o).map(p => p.sy));
  const low = born.map(height);
  const harmless = () => expect(children.every(e => !e.contact)).toBe(true);
  harmless();
  const rise = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'rise_s'));
  const grace = ticksOf(behaviourAttackNumber('Split, Splitter on death', 'childGrace_s'));
  bed.step(rise, harmless);
  const standing = seeds();
  expect(standing).toHaveLength(3);
  standing.forEach((o, i) => expect(height(o)).toBeGreaterThan(low[i]!));
  bed.step(grace - rise - 1, harmless);
  bed.step();
  expect(children.every(e => e.contact && e.contactClass === 'Graze')).toBe(true);
});
