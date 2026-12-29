import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../src/sim';
import { summonOf } from '../../src/sim/enemies/summoner';
import { drop, frameInfo, hold } from '../../src/world/sheets/pack';
import { installEffects } from '../../src/world/effects';
import { ANY, register, unregister } from '../../src/world';
import { recorder } from './marks/raster';

it.for(['bearer', 'last recipient'])('ends the Banner of Ruin signal on the death of the %s', (first, { onTestFinished }) => {
  for (const name of ['common', 'la6']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  installEffects({ frameInfo, ANY, paint(pack, kind, look, form, painter) {
    if (pack === 'common' && (look === 'rally' || look === 'rallied')) {
      register(kind, look, form, painter);
      onTestFinished(() => unregister(kind, look, form));
    }
  } });
  const sim = createSim({ ...firstRideStart(), level: 'LA6.6', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim, scene = new SceneModel();
  state.build.weapons = [];
  const spawn = (body: string, y: number) => modules.enemies.spawn(state, ctx, {
    body: 'enemy_la6_' + body, form: 'regular', pos: { x: 4, y }, hpMult: 1, hp: null, slot: -1,
  });
  const banner = spawn('banner_of_ruin', 0), herald = spawn('dread_herald', 1);
  const step = () => scene.tick(state, sim.step([]).events);
  function draw(id: number) {
    const rows = scene.list(state, 1);
    const { sink } = recorder(.01, state.clock.tick);
    const pics: string[] = [];
    const row = rows.find(q => q.kind === 'enemy' && q.id === id)!;
    sink.picture = (key, x, y) => {
      if (key === 'fx-cinder/cinder') {
        expect(y).toBeLessThan(row.y);
        expect(Math.abs(x - row.x)).toBeLessThan(1);
      }
      if (key.includes('la6') || key === 'fx-cinder/cinder') pics.push(key);
    };
    layItem(row, sink, undefined, false, state);
    return pics;
  }
  const linked = () => scene.list(state, 1).some(q => q.id === herald.id && q.look === 'rallied');
  const births = () => state.hazards.filter(h => h.ownerId === herald.id && h.attack === 'Raise' && h.phase === 'tell');
  for (let i = 0; i < 120 && banner.act?.state !== 'tell'; i++) step();
  const coals = Array(3).fill('fx-cinder/cinder');
  expect(draw(banner.id)).toEqual(['field-la6/' + banner.body + '_tell', ...coals]);
  for (let i = 0; i < 180 && !herald.rallyUntil; i++) step();
  expect(linked()).toBe(true);
  expect(banner.targetable).toBe(true);
  expect(draw(banner.id)).toEqual(['field-la6/' + banner.body + '_strike', 'fx-cinder/cinder']);
  expect(births()).toHaveLength(3);
  if (first === 'last recipient') {
    for (let i = 0; i < 60; i++) step();
    expect(linked()).toBe(true);
    expect(banner.targetable).toBe(true);
    expect(draw(banner.id)).toContain('fx-cinder/cinder');
    modules.enemies.kill(state, ctx, herald.id, null);
    scene.tick(state, ctx.takeEvents());
    expect(draw(banner.id)).not.toContain('fx-cinder/cinder');
    return;
  }
  modules.enemies.kill(state, ctx, banner.id, null);
  scene.tick(state, ctx.takeEvents());
  expect(linked()).toBe(false);
  expect(herald.rallyUntil).toBeUndefined();
  expect(draw(banner.id)).toEqual(['field-la6/' + banner.body + '_fall']);
  expect(births()).toHaveLength(3);
  const due = Math.max(...births().map(h => h.liveAt));
  expect(draw(herald.id)).toEqual(['field-la6/' + herald.body + '_tell', ...coals]);
  modules.enemies.kill(state, ctx, herald.id, null);
  scene.tick(state, ctx.takeEvents());
  expect(births()).toHaveLength(0);
  expect(draw(herald.id)).toEqual(['field-la6/' + herald.body + '_fall']);
  for (let i = state.clock.tick; i <= due; i++) step();
  expect(state.enemies.some(e => summonOf(e)?.by === herald.id)).toBe(false);
});
