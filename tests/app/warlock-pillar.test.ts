import { expect, it } from 'vitest';
import { courtyardPillars } from '../../src/data/index';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, ticksOf } from '../../src/sim/index';
import { bodyId } from '../../src/sim/enemies/index';
import { hazard } from '../../src/world/marks/paint';
import { paintNumbers } from '../../src/world/marks/numbers';
import { recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it('keeps the Warlock’s moving lock visible across a courtyard pillar that does not stop the orb', () => {
  const scene = new SceneModel();
  const p = courtyardPillars()[0]!;
  const x = p.x_L, y = -p.y_L;
  let caster = -1, warnedOrb = -1, passed = false;
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire(s, ctx) {
      if (caster >= 0 || s.clock.tick < ticksOf(1)) return;
      caster = m.enemies.spawn(s, ctx, { body: bodyId(ctx.data, 'LA6', 'Brimstone Warlock'),
        form: 'namedElite', pos: { x: x - 1.5, y }, hpMult: 1, hp: null, slot: -1 }).id;
    } } };
  });
  core.rideAt('LA6.3');
  const s = core.state()!;
  s.rider.pos.x = x + 2;
  s.rider.pos.y = y;
  const bright = paintNumbers().palette.bright;
  core.onStep = (state, events) => scene.tick(state, events);
  for (let i = 0; i < ticksOf(8) && !passed; i++) {
    expect(core.step()).toBe(true);
    const h = s.hazards.find(v => v.ownerId === caster && v.own['form'] === 'shot');
    if (h?.id === warnedOrb && h.phase === 'live' && h.shape.kind === 'capsule') {
      passed = h.shape.x1 > x + core.data.number('prop_small_radius_L');
      continue;
    }
    if (!h || h.phase !== 'tell' || warnedOrb >= 0) continue;
    const rows = scene.list(s, 0);
    const ground = rows.find(v => v.kind === 'hazard' && v.id === h.id && !v.line);
    if (!ground) continue;
    const floor = recorder(.026, s.clock.tick);
    hazard(ground, floor.sink);
    const head = floor.parts.find(v => v.shape === 'box' && v.colour === bright &&
      Math.hypot(v.x - x, v.y - y) < .4 && v.sx < .1);
    if (!head) continue;
    const pillar = rows.find(v => v.kind === 'solid' && v.x === x && v.y === y)!;
    const edge = rows.find(v => v.kind === 'hazard' && v.id === h.id && v.edges)!;
    expect(rows.indexOf(pillar)).toBeGreaterThan(rows.indexOf(ground));
    expect(rows.indexOf(edge)).toBeGreaterThan(rows.indexOf(pillar));
    const top = recorder(.026, s.clock.tick);
    Object.assign(top.sink, { laidBox: () => null, riderBox: () => null, coverBox: () => null });
    hazard(edge, top.sink);
    expect(top.parts).toContainEqual(head);
    warnedOrb = h.id;
  }
  expect(warnedOrb).toBeGreaterThanOrEqual(0);
  expect(passed).toBe(true);
});
