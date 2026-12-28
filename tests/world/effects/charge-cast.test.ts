import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { weapons } from '../../../src/sim/weapons/index';
import { lanceThrust } from '../../../src/world/effects/starters';
import { CHARGE_LOOK, CHARGE_SHIELD, unbrokenBlock, unbrokenLance, unbrokenWave } from '../../../src/world/effects/unbroken';
import { fusionRow, still, weaponFixture } from '../../sim/weapons/helper';

it('rides diagonally through the full damaging lance and shield break; only an earned block follows the rider', () => {
  const row = fusionRow(CHARGE_LOOK);
  const fx = weaponFixture(CHARGE_LOOK, row.rank, row.form, { modules: { rider } });
  const { state, ctx } = fx;
  const model = new SceneModel();
  const book = () => ({ wL: 2, hL: 2, ax: 0.5, ay: 0.5 });
  const settings = () => ({ brightness: 1, blood: false });
  const thrust = unbrokenLance(lanceThrust(book, settings, 1));
  const wave = unbrokenWave(book, settings, 1, 0.1);
  const shield = unbrokenBlock(book, settings, 1, 1);
  const draws: Parameters<WorldSink['picture']>[] = [];
  const sink = { picture: (...args: Parameters<WorldSink['picture']>) => draws.push(args) } as unknown as WorldSink;
  const foe = still(fx, 1, -1);
  foe.body = 'enemy_la1_boar_raider';
  model.tick(state, []);
  let lane = false, ring = false, block = -1, moved = false, armed = false;
  let firstX = 0;
  for (let tick = 1; tick <= ctx.ticks(3); tick++) {
    state.clock.tick++;
    rider.steer(state, ctx, { type: 'steer', tick: state.run.gateTick, x: STEER_GRID, y: -STEER_GRID });
    rider.move(state, ctx);
    const { pos } = state.rider;
    foe.pos = { x: pos.x + 1, y: pos.y - 1 };
    weapons.fire(state, ctx);
    if (block < 0 && weapons.block?.(state, ctx, { class: 'Hit', raw: 1, attack: 'contact', from: foe.id, contact: true })) {
      block = state.clock.tick;
    }
    model.tick(state, ctx.takeEvents());
    const list = model.list(state, 0);
    const knight = list.filter(i => i.kind === 'rider').at(-1)!;
    const shapes = list.filter(i => i.kind === 'shape' && i.look === CHARGE_LOOK && i.endAt === undefined);
    expect(shapes.some(i => i.state === 'block') && block < 0).toBe(false);
    if (block === state.clock.tick) expect(shapes.some(i => i.state === 'block')).toBe(true);
    for (const i of shapes) {
      draws.length = 0;
      if (i.shape === 'capsule') {
        thrust(i, sink);
        if (i.state === 'armed' || i.state === 'tell') {
          if (i.state === 'armed') armed = true;
          expect(draws).toHaveLength(0);
          continue;
        }
        const tip = draws.find(d => d[0].endsWith('/thrust-tip'))!;
        expect(tip[5]).toBeCloseTo(-Math.PI / 4);
        expect(tip[1]).toBeCloseTo(i.x2 + i.size * Math.SQRT1_2);
        expect(tip[2]).toBeCloseTo(i.y2 - i.size * Math.SQRT1_2);
        lane ||= i.t === 0;
      } else if (i.shape === 'circle' && i.state !== 'tell') {
        wave(i, sink);
        expect(draws[0]![3]).toBeCloseTo(2 * i.size);
        for (const draw of draws) {
          expect(draw[1]).toBeCloseTo(knight.x);
          expect(draw[2]).toBeCloseTo(knight.y);
        }
        ring ||= i.t === 0;
      } else if (i.state === 'block') {
        shield(i, sink);
        const flash = draws.at(-1)!;
        expect(i.stateSince).toBe(block);
        expect(flash[1]).toBeCloseTo(knight.x);
        expect(flash[2]).toBeCloseTo(knight.y - CHARGE_SHIELD.lift);
        expect(flash[5]).toBeCloseTo(-Math.PI / 4 - CHARGE_SHIELD.crescentAt * Math.PI * 2);
        if (state.clock.tick === block) { expect(i.t).toBe(0); firstX = flash[1]; }
        else moved ||= flash[1] > firstX;
      }
    }
    if (lane && ring && moved && armed) break;
  }
  expect({ lane, ring, moved, armed }).toEqual({ lane: true, ring: true, moved: true, armed: true });
  expect(fx.hits.map(h => h.kind)).toEqual(expect.arrayContaining(['direct', 'area']));
});
