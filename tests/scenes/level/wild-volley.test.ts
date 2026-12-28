import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { partnerRelic } from '../../../src/sim/cards/pool';
import { taughtBodies } from '../../../src/sim/director/index';
import { statusRow } from '../../../src/sim/weapons/frame';
import { weaponLines } from '../../../src/world/effects/index';
import { HUNT_ARROW } from '../../../src/world/effects/hunt';
import { data, level } from '../../sim/integration/bed';

it('keeps Winter’s airborne Freeze and points the first Hunt impacts along the new Chill arrows', () => {
  const bow = 'longbow', birds = 'storm_falcons', hunt = 'the_wild_hunt';
  const start = firstRideStart(), modules = buildModules();
  const sim = createSim({ ...start, firstRun: false, poolUnlocks: [birds], loadout: { ...start.loadout, starter: bow } },
    1, 'computer', { ...modules, enemies: { ...modules.enemies, move() {} } });
  const { state, ctx } = sim;
  const { cards, weapons, enemies, chests } = ctx.modules;
  const scene = new SceneModel();
  for (const id of [bow, birds]) {
    for (let i = Number(id === bow); i < data.number('rank_cap'); i++) cards.grant(state, ctx, id);
  }
  cards.grant(state, ctx, partnerRelic(bow));
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.kind === 'evolve')!);
  const spawn = (x: number, y: number) => enemies.spawn(state, ctx, {
    body: taughtBodies(data, level)[0]!.id, form: 'regular', hpMult: 1, hp: 500, slot: -1,
    pos: { x: state.rider.pos.x + x, y: state.rider.pos.y + y },
  });
  const winter = [spawn(4, -2), spawn(4, 0), spawn(4, 2)];
  const arrows = (look: string) => state.shapes.filter(q => q.weapon === look && q.flight);
  const step = (inputs: Parameters<typeof sim.step>[0]) => {
    const { events } = sim.step(inputs);
    scene.tick(state, events);
    return events;
  };
  for (let n = 0; n < ctx.ticks(1) && !arrows(bow).length; n++) step([]);
  expect(arrows(bow)).toHaveLength(3);
  chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
  step([]);
  const fresh = [spawn(-2.8, -1), spawn(-2.8, 1)];
  for (let n = 0; n < ctx.ticks(5); n++) {
    const chest = state.run.overlay;
    if (chest?.kind !== 'chest') throw new Error('Chest did not open');
    if (state.run.gateTick < chest.inputFrom) step([]);
    else if (chest.stage === 'reveal') step([{ type: 'skip' }]);
    else if (chest.stage === 'choice') step([{ type: 'prompt', prompt: 'chestChoice', choice: hunt }]);
    else { step([{ type: 'prompt', prompt: 'chestCollect' }]); break; }
  }
  expect(state.build.weapons.map(w => w.item)).toEqual([hunt]);
  expect(arrows(bow)).toHaveLength(3);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const lines = weaponLines(key => frames[key]);
  const struck: number[] = [];
  for (let n = 0; n < ctx.ticks(0.6) && struck.length < 5; n++) {
    const events = step([{ type: 'steer', x: 0, y: 1000 }]);
    const rows = scene.list(state, 1);
    for (const hit of events) {
      if (hit.type !== 'enemyHit' || (hit.weapon !== bow && hit.weapon !== hunt)) continue;
      const target = [...winter, ...fresh].find(e => e.id === hit.id)!;
      const arrow = rows.find(q => q.look === hit.weapon && q.shape === 'capsule' && q.endAt === undefined &&
        Math.hypot(q.x2 - hit.pos.x, q.y2 - hit.pos.y) <= q.size + target.hurtRadius);
      if (!arrow) continue; // Falcon dives are not arrows.
      const directions: number[] = [];
      lines.find(line => line.look === hit.weapon)!.painter(arrow, { now: state.clock.tick, add() {},
        picture(key, _x, _y, _w, _h, angle) { if (key === HUNT_ARROW) directions.push(angle); } });
      expect(directions).toHaveLength(1);
      if (hit.weapon === bow) {
        expect(winter).toContain(target);
        expect(rows.some(q => q.look === 'frozen' && q.id === hit.id)).toBe(true);
      } else {
        expect(fresh).toContain(target);
        expect(statusRow(target, state.clock.tick).chill).toBe(1);
      }
      const spark = rows.find(q => q.kind === 'spark' && q.x === hit.pos.x && q.y === hit.pos.y)!;
      expect(Math.cos(spark.angle - directions[0]!)).toBeCloseTo(1, 7);
      struck.push(hit.id);
    }
  }
  expect(struck.sort()).toEqual([...winter, ...fresh].map(e => e.id).sort());
});
