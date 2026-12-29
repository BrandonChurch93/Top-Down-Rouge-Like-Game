import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../src/sim';
import { solidsOf, solidGap } from '../../src/sim/contract';
import { bodyLines } from '../../src/world/bodies';
import { register, unregister } from '../../src/world';
import { drop, frameInfo, hold } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';

it('marks the live leading edge of Keep Stampede hounds diverted past a prop', ({ onTestFinished }) => {
  for (const name of ['common', 'la1']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  for (const line of bodyLines()) if (line.pack === 'la1' && line.form === 'event') {
    register('enemy', line.look, line.form, line.painter(frameInfo));
    onTestFinished(() => unregister('enemy', line.look, line.form));
  }
  const sim = createSim({ ...firstRideStart(), level: 'LA1.1', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.build.weapons = [];
  (state.director.own['next'] as Record<string, number>)['stampede'] = 4;
  // Ride far enough for the first fallen obstacle to sit across the locked lane.
  const step = () => {
    const ride = state.clock.tick < 145;
    scene.tick(state, sim.step([{ type: 'steer', x: ride ? 1000 : 0, y: ride ? 245 : 0 }]).events);
  };
  const tell = () => state.hazards.find(h => h.own['event'] === 'stampede');
  for (let i = 0; i < ctx.ticks(7) && !tell(); i++) step();
  const lane = tell()?.mark?.shape;
  if (lane?.kind !== 'box') throw Error('no Stampede lane');
  const { x, y, hx, hy, w } = lane;
  const touched = new Set<number>();
  let checkedInside = false;
  for (let i = 0; i < ctx.ticks(7); i++) {
    step();
    for (const e of state.enemies) {
      if (e.form !== 'event' || e.gone || !e.contact || e.body !== 'enemy_la1_gargoyle_hound') continue;
      if (solidsOf(state).some(s => solidGap(s.shape, e.pos.x, e.pos.y, e.radius) < .001)) touched.add(e.id);
      const lateral = Math.abs((e.pos.y - y) * hx - (e.pos.x - x) * hy) / Math.hypot(hx, hy);
      if (Math.hypot(e.pos.x - x, e.pos.y - y) > 6) continue;
      const paint = () => {
        const row = scene.list(state, 1).find(q => q.id === e.id && q.kind === 'enemy')!;
        const rec = recorder();
        expect(layItem(row, { ...rec.sink, now: state.clock.tick }, undefined, false, state)).toBe(true);
        return rec.pictures;
      };
      if (!checkedInside && lateral + e.radius < w) {
        expect(paint().some(p => p.frame === 'fx-rings/dash')).toBe(false);
        checkedInside = true;
      }
      if (!checkedInside || !touched.has(e.id) || lateral <= w) continue;
      const pictures = paint();
      expect(pictures.some(p => p.frame.startsWith('body-la1-gargoyle-hound/move-'))).toBe(true);
      const front = pictures.find(p => p.frame === 'fx-rings/dash' &&
        Math.cos(p.rot + Math.PI / 2 - Math.atan2(e.vel.y, e.vel.x)) > .999);
      expect(front).toMatchObject({ x: e.pos.x, y: e.pos.y });
      expect(front!.sy * (.5 - front!.ay!)).toBeCloseTo(e.radius);
      e.contact = false;
      expect(paint().some(p => p.frame === 'fx-rings/dash')).toBe(false);
      return;
    }
  }
  throw Error('no live hound slid past the warned edge');
});
