// The pack: the room between the bodies of a pursuing crowd (the lead's ruling of Dec 4, 2026, 11:12 PM MT,
// on its probe of T44, where by 40 to 60 seconds the horde of LA1.1 stood as one tight block: "in a pressed
// block every pursuing pair holds the 0.90; a follower with no room ahead stops").
// BALANCE-feel.md l.248: "soft repulsion keeps enemy centres at least `enemy_sep_factor = 0.90` times
// `(body_rA + body_rB)` apart, capped at `enemy_sep_push_L_s = 3.0 L/s`. Separation never moves an anchored
// danger mark or strike origin, and never pushes an enemy through a solid wall or prop."
// ENEMIES-behaviours.md l.26: "When enemies overlap, slide sideways before pushing backward. ... The front
// keeps its line, followers slip around both sides, and stop rather than slide on the spot if there is no
// room."
// Every size is the data's by its name; the module is the real one (./driver.ts). The counts of bodies and
// the places they start from are this file's own stand-ins, no numbers of the game.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Solid, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { openPack, packStep } from '../../../src/sim/enemies/pack';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave of a pair under its distance: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const FACTOR = settingNumber('enemy_sep_factor');
const LAND = 'LA1';

const probe = makeBed();
/** The land's Swarmer, a body that only pursues (ENEMIES-behaviours.md l.76, "straight to the rider with soft separation"). */
const SWARMER: DataId = (() => {
  const land = probe.data.tables.rosters.find((l) => l.code === LAND)!;
  const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Swarmer')!;
  return bodyId(probe.data, LAND, body.name);
})();
const R = bodyDef(probe.data, SWARMER, 'regular').radius;
/** The distance the centres of two of them keep (l.248). */
const WANT = (R + R) * FACTOR;
/** The step of one of them in a tick, at its own gait. */
const STRIDE = gaitSpeed(probe.data, bodyDef(probe.data, SWARMER, 'regular').gait) / probe.data.stepHz;

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const moving = (e: Enemy): boolean => (e.ai as unknown as { st: string }).st === 'move';

/** The least distance of a pair of pursuing bodies, as a share of the sum of their radii; Infinity for fewer than two. */
function leastShare(bodies: readonly Enemy[]): number {
  let least = Infinity;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i]!;
      const b = bodies[j]!;
      if (a.gone || b.gone || !moving(a) || !moving(b)) continue;
      least = Math.min(least, dist(a.pos, b.pos) / (a.radius + b.radius));
    }
  }
  return least;
}

/** A body that cannot walk: its speed taken whole by a slow. The stand-in of a front that keeps its line. */
function planted(bed: Bed, pos: Vec): Enemy {
  const e = bed.put(SWARMER, 'regular', pos);
  e.slowMult = 0;
  return e;
}

/** The ticks a body needs to walk `way` L, twice over: time for a crowd to come to rest. */
const ticksFor = (way: number): number => Math.ceil(way / STRIDE) * 2;

describe('the pack: a pursuing crowd keeps the separation\'s room', () => {
  it('in a pressed block every pursuing pair holds enemy_sep_factor of its radii, tick by tick, and the block comes to rest', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    // The probe's block: four rows of six, circle beside circle, three widths off the rider; all walk at him.
    const rows = 4;
    const cols = 6;
    const wide = R + R;
    const block: Enemy[] = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) block.push(bed.put(SWARMER, 'regular', { x: rider.x + (3 + c) * wide, y: rider.y + (r - (rows - 1) / 2) * wide }));
    }
    expect(leastShare(block)).toBeGreaterThanOrEqual(FACTOR);
    const ticks = ticksFor((3 + cols) * wide);
    let least = Infinity;
    bed.step(ticks, () => {
      least = Math.min(least, leastShare(block));
    });
    expect(least).toBeGreaterThanOrEqual(FACTOR - ROUND);
    // Pressed: every body stands nearer its nearest neighbour than their two circles' touch.
    for (const e of block) {
      const nearest = Math.min(...block.filter((o) => o !== e).map((o) => dist(e.pos, o.pos)));
      expect(nearest).toBeLessThan(wide);
    }
    // At rest: with the rider still, no body slides on the spot.
    const was = block.map((e) => ({ ...e.pos }));
    bed.step(bed.ctx.ticks(settingNumber('arrival_grace_s')));
    expect(block.map((e) => ({ ...e.pos }))).toEqual(was);
  });

  it('a follower with no room ahead stops at the separation\'s distance and does not move the body ahead', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    // The front keeps its line three widths off the rider, clear of his touch (a chase ends at touch, the
    // keeper's row O969: a follower that came up to a front on the rider's own spot would stop at the touch
    // before the crowd held it); the follower comes straight behind it.
    const front = planted(bed, { x: rider.x + 3 * (R + R), y: rider.y });
    const stood = { ...front.pos };
    const follower = bed.put(SWARMER, 'regular', { x: rider.x + 6 * (R + R), y: rider.y });
    bed.step(ticksFor(3 * (R + R)), () => {
      expect(dist(front.pos, follower.pos)).toBeGreaterThanOrEqual(WANT - ROUND);
      expect(front.pos).toEqual(stood);
    });
    expect(dist(front.pos, follower.pos)).toBeCloseTo(WANT);
    expect(follower.pos.y).toBe(rider.y);
    const was = { ...follower.pos };
    bed.step();
    expect(follower.pos).toEqual(was);
    expect(follower.vel).toEqual({ x: 0, y: 0 });
  });

  it('a follower beside the line slips round the body ahead on its own side, either side, and the front keeps its line', { timeout: RIDE_LIMIT_MS }, () => {
    const ends: Vec[] = [];
    for (const side of [1, -1]) {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const front = planted(bed, { x: rider.x + 3 * (R + R), y: rider.y });
      const stood = { ...front.pos };
      const follower = bed.put(SWARMER, 'regular', { x: rider.x + 6 * (R + R), y: rider.y + side * R / 2 });
      bed.step(ticksFor(6 * (R + R)), () => {
        expect(dist(front.pos, follower.pos)).toBeGreaterThanOrEqual(WANT - ROUND);
        expect(front.pos).toEqual(stood);
        // Until it is past the front it keeps its own side of the line.
        if (follower.pos.x >= front.pos.x) expect((follower.pos.y - rider.y) * side).toBeGreaterThan(0);
      });
      // Past the front: nearer the rider than the body it went round (its own card may hold it from there on).
      expect(dist(follower.pos, rider)).toBeLessThan(dist(front.pos, rider));
      ends.push({ x: follower.pos.x - rider.x, y: follower.pos.y - rider.y });
    }
    expect(ends[0]!.x).toBeCloseTo(ends[1]!.x);
    expect(ends[0]!.y).toBeCloseTo(0 - ends[1]!.y);
  });

  it('the slip never ends in a prop: a follower between the body ahead and a prop stops', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const small = settingNumber('prop_small_radius_L');
    const front = planted(bed, { x: rider.x + 3 * (R + R), y: rider.y });
    const stood = { ...front.pos };
    // A prop on the follower's side of the front, the gap between them narrower than the follower.
    const prop: Solid = { id: 0, class: 'small', shape: solidCircle(front.pos.x, front.pos.y + R + small + R, small) };
    bed.state.field.solids = [prop];
    const follower = bed.put(SWARMER, 'regular', { x: rider.x + 6 * (R + R), y: rider.y + R / 2 });
    bed.step(ticksFor(6 * (R + R)), () => {
      expect(dist(front.pos, follower.pos)).toBeGreaterThanOrEqual(WANT - ROUND);
      expect(solidGap(prop.shape, follower.pos.x, follower.pos.y, follower.radius)).toBeGreaterThanOrEqual(0 - ROUND);
      expect(front.pos).toEqual(stood);
    });
  });

  it('a pair that already stands under the distance is brought no nearer by a walk, and the separation parts it', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    // Two on the rider's line, the hinder one half a circle into the one ahead (a push or a birth can leave them so).
    const ahead = bed.put(SWARMER, 'regular', { x: rider.x + 6 * (R + R), y: rider.y });
    const behind = bed.put(SWARMER, 'regular', { x: ahead.pos.x + R, y: rider.y });
    let last = dist(ahead.pos, behind.pos);
    expect(last).toBeLessThan(WANT);
    let parted = false;
    bed.step(ticksFor(WANT), () => {
      const now = dist(ahead.pos, behind.pos);
      if (!parted) expect(now).toBeGreaterThanOrEqual(last - ROUND);
      if (now >= WANT - ROUND) parted = true;
      else expect(parted).toBe(false);
      last = now;
    });
    expect(parted).toBe(true);
  });

  it('a stride that would end on another body\'s very place is not taken: the body keeps the place it had, with no direction made up (the lead\'s ruling of Dec 5, 2026, 4:54 AM MT)', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    // A pair that already stands under the distance, a radius apart: the stride of the second is the whole way to the first.
    expect(R).toBeLessThan(WANT);
    const first = bed.put(SWARMER, 'regular', { x: rider.x + 3 * (R + R), y: rider.y });
    const second = bed.put(SWARMER, 'regular', { x: first.pos.x + R, y: rider.y });
    const stride = (): Vec => {
      const pack = openPack(bed.ctx, [first, second]);
      pack.now = 1;
      return packStep(pack, { ...second.pos }, { ...first.pos }, [], { ...rider }, { x: -1, y: 0 });
    };
    const held = stride();
    expect(held).toEqual({ x: second.pos.x, y: second.pos.y });
    // The same again: nothing of chance in it.
    expect(stride()).toEqual(held);
  });

  it('heavy weight pushes light weight: a heavy body is not held by a lighter one in its way, and a body of the lighter one\'s own weight in the same place is', { timeout: RIDE_LIMIT_MS }, () => {
    // ENEMIES-behaviours.md l.26: "Heavy weight pushes light weight, never the other way around."
    const land = probe.data.tables.rosters.find((l) => l.code === LAND)!;
    const heavyId = bodyId(probe.data, LAND, land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Heavy Shieldbearer')!.name);
    const heavyDef = bodyDef(probe.data, heavyId, 'regular');
    expect(heavyDef.radius).toBeGreaterThan(settingNumber('enemy_medium_body_radius_L'));
    const went: number[] = [];
    for (const body of [heavyId, SWARMER]) {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const def = bodyDef(probe.data, body, 'regular');
      const stride = gaitSpeed(probe.data, def.gait) / probe.data.stepHz;
      // A light body stands on the walker's line, far from the rider; the walker one stride outside its distance.
      const far = bed.state.view.w;
      const light = planted(bed, { x: rider.x + far, y: rider.y });
      const walker = bed.put(body, 'regular', { x: light.pos.x + (def.radius + R) * FACTOR + stride, y: rider.y });
      const from = walker.pos.x;
      // The first stride ends at the distance; each one after it would come under it.
      bed.step(ticksFor(R + R), () => expect(moving(walker)).toBe(true));
      went.push(from - walker.pos.x);
      // Neither is turned off the line.
      expect(walker.pos.y).toBe(rider.y);
      if (body === SWARMER) expect(light.pos).toEqual({ x: rider.x + far, y: rider.y });
      else expect(light.pos.x).toBeLessThan(rider.x + far);
    }
    // The heavy went on past the place a body of the light one's weight is held at, and pushed the light one before it.
    const heavyStride = gaitSpeed(probe.data, heavyDef.gait) / probe.data.stepHz;
    expect(went[1]).toBeCloseTo(STRIDE);
    expect(went[0]).toBeGreaterThan(heavyStride + heavyStride);
  });

  it('heavy weight pushes light weight in the parting too: of an overlapping pair the lighter body takes the whole parting, the heavier none; a pair of one weight shares it', { timeout: RIDE_LIMIT_MS }, () => {
    // ENEMIES-behaviours.md l.26: "Heavy weight pushes light weight, never the other way around."
    const land = probe.data.tables.rosters.find((l) => l.code === LAND)!;
    const heavyId = bodyId(probe.data, LAND, land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Heavy Shieldbearer')!.name);
    const heavyR = bodyDef(probe.data, heavyId, 'regular').radius;
    expect(heavyR).toBeGreaterThan(settingNumber('enemy_medium_body_radius_L'));
    // The most the separation moves a body in a tick (BALANCE-feel.md l.248); the pair overlaps by half of it.
    const most = settingNumber('enemy_sep_push_L_s') / probe.data.stepHz;
    const over = most / 2;
    for (const body of [heavyId, SWARMER]) {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const far = bed.state.view.w;
      const want = (bodyDef(probe.data, body, 'regular').radius + R) * FACTOR;
      // Neither walks (a slow takes its speed whole): what moves them is the separation alone.
      const first = bed.put(body, 'regular', { x: rider.x + far, y: rider.y });
      first.slowMult = 0;
      const light = planted(bed, { x: rider.x + far + want - over, y: rider.y });
      const at = { first: first.pos.x, light: light.pos.x };
      bed.step(1);
      expect(moving(first) && moving(light)).toBe(true);
      expect(first.pos.y).toBe(rider.y);
      expect(light.pos.y).toBe(rider.y);
      if (body === heavyId) {
        // The heavy stands; the light one goes the whole overlap.
        expect(first.pos.x).toBe(at.first);
        expect(light.pos.x - at.light).toBeCloseTo(over);
      } else {
        // One weight: half each, as before.
        expect(at.first - first.pos.x).toBeCloseTo(over / 2);
        expect(light.pos.x - at.light).toBeCloseTo(over / 2);
      }
    }
  });
});
