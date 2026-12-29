import { expect, it } from 'vitest';
import { levels } from '../../../src/data';
import { SceneModel } from '../../../src/scenes/level/model';
import { rider } from '../../../src/sim/rider';
import { steerTo } from '../../sim/boss/can-do-ride';
import { at, bossFixture, enter, own, rideTo, tickWithWall, until } from '../../sim/boss/helpers';

it('keeps the Snow Stalker aimed along lane two when the scene starts on the last crouch tick', () => {
  const f = bossFixture({ level: 'LA5.2', rider: true });
  const level = levels.find(l => l.number === 5)!.levels.find(l => l.level === 2)!;
  const wolf = enter(f, level.fights.findIndex(x => x.giantOf?.[0] === 'Pack Flanker'));
  const { state, ctx } = f, ring = state.boss!.ring!;
  until(f, () => {
    const o = own(f);
    if (o.attack === 'pounce' && o.phase === 'tell') return true;
    if (o.phase === 'approach' || o.phase === 'rest')
      rideTo(f, at(wolf.pos, Math.atan2(ring.y-wolf.pos.y, ring.x-wolf.pos.x), 2.6));
    return false;
  }, 'G2 tell');

  // Cut across lane one, then double back once lane two has locked.
  const first = own(f).face;
  for (let i = 0; i < ctx.ticks(3); i++) {
    const o = own(f);
    if (o.phase === 'crouch' && o.run === 1 && o.until === state.clock.tick + 1) break;
    const angle = first + (o.chain.length < 2 ? 2.4 : .5);
    for (const input of steerTo(Math.cos(angle), Math.sin(angle)))
      if (input.type === 'steer') rider.steer(state, ctx, { ...input, tick: state.run.gateTick });
    tickWithWall(f);
  }
  expect(own(f)).toMatchObject({ phase: 'crouch', run: 1 });
  expect(state.rider.pos.x).toBeLessThan(wolf.pos.x);
  expect(wolf.act!.dir.x).toBeGreaterThan(0);
  const scene = new SceneModel();
  for (let i = 0; i < ctx.ticks(1) && own(f).run === 1; i++) {
    scene.tick(state, []);
    expect(scene.list(state, 1).find(i => i.kind === 'enemy' && i.id === wolf.id)?.facing).toBe(1);
    tickWithWall(f);
  }
  expect(own(f).run).toBe(2);
});
