// THE BENT RIDE OF THE WAY-OUT CHECK (the keeper's row O3090; the lead's ruling of Dec 11, 2026, 4:24 AM MT:
// "A path is any path, so a check that tries straight rides alone is narrower than the plan where only a
// bent ride reaches the place ... RULED: it is a gap").
//
// The plan: game-plan/ENEMIES-bosses.md l.144 ("must be able to reach such a place in the tell time less
// 0.3 s ..., by a path clear of the ring wall, map walls, solid blocks and every mark live then"), l.145 (the
// plain attack where the check finds no way). The contract: src/sim/contract/solids.ts, slideStep ("the body
// glides round and loses none of its speed along the edge"), moveRound ("the knight's `move`").
//
// WHAT WAS WRONG. The check rode the knight straight at a place. A solid in his way slid him by the part
// of his stride along its edge alone, so a ride round a prop was counted slower than a knight steered along
// the prop's edge rides it, and a tell was refused where a way was there in time (the roles' builder's
// probe of Dec 11, 2026, in five scenes of the giant's Warcry).
//
// WHAT IS ASKED.
//   THE PROMISE: a ride of the test's own, steered along the edge of the prop in his way and then straight
//     at the nearest ground clear of the mark, each stride the field's own (moveRound), gets him out in so
//     many ticks. With that reach and a few ticks more, the check finds a way. The reach is the tell's: the
//     test asks a ladder of tells, a tick a rung.
//   THE STRICT SIDE (rule 3: the check "never counts him clear sooner than the game's own movement brings
//     him clear"): every way the check keeps with a turn in it is ridden again by the test: the place counts
//     (clear of the mark by half the safe gap, on the floor, clear of every solid by half the clear disk);
//     the test's own ride round the solid, written in angles, stands at the turn after the turn's ticks; the
//     line from the turn to the place is clear for his body; and the ticks of the turn with the strides of
//     that line are no more than his reach.
//   AS IT WAS: with no solid in his way the way kept has no turn in it, and is found on the same rung.
//   THE TWO SIDES: a scene and its mirror are answered alike on every rung.
//   BY TIME: with a shape of another body that hurts far from his ride, every rung is answered as without
//     it and the same way is kept; with one laid over the turn of the kept way, no way kept turns there, and
//     the ride of a way kept round it touches the shape on no tick.
//
// The check is asked through the frame's own hand (FRAME.wayOut), as a role asks it, and once at the giant's
// own lock of its Warcry. No number of the game is typed: every size is read by name from the data or is a
// share of one. The scenes' turns, steps and shares are the test's own grid.
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import { FRAME } from '../../../src/sim/boss/index';
import { NO_MAKER, addHazard, solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Solid, Vec } from '../../../src/sim/contract/index';
import { lineClear, steered as steeredRound } from './bent-ride';
import { NEAR, at, bossBody, bossFixture, enter, own, planNumber, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test that asks many ladders, in ms: a loaded machine's, a limit of the test. */
const LADDER_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LADDER_LIMIT_MS });

const TURN = 2 * Math.PI;
/** What a rounding may move: far under any width of the game. */
const HAIR = NEAR * NEAR;
/** The ticks the check may need over the test's own ride: what the two arithmetics may differ by. A slack of the test. */
const FEW = 2;
/** The rungs asked past the first yes: the answer stays yes. A length of the test. */
const PAST = 3;
/** Longer than any tell the test asks, in seconds: a shape of the test hurts that long. A length of the test. */
const LONG_S = 60;
/** The test's own ride is given so many times the ticks of the open ride to get out. A length of the test. */
const OWN_RIDES = 4;
/** The places of the mark's edge the test's own ride is aimed at: so many, evenly round it. */
const FAN = 120;
/** The scenes' own grid: the mark's radius as a share of the ring's, the knight's depth in the mark, the props' turns and steps. */
const MARK_SHARE = 1 / 4;
const DEPTHS = [1 / 2, 1 / 4] as const;
/** A limit of the test: the deep scenes, where his straight ride from the turn is long enough to lay a shape on. */
const DEEP = [3 / 4, 7 / 8] as const;
const TURNS = [0, 1, -1, 2, -2] as const;
const TURN_STEP = TURN / 50;
const SIDE_STEPS = [0, 1, -1, 2, -2] as const;
const SIDE_STEP_SHARE = 1 / 6;
const SIDES = [1, -1] as const;

type Kind = 'small' | 'medium' | 'long across';
const KINDS: readonly Kind[] = ['small', 'medium', 'long across'];

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface Scene {
  f: BossFixture;
  fight: BossFight;
  boss: Enemy;
  ring: { x: number; y: number; r: number };
  /** The handed mark: a circle. */
  middle: Vec;
  r: number;
  body: number;
  half: number;
  fromDamage: number;
  stride: number;
}

/**
 * The giant's fight of the fixture's level, its ring locked, the giant put half way to the wall on one side.
 * The handed mark is a circle half way to the wall on the other side; the knight stands in it, on the line
 * from its middle to the ring's middle: his nearest way out is toward the ring's middle.
 */
function scene(): Scene {
  const f = bossFixture();
  const boss = enter(f, 0);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  boss.pos = at(ring, 0, ring.r / 2);
  boss.prev = { ...boss.pos };
  const n = f.data.number;
  return {
    f, fight, boss, ring, middle: at(ring, TURN / 2, ring.r / 2), r: ring.r * MARK_SHARE,
    body: n('rider_body_radius_L'), half: n('way_out_clear_L') / 2, fromDamage: n('boss_safe_gap_L') / 2,
    stride: n('knight_ride_speed_L_s') / f.data.stepHz,
  };
}

/** The knight at a depth in the mark: a share of its radius from its middle, toward the ring's middle. */
function knightAt(s: Scene, depth: number): Vec {
  return at(s.middle, 0, s.r * (1 - depth));
}

/** The check asked with a reach of so many strides and half a stride (a rounding cannot take a stride off it). */
function asked(s: Scene, knight: Vec, strides: number): boolean {
  const tellS = s.f.data.number('boss_reach_margin_s') + (strides + 1 / 2) / s.f.data.stepHz;
  return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [{ kind: 'circle', x: s.middle.x, y: s.middle.y, r: s.r }]);
}

/** The reach of that asking. */
function reachOf(s: Scene, strides: number): number {
  return (strides + 1 / 2) * s.stride;
}

/** Half the prop's depth on the knight's line: its radius, or half the Long solid's depth. */
function halfDepth(s: Scene, kind: Kind): number {
  if (kind === 'small') return s.f.data.number('prop_small_radius_L');
  if (kind === 'medium') return s.f.data.number('prop_medium_radius_L');
  return proseNumber('prop_long_depth_L') / 2;
}

/**
 * A prop that leans on the knight, or stands `gap` from his body. A round one on the line turned off his way
 * out by `turn` steps; the Long solid across his way out, moved `turn` steps to a side.
 */
function prop(s: Scene, kind: Kind, knight: Vec, turn: number, gap: number): Solid {
  const off = s.body + halfDepth(s, kind) + gap;
  if (kind === 'long across') {
    const length = proseNumber('prop_long_length_L');
    return { id: 1, class: 'long', shape: solidCapsule(knight.x + off, knight.y + turn * length * SIDE_STEP_SHARE, length, proseNumber('prop_long_depth_L'), TURN / 4) };
  }
  const c = at(knight, turn * TURN_STEP, off);
  return { id: 1, class: kind, shape: solidCircle(c.x, c.y, halfDepth(s, kind)) };
}

/** The same prop on the other side of his line. */
function mirrored(s: Scene, kind: Kind, knight: Vec, turn: number, gap: number): Solid {
  return prop(s, kind, knight, -turn, gap);
}

/** The test's own ride round a solid by a side (bent-ride.ts), the solid alone on the floor: where he stands after each tick, the first his start. */
function steered(s: Scene, solid: Solid, from: Vec, side: 1 | -1, ticks: number): Vec[] {
  return steeredRound([solid], solid, from, s.body, s.stride, side, ticks);
}

/** True when a place counts in the scene: clear of the mark by half the safe gap, on the floor, clear of the prop and of the giant by half the clear disk. */
function counts(s: Scene, solid: Solid | null, p: Vec): boolean {
  if (away(p, s.middle) < s.r + s.fromDamage - HAIR) return false;
  if (away(p, s.ring) > s.ring.r - s.half + HAIR) return false;
  if (away(p, s.boss.pos) - s.boss.radius < s.half - HAIR) return false;
  return solid === null || solidGap(solid.shape, p.x, p.y) >= s.half - HAIR;
}

/**
 * The ticks of the test's own way out past a prop: round it by a side for some ticks, then straight at a
 * place of the mark's edge that counts, the line clear for his body: the best of the places of the test's
 * own fan round the mark. It throws where it finds none in `most` ticks.
 */
function ownWay(s: Scene, solid: Solid, knight: Vec, most: number): number {
  const places: Vec[] = [];
  for (let i = 0; i < FAN; i++) {
    const to = at(s.middle, (TURN * i) / FAN, s.r + s.fromDamage + HAIR);
    if (counts(s, solid, to)) places.push(to);
  }
  let best = Infinity;
  for (const side of SIDES) {
    const path = steered(s, solid, knight, side, most);
    for (let k = 0; k <= most; k++) {
      const p = path[k]!;
      for (const to of places) {
        const ticks = k + Math.ceil(Math.max(0, away(p, to) - s.half) / s.stride);
        if (ticks < best && lineClear(solid.shape, p, to, s.body)) best = ticks;
      }
    }
  }
  // A ladder has an end: a scene the test's own ride does not get out of is no scene of the test.
  if (!Number.isFinite(best)) throw new Error(`the test's own ride finds no way out in ${most} ticks`);
  return best;
}

/** The ticks of his straight ride out with nothing in his way. */
function openWay(s: Scene, knight: Vec): number {
  return Math.ceil((s.r + s.fromDamage - s.half - away(knight, s.middle)) / s.stride);
}

type Way = { clear: unknown; place: Vec; turn?: { at: Vec; ticks: number } };

function kept(s: Scene): Way {
  const way = (own(s.f) as unknown as { way: Way | null }).way;
  if (way === null) throw new Error('the check said yes and kept no way');
  return way;
}

/** THE STRICT SIDE: a way kept with a turn in it, ridden again by the test. Returns the test's ride to the turn. */
function ridesAgain(s: Scene, solid: Solid, knight: Vec, strides: number, what: string): Vec[] {
  const way = kept(s);
  const turn = way.turn!;
  // The place counts.
  expect(counts(s, solid, way.place), `${what}: the place counts`).toBe(true);
  // The test's own ride round the solid stands at the turn after the turn's ticks: by one side or the other.
  expect(Number.isInteger(turn.ticks) && turn.ticks >= 1, `${what}: the turn's ticks`).toBe(true);
  const rides = SIDES.map((side) => steered(s, solid, knight, side, turn.ticks));
  const ride = rides.find((path) => away(path[turn.ticks]!, turn.at) <= NEAR);
  expect(ride, `${what}: the test's ride stands at the turn`).toBeDefined();
  // No stride of it left the ring or ended in the solid, and each was a stride of his at most.
  for (let i = 1; i < ride!.length; i++) {
    expect(away(ride![i]!, s.ring), `${what}: tick ${i} in the ring`).toBeLessThanOrEqual(s.ring.r - s.body + HAIR);
    expect(solidGap(solid.shape, ride![i]!.x, ride![i]!.y, s.body), `${what}: tick ${i} out of the solid`).toBeGreaterThanOrEqual(-HAIR);
    expect(away(ride![i]!, ride![i - 1]!), `${what}: tick ${i} a stride`).toBeLessThanOrEqual(s.stride + HAIR);
  }
  // From the turn the line to the place is clear for his body.
  expect(lineClear(solid.shape, turn.at, way.place, s.body), `${what}: the line from the turn`).toBe(true);
  // The ticks of the turn and the strides of the line are no more than his reach.
  expect(turn.ticks * s.stride + away(turn.at, way.place) - s.half, `${what}: in reach`).toBeLessThanOrEqual(reachOf(s, strides) + HAIR);
  return ride!;
}

/** Every scene of the grid: the knight, the prop and its mirror, with its name. */
function scenes(s: Scene, depths: readonly number[] = DEPTHS): { knight: Vec; kind: Kind; turn: number; solid: Solid; mirror: Solid; open: number; mine: number; what: string }[] {
  const out: { knight: Vec; kind: Kind; turn: number; solid: Solid; mirror: Solid; open: number; mine: number; what: string }[] = [];
  for (const depth of depths) {
    const knight = knightAt(s, depth);
    for (const kind of KINDS) {
      for (const turn of kind === 'long across' ? SIDE_STEPS : TURNS) {
        for (const gap of [0, s.body / 2]) {
          const solid = prop(s, kind, knight, turn, gap);
          // The scene is one of the game: his body is not in the prop.
          expect(solidGap(solid.shape, knight.x, knight.y, s.body)).toBeGreaterThanOrEqual(-HAIR);
          const open = openWay(s, knight);
          out.push({
            knight, kind, turn, solid, mirror: mirrored(s, kind, knight, turn, gap), open, mine: ownWay(s, solid, knight, open * OWN_RIDES),
            what: `depth ${depth}, a ${kind} prop, turn ${turn}, ${gap === 0 ? 'leaning on him' : 'apart'}`,
          });
        }
      }
    }
  }
  return out;
}

describe('the scene of the test', () => {
  it('with no solid in his way the knight is aimed at on the rung of his straight ride and on none before it, and the way kept has no turn in it: it is as it was', () => {
    const s = scene();
    for (const depth of DEPTHS) {
      const knight = knightAt(s, depth);
      const open = openWay(s, knight);
      expect(open).toBeGreaterThan(1);
      expect(asked(s, knight, open - 2)).toBe(false);
      expect(asked(s, knight, open)).toBe(true);
      expect(Object.keys(kept(s)).sort()).toEqual(['clear', 'place']);
      expect(counts(s, null, kept(s).place)).toBe(true);
    }
  });

  it('every prop of the grid shuts his straight way out of the mark, and the giant stands far from every ride', () => {
    const s = scene();
    for (const sc of scenes(s)) {
      const straightOut = at(s.middle, 0, s.r + s.fromDamage);
      expect(lineClear(sc.solid.shape, sc.knight, straightOut, s.body), sc.what).toBe(false);
      expect(sc.mine, sc.what).toBeGreaterThanOrEqual(sc.open);
      expect(away(sc.knight, s.boss.pos) - s.boss.radius, sc.what).toBeGreaterThan(reachOf(s, sc.mine + FEW + PAST) + s.body);
    }
  });
});

describe('a ride bent round a prop is a way out (ENEMIES-bosses.md l.144; the row O3090)', () => {
  it("THE PROMISE and THE STRICT SIDE: with the reach of the test's own ride round the prop and a few ticks more the check finds a way, the answer stays yes on the rungs past it, and every way kept with a turn in it is ridden again by the test: three classes of prop, on his line and off it, leaning on him and apart", () => {
    const s = scene();
    const bent: Record<Kind, number> = { small: 0, medium: 0, 'long across': 0 };
    for (const sc of scenes(s)) {
      s.f.state.field.solids = [sc.solid];
      const { open, mine } = sc;
      let first = Infinity;
      for (let n = open - 1; n <= mine + FEW + PAST; n++) {
        const yes = asked(s, sc.knight, n);
        const what = `${sc.what}, ${n} strides`;
        if (yes && first === Infinity) first = n;
        // Once found, found with every longer reach.
        if (first !== Infinity) expect(yes, what).toBe(true);
        if (yes && kept(s).turn !== undefined) {
          ridesAgain(s, sc.solid, sc.knight, n, what);
          bent[sc.kind] += 1;
        }
        if (yes) expect(counts(s, sc.solid, kept(s).place), what).toBe(true);
      }
      // THE PROMISE.
      expect(first, sc.what).toBeLessThanOrEqual(mine + FEW);
      // No way sooner than the ride with nothing in his way (the rung before it may hold the half stride of the asking).
      expect(first, sc.what).toBeGreaterThanOrEqual(open - 1);
    }
    // A bent way was kept past a prop of each class.
    for (const kind of KINDS) expect(bent[kind], kind).toBeGreaterThan(0);
  });

  it('THE TWO SIDES: a scene and its mirror are answered alike on every rung', () => {
    const s = scene();
    let turned = 0;
    for (const sc of scenes(s)) {
      if (sc.turn === 0) continue;
      const { open, mine } = sc;
      for (let n = open - 1; n <= mine + FEW; n++) {
        s.f.state.field.solids = [sc.solid];
        const one = asked(s, sc.knight, n);
        const oneTurns = one && kept(s).turn !== undefined;
        s.f.state.field.solids = [sc.mirror];
        const other = asked(s, sc.knight, n);
        expect(other, `${sc.what}, ${n} strides`).toBe(one);
        // Where only a bent ride gets him out of the one, only a bent ride gets him out of the other.
        if (one) expect(kept(s).turn !== undefined, `${sc.what}, ${n} strides: bent`).toBe(oneTurns);
        if (oneTurns) turned += 1;
      }
    }
    expect(turned).toBeGreaterThan(0);
  });
});

describe('the bent ride by time (READING C: the shapes of other bodies, by the ticks they hurt)', () => {
  /** A shape of another body that hurts from this tick to past every strike of the test. */
  function blow(s: Scene, mark: { x: number; y: number; r: number }): void {
    const now = s.f.state.clock.tick;
    addHazard(s.f.state, {
      ownerId: NO_MAKER, owner: 'enemies', attack: 'a blow of the test', class: 'Graze', phase: 'live',
      shape: { kind: 'circle', x: mark.x, y: mark.y, r: mark.r }, liveAt: now, endAt: now + s.f.ctx.ticks(LONG_S), once: false, own: {},
    });
  }

  it('with a shape of another body that hurts far from his ride every rung is answered as without it, and the same way is kept', () => {
    const bare = scene();
    const timed = scene();
    // Far: beside the giant, on the side away from the knight.
    blow(timed, { x: timed.boss.pos.x, y: timed.boss.pos.y, r: timed.body });
    let turned = 0;
    for (const sc of scenes(bare)) {
      bare.f.state.field.solids = [sc.solid];
      timed.f.state.field.solids = [sc.solid];
      const { open, mine } = sc;
      for (let n = open - 1; n <= mine + FEW; n++) {
        const what = `${sc.what}, ${n} strides`;
        const yes = asked(bare, sc.knight, n);
        expect(asked(timed, sc.knight, n), what).toBe(yes);
        if (!yes) continue;
        expect(kept(timed).place, what).toEqual(kept(bare).place);
        expect(kept(timed).turn, what).toEqual(kept(bare).turn);
        if (kept(bare).turn !== undefined) turned += 1;
      }
    }
    expect(turned).toBeGreaterThan(0);
  });

  it('with a shape of another body laid over the turn of the kept way, no way kept turns there, and the ride of a way kept round it touches the shape on no tick', () => {
    const hurt = scene().f.data.number('rider_hurt_radius_L');
    let laid = 0;
    let round = 0;
    const first = scene();
    for (const sc of scenes(first)) {
      first.f.state.field.solids = [sc.solid];
      const { open, mine } = sc;
      // The first rung with a bent way, and the turn kept there.
      let n = open - 1;
      while (n <= mine + FEW && !(asked(first, sc.knight, n) && kept(first).turn !== undefined)) n += 1;
      if (n > mine + FEW) continue;
      const turn = kept(first).turn!;
      // He does not stand in the shape as the tell locks: that is another rule's (a blow he is caught in).
      if (away(turn.at, sc.knight) <= hurt * 2 + HAIR) continue;
      laid += 1;
      const s = scene();
      s.f.state.field.solids = [sc.solid];
      const shape = { x: turn.at.x, y: turn.at.y, r: hurt };
      blow(s, shape);
      for (let m = n; m <= n + PAST; m++) {
        const what = `${sc.what}, ${m} strides`;
        if (!asked(s, sc.knight, m)) continue;
        const way = kept(s);
        // The place is clear of the shape, and no way turns in it.
        expect(away(way.place, shape), what).toBeGreaterThan(shape.r + hurt);
        if (way.turn === undefined) continue;
        expect(away(way.turn.at, shape), what).toBeGreaterThan(shape.r + hurt - HAIR);
        const ride = ridesAgain(s, sc.solid, sc.knight, m, what);
        for (let i = 1; i < ride.length; i++) expect(away(ride[i]!, shape), `${what}: tick ${i}`).toBeGreaterThan(shape.r + hurt - HAIR);
        round += 1;
      }
    }
    expect(laid).toBeGreaterThan(0);
    expect(round).toBeGreaterThan(0);
  });

  it('with a shape of another body laid on his straight ride from the turn, that hurts up to the tick he stands at the turn and on none after it, the same way is kept: the ticks of the ride from the turn are counted after the ticks to it', () => {
    const hurt = scene().f.data.number('rider_hurt_radius_L');
    let laid = 0;
    const first = scene();
    for (const sc of scenes(first, DEEP)) {
      first.f.state.field.solids = [sc.solid];
      const { open, mine } = sc;
      // The first rung with a bent way, and the way kept there.
      let n = open - 1;
      while (n <= mine + FEW && !(asked(first, sc.knight, n) && kept(first).turn !== undefined)) n += 1;
      if (n > mine + FEW) continue;
      const what = `${sc.what}, ${n} strides`;
      const way = kept(first);
      const turn = way.turn!;
      const ride = ridesAgain(first, sc.solid, sc.knight, n, what);
      // The shape: a stride wide, on the line from the turn to the place, a stride past the turn for his hurt circle.
      const r = first.stride;
      const leg = away(turn.at, way.place);
      const off = r + hurt + first.stride;
      const shape = { x: turn.at.x + ((way.place.x - turn.at.x) / leg) * off, y: turn.at.y + ((way.place.y - turn.at.y) / leg) * off, r };
      // The scene asks one thing: the place is clear of the shape's ground by the gap of two marks and a stride
      // more, and no tick of his ride to the turn touches the shape.
      if (away(way.place, shape) <= r + first.fromDamage + first.stride) continue;
      if (ride.slice(0, turn.ticks + 1).some((p) => away(p, shape) <= r + hurt + HAIR)) continue;
      laid += 1;
      const s = scene();
      s.f.state.field.solids = [sc.solid];
      const now = s.f.state.clock.tick;
      addHazard(s.f.state, {
        ownerId: NO_MAKER, owner: 'enemies', attack: 'a blow of the test', class: 'Graze', phase: 'live',
        shape: { kind: 'circle', ...shape }, liveAt: now, endAt: now + turn.ticks + 1, once: false, own: {},
      });
      expect(asked(s, sc.knight, n), what).toBe(true);
      expect(kept(s).place, what).toEqual(way.place);
      expect(kept(s).turn, what).toEqual(turn);
    }
    expect(laid).toBeGreaterThan(0);
  });
});

describe("the giant's own lock (ENEMIES-bosses.md l.144, l.145)", () => {
  it("the Long solid across the knight's way out of the Warcry, leaning on him, moved to a side and to the other: the cry is told on a rung of the giant's own tell where the test's ride round the solid's end gets him out with ticks to spare", () => {
    const f = bossFixture();
    enter(f, 0);
    until(f, () => own(f).loop === 1 && own(f).phase === 'rest' && own(f).step === 1, 'the rest before the Warcry');
    until(f, () => own(f).phase === 'rest' && own(f).until - f.state.clock.tick <= 1, 'the last tick of the rest');
    const fight = f.state.boss!;
    const ring = fight.ring!;
    const n = f.data.number;
    const s: Scene = {
      f, fight, boss: bossBody(f), ring, middle: { x: ring.x, y: ring.y }, r: planNumber('giant.warcry.radius_L'),
      body: n('rider_body_radius_L'), half: n('way_out_clear_L') / 2, fromDamage: n('boss_safe_gap_L') / 2,
      stride: n('knight_ride_speed_L_s') / f.data.stepHz,
    };
    const strides = Math.floor(((planNumber('giant.warcry.tell_s') - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s')) / s.stride);
    const snap = structuredClone(f.state);
    let told = 0;
    let turned = 0;
    // The knight a stride nearer the cry's edge at a time, from the place his straight ride out just fails at.
    const far = s.r + s.fromDamage - s.half - strides * s.stride;
    for (let back = 1; far + back * s.stride < s.r; back++) {
      const knight = at(s.middle, 0, far + back * s.stride);
      for (const turn of SIDE_STEPS) {
        if (turn === 0) continue;
        f.state = structuredClone(snap);
        s.fight = f.state.boss!;
        s.boss = bossBody(f);
        s.boss.pos = { ...s.middle };
        s.boss.prev = { ...s.middle };
        // He does not lie over the giant's body: that is another rule's (the way out of the body).
        if (away(knight, s.middle) - s.boss.radius - s.body <= NEAR) continue;
        const solid = prop(s, 'long across', knight, turn, 0);
        // The test's ride round the solid's end goes from the giant: a place that counts is clear of his body too.
        const mine = ownWay(s, solid, knight, strides);
        if (mine + FEW > strides) continue;
        f.state.field.solids = [solid];
        rideTo(f, knight);
        rideTo(f, knight);
        tick(f);
        const what = `${back} strides back, moved ${turn}`;
        expect(own(f).phase, what).toBe('tell');
        expect(own(f).attack, what).toBe('warcry');
        if (kept(s).turn !== undefined) turned += 1;
        told += 1;
      }
    }
    expect(told).toBeGreaterThan(0);
    // In one of them or more, only the bent ride got him out.
    expect(turned).toBeGreaterThan(0);
  });
});
