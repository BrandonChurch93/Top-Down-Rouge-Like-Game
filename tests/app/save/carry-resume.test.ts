import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { fusions, settingNumber } from '../../../src/data/index';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, resumeRide } from '../../../src/sim/index';
import { riderPainter } from '../../../src/world/rider/index';

it('keeps the equipped bow and boar after a fusion consumes the Longbow and the ride reopens', async () => {
  const loadout = { starter: 'longbow', mount: 'mount_giant_boar' };
  const door = memoryDoor(), saves = createSaves({ door });
  await saves.open();
  const sim = createSim({ ...firstRideStart(), loadout, firstRun: false,
    poolUnlocks: ['storm_falcons', 'longbow'] }, 16897, 'computer', buildModules());
  await saves.beginRun(sim.saved());
  const { state, ctx, modules } = sim;
  const [id, recipe] = Object.entries(fusions).find(([, f]) => f.parents.includes(loadout.starter))!;
  for (const p of recipe.parents) {
    const rank = state.build.weapons.find(w => w.item === p)?.rank ?? 0;
    for (let i = rank; i < settingNumber('rank_cap'); i++) modules.cards.grant(state, ctx, p);
  }
  modules.weapons.applyRecipe(state, ctx, modules.weapons.readyRecipes(state, ctx).find(r => r.into === id)!);
  sim.step([{ type: 'background' }]);
  expect((await saves.checkpoint(sim.saved(), 'background')).saved).toBe(true);
  const { run } = await createSaves({ door }).open();
  if (run.kind !== 'ready') throw Error(run.kind);
  const resumed = resumeRide(run.state, buildModules());
  resumed.step([{ type: 'resume' }]);
  expect(resumed.state.build.weapons.map(w => w.item)).toEqual([id]);
  const rider = asWorldItem(new SceneModel().list(resumed.state, 1).find(isKnight)!);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const layers: string[] = [];
  riderPainter(name => frames[name] ?? null)(rider, {
    now: resumed.state.clock.tick, picture: name => layers.push(name), add: () => {},
  });
  expect(layers.filter(k => k.startsWith('rider/knight'))).toEqual(['rider/knight-longbow']);
  expect(layers.some(k => k.startsWith('ride-mount_giant_boar/'))).toBe(true);
});
