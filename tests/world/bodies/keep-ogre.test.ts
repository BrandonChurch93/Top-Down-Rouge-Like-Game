import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { OGRE_PART } from '../../../src/world/bodies/big/ogre';
import { keepOgreFallback, keepOgreFrame, warmKeepOgre } from '../../../src/world/bodies/keep-ogre';
import { groupsOf } from '../../../src/world/sheets/levels';
import { drop, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, tick, untilPhase } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

vi.mock('pixi.js', () => ({ Assets: { load: async (path: string) => {
  const webp = readFileSync('public/' + path);
  if (webp.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Missing Ogre painting');
  return { width: 201, height: 288 };
} } }));

it('keeps the Siege-Breaker on his actual charge until his own sheet arrives', async ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA1.1' }), scene = new SceneModel();
  const boss = enter(f, 1);
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  const portrait = 'bestiary/' + boss.body;
  const groups = groupsOf(pack, 'LA1.1')!.filter(g => g !== OGRE_PART);
  hold(pack, groups);
  onTestFinished(() => drop(pack));
  expect(keepOgreFallback(boss.body, 'boss')).toBeNull();
  await warmKeepOgre();
  expect(keepOgreFrame(portrait)).not.toBeNull();
  const frames: string[] = [];
  untilPhase(f, 'tell', 'charge');
  const draw = () => {
    const row = scene.list(f.state, 1).find(q => q.kind === 'enemy' && q.id === boss.id)!;
    const { sink } = recorder(.01, f.state.clock.tick);
    let frame = '';
    sink.picture = (key, x, y, w, h) => {
      if (key !== portrait && !key.startsWith(OGRE_PART + '/charge-')) return;
      expect([x, y, Math.sign(w)]).toEqual([row.x, row.y, row.facing]);
      expect(h).toBeGreaterThan(1);
      frame = key;
    };
    keepOgreFallback(row.look, row.form)!(row, sink);
    return frame;
  };
  while (own(f).phase !== 'recovery') {
    scene.tick(f.state, []);
    const frame = draw();
    expect(frame).toBe(portrait);
    frames.push(own(f).phase);
    tick(f);
  }
  expect(frames[0]).toBe('tell');
  expect(frames.at(-1)).toBe('strike');
  holdGroup(pack, OGRE_PART);
  scene.tick(f.state, []);
  expect(draw()).toBe(OGRE_PART + '/charge-recovery-1');
}, 30000);
