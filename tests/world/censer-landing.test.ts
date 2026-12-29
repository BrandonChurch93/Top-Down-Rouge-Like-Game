import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { snagTheChain } from '../../src/sim/boss/bombardier-la8';
import { register, unregister } from '../../src/world/index';
import { haulChain } from '../../src/world/effects/haulchain';
import { rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';

it('keeps Bo2 on the landing and live haul, never carrying a cancelled roll into impact', () => {
  for (const look of ['keg_roll', 'keg_chain']) register('burst', look, '', () => {});
  try {
    for (const outcome of ['haul', 'interrupt', 'snag']) {
      const f = roleFixture(frame => bombardier(frame, [snagTheChain()]), 'Bombardier', false, 8);
      const own = bombardierOwn(f.fight);
      const { state } = f;
      until(f, () => {
        if (own.roll.length > 0) return true;
        rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
        return false;
      }, 'Censer Bowl');
      const lane = own.roll;
      const model = new SceneModel();
      const off = { x: (lane.x0+lane.x1)/2 - (lane.y1-lane.y0)/lane.length,
        y: (lane.y0+lane.y1)/2 + (lane.x1-lane.x0)/lane.length };
      const step = () => { rideTo(f, off); tick(f); model.tick(state, []); };
      const rolls = (scene = model) => scene.list(state, 1).filter(i => i.look === 'keg_roll');
      const catchable = () => {
        const chain = model.list(state, 1).find(i => i.look === 'keg_chain');
        let gold = false;
        if (chain) haulChain()(chain, {
          picture() {}, add(_shape, _x, _y, _w, _h, _a, colour) { if (colour === 0xffd684) gold = true; },
        });
        return gold;
      };
      while (state.clock.tick < lane.endAt - 1) step();
      expect(rolls()).toMatchObject([{ form: 'censer-out' }]);
      const rollingId = lane.id;
      if (outcome === 'interrupt') f.role.rest(state, f.ctx, f.fight, f.body, 1);
      step();
      if (outcome === 'interrupt') {
        expect(rolls()).toHaveLength(0);
        expect(model.list(state, 1).find(i => i.id === f.body.id && i.kind === 'enemy')?.censerOut).toBe(false);
        continue;
      }
      expect(rolls()).toMatchObject([{ id: rollingId, x: lane.x1, y: lane.y1 }]);
      expect(rolls(new SceneModel())).toMatchObject([{ form: 'censer-out', x: lane.x1, y: lane.y1 }]);
      step();
      expect(rolls()).toMatchObject([{ form: 'censer-haul' }]);
      const haul = state.hazards.find(h => h.attack === snagTheChain().name)!;
      while (state.clock.tick < haul.liveAt - 2) step();
      expect(catchable()).toBe(true);
      expect(rolls()[0]!.flown).toBe(0);
      if (outcome === 'snag') {
        off.x = lane.x0 + lane.x1 - off.x;
        off.y = lane.y0 + lane.y1 - off.y;
        step();
        expect(haul.phase).toBe('spent');
        expect(rolls()).toHaveLength(0);
        // The pitch retains only the dark links up to the crossing.
        expect(catchable()).toBe(false);
        const caught = model.list(state, 1).find(i => i.look === 'keg_chain')!;
        expect(Math.hypot(caught.x - caught.x2, caught.y - caught.y2)).toBeCloseTo(lane.length / 2);
        for (let i = 0; i < f.ctx.ticks(.18); i++) step();
        expect(model.list(state, 1).some(i => i.look === 'keg_chain')).toBe(false);
        continue;
      }
      step();
      step();
      expect(haul.phase).toBe('live');
      expect(catchable()).toBe(false);
      expect(rolls()[0]!.flown).toBeCloseTo(lane.length / (haul.endAt - haul.liveAt));
      while (state.clock.tick < haul.endAt - 1) step();
      expect(rolls()[0]!.x).toBeCloseTo(lane.x0);
      expect(rolls()[0]!.y).toBeCloseTo(lane.y0);
      step();
      expect(rolls()).toHaveLength(0);
    }
  } finally {
    for (const look of ['keg_roll', 'keg_chain']) unregister('burst', look, '');
  }
});
