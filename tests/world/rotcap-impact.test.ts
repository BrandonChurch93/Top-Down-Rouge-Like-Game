import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bombardierOwn } from '../../src/sim/boss/bombardier';
import { buildModules, createSim, STEER_GRID } from '../../src/sim/index';
import { ANY, register, unregister } from '../../src/world/index';
import { kegFacts } from '../../src/world/effects/index';
import { kegPainter } from '../../src/world/effects/kegs';
import { frameInfo, hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la2/pack.json';
import { fightOf } from '../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('keeps only the final Rotcap rim between a landed hit and the cloud taking over', () => {
  const where = fightOf('Bombardier', false, 2), seed = BED_SEEDS[0];
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const { state, ctx } = sim, bed = new EveryTickRider(seed), scene = new SceneModel();
  state.fightsDone = row.fights.map((_, i) => i).filter(i => i < where.fight);
  state.clock.wave = ctx.ticks(row.fights[where.fight]!.atS) - 1;
  const land = pack as unknown as PackJson;
  hold(land);
  register('burst', 'keg_blast', ANY, kegPainter('keg_blast', frameInfo, kegFacts));
  try {
    let pending = false, checkedResume = false;
    for (let i = 0; i < ctx.ticks(20); i++) {
      const fight = state.boss;
      const loop = fight?.own['bombardier'] ? bombardierOwn(fight) : undefined;
      // Ride out through the first two locks, then take the third lob.
      const x = loop?.attack === 'lob' && loop.lob.thrown < 3 ? -STEER_GRID : 0;
      const { events } = sim.step(state.run.overlay ? bed.inputs(state) : [{ type: 'steer', x, y: 0 }]);
      scene.tick(state, events);
      const last = loop?.blasts.find(b => b.attack === 'lob' && b.nth === 2);
      if (!last?.lit && !pending) continue;
      const items = scene.list(state, 1);
      if (last && events.some(e => e.type === 'riderHit' && e.attack === 'Keg Lob')) pending = true;
      const striped: number[] = [];
      for (const item of items) {
        if (item.kind !== 'burst' || item.look !== 'keg_blast') continue;
        const { sink, parts } = recorder(.02, state.clock.tick);
        layItem(item, sink, undefined, false, state);
        if (parts.some(p => p.shape === 'box' && p.colour === 0xffefcd)) striped.push(item.id);
      }
      expect(striped).toEqual(pending && last ? [last.id] : []);
      if (pending && last && fight && state.clock.tick === last.endAt - 1) {
        // A fresh scene has neither the spent hazard nor the earlier strike event.
        const resumed = new SceneModel();
        resumed.tick(state, []);
        const burst = resumed.list(state, 1).find(q => q.look === 'keg_blast' && q.id === last.id);
        expect(burst).toBeDefined();
        const { sink, parts } = recorder(.02, state.clock.tick);
        layItem(burst!, sink, undefined, false, state);
        expect(parts.some(p => p.colour === 0xffefcd)).toBe(true);
        // A kill before cloud takeover must not turn the pod into a generic keg.
        const cleared = { ...state, boss: null };
        resumed.tick(cleared, [{ type: 'bossKilled', tick: state.clock.tick,
          fight: fight.fight, card: fight.card, last: false }]);
        expect(resumed.list(cleared, 1).some(q => q.look === 'keg_blast')).toBe(false);
        checkedResume = true;
      }
      if (!last) {
        expect(checkedResume).toBe(true);
        expect(items.some(q => q.backdraftBloom === 'cloud' && q.form === 'live')).toBe(true);
        return;
      }
    }
    throw Error('No direct hit followed by Backdraft Bloom');
  } finally {
    unregister('burst', 'keg_blast', ANY);
    drop(land);
  }
});
