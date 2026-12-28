import { expect, it } from 'vitest';
import type { WorldItem } from '../../src/contracts/world';
import { levels } from '../../src/data/index';
import { SceneModel } from '../../src/scenes/level/model';
import { travelBendLA4 } from '../../src/world/bodies/travel-la4';
import { FLAG } from '../../src/world/sheets/words';
import { bossFixture, enter, rideRound, tick } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

const land = levels.find(l => l.number === 4)!;
it.each(['Breaker', 'Marksman', 'Bombardier', 'Warlord', 'Runner'] as const)('travels on the %s standing cut', role => {
  const lv = land.levels.find(l => l.fights.some(x => x.role === role && !x.strongerForm))!;
  const f = bossFixture({ level: `LA4.${lv.level}` });
  const e = enter(f, lv.fights.findIndex(x => x.role === role && !x.strongerForm));
  const { state, ctx } = f;
  const scene = new SceneModel();
  // Knock the Khan off his post so his next rest includes the walk back.
  if (role === 'Warlord') {
    e.pos = { x: e.pos.x + .75, y: e.pos.y };
    rideRound(f, 2, 0);
  }
  let samples = 0, first;
  for (let i = 0; i < ctx.ticks(15); i++) {
    tick(f);
    if (!Math.hypot(e.vel.x,e.vel.y)) continue;
    state.run.gateTick = state.clock.tick;
    scene.tick(state, ctx.takeEvents());
    const item = scene.list(state, .5).find(x => x.id === e.id && x.kind === 'enemy')!;
    const now = state.clock.tick + .5;
    const bend = (extra: Partial<WorldItem> = {}, w = 1, time = now) =>
      travelBendLA4({ ...item, ...extra }, recorder(0, time).sink,
        (w < 0 ? 'field-la4-dread/' : 'field-la4/') + item.look, item.x, item.y, w, 1, 0);
    if (item.card || item.state !== 'rest' && item.state !== 'run' && item.state !== 'approach') {
      expect(bend()).toBeUndefined();
      continue;
    }
    const pose = bend()!;
    expect(pose).toBeDefined();
    expect(pose.to).toBeLessThan(pose.from);
    expect(pose.from).toBeLessThan(0);
    if (++samples === 1) {
      first = pose;
      expect(bend({}, -1)).toEqual({ ...pose, dx: -pose.dx });
      expect(bend({ heldTicks: 12 }, 1, now + 12)).toEqual(pose);
      for (const flags of [FLAG.reduceMotion, FLAG.open, FLAG.stunned, FLAG.leaving, FLAG.untargetable])
        expect(bend({ flags })).toBeUndefined();
      expect(bend({ speed: 0 })).toBeUndefined();
      expect(bend({ state: 'tell' })).toBeUndefined();
      expect(bend({ state: 'entry' })).toBeUndefined();
      expect(bend({ deadAt: now })).toBeUndefined();
    } else {
      expect(pose).not.toEqual(first);
      break;
    }
  }
  expect(samples).toBe(2);
});

it('beats through Skylord flight and hover, then breathes on the vulnerable cut', () => {
  const lv = land.levels.find(l => l.fights.some(x => x.role === 'Skylord' && !x.strongerForm))!;
  const f = bossFixture({ level: `LA4.${lv.level}` });
  const e = enter(f, lv.fights.findIndex(x => x.role === 'Skylord' && !x.strongerForm));
  const { state, ctx } = f;
  const scene = new SceneModel();
  const strokes = { flight: [], rest: [], toMiddle: [], perch: [], opening: [] } as Record<string, number[]>;
  for (let i = 0; i < ctx.ticks(35); i++) {
    tick(f);
    state.run.gateTick = state.clock.tick;
    scene.tick(state, ctx.takeEvents());
    const item = scene.list(state, .5).find(x => x.id === e.id && x.kind === 'enemy')!;
    const now = state.clock.tick + .5;
    const open = !!(item.flags & FLAG.open);
    const key = 'field-la4/' + item.look + (open ? '_open' : '');
    const bend = (extra: Partial<WorldItem> = {}, cut = key) =>
      travelBendLA4({ ...item, ...extra }, recorder(0, now).sink, cut, item.x, item.y, 1, 1, 0);
    const samples = strokes[item.state!];
    if (!samples || item.card) {
      expect(bend()).toBeUndefined();
      continue;
    }
    const grounded = item.state === 'perch' || item.state === 'opening';
    expect(open).toBe(grounded);
    expect(item.pose === 'air').toBe(!grounded);
    const pose = bend();
    expect(pose, item.state).toBeDefined();
    if (!samples.length) {
      expect(bend({ heldSince: now })).toBeUndefined();
      expect(bend({ deadAt: now })).toBeUndefined();
      expect(bend({ flags: item.flags | FLAG.reduceMotion })).toBeUndefined();
      expect(bend({}, key + '_strike')).toBeUndefined();
      expect(bend({ speed: 0 })).toEqual(pose);
    }
    samples.push(pose!.dy);
    if (strokes.opening.length >= ctx.ticks(1)) break;
  }
  for (const [phase, samples] of Object.entries(strokes)) {
    const range = Math.max(...samples) - Math.min(...samples);
    expect(range, phase).toBeGreaterThan(0);
    if (phase === 'flight' || phase === 'rest') expect(range).toBeGreaterThan(.12);
    if (phase === 'perch' || phase === 'opening') expect(range).toBeLessThan(.08);
  }
});
