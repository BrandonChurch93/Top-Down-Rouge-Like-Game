import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/settings';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { noteDeparture } from '../../../src/sim/contract/state';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { ANY, FLAG, register, unregister } from '../../../src/world/index';
import { copy } from '../../scenes/level/run';

it.each([
  [2, 'wolfmother_thane', false, 'opening'],
  [2, 'wolfmother_thane', true, 'recovery'],
  [6, 'twin_forge_wardens', true, 'opening'],
  [6, 'twin_forge_wardens', false, 'rest'],
] as const)('holds LA%i %s on its last open cut (Dread: %s) until landing', (land, name, dread, pose) => {
  const look = 'enemy_la' + land + '_' + name;
  const pack = JSON.parse(readFileSync('public/assets/la' + land + '/pack.json', 'utf8')) as PackJson;
  const { state } = demoScene(16 / 9);
  const model = new SceneModel(), fight = state.boss!;
  const boss = state.enemies.find(e => e.id === fight.enemyId)!;
  Object.assign(boss, { body: look, radius: .4, targetable: true });
  Object.assign(fight, { open: pose !== 'rest', stronger: dread, pose });
  const bodies = [boss];
  if (land === 6) {
    const hammer = state.enemies.find(e => e.form === 'regular')!;
    Object.assign(hammer, { body: look, form: 'part', owner: 'boss', parent: boss.id,
      radius: .4, targetable: true, pos: { ...boss.pos } });
    fight.enemyIds = [boss.id, hammer.id];
    fight.openIds = [hammer.id];
    bodies.push(hammer);
  }
  hold(pack);
  const paint = fieldPainter(look)!;
  register('enemy', look, ANY, paint);
  try {
    model.tick(state, []);
    const tick = ++state.clock.tick, weapon = state.meta.start.loadout.starter;
    for (const e of bodies) noteDeparture(state, e, e === boss, e === boss ? weapon : null);
    state.enemies = state.enemies.filter(e => !bodies.includes(e));
    state.boss = null;
    model.tick(state, [{ type: 'enemyKilled', tick, id: boss.id, body: look, form: boss.form, weapon, credit: true, pos: boss.pos }]);
    const list = copy(model.list(state, 0));
    const landing = ticksOf(settingNumber('boss_death_hitstop_s')) + .35 * ticksOf(settingNumber('boss_death_fall_s'));
    for (const e of bodies) {
      const item = list.find(i => i.kind === 'enemy' && i.id === e.id && i.deadAt === tick)!;
      const opened = e !== boss || pose !== 'rest';
      expect(!!(item.flags & FLAG.open)).toBe(opened);
      const key = 'field-la' + land + (dread ? '-dread/' : '/') + look + (land !== 6 ? '' : e === boss ? '_cannon' : '_hammer');
      const draw = (age: number) => {
        const calls: string[] = [];
        const sink: WorldSink = { now: tick + age, add: () => {}, picture: id => { calls.push(id); } };
        paint(item, sink);
        return calls.at(-1);
      };
      const struck = opened ? key + '_open' : key;
      expect(draw(0)).toBe(struck);
      expect(draw(landing - .01)).toBe(struck);
      expect(draw(landing + .01)).toBe(key + '_fall');
    }
  } finally { unregister('enemy', look, ANY); drop(pack); }
});
