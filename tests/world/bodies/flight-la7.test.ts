import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { travelBendLA7 } from '../../../src/world/bodies/travel-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { bossFixture, enter, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it.each([false, true])('beats above the moth skull between attacks but never on the perch (Dread %s)', strong => {
  const level = levels.find(l => l.number === 7)!.levels.find(l =>
    l.fights.some(v => v.role === 'Skylord' && !!v.strongerForm === strong))!;
  const f = bossFixture({ level: `LA7.${level.level}` });
  const e = enter(f, level.fights.findIndex(v => v.role === 'Skylord' && !!v.strongerForm === strong));
  const scene = new SceneModel();
  const key = (strong ? 'field-la7-dread/' : 'field-la7/') + e.body;
  const beats = { rest: new Set<number>(), flight: new Set<number>() };
  let perched = false;
  for (let t = 0; t < 1500; t++) {
    tick(f);
    scene.tick(f.state, []);
    const phase = skylordOwn(f.state.boss!).phase;
    const q = scene.list(f.state, 1).find(v => v.kind === 'enemy' && v.id === e.id);
    if (!q) continue;
    const sink = recorder(0, f.state.clock.tick).sink;
    const draw = (patch: Partial<typeof q> = {}, face = 1) =>
      travelBendLA7({ ...q, ...patch }, sink, key, q.x, q.y, face, 1, 0);
    if (phase === 'rest' || phase === 'flight') {
      const bend = draw()!;
      expect(bend, [q.state, q.pose, q.card].join('/')).toBeDefined();
      expect(bend.from).toBeLessThan(-.55);
      expect(draw({ speed: 0 })).toEqual(bend);
      expect(draw({}, -1)!.dx).toBeCloseTo(-bend.dx);
      expect(draw({ flags: FLAG.reduceMotion })).toBeUndefined();
      expect(draw({ heldSince: f.state.clock.tick })).toBeUndefined();
      expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
      beats[phase].add(Math.sign(bend.dy));
    } else {
      expect(draw(), [phase, q.state, q.pose, q.card].join('/')).toBeUndefined();
      if (phase === 'perch') {
        expect(q.flags & FLAG.open).not.toBe(0);
        perched = true;
      }
    }
    if (perched && beats.rest.size >= 2 && beats.flight.size >= 2) break;
  }
  expect(perched).toBe(true);
  for (const signs of Object.values(beats)) expect(signs).toEqual(new Set([-1, 1]));
});
