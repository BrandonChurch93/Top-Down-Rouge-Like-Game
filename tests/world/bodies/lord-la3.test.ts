import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { lordBendLA3 } from '../../../src/world/bodies/lord-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, rideRound, tick, toGate, toPhase, untilStep, warn } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it('plants the Baron through the B1 approach and releases the standing cut on reaching range', () => {
  const f = lordFixture({ land: 3 }), model = new SceneModel();
  const boss = enter(f);
  const key = 'field-la3/enemy_la3_the_drowned_baron';
  const frame = () => {
    model.tick(f.state, f.ctx.takeEvents());
    return model.list(f.state, 0).find(q => q.kind === 'enemy' && q.id === boss.id)!;
  };
  const draw = (body: ReturnType<typeof frame>, cut = key, face = 1) =>
    lordBendLA3(body, recorder(0, f.state.clock.tick).sink, cut, 0, 0, face, 1, 0);
  const shifts: number[] = [], drops: number[] = [];
  for (let i = 0; i < f.ctx.ticks(.65); i++) {
    rideRound(f, 5, Math.PI/2);
    tick(f);
    const body = frame();
    expect(body.state).toBe('approach');
    expect(body.speed).toBeGreaterThan(0);
    const walk = draw(body)!;
    expect(bendWeight(walk, -.15)).toBe(0);
    shifts.push(walk.dx);
    drops.push(walk.dy);
    if (!i) {
      expect(draw(body, key, -1)!.dx).toBeCloseTo(-walk.dx);
      expect(draw(body, key + '_phase2')).toBeUndefined();
      expect(draw({ ...body, speed: 0 })).toBeUndefined();
      expect(draw({ ...body, heldSince: 0 })).toBeUndefined();
      expect(draw({ ...body, flags: FLAG.reduceMotion })).toBeUndefined();
      expect(draw({ ...body, pale: 0 })).toBeUndefined();
      expect(draw({ ...body, deadAt: 0 })).toBeUndefined();
    }
  }
  expect(Math.min(...shifts)).toBeLessThan(-.04);
  expect(Math.max(...shifts)).toBeGreaterThan(.04);
  expect(Math.max(...drops)).toBeGreaterThan(.05);
  expect(Math.min(...drops)).toBeLessThan(-.03);
  inRange(f);
  tick(f);
  const tell = frame();
  expect(tell).toMatchObject({ state: 'tell', card: 'B1' });
  expect(draw(tell)).toBeUndefined();
});

it('seats the shouldered iron at entry and changes weight at both protected Baron gates', () => {
  const f = lordFixture({ land: 3 }), model = new SceneModel();
  warn(f);
  const frame = () => {
    model.tick(f.state, f.ctx.takeEvents());
    return model.list(f.state, 0).find(q => q.kind === 'enemy' && q.id === f.state.boss!.enemyId)!;
  };
  for (const phase of [1, 2, 3]) {
    if (phase > 1) toGate(f);
    const key = 'field-la3/enemy_la3_the_drowned_baron' + (phase === 1 ? '' : '_phase' + phase);
    let body = frame();
    expect(body.state).toBe(phase === 1 ? 'entry' : 'break');
    expect(body.picture ?? 1).toBe(phase);
    const draw = (flags = body.flags) => lordBendLA3({ ...body, flags },
      recorder(0, f.state.clock.tick).sink, key, 0, 0, 1, 1, 0);
    expect(draw(body.flags | FLAG.reduceMotion)).toBeUndefined();
    expect(draw(body.flags & ~FLAG.untargetable)).toBeUndefined();
    const end = body.until!, drops: number[] = [];
    while (f.state.clock.tick < end) {
      const bend = draw()!;
      expect(bendWeight(bend, phase === 3 ? -.25 : 0)).toBe(0);
      drops.push(bend.dy * bendWeight(bend, -.9));
      tick(f);
      body = frame();
    }
    expect(draw()).toBeUndefined();
    if (phase === 1) {
      expect(drops[0]).toBeGreaterThan(.15);
      expect(drops[f.ctx.ticks(1.5)]).toBeLessThan(0);
      expect(drops[f.ctx.ticks(2)]).toBeGreaterThan(0);
    } else {
      expect(drops[0]).toBeLessThan(0);
      expect(drops[f.ctx.ticks(.85)]).toBeGreaterThan(phase === 2 ? .22 : .12);
      expect(drops[f.ctx.ticks(1.7)]).toBeLessThan(0);
    }
    expect(Math.abs(drops[drops.length - 1]!)).toBeLessThan(.005);
  }
});

it.each([['B2', 2], ['B3', 1], ['B3', 2], ['B3', 3], ['B4', 2], ['B6', 3]] as const)(
  '%s follows the Baron clock in phase %i without carrying into recovery', (card, picture) => {
    const f = lordFixture({ land: 3 });
    const boss = enter(f);
    toPhase(f, picture);
    toTell(f, card, () => inRange(f));
    const base = 'field-la3/enemy_la3_the_drowned_baron' + (picture === 1 ? '' : '_phase' + picture);
    const draw = (flags = 0, face = 1) => {
      const a = boss.act!;
      const body = item('enemy', { picture, flags, card: a.card, state: a.state, stateSince: a.since, until: a.until });
      return lordBendLA3(body, recorder(0, f.state.clock.tick).sink, base + '_' + a.state, 0, 0, 320 * face, 223, 0);
    };
    expect(draw(FLAG.reduceMotion)).toBeUndefined();
    expect(draw(FLAG.open)).toBeUndefined();
    while (f.state.clock.tick < boss.act!.until - 1) tick(f);
    const loaded = draw()!;
    untilStep(f, 'strike', card);
    const first = draw()!;
    expect(draw(0, -1)!.dx).toBeCloseTo(-first.dx);
    if (card === 'B2') expect(first.dx).toBeGreaterThan(loaded.dx);
    if (card === 'B4' || card === 'B6') expect(first.dy).toBeLessThan(loaded.dy);
    let last = first, far = false, lull = false;
    while (boss.act?.state === 'strike') {
      const now = draw()!;
      if (card === 'B3') {
        const jet = hazards(f).find(h => h.phase === 'live');
        if (!jet) {
          expect(now.dy).toBeGreaterThan(0);
          lull = true;
        } else if (jet.own['part'] === 'near') expect(now.dy).toBeLessThan(0);
        else if (!far) {
          expect(lull).toBe(true);
          expect(now.dx).toBeGreaterThan(last.dx);
          far = true;
        }
      }
      last = now;
      tick(f);
    }
    if (card === 'B3') expect(far).toBe(true);
    if (card === 'B2') expect(last.dx).toBeLessThan(0);
    if (card === 'B4') expect(last.dy).toBeLessThan(first.dy);
    if (card === 'B6') expect(last.dy).toBeGreaterThan(first.dy);
    expect(draw()).toBeUndefined();
  });
