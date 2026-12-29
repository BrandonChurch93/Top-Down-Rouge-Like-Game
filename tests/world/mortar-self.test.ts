import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { bombardierOwn } from '../../src/sim/boss/bombardier';
import { boxInOwn } from '../../src/sim/boss/bombardier-la5';
import { STEER_GRID } from '../../src/sim/contract';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from './marks/raster';

it.each(['self-blast', 'box-in'])('rides the Mortarman into a %s and sees the smoking tube only during the counter', counter => {
  for (const name of ['common', 'la5']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const level = 'LA5.3', modules = buildModules();
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer',
    { ...modules, weapons: { ...modules.weapons, fire() {} } });
  const { state, ctx } = sim, scene = new SceneModel(), fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  let out = false, smoked = false;
  let locked = false;
  for (let i = 0; i < 1200; i++) {
    const target = state.enemies.find(e => e.id === state.boss?.enemyId);
    const p = state.rider.pos;
    let a = target ? Math.atan2(target.pos.y-p.y, target.pos.x-p.x) : 0;
    if (target && counter === 'box-in') {
      const distance = Math.hypot(target.pos.x-p.x, target.pos.y-p.y);
      a -= Math.acos(Math.max(-1, Math.min(1, (distance-2.64)*2)));
      const ring = state.boss?.ring;
      if (locked && ring) a = Math.atan2(ring.y-p.y, ring.x-p.x);
    }
    const speed = target ? (out ? -1 : 1)*STEER_GRID : 0;
    const { events } = sim.step([{ type: 'steer', x: Math.round(speed*Math.cos(a)), y: Math.round(speed*Math.sin(a)) }]);
    scene.tick(state, events);
    const fight = state.boss;
    if (fight?.stage !== 'fight' || !target) continue;
    const role = bombardierOwn(fight);
    if (role.lob.thrown === 3) locked = true;
    if (counter === 'self-blast' && role.blasts.some(b => b.attack === 'lob' &&
        Math.hypot(b.x-target.pos.x, b.y-target.pos.y) <= b.r+target.hurtRadius)) out = true;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === target.id)!;
    const { sink } = recorder(.01, state.clock.tick);
    const keys: string[] = [];
    sink.picture = key => { keys.push(key); };
    fieldPainter(row.look)!(row, sink);
    if (counter === 'self-blast' ? role.pose === 'blasted' :
        role.phase === 'beat' && boxInOwn(fight).gave === role.loop) {
      if (counter === 'self-blast') expect(target.hp).toBeLessThan(target.maxHp);
      else expect(target.hp).toBe(target.maxHp);
      expect(fight.open).toBe(true);
      expect(keys).toContain('field-la5/enemy_la5_icebound_mortarman_open');
      expect(keys).toContain('fx-steel/puff-2');
      smoked = true;
    } else if (smoked) {
      expect(keys).not.toContain('fx-steel/puff-2');
      return;
    }
  }
  throw Error('No ' + counter + ' recovery');
});
