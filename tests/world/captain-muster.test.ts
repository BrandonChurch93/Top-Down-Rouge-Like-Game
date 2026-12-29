import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { clapperOwn, emptyBankClapper } from '../../src/sim/boss/warlord-la3';
import { captainMuster } from '../../src/world/captain-muster';
import { frameInfo, hold } from '../../src/world/sheets/pack';
import { bodyLines } from '../../src/world/bodies/index';
import { at, rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';

it('drops the Keep guard rim and protection on the hit that breaks the replanted Muster standard', () => {
  for (const pack of ['common', 'la1']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const sim = createSim({ ...firstRideStart(), level: 'LA1.10', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  state.clock.wave = ctx.ticks(ctx.data.level('LA1.10').fights[0]!.atS) - 1;
  const scene = new SceneModel();
  const advance = () => {
    state.rider.hp = state.rider.maxHp;
    scene.tick(state, sim.step([]).events);
  };
  const role = () => warlordOwn(state.boss!);
  const enemy = (id: number) => state.enemies.find(e => e.id === id)!;
  const hit = (enemyId: number, amount: number) => modules.enemies.damage(state, ctx, { enemyId, amount, weapon: null, crit: false }).dealt;
  for (let i = 0; i < 1200 && !(state.boss?.stage === 'fight' && role().attack === 'muster' && role().phase === 'strike'); i++) advance();
  expect(role().attack).toBe('muster');
  const pole = enemy(role().standard);
  expect(hit(pole.id, pole.maxHp)).toBe(0);
  for (let i = 0; i < 500 && !pole.targetable; i++) advance();
  expect(role().phase).toBe('recovery');
  const guard = enemy(role().guards[0]!.id);
  guard.pos = at(pole.pos, 0, 1);
  advance();
  function rim() {
    const q = scene.list(state, 1).find(i => i.kind === 'enemy' && i.id === guard.id)!;
    const { sink } = recorder(1 / 48, state.clock.tick);
    const contours = new Set<string>(), pictures = new Set<string>();
    const paint = bodyLines().find(line => line.look === q.look && line.form === q.form)!.painter(frameInfo);
    paint(q, { ...sink, picture(key) { pictures.add(key); },
      shapeOf(key, _x, _y, _w, _h, _rot, tint) { if (tint === 0xe8a941) contours.add(key); },
    });
    expect(pictures.size).toBeGreaterThan(0);
    return [...contours].some(key => pictures.has(key));
  }
  expect(rim()).toBe(true);
  expect(hit(guard.id, 1)).toBeLessThan(1);
  hit(pole.id, pole.hp);
  expect(hit(guard.id, 1)).toBe(1);
  expect(rim()).toBe(false);
  advance();
  expect(role().phase).toBe('raise');
  expect(hit(state.boss!.enemyId, 10)).toBeGreaterThan(10);
});

it('rims the Captain’s actual guards as they enter protection and the gust reaches them, never the clapper', () => {
  for (const pack of ['common', 'la3']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const f = roleFixture(frame => warlord(frame, [emptyBankClapper()]), 'Warlord', false, 3);
  f.answer = () => true;
  rideTo(f, f.fight.ring!);
  const role = warlordOwn(f.fight);
  until(f, () => role.guards.length > 0, 'Green Watch Call');
  const guards = role.guards.map(g => f.state.enemies.find(e => e.id === g.id)!);
  const near = guards[0]!, far = guards[1]!;
  near.pos = at(role.banner, Math.PI, 1);
  far.pos = at(role.banner, Math.PI, 4);
  near.prev = { ...near.pos };
  far.prev = { ...far.pos };
  tick(f);
  const scene = new SceneModel();
  function contour() {
    scene.tick(f.state, []);
    const q = scene.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === near.id)!;
    const { sink } = recorder(1 / 48, f.state.clock.tick);
    const colours = new Set<number>();
    let silhouette = '', picture = '';
    layItem({ ...q, emptyBanner: captainMuster(f.state, near) }, { ...sink,
      picture(key) { if (key.includes(near.body)) picture = key; },
      shapeOf(key, _x, _y, _w, _h, _rot, tint) {
        if (key.includes(near.body)) {
          silhouette = key;
          colours.add(tint);
        }
      },
    }, undefined, false, f.state);
    expect(colours.size).toBe(1);
    expect(silhouette).toBe(picture);
    return [...colours][0];
  }
  expect(captainMuster(f.state, near)).toEqual({ guarded: true, haste: false });
  expect(captainMuster(f.state, far)).toBeUndefined();
  const guarded = contour();
  until(f, () => role.hasted.some(g => g.id === near.id), 'Bank-Turn Toll reaches near guard');
  expect(captainMuster(f.state, far)).toBeUndefined();
  expect(contour()).not.toBe(guarded);
  until(f, () => clapperOwn(f.fight).window > f.state.clock.tick, 'empty bank');
  const clapper = f.state.enemies.find(e => e.id === role.clapper)!;
  expect(captainMuster(f.state, clapper)).toBeUndefined();
  rideTo(f, clapper.pos);
  clapper.hp--;
  tick(f);
  expect(clapperOwn(f.fight).rung).toBe(true);
  expect(captainMuster(f.state, near)).toMatchObject({ haste: true });
});
