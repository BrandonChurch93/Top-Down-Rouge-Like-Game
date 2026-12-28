import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { travelBendLA7 } from '../../../src/world/bodies/travel-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideRound, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it.each(['Breaker', 'Marksman', 'Bombardier', 'Warlord', 'Runner'])(
  'follows the moving Glade %s through both field cuts', role => {
    for (const strong of [false, true]) {
      const level = levels.find(l => l.number === 7)!.levels.find(l =>
        l.fights.some(v => v.role === role && !!v.strongerForm === strong))!;
      const f = bossFixture({ level: `LA7.${level.level}` });
      const e = enter(f, level.fights.findIndex(v => v.role === role && !!v.strongerForm === strong));
      const scene = new SceneModel();
      const key = (strong ? 'field-la7-dread/' : 'field-la7/') + e.body;
      const reaches = new Set<number>();
      for (let i = 0; i < 900 && reaches.size < 8; ++i) {
        if (role === 'Warlord') rideRound(f, 2, 0);
        tick(f);
        if (!e.vel.x && !e.vel.y) continue;
        scene.tick(f.state, []);
        const q = scene.list(f.state, 1).find(v => v.kind === 'enemy' && v.id === e.id);
        if (!q) continue;
        const sink = recorder(0, f.state.clock.tick).sink;
        const draw = (patch: Partial<typeof q> = {}, w = 1) =>
          travelBendLA7({ ...q, ...patch }, sink, key, q.x, q.y, w, 1, 0);
        if (e.act?.state !== 'move' || q.state === 'entry') {
          expect(draw()).toBeUndefined();
          continue;
        }
        const bend = draw()!;
        expect(bend, String(q.state)).toBeDefined();
        expect(bend.from).toBeLessThan(0);
        expect(bend.to).toBeLessThan(bend.from);
        expect(draw({}, -1)!.dx).toBeCloseTo(-bend.dx);
        expect(draw({ speed: 0 })).toBeUndefined();
        expect(draw({ heldSince: f.state.clock.tick })).toBeUndefined();
        expect(draw({ flags: FLAG.reduceMotion })).toBeUndefined();
        expect(draw({ pale: .6 })).toBeUndefined();
        expect(draw({ state: 'strike' })).toBeUndefined();
        reaches.add(bend.dx);
      }
      expect(reaches.size).toBe(8);
    }
  });
