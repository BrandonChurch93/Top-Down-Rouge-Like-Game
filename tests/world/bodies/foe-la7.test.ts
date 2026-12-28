import { expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { isSummon } from '../../../src/sim/enemies/summoner';
import { meleeBendLA7 } from '../../../src/world/bodies/melee-la7';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { item, recorder } from '../marks/raster';

it('loads the sickle and cuts upward on the first Hook raised by a helper Ring-Weaver', () => {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.meta.level = { ...bed.state.meta.level, land: 7, level: 10 };
  const { x, y } = bed.state.rider.pos;
  const weaver = bed.put(bodyId(bed.data, 'LA7', 'Ring-Weaver'), 'helper', { x: x + 5, y });
  const first = () => bed.state.enemies.find(e => isSummon(e) && e.act?.state === 'tell');
  for (let i = 0; i < bed.ctx.ticks(12) && !first(); i++) bed.step();
  const child = first()!;
  expect(child?.ai['summon']).toMatchObject({ by: weaver.id });
  expect([child.body, child.form, child.act!.card]).toEqual(['enemy_la7_redcap_cutthroat', 'helper', 'Hook, Swarmer']);
  const bend = () => {
    const act = child.act!;
    const body = item('enemy', { look: child.body, form: child.form, state: act.state, card: act.card,
      angle: Math.atan2(act.dir.y, act.dir.x), stateSince: act.since, until: act.until });
    const key = (child.tougher ? 'field-la7-tough/' : 'field-la7/') + child.body + '_' + act.state;
    return meleeBendLA7(body, recorder(0, bed.state.clock.tick).sink, key, 0, 0, -.9, 1, 0);
  };
  const tell = child.act!;
  bed.step(tell.until - bed.state.clock.tick - 1);
  const load = bend();
  expect(load).toBeDefined();
  expect(load!.dx * tell.dir.x + load!.dy * tell.dir.y).toBeLessThan(0);
  bed.step();
  expect(child.act!.state).toBe('strike');
  const low = bend()!;
  bed.step(child.act!.until - bed.state.clock.tick - 1);
  expect(bend()!.dy).toBeLessThan(low.dy - .1);
});
