import { expect, it, onTestFinished } from 'vitest';
import { ANY, frameInfo, register, unregister } from '../../src/world/index';
import { greatPainter } from '../../src/world/effects/great';
import { effects, greatFacts, kegFacts } from '../../src/world/effects/index';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { buildModules, ticksOf } from '../../src/sim/index';
import { kitCardNumber } from '../../src/data/index';
import { recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';
import { recoilChart } from '../../src/scenes/level/recoil';
import { KEGS, kegPainter } from '../../src/world/effects/kegs';
import type { WorldPainter, WorldSink } from '../../src/contracts/world';

function forgeSink(now: number) {
  const { sink, parts } = recorder(.026, now);
  const pictures: Parameters<WorldSink['picture']>[] = [];
  sink.picture = (...args) => { pictures.push(args); };
  return { sink, parts, pictures };
}

it('paints the four Warden props and keeps the crucible in step with the longer first tell', () => {
  const props = ['keg_lob', 'keg_roll', 'keg_set'] as const;
  for (const look of props) {
    register('burst', look, ANY, kegPainter(look, frameInfo, kegFacts, false, effects) as WorldPainter);
    onTestFinished(() => unregister('burst', look, ANY));
  }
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
  const seen = new Set<string>();
  for (let i = 0; i < ticksOf(45) && !ring(); i++) {
    s.rider.hp = s.rider.maxHp;
    expect(core.step()).toBe(true);
    if (seen.size === 3 || s.boss?.stage !== 'fight') continue;
    for (const item of scene.list(s, 0)) {
      if (!props.some(look => look === item.look) || item.form === 'shadow' ||
          seen.has(item.look)) continue;
      const { sink, parts, pictures } = forgeSink(s.clock.tick);
      expect(layItem(item, sink, undefined, false, s)).toBe(true);
      const [frame, x, y, w, h, rot, , , , , , , cut] = pictures.at(-1)!;
      const roll = item.look === 'keg_roll';
      expect(frame).toBe('field-la6/enemy_la6_twin_forge_wardens_' + (roll ? 'hammer' : 'cannon'));
      // A missing crop would draw a whole second Warden instead of the metal.
      const mesh = recoilChart(cut!, w, h, rot, .5, .5);
      expect(mesh.indices.length).toBeGreaterThan(0);
      expect(Math.min(...mesh.uvs)).toBeGreaterThan(.4);
      if (roll) {
        expect(x).toBeCloseTo(parts[0]!.x);
        expect(y).toBeCloseTo(parts[0]!.y - 2*item.size*KEGS.rollLift);
        for (let j = 0; j < mesh.positions.length; j += 2)
          expect(Math.hypot(mesh.positions[j]!, mesh.positions[j+1]!)).toBeLessThanOrEqual(item.size);
      } else if (item.look === 'keg_set') {
        expect(pictures[0]!.slice(0, 3)).toEqual(['floor-la6/fissure', item.x, item.y]);
      }
      seen.add(item.look);
    }
  }
  expect(seen).toEqual(new Set(props));
  const h = ring()!;
  const each = ticksOf(kitCardNumber('Bo4', 'Tell', 'time_s'));
  expect(h.liveAt - s.clock.tick).toBeGreaterThan(3 * each);
  if (h.shape.kind !== 'circle') throw new Error('missing crucible circle');
  const pot = () => scene.list(s, 0).find(row => row.look === 'great_barrel');
  for (const [left, lit] of [[2*each+1, 3], [2*each, 2], [each+1, 2], [each, 1], [1, 1]] as const) {
    while (s.clock.tick < h.liveAt - left) expect(core.step()).toBe(true);
    const item = pot()!;
    expect([item.x, item.y, item.size]).toEqual([h.shape.x, h.shape.y, h.shape.r]);
    const { sink, parts, pictures } = forgeSink(s.clock.tick);
    layItem(item, sink, undefined, false, s);
    expect(pictures[0]!.slice(0, 3)).toEqual(['props-la6/small', item.x, item.y]);
    expect(parts.filter(p => p.shape === 'box' && p.colour === 0xffedac), `${left} ticks left`).toHaveLength(lit);
  }
  expect(core.step()).toBe(true);
  expect(pot()).toBeUndefined();
});
