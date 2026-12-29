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
import { bodyId } from '../../src/sim/enemies/index';
import { makeBed } from '../sim/enemies/driver';

it('shows both released Stalkers running before wave arrival ends, then the first Cut-in warning and bite', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, undefined, 'LA5.3'), { state, data, ctx } = bed;
  const scene = new SceneModel(), { x, y } = state.rider.pos;
  const wolves = [-1, 1].map(side => bed.put(bodyId(data, 'LA5', 'Snow Stalker'), 'helper',
    { x: x + 5, y: y + side * .6 }));
  const base = 'field-la5/enemy_la5_snow_stalker';
  const steps = wolves.map(() => new Set<string>());
  const warned = new Set<number>();
  for (let i = 0; i < 500; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const rows = scene.list(state, 0);
    for (const [index, wolf] of wolves.entries()) {
      const row = rows.find(r => r.kind === 'enemy' && r.id === wolf.id)!;
      const { sink } = recorder(0, state.clock.tick);
      let body = '';
      sink.picture = name => { if (name.startsWith(base)) body = name; };
      fieldPainter(row.look)!(row, sink);
      if (i < ctx.ticks(data.number('arrival_grace_s')) && (row.speed ?? 0) > 0) steps[index]!.add(body);
      if (row.state === 'tell') {
        expect(body).toBe(base + '_tell');
        warned.add(wolf.id);
      }
      if (row.state === 'strike') {
        expect(warned.has(wolf.id)).toBe(true);
        expect(body).toBe(base + '_strike');
        for (const cuts of steps) expect(cuts).toEqual(new Set([base, base + '_stride']));
        return;
      }
    }
  }
  throw new Error('No released Stalker reached its first Cut-in');
});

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
