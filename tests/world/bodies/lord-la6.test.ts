import { expect, it } from 'vitest';
import { lordBendLA6 } from '../../../src/world/bodies/lord-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from '../marks/raster';

it('recoils between the real Hung Chain disk and reverse fan, then sweeps to the back edge', () => {
  const f = lordFixture({ land: 6, rider: false });
  const body = enter(f);
  toPhase(f, 2);
  const look = 'enemy_la6_the_ashen_monarch';
  function bend(flags = 0, suffix = '_phase2', width = 508) {
    const act = body.act!;
    const actor = item('enemy', { look, picture: 2, flags, state: act.state, card: act.card,
      stateSince: act.since, until: act.until });
    return lordBendLA6(actor, recorder(0, f.state.clock.tick).sink,
      'field-la6/' + look + suffix + '_' + act.state, 0, 0, width, 264, 0);
  }
  untilStep(f, 'strike', 'A6');
  expect(bend(FLAG.reduceMotion)).toBeUndefined();
  expect(bend(0, '_phase3')).toBeUndefined();
  const beats = new Set<string>();
  let last = Infinity;
  while (body.act!.state === 'strike') {
    const live = hazards(f).find(h => h.phase === 'live');
    const b = bend()!;
    if (!live) {
      beats.add('gap');
      expect(b.dy).toBeLessThan(0);
    } else if (live.own['part'] === 'disk') {
      beats.add('disk');
      expect(b.dy).toBeGreaterThan(0);
    } else {
      beats.add('fan');
      expect(b.dx).toBeLessThan(last);
      expect(bend(0, '_phase2', -508)!.dx).toBe(-b.dx);
      last = b.dx;
    }
    tick(f);
  }
  expect([...beats]).toEqual(['disk', 'gap', 'fan']);
  expect(last).toBeLessThan(0);
  expect(bend()).toBeUndefined();
});
