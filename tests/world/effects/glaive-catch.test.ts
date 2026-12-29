import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { weapons } from '../../../src/sim/weapons/index';
import { GLAIVE_CUT, GLAIVE_FRAME, GLAIVE_LOOK } from '../../../src/world/effects/glaive';
import { weaponLines } from '../../../src/world/effects/index';
import { still, weaponFixture } from '../../sim/weapons/helper';

it('carries one diagonal Rime blade across windup, release, flight and the moving catch', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = weaponLines(key => frames[key] ?? null).find(line => line.look === GLAIVE_LOOK)!.painter;
  const fx = weaponFixture(GLAIVE_LOOK, 1);
  const { state, ctx } = fx;
  const scene = new SceneModel();
  const foe = still(fx, 2, -2);
  foe.body = 'enemy_la5_glacial_ram';
  const rider = state.rider;
  const origin = rider.pos.x;
  let preview = false, released = false, outbound = false, caught = false;
  for (let i = 0; i < ctx.ticks(2) && !caught; i++, state.clock.tick++) {
    rider.prev = { ...rider.pos };
    rider.pos.x -= .035;
    weapons.fire(state, ctx);
    const events = ctx.takeEvents();
    scene.tick(state, events);
    caught = events.some(e => e.type === 'weaponFired' && e.beat === 'catch');
    const flight = state.shapes.find(s => s.weapon === GLAIVE_LOOK);
    const launch = flight?.from === state.clock.tick;
    const alpha = launch ? 0 : 1;
    const rows = scene.list(state, alpha);
    const blades = rows.filter(q => q.kind === 'shape' && q.look === GLAIVE_LOOK);
    expect(blades).toHaveLength(1);
    const blade = blades[0]!;
    const pictures: Parameters<WorldSink['picture']>[] = [];
    paint(blade, { now: state.clock.tick + alpha, add() {}, picture(...args) { pictures.push(args); } });
    expect(pictures.filter(p => p[0] === GLAIVE_FRAME)).toHaveLength(1);
    const [, x, y, , , rotation] = pictures.find(p => p[0] === GLAIVE_FRAME)!;
    const seat = rows.find(q => q.kind === 'rider')!;
    if (caught) {
      expect(blade.state).toBe('catch');
      expect(seat.x).toBeLessThan(origin - .5);
      expect(Math.abs(x - seat.x)).toBeLessThan(.4);
      expect(y).toBeLessThan(seat.y - .5);
    } else if (!flight || launch) {
      const bearing = Math.atan2(foe.pos.y - rider.pos.y, foe.pos.x - rider.pos.x);
      expect(rotation + GLAIVE_CUT.ownRad).toBeCloseTo(bearing);
      if (launch) {
        expect(blade.x).toBeCloseTo(seat.x);
        expect(blade.y).toBeCloseTo(seat.y);
        released = true;
      }
      else preview = true;
    } else if (x > origin + 1 && y < seat.y - 1) outbound = true;
  }
  expect({ preview, released, outbound, caught }).toEqual({ preview: true, released: true, outbound: true, caught: true });
});
