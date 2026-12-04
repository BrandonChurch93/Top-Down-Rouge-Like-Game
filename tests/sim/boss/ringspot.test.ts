/**
 * The boss's own body as a block of the way out, and the ring's slide off the solid props at its lock.
 *
 * (a) The lead's ruling of Dec 3, 2026, 12:13 AM MT on ENEMIES-bosses.md l.144: a way out is one the player
 *     can SEE and can REACH; a place inside the boss is neither. No place counts within way_out_clear_L / 2 of
 *     the boss's edge and no path runs through its body.
 * (b) The lead's pick of the same mail, put to the manager: no pocket at a ring's wall. At the lock the ring
 *     slides, as l.78 has it slide off a wall or solid edge of the map, the shortest way to a spot where its
 *     wall crosses no prop and no prop stands inside nearer the wall than way_out_clear_L, the knight kept
 *     boss_arena_slide_keep_inside_L inside; the props stay (LR71).
 *
 * Every width is read by name from the data. The one place typed here is no number of the game: it is the
 * place of a ride that was measured (seed 20261202, the kiter, the giant's fight), named by the lead.
 */
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, bossBody, bossFixture, enter, events, hookMeasure, own, rideTo, tick, until, warn } from './helpers';
import { RING_SLIDES_OFF_PROPS, ringSpot } from '../../../src/sim/boss/index';
import { levels, proseNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { LevelId, Solid, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The data, read by name. */
const DATA = bossFixture().data;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function small(c: Vec, id = 1): Solid {
  return { id, class: 'small', shape: solidCircle(c.x, c.y, DATA.number('prop_small_radius_L')) };
}

function medium(c: Vec, id = 1): Solid {
  return { id, class: 'medium', shape: solidCircle(c.x, c.y, DATA.number('prop_medium_radius_L')) };
}

function long(c: Vec, angle: number, id = 1): Solid {
  return { id, class: 'long', shape: solidCapsule(c.x, c.y, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), angle) };
}

/** The widths of the slide, by name. */
function widths(f: BossFixture): { r: number; clear: number; keep: number } {
  return { r: f.data.number('boss_arena_radius_L'), clear: f.data.number('way_out_clear_L'), keep: f.data.number('boss_arena_slide_keep_inside_L') };
}

/** How fine the test looks at a prop's edge: a width of the test, far under any width of the game it tells apart. */
const FINE = 1 / 100;

/**
 * The test's own count of the props that make a pocket at the wall of a ring, by sight of the prop's edge: it
 * walks the edge of each prop along rays from a place inside it and asks how far from the ring's middle the
 * edge runs. A prop wholly outside the wall makes none; a prop wholly inside and `clear` from the wall makes
 * none; any other makes one.
 */
function pockets(solids: readonly Solid[], c: Vec, r: number, clear: number): number {
  let count = 0;
  for (const s of solids) {
    let nearest = Infinity;
    let farthest = 0;
    for (const p of edgeOf(s)) {
      const d = away(p, c);
      nearest = Math.min(nearest, d);
      farthest = Math.max(farthest, d);
    }
    if (solidGap(s.shape, c.x, c.y) <= 0) nearest = 0;
    if (nearest >= r - FINE) continue;
    if (farthest <= r - clear + FINE) continue;
    count += 1;
  }
  return count;
}

/** The points of a prop's edge, found once: along each ray from its middle, where the gap to it turns from none to some. */
const EDGES = new Map<Solid, Vec[]>();
function edgeOf(s: Solid): Vec[] {
  return EDGES.get(s)!;
}
function put(make: (c: Vec) => Solid, c: Vec): Solid {
  const s = make(c);
  const AROUND = 360;
  const points: Vec[] = [];
  for (let k = 0; k < AROUND; k++) {
    const a = (k * 2 * Math.PI) / AROUND;
    let lo = 0;
    let hi = proseNumber('prop_long_length_L');
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      if (solidGap(s.shape, c.x + Math.cos(a) * m, c.y + Math.sin(a) * m) > 0) hi = m;
      else lo = m;
    }
    points.push({ x: c.x + Math.cos(a) * lo, y: c.y + Math.sin(a) * lo });
  }
  EDGES.set(s, points);
  return s;
}

/** Every spot of a lattice round the knight within the slide's reach. */
function reachSpots(knight: Vec, reach: number, step: number): Vec[] {
  const out: Vec[] = [];
  const n = Math.ceil(reach / step);
  for (let i = -n; i <= n; i++) {
    for (let k = -n; k <= n; k++) {
      const p = { x: knight.x + i * step, y: knight.y + k * step };
      if (away(p, knight) <= reach) out.push(p);
    }
  }
  return out;
}

describe("the ring's slide off the solid props at its lock (ENEMIES-bosses.md l.78, l.165; LR71; the lead's pick of Dec 3, 2026, 12:13 AM MT)", () => {
  // The switch is on since t22 (addendum 007, rule 2). The tests that ask for the slide in a fight run only
  // with the switch on; with it off the one below runs in their place. The tests of ringSpot itself run either way.
  const slides = it.runIf(RING_SLIDES_OFF_PROPS);
  const stays = it.runIf(!RING_SLIDES_OFF_PROPS);

  it('the slide stands behind one named switch of the module', () => {
    expect(typeof RING_SLIDES_OFF_PROPS).toBe('boolean');
  });

  stays('with the switch off, in the fight the ring locks round the knight where he is, a prop at its wall or not, and nothing is moved', () => {
    for (const fight of [0, 1]) {
      for (let k = 0; k < 8; k++) {
        const f = bossFixture();
        const { r, clear, keep } = widths(f);
        warn(f, fight);
        const knight = { ...f.state.rider.pos };
        const solids = [put(medium, at(knight, (k * Math.PI) / 4, r))];
        f.state.field.solids = solids;
        const before = JSON.stringify(solids);
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
        const ring = f.state.boss!.ring!;
        // The spot the slide would take is another one: the test bites when the switch is on.
        expect(away(ringSpot(solids, knight, r, clear, keep), knight)).toBeGreaterThan(0);
        expect({ x: ring.x, y: ring.y }).toEqual(knight);
        expect(f.state.rider.pos).toEqual(knight);
        expect(JSON.stringify(f.state.field.solids)).toBe(before);
        expect(ring.locked).toBe(true);
        expect(events(f, 'ringLocked').length).toBe(1);
      }
    }
  });

  it('with no prop, with a prop wholly outside the wall, and with a prop inside way_out_clear_L or more from the wall, the ring locks round the knight where he is', () => {
    const f = bossFixture();
    const { r, clear, keep } = widths(f);
    const knight = { x: r / 3, y: -r / 5 };
    expect(ringSpot([], knight, r, clear, keep)).toEqual(knight);
    for (const make of [small, medium, (c: Vec) => long(c, Math.PI / 3)]) {
      const reachOf = proseNumber('prop_long_length_L');
      const outside = put(make, at(knight, 1, r + reachOf));
      const inside = put(make, at(knight, 2, r - clear - reachOf));
      expect(pockets([outside, inside], knight, r, clear)).toBe(0);
      expect(ringSpot([outside, inside], knight, r, clear, keep)).toEqual(knight);
    }
  });

  it('a prop the wall would cross, or one inside nearer the wall than way_out_clear_L, slides the ring to the nearest spot with no such prop; the knight is boss_arena_slide_keep_inside_L or more inside its wall', () => {
    const f = bossFixture();
    const { r, clear, keep } = widths(f);
    const knight = { x: -r / 2, y: r / 7 };
    const STEP = 1 / 10;
    let slides = 0;
    for (const make of [small, medium, (c: Vec) => long(c, 0), (c: Vec) => long(c, Math.PI / 2), (c: Vec) => long(c, Math.PI / 5)]) {
      // The prop on the wall, a body inside it, half the clear width inside it: at eight bearings.
      for (const off of [0, f.data.number('rider_body_radius_L') * 2 + proseNumber('prop_long_depth_L') / 2, clear / 2 + DATA.number('prop_small_radius_L')]) {
        for (let k = 0; k < 8; k++) {
          const solids = [put(make, at(knight, (k * Math.PI) / 4 + 1 / 10, r - off))];
          if (pockets(solids, knight, r, clear) === 0) continue;
          const spot = ringSpot(solids, knight, r, clear, keep);
          const slid = away(spot, knight);
          slides += 1;
          expect(slid).toBeGreaterThan(0);
          expect(slid).toBeLessThanOrEqual(r - keep + NEAR);
          // A hair past the spot found, on the slide's own line, the ring holds no pocket.
          const past = at(spot, Math.atan2(spot.y - knight.y, spot.x - knight.x), FINE);
          expect(Math.min(pockets(solids, spot, r, clear), pockets(solids, past, r, clear))).toBe(0);
          // No spot of a lattice round the knight nearer than the slide by a lattice step holds none.
          for (const p of reachSpots(knight, slid - 2 * STEP, STEP)) expect(pockets(solids, p, r, clear)).toBeGreaterThan(0);
        }
      }
    }
    expect(slides).toBeGreaterThan(60);
  });

  it('with two props it slides to the nearest spot clear of both, not to a spot that clears the one and pockets the other', () => {
    const f = bossFixture();
    const { r, clear, keep } = widths(f);
    const knight = { x: 0, y: 0 };
    const STEP = 1 / 10;
    // The second prop on the wall of the spot the first alone slides the ring to.
    const first = put(medium, at(knight, 0, r));
    const alone = ringSpot([first], knight, r, clear, keep);
    expect(away(alone, knight)).toBeGreaterThan(0);
    const solids = [first, put((c) => small(c, 2), at(alone, 2, r))];
    expect(pockets(solids, alone, r, clear)).toBe(1);
    const spot = ringSpot(solids, knight, r, clear, keep);
    const slid = away(spot, knight);
    const past = at(spot, Math.atan2(spot.y - knight.y, spot.x - knight.x), FINE);
    expect(Math.min(pockets(solids, spot, r, clear), pockets(solids, past, r, clear))).toBe(0);
    expect(slid).toBeLessThanOrEqual(r - keep + NEAR);
    for (const p of reachSpots(knight, slid - 2 * STEP, STEP)) expect(pockets(solids, p, r, clear)).toBeGreaterThan(0);
    // The one prop alone asks a shorter slide: the second moved the spot.
    expect(away(alone, knight)).toBeLessThan(slid);
  });

  it('where no spot in reach is free of them it takes a spot with the fewest such props, in reach, and ends; no spot of a lattice in reach holds fewer', () => {
    const f = bossFixture();
    const { r, clear, keep } = widths(f);
    const knight = { x: r, y: -r };
    // A fence no field would lay: props round the knight on a ring's wall, a prop's width apart.
    const solids: Solid[] = [];
    const AROUND = Math.floor((2 * Math.PI * r) / (4 * DATA.number('prop_small_radius_L')));
    for (let k = 0; k < AROUND; k++) solids.push(put((c) => small(c, k + 1), at(knight, (k * 2 * Math.PI) / AROUND, r - (k % 3) * clear)));
    const STEP = 1 / 4;
    const lattice = reachSpots(knight, r - keep, STEP).map((p) => pockets(solids, p, r, clear));
    expect(Math.min(...lattice)).toBeGreaterThan(0);
    const spot = ringSpot(solids, knight, r, clear, keep);
    expect(away(spot, knight)).toBeLessThanOrEqual(r - keep + NEAR);
    const past = at(spot, Math.atan2(spot.y - knight.y, spot.x - knight.x), FINE);
    const got = Math.min(pockets(solids, spot, r, clear), pockets(solids, past, r, clear), pockets(solids, at(spot, Math.atan2(spot.y - knight.y, spot.x - knight.x), -FINE), r, clear));
    expect(got).toBeLessThanOrEqual(Math.min(...lattice));
    expect(got).toBeLessThan(pockets(solids, knight, r, clear));
  });

  slides('in the fight: the ring locks at the spot, the knight and the props stay where they are, the boss enters inside the wall boss_entry_min_L or more from the knight on its marker\'s side', () => {
    for (const fight of [0, 1]) {
      for (let k = 0; k < 8; k++) {
        const f = bossFixture();
        const { r, clear, keep } = widths(f);
        warn(f, fight);
        const knight = { ...f.state.rider.pos };
        const solids = [put(medium, at(knight, (k * Math.PI) / 4, r))];
        f.state.field.solids = solids;
        const before = JSON.stringify(solids);
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
        const ring = f.state.boss!.ring!;
        const b = bossBody(f);
        expect(f.state.rider.pos).toEqual(knight);
        expect(JSON.stringify(f.state.field.solids)).toBe(before);
        expect({ x: ring.x, y: ring.y }).toEqual(ringSpot(solids, knight, r, clear, keep));
        expect(away(ring, knight)).toBeGreaterThan(0);
        expect(away(ring, knight)).toBeLessThanOrEqual(r - keep + NEAR);
        expect(ring.locked).toBe(true);
        expect(events(f, 'ringLocked').length).toBe(1);
        expect(away(b.pos, ring)).toBeLessThanOrEqual(r - b.radius + NEAR);
        expect(away(b.pos, knight)).toBeGreaterThanOrEqual(f.data.number('boss_entry_min_L'));
        expect((b.pos.x - ring.x) * own(f).side).toBeGreaterThan(0);
      }
    }
  });

  slides("the props it slides off are the field's own of the place where the field gives them: asked round the knight as far as a wall in the slide's reach could meet one", () => {
    const f = bossFixture();
    const { r, clear, keep } = widths(f);
    const asked: { pos: Vec; reach: number }[] = [];
    let solids: Solid[] = [];
    f.ctx.modules.field.solidsNear = (_state, _ctx, pos, reach) => {
      asked.push({ pos: { ...pos }, reach });
      return solids;
    };
    warn(f, 0);
    const knight = { ...f.state.rider.pos };
    solids = [put(medium, at(knight, 1, r))];
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    const ring = f.state.boss!.ring!;
    expect(f.state.field.solids ?? []).toEqual([]);
    // Asked on every tick of the warning (the would-be spot, addendum 007 rule 6), each time round the knight.
    expect(asked.length).toBe(f.ctx.ticks(f.data.number('boss_warning_s')) + 1);
    for (const a of asked) expect(a).toEqual({ pos: knight, reach: 2 * r - keep });
    expect({ x: ring.x, y: ring.y }).toEqual(ringSpot(solids, knight, r, clear, keep));
    expect(away(ring, knight)).toBeGreaterThan(0);
  });
});

describe("the boss's own body blocks the way out (ENEMIES-bosses.md l.144, l.145; the lead's ruling of Dec 3, 2026, 12:13 AM MT)", () => {
  /** The giant on the last tick of the rest before a Hook of its second loop (plain tells). */
  function giantBeforeHook(): BossFixture {
    const f = bossFixture();
    enter(f, 0);
    until(f, () => own(f).loop === 1 && own(f).phase === 'rest' && own(f).step === 0, 'the rest before the second Hook');
    until(f, () => own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
    return f;
  }

  function lock(f: BossFixture, bossAt: Vec, riderAt: Vec): void {
    const b = bossBody(f);
    b.pos = { ...bossAt };
    b.prev = { ...bossAt };
    rideTo(f, riderAt);
    rideTo(f, riderAt);
    tick(f);
  }

  // The place measured on the ride of seed 20261202 (the kiter), at the giant's Hook of tick 20596: the ring's
  // middle, the knight on its wall beside Long solid 1992, the giant in the mouth of the slot between them.
  const RING = { x: -148.099, y: -237.626 };
  const KNIGHT = { x: -142.606, y: -236.347 };
  const GIANT = { x: -142.757, y: -238.401 };
  const SOLID = { x: -143.50832812767305, y: -236.86200658677961, alongX: 0.060923169828466545, alongY: 0.7976768564889243 };

  function measured(f: BossFixture): Solid {
    const ring = f.state.boss!.ring!;
    ring.x = RING.x;
    ring.y = RING.y;
    const solid: Solid = { id: 1992, class: 'long', shape: solidCapsule(SOLID.x, SOLID.y, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), Math.atan2(SOLID.alongY, SOLID.alongX)) };
    f.state.field.solids = [solid];
    return solid;
  }

  it('the measured wedge: the knight on the wall beside a Long solid, the giant in the mouth of the slot, in its Hook\'s range: the Hook is not told and no mark is laid', () => {
    const f = giantBeforeHook();
    const solid = measured(f);
    const ring = f.state.boss!.ring!;
    const body = f.data.number('rider_body_radius_L');
    const b = bossBody(f);
    // The place is the one measured: the knight at the wall, clear of the solid, the giant in the Hook's range
    // of him and its body against the solid and the wall.
    expect(away(KNIGHT, ring)).toBeCloseTo(ring.r - body, 2);
    expect(solidGap(solid.shape, KNIGHT.x, KNIGHT.y, body)).toBeGreaterThanOrEqual(0);
    expect(away(GIANT, KNIGHT)).toBeLessThan(hookMeasure('When', 'L'));
    expect(solidGap(solid.shape, GIANT.x, GIANT.y, b.radius)).toBeLessThan(f.data.number('way_out_clear_L') / 2);
    expect(ring.r - away(GIANT, ring) - b.radius).toBeLessThan(f.data.number('way_out_clear_L') / 2);
    const marks = f.state.hazards.length;
    lock(f, GIANT, KNIGHT);
    expect(own(f).phase).not.toBe('tell');
    expect(own(f).phase).toBe('approach');
    expect(f.state.hazards.length).toBe(marks);
    // Through the whole slot the giant holds the mouth and the knight the wall: no Hook is told.
    const slot = f.ctx.ticks(hookMeasure('Tell', 's')) + f.ctx.ticks(hookMeasure('Strike', 's')) + f.ctx.ticks(hookMeasure('Recovery', 's'));
    for (let i = 0; i < slot; i++) {
      b.pos = { ...GIANT };
      b.prev = { ...GIANT };
      rideTo(f, KNIGHT);
      tick(f);
      expect(own(f).phase).not.toBe('tell');
      expect(own(f).phase).not.toBe('strike');
    }
    expect(f.state.hazards.length).toBe(marks);
  });

  it('the same wall and the same solid with the giant out of the mouth, the same distance off on the open side: the Hook is told', () => {
    const toMiddle = Math.atan2(RING.y - KNIGHT.y, RING.x - KNIGHT.x);
    // The two places square to the way to the ring's middle: the one is the mouth's side, the other the open side.
    let told = 0;
    for (const turn of [-1, 1]) {
      const g = giantBeforeHook();
      measured(g);
      lock(g, at(KNIGHT, toMiddle + turn * (Math.PI / 2), away(GIANT, KNIGHT)), KNIGHT);
      if (own(g).phase === 'tell' && own(g).attack === 'hook') told += 1;
    }
    expect(told).toBe(1);
  });

  it('on open floor a knight against the giant\'s body is told the Hook: the block is the body, not the ground round it', () => {
    const f = giantBeforeHook();
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    lock(f, { x: ring.x, y: ring.y }, at(ring, 1, b.radius + f.data.number('rider_body_radius_L')));
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('hook');
  });
});

// O245 (addendum 009, rule 1; my report's lines were STATED, not run): the slide is never taken by a lord's
// ring. The slide is `lockSpot`, called by this frame's warning and move alone; a lord's row is no fight of
// this frame, so its warning stops before a ring is laid. Where a lord's ring locks is the lords' own
// (tests/sim/boss/lords/clear.test.ts, "the ring locks at the rider's point; nothing slid it").
describe('the slide is never taken by a lord\'s ring (addendum 009, rule 1)', () => {
  const LORDS: { level: LevelId; fight: number }[] = [];
  for (const land of levels) for (const lv of land.levels) lv.fights.forEach((x, fight) => {
    if (x.lord === true) LORDS.push({ level: `LA${land.number}.${lv.level}` as LevelId, fight });
  });

  it('the data holds a lord in every land', () => {
    expect(LORDS).toHaveLength(levels.length);
  });

  it('this frame\'s warning of a lord\'s row stops before a ring is laid: no fight, no ring, no warning said, a prop at the knight or none', () => {
    for (const row of LORDS) {
      for (const prop of [false, true]) {
        const f = bossFixture({ level: row.level });
        // A prop that would slide a middle boss's ring: its edge on the knight's place.
        if (prop) f.state.field.solids = [small({ x: f.state.rider.pos.x + DATA.number('prop_small_radius_L'), y: f.state.rider.pos.y })];
        expect(() => warn(f, row.fight), row.level).toThrow(`of ${row.level} is no fight the boss module holds`);
        expect(f.state.boss).toBeNull();
        expect(events(f, 'bossWarning')).toEqual([]);
        expect(f.state.clock.held).toBe('none');
      }
    }
  });
});
