import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { registerRaised, unregisterRaised } from '../../src/world/floors/raised';
import { drop, hold } from '../../src/world/sheets/pack';
import { lordRide } from '../sim/boss/lords/union-ride';
import { recorder } from '../scenes/level/run';

it('keeps the Pike Wall aisle and the occupied breach clear into Vane’s third phase', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  hold(pack);
  registerRaised();
  onTestFinished(() => { unregisterRaised(); drop(pack); });
  const r = lordRide(1, 1), scene = new SceneModel();
  r.strike();
  const ring = r.state.boss!.ring!, target = { x: ring.x + 2.2, y: ring.y };
  r.until(() => r.own().card === 'V3' && r.own().step === 'tell', 'Pike Wall', target);
  const pictures = () => {
    const rec = recorder();
    for (const q of scene.list(r.state, .5)) {
      if (q.what === 'pikes') layItem(q, { ...rec.sink, now: r.state.clock.tick + .5 });
    }
    return rec.pictures.filter(p => p.frame.includes('vane-pikes/'));
  };
  const step = () => {
    const start = r.events.length;
    r.step(target);
    scene.tick(r.state, r.events.slice(start));
    const pics = pictures();
    const hole = scene.list(r.state, .5).find(q => q.what === 'pikes' && q.state === 'passing')?.hole;
    for (const p of pics) {
      const x = p.x - ring.x;
      expect(Math.abs(x) - p.sx * (x > 0 ? p.ax! : 1 - p.ax!)).toBeGreaterThanOrEqual(1.05 - 1e-6);
      if (hole) {
        const edge = p.sx * (p.x > hole.x ? p.ax! : 1 - p.ax!);
        expect(Math.abs(p.x - hole.x) - edge, p.frame).toBeGreaterThanOrEqual(hole.size2 - 1e-6);
      }
    }
    return pics;
  };
  let stood = false;
  for (let i = 0; i < 120 && !stood; i++) stood = step().some(p => p.frame.endsWith('/stand-1'));
  expect(stood).toBe(true);
  target.x += 1;
  for (let i = 0; i < 9; i++) step();
  const opening = scene.list(r.state, 1).find(q => q.what === 'pikes' && q.state === 'passing')!.hole!;
  expect(opening.x).toBeGreaterThan(ring.x + 1.05);
  r.strike();
  expect(r.own().phase).toBe(3);
  expect(r.state.field.barriers).toHaveLength(0);
  const falling = step();
  expect(falling.some(p => p.frame.endsWith('/rise-3'))).toBe(true);
  for (const p of falling) expect(Math.abs(p.x - opening.x)).toBeGreaterThan(opening.size);
  for (let i = 0; i < 9; i++) step();
  expect(pictures()).toHaveLength(0);
});
