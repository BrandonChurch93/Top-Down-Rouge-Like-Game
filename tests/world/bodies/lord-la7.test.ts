import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { lordBendLA7 } from '../../../src/world/bodies/lord-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordBody, lordFixture, own, rideTo, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it('stamps only the true Silver Footfall on the live tick as the rider crosses a reflection', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const f = lordFixture({ land: 7 }), scene = new SceneModel();
  const queen = enter(f);
  toPhase(f, 3);
  untilStep(f, 'tell', 'G7');
  const disk = hazards(f).find(h => h.attack === 'Silver Footfall')!;
  const point = disk.shape;
  if (point.kind !== 'circle') throw new Error('missing landing disk');
  const copy = f.state.boss!.figures![0]!;
  rideTo(f, { x: copy.x, y: copy.y });
  function draw() {
    scene.tick(f.state, []);
    const rows = scene.list(f.state, 1);
    const bodies = rows.filter(v => v.kind === 'enemy' && v.look === queen.body);
    expect(bodies.filter(v => v.pale !== undefined)).toHaveLength(2);
    expect(rows.some(v => v.kind === 'hazard' && v.card === 'G7' && v.form === disk.phase)).toBe(true);
    const load: number[] = [];
    for (const body of bodies) {
      const { sink } = recorder(0, f.state.clock.tick);
      sink.picture = (frame, _x, _y, _w, _h, rot, _tint, _a, _ax, _ay, _add, _cut, bend) => {
        if (!bend) return;
        expect(body.pale).toBeUndefined();
        expect(frame).toBe('field-la7/' + queen.body + '_phase3_' + body.state);
        load.push(bend.dy * Math.cos(rot) - bend.dx * Math.sin(rot));
      };
      fieldPainter(body.look)!(body, sink);
    }
    expect(load).toHaveLength(1);
    return load[0]!;
  }
  while (f.state.clock.tick < disk.liveAt - 1) tick(f);
  expect(disk.phase).toBe('tell');
  expect(draw()).toBeLessThan(0);
  tick(f);
  expect(disk.phase).toBe('live');
  expect(queen.pos.x).toBeCloseTo(point.x);
  expect(queen.pos.y).toBeCloseTo(point.y);
  expect(draw()).toBeGreaterThan(0);
  untilStep(f, 'tell', 'G1');
  scene.tick(f.state, []);
  const route = scene.list(f.state, 1).filter(v => v.kind === 'hazard');
  expect(route.some(v => v.card === 'G7' && v.form === 'live')).toBe(true);
  expect(route.some(v => v.card === 'G1' && v.form === 'tell')).toBe(true);
});

it('transfers weight across the standing train only while the real Queen walks into G1 range', () => {
  const f = lordFixture({ land: 7 });
  const queen = enter(f), ring = f.state.boss!.ring!;
  const angle = Math.atan2(ring.y - queen.pos.y, ring.x - queen.pos.x);
  rideTo(f, { x: ring.x + (ring.r - 1) * Math.cos(angle), y: ring.y + (ring.r - 1) * Math.sin(angle) });
  untilStep(f, 'approach', 'G1');
  const scene = new SceneModel(), signs = new Set<number>();
  const key = 'field-la7/' + queen.body;
  while (own(f).step === 'approach') {
    tick(f);
    scene.tick(f.state, []);
    const q = scene.list(f.state, 1).find(v => v.kind === 'enemy' && v.id === queen.id)!;
    const draw = (patch: Partial<typeof q> = {}, cut = key, face = 1) =>
      lordBendLA7({ ...q, ...patch }, recorder(0, f.state.clock.tick).sink, cut, 0, 0, .644 * face, 1, 0);
    if (q.state !== 'approach') {
      expect(draw()).toBeUndefined();
      break;
    }
    if (!q.speed) continue;
    const walk = draw()!;
    expect(walk.from).toBeLessThan(0);
    expect(draw({}, key, -1)!.dx).toBeCloseTo(-walk.dx);
    expect(draw({ speed: 0 })).toBeUndefined();
    expect(draw({ pale: .5 })).toBeUndefined();
    expect(draw({ heldSince: f.state.clock.tick })).toBeUndefined();
    expect(draw({ flags: FLAG.reduceMotion })).toBeUndefined();
    expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
    expect(draw({}, key + '_tell')).toBeUndefined();
    expect(draw({ picture: 2 }, key + '_phase2')!.from).not.toBe(walk.from);
    expect(draw({ picture: 3 }, key + '_phase3')!.from).not.toBe(walk.from);
    signs.add(Math.sign(walk.dx));
    if (signs.has(-1)) inRange(f);
  }
  expect(signs).toContain(1);
  expect(signs).toContain(-1);
  expect(own(f).step).toBe('tell');
  expect(own(f).card).toBe('G1');
}, 30000);

it('times the Queen’s tap to the live band and mirror release to the hunt, never her copies', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  function draw(face = 1, flags = 0) {
    const a = lordBody(f).act!, phase = own(f).phase;
    const base = 'field-la7/enemy_la7_the_gloaming_queen' + (phase > 1 ? '_phase' + phase : '');
    const body = item('enemy', { form: 'boss', picture: phase, state: a.state, card: a.card,
      stateSince: a.since, until: a.until, flags });
    return lordBendLA7(body, recorder(0, f.state.clock.tick).sink, base + '_' + a.state, 0, 0, face * .644, 1, 0);
  }
  toTell(f, 'G2', () => inRange(f));
  expect(f.state.boss!.figures?.length).toBeGreaterThan(0);
  expect(draw()).toBeUndefined();
  untilStep(f, 'strike', 'G2');
  expect(draw()).toBeUndefined();
  toTell(f, 'G3', () => inRange(f));
  expect(draw(1, FLAG.reduceMotion)).toBeUndefined();
  untilStep(f, 'strike', 'G3');
  const band = hazards(f).find(h => h.attack === 'Bad Ground for Dancing')!;
  expect(draw()!.dy).toBeLessThan(0);
  let firstLive = -1, deepest = -Infinity, tap = -1;
  while (own(f).step === 'strike') {
    const bend = draw();
    if (band.phase === 'live' && firstLive < 0) firstLive = f.state.clock.tick;
    if (band.phase === 'spent') expect(bend).toBeUndefined();
    else if (bend!.dy > deepest) {
      deepest = bend!.dy;
      tap = f.state.clock.tick;
    }
    tick(f);
  }
  expect(firstLive).toBeGreaterThan(0);
  expect(tap).toBe(firstLive);
  expect(draw()).toBeUndefined();
  toPhase(f, 2);
  untilStep(f, 'tell', 'G4');
  const before = f.calls.spawned.length;
  untilStep(f, 'strike', 'G4');
  expect(f.calls.spawned.length).toBeGreaterThan(before);
  expect(draw()!.from).toBeLessThan(-.35);
  expect(draw()!.dx).toBeGreaterThan(0);
  expect(draw(-1)!.dx).toBeCloseTo(-draw()!.dx);
  expect(draw(1, FLAG.open)).toBeUndefined();
  expect(hazards(f)).toHaveLength(0);
}, 30000);
