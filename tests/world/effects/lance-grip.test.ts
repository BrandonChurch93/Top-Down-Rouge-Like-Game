import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { lanceThrust } from '../../../src/world/effects/starters';
import { lanceBand } from '../../../src/world/effects/reach';
import { riderPainter } from '../../../src/world/rider/index';

it.each(['base', 'evolved', 'fusion'])('%s: joins the active jab to the glove while riding away, but leaves the spent lane behind', form => {
  const data = buildData(), start = firstRideStart(data);
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book = (name: string) => frames[name];
  const paint = riderPainter(book);
  const thrust = lanceThrust(book, () => ({ brightness: 1, blood: true }), data.number('w_lance_lane_width_L'));
  for (const side of [-1, 1] as const) {
    const sim = createSim({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } },
      1, 'computer', buildModules());
    const scene = new SceneModel();
    const { ctx, state } = sim;
    if (form !== 'base') {
      const { cards, weapons } = ctx.modules;
      const lance = factsOf('knight_lance')!;
      for (let i = 1; i < data.number('rank_cap'); i++) cards.grant(state, ctx, 'knight_lance');
      cards.grant(state, ctx, lance.relic);
      weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === lance.evolvedId)!);
      if (form === 'fusion') {
        for (let i = 0; i < data.number('rank_cap'); i++) cards.grant(state, ctx, 'iron_bulwark');
        weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx).find(r => r.into === 'unbroken_charge')!);
      }
    }
    const look = form === 'fusion' ? 'unbroken_charge' : 'knight_lance';
    let live = 0, kept = false;
    for (let i = 0; i < 60; i++) {
      const { events } = sim.step([{ type: 'steer', x: -side * 1000, y: 0 },
        { type: 'face', side, x: side * 800, y: 600 }]);
      const s = sim.state;
      scene.tick(s, events);
      const rows = scene.list(s, !live && form !== 'fusion' ? 0 : 1);
      const lane = rows.find(q => q.look === look && q.state === 'live' && q.shape === 'capsule');
      if (!lane) continue;
      if (lane.endAt !== undefined) {
        expect(lane.lanceRider).toBeUndefined();
        kept = true;
        break;
      }
      live++;
      const rider = rows.find(q => q.kind === 'rider')!;
      expect(lane.lanceRider).toBe(rider);
      if (form !== 'fusion' && live === 1) {
        const band = rows.find(q => q.look === look && q.state === 'reach' && q.shape === 'capsule')!;
        const boxes: Parameters<WorldSink['add']>[] = [];
        lanceBand(() => true)(band, { now: s.clock.tick, picture() {}, add(...args) { boxes.push(args); } });
        // The full-width ground strip reaches the end of the damage lane immediately.
        const [, cx, cy, length, width, angle] = boxes[0]!;
        expect(width).toBeCloseTo(2 * lane.size);
        expect(cx + length / 2 * Math.cos(angle)).toBeCloseTo(lane.x2);
        expect(cy + length / 2 * Math.sin(angle)).toBeCloseTo(lane.y2);
      }
      const layers: Parameters<WorldSink['picture']>[] = [];
      const sink: WorldSink = { now: s.clock.tick, add() {}, picture(...args) { layers.push(args); } };
      paint(rider, sink);
      thrust(lane, sink);
      const layer = (key: string) => layers.find(p => p[0] === key)!;
      const [, x, y, w, h, a, , , ax, ay] = layer('rider/knight-grip');
      const u = (60 / 173 - ax!) * w, v = (62 / 126 - ay!) * h;
      const [, gx, gy, , , rotation] = layer('rider/lance-shaft');
      expect(gx).toBeCloseTo(x + u * Math.cos(a) - v * Math.sin(a), 6);
      expect(gy).toBeCloseTo(y + u * Math.sin(a) + v * Math.cos(a), 6);
      expect(layer('rider/edge-lance-shaft').slice(1, 3)).toEqual([gx, gy]);
      const [, tx, ty, length, , angle] = layer('fx-lance/thrust-body');
      expect(angle).toBeCloseTo(Math.atan2(lane.y2 - lane.y, lane.x2 - lane.x), 6);
      expect(rotation + Math.atan2(-12, 112)).toBeCloseTo(angle, 6);
      expect(tx - length * Math.cos(angle)).toBeCloseTo(gx, 6);
      expect(ty - length * Math.sin(angle)).toBeCloseTo(gy, 6);
    }
    expect(live).toBeGreaterThan(0);
    expect(kept).toBe(true);
  }
});
