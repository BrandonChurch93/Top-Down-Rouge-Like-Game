import { expect, it } from 'vitest';
import { buildData, fieldZoomChoices, makeFixture, setViewBase, STEER_GRID } from '../../../src/sim/contract/index';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';
import { windowView } from '../../../src/ui/hud-top';
import { buildModules } from '../../../src/sim/index';
import { bodyId, underHud } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';

const echo = 'Echo Dive, elite Flier';

it.each(['shadow hidden', 'rim hidden', 'clear'])('Echo Dive after the camera follows the dodge: %s', visibility => {
  const data = buildData();
  const win = referenceWindow('phoneSideways', { width: 2556, height: 1179 });
  const view = windowView(win, layoutWindow(win), data, 100);
  const { state, ctx, modules } = makeFixture({ data, modules: buildModules(), start: {
    level: 'LA5.6', view, fieldZoomStart: Math.min(...fieldZoomChoices(data)),
  } });
  const bird = modules.enemies.spawn(state, ctx, { body: bodyId(data, 'LA5', 'Crag Wyvern'), form: 'elite',
    pos: { x: state.rider.pos.x + 2, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
  const step = () => {
    state.clock.tick++;
    modules.rider.move(state, ctx);
    modules.enemies.move(state, ctx);
    modules.rider.takeHits(state, ctx);
    modules.enemies.cleanUp(state, ctx);
    modules.field.cleanUp(state, ctx);
  };
  for (let i = 0; i < 300 && bird.act?.state !== 'tell'; i++) step();
  expect(bird.act?.card).toBe(echo);
  const ring = () => state.hazards.find(h => h.ownerId === bird.id && h.mark?.kind === 'dive');
  const first = ring()!;
  const retry = first.endAt + ctx.ticks(num(echo, 'recovery_s'));
  const axis = visibility === 'shadow hidden' ? 'y' : 'x';
  const stop = state.rider.pos[axis] + 3.1;
  while (state.clock.tick < retry - 1) {
    state.rider.steer[axis] = state.rider.pos[axis] < stop ? STEER_GRID : 0;
    step();
  }
  expect(bird.act?.state).toBe('recover');
  const distance = Math.hypot(bird.pos.x - state.rider.pos.x, bird.pos.y - state.rider.pos.y);
  expect(distance).toBeGreaterThan(num(echo, 'rangeFrom_L'));
  expect(distance).toBeLessThan(num(echo, 'range_L'));
  if (visibility === 'rim hidden') {
    // Only the painted edge, not the hurt disk or the old shadow, meets the panel.
    const v = state.view;
    const offset = num(echo, 'secondRingRadius_L') + data.number('mark_paint_outset_L') / 2;
    setViewBase(state, v.base.w, v.base.h, v.base.hudTop, [{
      part: 'slots', x: (state.rider.pos.x + offset - v.x + v.w / 2) / v.zoom,
      y: (state.rider.pos.y - v.y + v.h / 2) / v.zoom - .5, w: 1, h: 1,
    }]);
  }
  expect(underHud(state, bird.pos, bird.radius)).toBe(visibility === 'shadow hidden');
  const hp = state.rider.hp;
  step();
  const second = ring();
  const landing = retry + ctx.ticks(num(echo, 'secondTell_s')) + ctx.ticks(num(echo, 'descent_s'));
  if (visibility !== 'clear') {
    expect(second).toBeUndefined();
    expect(bird.targetable).toBe(true);
  } else {
    expect(second?.id).not.toBe(first.id);
    expect(second?.liveAt).toBe(landing);
  }
  while (state.clock.tick < landing - 1) step();
  expect(state.rider.hp).toBe(hp);
  step();
  expect(state.rider.hp < hp).toBe(visibility === 'clear');
});
