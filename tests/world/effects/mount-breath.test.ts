import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { mutationLines } from '../../../src/world/effects/index';
import { MUTATION_FROST } from '../../../src/world/effects/mutations';
import { riderPainter } from '../../../src/world/rider/index';
import { recorder } from '../../scenes/level/run';
import { start } from '../../sim/integration/bed';
import { firstOf, made, put, step } from '../../sim/weapons/made_loop';

it.each([1, -1])('connects the Sabre Cat nose to Winter Crown on a vertical turn from side %i', side => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (name: string) => frames[name] ?? null;
  const run = made('LA1.5', { id: 'frost_horn', rank: 1, form: 'evolved' },
    { loadout: { ...start.loadout, mount: 'mount_sabre_cat' } });
  const { state, ctx } = run.sim;
  const [seconds, reach] = settingNumbers('mutation_frost_winter_crown');
  const period = ctx.ticks(seconds!);
  const scene = new SceneModel();
  register('rider', ANY, ANY, riderPainter(book));
  register('shape', MUTATION_FROST, ANY, mutationLines(book).find(l => l.look === MUTATION_FROST)!.painter);
  try {
    for (let i = 0; i < period; i++) {
      scene.tick(state, step(run, i === period - 5 ? [{ type: 'steer', x: side * STEER_GRID, y: 0 }] : []));
    }
    const { x, y } = state.rider.pos;
    const foe = put(run, firstOf('Swarmer').body, { x, y: y - reach! / 2 }, 100);
    const outside = put(run, foe.body, { x: x + side * reach! / 2, y }, 100);
    scene.tick(state, step(run, [{ type: 'steer', x: 0, y: -STEER_GRID }]));
    expect(foe.status['frozenUntil']).toBeGreaterThan(state.clock.tick);
    expect(outside.stunUntil).toBeLessThanOrEqual(state.clock.tick);
    const items = scene.list(state, 1);
    const rider = items.find(o => o.kind === 'rider' && o.mountId === 'mount_sabre_cat')!;
    const cone = items.find(o => o.look === MUTATION_FROST && o.shape === 'sector')!;
    const rec = recorder();
    const sink = { ...rec.sink, now: state.clock.tick + 1 };
    layItem(rider, sink);
    layItem(cone, sink);
    const cat = rec.pictures.find(p => p.frame.startsWith('ride-mount_sabre_cat/gallop'))!;
    expect(Math.sign(cat.sx)).toBe(side);
    const ice = rec.pictures.find(p => p.frame === 'fx-frost/breath-60')!;
    expect(ice.alpha).toBeGreaterThan(0);
    expect(ice.x).toBeCloseTo(state.rider.pos.x);
    expect(ice.y).toBeCloseTo(state.rider.pos.y);
    expect(Math.sin(ice.rot) * Math.sign(ice.sx)).toBeCloseTo(-1);
    expect(Math.abs(ice.sx) * (1 - ice.ax!)).toBeGreaterThan(ice.y - foe.pos.y);
    const plume = rec.pictures.find(p => p.frame === 'fx-frost/fall-60');
    expect(plume).toMatchObject({ x: cone.muzzle!.x, y: cone.muzzle!.y });
    // The trimmed gallop-3 nose is pixel (296, 237) on the 192 px/L source canvas.
    expect(cat.frame).toBe('ride-mount_sabre_cat/gallop-3');
    expect(plume!.x).toBeCloseTo(cat.x + side * (296 - 192) / 192);
    expect(plume!.y).toBeCloseTo(cat.y + (237 - 320) / 192);
    expect(Math.sign(-Math.sin(plume!.rot) * plume!.sy)).toBe(-side);
  } finally {
    unregister('shape', MUTATION_FROST, ANY);
    unregister('rider', ANY, ANY);
  }
});

it('shows the far Chill on the first breath tick as the War Wolf turns downfield', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (name: string) => frames[name] ?? null;
  const run = made('LA1.5', { id: 'frost_horn', rank: 1, form: 'base' },
    { loadout: { ...start.loadout, mount: 'mount_war_wolf' } });
  const { state, ctx } = run.sim;
  const [seconds, reach] = settingNumbers('mutation_frost_frost_breath');
  const period = ctx.ticks(seconds!);
  const scene = new SceneModel();
  register('rider', ANY, ANY, riderPainter(book));
  register('shape', MUTATION_FROST, ANY, mutationLines(book).find(l => l.look === MUTATION_FROST)!.painter);
  try {
    for (let i = 0; i < period; i++) {
      scene.tick(state, step(run, i === period - 5 ? [{ type: 'steer', x: STEER_GRID, y: 0 }] : []));
    }
    const { x, y } = state.rider.pos;
    const foe = put(run, 'enemy_la1_ogre_knight', { x, y: y + reach! * 0.94 });
    scene.tick(state, step(run, [{ type: 'steer', x: 0, y: STEER_GRID }]));
    expect(foe.status['chill']).toBeDefined();
    const items = scene.list(state, 1);
    const rider = items.find(o => o.kind === 'rider' && o.mountId === 'mount_war_wolf')!;
    const cone = items.find(o => o.look === MUTATION_FROST && o.shape === 'sector')!;
    const rec = recorder();
    const sink = { ...rec.sink, now: state.clock.tick };
    expect(layItem(rider, sink)).toBe(true);
    expect(rec.pictures.some(p => p.frame.startsWith('ride-mount_war_wolf/gallop'))).toBe(true);
    expect(layItem(cone, sink)).toBe(true);
    const fall = rec.pictures.find(p => p.frame.startsWith('fx-frost/fall-'))!;
    expect(fall).toMatchObject({ x: cone.muzzle!.x, y: cone.muzzle!.y });
    const ice = rec.pictures.filter(p => /^fx-frost\/(front|breath)-/.test(p.frame));
    expect(ice.some(p => p.alpha > 0 && p.x === cone.x && p.y === cone.y &&
      Math.abs(p.rot - Math.PI / 2) < 0.001 && p.sy > 0 &&
      p.sx * (1 - p.ax!) >= foe.pos.y - cone.y)).toBe(true);
  } finally {
    unregister('shape', MUTATION_FROST, ANY);
    unregister('rider', ANY, ANY);
  }
});
