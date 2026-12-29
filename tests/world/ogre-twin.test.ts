import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { hazard } from '../../src/world/marks/paint';
import { bossBody, bossFixture, enter, own, rideTo, tick, until } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

it.each([1, 2])('points down each Dread Ogre lane until run %i hits the wall', runs => {
  const f = bossFixture({ level: 'LA1.5' });
  enter(f, f.data.level('LA1.5').fights.findIndex(q => q.row.role === 'Breaker' && q.row.strongerForm));
  const scene = new SceneModel(), { state } = f;
  const ring = state.boss!.ring!;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'quake' &&
    own(f).until - state.clock.tick === 1, 'last rest before Twin Charge');
  const body = bossBody(f);
  const half = f.data.number('breaker.charge.length_L') / 2;
  body.pos = { x: ring.x - (runs === 1 ? 1 : half), y: ring.y };
  body.prev = { ...body.pos };
  rideTo(f, { x: ring.x, y: ring.y });
  tick(f);
  const lane = () => {
    scene.tick(state, []);
    return scene.list(state, 1).find(q => q.kind === 'hazard' && q.card === 'B4' && q.form === 'tell');
  };
  for (let run = 0; run < runs; run++) {
    expect(own(f).run).toBe(run);
    const mark = lane()!;
    const { sink, parts } = recorder(.01, state.clock.tick);
    hazard(asWorldItem(mark), sink);
    const ordinary = recorder(.01, state.clock.tick);
    hazard({ ...asWorldItem(mark), card: 'B1', rushLand: 'LA1' }, ordinary.sink);
    expect(parts).toEqual(ordinary.parts);
    if (!run && runs === 2) rideTo(f, { x: ring.x + half, y: ring.y + 3 });
    until(f, () => own(f).phase === 'strike', 'charge');
    until(f, () => own(f).phase !== 'strike', 'end of run');
  }
  expect(own(f).phase).toBe('wallStun');
  expect(lane()).toBeUndefined();
});
