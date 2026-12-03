// The Skirmisher's hand (ENEMIES-behaviours.md l.236 to l.261): Single Bolt and Fan Shot. Every expected
// number is the card's own measure by its name (src/sim/enemies/reads.ts) or a setting of the data.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { radians } from '../../../src/sim/enemies/bodies';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classOf, marked, num } from '../../../src/sim/enemies/reads';
import { rayBearings, skirmisher, skirmisherCap } from '../../../src/sim/enemies/skirmisher';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const BOLT = 'Single Bolt, Skirmisher';
const FAN = 'Fan Shot, elite Skirmisher';
const LAND = 'LA1';
const BODY = 'Brigand Crossbowman';

/** The middle of the FireBand. */
const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;

function bedWith(form: 'regular' | 'elite', heading: string): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([skirmisher]);
  bed.rider({ x: 0, y: 0 });
  const e = bed.put(LAND, BODY, form, { x: mid(heading), y: 0 });
  return { bed, e };
}

const far = (h: Hazard, e: Enemy): number => (h.shape.kind === 'capsule' ? hypot(h.shape.x1 - e.pos.x, h.shape.y1 - e.pos.y) : -1);

describe('Single Bolt, Skirmisher', () => {
  it('reads its measures by name, each one found in the data', () => {
    for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'tell_s', 'strike_s', 'shotReach_L', 'shotTravel_s', 'shotDiameter_L', 'recovery_s', 'tougher_cooldown_s', 'capInLessons', 'cap', 'capLater', 'capLaterFromLand']) {
      expect(num(BOLT, name), name).toBeGreaterThan(0);
    }
    expect(num(BOLT, 'rangeFrom_L')).toBeLessThan(num(BOLT, 'range_L'));
    expect(num(BOLT, 'tougher_cooldown_s')).toBeLessThan(num(BOLT, 'cooldown_s'));
    expect(num(BOLT, 'capInLessons')).toBeLessThan(num(BOLT, 'cap'));
    expect(num(BOLT, 'cap')).toBeLessThan(num(BOLT, 'capLater'));
    expect(classOf(BOLT)).toBe('Hit');
    expect(marked(BOLT, true)).toBe(false);
    expect(marked(BOLT, false)).toBe(true);
    expect(() => num(BOLT, 'no_such_measure')).toThrow();
  });

  it('winds up with no ground mark, releases one disk at the tell\'s end, hurts the rider that stands and ends', () => {
    const { bed, e } = bedWith('regular', BOLT);
    const { state, ctx } = bed;
    bed.step();
    const k = keysOf(e);
    expect(k.st).toBe('tell');
    const tellAt = state.clock.tick;
    expect(k.until).toBe(tellAt + ctx.ticks(num(BOLT, 'tell_s')));
    // The whole tell: no hazard of any phase (M9, a card set to none lays none).
    bed.step(ctx.ticks(num(BOLT, 'tell_s')) - 1, () => expect(bed.hazardsOf(e)).toEqual([]));
    expect(k.st).toBe('tell');
    bed.step();
    expect(k.st).toBe('strike');
    const releaseAt = state.clock.tick;
    const shots = [...bed.seen.values()];
    expect(shots.length).toBe(1);
    const shot = shots[0]!;
    expect(shot.phase).toBe('live');
    expect(shot.tick).toBe(releaseAt);
    expect(shot.hazard.class).toBe(classOf(BOLT));
    expect(shot.hazard.once).toBe(true);
    expect(shot.hazard.raw).toBe(bed.host.raw(classOf(BOLT)));
    expect(shot.hazard.shape.kind === 'capsule' && shot.hazard.shape.r).toBe(num(BOLT, 'shotDiameter_L') / 2);
    expect(shot.hazard.endAt - releaseAt).toBe(ctx.ticks(num(BOLT, 'shotTravel_s')));

    expect(bed.until(() => k.st === 'move')).toBe(true);
    // One touch, on the tick the disk's far end came within the two radii of the rider.
    expect(bed.touches.length).toBe(1);
    const speed = num(BOLT, 'shotReach_L') / ctx.ticks(num(BOLT, 'shotTravel_s'));
    const gap = mid(BOLT) - num(BOLT, 'shotDiameter_L') / 2 - ctx.data.number('rider_hurt_radius_L');
    expect(bed.touches[0]!.tick).toBe(releaseAt + Math.ceil(gap / speed) - 1);
    expect(bed.touches[0]!.class).toBe(classOf(BOLT));
    expect(bed.hazardsOf(e)).toEqual([]);
    // The source pose, then the recovery from its end; the cooldown from the recovery's end.
    const backAt = releaseAt + ctx.ticks(num(BOLT, 'strike_s')) + ctx.ticks(num(BOLT, 'recovery_s'));
    expect(state.clock.tick).toBe(backAt);
    expect(k.cds[0]).toBe(backAt + ctx.ticks(num(BOLT, 'cooldown_s')));
    expect(bed.until(() => k.st === 'tell')).toBe(true);
    expect(state.clock.tick).toBe(k.cds[0]);
  });

  it('locks its aim at the tell\'s start: a rider that rides off the line is missed, and the disk flies its whole reach', () => {
    const { bed, e } = bedWith('regular', BOLT);
    const { state, ctx } = bed;
    bed.step();
    const k = keysOf(e);
    const aim = { x: k.dx, y: k.dy };
    expect(aim).toEqual({ x: -1, y: 0 });
    // Off the line by the reach itself: no part of the flight comes near.
    bed.rider({ x: 0, y: num(BOLT, 'shotReach_L') });
    let last: Hazard | undefined;
    let lives = 0;
    let flown = 0;
    bed.until(() => {
      const h = bed.hazardsOf(e)[0];
      if (h) {
        last = structuredClone(h);
        lives += 1;
        // Contract 3 (H9): the shot's place one tick before is the capsule's first end, on every tick.
        if (h.shape.kind === 'capsule') expect(h.prev).toEqual({ x: h.shape.x0, y: h.shape.y0 });
        flown += h.shape.kind === 'capsule' ? 1 : 0;
      }
      return k.st === 'move' && !h;
    });
    expect(flown).toBe(lives);
    expect({ x: k.dx, y: k.dy }).toEqual(aim);
    expect(bed.touches).toEqual([]);
    expect(lives).toBe(ctx.ticks(num(BOLT, 'shotTravel_s')));
    expect(far(last!, e)).toBeCloseTo(num(BOLT, 'shotReach_L'));
    expect(state.hazards).toEqual([]);
  });

  it('keeps the FireBand: backs off at Run when the rider is nearer, leaves the pursuit to the module when farther', () => {
    const { bed, e } = bedWith('regular', BOLT);
    const { ctx } = bed;
    e.pos = { x: num(BOLT, 'rangeFrom_L') / 2, y: 0 };
    const was = e.pos.x;
    expect(skirmisher.think(bed.state, ctx, e, bed.host)).toBe('busy');
    expect(keysOf(e).st).toBe('move');
    expect(e.pos.x - was).toBeCloseTo(bed.host.stride(e, 'Run'));
    expect(e.pos.y).toBe(0);
    e.pos = { x: num(BOLT, 'range_L') + num(BOLT, 'rangeFrom_L'), y: 0 };
    expect(skirmisher.think(bed.state, ctx, e, bed.host)).toBe('free');
    expect(keysOf(e).st).toBe('move');
  });

  it('strafes by its side while it may not shoot, and starts no tell before the arrival grace is over', () => {
    const { bed, e } = bedWith('regular', BOLT);
    bed.allow.start = false;
    const d = mid(BOLT);
    bed.step(bed.ctx.ticks(num(BOLT, 'tell_s')));
    expect(keysOf(e).st).toBe('move');
    expect(bed.state.hazards).toEqual([]);
    // It went round the rider, by its side, and stayed in the band.
    expect(Math.sign(e.pos.y)).toBe(keysOf(e).side);
    expect(hypot(e.pos.x, e.pos.y)).toBeGreaterThanOrEqual(d);
    expect(hypot(e.pos.x, e.pos.y)).toBeLessThan(num(BOLT, 'range_L'));
  });

  it('holds to the card\'s cap of Skirmishers attacking at once: in a lesson, on an early land, on a late land', () => {
    const caps: number[] = [];
    for (const setUp of [
      (bed: HandBed) => void (bed.state.director.own['lessonUntil'] = bed.state.clock.tick + bed.ctx.ticks(num(BOLT, 'cooldown_s'))),
      () => undefined,
      (bed: HandBed) => void (bed.state.meta.level = { ...bed.state.meta.level, land: num(BOLT, 'capLaterFromLand') }),
    ]) {
      const bed = makeHandBed([skirmisher]);
      bed.rider({ x: 0, y: 0 });
      setUp(bed);
      const cap = skirmisherCap(bed.state);
      caps.push(cap);
      const all: Enemy[] = [];
      for (let i = 0; i <= num(BOLT, 'capLater'); i++) all.push(bed.put(LAND, BODY, 'regular', { x: mid(BOLT), y: i * num(BOLT, 'shotDiameter_L') }));
      let most = 0;
      bed.step(bed.ctx.ticks(num(BOLT, 'tell_s')), () => (most = Math.max(most, all.filter((o) => keysOf(o).st !== 'move').length)));
      expect(most).toBe(cap);
    }
    expect(caps).toEqual([num(BOLT, 'capInLessons'), num(BOLT, 'cap'), num(BOLT, 'capLater')]);
  });

  it('takes the tougher tier\'s cooldown from the level the tier begins', () => {
    const { bed, e } = bedWith('regular', BOLT);
    bed.state.meta.level = { ...bed.state.meta.level, level: bed.data.number('tier2_from_level') };
    bed.rider({ x: 0, y: num(BOLT, 'shotReach_L') + mid(BOLT) });
    e.pos = { x: mid(BOLT), y: bed.state.rider.pos.y };
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    expect(bed.until(() => k.st === 'move')).toBe(true);
    expect(k.cds[0]).toBe(bed.state.clock.tick + bed.ctx.ticks(num(BOLT, 'tougher_cooldown_s')));
  });

  it('starts no new tell while its disk is in play', () => {
    const { bed, e } = bedWith('regular', BOLT);
    const k = keysOf(e);
    bed.rider({ x: 0, y: num(BOLT, 'shotReach_L') });
    e.pos = { x: mid(BOLT), y: num(BOLT, 'shotReach_L') };
    bed.until(() => k.st === 'strike');
    // The cooldown is struck out by hand: the disk in flight alone holds the next tell.
    bed.until(() => {
      if (k.st === 'move') k.cds[0] = 0;
      if (k.st === 'tell') return true;
      return false;
    });
    expect(bed.hazardsOf(e)).toEqual([]);
  });
});

describe('Fan Shot, elite Skirmisher', () => {
  it('reads its measures by name', () => {
    for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'tell_s', 'raySpread_deg', 'rays', 'strike_s', 'shotReach_L', 'shotTravel_s', 'shotDiameter_L', 'recovery_s']) {
      expect(num(FAN, name), name).toBeGreaterThan(0);
    }
    expect(num(FAN, 'rangeFrom_L')).toBe(num(BOLT, 'rangeFrom_L'));
    expect(num(FAN, 'range_L')).toBe(num(BOLT, 'range_L'));
    expect(num(FAN, 'tell_s')).toBeGreaterThan(num(BOLT, 'tell_s'));
    expect(classOf(FAN)).toBe('Hit');
    expect(marked(FAN, false)).toBe(true);
    const rays = rayBearings(FAN, { x: 1, y: 0 });
    expect(rays.length).toBe(num(FAN, 'rays'));
    expect(rays[1]!.y).toBeCloseTo(-rays[2]!.y);
    expect(Math.abs(rays[1]!.y)).toBeCloseTo(Math.abs(rayBearings(FAN, { x: 0, y: 1 })[1]!.x));
    expect(hypot(rays[1]!.x - 1, rays[1]!.y)).toBeCloseTo(hypot(rays[2]!.x - 1, rays[2]!.y));
    expect(radians(num(FAN, 'raySpread_deg'))).toBeGreaterThan(0);
  });

  it('lays a Bolt line a ray for its tell, releases a disk a ray, and deals one Hit for the fan', () => {
    const { bed, e } = bedWith('elite', FAN);
    const { state, ctx } = bed;
    const k = keysOf(e);
    bed.step();
    expect(k.st).toBe('tell');
    const lines = bed.hazardsOf(e);
    expect(lines.length).toBe(num(FAN, 'rays'));
    for (const h of lines) {
      expect(h.phase).toBe('tell');
      expect(far(h, e)).toBeCloseTo(num(FAN, 'shotReach_L'));
      expect(h.shape.kind === 'capsule' && h.shape.r).toBe(num(FAN, 'shotDiameter_L') / 2);
    }
    // The lines stand for the whole tell and are never live.
    bed.step(ctx.ticks(num(FAN, 'tell_s')) - 1, () => expect(bed.hazardsOf(e).map((h) => h.phase)).toEqual(lines.map(() => 'tell')));
    bed.step();
    expect(k.st).toBe('strike');
    const shots = bed.hazardsOf(e);
    expect(shots.length).toBe(num(FAN, 'rays'));
    expect(shots.every((h) => h.phase === 'live' && !lines.some((l) => l.id === h.id))).toBe(true);
    expect(bed.touches).toEqual([]);
    // The rider stands on the centre ray: it lands once and the other rays go with it.
    let after = -1;
    expect(bed.until(() => {
      if (bed.touches.length > 0 && after < 0) after = state.clock.tick;
      return k.st === 'move';
    })).toBe(true);
    expect(bed.touches.length).toBe(1);
    expect(bed.touches[0]!.class).toBe(classOf(FAN));
    expect(after).toBeGreaterThan(0);
    expect(state.hazards).toEqual([]);
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(FAN, 'cooldown_s')));
  });

  it('spends the whole fan on the tick after one ray lands, though the rider then stands on another ray', () => {
    const { bed, e } = bedWith('elite', FAN);
    const { state } = bed;
    const k = keysOf(e);
    bed.until(() => k.st === 'strike');
    bed.until(() => bed.touches.length > 0);
    const hitAt = state.clock.tick;
    // Onto a side ray, at the place its disk would be on the next tick.
    const side = bed.hazardsOf(e)[0];
    expect(side && side.shape.kind).toBe('capsule');
    if (side && side.shape.kind === 'capsule') bed.rider({ x: side.shape.x1 + (side.own['vx'] as number), y: side.shape.y1 + (side.own['vy'] as number) });
    bed.step();
    expect(state.clock.tick).toBe(hitAt + 1);
    expect(bed.touches.length).toBe(1);
    expect(state.hazards).toEqual([]);
  });

  it('shifts every line of its tell on a tick it is held', () => {
    const { bed, e } = bedWith('elite', FAN);
    bed.step();
    const before = bed.hazardsOf(e).map((h) => h.liveAt);
    skirmisher.hold(bed.state, bed.ctx, e);
    // The module shifts the first (ai.hz); the hand the others.
    expect(bed.hazardsOf(e).map((h) => h.liveAt)).toEqual(before.map((t, i) => (i === 0 ? t : t + 1)));
    expect(keysOf(e).hz).toBe(bed.hazardsOf(e)[0]!.id);
  });

  it('takes its lines and its disks with it when it leaves', () => {
    const { bed, e } = bedWith('elite', FAN);
    bed.step();
    skirmisher.leave(bed.state, bed.ctx, e);
    expect(bed.hazardsOf(e).every((h) => h.phase === 'spent')).toBe(true);
  });
});
