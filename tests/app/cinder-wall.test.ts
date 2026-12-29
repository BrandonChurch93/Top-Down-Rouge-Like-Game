import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, ticksOf } from '../../src/sim/index';
import { clippedAt, STEER_GRID, type Hazard } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/index';
import { PULSE } from '../../src/sim/enemies/landrule';
import { hazard } from '../../src/world/marks/paint';
import { paintNumbers } from '../../src/world/marks/numbers';
import { inPart, recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it('keeps three warning coals on the exposed side of a wall until the Hellhound pulse lands', () => {
  const scene = new SceneModel();
  let pulse: Hazard | undefined;
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire(s, ctx) {
      if (pulse || s.rider.pos.y > -ctx.data.number('bridge_width_L') / 2 + 1.5) return;
      const pos = { x: s.rider.pos.x + 2, y: s.rider.pos.y };
      const e = m.enemies.spawn(s, ctx, { body: bodyId(ctx.data, 'LA6', 'Hellhound'), form: 'regular',
        pos, hpMult: 1, hp: null, slot: -1 });
      e.pos.y = -ctx.data.number('bridge_width_L') / 2 + e.radius + .01;
      m.enemies.kill(s, ctx, e.id, null);
      pulse = s.hazards.find(h => h.own['hand'] === PULSE);
    } } };
  });
  core.rideAt('LA6.5');
  const s = core.state()!;
  core.onStep = (state, events) => scene.tick(state, events);
  core.steer(0, -STEER_GRID);
  for (let i = 0; i < ticksOf(8) && !pulse; i++) expect(core.step()).toBe(true);
  core.steer(0, 0);
  expect(pulse).toBeDefined();
  const h = pulse!;
  if (h.shape.kind !== 'circle') throw new Error('missing Hellhound pulse');
  const { x, y, r } = h.shape;
  const safe = y - r * .9, exposed = y + r * .9;
  expect(clippedAt(s, h, x, safe)).toBe(true);
  expect(clippedAt(s, h, x, exposed)).toBe(false);
  const row = () => scene.list(s, 0).find(v => v.kind === 'hazard' && v.id === h.id && !v.line && !v.edges);
  const bright = paintNumbers(undefined, undefined).palette.bright;
  while (s.clock.tick < h.endAt) {
    const item = row()!;
    const { sink, parts } = recorder(.026, s.clock.tick);
    hazard(item, sink);
    expect(parts.some(p => inPart(p, x, safe))).toBe(false);
    if (s.clock.tick < h.liveAt) {
      expect(parts.filter(p => p.shape === 'disc' && p.colour === bright)).toHaveLength(3);
    } else expect(parts.some(p => inPart(p, x, exposed))).toBe(true);
    expect(core.step()).toBe(true);
  }
  expect(row()).toBeUndefined();
});
