import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { rails } from '../../../src/sim/boss/runner-la8';
import { at, rideTo, roleFixture, tick } from './role-helpers';

it.each([8, 1])('passes only live regional Cart Fishtail contact to the scene in LA%i', land => {
  const f = roleFixture(frame => runner(frame, [rails()]), 'Runner', true, land);
  f.fight.role = 'boss';
  f.answer = () => true;
  const scene = new SceneModel();
  let locked: number | undefined;
  let struck = false;
  for (let i = 0; i < f.ctx.ticks(f.data.number('level_length_s')); i++) {
    const rear = runnerOwn(f.fight).head + Math.PI;
    rideTo(f, at(f.body.pos, rear, f.body.hurtRadius + f.kit.cart.withinL / 2));
    tick(f);
    scene.tick(f.state, []);
    const h = f.state.hazards.find(h => h.ownerId === f.body.id && h.attack === 'Cart Fishtail');
    if (!h) continue;
    expect(h.card).toBe('R4');
    if (h.shape.kind !== 'sector') throw new Error('Cart Fishtail lost its rear sector');
    const rows = scene.list(f.state, 0);
    const mark = rows.find(row => row.kind === 'hazard' && row.id === h.id);
    if (h.phase === 'spent') {
      expect(struck).toBe(true);
      expect(mark).toBeUndefined();
      return;
    }
    if (locked === undefined) {
      expect(h.phase).toBe('tell');
      locked = h.shape.dir;
      expect(Math.cos(locked - rear)).toBeCloseTo(1, 8);
    }
    expect(mark).toMatchObject({ card: 'R4', form: h.phase, angle: locked, arc: h.shape.halfAngle });
    const live = h.phase === 'live' && h.seen !== 'spent';
    expect(mark!.swingLand).toBe(live && land === 8 ? 'LA8' : undefined);
    if (live) struck = true;
  }
  throw new Error('Strong Runner never completed Cart Fishtail');
}, 30_000);
