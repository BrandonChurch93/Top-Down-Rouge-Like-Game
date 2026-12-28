import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { STEER_GRID } from '../../../src/sim';
import { layItem } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { boltBendLA2 } from '../../../src/world/bodies/bolt-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('shows only the locked diagonal thorn as the rider crosses its line in Blackwood', () => {
  const run = made('LA2.2', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const e = put(run, 'enemy_la2_thorn_archer', { x: s.rider.pos.x + 1.4, y: s.rider.pos.y + 3.1 });
  for (let i = 0; i < 180 && !e.act; i++) scene.tick(s, step(run));
  expect(e.act?.state).toBe('tell');
  const { dir, until } = e.act!;
  const angle = Math.atan2(dir.y, dir.x);
  const origin = { ...e.pos };
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  hold(pack);
  try {
    const tips: number[] = [];
    while (s.clock.tick < until) {
      const row = scene.list(s, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const { sink, parts } = recorder(0, s.clock.tick);
      const cuts: string[] = [];
      sink.picture = key => { if (key.includes(e.body)) cuts.push(key); };
      layItem(row, sink);
      // The tell texture contains a fixed horizontal red arrowhead. Only
      // the bare bow can carry a single diagonal nock.
      expect(cuts).toEqual(['field-la2/' + e.body + '_strike']);
      const tip = parts.find(p => p.shape === 'tri')!;
      expect(tip.rot).toBeCloseTo(angle);
      tips.push(tip.x);
      scene.tick(s, step(run, [{ type: 'steer', x: STEER_GRID, y: 0 }]));
    }
    expect(tips[0]).not.toBeCloseTo(tips.at(-1)!);
    expect(s.rider.pos.x).toBeGreaterThan(origin.x);
    const shot = scene.list(s, 0).find(i => i.kind === 'shot' && i.by === e.body)!;
    expect(shot.from).toEqual(origin);
    expect(shot.angle).toBeCloseTo(angle);
  } finally { drop(pack); }
});

it('recoils from the locked Single Bolt and lowers the bow across the recovery cut change', () => {
  const run = made('LA2.6', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const e = put(run, 'enemy_la2_thorn_archer', { x: s.rider.pos.x + 3.4, y: s.rider.pos.y });
  const key = 'field-la2-tough/' + e.body;
  const draws: number[] = [], drops: number[] = [];
  for (let i = 0; i < 180; i++) {
    scene.tick(s, step(run));
    if (!e.act) {
      if (drops.length) break;
      continue;
    }
    const q = scene.list(s, 0).find(row => row.kind === 'enemy' && row.id === e.id)!;
    const { sink } = recorder(0, s.clock.tick);
    const age = s.clock.tick - q.stateSince!;
    const frame = q.state === 'tell' ? key + '_tell' : q.state === 'strike' || age < 6 ? key + '_strike' : key;
    const bend = (dir: number, flags = 0) => boltBendLA2({ ...q, flags }, sink, frame, 0, 0, dir*177/192, 1, dir*.1);
    const left = bend(-1);
    if (q.state === 'tell') {
      expect(left).toBeUndefined();
      continue;
    }
    expect(bend(-1, FLAG.stunned)).toBeUndefined();
    expect(bend(-1, FLAG.reduceMotion)).toBeUndefined();
    expect(left!.dx).toBeCloseTo(-bend(1)!.dx);
    if (q.state === 'strike') draws.push(left!.dx);
    if (q.state === 'recover') drops.push(left!.dy);
  }
  expect(Math.max(...draws)).toBeGreaterThan(draws[0]!);
  expect(drops[6]!).toBeGreaterThan(drops[5]!);
  expect(Math.max(...drops)).toBeGreaterThan(drops.at(-1)!);
});
