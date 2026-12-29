import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bendWeight } from '../../../src/scenes/level/bend';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { releaseBendLA3 } from '../../../src/world/bodies/release-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { at, bossFixture, enter, rideTo, tick, until } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

function stage(role: string) {
  for (const lv of levels.find(l => l.number === 3)!.levels) {
    const slot = lv.fights.findIndex(v => v.role === role && !v.strongerForm);
    if (slot < 0) continue;
    const f = bossFixture({ level: `LA3.${lv.level}` });
    const e = enter(f, slot);
    const fight = f.state.boss!;
    const draw = (flags = 0, poseSince?: number) => {
      const a = e.act!, now = f.state.clock.tick, state = fight.pose ?? a.state;
      const picture = item('enemy', { form: e.form, state, pose: e.pose, poseSince, stateSince: a.since,
        until: a.until, card: a.card, angle: Math.atan2(a.dir.y, a.dir.x),
        flags: flags | (fight.open ? FLAG.open : 0) });
      const key = 'field-la3/' + e.body +
        (fight.open ? '_open' : state === 'tell' ? '_tell' : state === 'strike' ? '_strike' : '');
      return releaseBendLA3(picture, recorder(0, now).sink, key, 0, e.pose === 'air' ? -0.42 : 0, 1, 1, 0);
    };
    return { f, e, fight, draw };
  }
  throw new Error(role);
}

it('casts as each jar leaves the rack, not when the rings burst', () => {
  const { f, e, fight, draw } = stage('Bombardier');
  until(f, () => e.act?.card === 'Bo1' && fight.pose === 'tell', 'jar toss');
  let thrown = 0, previous = 0;
  while (fight.pose === 'tell') {
    const count = bombardierOwn(fight).lob.thrown;
    const thrust = draw()!.dx * Math.sign(e.act!.dir.x);
    expect(thrust > previous).toBe(count > thrown);
    previous = thrust;
    thrown = count;
    tick(f);
  }
  expect(thrown).toBe(3);
  expect(draw()!.dx * e.act!.dir.x).toBeLessThan(0);
});

it('keeps the Queen out during the offscreen lock and lands on the actual perch', () => {
  const { f, e, fight, draw } = stage('Skylord');
  until(f, () => e.act?.card === 'S1' && fight.pose === 'tell', 'dive lock');
  expect(draw()).toBeUndefined();
  until(f, () => fight.pose === 'strike', 'lane live');
  expect(draw()).toBeDefined();
  until(f, () => fight.pose === 'perch', 'feet down');
  expect(draw()!.dy).toBeGreaterThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  until(f, () => e.act?.card === 'S3' && fight.pose === 'recovery', 'whine ends');
  until(f, () => e.pose === 'air', 'takeoff');
  const lifted = f.state.clock.tick;
  expect(draw(0, lifted)!.dy).toBeCloseTo(0.42);
  tick(f);
  expect(draw(0, lifted)!.dy).toBeLessThan(0.42);
});

it('keeps Lance-Beak Dive on the live lane through touchdown with only the Mire base sheet', () => {
  const { f, e, fight } = stage('Skylord');
  const model = new SceneModel();
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'field-la3/' + e.body;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  expect(pack.sheets[art.frames[key]!.sheet]!.file).toBe('field-la3.webp');
  until(f, () => e.act?.card === 'S1' && fight.pose === 'strike' &&
    e.act.until === f.state.clock.tick + 1, 'last dive tick');
  expect(f.state.hazards.some(h => h.card === 'S1' && h.phase === 'live')).toBe(true);
  hold(art);
  try {
    const feet = () => {
      model.tick(f.state, []);
      const body = model.list(f.state, 1).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const { sink } = recorder(0, f.state.clock.tick);
      let foot = NaN;
      sink.picture = (frame, _x, y, _w, _h, _rot, _rgb, _alpha, _ax, _ay, _add, _cut, bend) => {
        if (frame === key) foot = y + (bend ? bendWeight(bend, 0) * bend.dy : 0);
      };
      fieldPainter(body.look)!(body, sink);
      expect(foot).toBeCloseTo(e.pos.y, 5);
    };
    feet();
    tick(f);
    expect(fight.open).toBe(true);
    feet();
  } finally { drop(art); }
});

it('drives the Queen needle along each live Double-Whine lane, not the first aim twice', () => {
  const f = bossFixture({ level: 'LA3.9' });
  const e = enter(f, 1), fight = f.state.boss!, model = new SceneModel();
  for (const dive of [1, 2]) {
    until(f, () => fight.pose === 'strike' && e.act?.card === 'S4' &&
      skylordOwn(fight).dive === dive, 'cross dive ' + dive);
    model.tick(f.state, []);
    const body = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
    const bend = releaseBendLA3(body, recorder(0, f.state.clock.tick).sink,
      'field-la3-dread/' + e.body + '_strike', 0, 0, body.facing, 1, 0)!;
    const { x0, y0, x1, y1 } = skylordOwn(fight).lane;
    const length = Math.hypot(x1 - x0, y1 - y0);
    expect(bend.dx).toBeCloseTo(0.17 * (x1 - x0) / length);
    expect(bend.dy).toBeCloseTo(0.17 * 0.4 * (y1 - y0) / length);
  }
});

it('reverses from crouch into the wheel lane and leaves the opening alone', () => {
  const { f, e, fight, draw } = stage('Runner');
  until(f, () => {
    rideTo(f, at(e.pos, runnerOwn(fight).head + Math.PI, 1.5));
    return e.act?.card === 'R3' && fight.pose === 'tell';
  }, 'wheel lock');
  until(f, () => f.state.clock.tick === e.act!.until - 1, 'crouch');
  const aim = e.act!.dir.x;
  expect(draw()!.dx * aim).toBeLessThan(0);
  tick(f);
  expect(draw()!.dx * aim).toBeGreaterThan(0);
  until(f, () => fight.open, 'wheel opening');
  expect(draw()).toBeUndefined();
});
