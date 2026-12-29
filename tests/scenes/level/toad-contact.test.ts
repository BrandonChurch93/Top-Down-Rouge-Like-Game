import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem } from '../../../src/scenes/level/kinds';
import type { PictureSink } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { claimBile } from '../../../src/sim/enemies/lands/la3';
import { plainSplash, TOAD_STOP } from '../../../src/world/effects/toad-stop';

it('hands an intercepted LA3.2 glob to either its fixed warning or a harmless splash, never both', () => {
  for (const capped of [false, true]) {
    const sim = createSim({ ...firstRideStart(buildData()), level: 'LA3.2', firstRun: false },
      20261202, 'computer', buildModules());
    const { state, ctx } = sim;
    const scene = new SceneModel();
    const spawn = (body: string, x: number) => sim.modules.enemies.spawn(state, ctx,
      { body, form: 'regular', pos: { x, y: 0 }, hpMult: 1, hp: null, slot: -1 });
    const toad = spawn('enemy_la3_venom_toad', -3.6);
    if (capped) expect(claimBile(state, ctx, spawn('enemy_la3_marsh_leech', -10))).not.toBeNull();
    const step = () => {
      const { events } = sim.step([{ type: 'steer', x: state.clock.tick < 2 ? 1000 : 0, y: 0 }]);
      scene.tick(state, events);
      return scene.list(state, 0);
    };
    let impact;
    for (let i = 0; i < 150; i++) {
      const shot = step().find(p => p.kind === 'shot' && p.by === toad.body);
      if (shot && !state.hazards.some(h => h.id === shot.id)) {
        impact = { x: shot.x, y: shot.y };
        break;
      }
    }
    expect(impact).toBeDefined();
    const rows = step();
    const splash = rows.filter(p => p.look === TOAD_STOP);
    const patch = state.hazards.find(h => h.ownerId === toad.id && h.mark?.kind === 'patch');
    if (capped) {
      expect(patch).toBeUndefined();
      expect(splash).toMatchObject([impact]);
      const row = asWorldItem(splash[0]!);
      const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
      const keys = ['floor-la3/pool_1', 'floor-la3/pool_3'];
      const sheet = { ...pack, frames: Object.fromEntries(keys.map(k => [k, pack.frames[k]!])) };
      function draw(t: number, flags = 0) {
        const drops: number[][] = [];
        const shapes: string[] = [];
        const sink: PictureSink = {
          add(shape) { shapes.push(shape); },
          picture() { throw Error('A failed deposit must not draw a whole puddle'); },
          part(key, x, y, sx, sy, rot, _tint, alpha, ax, ay, add, l, top, right, b) {
            expect(keys).toContain(key);
            expect(add).toBe(false);
            const f = sheet.frames[key]!;
            const width = Math.round((right-l)*f.w/Math.abs(sx));
            const height = Math.round((b-top)*f.h/sy);
            expect([ax!*f.w, ay!*f.h, width, height].map(Math.round)).toEqual(
              key === keys[0] ? [110, 33, 130, 42] : [238, 117, 84, 36]);
            const reach = Math.hypot(right-x, b-y);
            expect(Math.abs(x-row.x)).toBeGreaterThan(reach);
            expect(Math.abs(y-row.y)+reach).toBeLessThan(1.31*row.size);
            drops.push([x, y, rot, alpha]);
          },
        };
        plainSplash({ ...row, t, flags }, sink);
        return { drops, shapes };
      }
      expect(draw(0).shapes).toEqual(Array(5).fill('disc'));
      hold(sheet);
      try {
        const start = draw(0), middle = draw(.5);
        expect(start.shapes).toEqual([]);
        expect(start.drops).toHaveLength(4);
        expect(middle.drops[1]![0]).toBeLessThan(start.drops[1]![0]!);
        expect(middle.drops[3]![0]).toBeGreaterThan(start.drops[3]![0]!);
        const held = draw(0, FLAG.reduceMotion);
        expect(draw(.5, FLAG.reduceMotion).drops).toEqual(held.drops.map(([x,y,a,alpha]) => [x,y,a,alpha!*.75]));
        expect(draw(1)).toEqual({ drops: [], shapes: [] });
      } finally { drop(sheet); }
    } else {
      expect(splash).toHaveLength(0);
      expect(patch?.shape).toMatchObject(impact!);
      expect(patch!.liveAt - state.clock.tick).toBe(ctx.ticks(.6));
      expect(rows.some(p => p.id === patch!.id && p.mark === 'patch' && p.form === 'tell')).toBe(true);
    }
  }
});
