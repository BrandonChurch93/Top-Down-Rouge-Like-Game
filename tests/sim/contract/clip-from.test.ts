// The one reading of a cut, asked from a place that is no hazard's centre (the weapons' ask of Dec 3, 2026,
// 8:30 PM MT, the lead's O19: a mutation's area clips by the contract's one reading): `cutFrom` of
// src/sim/contract/clip.ts, the line of no width from a place to a place against the solids handed. clipCuts
// asks the same function for a hazard with the key. No number of the game is typed: every length is a
// setting or a sum of settings; the whole numbers count steps of a grid.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, clipCuts, clipWalls, cutFrom, firstHit, makeFixture } from '../../../src/sim/contract/index';
import type { Fixture, Hazard, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The unit of this file: the rider's body. */
const U = settingNumber('rider_body_radius_L');
/** A share that is no whole, for a time. */
const SHARE = settingNumber('revive_health');
/** How many steps of the grid lie each way of its middle. */
const STEPS = 12;

let nextSolid = 0;
const solid = (cls: SolidClass, shape: Solid['shape']): Solid => ({ id: nextSolid++, class: cls, shape });

/** A place, a place six bodies from it, and a bar across the line between them, at its middle. */
function ground(cls: SolidClass): { f: Fixture; from: Vec; to: Vec; across: Solid } {
  const f = makeFixture();
  const from = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  const far = U * 6;
  const to = { x: from.x + far, y: from.y };
  const across = solid(cls, { kind: 'capsule', x: from.x + far / 2, y: from.y, hx: 0, hy: U, r: U / 4 });
  f.state.field.solids = [across];
  return { f, from, to, across };
}

/** A round hazard about a place, live, with the key. */
function keyed(f: Fixture, c: Vec, r: number): Hazard {
  const h = addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'clip', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: c.x, y: c.y, r },
    liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(SHARE), once: true, own: {},
  });
  h.clip = 'walls';
  return h;
}

describe('cutFrom: the line from a place to a place against the solids handed', () => {
  it('a wall across the line cuts the far place, and the near side of the wall is not cut', () => {
    const { f, from, to, across } = ground('wall');
    const walls = clipWalls(f.state);
    expect(cutFrom(walls, from.x, from.y, to.x, to.y)).toBe(true);
    const near = { x: across.shape.x - U, y: from.y };
    expect(cutFrom(walls, from.x, from.y, near.x, near.y)).toBe(false);
  });

  it('a place past the bar\'s end, whose line misses the bar, is not cut', () => {
    const { f, from, to } = ground('wall');
    // The line to a place far to the side passes the bar's end (the bar is a body long each way).
    const side = { x: to.x, y: from.y + (to.x - from.x) };
    expect(cutFrom(clipWalls(f.state), from.x, from.y, side.x, side.y)).toBe(false);
  });

  it('no solid handed: nothing is cut', () => {
    const { from, to } = ground('wall');
    expect(cutFrom([], from.x, from.y, to.x, to.y)).toBe(false);
  });

  it('the solids handed are the caller\'s: a pillar is no wall of clipWalls, and cuts when it is handed itself', () => {
    const { f, from, to, across } = ground('pillar');
    expect(clipWalls(f.state)).toEqual([]);
    expect(cutFrom(clipWalls(f.state), from.x, from.y, to.x, to.y)).toBe(false);
    expect(cutFrom([across], from.x, from.y, to.x, to.y)).toBe(true);
  });

  it('an origin inside a wall is cut from every place, and a place inside a wall\'s body is cut', () => {
    const { f, from, to, across } = ground('wall');
    const walls = clipWalls(f.state);
    const inside = { x: across.shape.x, y: across.shape.y };
    expect(cutFrom(walls, inside.x, inside.y, from.x, from.y)).toBe(true);
    expect(cutFrom(walls, inside.x, inside.y, to.x, to.y)).toBe(true);
    expect(cutFrom(walls, from.x, from.y, inside.x, inside.y)).toBe(true);
  });

  it('it is firstHit with no radius, place for place on a grid about the wall', () => {
    const { f, from } = ground('wall');
    const walls = clipWalls(f.state);
    let cut = 0;
    let open = 0;
    for (let i = -STEPS; i <= STEPS; i++) {
      for (let j = -STEPS; j <= STEPS; j++) {
        const p = { x: from.x + (i * U) / 2, y: from.y + (j * U) / 2 };
        const want = firstHit(walls, from.x, from.y, p.x, p.y) !== null;
        expect(cutFrom(walls, from.x, from.y, p.x, p.y)).toBe(want);
        if (want) cut++;
        else open++;
      }
    }
    expect(cut).toBeGreaterThan(0);
    expect(open).toBeGreaterThan(0);
  });
});

describe('one reading: a hazard with the key is cut where cutFrom from its centre is', () => {
  it('clipCuts and cutFrom from the circle\'s centre say the same of every place of a grid', () => {
    const { f, from } = ground('wall');
    const walls = clipWalls(f.state);
    const h = keyed(f, from, U * STEPS);
    let cut = 0;
    for (let i = -STEPS; i <= STEPS; i++) {
      for (let j = -STEPS; j <= STEPS; j++) {
        const p = { x: from.x + (i * U) / 2, y: from.y + (j * U) / 2 };
        const got = clipCuts(walls, h, p.x, p.y);
        expect(got).toBe(cutFrom(walls, from.x, from.y, p.x, p.y));
        if (got) cut++;
      }
    }
    expect(cut).toBeGreaterThan(0);
  });
});
