import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { drop, hold, type PackJson, frameInfo } from '../../src/world/sheets/pack';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { SceneModel } from '../../src/scenes/level/model';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { cutLoose } from '../../src/sim/boss/runner-la5';
import { cutLooseOf } from '../../src/world/cut-loose';
import { roleFixture, tick, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('keeps the team through the last release tick, then cuts it out for the stall and walk', () => {
  for (const name of ['common', 'la5']) {
    const pack: PackJson = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const f = roleFixture(frame => runner(frame, [cutLoose()]), 'Runner', false, 5);
  f.answer = () => true;
  const model = new SceneModel();
  const pose = () => cutLooseOf(f.state, f.body.id);
  function draw() {
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === f.body.id)!;
    const { sink, parts } = recorder();
    let frame = '', crop = 0;
    sink.picture = (name, _x, _y, _w, _h, _r, _t, _a, _ax, _ay, _add, foot) => {
      frame = name;
      crop = foot ?? 0;
    };
    fieldPainter(row.look)!(row, sink);
    expect(frameInfo(frame), frame).toBeTruthy();
    if (crop) {
      const strips: string[] = [];
      const clipped = { ...sink, picture() {}, part(name: string) { strips.push(name); } };
      fieldPainter(row.look)!(row, clipped);
      expect(strips.length).toBeGreaterThan(0);
      expect(strips.every(name => name === frame)).toBe(true);
    }
    return { frame, crop, ring: parts.some(p => p.shape === 'sector') };
  }
  until(f, () => runnerOwn(f.fight).phase !== 'start', 'chase');
  expect(pose()).toBeUndefined();
  f.body.hp = f.body.maxHp * f.data.number('sled.cut_loose_share');
  f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
  until(f, () => runnerOwn(f.fight).attack === 'Cut Loose', 'release');
  const end = runnerOwn(f.fight).until;
  until(f, () => f.state.clock.tick === end - 1, 'last safe tick');
  expect(f.calls.helpers).toHaveLength(0);
  expect(draw()).toEqual({ frame: expect.stringMatching(/_tell$/), crop: 0, ring: true });
  tick(f);
  expect(f.calls.helpers).toHaveLength(2);
  expect(pose()?.phase).toBe('stall');
  const stall = draw();
  expect(stall.frame).toMatch(/_strike$/);
  expect(stall.ring).toBe(false);
  expect(stall.crop).toBeGreaterThan(.59);
  until(f, () => !f.fight.open, 'walk');
  expect(pose()?.phase).toBe('pole');
  const walk = draw();
  expect(walk.ring).toBe(false);
  expect(walk.crop).toBeGreaterThan(.59);
});
