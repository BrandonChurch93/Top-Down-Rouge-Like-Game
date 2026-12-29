import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { bannerAuraOwn } from '../../src/sim/boss/warlord-la6';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { drop, hold } from '../../src/world/sheets/pack';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('separates the Marshal’s protection from Warcry haste through Empty the Banner', ({ onTestFinished }) => {
  for (const name of ['common', 'la6']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const level = 'LA6.8';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  state.build.weapons = [];
  const fights = ctx.data.level(level).fights, index = fights.findIndex(f => f.row.role === 'Warlord');
  state.fightsDone = fights.map((_, i) => i).slice(0, index);
  state.clock.wave = ctx.ticks(fights[index]!.atS) - 1;
  const step = () => {
    state.rider.hp = state.rider.maxHp;
    scene.tick(state, sim.step([]).events);
  };
  for (let i = 0; i < 1200 && !(state.boss?.stage === 'fight' && warlordOwn(state.boss).guards.length); i++) step();
  const fight = state.boss!, role = warlordOwn(fight);
  const enemy = (id: number) => state.enemies.find(e => e.id === id)!;
  const boss = enemy(fight.enemyId), guard = enemy(role.guards[0]!.id);
  const pull = (distance: number) => {
    const angle = Math.atan2(fight.ring.y - boss.pos.y, fight.ring.x - boss.pos.x);
    role.guards.forEach(({ id }, i) => {
      const a = angle + (i - 1.5) * .45;
      enemy(id).pos = { x: boss.pos.x + distance * Math.cos(a), y: boss.pos.y + distance * Math.sin(a) };
    });
    step();
  };
  function rims() {
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === guard.id)!;
    const { sink } = recorder(1 / 48, state.clock.tick);
    const colours = new Set<number>();
    sink.picture = () => {};
    sink.shapeOf = (_key, _x, _y, _w, _h, _rot, ink) => { colours.add(ink); };
    layItem(row, sink, undefined, false, state);
    return colours;
  }
  for (let i = 0; i < 500 && !(role.hasted.some(g => g.id === guard.id) && guard.takenMult); i++) pull(1.8);
  expect(guard.takenMult).toBeLessThan(1);
  const before = rims();
  for (let i = 0; i < 180 && role.phase !== 'tell'; i++) pull(1.8);
  expect(role.attack).toBe('muster');
  const warnings = [...role.hazards];
  expect(warnings.length).toBeGreaterThan(0);
  for (let i = 0; i < 180 && !fight.open; i++) pull(4);
  expect(role.phase).toBe('beat');
  expect(state.hazards.some(h => warnings.includes(h.id) && h.phase !== 'spent')).toBe(false);
  pull(1.8);
  expect(guard.takenMult ?? 1).toBe(1);
  expect(rims()).toEqual(new Set([0xffefb2]));
  expect(before).toEqual(new Set([0xe8a941, 0xffefb2]));
});

it('keeps returning guards unshielded through the Marshal’s rekindle opening', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const level = 'LA6.8';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  state.build.weapons = [];
  const row = ctx.data.level(level), index = row.fights.findIndex(f => f.row.role === 'Warlord');
  state.fightsDone = row.fights.map((_, i) => i).slice(0, index);
  state.clock.wave = ctx.ticks(row.fights[index]!.atS) - 1;
  let x = 0, y = 0, opened = 0, dealt = 0, returned = false;
  const pictures = new Set<string>();
  for (let i = 0; i < 2000; i++) {
    const d = Math.hypot(x, y) || 1;
    scene.tick(state, sim.step(state.run.overlay ? rider.inputs(state) : [{
      type: 'steer', x: Math.round(x / d * STEER_GRID), y: Math.round(y / d * STEER_GRID),
    }]).events);
    const fight = state.boss;
    if (fight?.stage !== 'fight' || !fight.own['warlord.la6']) continue;
    const role = warlordOwn(fight), aura = bannerAuraOwn(fight);
    const boss = state.enemies.find(e => e.id === fight.enemyId)!;
    const guards = state.enemies.filter(e => role.guards.some(g => g.id === e.id) && !e.gone);
    if (guards.length < 2) continue;
    const dx = boss.pos.x - state.rider.pos.x, dy = boss.pos.y - state.rider.pos.y;
    const open = fight.open && role.phase === 'beat';
    if (!open && opened) break;
    // Wheel back as the ash segments fill, bringing the pursuing guards with us.
    const back = open || aura.empty > ctx.ticks(.3);
    x = back ? dx : -dx;
    y = back ? dy : -dy;
    if (!open) continue;
    opened++;
    const rows = scene.list(state, 1);
    const body = rows.find(q => q.kind === 'enemy' && q.id === boss.id)!;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = key => { pictures.add(key); };
    layItem(body, sink, undefined, false, state);
    for (const guard of guards) {
      if (Math.hypot(guard.pos.x - role.banner.x, guard.pos.y - role.banner.y) > ctx.data.number('marshal.aura_radius_L')) continue;
      returned = true;
      expect(guard.takenMult ?? 1).toBe(1);
      const rim = rows.find(q => q.kind === 'enemy' && q.id === guard.id)?.emptyBanner;
      expect(rim && 'guarded' in rim && rim.guarded).not.toBe(true);
    }
    if (!dealt && Math.hypot(dx, dy) < 2) {
      dealt = sim.modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: 10, weapon: null, crit: false }).dealt;
    }
  }
  expect(returned).toBe(true);
  expect(opened).toBe(ctx.ticks(ctx.data.number('marshal.isolate_open_s')));
  expect(pictures.has('field-la6-dread/enemy_la6_marshal_of_ruin_open')).toBe(true);
  expect(dealt).toBeGreaterThan(10);
});
