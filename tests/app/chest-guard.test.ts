import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { buildModules, STEER_GRID, ticksOf } from '../../src/sim';
import { bodyId } from '../../src/sim/enemies';
import { SEED, windowOf } from './helpers';

it('J24: one full live safety window after the last reward, not after Collect or Pause', () => {
  let queued = false;
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, modules: () => {
    const m = buildModules();
    return { ...m, field: { ...m.field, collect(s, ctx) {
      if (s.clock.tick === 2) m.enemies.spawn(s, ctx, {
        body: bodyId(ctx.data, 'LA1', 'Boar Raider'), form: 'regular', pos: { x: 4, y: 2 }, hpMult: 1, hp: 200, slot: -1,
      });
      // Start safety covers the initial touch. Keep contact through the
      // entire reward window; steering below ends start safety on the pick.
      const foe = s.enemies.find(e => e.contact && !e.gone);
      if (foe) {
        foe.pos = { ...s.rider.pos };
        if (!queued) {
          queued = true;
          m.chests.drop(s, ctx, { ...s.rider.pos }, 'elite');
          m.field.place(s, ctx, { kind: 'gem', pos: { ...s.rider.pos }, xp: m.cards.xpForNextLevel(s, ctx) });
        }
      }
      m.field.collect(s, ctx);
    } } };
  } });
  core.act('menu.title.ride');
  const s = core.state()!;
  for (let i = 0; i < 200 && !s.run.overlay; i++) core.step();
  expect(s.run.overlay?.kind).toBe('chest');
  const frozen = s.clock.tick, hp = s.rider.hp;
  const span = ticksOf(core.data.number('overlay_safety_s'));
  for (let i = 0; i < 500 && (s.run.overlay?.kind !== 'chest' || s.run.overlay.stage !== 'summary' ||
    core.ui().chestShow || core.fading() || s.run.gateTick < s.run.overlay.inputFrom); i++) core.step();
  expect(core.act('run.chest.collect')).toBe('input');
  core.step();
  expect(s.run.overlay?.kind).toBe('hand');
  for (let i = 0; i < 300 && core.ui().handMoment?.name !== 'rest'; i++) core.step();
  expect(s.clock.tick).toBe(frozen);
  expect(s.rider.safetyUntil).toBe(0);
  core.steer(STEER_GRID, 0);
  expect(core.act('card:0')).toBe('input');
  for (let i = 0; i < 300 && s.run.overlay; i++) core.step();
  expect(s.clock.tick).toBe(frozen + 1);
  expect(s.rider.own['startSafe']).toBeUndefined();
  const deadline = s.rider.safetyUntil;
  core.act('pause'); core.step();
  expect(s.run.pause).not.toBeNull();
  for (let i = 0; i < span; i++) core.step();
  expect(s.clock.tick).toBe(frozen + 1);
  core.act('run.pause.resume'); core.step();
  expect(s.rider.safetyUntil).toBe(deadline);
  for (let i = 0; i < span && s.clock.tick < frozen + span; i++) core.step();
  expect(s.clock.tick).toBe(frozen + span);
  expect(s.rider.hp).toBe(hp);
  core.step();
  expect(s.rider.hp).toBeLessThan(hp);
});
