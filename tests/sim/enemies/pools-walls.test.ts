// O32 (work/OWED.md, D's row, "Walls that ... clip a blast"), the rings that are left on the ground: a
// map's wall cuts the Venom Toad's pool, the Lingering Bile's ring and the Cinder Fall's ring.
// game-plan/ENEMIES-behaviours.md l.266 (the Toad's pool): "lock a solid Landing ring 1.00 L in diameter at
// its last legal ground point, clipped against solid terrain"; l.551 (Lingering Bile): "fixed Landing ring
// 1.00 L across and clipped by solids"; l.586 (Cinder Fall): "inside the exact disk, clipped for terrain
// before warning". Each is a circle, a shape the contract's key of the walls can cut (`Hazard.clip`
// 'walls'; clip.ts), so the maker writes the key and the one reading of it (clippedAt) says where the ring
// neither hurts nor is shown.
//
// Not about the view: every bed is laid at the view of 1 by name. Every length is a measure of a card by
// its name or a share of one.
import { describe, expect, it } from 'vitest';
import { clipStrays, clippedAt, solidCapsule } from '../../../src/sim/contract/index';
import type { Hazard, Solid } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { BILE_CARRIERS, CINDER_CARRIERS, PULSE, bileMeasures, cinderMeasures, claimBile, leaveBile } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const BOLT = 'Single Bolt, Skirmisher';
const POOL = 'skirmisher.pool';
/** The limit of each test of this file, a number of its own: each bed is the real module's. */
const FILE_MS = RIDE_LIMIT_MS;
const QUARTER = Math.PI / 2;
let nextId = 1;

/** A wall upright at `x`, longer than the view, a quarter of the ring's radius deep. */
function wall(bed: Bed, x: number, r: number): Solid {
  const view = bed.state.view;
  return { id: nextId++, class: 'wall', shape: solidCapsule(x, view.y, view.h + view.w, r / 4, QUARTER) };
}

/** What a ring of the ground owes a wall that crosses it half the way from its middle to its edge. */
function cutByWall(bed: Bed, ring: Hazard): void {
  const c = ring.shape;
  if (c.kind !== 'circle') throw new Error('The ring is no circle');
  expect(ring.clip, 'the key').toBe('walls');
  expect(clipStrays(ring), 'the key on a shape it can cut').toBe(false);
  const was = bed.state.field.solids;
  // No wall: the whole disk, as before.
  bed.state.field.solids = [];
  expect(clippedAt(bed.state, ring, c.x + c.r, c.y)).toBe(false);
  bed.state.field.solids = [wall(bed, c.x + c.r / 2, c.r)];
  // Beyond the wall, on the ring's own edge: cut. Before it, and to its side: not cut.
  expect(clippedAt(bed.state, ring, c.x + c.r, c.y), 'beyond the wall').toBe(true);
  expect(clippedAt(bed.state, ring, c.x - c.r / 2, c.y), 'before the wall').toBe(false);
  expect(clippedAt(bed.state, ring, c.x, c.y + c.r / 2), 'beside the middle').toBe(false);
  if (was === undefined) delete bed.state.field.solids;
  else bed.state.field.solids = was;
}

describe('a ring left on the ground carries the contract\'s key of the walls (l.266, l.551, l.586)', () => {
  it('the Venom Toad\'s pool, from the tick it is warned', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA3', 'Venom Toad'), 'regular', { x: rider.x + (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2, y: rider.y });
    const most = bed.ctx.ticks(num(BOLT, 'tell_s')) * 4;
    for (let n = 0; n < most && keysOf(e).st !== 'tell'; n++) bed.step();
    expect(keysOf(e).st, 'the Toad winds up').toBe('tell');
    const pools = (): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === POOL);
    const flight = most + bed.ctx.ticks(num(BOLT, 'shotTravel_s')) * 2;
    for (let n = 0; n < flight && pools().length === 0; n++) bed.step();
    const [pool] = pools();
    expect(pool, 'the pool is warned').toBeDefined();
    expect(pool!.phase).toBe('tell');
    cutByWall(bed, pool!);
    // The word of the patch is the whole disc still: the cut is the reader's, by the key.
    expect(pool!.mark!.shape).toEqual(pool!.shape);
  }, FILE_MS);

  it('the Lingering Bile\'s ring, from the tick it is laid', () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA3', BILE_CARRIERS[0]!), 'regular', { x: rider.x + bileMeasures().radius * 4, y: rider.y });
    expect(claimBile(bed.state, bed.ctx, e)).not.toBeNull();
    const ring = leaveBile(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { ...e.pos }, bed.ctx.ticks(bileMeasures().tell), false);
    expect(ring, 'the ring is warned').not.toBeNull();
    cutByWall(bed, ring!);
    expect(ring!.mark!.shape).toEqual(ring!.shape);
  }, FILE_MS);

  it.each(CINDER_CARRIERS.map((name) => [name]))('the Cinder Fall\'s ring a %s leaves, from the tick it is warned', (name) => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    bed.step();
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA6', name), 'regular', { x: rider.x + cinderMeasures().radius * 3, y: rider.y });
    bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
    const pulse = bed.state.hazards.find((h) => h.own['hand'] === PULSE && h.ownerId === e.id);
    expect(pulse, 'the pulse is warned').toBeDefined();
    expect(pulse!.phase).toBe('tell');
    cutByWall(bed, pulse!);
  }, FILE_MS);
});
