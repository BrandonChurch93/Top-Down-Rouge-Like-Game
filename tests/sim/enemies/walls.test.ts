// THE WALLS' SEAM, the enemies' side (the lead's orders of Dec 3, 2026, 10:42 and 10:49 PM MT; A's words of
// 11:03 PM MT: the contract's table SOLID_STOPS and its words stopsFlier, stopsShot, fliersSolids).
// BALANCE-feel.md l.332: flyers "glide cleanly over all interior props (Small, Medium, and Long); blocked
// only by outer map walls on Walled Courtyard and Bridge and by active arena rings". ENEMIES-behaviours.md
// l.246: a shot is "stopped at first wall or rider impact". Every size is the data's.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { SOLID_STOPS, sharedStatus, solidCapsule, solidGap } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { shotStops } from '../../../src/sim/enemies/skirmisher';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave of a body in a solid: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const probe = makeBed();
const GAP = settingNumber('prop_min_gap_L');
const CAP = settingNumber('control_push_cap_L');
const DEPTH = proseNumber('prop_long_depth_L');

/** The first body of the behaviour Flier the rosters hold, as a regular: a body that flies. */
const flier: DataId = (() => {
  for (const land of probe.data.tables.rosters) {
    const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Flier');
    if (body) return bodyId(probe.data, land.code, body.name);
  }
  throw new Error('the rosters hold no Flier');
})();

const CLASSES = Object.keys(SOLID_STOPS) as SolidClass[];

/** A straight solid of the class across the whole view and more, upright at `x`. */
function upright(bed: Bed, id: number, cls: SolidClass, x: number): Solid {
  const base = { id, class: cls, shape: solidCapsule(x, bed.state.view.y, bed.state.view.h + bed.state.view.w, DEPTH, Math.PI / 2) };
  return cls === 'barrier' ? ({ ...base, until: Infinity, owner: 'field' } as Solid) : base;
}

/** A flier that flies at the rider from past an upright solid of the class; the ticks its body lay in the solid, and the least gap. */
function flown(cls: SolidClass): { over: number; least: number; crossed: boolean } {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  const solid = upright(bed, 1, cls, rider.x + GAP);
  bed.state.field.solids = [solid];
  const e = bed.put(flier, 'regular', { x: rider.x + GAP + GAP, y: rider.y });
  let over = 0;
  let least = Infinity;
  for (let i = 0; i < bed.ctx.ticks(settingNumber('despawn_far_delay_s')) && !e.gone && e.pos.x > rider.x; i++) {
    bed.step();
    const gap = solidGap(solid.shape, e.pos.x, e.pos.y, e.radius);
    least = Math.min(least, gap);
    if (gap < -ROUND) over += 1;
  }
  return { over, least, crossed: e.pos.x < solid.shape.x };
}

describe('the walls\' seam: a body that flies', () => {
  for (const cls of CLASSES) {
    const stops = SOLID_STOPS[cls].fliers;
    it(`${stops ? 'is held at' : 'glides over'} a solid of the class ${cls}, by the table's word`, () => {
      const got = flown(cls);
      if (stops) {
        expect(got.over).toBe(0);
        expect(got.crossed).toBe(false);
        // It came to the solid: the hold is no accident of a body that never flew that way.
        expect(got.least).toBeLessThanOrEqual(ROUND);
      } else {
        expect(got.over).toBeGreaterThan(0);
        expect(got.crossed).toBe(true);
      }
    });
  }

  it('the table holds a class that stops a flier and one that does not', () => {
    expect(CLASSES.some((c) => SOLID_STOPS[c].fliers)).toBe(true);
    expect(CLASSES.some((c) => !SOLID_STOPS[c].fliers)).toBe(true);
  });

  /** A flier held still `gap` L off an upright solid of the class, pushed at it: how far it went. */
  function pushed(cls: SolidClass, gap: number, push: Vec): { went: Vec; e: Enemy; solid: Solid } {
    const bed = makeBed();
    const view = bed.state.view;
    // Off the screen, so that the body neither attacks nor is attacked.
    const solid = upright(bed, 1, cls, view.x + view.w + GAP);
    bed.state.field.solids = [solid];
    const r = bodyDef(bed.data, flier, 'regular').radius;
    const e = bed.put(flier, 'regular', { x: solid.shape.x + DEPTH / 2 + r + gap, y: view.y });
    e.slowMult = 0;
    const from = { ...e.pos };
    sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
    bed.step();
    return { went: { x: e.pos.x - from.x, y: e.pos.y - from.y }, e, solid };
  }

  it('pushed at a map\'s wall it stops where its edge meets the wall\'s; over a prop it takes the push whole', () => {
    const wall = pushed('wall', CAP / 2, { x: -CAP, y: 0 });
    expect(wall.went.x).toBeCloseTo(-CAP / 2);
    expect(solidGap(wall.solid.shape, wall.e.pos.x, wall.e.pos.y, wall.e.radius)).toBeCloseTo(0);
    const prop = pushed('long', CAP / 2, { x: -CAP, y: 0 });
    expect(prop.went.x).toBeCloseTo(-CAP);
    expect(solidGap(prop.solid.shape, prop.e.pos.x, prop.e.pos.y, prop.e.radius)).toBeLessThan(0);
  });
});

describe('the walls\' seam: a wall that is out of the field\'s window', () => {
  // The field lays a wall only where the rectangle of state.field.solids touches it (field/solids.ts,
  // wallsOfMap), so a body near a wall that is out of that window is held by no solid. MEASURED on LA1.6,
  // seed 20261202, the rider walked along the walls: 19 crows of a sweep held at the south wall flew
  // through it on the tick the wall left the list. The bounds are there always: the body is held by them.
  /** The first Swarmer of the rosters, a body of the ground that hunts the rider, as a regular. */
  const walker: DataId = (() => {
    for (const land of probe.data.tables.rosters) {
      for (const body of land.bodies) {
        const id = bodyId(probe.data, land.code, body.name);
        if (body.fields['Behaviour']?.raw === 'Swarmer' && !bodyDef(probe.data, id, 'regular').flies) return id;
      }
    }
    throw new Error('the rosters hold no Swarmer');
  })();

  /** A body that hunts the rider across a bound's line with no solid in the list: the ticks its circle was past the line. */
  function hunted(body: DataId, walled: boolean): { past: number; least: number; ticks: number } {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const line = rider.x + GAP;
    bed.state.field.solids = [];
    if (walled) bed.state.field.bounds = { x0: line, y0: null, x1: null, y1: null };
    const e = bed.put(body, 'regular', { x: line + GAP, y: rider.y });
    let past = 0;
    let least = Infinity;
    let ticks = 0;
    for (; ticks < bed.ctx.ticks(settingNumber('despawn_far_delay_s')) && !e.gone && e.pos.x > rider.x; ticks++) {
      bed.step();
      least = Math.min(least, e.pos.x - e.radius - line);
      if (e.pos.x - e.radius < line - ROUND) past += 1;
    }
    return { past, least, ticks };
  }

  for (const [name, body] of [['a body that flies', flier], ['a ground body', walker]] as const) {
    it(`${name} is held at the bound's line, its edge on it, on every tick; with no bounds it crosses`, () => {
      const held = hunted(body, true);
      expect(held.ticks).toBeGreaterThan(0);
      expect(held.past).toBe(0);
      expect(held.least).toBeCloseTo(0);
      const free = hunted(body, false);
      expect(free.past).toBeGreaterThan(0);
    });
  }

  it('a push past the line ends on it', () => {
    const bed = makeBed();
    const view = bed.state.view;
    const line = view.x + view.w + GAP;
    bed.state.field.solids = [];
    bed.state.field.bounds = { x0: line, y0: null, x1: null, y1: null };
    const r = bodyDef(bed.data, flier, 'regular').radius;
    const e = bed.put(flier, 'regular', { x: line + r + CAP / 2, y: view.y });
    e.slowMult = 0;
    sharedStatus(e).push = { x: -CAP, y: 0, tick: bed.state.clock.tick };
    bed.step();
    expect(e.pos.x - r).toBeCloseTo(line);
    expect(e.pos.y).toBe(view.y);
  });
});

describe('the walls\' seam: what ends an enemy\'s shot', () => {
  it('the solids of the classes the table says stop a shot, and a barrier that says so of itself; no other', () => {
    const bed = makeBed();
    const solids = CLASSES.map((cls, i) => upright(bed, i + 1, cls, bed.state.view.x + (i + 1) * GAP));
    const ridge = { ...upright(bed, solids.length + 1, 'barrier', bed.state.view.x - GAP), stopsShots: true } as Solid;
    bed.state.field.solids = [...solids, ridge];
    const want = [...solids.filter((s) => SOLID_STOPS[s.class].shots), ridge].map((s) => s.id);
    expect(shotStops(bed.state).map((s) => s.id)).toEqual(want);
    // The table names more than the one class the reader asked by hand before the seam.
    expect(solids.filter((s) => SOLID_STOPS[s.class].shots).length).toBeGreaterThan(1);
  });
});
