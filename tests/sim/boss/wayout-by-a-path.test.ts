// ROW O3090 (the keeper's, by the lead's pm259 of Dec 11, 2026; the cure is the boss builder's): THE WAY OUT IS
// BY A PATH. A test alone; no line of src.
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.144): "The way-out check (lead ruling LR29), run once at the moment
// the tell locks: the knight, at the no-upgrades riding speed (4.0 L/s in `BALANCE.md`), must be able to reach
// such a place in the tell time less 0.3 s (`boss_reach_margin_s` = 0.3), by a path clear of the ring wall, map
// walls, solid blocks and every mark live then." And game-plan/BALANCE-feel.md l.326: "boss way-out checks
// treat pillars as solid so an attack's only safe gap never hides behind one".
//
// THE CHECK AS IT STANDS (src/sim/boss/index.ts, placeOf and ridesTo, with their PICK above wayOut): a few
// named places, and to each the straight line, or the ride of a knight STEERED STRAIGHT AT THAT PLACE, the
// solid sliding him along its edge. A knight who leans on the long face of a solid and is steered at a place
// behind it is slid along that face by the small part of his stride that lies along it: the ride runs out of
// ticks. The same knight steered first along the face to its end and then at the place, a path of two straight
// legs, is out in time. The check says no way where the plan's path is there; it errs to the player's side
// (the plain attack is told for the card's own).
//
// WHAT IS ASKED. In each scene one prop stands between the knight and the edge of a round mark laid on the
// boss, the giant's Warcry by its numbers. THE PROOF OF A WAY IS A RIDE BY THE GAME'S OWN MOVER: a knight of
// his body's radius, moved a no-upgrades stride a tick by the contract's moveRound among the prop and the
// boss's body, held by the ring's wall, steered at one place after another: at one place alone, or at a place
// beside the prop and then at the place that counts. Where such a ride brings his pivot within
// way_out_clear_L / 2 of a place that counts (boss_safe_gap_L / 2 from the mark, way_out_clear_L / 2 from every
// solid's edge and from the ring's wall: the module's own readings of l.144, taken as they stand), a tick or
// more before the ticks of his reach are out and with the test's spare at every measure of the place, THE
// CHECK SAYS YES. Where the test finds no such ride, nothing is asked: the test's search is no proof that none
// is there. The ride is the proof, to the tick; the search only proposes it.
//   1. The scenes with no prop: the check says yes. Green on main: the scenes are scenes the knight gets out of.
//   2. The check itself (FRAME.wayOut) in a fight just begun, no other body and no other mark in it.
//   3. The giant's own Warcry at its lock in the fight: told, not swapped for the Hook.
// 2 and 3 are RED ON MAIN caf5e0f3 for this cause, MEASURED Dec 11, 2026: in each, 14 of the 456 scenes asked
// (504 scenes) say no, every one with the Long solid across his way, the knight leaning on it or an eighth
// of an L off it; the failure names each scene with the ride that proves its way.
// NO "NO WAY" IS ASKED ANYWHERE (the boss builder's line of 4:52 AM MT): a search of rides is narrower than a
// path, so its finding none says nothing.
//
// No number of the game is typed: each is read by name from the data. The scenes' steps, the search's grid,
// the spare and the time limit are the test's own measures.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, at, bossBody, bossFixture, enter, own, planNumber, rideTo, tick, until } from './helpers';
import { FRAME } from '../../../src/sim/boss/index';
import { proseNumber } from '../../../src/data/index';
import { moveRound, solidCapsule, solidCircle, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { BossFixture } from './helpers';
import type { Solid, Vec } from '../../../src/sim/contract/index';

/** The limit of a test that searches every scene, in ms: a loaded machine's, no number of the game. */
const SWEEP_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: SWEEP_LIMIT_MS });

/** The grid of the search: the step between two places it tries; no number of the game. */
const GRID_L = 1 / 32;
/** The spare of the proof at every measure of the place that counts and of his arrival: two steps of the grid. */
const SPARE_L = GRID_L * 2;
/** The spare of the proof in time: the ride is in so many ticks before the ticks of his reach are out. */
const SPARE_TICKS = 1;
/** The places the search rides at: one of so many of the grid's (a ride is many steps). */
const THIN = 4;
/** A place beside a solid: his body clear of it by one step of the grid and less than so many. */
const BESIDE_STEPS = 3;
/** The scenes' own grid: the knight's places from the boss's body to the mark's edge; the prop's turn off his line and its gap from his body. */
const RIDER_STEPS = 12;
const TURNS = [0, 1, -1, 2, -2, 3, -3] as const;
const TURN_STEP = 1 / 8;
const SIDE_STEP_L = 1 / 4;
const GAPS = [0, 1] as const;
const GAP_STEP_L = 1 / 8;
/** The arithmetic's own width: a body that leans on a solid stands in it by less than this. */
const EDGE_L = NEAR * NEAR;
/** An id of the test for the boss's body as a solid of the ride: no solid of a scene has it. */
const BODY_ID = -1;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function ringOf(f: BossFixture): { x: number; y: number; r: number } {
  return f.state.boss!.ring!;
}

type Kind = 'small' | 'medium' | 'long across';
const KINDS: readonly Kind[] = ['small', 'medium', 'long across'];

/** Half the prop's depth on the line from the knight: its radius, or half the Long solid's depth. */
function halfDepth(f: BossFixture, kind: Kind): number {
  if (kind === 'small') return f.data.number('prop_small_radius_L');
  if (kind === 'medium') return f.data.number('prop_medium_radius_L');
  return proseNumber('prop_long_depth_L') / 2;
}

/**
 * The prop of a scene, its near edge `gap` from the knight's body: a round prop on the line turned off his
 * way out by `turn` steps; the Long solid across his way out, moved `turn` steps to a side.
 */
function prop(f: BossFixture, kind: Kind, riderAt: Vec, turn: number, gap: number): Solid {
  const off = f.data.number('rider_body_radius_L') + halfDepth(f, kind) + gap;
  if (kind === 'long across') {
    return { id: 1, class: 'long', shape: solidCapsule(riderAt.x + off, riderAt.y + turn * SIDE_STEP_L, proseNumber('prop_long_length_L'), proseNumber('prop_long_depth_L'), Math.PI / 2) };
  }
  const c = at(riderAt, turn * TURN_STEP, off);
  return kind === 'small'
    ? { id: 1, class: 'small', shape: solidCircle(c.x, c.y, f.data.number('prop_small_radius_L')) }
    : { id: 1, class: 'medium', shape: solidCircle(c.x, c.y, f.data.number('prop_medium_radius_L')) };
}

/** The solids of the ride: the props of the state's list and the boss's own body, a round solid (the module's own list, placeOf). */
function standing(f: BossFixture): Solid[] {
  const b = bossBody(f);
  return [...solidsOf(f.state), { id: BODY_ID, class: 'small', shape: solidCircle(b.pos.x, b.pos.y, b.radius) }];
}

/** The clear ground between a body and the nearest solid of a list. */
function clearOf(solids: readonly Solid[], pos: Vec, radius: number): number {
  return Math.min(Infinity, ...solids.map((s) => solidGap(s.shape, pos.x, pos.y, radius)));
}

/** True when the straight line between two places is clear of every solid for a body: a walk along it in half steps of the grid. The search's sieve, no proof. */
function lineClear(solids: readonly Solid[], from: Vec, to: Vec, body: number): boolean {
  const n = Math.max(1, Math.ceil(away(from, to) / (GRID_L / 2)));
  for (let i = 0; i <= n; i++) {
    if (clearOf(solids, { x: from.x + ((to.x - from.x) * i) / n, y: from.y + ((to.y - from.y) * i) / n }, body) < -EDGE_L) return false;
  }
  return true;
}

/** The measures of the check, each by its name in the data (ENEMIES-bosses.md l.144). */
function measures(f: BossFixture, tellS: number): { body: number; half: number; fromDamage: number; stride: number; ticks: number } {
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  const reach = (tellS - f.data.number('boss_reach_margin_s')) * f.data.number('knight_ride_speed_L_s');
  return {
    body: f.data.number('rider_body_radius_L'),
    half: f.data.number('way_out_clear_L') / 2,
    fromDamage: f.data.number('boss_safe_gap_L') / 2,
    stride,
    // The whole strides of his reach, as the module counts the ride (placeOf).
    ticks: Math.floor(reach / stride),
  };
}

/**
 * THE PROOF: the ticks a knight takes to bring his pivot within `near` of the last place, steered at one place
 * after another, moved by the game's own mover among the solids and held by the ring's wall; null where he is
 * not there in `most` ticks. He turns to the next place on the tick he stands on the one before it.
 */
function ride(f: BossFixture, solids: readonly Solid[], from: Vec, legs: readonly Vec[], near: number, most: number): number | null {
  const ring = ringOf(f);
  const body = f.data.number('rider_body_radius_L');
  const stride = f.data.number('knight_ride_speed_L_s') / f.data.stepHz;
  let p = { ...from };
  let leg = 0;
  for (let i = 0; ; i++) {
    while (leg < legs.length - 1 && away(p, legs[leg]!) <= NEAR) leg += 1;
    const to = legs[leg]!;
    const d = away(p, to);
    if (leg === legs.length - 1 && d <= near) return i;
    if (i >= most || d === 0) return null;
    const step = Math.min(stride, d);
    const next = moveRound(solids, p.x, p.y, body, ((to.x - p.x) / d) * step, ((to.y - p.y) / d) * step);
    const out = away(next, ring);
    if (out > ring.r - body) {
      next.x = ring.x + ((next.x - ring.x) / out) * (ring.r - body);
      next.y = ring.y + ((next.y - ring.y) / out) * (ring.r - body);
    }
    p = next;
  }
}

/** A way the test proved: the places he is steered at, and the ticks of the ride. */
type Way = { legs: Vec[]; ticks: number };

/**
 * A way out of a round mark for a knight, proved by a ride with the test's spare, or null where the search
 * proposes none that the ride proves. The places that count stand on the grid round him; the ride is tried
 * steered at one place alone, the nearest first, and then by the shortest two straight legs round a solid.
 */
function provedWay(f: BossFixture, from: Vec, tellS: number, mark: { x: number; y: number; r: number }): Way | null {
  const ring = ringOf(f);
  const m = measures(f, tellS);
  const solids = standing(f);
  const most = m.ticks - SPARE_TICKS;
  const near = m.half - SPARE_L;
  const can = most * m.stride;
  const span = Math.ceil((can + m.half) / GRID_L);
  const places: Vec[] = [];
  const beside: Vec[] = [];
  for (let i = -span; i <= span; i++) {
    for (let k = -span; k <= span; k++) {
      const p = { x: from.x + i * GRID_L, y: from.y + k * GRID_L };
      if (away(p, from) - near > can) continue;
      const gap = clearOf(solids, p, m.body);
      if (gap >= GRID_L && gap < BESIDE_STEPS * GRID_L && away(p, ring) <= ring.r - m.body) beside.push(p);
      // A place that counts, with the spare: on the floor, clear of the mark, the disk clear of every solid.
      if (away(p, ring) > ring.r - m.half - SPARE_L) continue;
      if (away(p, mark) < mark.r + m.fromDamage + SPARE_L) continue;
      if (clearOf(solids, p, 0) < m.half + SPARE_L) continue;
      places.push(p);
    }
  }
  places.sort((a, b) => away(a, from) - away(b, from));
  // Steered at one place alone.
  for (let i = 0; i < places.length; i += THIN) {
    const ticks = ride(f, solids, from, [places[i]!], near, most);
    if (ticks !== null) return { legs: [places[i]!], ticks };
  }
  // Two straight legs: to a place beside a solid, and on to a place that counts.
  let best: { legs: Vec[]; length: number } | null = null;
  for (const w of beside) {
    const first = away(from, w);
    if (first > can) continue;
    let open: boolean | null = null;
    for (const s of places) {
      const length = first + away(w, s) - near;
      if (length > can || (best !== null && length >= best.length)) continue;
      if (open === null) open = lineClear(solids, from, w, m.body);
      if (!open) break;
      if (lineClear(solids, w, s, m.body)) best = { legs: [w, s], length };
    }
  }
  if (best === null) return null;
  const ticks = ride(f, solids, from, best.legs, near, most);
  return ticks === null ? null : { legs: best.legs, ticks };
}

const told2 = (p: Vec): string => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`;

/** What a sweep of the scenes found. */
type Found = {
  /** The scenes tried: his body in no solid. */
  scenes: number;
  /** The scenes with a way proved by a ride: the check is asked a yes. */
  asked: number;
  /** Of them, the scenes whose proof is a ride of two legs. */
  byTwoLegs: number;
  /** The scenes asked where the check said no, each in words. */
  wrong: string[];
};

/**
 * Every scene with a prop: where a ride proves a way out of the mark, `says` is asked a yes. `fresh` gives the
 * state of a scene anew; `says` is the check under test, on the scene as it stands.
 */
function sweep(f: BossFixture, tellS: number, radius: number, fresh: () => void, says: (riderAt: Vec) => boolean): Found {
  const m = measures(f, tellS);
  const found: Found = { scenes: 0, asked: 0, byTwoLegs: 0, wrong: [] };
  for (let i = 1; i <= RIDER_STEPS; i++) {
    for (const kind of KINDS) {
      for (const turn of TURNS) {
        for (const gap of GAPS) {
          fresh();
          const mark = { x: bossBody(f).pos.x, y: bossBody(f).pos.y, r: radius };
          const riderAt = riderOf(f, mark, i);
          const solid = prop(f, kind, riderAt, turn, gap * GAP_STEP_L);
          // A scene of the game: his body is in no solid (he may lean on the prop), the boss's among them.
          if (solidGap(solid.shape, riderAt.x, riderAt.y, m.body) < -EDGE_L) continue;
          f.state.field.solids = [solid];
          expect(away(riderAt, mark) - bossBody(f).radius - m.body, `rider ${i}: clear of the boss's body`).toBeGreaterThan(NEAR);
          found.scenes += 1;
          const way = provedWay(f, riderAt, tellS, mark);
          if (way === null) continue;
          found.asked += 1;
          if (way.legs.length > 1) found.byTwoLegs += 1;
          if (!says(riderAt)) {
            found.wrong.push(`rider ${i} of ${RIDER_STEPS} at ${told2(riderAt)}, a ${kind} prop, turn ${turn}, gap ${gap}: out in ${way.ticks} ticks of ${m.ticks} by ${way.legs.map(told2).join(' and on to ')}`);
          }
        }
      }
    }
  }
  return found;
}

/** The knight of a scene: on the line out of the boss at angle 0, between the edge of the boss's body and the mark's edge. */
function riderOf(f: BossFixture, mark: { x: number; y: number; r: number }, i: number): Vec {
  const nearest = bossBody(f).radius + f.data.number('rider_body_radius_L');
  return at(mark, 0, nearest + ((mark.r - nearest) * i) / (RIDER_STEPS + 1));
}

/** A fight of the giant just begun, the boss at the middle of its ring: no hazard and no other body in it. */
function begun(): BossFixture {
  const f = bossFixture();
  const b = enter(f, 0);
  const ring = ringOf(f);
  b.pos = { x: ring.x, y: ring.y };
  b.prev = { x: ring.x, y: ring.y };
  expect(f.state.hazards).toEqual([]);
  expect(f.state.enemies.length).toBe(1);
  return f;
}

/** The giant on the last tick of the rest before the Warcry of its second loop (plain tells), at the middle of its ring. */
function giantBeforeCry(): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  until(f, () => own(f).loop === 1 && own(f).phase === 'rest' && own(f).step === 1, 'the rest before the Warcry');
  until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
  const b = bossBody(f);
  const ring = ringOf(f);
  b.pos = { x: ring.x, y: ring.y };
  b.prev = { x: ring.x, y: ring.y };
  return f;
}

describe('the way out is by a path (ENEMIES-bosses.md l.144; row O3090)', () => {
  it('with no prop the check says yes in every scene: the knight of each scene gets out of the mark in the open ring', () => {
    const f = begun();
    const fight = f.state.boss!;
    const radius = planNumber('giant.warcry.radius_L');
    const tellS = planNumber('giant.warcry.tell_s');
    const mark = { x: bossBody(f).pos.x, y: bossBody(f).pos.y, r: radius };
    for (let i = 1; i <= RIDER_STEPS; i++) {
      const riderAt = riderOf(f, mark, i);
      rideTo(f, riderAt);
      expect(provedWay(f, riderAt, tellS, mark), `rider ${i}: a ride out`).not.toBeNull();
      expect(FRAME.wayOut(f.state, f.ctx, fight, riderAt, tellS, [{ kind: 'circle', ...mark }]), `rider ${i}`).toBe(true);
    }
  });

  it('the check itself, a round mark on the boss and one prop in his way: where a ride of the game\'s own mover brings him to a place that counts with a tick to spare, steered at one place or at two in turn, the check says yes', () => {
    const f = begun();
    const radius = planNumber('giant.warcry.radius_L');
    const tellS = planNumber('giant.warcry.tell_s');
    const snap = structuredClone(f.state);
    const found = sweep(f, tellS, radius, () => { f.state = structuredClone(snap); }, (riderAt) => {
      rideTo(f, riderAt);
      rideTo(f, riderAt);
      const b = bossBody(f);
      return FRAME.wayOut(f.state, f.ctx, f.state.boss!, riderAt, tellS, [{ kind: 'circle', x: b.pos.x, y: b.pos.y, r: radius }]);
    });
    // The sweep asked something, and of a way round a solid that no single steer rides.
    expect(found.scenes).toBeGreaterThan(0);
    expect(found.asked).toBeGreaterThan(0);
    expect(found.byTwoLegs).toBeGreaterThan(0);
    expect(found.wrong, `${found.wrong.length} of ${found.asked} scenes with a way proved by a ride (${found.scenes} scenes)`).toEqual([]);
  });

  it("the giant's Warcry at its lock in the fight, one prop in his way: where such a ride is there, the cry is told and not swapped for the Hook", () => {
    const f = giantBeforeCry();
    // No mark is live or to come at the lock: every hazard of the fight so far is spent.
    expect(f.state.hazards.filter((h) => h.phase !== 'spent')).toEqual([]);
    const radius = planNumber('giant.warcry.radius_L');
    const tellS = planNumber('giant.warcry.tell_s');
    const snap = structuredClone(f.state);
    const found = sweep(f, tellS, radius, () => { f.state = structuredClone(snap); }, (riderAt) => {
      rideTo(f, riderAt);
      rideTo(f, riderAt);
      // The tick the next attack of the loop is tried on.
      tick(f);
      expect(own(f).phase).toBe('tell');
      return own(f).attack === 'warcry';
    });
    expect(found.scenes).toBeGreaterThan(0);
    expect(found.asked).toBeGreaterThan(0);
    expect(found.byTwoLegs).toBeGreaterThan(0);
    expect(found.wrong, `${found.wrong.length} of ${found.asked} scenes with a way proved by a ride (${found.scenes} scenes)`).toEqual([]);
  });
});
