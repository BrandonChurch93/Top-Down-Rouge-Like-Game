// The riders among the solids of the Open Field (bots/solids.ts, and steerOf of bots/policy.ts).
// The solids laid here are the test's own scene: their sizes are the plan's (prop_small_radius_L,
// prop_medium_radius_L, read from the data) or multiples of them, and every expected number is worked from
// those. The shapes, the list and the geometry are CONTRACT 2's (solidsOf, solidGap, pushOut, firstHit). The
// ride below moves the knight by the contract's moveRound (a straight step at his mount's speed, slid past
// every solid it would enter): the step the contract gives every ground body among the solids.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STEER_GRID, makeFixture, moveRound, pushOut, solidGap, solidsOf } from '../../src/sim/contract/index';
import type { Solid, SolidShape, State, Vec } from '../../src/sim/contract/index';
import { OWN, makeMind, steerOf } from '../../bots/policy';
import type { Mind } from '../../bots/policy';
import { crosses, slideTo, solidsWithin, wayRound } from '../../bots/solids';
import { readCardScore, readRecipes } from '../../bots/plan';
import { weaponIdsByName } from '../../bots/command';
import { buildText, data, modelText, systemsText } from './files';
import { LOOP_MS } from './limits';

const score = readCardScore(modelText).value;
const recipes = readRecipes(systemsText, buildText, weaponIdsByName(data)).value;
const mindOf = (): Mind => makeMind({ data, seed: 1, score, recipes, modelWay: true, lord: false });
const fresh = (): State => makeFixture({}).state;

const body = data.number('rider_body_radius_L');
const small = data.number('prop_small_radius_L');
const medium = data.number('prop_medium_radius_L');
const clear = body * OWN.solidClear;
const far = (ax: number, ay: number, bx: number, by: number): number => Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));

const circle = (x: number, y: number, r: number): SolidShape => ({ kind: 'circle', x, y, r });
/** A long solid lying along x: its spine's half length is twice its radius. */
const long = (x: number, y: number, r: number): SolidShape => ({ kind: 'capsule', x, y, hx: 2 * r, hy: 0, r });
/** A solid of the list: its class by its shape (a capsule is the long one; a round one is small or medium by its radius). */
const solid = (id: number, shape: SolidShape): Solid => ({ id, class: shape.kind === 'capsule' ? 'long' : shape.r === small ? 'small' : 'medium', shape });
const lay = (state: State, ...shapes: SolidShape[]): Solid[] => {
  const list = shapes.map((shape, i) => solid(i + 1, shape));
  state.field.solids = list;
  return list;
};
const chestAt = (state: State, pos: Vec): void => {
  state.field.chests.push({ id: 1, pos, source: 'elite', baseGold: 0, opened: false, touched: false });
};

describe('the shapes', () => {
  it('measures the gap to a round solid and to a long one', () => {
    expect(solidGap(circle(0, 0, medium), 3 * medium, 0)).toBeCloseTo(2 * medium, 12);
    expect(solidGap(circle(0, 0, medium), 3 * medium, 0, body)).toBeCloseTo(2 * medium - body, 12);
    expect(solidGap(circle(0, 0, medium), 0, 0)).toBeCloseTo(-medium, 12);
    const wall = long(0, 0, small);
    // Beside its middle the spine is the nearest; past its end, the end's round cap.
    expect(solidGap(wall, 0, 3 * small)).toBeCloseTo(2 * small, 12);
    expect(solidGap(wall, small, 3 * small)).toBeCloseTo(2 * small, 12);
    expect(solidGap(wall, 5 * small, 0)).toBeCloseTo(2 * small, 12);
  }, LOOP_MS);

  it('puts a body straight out of a solid, and leaves a clear one where it is', () => {
    const rock = circle(0, 0, medium);
    const out = pushOut(rock, medium / 2, 0, body);
    expect(out.x).toBeCloseTo(medium + body, 12);
    expect(out.y).toBe(0);
    expect(solidGap(rock, out.x, out.y, body)).toBeCloseTo(0, 12);
    expect(pushOut(rock, 3 * medium, 0, body)).toEqual({ x: 3 * medium, y: 0 });
    // On the spine itself: out across it, to the same side every time.
    const wall = long(0, 0, small);
    const a = pushOut(wall, small, 0, body);
    expect(a).toEqual(pushOut(wall, small, 0, body));
    expect(solidGap(wall, a.x, a.y, body)).toBeCloseTo(0, 12);
    expect(a.x).toBeCloseTo(small, 12);
  }, LOOP_MS);

  it('says whether a straight line crosses a solid', () => {
    const rock = circle(0, 0, medium);
    expect(crosses(solid(1, rock), { x: -3 * medium, y: 0 }, { x: 3 * medium, y: 0 })).toBe(true);
    expect(crosses(solid(1, rock), { x: -3 * medium, y: 2 * medium }, { x: 3 * medium, y: 2 * medium })).toBe(false);
    // A body's width makes a line that passes beside it cross it.
    expect(crosses(solid(1, rock), { x: -3 * medium, y: medium + body / 2 }, { x: 3 * medium, y: medium + body / 2 })).toBe(false);
    expect(crosses(solid(1, rock), { x: -3 * medium, y: medium + body / 2 }, { x: 3 * medium, y: medium + body / 2 }, body)).toBe(true);
    // A line that ends before it does not.
    expect(crosses(solid(1, rock), { x: -5 * medium, y: 0 }, { x: -3 * medium, y: 0 })).toBe(false);
    const wall = long(0, 0, small);
    expect(crosses(solid(1, wall), { x: 0, y: -4 * small }, { x: 0, y: 4 * small })).toBe(true);
    expect(crosses(solid(1, wall), { x: 4 * small, y: -4 * small }, { x: 4 * small, y: 4 * small })).toBe(false);
  }, LOOP_MS);

  it('keeps the solids near a place, in the order of the list', () => {
    const list: Solid[] = [solid(1, circle(10 * medium, 0, medium)), solid(2, circle(2 * medium, 0, small)), solid(3, long(0, -2 * medium, small))];
    expect(solidsWithin(list, 0, 0, 3 * medium).map((s) => s.id)).toEqual([2, 3]);
    expect(solidsWithin(list, 0, 0, medium / 2)).toEqual([]);
  }, LOOP_MS);
});

describe('the slide as the rider reckons it', () => {
  it('stands him against a round solid he rides straight at, and carries him round one he rides at aslant', () => {
    const rock: Solid[] = [solid(1, circle(0, 0, medium))];
    const start = { x: -(medium + body), y: 0 };
    const dead = slideTo(rock, start.x, start.y, body, 2 * medium, 0);
    expect(dead.x).toBeCloseTo(start.x, 9);
    expect(dead.y).toBeCloseTo(0, 9);
    const aslant = slideTo(rock, start.x, start.y, body, 2 * medium, 2 * medium);
    expect(solidGap(rock[0]!.shape, aslant.x, aslant.y, body)).toBeGreaterThan(-1e-9);
    expect(aslant.y).toBeGreaterThan(medium);
    expect(aslant.x).toBeGreaterThan(start.x);
  }, LOOP_MS);

  it('is the straight step where no solid is in the way', () => {
    const rock: Solid[] = [solid(1, circle(0, 5 * medium, medium))];
    const at = slideTo(rock, 0, 0, body, 2 * medium, 0);
    expect(at.x).toBeCloseTo(2 * medium, 12);
    expect(at.y).toBe(0);
    expect(slideTo([], 0, 0, body, 2 * medium, medium)).toEqual({ x: 2 * medium, y: medium });
  }, LOOP_MS);

  it('does not carry him through a gap between two solids that is narrower than his body: he is held at its mouth, in neither', () => {
    // Two round solids side by side along x, their edges one body's radius apart: half his width. He stands
    // below the gap, clear of both, and the step would take him straight up through it, a look ahead long.
    // (LA7.7, seed 2, the third fight: the rider foresaw such a step, steered into the pocket between a prop
    // and the Briar Boggart's barrier and stood there 737 ticks.)
    const left = circle(-(medium + body / 2), 0, medium);
    const right = circle(small + body / 2, 0, small);
    const pair: Solid[] = [solid(1, left), solid(2, right)];
    expect(solidGap(left, 0, 0) + solidGap(right, 0, 0)).toBeLessThan(2 * body);
    const start = { x: 0, y: -(medium + 2 * body) };
    expect(solidGap(left, start.x, start.y, body)).toBeGreaterThan(0);
    expect(solidGap(right, start.x, start.y, body)).toBeGreaterThan(0);
    for (const step of [medium + 2 * body, 2 * medium + 2 * body, 4 * medium]) {
      const at = slideTo(pair, start.x, start.y, body, 0, step);
      // In neither solid, and on his own side of the line through their middles.
      expect(solidGap(left, at.x, at.y, body), `a step of ${step} L, the left solid`).toBeGreaterThan(-1e-9);
      expect(solidGap(right, at.x, at.y, body), `a step of ${step} L, the right solid`).toBeGreaterThan(-1e-9);
      expect(at.y, `a step of ${step} L`).toBeLessThan(0);
    }
    // The same list the other way about holds him as well: the order of the list does not open the gap.
    const back = slideTo([pair[1]!, pair[0]!], start.x, start.y, body, 0, 4 * medium);
    expect(solidGap(left, back.x, back.y, body)).toBeGreaterThan(-1e-9);
    expect(solidGap(right, back.x, back.y, body)).toBeGreaterThan(-1e-9);
    expect(back.y).toBeLessThan(0);
    // A gap wider than his body he still rides through.
    const wide: Solid[] = [solid(1, circle(-(medium + 2 * body), 0, medium)), solid(2, circle(small + 2 * body, 0, small))];
    const through = slideTo(wide, start.x, start.y, body, 0, 4 * medium);
    expect(through.x).toBeCloseTo(0, 9);
    expect(through.y).toBeCloseTo(start.y + 4 * medium, 9);
  }, LOOP_MS);
});

describe('the way round', () => {
  const from = { x: -4 * medium, y: 0 };
  const to = { x: 4 * medium, y: 0 };

  it('is the goal itself when the line to it is clear', () => {
    const list: Solid[] = [solid(1, circle(0, 3 * medium, medium))];
    expect(wayRound(list, from, to, body, clear)).toBe(to);
    expect(wayRound([], from, to, body, clear)).toBe(to);
  }, LOOP_MS);

  it('leads over a place beside a round solid, his body and the clear length off its edge', () => {
    const rock = circle(0, 0, medium);
    const place = wayRound([solid(1, rock)], from, to, body, clear);
    expect(place).not.toBe(to);
    expect(place.x).toBeCloseTo(0, 12);
    expect(Math.abs(place.y)).toBeCloseTo(medium + body + clear, 12);
    expect(solidGap(rock, place.x, place.y, body)).toBeCloseTo(clear, 12);
    // The same place every time, and the nearer side when he stands off the line.
    expect(wayRound([solid(1, rock)], from, to, body, clear)).toEqual(place);
    const below = wayRound([solid(1, rock)], { x: from.x, y: medium / 4 }, { x: to.x, y: medium / 4 }, body, clear);
    expect(below.y).toBeGreaterThan(0);
    const above = wayRound([solid(1, rock)], { x: from.x, y: -medium / 4 }, { x: to.x, y: -medium / 4 }, body, clear);
    expect(above.y).toBeLessThan(0);
  }, LOOP_MS);

  it('leads past an end of a long solid that lies across the way, the nearer one', () => {
    const wall = long(0, 0, small);
    const north = { x: small, y: -4 * small };
    const south = { x: small, y: 4 * small };
    const place = wayRound([solid(1, wall)], north, south, body, clear);
    expect(place.y).toBeCloseTo(0, 12);
    expect(place.x).toBeCloseTo(2 * small + small + body + clear, 12);
    expect(crosses(solid(1, wall), north, place)).toBe(false);
    expect(crosses(solid(1, wall), place, south)).toBe(false);
    const other = wayRound([solid(1, wall)], { x: -small, y: -4 * small }, { x: -small, y: 4 * small }, body, clear);
    expect(other.x).toBeCloseTo(-place.x, 12);
  }, LOOP_MS);

  it('rides straight for a thing that lies against a solid, where his body cannot stand', () => {
    const rock = circle(0, 0, medium);
    const against = { x: medium + body / 2, y: 0 };
    expect(wayRound([solid(1, rock)], from, against, body, clear)).toBe(against);
  }, LOOP_MS);

  it('leads over no place his body cannot stand on: beside a solid whose nearer side lies in another solid, he rides round the other side', () => {
    // A round solid a little below the line, so the place above it is the shorter way; a second solid stands
    // on that very place. (LA7.7, seed 2, the third fight: the place beside the Briar Boggart's barrier lay
    // in a prop, he rode for it into the pocket between the two and stood there 1,026 ticks.)
    const rock = circle(0, -body / 2, medium);
    const out = medium + body + clear;
    const blocker = circle(0, -body / 2 + out, small);
    const alone = wayRound([solid(1, rock)], from, to, body, clear);
    expect(alone.y).toBeCloseTo(-body / 2 + out, 12);
    expect(solidGap(blocker, alone.x, alone.y, body)).toBeLessThan(0);
    // The line itself crosses the first solid only.
    expect(crosses(solid(2, blocker), from, to)).toBe(false);
    for (const list of [[solid(1, rock), solid(2, blocker)], [solid(2, blocker), solid(1, rock)]]) {
      const place = wayRound(list, from, to, body, clear);
      expect(place).not.toBe(to);
      for (const s of list) expect(solidGap(s.shape, place.x, place.y, body), `solid ${s.id}`).toBeGreaterThanOrEqual(0);
      expect(place.y).toBeCloseTo(-body / 2 - out, 12);
    }
    // Where neither side is free he takes the shorter, as before: he is no worse off than he was.
    const both = [solid(1, rock), solid(2, blocker), solid(3, circle(0, -body / 2 - out, small))];
    expect(wayRound(both, from, to, body, clear)).toEqual(alone);
  }, LOOP_MS);
});

describe('the rider among the solids', () => {
  const mind0 = mindOf();
  /**
   * The ride: he thinks on every tick, moves at his mount's speed where he steers, and a solid puts him straight
   * out. He has come to the goal when it lies within half a look ahead and one tick's step of him: nearer than
   * that every heading's place lies past it, so he stands (the rules' touch of a chest reaches him there or
   * his own speed carries him on; neither is in this ride).
   */
  function ride(state: State, steerNow: () => Vec, solids: readonly Solid[], goal: Vec, ticks: number): { reached: boolean; least: number } {
    const speed = state.build.derived.mountSpeed / data.stepHz;
    const near = (state.build.derived.mountSpeed * mind0.senses.lookS) / 2 + speed;
    let least = Infinity;
    for (let i = 0; i < ticks; i++) {
      const steer = steerNow();
      const p = state.rider.pos;
      const at = moveRound(solids, p.x, p.y, body, (steer.x / STEER_GRID) * speed, (steer.y / STEER_GRID) * speed);
      state.rider.prev = { x: p.x, y: p.y };
      state.rider.pos = at;
      state.clock.tick++;
      least = Math.min(least, far(at.x, at.y, goal.x, goal.y));
      if (least <= near) return { reached: true, least };
    }
    return { reached: false, least };
  }

  const scenes: [string, (d: number) => SolidShape][] = [
    ['a medium round solid', (d) => circle(d / 2, 0, medium)],
    ['a small round solid', (d) => circle(d / 2, 0, small)],
    ['a long solid lying across his way', (d) => ({ kind: 'capsule', x: d / 2, y: 0, hx: 0, hy: 2 * small, r: small })],
  ];

  for (const [name, shapeAt] of scenes) {
    it(`comes to a chest that lies straight behind ${name}, where one held heading stands against it`, () => {
      // The chest lies straight to his right, the solid's middle on the line to it.
      const d = 12 * medium;
      const ticks = Math.ceil((4 * d) / (fresh().build.derived.mountSpeed / data.stepHz));

      // A rider who does not see the solid holds the heading straight at the chest, and stands.
      const blind = fresh();
      chestAt(blind, { x: d, y: 0 });
      const straight = steerOf(blind, mindOf());
      expect(straight).toEqual({ x: STEER_GRID, y: 0 });
      const inWay: Solid[] = [solid(1, shapeAt(d))];
      const stood = ride(blind, () => straight, inWay, { x: d, y: 0 }, ticks);
      expect(stood.reached).toBe(false);
      expect(stood.least).toBeGreaterThan(d / 2);

      // The rider who reads the state's list comes round it.
      const state = fresh();
      chestAt(state, { x: d, y: 0 });
      const list = lay(state, shapeAt(d));
      expect(solidsOf(state)).toBe(list);
      const mind = mindOf();
      const went = ride(state, () => (mind.steer = steerOf(state, mind)), list, { x: d, y: 0 }, ticks);
      expect(went.reached).toBe(true);
    }, LOOP_MS);
  }

  it('is held for good by no solid, wherever it lies about the line to his goal and however it is turned', () => {
    const d = 12 * medium;
    const half = 2 * small;
    const aslant = half / Math.SQRT2;
    const shapes: [string, (y: number) => SolidShape][] = [
      ['medium', (y) => circle(d / 2, y, medium)],
      ['small', (y) => circle(d / 2, y, small)],
      ['long across', (y) => ({ kind: 'capsule', x: d / 2, y, hx: 0, hy: half, r: small })],
      ['long along', (y) => ({ kind: 'capsule', x: d / 2, y, hx: half, hy: 0, r: small })],
      ['long aslant', (y) => ({ kind: 'capsule', x: d / 2, y, hx: aslant, hy: aslant, r: small })],
      ['long aslant the other way', (y) => ({ kind: 'capsule', x: d / 2, y, hx: aslant, hy: -aslant, r: small })],
    ];
    const offsets = [0, body / 2, -body / 2, small, -small, medium, -medium];
    const held: string[] = [];
    for (const [name, shapeAt] of shapes) {
      for (const off of offsets) {
        const state = fresh();
        chestAt(state, { x: d, y: 0 });
        const list = lay(state, shapeAt(off));
        const mind = mindOf();
        const ticks = Math.ceil((4 * d) / (state.build.derived.mountSpeed / data.stepHz));
        const went = ride(state, () => (mind.steer = steerOf(state, mind)), list, { x: d, y: 0 }, ticks);
        if (!went.reached) held.push(`${name}, ${off} L off the line: no nearer than ${went.least} L`);
      }
    }
    expect(held).toEqual([]);
  }, LOOP_MS);

  it('steers as before where the state holds no list, an empty one, or a solid that is not in his way', () => {
    const d = 12 * medium;
    const scene = (): State => {
      const state = fresh();
      chestAt(state, { x: d, y: d / 3 });
      return state;
    };
    const none = scene();
    expect(solidsOf(none)).toEqual([]);
    const want = steerOf(none, mindOf());
    const empty = scene();
    lay(empty);
    expect(steerOf(empty, mindOf())).toEqual(want);
    const aside = scene();
    lay(aside, circle(0, -6 * medium, medium));
    expect(steerOf(aside, mindOf())).toEqual(want);
  }, LOOP_MS);

  // A prop a lord's ring cleared (kit/addenda/009-a-lords-ring.md, rule 2; src/sim/contract/types.ts,
  // Solid.clearedAt: "it blocks no body for the rest of the level"; row O247 of work/OWED.md: "every reader of
  // solids of the riders goes through the one reader, so a cleared prop stops no rider's steer"). It stays in
  // state.field.solids for its picture, and solidsOf(state) leaves it out.
  for (const [name, shapeAt] of scenes) {
    it(`steers and rides as on an open field where a lord's ring cleared ${name}, and round it while it stands`, () => {
      const d = 12 * medium;
      const scene = (cleared: boolean): State => {
        const state = fresh();
        chestAt(state, { x: d, y: 0 });
        const prop = solid(1, shapeAt(d));
        state.field.solids = [cleared ? { ...prop, clearedAt: state.clock.tick } : prop];
        return state;
      };
      const open = fresh();
      chestAt(open, { x: d, y: 0 });
      const straight = steerOf(open, mindOf());
      expect(straight).toEqual({ x: STEER_GRID, y: 0 });

      const ticks = Math.ceil((4 * d) / (open.build.derived.mountSpeed / data.stepHz));
      /** The ride of a rider who reads the one reader's list: every steering he chose, and whether he came to the chest. */
      const steersOf = (state: State): { steers: Vec[]; reached: boolean } => {
        const mind = mindOf();
        const steers: Vec[] = [];
        const went = ride(state, () => { mind.steer = steerOf(state, mind); steers.push(mind.steer); return mind.steer; }, solidsOf(state), { x: d, y: 0 }, ticks);
        return { steers, reached: went.reached };
      };
      const onOpen = steersOf(open);
      expect(onOpen.reached).toBe(true);

      // Standing, it is in the one reader's list, and on some tick of the ride he leaves the straight heading for it.
      const stands = scene(false);
      expect(solidsOf(stands)).toHaveLength(1);
      const round = steersOf(stands);
      expect(round.reached).toBe(true);
      expect(round.steers).not.toEqual(onOpen.steers);

      // Cleared, it is in the state's list and not in the one reader's: on every tick of the ride he steers as on
      // the open field, and comes to the chest over the place the prop stood on.
      const cleared = scene(true);
      expect(cleared.field.solids).toHaveLength(1);
      expect(solidsOf(cleared)).toEqual([]);
      const through = steersOf(cleared);
      expect(through.reached).toBe(true);
      expect(through.steers).toEqual(onOpen.steers);
      expect(cleared.rider.pos).toEqual(open.rider.pos);
    }, LOOP_MS);
  }

  it('reads the solids of the state in no file of bots/ but through the one reader (solidsOf)', () => {
    const dir = resolve(__dirname, '../../bots');
    const bare = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && /\.solids\b|\.barriers\b/.test(readFileSync(resolve(dir, f), 'utf8')));
    expect(bare).toEqual([]);
    const readers = readdirSync(dir).filter((f) => /\.(ts|mjs)$/.test(f) && /\bsolidsOf\(/.test(readFileSync(resolve(dir, f), 'utf8')));
    expect(readers).toEqual(['policy.ts']);
  }, LOOP_MS);
});
