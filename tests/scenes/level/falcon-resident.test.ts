import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { FALCON_FRAME, FALCON_STRIKE, FALCONS } from '../../../src/world/effects/falcons';
import { recorder } from './run';

it('keeps the LA7.3 Falcon on its prey with only resident art until the bird sheet returns', () => {
  const birds = 'storm_falcons';
  const sim = createSim({ ...firstRideStart(), level: 'LA7.3', firstRun: false, poolUnlocks: [birds] },
    20261204, 'computer', buildModules());
  const { state, ctx, data, modules } = sim;
  modules.cards.grant(state, ctx, birds);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la7_redcap_cutthroat', form: 'regular',
    pos: { x: 5, y: 1 }, hpMult: 1, hp: 500, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  const scene = new SceneModel();
  const { frames, sheets } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(key => {
    const f = frames[key];
    return f && (!sheets[f.sheet].group || (ready && key === FALCON_FRAME)) ? f : null;
  }).find(l => l.look === birds)!.painter;
  let id: number | undefined;
  for (let i = 0; i < ctx.ticks(2); i++) {
    const { events } = sim.step([]);
    scene.tick(state, events);
    id ??= state.shapes.find(s => s.weapon === birds && s.flight)?.id;
    if (id === undefined) continue;
    const row = scene.list(state, 1).find(r => r.kind === 'shape' && r.id === id && r.look === birds)!;
    const draw = (danger: boolean) => {
      const rec = recorder();
      paint(row, { ...rec.sink, now: state.clock.tick, flashing: 'off', markOver: () => danger });
      return rec.pictures;
    };
    const plain = draw(false), lane = draw(true);
    expect(plain.filter(p => p.frame === 'mount-destrier/raised-wing')).toHaveLength(2);
    const core = plain.find(p => p.frame === 'fx-wispbolt/wispbolt')!;
    expect(core.x).toBeCloseTo(row.x);
    expect(core.alpha).toBeGreaterThan(0);
    expect(lane.every(p => !p.add && p.alpha <= data.number('effect_in_mark_alpha'))).toBe(true);
    if (!events.some(e => e.type === 'weaponFired' && e.weapon === birds && e.beat === 'land')) {
      expect(core.y).toBeCloseTo(row.y - data.number('shot_flight_height_L') * FALCONS.low);
      expect(plain.some(p => p.frame === FALCON_STRIKE)).toBe(false);
      continue;
    }
    expect(events.some(e => e.type === 'enemyHit' && e.id === foe.id && e.weapon === birds)).toBe(true);
    const strike = lane.find(p => p.frame === FALCON_STRIKE)!;
    expect([strike.x, strike.y]).toEqual([foe.pos.x, foe.pos.y]);
    expect(strike.alpha).toBeGreaterThan(0);
    ready = true;
    const restored = draw(false);
    expect(restored.some(p => p.frame === FALCON_FRAME)).toBe(true);
    expect(restored.some(p => p.frame === core.frame || p.frame === 'mount-destrier/raised-wing')).toBe(false);
    return;
  }
  throw Error('No Falcon landed');
});
