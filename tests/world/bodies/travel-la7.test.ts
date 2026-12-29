import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { gaitSpeedL } from '../../../src/world/bodies/plan';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { fightOf } from '../../sim/boss/role-helpers';
import { levels } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { travelBendLA7 } from '../../../src/world/bodies/travel-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideRound, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('carries the Hob saddle through the first Sprint without skipping a stride', ({ onTestFinished }) => {
  const where = fightOf('Runner', false, 7);
  const f = bossFixture({ level: where.level }), e = enter(f, where.fight);
  const scene = new SceneModel();
  const key = 'field-la7/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const paint = fieldPainter(e.body)!;
  const sprint = gaitSpeedL('Sprint');
  const strides: { reach: number; lean: number }[] = [];
  for (let i = 0; i < 600 && strides.length < 5; i++) {
    tick(f);
    scene.tick(f.state, []);
    const q = scene.list(f.state, 1).find(v => v.kind === 'enemy' && v.id === e.id);
    if (q?.state !== 'run' || !q.speed) continue;
    const { sink } = recorder(.01, f.state.clock.tick);
    if (q.speed < sprint - .001) strides.length = 0;
    sink.picture = (name, _x, _y, w, h, rot, _rgb, _a, _ax, _ay, _add, _cut, bend) => {
      if (name !== key || !bend) return;
      const reach = Math.sign(w) * (bend.dx * Math.cos(rot) + bend.dy * Math.sin(rot)) / h;
      strides.push({ reach, lean: Math.sign(w) * rot });
    };
    paint(q, sink);
  }
  expect(strides).toHaveLength(5);
  expect(new Set(strides.map(s => s.reach)).size).toBe(5);
  // At 60 Hz even a four-beat gallop takes several ticks to cross the saddle.
  for (let i = 1; i < strides.length; i++) {
    expect(Math.abs(strides[i]!.reach - strides[i-1]!.reach)).toBeLessThan(.04);
    expect(Math.abs(strides[i]!.lean - strides[i-1]!.lean)).toBeLessThan(.02);
  }
});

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
