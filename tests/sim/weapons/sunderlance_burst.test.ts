// THE LIGHT BURST OF THE SUNDERLANCE SITS AT THE FAR END OF ITS LINE, ON ANY WAY HE RIDES.
// game-plan/BALANCE-weapons.md l.210 (`w_lance_burst_at_evolved` = "where the line leaves the view, or 12.0 L
// (rule): the light burst sits at the far end of the line, clipped to the view edge"); l.219 ("the couched
// thrust pierces a 12.0 L line ... and ends in a light burst of 1.2 L radius for half the couched damage");
// l.125 ("a straight lane on the facing"); game-plan/GAME-PLAN-systems.md l.92 ("Facing is the last direction
// ridden").
// THE FAULT THESE TESTS FOUND (the lead's ruling of Dec 9, 2026, 12:38 AM MT: "a fault by the plan's line"):
// the lane ran from the knight to its end on the way he rides, but the burst (its picture, its beat, the props
// it reaches and its hits) was laid at the end's place along the field's width on the knight's OWN height. So
// it sat at the line's end only where he rode level; riding straight up or down it burst on the knight himself.
// The tests of the level ways were green on that code and the tests of every other way red.
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); the line's end is read from the
// view the bed shows, so the tests hold at any view a ride starts at. Every loop is a count of ticks. No number
// of the game is typed: every length, share and time is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { DataId, Enemy, FieldModule, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { checkRows, forward, ridden, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { Fixture } from '../../../src/sim/contract/index';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'knight_lance';
const r = checkRows(ID).find((x) => x.form === 'evolved')!;
const cooldown = rowSetting('w_lance_cooldown_s', r);
const couchS = rowSetting('w_lance_couch_s', r);
const couchDamage = rowSetting('w_lance_couch_damage', r);
const line = rowSetting('w_lance_couch_length_L', r);
const radius = rowSetting('w_lance_burst_radius_L', r);
const share = rowSetting('w_lance_burst_share', r);
const halfWidth = settingNumber('w_lance_lane_width_L') / 2;

const TURN = 2 * Math.PI;
/** The attacks a ride is watched for: the first, a jab (the couch is not yet full), and two couched thrusts. The test's own count. */
const ATTACKS = 3;
/** The test's own nudge of a body either side of the burst's rim: a share of the burst's radius. No number of the game. */
const HAIR = 1 / 16;

/** The ways he rides, each a share of a full turn from the way a run starts: the test's own, no number of the game. */
const WAYS: { name: string; turn: number }[] = [
  { name: 'ridden level, the way a run starts', turn: 0 },
  { name: 'ridden level, the other way', turn: 1 / 2 },
  { name: 'ridden straight along the height, one way', turn: 1 / 4 },
  { name: 'ridden straight along the height, the other way', turn: 3 / 4 },
  { name: 'ridden aslant', turn: 1 / 12 },
  { name: 'ridden aslant, the other way', turn: 7 / 12 },
];

interface Given { id: number; by: DataId; tick: number }
interface Burst { tick: number; knight: Vec; circles: WeaponShape[]; lanes: WeaponShape[]; beats: Vec[] }

interface Bed {
  fx: WeaponFixture;
  way: Vec;
  /** The props given to the field, with the tick. */
  given: Given[];
  /** Where the knight stood on each tick of the ride. */
  knightAt: Map<number, Vec>;
}

/** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
function fieldOf(given: Given[]): FieldModule {
  return {
    ...stubField,
    hitProp(state, _ctx, id, by) {
      given.push({ id, by, tick: state.clock.tick });
      return true;
    },
  };
}

/** The evolved Lance on a bed, the knight having last ridden a way `turn` of a full turn from the way a run starts. */
function bed(turn: number): Bed {
  const given: Given[] = [];
  const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
  const start = forward(fx);
  const a = Math.atan2(start.y, start.x) + turn * TURN;
  ridden(fx, Math.cos(a), Math.sin(a));
  return { fx, way: forward(fx), given, knightAt: new Map() };
}

/** He rides straight on his way, and every body and every prop of the bed rides with him. */
function ride(fx: Fixture): void {
  const before = { ...fx.state.rider.pos };
  rideStraight(fx);
  const dx = fx.state.rider.pos.x - before.x;
  const dy = fx.state.rider.pos.y - before.y;
  for (const p of fx.state.field.props) {
    p.pos.x += dx;
    p.pos.y += dy;
  }
}

/**
 * How far from the knight the plan ends Sunderlance's line on this bed (l.210, "where the line leaves the view,
 * or 12.0 L"): the row's length, or the way to the edge of the view shown where that is nearer.
 */
function lineEnd(b: Bed): number {
  const v = b.fx.state.view;
  const p = b.fx.state.rider.pos;
  const along = (d: number, mid: number, size: number, from: number) => (d > 0 ? (mid + size / 2 - from) / d : d < 0 ? (mid - size / 2 - from) / d : Infinity);
  return Math.min(line, along(b.way.x, v.x, v.w, p.x), along(b.way.y, v.y, v.h, p.y));
}

/** A place round the knight: `ahead` along his way and `beside` to its side, in L. */
const placed = (b: Bed, ahead: number, beside: number): Vec => ({ x: b.way.x * ahead - b.way.y * beside, y: b.way.y * ahead + b.way.x * beside });

/** A still body at such a place. */
function body(b: Bed, ahead: number, beside: number): Enemy {
  const at = placed(b, ahead, beside);
  return still(b.fx, at.x, at.y);
}

/** A prop of no size at such a place. */
function prop(b: Bed, ahead: number, beside: number): number {
  const at = placed(b, ahead, beside);
  const id = b.fx.state.nextId.prop++;
  const p = b.fx.state.rider.pos;
  b.fx.state.field.props.push({ id, pos: { x: p.x + at.x, y: p.y + at.y }, kind: 'standard', hp: 1, radius: 0 });
  return id;
}

/** The attacks' starts in ticks, and the first tick of a couched thrust's hit window (l.125; the scale of l.79 by the rule's own words). */
function clock(b: Bed): { period: number; firstHit: (start: number) => number } {
  const end = proseNumber('w_lance_couched_end_s');
  const periodS = Math.max(settingNumber('cooldown_min_s'), cooldown / b.fx.state.build.derived.attackRateMult);
  const scale = periodS < end ? periodS / end : 1;
  return { period: b.fx.ctx.ticks(periodS), firstHit: (start) => start + b.fx.ctx.ticks(proseNumber('w_lance_couched_hit_from_s') * scale) };
}

/** The ride of ATTACKS attacks: every tick a burst was shown or said, with what stood on it. */
function ridden3(b: Bed): Burst[] {
  const { period } = clock(b);
  const out: Burst[] = [];
  for (let t = 0; t < period * ATTACKS; t++) {
    run(b.fx, 1, ride);
    b.knightAt.set(t, { ...b.fx.state.rider.pos });
    const shown = b.fx.state.shapes.filter((s) => s.weapon === ID && s.from <= t && t <= s.until);
    const circles = shown.filter((s) => s.shape.kind === 'circle');
    const beats: Vec[] = [];
    for (const e of b.fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === 'burst') beats.push(e.pos);
    if (circles.length > 0 || beats.length > 0) {
      out.push({ tick: t, knight: { ...b.fx.state.rider.pos }, circles, lanes: shown.filter((s) => s.shape.kind === 'capsule' && s.phase === 'live'), beats });
    }
  }
  return out;
}

/** The ticks the two couched thrusts of the ride open their hit windows on: the plan's, by the clock above. */
function couchedHits(b: Bed): number[] {
  const { period, firstHit } = clock(b);
  // The first attack starts on the first tick, before the couch is full: a jab. Every later one finds it full.
  expect(period).toBeGreaterThanOrEqual(b.fx.ctx.ticks(couchS));
  const ticks: number[] = [];
  for (let n = 1; n < ATTACKS; n++) ticks.push(firstHit(n * period));
  return ticks;
}

describe('Sunderlance: the light burst sits at the far end of the line (BALANCE-weapons.md l.210, l.219)', () => {
  it('the premises of the bodies laid below: the burst is wider than the lane, and a hair of it is a length', () => {
    expect(radius * (1 - HAIR)).toBeGreaterThan(halfWidth);
    expect(radius * HAIR).toBeGreaterThan(0);
    expect(share).toBeGreaterThan(0);
  });

  for (const w of WAYS) {
    it(`${w.name}: the burst's picture is a circle of the row's radius round the far end of the lane, once a couched thrust, on the first tick of its hit window`, () => {
      const b = bed(w.turn);
      const far = lineEnd(b);
      const want = couchedHits(b);
      const bursts = ridden3(b).filter((x) => x.circles.length > 0);
      expect(bursts.map((x) => x.tick)).toEqual(want);
      for (const x of bursts) {
        expect(x.circles.length).toBe(1);
        expect(x.lanes.length).toBe(1);
        const circle = x.circles[0]!.shape;
        const lane = x.lanes[0]!.shape;
        if (circle.kind !== 'circle' || lane.kind !== 'capsule') throw new Error('the Lance shows no circle beside its lane');
        // The lane ends where the plan ends the line, on the way he rides.
        expect(lane.x1 - x.knight.x).toBeCloseTo(b.way.x * far);
        expect(lane.y1 - x.knight.y).toBeCloseTo(b.way.y * far);
        // And the burst sits there.
        expect(circle.x).toBeCloseTo(lane.x1);
        expect(circle.y).toBeCloseTo(lane.y1);
        expect(circle.r).toBeCloseTo(radius);
      }
    });

    it(`${w.name}: the beat \`burst\` is said at the far end of the line, once a couched thrust`, () => {
      const b = bed(w.turn);
      const far = lineEnd(b);
      const want = couchedHits(b);
      const said = ridden3(b).filter((x) => x.beats.length > 0);
      expect(said.map((x) => x.tick)).toEqual(want);
      for (const x of said) {
        expect(x.beats.length).toBe(1);
        expect(x.beats[0]!.x - x.knight.x).toBeCloseTo(b.way.x * far);
        expect(x.beats[0]!.y - x.knight.y).toBeCloseTo(b.way.y * far);
      }
    });

    it(`${w.name}: a body beside the line's end, inside the burst and off the lane, takes the burst's share of the couched damage once a thrust, an area hit from the line's end; one a hair outside it takes nothing, and one as far beside the knight himself takes nothing`, () => {
      const b = bed(w.turn);
      const far = lineEnd(b);
      const inside = body(b, far, radius * (1 - HAIR));
      const outside = body(b, far, radius * (1 + HAIR));
      const byKnight = body(b, 0, radius * (1 - HAIR));
      const want = couchedHits(b);
      ridden3(b);
      const hitsOf = (e: Enemy) => b.fx.hits.filter((h) => h.enemyId === e.id);
      expect(hitsOf(inside).map((h) => h.tick)).toEqual(want);
      for (const h of hitsOf(inside)) {
        expect(h.amount).toBeCloseTo(couchDamage * share);
        // For a guard (knight_lance.ts, the PICK at the burst's hit): an area hit from the burst's own centre.
        expect(h.kind).toBe('area');
        const knight = b.knightAt.get(h.tick)!;
        expect(h.from!.x - knight.x).toBeCloseTo(b.way.x * far);
        expect(h.from!.y - knight.y).toBeCloseTo(b.way.y * far);
      }
      expect(hitsOf(outside)).toEqual([]);
      expect(hitsOf(byKnight)).toEqual([]);
    });

    it(`${w.name}: a prop beside the line's end, inside the burst and off the lane, is given to the field by the Lance on the burst's tick; one as far beside the knight himself is never given`, () => {
      const b = bed(w.turn);
      const far = lineEnd(b);
      const inside = prop(b, far, radius * (1 - HAIR));
      const byKnight = prop(b, 0, radius * (1 - HAIR));
      const want = couchedHits(b);
      ridden3(b);
      expect(b.given.filter((g) => g.id === inside).map((g) => g.tick)).toEqual(want);
      for (const g of b.given) expect(g.by).toBe(ID);
      expect(b.given.filter((g) => g.id === byKnight)).toEqual([]);
    });
  }
});
