import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { weaponLines } from '../../../src/world/effects';
import { recorder } from './run';

it('shows the grazing edge of the first Frost Horn strike while its sheet loads', () => {
  const start = firstRideStart(), horn = 'frost_horn';
  const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: horn } },
    1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const angle = settingNumbers('w_horn_angle_deg')[0]! * Math.PI / 360;
  const reach = settingNumbers('w_horn_length_L')[0]!;
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: 2, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  const d = .72 * reach, offset = foe.hurtRadius - .005;
  foe.pos = { x: d * Math.cos(angle) - offset * Math.sin(angle),
    y: d * Math.sin(angle) + offset * Math.cos(angle) };
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(2);
  const scene = new SceneModel();
  const { frames, sheets } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(key => ready || !sheets[frames[key]?.sheet]?.group ? frames[key] : null)
    .find(line => line.look === horn)!.painter;
  for (let i = 0; i < ctx.ticks(1); i++) {
    const { events } = sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]);
    scene.tick(state, events);
    if (!events.some(e => e.type === 'enemyHit' && e.weapon === horn && e.id === foe.id)) continue;
    const gust = scene.list(state, 1).find(o => o.look === horn && o.state === 'live' && o.kind === 'shape')!;
    const draw = () => {
      const rec = recorder();
      paint(gust, { ...rec.sink, now: state.clock.tick, flashing: 'off' });
      return rec.pictures.filter(p => p.alpha > 0);
    };
    const cold = draw();
    expect(cold.some(p => p.frame === 'fx-frost/breath-60')).toBe(true);
    const ice = cold.find(p => p.frame === 'body-ice/row' && p.rot > 0)!;
    expect(ice).toBeDefined();
    expect(ice.rot).toBeCloseTo(angle);
    expect(Math.hypot(ice.x - foe.pos.x, ice.y - foe.pos.y)).toBeCloseTo(offset);
    expect(ice.sy).toBeGreaterThan(0);
    expect(ice.ay).toBe(1);
    ready = true;
    expect(draw().map(p => p.frame)).toEqual(['fx-horn/gust-60']);
    return;
  }
  throw new Error('No glancing Frost Horn hit');
});
