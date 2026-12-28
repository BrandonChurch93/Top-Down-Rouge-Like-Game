import { expect, it } from 'vitest';
import { kitNumber } from '../../../src/data/index';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { crossfire } from '../../../src/sim/boss/bombardier-la6';
import { releaseBendLA6 } from '../../../src/world/bodies/release-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { roleFixture, tick, untilPhase } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it('kicks the Cannon on each accepted Lob, not on its ring bursts or a withheld shell', () => {
  const f = roleFixture(frame => bombardier(frame, [crossfire()]), 'Bombardier', false, 6);
  const own = bombardierOwn(f.fight);
  const look = 'enemy_la6_twin_forge_wardens';
  function bend(lobThrown = own.lob.thrown, flags = 0) {
    const actor = item('enemy', { form: 'boss', look, state: own.phase, card: own.card,
      stateSince: own.from, until: own.until, flags });
    const key = 'field-la6/' + look + '_cannon_' + own.phase;
    return releaseBendLA6({ ...actor, lobThrown }, recorder(0, f.state.clock.tick).sink, key, 0, 0, -320, 247, 0);
  }
  untilPhase(f, 'tell', 'lob');
  let fired = 0;
  while (own.phase === 'tell' || own.phase === 'strike') {
    if (own.lob.thrown !== fired) {
      expect(bend()!.dx).toBeGreaterThan(25);
      expect(bend(fired)).toBeUndefined();
      expect(bend(own.lob.thrown, FLAG.reduceMotion)).toBeUndefined();
      fired++;
    }
    if (own.phase === 'strike') expect(bend()).toBeUndefined();
    tick(f);
  }
  expect(fired).toBe(kitNumber('Bo1', 'Tell', 'count'));
});
