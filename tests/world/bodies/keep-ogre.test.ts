import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { lookFor } from '../../../src/world/index';
import { OGRE_PART } from '../../../src/world/bodies/big/ogre';
import { keepOgreFallback } from '../../../src/world/bodies/keep-ogre';
import { groupsOf } from '../../../src/world/sheets/levels';
import { drop, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, tick, untilPhase } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('keeps the Siege-Breaker on his actual charge until his own sheet arrives', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA1.1' }), scene = new SceneModel();
  const boss = enter(f, 1);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const rescue = 'rescue-la1/' + OGRE_PART + '/';
  const first = 'first-la1/' + OGRE_PART + '/';
  const groups = groupsOf(pack, 'LA1.1')!.filter(g => g !== OGRE_PART && g !== 'keep-rescue');
  hold(pack, groups);
  onTestFinished(() => drop(pack));
  expect(keepOgreFallback(boss.body, 'giant')).toBeNull();
  const frames = new Set<string>();
  const draw = () => {
    const row = scene.list(f.state, 1).find(q => q.kind === 'enemy' && q.id === boss.id)!;
    const { sink } = recorder(.01, f.state.clock.tick);
    let frame = '';
    sink.picture = (key, x, y, w, _h, _rot, _tint, _alpha, ax, ay) => {
      if (!key.startsWith(first) && !key.startsWith(rescue) && !key.startsWith(OGRE_PART + '/charge-')) return;
      expect([x, y, Math.sign(w)]).toEqual([row.x, row.y, row.facing]);
      const native = frameInfo(key)!;
      expect([ax, ay]).toEqual([native.ax, native.ay]);
      expect(Math.abs(w)).toBeCloseTo(native.wL);
      frame = key;
    };
    lookFor('enemy', row.look, row.form)!(row, sink);
    return frame;
  };
  scene.tick(f.state, []);
  expect(draw()).toBe(first + 'rest-1');
  untilPhase(f, 'tell', 'charge');
  scene.tick(f.state, []);
  expect(draw()).toBe(first + 'charge-tell-4');
  holdGroup(pack, 'keep-rescue');
  while (own(f).phase !== 'recovery') {
    scene.tick(f.state, []);
    const frame = draw();
    expect(frame).toBe(rescue + (own(f).phase === 'tell' ? 'charge-tell-4' : 'charge-strike-1'));
    frames.add(frame);
    tick(f);
  }
  expect(frames.size).toBe(2);
  scene.tick(f.state, []);
  expect(draw()).toBe(rescue + 'rest-1');
  holdGroup(pack, OGRE_PART);
  expect(draw()).toBe(OGRE_PART + '/charge-recovery-1');
  drop(pack);
  expect(keepOgreFallback(boss.body, 'boss')).toBeNull();
}, 30000);
