import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { weaponLines } from '../../../src/world/effects/index';
import { recorder } from './run';

it('shows the first Horn hit and turn on resident frost until the gust sheet arrives', () => {
  const horn = 'frost_horn';
  const sim = createSim({ ...firstRideStart(), firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  modules.cards.grant(state, ctx, horn);
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -2.5, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(2);
  const scene = new SceneModel();
  const { frames, sheets } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  let ready = false;
  const paint = weaponLines(key => !ready && key.startsWith('fx-horn/') ? null : frames[key])
    .find(line => line.look === horn)!.painter;
  const step = (side: -1 | 1) => {
    const { events } = sim.step([{ type: 'face', side, x: side * 1000, y: 0 }]);
    scene.tick(state, events);
    return events.some(e => e.type === 'enemyHit' && e.weapon === horn && e.id === foe.id);
  };
  let hit = false;
  for (let i = 0; i < ctx.ticks(1) && !hit; i++) hit = step(-1);
  expect(hit).toBe(true);
  const cast = state.shapes.find(s => s.weapon === horn && s.phase === 'live')!;
  const draw = () => {
    const item = scene.list(state, 1).find(q => q.kind === 'shape' && q.id === cast.id)!;
    const rec = recorder();
    paint(item, { ...rec.sink, now: state.clock.tick });
    return rec.pictures.filter(p => p.alpha > 0);
  };
  const breath = 'fx-frost/breath-60';
  const frame = frames[breath];
  expect(sheets[frame.sheet].group).toBeUndefined();
  const length = settingNumbers('mutation_frost_winter_crown')[1]!;
  for (const side of [-1, 1] as const) {
    if (side === 1) step(side);
    const cone = state.shapes.find(s => s.id === cast.id)!.shape;
    if (cone.kind !== 'sector') throw Error('Expected live gust');
    const frost = draw()[0]!;
    expect(frost).toMatchObject({ frame: breath, x: cone.x, y: cone.y, rot: cone.dir, ax: frame.ax, ay: frame.ay });
    expect(frost.sx / frame.wL * length).toBeCloseTo(cone.rOuter);
    expect(frost.sy / frame.hL * length).toBeCloseTo(cone.rOuter);
  }
  ready = true;
  const restored = draw().map(p => p.frame);
  expect(restored).toContain('fx-horn/gust-60');
  expect(restored).not.toContain(breath);
});
