import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { lordBendLA6 } from '../../../src/world/bodies/lord-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordBody, lordFixture, own, rideTo, tick, toGate, toPhase, until, untilStep, warn } from '../../sim/boss/lords/helpers';
import { item, recorder } from '../marks/raster';

it('plants the Monarch only on the moving A2 approach and yields to the locked tell', () => {
  const f = lordFixture({ land: 6, rider: false }), body = enter(f);
  const model = new SceneModel(), ring = f.state.boss!.ring!;
  until(f, () => {
    rideTo(f, { x: ring.x, y: ring.y - ring.r + 1 });
    return own(f).step === 'approach' && own(f).card === 'A2';
  }, 'the Iron Thurible walk');
  for (let n = 0; n < 7; n++) tick(f);
  model.tick(f.state, []);
  const row = model.list(f.state, .5).find(it => it.kind === 'enemy' && it.id === body.id)!;
  expect(row.state).toBe('approach');
  expect(row.speed).toBeGreaterThan(0);
  const key = 'field-la6/' + row.look;
  const draw = (actor = row, frame = key, width = 508) =>
    lordBendLA6(actor, recorder(0, f.state.clock.tick + .5).sink, frame, 0, 0, width, 264, 0);
  const walk = draw()!;
  expect(walk.from).toBe(-30);
  expect(walk.dx).toBeGreaterThan(0);
  expect(draw(row, key, -508)!.dx).toBeCloseTo(-walk.dx);
  expect(draw({ ...row, picture: 2 }, key + '_phase2')!.to).toBeLessThan(walk.to);
  expect(draw({ ...row, picture: 3 }, key + '_phase3')).toBeUndefined();
  expect(draw(row, key + '_tell')).toBeUndefined();
  for (const extra of [{ speed: 0 }, { heldSince: 0 }, { pale: .5 }, { deadAt: 0 }, { flags: FLAG.reduceMotion }])
    expect(draw({ ...row, ...extra })).toBeUndefined();
  rideTo(f, { x: body.pos.x + 1, y: body.pos.y });
  tick(f);
  expect(own(f)).toMatchObject({ step: 'tell', card: 'A2' });
  model.tick(f.state, []);
  const locked = model.list(f.state, .5).find(it => it.kind === 'enemy' && it.id === body.id)!;
  expect(draw(locked)).toBeUndefined();
  expect(draw(locked, key + '_tell')).toBeDefined();
});

it('marches into stance, then lifts the cage and plants the lance only in the two protected breaks', () => {
  const f = lordFixture({ land: 6, rider: false });
  warn(f);
  const body = lordBody(f);
  const look = 'enemy_la6_the_ashen_monarch';
  function pose(extra = 0, w = 508) {
    const fight = f.state.boss!, act = body.act!, phase = fight.phase!;
    const actor = item('enemy', { look, picture: phase > 1 ? phase : undefined,
      flags: extra | (body.targetable ? 0 : FLAG.untargetable), state: fight.pose,
      stateSince: act.since, until: act.until, card: act.card });
    return lordBendLA6(actor, recorder(0, f.state.clock.tick).sink,
      'field-la6/' + look + (phase > 1 ? '_phase' + phase : ''), 0, 0, w, 264, 0);
  }
  function protectedStep(state: string) {
    expect(f.state.boss!.pose).toBe(state);
    expect(pose(FLAG.reduceMotion)).toBeUndefined();
    const frames = [];
    while (f.state.boss!.pose === state) {
      const b = pose()!;
      expect(b.from).toBe(-30);
      expect(pose(0, -508)!.dx).toBeCloseTo(-b.dx);
      frames.push(b);
      tick(f);
    }
    expect(Math.hypot(frames.at(-1)!.dx, frames.at(-1)!.dy)).toBe(0);
    expect(pose()).toBeUndefined();
    return frames;
  }
  const walk = protectedStep('entry');
  expect(walk.some(b => b.dx > 10)).toBe(true);
  expect(walk.some(b => b.dx < -10)).toBe(true);
  const k = f.ctx.ticks(0.85);
  toGate(f);
  const lift = protectedStep('break');
  expect(lift[0]!.dy).toBeGreaterThan(lift[k]!.dy);
  expect(lift[2*k]!.dx).toBeLessThan(lift[k]!.dx);
  toGate(f);
  const plant = protectedStep('break');
  expect(plant[0]!.dy).toBeLessThan(plant[k]!.dy);
  expect(plant[2*k]!.dy).toBeLessThan(0);
  expect(plant[2*k]!.to).toBeLessThan(plant[k]!.to);
});

it('recoils between the real Hung Chain disk and reverse fan, then sweeps to the back edge', () => {
  const f = lordFixture({ land: 6, rider: false });
  const body = enter(f);
  toPhase(f, 2);
  const look = 'enemy_la6_the_ashen_monarch';
  function bend(flags = 0, suffix = '_phase2', width = 508) {
    const act = body.act!;
    const actor = item('enemy', { look, picture: 2, flags, state: act.state, card: act.card,
      stateSince: act.since, until: act.until });
    return lordBendLA6(actor, recorder(0, f.state.clock.tick).sink,
      'field-la6/' + look + suffix + '_' + act.state, 0, 0, width, 264, 0);
  }
  untilStep(f, 'strike', 'A6');
  expect(bend(FLAG.reduceMotion)).toBeUndefined();
  expect(bend(0, '_phase3')).toBeUndefined();
  const beats = new Set<string>();
  let last = Infinity;
  while (body.act!.state === 'strike') {
    const live = hazards(f).find(h => h.phase === 'live');
    const b = bend()!;
    if (!live) {
      beats.add('gap');
      expect(b.dy).toBeLessThan(0);
    } else if (live.own['part'] === 'disk') {
      beats.add('disk');
      expect(b.dy).toBeGreaterThan(0);
    } else {
      beats.add('fan');
      expect(b.dx).toBeLessThan(last);
      expect(bend(0, '_phase2', -508)!.dx).toBe(-b.dx);
      last = b.dx;
    }
    tick(f);
  }
  expect([...beats]).toEqual(['disk', 'gap', 'fan']);
  expect(last).toBeLessThan(0);
  expect(bend()).toBeUndefined();
});
