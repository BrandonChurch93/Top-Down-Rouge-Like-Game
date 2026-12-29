import { expect, it, onTestFinished } from 'vitest';
import { ANY, frameInfo, register, unregister } from '../../src/world/index';
import { greatPainter } from '../../src/world/effects/great';
import { effects, greatFacts } from '../../src/world/effects/index';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { buildModules, ticksOf } from '../../src/sim/index';
import { kitCardNumber } from '../../src/data/index';
import { recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it('keeps the Dread Wardens’ crucible in step with the floor fuses through the longer first tell', () => {
  register('burst', 'great_barrel', ANY, greatPainter('great_barrel', frameInfo, greatFacts, effects));
  onTestFinished(() => unregister('burst', 'great_barrel', ANY));
  const scene = new SceneModel();
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire() {} } };
  });
  core.rideAt('LA6.7');
  const s = core.state()!;
  s.clock.wave = ticksOf(core.data.level('LA6.7').fights[0]!.atS) - 1;
  core.onStep = (state, events) => scene.tick(state, events);
  const ring = () => s.hazards.find(h => h.owner === 'boss' && h.mark?.kind === 'fuse');
  for (let i = 0; i < ticksOf(45) && !ring(); i++) {
    s.rider.hp = s.rider.maxHp;
    expect(core.step()).toBe(true);
  }
  const h = ring()!;
  const each = ticksOf(kitCardNumber('Bo4', 'Tell', 'time_s'));
  expect(h.liveAt - s.clock.tick).toBeGreaterThan(3 * each);
  if (h.shape.kind !== 'circle') throw new Error('missing crucible circle');
  const pot = () => scene.list(s, 0).find(row => row.look === 'great_barrel');
  for (const [left, lit] of [[2*each+1, 3], [2*each, 2], [each+1, 2], [each, 1], [1, 1]] as const) {
    while (s.clock.tick < h.liveAt - left) expect(core.step()).toBe(true);
    const item = pot()!;
    expect([item.x, item.y, item.size]).toEqual([h.shape.x, h.shape.y, h.shape.r]);
    const { sink, parts } = recorder(.026, s.clock.tick);
    layItem(item, sink, undefined, false, s);
    expect(parts.filter(p => p.shape === 'box' && p.colour === 0xffedac), `${left} ticks left`).toHaveLength(lit);
  }
  expect(core.step()).toBe(true);
  expect(pot()).toBeUndefined();
});
