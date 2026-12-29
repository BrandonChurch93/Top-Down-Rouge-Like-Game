import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildData, buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { AwayRider } from '../sim/integration/bed';
import { iceCluster } from '../../src/world/floors/raised';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { recorder } from './marks/raster';

it.each(['common', 'la5', 'both'])('rides out through overlapping Mortarman spikes before they close behind the rider (%s)', packName => {
  const data = buildData();
  const level = 'LA5.3';
  const fights = data.level(level).fights;
  const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  const hands = new AwayRider(20261204, 'far');
  const scene = new SceneModel();
  const spikes = () => state.field.barriers?.filter(b => b.what === 'cluster') ?? [];
  function tick(x = 0) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(state.run.overlay ? hands.inputs(state) : [{ type: 'steer', x: x*STEER_GRID, y: 0 }]).events;
    scene.tick(state, events);
  }
  for (let i = 0; i < 1200 && !spikes().length; i++) tick();
  const first = spikes()[0]!.shape;
  const incoming = scene.list(state, 1).find(row => row.kind === 'hazard' && row.card === 'Bo1' && row.form === 'tell');
  expect(incoming).toMatchObject({ x: first.x, y: first.y, size: 1.4 });
  for (let i = 0; i < 120 && spikes().length < 3; i++) tick();
  expect(spikes()).toHaveLength(3);
  const { x, y, r } = spikes()[0]!.shape;
  const edge = r + data.number('rider_body_radius_L');
  const packs = (packName === 'both' ? ['common', 'la5'] : [packName]).map(name =>
    JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);
  for (const pack of packs) hold(pack);
  try {
    function iceOpacity() {
      const { sink, parts } = recorder();
      let transmission = 1;
      sink.picture = (frame, cx, _cy, width, _h, _rot, _tint, alpha) => {
        // Both the rock and the spikes cover the centre of the lower half.
        if (frame !== 'props-la5/small' && !frame.startsWith('body-ice/cluster-')) return;
        expect(cx).toBeCloseTo(x);
        if (packName === 'common') expect(width).toBeCloseTo(2*r);
        else expect(width).toBeLessThanOrEqual(2*r);
        transmission *= 1 - alpha;
      };
      const rows = scene.list(state, 1).filter(i => i.what === 'cluster' && i.form !== 'foot' && i.givePart !== 'over');
      expect(rows).toHaveLength(3);
      for (const row of rows) iceCluster(row, sink);
      if (packName === 'la5') {
        const rims = parts.filter(p => p.shape === 'annulus');
        if (rows[0]!.state === 'passing') expect(rims).toHaveLength(0);
        else expect(rims).toMatchObject(rows.map(() => ({ x, y, sx: r, sy: r, alpha: 1 })));
      }
      return 1 - transmission;
    }
    expect(iceOpacity()).toBeCloseTo(.35);
    for (let i = 0; i < 20; i++) tick(1);
    expect(state.rider.pos.x - x).toBeGreaterThan(edge);
    expect(iceOpacity()).toBe(1);
    for (let i = 0; i < 20; i++) tick(-1);
    expect(state.rider.pos.y).toBeCloseTo(y);
    expect(state.rider.pos.x - x).toBeCloseTo(edge);
  } finally {
    for (const pack of packs) drop(pack);
  }
});
