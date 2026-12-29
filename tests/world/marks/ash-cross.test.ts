import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { CHEVRON, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { bossFixture, enter, rideTo, tick, until } from '../../sim/boss/helpers';
import { inPart, recorder } from './raster';

it('lets the rider cross behind the Wyrm while the second arm goes from preview to directed tell', () => {
  const f = bossFixture({ level: 'LA6.8', rider: true });
  enter(f, 0);
  const { state } = f, fight = state.boss!, role = skylordOwn(fight);
  const scene = new SceneModel();
  const { palette } = paintNumbers();
  const hurt = f.data.number('rider_hurt_radius_L');
  until(f, () => role.dive === 1 && fight.pose === 'tell', 'first Twin Cinder Cross');
  const first = role.hazard, preview = role.preview;
  const { x0, y0, x1, y1, length } = role.lane;
  const ux = (x1 - x0) / length, uy = (y1 - y0) / length;
  const origin = { ...state.rider.pos };
  const lane = (forward: number, across: number) => ({
    x: origin.x + ux * forward - uy * across, y: origin.y + uy * forward + ux * across,
  });
  const draw = (id: number) => {
    const row = scene.list(state, 1).find(i => i.kind === 'hazard' && i.id === id && !i.edges)!;
    const { parts, sink } = recorder(1 / 64, state.clock.tick);
    hazard(row, sink);
    return parts;
  };
  rideTo(f, lane(-2.4, 1.8));
  until(f, () => role.phase === 'strike', 'first pass');
  let across = 1.8, crossed = false;
  while (role.dive === 1 && role.phase === 'strike') {
    scene.tick(state, []);
    const h = state.hazards.find(v => v.id === first)!;
    if (h.shape.kind !== 'box') throw new Error('Expected a diving front');
    const back = (h.shape.x - h.shape.hx - origin.x) * ux + (h.shape.y - h.shape.hy - origin.y) * uy;
    if (back > -2.4 + hurt && across > -2) {
      const justBehind = lane(back - hurt - .09, 0);
      expect(shapeTouchesRider(h.shape, justBehind, justBehind, hurt)).toBe(false);
      const parts = draw(first);
      expect(parts.some(p => p.colour === palette.fill && inPart(p, justBehind.x, justBehind.y))).toBe(false);
      across -= .09;
      const next = lane(-2.4, across);
      expect(shapeTouchesRider(h.shape, state.rider.pos, next, hurt)).toBe(false);
      rideTo(f, next);
      if (across < 0) crossed = true;
    }
    const outline = draw(preview);
    const dashes = outline.filter(p => p.shape === 'box' && p.colour === palette.bright);
    expect(dashes.length).toBeGreaterThan(4);
    expect(dashes.every(p => p.sx <= f.data.number('mark_preview_dash_L'))).toBe(true);
    expect(outline.some(p => p.colour === palette.fill || p.alpha === CHEVRON.fillOf)).toBe(false);
    tick(f);
  }
  expect(crossed).toBe(true);
  expect(role.dive).toBe(2);
  expect(role.phase).toBe('tell');
  scene.tick(state, []);
  expect(scene.list(state, 1).some(i => i.kind === 'hazard' && i.id === first)).toBe(false);
  const approaching = draw(role.hazard);
  expect(approaching.some(p => p.colour === palette.fill)).toBe(true);
  expect(approaching.some(p => p.alpha === CHEVRON.fillOf)).toBe(true);
  until(f, () => role.phase === 'strike', 'second pass');
  const safe = state.rider.pos;
  while (role.phase === 'strike') {
    const front = state.hazards.find(h => h.id === preview)!;
    expect(shapeTouchesRider(front.shape, safe, safe, hurt)).toBe(false);
    tick(f);
  }
  until(f, () => role.phase === 'perch', 'open perch');
  scene.tick(state, []);
  expect(scene.list(state, 1).some(i => i.kind === 'hazard' && i.id === preview)).toBe(false);
});
