import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { claimBile, leaveBile } from '../../../src/sim/enemies/lands/la3';
import { boxHole, holedSink } from '../../../src/world/marks/hole';
import { lingeringBile } from '../../../src/world/marks/lingering-bile';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { makeBed } from '../../sim/enemies/driver';
import { inPart, item, recorder } from './raster';

it('keeps the slain Venom Toad’s patch live to cutoff, then leaves only the harmless stain', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const toad = sim.modules.enemies.spawn(state, ctx, { body: bodyId(data, 'LA3', 'Venom Toad'),
    form: 'regular', pos: { x: 5, y: 0 }, hpMult: 1, hp: null, slot: -1 });
  const ride = (ticks: number, x = 0, y = 0) => {
    for (let i = 0; i < ticks; i++) {
      const step = sim.step([{ type: 'steer', x, y }]);
      scene.tick(state, step.events);
    }
  };
  ride(67);
  ride(18, 0, 1000);
  ride(17, 700, -710);
  const patch = state.hazards.find(h => h.ownerId === toad.id && h.mark?.kind === 'patch')!;
  expect(patch.liveAt - state.clock.tick).toBe(ctx.ticks(.6));
  expect(patch.endAt - patch.liveAt).toBe(ctx.ticks(2.5));
  ride(patch.liveAt - state.clock.tick, 970, -230);
  toad.hp = 1;
  ride(8, 840, -540);
  expect(toad.hp).toBe(0);
  const rows = () => scene.list(state, 0).filter(i => i.id === patch.id && i.mark === 'patch');
  ride(patch.endAt - state.clock.tick - 1);
  expect(patch.phase).toBe('live');
  expect(rows().some(i => i.kind === 'hazard' && i.form === 'live')).toBe(true);
  ride(1);
  expect(state.hazards).not.toContain(patch);
  expect(rows().map(i => i.kind)).toEqual(['warning']);
  expect(rows()[0]).toMatchObject({ look: 'neutral', keptUntil: patch.endAt + ctx.ticks(.3) });
  ride(ctx.ticks(.3));
  expect(rows()).toHaveLength(0);
});

function landing() {
  const { data, state, ctx, put } = makeBed();
  const leech = put(bodyId(data, 'LA3', 'Marsh Leech'), 'regular', { x: 3, y: -2 });
  claimBile(state, ctx, leech);
  const h = leaveBile(state, ctx, hostOf(state, ctx), leech, leech.pos, 0, false);
  if (h?.shape.kind !== 'circle') throw new Error('Missing Marsh Leech landing');
  const { x, y, r: size } = h.shape;
  return item('hazard', { card: h.card, mark: h.mark?.kind, x, y, size, form: h.phase, liveAt: h.liveAt, endAt: h.endAt });
}

function draw(mark: WorldItem, now: number, wall = false, flashing = 'on') {
  const { sink, parts } = recorder(1 / 64, now);
  const into = { ...sink, flashing };
  const { x, y } = mark;
  lingeringBile(mark, wall ? holedSink(into, boxHole(x, y - 1, x + 1, y + 1)!, .005) : into);
  return parts;
}

it('only the deposited patch grows from separate droplets into an inset pool, cut by the same wall', () => {
  const tell = landing();
  const live = { ...tell, form: 'live', t: 1 };
  const now = live.liveAt!;
  const drop = draw(tell, 0);
  const landingDrop = draw({ ...tell, t: .95 }, now - 1);
  const pool = draw(live, now);
  expect(drop.length).toBeGreaterThan(0);
  expect(drop.some(p => inPart(p, live.x, live.y))).toBe(false);
  expect(landingDrop.some(p => inPart(p, live.x, live.y))).toBe(true);
  expect(pool.some(p => inPart(p, live.x, live.y))).toBe(true);
  for (const p of [...drop, ...landingDrop, ...pool]) {
    expect(Math.hypot(p.x - live.x, p.y - live.y) + Math.max(p.sx, p.sy)).toBeLessThan(live.size);
  }
  const clipped = draw(live, now, true);
  expect(clipped.some(p => inPart(p, live.x - .12, live.y))).toBe(true);
  expect(clipped.some(p => inPart(p, live.x + .12, live.y))).toBe(false);
  expect(draw({ ...live, card: 'Troll Bile Pools' }, now)).toEqual([]);
  expect(draw({ ...live, mark: undefined }, now)).toEqual([]);
  expect(draw(live, live.endAt!)).toEqual([]);
});

it('bubbles rise only in motion mode; quiet settings retain the still pool', () => {
  const live = { ...landing(), form: 'live', t: 1 };
  const now = live.liveAt!;
  const still = draw(live, now);
  expect(draw(live, now + 10)).not.toEqual(still);
  expect(draw({ ...live, flags: REDUCE_MOTION_BIT }, now + 10)).toEqual(still);
  expect(draw(live, now + 10, false, 'off')).toEqual(still);
});

it('paints Mire water inside the live patch only, keeping the cut and quiet bubbles intact', () => {
  const tell = landing(), live = { ...tell, form: 'live', t: 1 };
  const { x, y, size, liveAt, endAt } = live;
  const fallback = draw(live, liveAt!);
  const clipped = draw(live, liveAt!, true);
  const key = 'floor-la3/pool_1';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const picture = vi.fn();
  const paint = (mark: WorldItem, now: number, flashing = 'on') => {
    const { sink, parts } = recorder(1 / 64, now);
    lingeringBile(mark, { ...sink, picture, flashing });
    return parts;
  };
  hold(cut);
  try {
    paint(tell, liveAt! - 1);
    paint({ ...live, seen: 'spent' }, liveAt!);
    paint(live, endAt!);
    expect(picture).not.toHaveBeenCalled();
    const bubbles = paint(live, liveAt!);
    expect(picture).toHaveBeenCalledTimes(1);
    const [name, cx, cy, width, height] = picture.mock.calls[0]!;
    expect([name, cx, cy]).toEqual([key, x, y]);
    expect(Math.hypot(width, height) / 2).toBeLessThan(2 * size / 3);
    expect(bubbles).toEqual(fallback.slice(-9));
    expect(paint(live, liveAt! + 10)).not.toEqual(bubbles);
    expect(paint(live, liveAt! + 10, 'off')).toEqual(bubbles);
    expect(paint({ ...live, flags: REDUCE_MOTION_BIT }, liveAt! + 10)).toEqual(bubbles);
    expect(draw(live, liveAt!, true)).toEqual(clipped);
  } finally { drop(cut); }
  expect(draw(live, liveAt!)).toEqual(fallback);
});
