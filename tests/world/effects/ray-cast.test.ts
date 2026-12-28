// The painter tests supply boxes, and the scene tests supply shapes. Neither would catch the
// evolved weapon handing the scene an icon id instead of the shared look, or two beams drawn
// over one another. Follow the first cast from the real loop to the commands for each live box.
import { readFileSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim } from '../../../src/sim/index';
import { installEffects } from '../../../src/world/effects/index';
import { CATHEDRAL_CUT, CATHEDRAL_SMOKE } from '../../../src/world/effects/cathedral';
import { RAY_COLOURS, RAY_GLINT } from '../../../src/world/effects/ray';
import { lookFor, register, unregister } from '../../../src/world/index';
import { firsts } from '../../scenes/level/run';
import { BED_SEEDS, start } from '../../sim/integration/bed';
import { checkRows, fusionRow, rowSetting } from '../../sim/weapons/helper';

const LIMIT_MS = 60_000;
const rows = checkRows('saints_ray');
const cases = [rows[0]!, rows.find(r => r.form === 'evolved')!, fusionRow('cathedral_of_dawn')];
const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as {
  frames: Record<string, { wL: number; hL: number; ax: number; ay: number }>;
};
const remove: (() => void)[] = [];
installEffects({
  ANY: '*', frameInfo: name => frames[name] ?? null,
  paint: (pack, kind, look, form, paint) => {
    if (pack !== 'common' || kind !== 'shape') return;
    register(kind, look, form, paint);
    remove.push(() => unregister(kind, look, form));
  },
});
afterAll(() => { for (const drop of remove) drop(); });

describe('Saint’s Ray family: the first live cast through the scene', () => {
  for (const row of cases) it(row.form, () => {
    const fusion = row.form === 'fusion';
    const item = fusion ? 'cathedral_of_dawn' : 'saints_ray';
    const beams = fusion ? settingNumber('f_cathedral_beams') : rowSetting('w_ray_beams', row);
    const colours = fusion ? CATHEDRAL_CUT : RAY_COLOURS;
    const paint = lookFor('shape', item, row.form);
    if (!paint) throw new Error(`no common-pack painter for ${item}`);
    const modules = buildModules();
    const weapons = modules.weapons;
    // As in real_ride, supply ownership at init, not hand-made effects or inventory changes mid-cast.
    const sim = createSim(start, BED_SEEDS[0], 'computer', {
      ...modules, weapons: { ...weapons, init(state, ctx) {
        weapons.init(state, ctx);
        state.build.weapons.push({ item, rank: row.rank, form: row.form, since: state.clock.tick, own: {} });
        weapons.rebuild(state, ctx);
      } },
    });
    const scene = new SceneModel();
    const { state } = sim;
    for (let step = 0; step < settingNumber('sim_step_hz'); step++) {
      const { events } = sim.step([]);
      scene.tick(state, events);
      const boxes = state.shapes.filter(s => s.weapon === item && s.shape.kind === 'box' && s.phase !== 'tell');
      if (!boxes.length) continue;
      expect(boxes).toHaveLength(beams);
      const list = firsts(scene.list(state, 1));
      const knight = list.findIndex(isKnight);
      const cast = list.filter(i => i.kind === 'shape' && i.look === item && i.state !== 'tell');
      const directions: number[] = [];
      const pictures: string[] = [];
      for (const part of cast) {
        expect(list.indexOf(part)).toBeLessThan(knight);
        expect(part.form).toBe(row.form);
        const cores: number[] = [];
        const sink: WorldSink = {
          now: state.clock.tick,
          add(shape, _x, _y, sx, sy, angle, colour, alpha) {
            if (shape === 'box' && colour === colours.pale && sx > 0 && sy > 0 && alpha > 0) cores.push(angle);
          },
          picture(name, x, y, sx, sy, angle, _colour, alpha) {
            if (sx > 0 && sy > 0 && alpha > 0) pictures.push(name);
            if (name !== RAY_GLINT) return;
            expect(angle).toBe(part.angle);
            const dx = x - part.x, dy = y - part.y;
            expect(dx * Math.sin(angle) - dy * Math.cos(angle)).toBeCloseTo(0);
            expect(Math.hypot(dx, dy) + sx / 2).toBeLessThan(Math.hypot(part.x2 - part.x, part.y2 - part.y));
            expect(sy).toBeLessThanOrEqual(2 * part.size);
          },
        };
        paint(part, sink);
        if (part.shape !== 'box') continue;
        expect(cores).toHaveLength(1);
        const box = boxes.find(b => b.id === part.id)?.shape;
        if (box?.kind !== 'box') throw new Error('painted beam has no strike');
        const direction = cores[0]!;
        expect(Math.cos(direction - Math.atan2(box.hy, box.hx))).toBeCloseTo(1);
        for (const other of directions) expect(Math.cos(direction - other)).not.toBeCloseTo(1);
        directions.push(direction);
      }
      expect(directions).toHaveLength(beams);
      expect(pictures).toEqual(fusion ? [CATHEDRAL_SMOKE] : Array(beams).fill(RAY_GLINT));
      return;
    }
    throw new Error('no live cast in the opening second');
  }, LIMIT_MS);
});
