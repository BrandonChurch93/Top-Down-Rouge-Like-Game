// The solids of the field and the enemies' bodies (contract 2; the lead's order of Dec 2, 2026, 9:45 PM MT,
// part 2). BALANCE-feel.md l.326: solids "stop ground bodies only (the knight, ground enemies, and bosses)
// and never block shots, danger marks, player weapons, or flyers"; l.331: ground enemies use "lightweight
// local avoidance (tangent slide plus two forward feeler rays at 1.2 L ahead, steering toward the clearer
// side)"; l.332: flyers "glide cleanly over all interior props". ENEMIES-behaviours.md l.25: a ground foe
// "walks straight if clear, and otherwise keeps the nearer free side of a solid object until the goal
// opens. If both sides are equally clear, keep the side picked on arrival"; l.29: "Skip blocked or unsafe
// points". BALANCE-build.md l.112: a push is clipped "against terrain or arena edges".
// Every size is the data's: the solids' own settings, the bodies' radii, the feelers' length.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { sharedStatus, solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Solid, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { clipShare } from '../../../src/sim/enemies/clip';
import { bodiesOf, enemies, makeBed } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave of a body in a solid: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const probe = makeBed();
const walker = bodiesOf(probe).find((b) => b.form === 'regular')!;
const SMALL = settingNumber('prop_small_radius_L');
const MEDIUM = settingNumber('prop_medium_radius_L');
const GAP = settingNumber('prop_min_gap_L');
const AHEAD = proseNumber('ground_enemy_feeler_ahead_L');
const CAP = settingNumber('control_push_cap_L');

/** The first body of the behaviour Flier the rosters hold, as a regular: a body that flies. */
const flier: DataId = (() => {
  for (const land of probe.data.tables.rosters) {
    const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Flier');
    if (body) return bodyId(probe.data, land.code, body.name);
  }
  throw new Error('the rosters hold no Flier');
})();

let nextSolid = 0;
const circle = (x: number, y: number, r: number): Solid => ({ id: nextSolid++, class: r === SMALL ? 'small' : 'medium', shape: solidCircle(x, y, r) });
const long = (x: number, y: number, angle: number): Solid => ({ id: nextSolid++, class: 'long', shape: solidCapsule(x, y, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), angle) });

function withSolids(solids: Solid[]): Bed {
  const bed = makeBed();
  bed.state.field.solids = solids;
  return bed;
}

/** How far a body's edge is from the nearest solid's; under 0 when it stands in one. */
function gapOf(solids: Solid[], e: Enemy): number {
  return Math.min(...solids.map((s) => solidGap(s.shape, e.pos.x, e.pos.y, e.radius)));
}

/** A body of the walker's kind whose side picked on arrival is the one asked (it follows the id's evenness). */
function walkerOfSide(bed: Bed, pos: Vec, side: 1 | -1): Enemy {
  for (;;) {
    const e = bed.put(walker.body, 'regular', pos);
    if ((e.ai as unknown as { side: number }).side === side) return e;
    enemies.remove(bed.state, bed.ctx, e.id, 'silent');
    bed.step();
  }
}

describe('a body that flies is known by its behaviour', () => {
  it('a Flier flies; the walker of the first Ride does not', () => {
    expect(bodyDef(probe.data, flier, 'regular').flies).toBe(true);
    expect(bodyDef(probe.data, walker.body, 'regular').flies).toBe(false);
  });
});

describe('a ground body goes round a solid that stands in its way', () => {
  /** Walk a body at the rider from `from`; its places tick by tick until it is `near` the rider or the ticks run out. */
  function walk(bed: Bed, e: Enemy, near: number, most: number): Vec[] {
    const rider = bed.state.rider.pos;
    const path: Vec[] = [{ ...e.pos }];
    for (let i = 0; i < most && Math.hypot(e.pos.x - rider.x, e.pos.y - rider.y) > near; i++) {
      bed.step();
      path.push({ ...e.pos });
    }
    return path;
  }

  it.each([{ name: 'medium', r: MEDIUM }, { name: 'small', r: SMALL }])('a $name solid dead in the way: never in it, past it in the time of the way round, on the side picked on arrival', ({ r }) => {
    const sides = ([1, -1] as const).map((side) => {
      const rider = makeBed().state.rider.pos;
      const solid = circle(rider.x + GAP, rider.y, r);
      const bed = withSolids([solid]);
      const e = walkerOfSide(bed, { x: rider.x + GAP + GAP, y: rider.y }, side);
      // The same walk with no solid: how long the straight way takes, and how fast the body walks.
      const open = makeBed();
      const twin = walkerOfSide(open, { ...e.pos }, side);
      const near = GAP - r - e.radius;
      const straight = walk(open, twin, near, open.ctx.ticks(settingNumber('despawn_far_delay_s')));
      const speed = Math.hypot(straight[1]!.x - straight[0]!.x, straight[1]!.y - straight[0]!.y) * bed.data.stepHz;
      // Round it: no farther than half a turn at the feelers' length from its edge.
      const most = straight.length + bed.ctx.ticks((Math.PI * (r + e.radius + AHEAD)) / speed);
      const path = walk(bed, e, near, most);
      expect(Math.hypot(e.pos.x - rider.x, e.pos.y - rider.y)).toBeLessThanOrEqual(near);
      expect(path.length).toBeGreaterThan(straight.length);
      for (const p of path) expect(solidGap(solid.shape, p.x, p.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
      // It left the straight line, to one side only.
      const off = path.map((p) => p.y - rider.y);
      const widest = off.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
      expect(Math.abs(widest)).toBeGreaterThan(0);
      for (const y of off) expect(y * widest).toBeGreaterThanOrEqual(-ROUND);
      return widest;
    });
    // The two sides picked on arrival go round on the two sides of the solid.
    expect(sides[0]! * sides[1]!).toBeLessThan(0);
  });

  it.each([{ name: 'below', sign: 1 }, { name: 'above', sign: -1 }])('a solid that stands more $name the way: the body takes the clearer side, whatever side it picked on arrival', ({ sign }) => {
    for (const side of [1, -1] as const) {
      const rider = makeBed().state.rider.pos;
      const solid = circle(rider.x + GAP, rider.y + (sign * MEDIUM) / 2, MEDIUM);
      const bed = withSolids([solid]);
      const e = walkerOfSide(bed, { x: rider.x + GAP + GAP, y: rider.y }, side);
      const path = walk(bed, e, GAP - MEDIUM - e.radius, bed.ctx.ticks(settingNumber('despawn_far_delay_s')));
      const off = path.map((p) => p.y - rider.y);
      const widest = off.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
      expect(widest * sign).toBeLessThan(0);
      for (const p of path) expect(solidGap(solid.shape, p.x, p.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
    }
  });

  it.each([{ name: 'at its middle', shift: 0 }, { name: 'nearer its one end', shift: 1 }, { name: 'nearer its other end', shift: -1 }])('a long solid across the way, met $name: round the nearer end in the time of that way, never in it', ({ shift }) => {
    const half = proseNumber('prop_long_length_L') / 2;
    const deep = proseNumber('prop_long_depth_L') / 2;
    for (const side of [1, -1] as const) {
      const rider = makeBed().state.rider.pos;
      // The solid lies across the way, its middle a quarter of its length to the one side of it or the other.
      const solid = long(rider.x + GAP, rider.y + (shift * half) / 2, Math.PI / 2);
      const bed = withSolids([solid]);
      const e = walkerOfSide(bed, { x: rider.x + GAP + GAP, y: rider.y }, side);
      const open = makeBed();
      const twin = walkerOfSide(open, { ...e.pos }, side);
      const near = GAP - deep - e.radius;
      const straight = walk(open, twin, near, open.ctx.ticks(settingNumber('despawn_far_delay_s')));
      const speed = Math.hypot(straight[1]!.x - straight[0]!.x, straight[1]!.y - straight[0]!.y) * bed.data.stepHz;
      // Round the nearer end: along the face to it, half a turn round it at the feelers' length, and back.
      const round = 2 * (half - Math.abs(shift * half) / 2) + Math.PI * (deep + e.radius + AHEAD);
      const path = walk(bed, e, near, straight.length + bed.ctx.ticks(round / speed));
      expect(Math.hypot(e.pos.x - rider.x, e.pos.y - rider.y)).toBeLessThanOrEqual(near);
      for (const p of path) expect(solidGap(solid.shape, p.x, p.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
      const off = path.map((p) => p.y - rider.y);
      const widest = off.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
      // Off the middle: the side away from the solid's middle, whatever side the body picked on arrival;
      // at the middle: the side picked on arrival.
      if (shift !== 0) expect(widest * shift).toBeLessThan(0);
      else expect(Math.abs(widest)).toBeGreaterThan(half);
      for (const y of off) expect(y * widest).toBeGreaterThanOrEqual(-ROUND);
    }
  });

  it('the side is kept until the goal opens: a rider who moves to the other side of the way does not turn the body back', () => {
    const half = proseNumber('prop_long_length_L') / 2;
    for (const side of [1, -1] as const) {
      const bed0 = makeBed();
      const rider0 = { ...bed0.state.rider.pos };
      const solid = long(rider0.x + GAP, rider0.y, Math.PI / 2);
      const bed = withSolids([solid]);
      const e = walkerOfSide(bed, { x: rider0.x + GAP + GAP, y: rider0.y }, side);
      // Until it has left the straight way for its side of the solid, by its own radius.
      const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
      for (let i = 0; i < limit && Math.abs(e.pos.y - rider0.y) < e.radius; i++) bed.step();
      const went = Math.sign(e.pos.y - rider0.y);
      expect(went).not.toBe(0);
      expect(e.pos.x).toBeGreaterThan(solid.shape.x);
      // The rider is now far to the other side: the solid's other end is the nearer way round.
      bed.state.rider.pos = { x: rider0.x, y: rider0.y - went * GAP };
      let last = e.pos.y;
      for (let i = 0; i < limit && (e.pos.y - rider0.y) * went <= half; i++) {
        bed.step();
        // It goes on to the end it set out for, and never back.
        expect((e.pos.y - last) * went).toBeGreaterThanOrEqual(-ROUND);
        expect(solidGap(solid.shape, e.pos.x, e.pos.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
        last = e.pos.y;
      }
      // Past the level of that end, still before the solid.
      expect((e.pos.y - rider0.y) * went).toBeGreaterThan(half);
      expect(e.pos.x).toBeGreaterThan(solid.shape.x);
    }
  });

  it('a goal that lies in a solid: the body walks straight at it and stands against the solid, and does not go round and round', () => {
    const rider = makeBed().state.rider.pos;
    const solid = circle(rider.x, rider.y, MEDIUM);
    const bed = withSolids([solid]);
    const e = bed.put(walker.body, 'regular', { x: rider.x + GAP, y: rider.y });
    const open = makeBed();
    const twin = open.put(walker.body, 'regular', { ...e.pos });
    const straight = walk(open, twin, MEDIUM + e.radius, open.ctx.ticks(settingNumber('despawn_far_delay_s')));
    const path = walk(bed, e, 0, straight.length + straight.length);
    for (const p of path) {
      expect(solidGap(solid.shape, p.x, p.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
      expect(Math.abs(p.y - rider.y)).toBeLessThanOrEqual(ROUND);
    }
    expect(solidGap(solid.shape, e.pos.x, e.pos.y, e.radius)).toBeLessThanOrEqual(ROUND);
    expect(path[path.length - 1]).toEqual(path[straight.length]);
  });

  it('a way that is clear is walked as with no solid on the field, place for place', () => {
    const rider = makeBed().state.rider.pos;
    // A solid beside the way, clear of the band the body walks and of its feelers.
    const solid = circle(rider.x + GAP, rider.y + GAP, MEDIUM);
    const bed = withSolids([solid]);
    const open = makeBed();
    const e = bed.put(walker.body, 'regular', { x: rider.x + GAP + GAP, y: rider.y });
    const twin = open.put(walker.body, 'regular', { ...e.pos });
    const ticks = bed.ctx.ticks(settingNumber('arrival_grace_s'));
    for (let i = 0; i < ticks; i++) {
      bed.step();
      open.step();
      expect(e.pos).toEqual(twin.pos);
    }
  });

  it('a body that flies passes over it: place for place as with no solid on the field', () => {
    const rider = makeBed().state.rider.pos;
    const solid = circle(rider.x + GAP, rider.y, MEDIUM);
    const bed = withSolids([solid]);
    const open = makeBed();
    const e = bed.put(flier, 'regular', { x: rider.x + GAP + GAP, y: rider.y });
    const twin = open.put(flier, 'regular', { ...e.pos });
    let over = 0;
    for (let i = 0; i < bed.ctx.ticks(settingNumber('despawn_far_delay_s')) && e.pos.x > rider.x + GAP - MEDIUM; i++) {
      bed.step();
      open.step();
      expect(e.pos).toEqual(twin.pos);
      if (solidGap(solid.shape, e.pos.x, e.pos.y, e.radius) < 0) over += 1;
    }
    expect(over).toBeGreaterThan(0);
  });
});

describe('a crowd by a solid', () => {
  it('the crowd\'s push leaves no ground body in a solid, tick by tick', () => {
    const rider = makeBed().state.rider.pos;
    const solids = [circle(rider.x + GAP, rider.y, MEDIUM), circle(rider.x - GAP, rider.y, SMALL), long(rider.x, rider.y + GAP, 0)];
    const bed = withSolids(solids);
    // Bodies on one spot behind each solid, so that the crowd parts against it on its way to the rider.
    const crowd: Enemy[] = [];
    for (const s of solids) {
      const from = { x: rider.x + (s.shape.x - rider.x) * 2, y: rider.y + (s.shape.y - rider.y) * 2 };
      for (let i = 0; i < solids.length * solids.length; i++) crowd.push(bed.put(walker.body, 'regular', from));
    }
    // The time of one body's way round the longest of them, for each body of a group: they wait on each other.
    const open = makeBed();
    const twin = open.put(walker.body, 'regular', { ...crowd[0]!.pos });
    open.step();
    const speed = Math.hypot(twin.pos.x - twin.prev.x, twin.pos.y - twin.prev.y) * bed.data.stepHz;
    const way = GAP + GAP + proseNumber('prop_long_length_L') + Math.PI * (proseNumber('prop_long_depth_L') / 2 + twin.radius + AHEAD);
    const most = bed.ctx.ticks(way / speed) * (crowd.length / solids.length);
    let moved = 0;
    for (let i = 0; i < most; i++) {
      const before = crowd.map((e) => ({ ...e.pos }));
      bed.step();
      crowd.forEach((e, n) => {
        if (e.gone) return;
        expect(gapOf(solids, e)).toBeGreaterThanOrEqual(-ROUND);
        if (e.pos.x !== before[n]!.x || e.pos.y !== before[n]!.y) moved += 1;
      });
    }
    expect(moved).toBeGreaterThan(0);
    // They came round: every one that lives is nearer the rider than the solid it started behind.
    for (const e of crowd) if (!e.gone) expect(Math.hypot(e.pos.x - rider.x, e.pos.y - rider.y)).toBeLessThan(GAP);
  });

  it('a stampede\'s ground body slides past a solid in its lane and keeps its heading', () => {
    const rider = makeBed().state.rider.pos;
    const solid = circle(rider.x, rider.y - GAP, SMALL);
    const bed = withSolids([solid]);
    // Just off the solid's middle, heading down the lane past it.
    // The heading of its spawn request (contract 3, E1), as the director gives a stampede body its own.
    const e = bed.put(walker.body, 'event', { x: rider.x + SMALL / 2, y: rider.y - GAP - GAP }, undefined, { x: 0, y: 1 });
    // A body with no summoner holds no parent (contract 3, E2: absent when none did).
    expect('parent' in e).toBe(false);
    const fromX = e.pos.x;
    const fromY = e.pos.y;
    bed.step();
    const step = e.pos.y - fromY;
    expect(step).toBeGreaterThan(0);
    let touched = false;
    for (let i = 0; i < bed.ctx.ticks(settingNumber('despawn_far_delay_s')) && e.pos.y < rider.y; i++) {
      bed.step();
      expect(solidGap(solid.shape, e.pos.x, e.pos.y, e.radius)).toBeGreaterThanOrEqual(-ROUND);
      expect(e.vel.x).toBe(0);
      expect(e.vel.y).toBeGreaterThan(0);
      if (e.pos.x !== fromX) touched = true;
    }
    expect(touched).toBe(true);
    expect(e.pos.y).toBeGreaterThanOrEqual(rider.y);
    // It went by on the side it stood on, pushed out to where the two edges touch (less what one step's
    // chord cuts off the solid's round).
    const reach = SMALL + e.radius;
    expect(e.pos.x - rider.x).toBeGreaterThanOrEqual(Math.sqrt(reach * reach - (step / 2) * (step / 2)) - ROUND);
    expect(e.pos.x - rider.x).toBeLessThanOrEqual(reach + ROUND);
  });
});

describe('a push is clipped at a solid', () => {
  /** A walker held still at `gap` L from a medium solid's edge, on the solid's +x side; the bed, the body, the solid. */
  function beside(gap: number, body: DataId = walker.body): { bed: Bed; e: Enemy; solid: Solid } {
    const view = makeBed().state.view;
    // Off the screen, so that the body neither attacks nor is attacked.
    const solid = circle(view.x + view.w + GAP, view.y, MEDIUM);
    const bed = withSolids([solid]);
    const r = bodyDef(bed.data, body, 'regular').radius;
    const e = bed.put(body, 'regular', { x: solid.shape.x + MEDIUM + r + gap, y: solid.shape.y });
    e.slowMult = 0;
    return { bed, e, solid };
  }
  function pushed(bed: Bed, e: Enemy, push: Vec): Vec {
    const from = { ...e.pos };
    sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
    bed.step();
    return { x: e.pos.x - from.x, y: e.pos.y - from.y };
  }

  it('pushed at the solid, the body stops where its edge meets the solid\'s, on the push\'s own line', () => {
    const { bed, e, solid } = beside(CAP / 2);
    const went = pushed(bed, e, { x: -CAP, y: 0 });
    expect(went.x).toBeCloseTo(-CAP / 2);
    expect(went.y).toBe(0);
    expect(solidGap(solid.shape, e.pos.x, e.pos.y, e.radius)).toBeCloseTo(0);
    expect(clipShare(bed.state, { ...e, pos: { x: e.pos.x + CAP / 2, y: e.pos.y } }, { x: -CAP, y: 0 }, [solid])).toBeCloseTo(1 / 2);
  });

  it('a push that ends short of the solid, one that leads off it and one that passes it by are taken whole', () => {
    const short = beside(CAP);
    expect(pushed(short.bed, short.e, { x: -CAP / 2, y: 0 }).x).toBeCloseTo(-CAP / 2);
    const off = beside(CAP / 2);
    expect(pushed(off.bed, off.e, { x: CAP, y: 0 }).x).toBeCloseTo(CAP);
    const by = beside(CAP / 2);
    expect(pushed(by.bed, by.e, { x: 0, y: CAP }).y).toBeCloseTo(CAP);
  });

  it('a body that stands against the solid: pushed into it, it takes nothing; pushed off it, the whole', () => {
    const into = beside(0);
    const a = pushed(into.bed, into.e, { x: -CAP, y: 0 });
    expect(Math.hypot(a.x, a.y)).toBeLessThanOrEqual(ROUND);
    const away = beside(0);
    expect(pushed(away.bed, away.e, { x: CAP, y: 0 }).x).toBeCloseTo(CAP);
    // A hair inside it by the rounding, pushed off it: the whole too.
    const hair = beside(0);
    hair.e.pos.x -= ROUND / 2;
    expect(clipShare(hair.bed.state, hair.e, { x: CAP, y: 0 }, [hair.solid])).toBe(1);
    expect(clipShare(hair.bed.state, hair.e, { x: -CAP, y: 0 }, [hair.solid])).toBe(0);
  });

  it('a body that flies is pushed over the solid, the whole way', () => {
    const { bed, e, solid } = beside(CAP / 2, flier);
    const went = pushed(bed, e, { x: -CAP, y: 0 });
    expect(went.x).toBeCloseTo(-CAP);
    expect(solidGap(solid.shape, e.pos.x, e.pos.y, e.radius)).toBeLessThan(0);
  });
});

describe('a ground body is born clear of every solid', () => {
  function asking(shift: Vec): { bed: Bed; asked: { pos: Vec; radius: number }[] } {
    const bed = makeBed();
    const asked: { pos: Vec; radius: number }[] = [];
    bed.ctx.modules.field.freePlace = (_state, _ctx, pos, radius) => {
      asked.push({ pos: { ...pos }, radius });
      return { x: pos.x + shift.x, y: pos.y + shift.y };
    };
    return { bed, asked };
  }

  it('enemies.spawn asks the field for the free place with the body\'s own radius and puts the body there', () => {
    const shift = { x: MEDIUM, y: -SMALL };
    const { bed, asked } = asking(shift);
    const at = { x: bed.state.view.x + bed.state.view.w, y: bed.state.view.y };
    const e = bed.put(walker.body, 'regular', at);
    expect(asked).toEqual([{ pos: at, radius: bodyDef(bed.data, walker.body, 'regular').radius }]);
    expect(e.pos).toEqual({ x: at.x + shift.x, y: at.y + shift.y });
    expect(e.prev).toEqual(e.pos);
    const sent = bed.events.find((x) => x.type === 'enemySpawned' && x.id === e.id);
    expect(sent && sent.type === 'enemySpawned' ? sent.pos : null).toEqual(e.pos);
  });

  it('a body that flies is left where it was asked, and the field is not asked', () => {
    const { bed, asked } = asking({ x: MEDIUM, y: MEDIUM });
    const at = { x: bed.state.view.x + bed.state.view.w, y: bed.state.view.y };
    const e = bed.put(flier, 'regular', at);
    expect(asked).toEqual([]);
    expect(e.pos).toEqual(at);
  });

  it('with a field that has no such word, the body is put where it was asked', () => {
    const bed = makeBed();
    expect(bed.ctx.modules.field.freePlace).toBeUndefined();
    const at = { x: bed.state.view.x + bed.state.view.w, y: bed.state.view.y };
    expect(bed.put(walker.body, 'regular', at).pos).toEqual(at);
  });
});
