import { expect, it } from 'vitest';
import { buildData, fieldZoomChoices, makeFixture, STEER_GRID } from '../../../src/sim/contract/index';
import { layoutWindow, referenceWindow } from '../../../src/ui/window-rule';
import { windowView } from '../../../src/ui/hud-top';
import { buildModules } from '../../../src/sim/index';
import { bodyId, hostOf, underHud } from '../../../src/sim/enemies/index';
import { digging, underground } from '../../../src/sim/enemies/burrower';
import { RIDGE, ridges } from '../../../src/sim/enemies/ridges';

it.each([true, false])('LA4 Double Break checks its second seam beside a live ridge (hidden: %s)', (hidden) => {
  const data = buildData();
  const win = referenceWindow('phoneSideways', { width: 2556, height: 1179 });
  const lay = layoutWindow(win);
  const view = windowView(win, lay, data, 100);
  const { state, ctx, modules } = makeFixture({ data, modules: buildModules(), start: {
    level: 'LA4.6', view, fieldZoomStart: Math.min(...fieldZoomChoices(data)),
  } });
  const spawn = (name: string, dx: number, form: 'elite' | 'regular') =>
    modules.enemies.spawn(state, ctx, { body: bodyId(data, 'LA4', name), form,
      pos: { x: state.rider.pos.x + dx, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
  const worm = spawn('Dune Wyrmling', 2.9, 'elite');
  const raider = spawn('Jackal Raider', 20, 'regular');
  let first = false;
  let raised = false;
  let secondDig = false;
  let landed = false;
  let hit = false;
  let backAt = Infinity;
  for (let i = 0; i < 300; i++) {
    state.clock.tick++;
    // Evade the first strip, then draw the camera farther down during the second dig.
    const stop = hidden ? (secondDig ? 3.45 : 2.75) : 2.35;
    state.rider.steer.y = i >= backAt ? -STEER_GRID : first && state.rider.pos.y < stop ? STEER_GRID : 0;
    const below = underground(worm);
    modules.rider.move(state, ctx);
    modules.enemies.move(state, ctx);
    modules.rider.takeHits(state, ctx);
    for (const ev of ctx.takeEvents()) {
      if (ev.type === 'riderHit' && 'attack' in ev && ev.attack === 'Double Break') hit = true;
    }
    modules.enemies.cleanUp(state, ctx);
    modules.field.cleanUp(state, ctx);
    if (worm.act?.state === 'tell') first = true;
    if (!raised && worm.act?.state === 'recover') {
      raised = true;
      ridges.ended!(state, ctx, hostOf(state, ctx), raider, {
        at: { x: -1.1, y: 2 }, dir: { x: -1, y: 0 }, card: 'Cut-in, Pack Flanker', blocked: false,
      });
    }
    if (first && digging(worm)) secondDig = true;
    if (!secondDig || !below || underground(worm)) continue;
    landed = true;
    expect(state.hazards.some(h => h.own['hand'] === RIDGE && h.phase === 'live')).toBe(true);
    expect(underHud(state, worm.pos, worm.radius)).toBe(hidden);
    const strip = state.hazards.find(h => h.ownerId === worm.id && h.mark?.kind === 'fissure');
    if (hidden) {
      expect(strip).toBeUndefined();
      expect(worm.targetable).toBe(true);
      expect(worm.onScreenTick).toBe(state.clock.tick);
    } else {
      expect(strip?.liveAt).toBe(state.clock.tick + ctx.ticks(0.9));
    }
    // Return through the second strip just as it strikes, from the two different distances.
    backAt = i + (hidden ? 6 : 22);
  }
  expect(landed).toBe(true);
  expect(hit).toBe(!hidden);
});
