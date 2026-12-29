import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { summonOf } from '../../src/sim/enemies/summoner';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { buildModules, createSim, STEER_GRID } from '../../src/sim/index';
import { start } from '../sim/integration/bed';
import pack from '../../public/assets/la2/pack.json';
import { FLAG } from '../../src/world/sheets/words';
import { recorder } from './marks/raster';

it('releases raised Thralls from the Witch’s neutral roots as contact starts', () => {
  const land = pack as unknown as PackJson;
  hold(land);
  onTestFinished(() => drop(land));
  const sim = createSim({ ...start, firstRun: false, level: 'LA2.4' }, 4, 'computer', buildModules());
  const { state, ctx } = sim, model = new SceneModel();
  const witch = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la2_elder_briar_witch',
    form: 'namedElite', pos: { x: -4, y: 0 }, hpMult: 10, hp: null, slot: -1 });
  let safe = false;
  for (let i = 0; i < ctx.ticks(14); i++) {
    const { events } = sim.step([{ type: 'steer', x: 0, y: i % 48 < 24 ? STEER_GRID : -STEER_GRID }]);
    model.tick(state, events);
    const child = state.enemies.find(e => summonOf(e)?.by === witch.id);
    if (!child) continue;
    const now = state.clock.tick, left = summonOf(child)!.graceUntil - now;
    if (left > 2) continue;
    const row = model.list(state, .5).find(i => i.id === child.id && i.kind === 'enemy')!;
    expect(child.contact).toBe(left <= 0);
    expect(Math.abs(state.rider.pos.y)).toBeGreaterThan(.5);
    for (const flags of [row.flags, row.flags | FLAG.reduceMotion]) {
      const { sink, parts } = recorder(.02, now + .5);
      const cuts: string[] = [];
      sink.picture = key => { cuts.push(key); };
      fieldPainter(row.look)!({ ...row, flags }, sink);
      expect(cuts.some(key => key.includes('enemy_la2_briar_thrall'))).toBe(true);
      const tips = parts.filter(p => p.colour === 0xe5c28c && p.shape === 'box');
      expect(tips).toHaveLength(child.contact ? 0 : 2);
      for (const tip of tips) expect(Math.hypot(tip.x-row.x, tip.y-row.y)).toBeLessThan(.45);
    }
    if (left === 1) safe = true;
    if (left === 0) {
      expect(safe).toBe(true);
      return;
    }
  }
  throw Error('No Ring Call');
});
