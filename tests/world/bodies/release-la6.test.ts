import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { kitNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { crossfire } from '../../../src/sim/boss/bombardier-la6';
import { releaseBendLA6 } from '../../../src/world/bodies/release-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideTo, until } from '../../sim/boss/helpers';
import { roleFixture, tick, untilPhase } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it('turns the Dread Ember Wyrm into the second Cinder Cross lane before the open perch', () => {
  const f = bossFixture({ level: 'LA6.8' });
  const e = enter(f, 0), fight = f.state.boss!, scene = new SceneModel();
  const role = skylordOwn(fight);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  // Step north during the returning Swoop so the two locked dives face opposite sides.
  until(f, () => fight.pose === 'strike' && e.act?.card === 'S1', 'outbound');
  until(f, () => fight.pose === 'perch', 'first perch');
  until(f, () => fight.pose === 'strike' && e.act?.card === 'S1', 'return');
  rideTo(f, { x: fight.ring!.x, y: fight.ring!.y - 2 });
  const body = () => {
    scene.tick(f.state, []);
    const row = scene.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
    if (fight.pose === 'strike') {
      const feet: number[] = [];
      fieldPainter(row.look)!(row, { now: f.state.clock.tick, add() {}, picture(key, _x, y) {
        if (key.endsWith('ember_wyrm_strike')) feet.push(y);
      } });
      expect(feet).toEqual([row.y]);
    }
    return row;
  };
  until(f, () => role.dive === 1 && fight.pose === 'strike', 'first cross');
  const first = body().facing;
  until(f, () => role.dive === 2 && fight.pose === 'strike', 'banked cross');
  const { x0, x1, y0, y1 } = role.lane;
  const second = body();
  expect(Math.sign(x1 - x0)).toBe(-first);
  expect(second.facing).toBe(Math.sign(x1 - x0));
  expect(second.angle).toBeCloseTo(Math.atan2(y1 - y0, x1 - x0));
  until(f, () => fight.pose === 'perch', 'landing');
  expect(body().flags & FLAG.open).toBeTruthy();
  expect(e.targetable).toBe(true);
});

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
