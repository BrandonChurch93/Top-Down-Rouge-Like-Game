import { expect, it } from 'vitest';
import { kitCard, kitNumber } from '../../../src/data/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import { slagFusedGroove } from '../../../src/sim/boss/marksman-la6';
import { bossBendLA6 } from '../../../src/world/bodies/boss-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { at, rideTo, roleFixture, until } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it('kicks on each actual Cinder Bead release, leaving the fused rail pinned and stopping at recovery', () => {
  const f = roleFixture(frame => marksman(frame, [slagFusedGroove()]), 'Marksman', false, 6);
  const own = marksmanOwn(f.fight);
  const look = 'enemy_la6_ruin_arbalester';
  const key = 'field-la6/' + look + '_strike';
  function bend(flags = 0) {
    const actor = item('enemy', { form: 'boss', look, state: own.phase, card: own.card,
      stateSince: own.from, until: own.until, angle: own.aim, flags });
    return bossBendLA6(actor, recorder(0, f.state.clock.tick).sink, key, 0, 0, -320, 268, 0);
  }
  const ring = f.fight.ring!;
  const shots = () => f.state.hazards.filter(h => h.ownerId === f.body.id && h.attack === kitCard('M2').name);
  until(f, () => {
    if (shots().length) return true;
    const p = f.body.pos;
    rideTo(f, at(p, Math.atan2(ring.y - p.y, ring.x - p.x), f.data.number('marksman.keep_L')));
    return false;
  }, 'first burst tell');
  const kicks: number[] = [];
  until(f, () => {
    if (own.phase !== 'tell' && own.phase !== 'strike') return true;
    if (shots().some(h => h.liveAt === f.state.clock.tick)) {
      const b = bend()!;
      expect(b.from).toBeGreaterThan(76 - 268);
      expect(b.to).toBeGreaterThan(b.from);
      expect(bend(FLAG.reduceMotion)).toBeUndefined();
      kicks.push(b.dx);
    } else if (shots().some(h => h.liveAt === f.state.clock.tick + 1) && kicks.length) {
      expect(Math.abs(bend()!.dx)).toBeLessThan(Math.abs(kicks[0]!)/2);
    }
    return false;
  }, 'burst release');
  expect(kicks).toHaveLength(kitNumber('M2', 'Tell', 'count'));
  expect(new Set(kicks).size).toBe(1);
  expect(bend()).toBeUndefined();
});
