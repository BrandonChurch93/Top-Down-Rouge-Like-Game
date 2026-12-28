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
import { made, put, step } from '../../sim/weapons/made_loop';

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
