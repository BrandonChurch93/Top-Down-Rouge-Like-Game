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
