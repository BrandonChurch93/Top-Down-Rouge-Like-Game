import { expect, it, onTestFinished } from 'vitest';
import { ANY, register, unregister } from '../../../src/world/index';
import { hexerRelease } from '../../../src/world/marks/paint';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { rankRaise } from '../../../src/world/marks/rank-raise';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from './raster';

it('shows the locked Fairy-ring disk on the Graze tick but not its spent birth spots', () => {
  register('ring', 'hexerRelease', ANY, hexerRelease);
  onTestFinished(() => unregister('ring', 'hexerRelease', ANY));
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(), level: 'LA7.5', firstRun: false }, 20261202, 'computer', modules);
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const { x, y } = state.rider.pos;
  const weaver = modules.enemies.spawn(state, ctx, {
    body: 'enemy_la7_ring_weaver', form: 'regular', pos: { x: x + 4, y }, hpMult: 1, hp: null, slot: -1,
  })!;
  const advance = (right = false) => {
    const { events } = sim.step([{ type: 'steer', x: right ? STEER_GRID : 0, y: 0 }]);
    scene.tick(state, events);
    return scene.list(state, 1);
  };
  while (!weaver.act && state.clock.tick < 200) advance();
  const disk = state.hazards.find(h => h.ownerId === weaver.id && (h.raw ?? 0) > 0)!;
  if (disk.shape.kind !== 'circle') throw new Error('missing Fairy-ring disk');
  const { x: cx, y: cy, r } = disk.shape;
  let tell = scene.list(state, 1);
  while (state.clock.tick < disk.liveAt - 1) tell = advance(state.rider.pos.x < x + 2.35);
  const wash = tell.findIndex(o => o.kind === 'hazard' && o.id === disk.id && !o.edges && !o.line);
  expect(wash).toBeGreaterThanOrEqual(0);
  expect(tell.slice(wash + 1).filter(o => o.mark === 'spot')).toHaveLength(2);
  const hp = state.rider.hp;
  const snap = advance();
  expect(state.rider.hp).toBeLessThan(hp);
  expect(snap.some(o => o.mark === 'spot')).toBe(false);
  expect(snap.find(o => o.kind === 'hazard' && o.id === disk.id)).toMatchObject({
    form: 'live', look: 'circle.Graze', x: cx, y: cy, size: r,
  });
  // A weapon can kill a child on the birth tick. A promised spot is
  // never reason to carry an empty ring after the snap.
  for (let i = 0; i <= ctx.ticks(.6); i++) {
    const rows = i === 0 ? snap : advance();
    if (i) expect(rows.some(o => o.kind === 'hazard' && o.id === disk.id)).toBe(false);
    const children = state.enemies.filter(e => e.ai['summon'] && !e.gone && e.hp > 0);
    expect(children.length).toBeGreaterThan(0);
    const cues = rows.filter(o => o.kind === 'ring' && o.look === 'hexerRelease');
    expect(cues).toHaveLength(i < ctx.ticks(.6) ? children.length : 0);
    for (const child of children) {
      expect(child.contact).toBe(i === ctx.ticks(.6));
      if (!child.contact) expect(cues.find(o => o.id === child.id)).toMatchObject(child.pos);
    }
  }
});

it('gathers the regular Ring-Weaver threads between the two birth spots and freezes them under Reduce Motion', () => {
  const bed = makeBed(undefined, undefined, 'LA7.5');
  const { x, y } = bed.state.rider.pos;
  bed.put(bodyId(bed.data, 'LA7', 'Ring-Weaver'), 'regular', { x: x + 4, y });
  for (let i = 0; i < 600 && !bed.state.hazards.length; ++i) bed.step();
  const rows = new SceneModel().list(bed.state, .5);
  const spots = rows.filter(row => row.mark === 'spot');
  expect(spots).toHaveLength(2);
  const disk = rows.find(row => row.card === 'Fairy-ring Raise, LA7 Ring-Weaver' && row.kind === 'hazard')!;
  const draw = (t: number, flags = 0, row = disk) => {
    const { sink, parts } = recorder();
    rankRaise({ ...row, t, flags }, { kind: 'round', x: row.x, y: row.y, r: row.size, hole: 0 }, sink);
    return parts;
  };
  expect(draw(0).length).toBeGreaterThan(0);
  expect(draw(0)).not.toEqual(draw(.9));
  expect(draw(0, REDUCE_MOTION_BIT)).toEqual(draw(.9, REDUCE_MOTION_BIT));
  for (const spot of spots) {
    expect(draw(.5, 0, spot)).toEqual([]);
    for (const p of draw(0)) {
      const reach = p.shape === 'diamond' ? Math.max(.36 * p.sx, p.sy / 2) : p.sx;
      expect(Math.hypot(p.x - spot.x, p.y - spot.y) - reach).toBeGreaterThan(spot.size);
    }
  }
  expect(draw(0, 0, { ...disk, form: 'live' })).toEqual([]);
});
