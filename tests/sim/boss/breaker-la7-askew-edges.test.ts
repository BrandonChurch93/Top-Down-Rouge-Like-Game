// Standing Stone, the signature of the Briar Boggart (game-plan/boss-cards/LA7-gloaming-glade.md l.48 to
// l.57): the stone, its strip and the tantrum where the line from the Boggart through the stone runs askew
// of both of the floor's axes, on a ring of light that does not lie at the floor's own nought.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/breaker-la7.ts was changed at a time; where tests/sim/boss/breaker-la7.test.ts stayed green
// the place was read. In nearly every test before, the Boggart stood on the middle of a ring at 0,0 and its
// stone due east of it, so the half of every place that lies along the floor's second axis, and the ring's
// own place, were never asked. Held here, each stage askew and moved:
// - l.48 "standing upright where it lands", the Smash's and the second Charge's ("at that lane's end");
// - the PICK at `plant` (a stone that would stand across the ring's wall "stands as near as it can whole
//   inside the ring, on the line to the ring's middle");
// - l.53 "the strip runs from the stone's far side to the toadstool ring, on the line from the Boggart
//   through the stone": its line, its near end and its far end, the Boggart off the ring's middle;
// - l.56 "or cut by the ring wall, there is no strip", and the PICK under it (a corner of its near end
//   outside the ring): the one corner and the other;
// - l.53 "shown only when the stone stands where the full 2.1 L width is clear to the ring wall": a prop
//   just behind the stone and a prop by the wall, each in the strip; and a prop on the Boggart's own side
//   of the stone, on the very line, which stands in no strip's way;
// - l.54 "If the knight is inside the strip when the band passes the stone": inside by the strip's own
//   measures, a hair inside its side and a hair outside it, to either hand;
// - the same three rules of the strip asked of the signature's own seam, the Boggart at every turn about
//   a stone by the wall and one prop at a time over a net of the whole ring, each answer judged by the
//   test's own look; a prop that carries the stone's own number, and a second thing raised on the field;
// - l.53 "and the knight can reach it by a clear path", the PICK's place and measure: what the reader of
//   his road is asked, the knight beside the strip, before the stone and beyond the wall.
//
// Every number of the game is read from the settings, the kit's cards or off the kit's own marks.
import { describe, expect, it, vi } from 'vitest';
import { kitCardNumber, levels } from '../../../src/data/index';
import type { BreakerLee, BreakerNow } from '../../../src/sim/boss/breaker';
import { standingStone, standingStoneOwn } from '../../../src/sim/boss/breaker-la7';
import { solidCircle, wholeOf } from '../../../src/sim/contract/index';
import type { Barrier, Hazard, LevelId, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, hazard, laneOf, own, planNumber, rideTo, tick, until, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const SIGN = standingStone();
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding of a place far from nought. */
const CLOSE = 7;
/** A ring of light off the map's middle (a stage of the test: no place of the game). */
const SHIFT: Vec = { x: 41, y: -27 };
/** The bearings of the tests, shares of a whole turn of the test's own: each askew of both axes, one in each quarter. */
const TURN = Math.PI + Math.PI;
const BEARINGS: readonly number[] = [TURN / 9, TURN / 2 - TURN / 7, TURN / 2 + TURN / 11, -TURN / 6];

/** The Briar Boggart in its ring, on a ring of light moved off the map's middle, the Boggart and the knight moved with it. */
function boggart(): BossFixture {
  for (const lv of levels.find((l) => l.number === SIGN.land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Breaker' && x.strongerForm !== true);
    if (fight < 0) continue;
    const level: LevelId = `LA${SIGN.land}.${lv.level}`;
    const f = bossFixture({ level });
    enter(f, fight);
    expect(own(f).kind).toBe('breaker');
    const ring = f.state.boss!.ring!;
    ring.x += SHIFT.x;
    ring.y += SHIFT.y;
    const b = bossBody(f);
    b.pos = { x: b.pos.x + SHIFT.x, y: b.pos.y + SHIFT.y };
    b.prev = { x: b.prev.x + SHIFT.x, y: b.prev.y + SHIFT.y };
    f.state.rider.pos = { x: f.state.rider.pos.x + SHIFT.x, y: f.state.rider.pos.y + SHIFT.y };
    f.state.rider.prev = { x: f.state.rider.prev.x + SHIFT.x, y: f.state.rider.prev.y + SHIFT.y };
    return f;
  }
  throw new Error('the land has no fight of the Breaker');
}

const s = (f: BossFixture) => standingStoneOwn(f.state.boss!);
const ringOf = (f: BossFixture) => f.state.boss!.ring!;
const barriers = (f: BossFixture): Barrier[] => f.state.field.barriers ?? [];
/** Half the stone's width on the floor. */
const half = (f: BossFixture) => f.data.number('boggart.stone_across_L') / 2;
/** Half the strip's width. */
const halfL = (f: BossFixture) => f.data.number('boggart.lee_width_L') / 2;
/** The knight's body. */
const knightR = (f: BossFixture) => f.data.number('rider_body_radius_L');
/** From the Boggart's middle to the middle of the Smash's ring (card B2). */
const reach = (f: BossFixture) => f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L');
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);

function put(f: BossFixture, where: Vec): void {
  const b = bossBody(f);
  b.pos = { ...where };
  b.prev = { ...where };
}
/** The tick the rest before an attack ends, with the Boggart and the rider where the test puts them: the attack locks on it. */
function lock(f: BossFixture, after: string, attack: string, boggartAt: Vec, riderAt: Vec): void {
  until(f, () => own(f).phase === 'rest' && own(f).attack === after && own(f).until - f.state.clock.tick <= 1, `the last tick of the rest before the ${attack}`);
  put(f, boggartAt);
  rideTo(f, riderAt);
  tick(f);
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe(attack);
}
/** The one stone on the floor, round. */
function stone(f: BossFixture): { x: number; y: number; r: number; id: number } {
  expect(barriers(f)).toHaveLength(1);
  const b = barriers(f)[0]!;
  expect(b.id).toBe(s(f).solid);
  if (b.shape.kind !== 'circle') throw new Error('the stone is not round');
  return { x: b.shape.x, y: b.shape.y, r: b.shape.r, id: b.id };
}
/** The Smash locked with the Boggart at a place and the rider on the middle of its Landing ring, at a bearing from it; ridden to its strike. Gives the stone. */
function planted(f: BossFixture, from: Vec, bearing: number): { x: number; y: number; r: number; id: number } {
  lock(f, 'charge', 'smash', from, at(from, bearing, reach(f)));
  const mark = hazard(f).shape;
  if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
  untilPhase(f, 'strike', 'smash');
  return stone(f);
}
/** A place behind the stone on the line from a place through it, so far beyond the stone's far side. */
function behind(st: { x: number; y: number; r: number }, from: Vec, beyond: number): Vec {
  const away = far(st, from);
  return { x: st.x + ((st.x - from.x) / away) * (st.r + beyond), y: st.y + ((st.y - from.y) / away) * (st.r + beyond) };
}
/** The Quake locked with the Boggart and the rider where the test puts them. */
const quake = (f: BossFixture, boggartAt: Vec, riderAt: Vec) => lock(f, 'smash', 'quake', boggartAt, riderAt);
/** A place by the strip's own measures: so far along its middle line from the Boggart, so far across it. */
function inStrip(f: BossFixture, along: number, across: number): Vec {
  const lee = s(f).lee!;
  return { x: lee.x + Math.cos(lee.dir) * along - Math.sin(lee.dir) * across, y: lee.y + Math.sin(lee.dir) * along + Math.cos(lee.dir) * across };
}
/** The stage holds: two places lie apart on both axes by more than the knight's body. */
function isAskew(f: BossFixture, a: Vec, b: Vec): void {
  expect(Math.abs(a.x - b.x)).toBeGreaterThan(knightR(f));
  expect(Math.abs(a.y - b.y)).toBeGreaterThan(knightR(f));
}

describe('Standing Stone askew of both axes on a moved ring: where the stone stands (l.48)', () => {
  it('the stage holds: the ring of light lies off the map\'s middle on both axes', () => {
    const ring = ringOf(boggart());
    expect(Math.abs(ring.x)).toBeGreaterThan(ring.r);
    expect(Math.abs(ring.y)).toBeGreaterThan(ring.r);
    expect(Math.abs(ring.x)).not.toBe(Math.abs(ring.y));
  });

  it.each(BEARINGS)('the Smash aimed at a bearing of %f: the stone stands on the middle of its Landing ring', (bearing) => {
    const f = boggart();
    const ring = ringOf(f);
    lock(f, 'charge', 'smash', { x: ring.x, y: ring.y }, at(ring, bearing, reach(f)));
    const mark = hazard(f).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    isAskew(f, mark, ring);
    expect(mark.x).toBeCloseTo(ring.x + Math.cos(bearing) * reach(f), CLOSE);
    expect(mark.y).toBeCloseTo(ring.y + Math.sin(bearing) * reach(f), CLOSE);
    untilPhase(f, 'strike', 'smash');
    const st = stone(f);
    expect(st.x).toBeCloseTo(mark.x, CLOSE);
    expect(st.y).toBeCloseTo(mark.y, CLOSE);
    expect(st.r).toBe(half(f));
  });

  it.each(BEARINGS)('a Landing ring nearer the wall than half the stone, at a bearing of %f: the stone stands whole inside the ring on the line to the ring\'s middle', (bearing) => {
    const f = boggart();
    const ring = ringOf(f);
    const b = bossBody(f);
    const from = at(ring, bearing, ring.r - b.radius - reach(f) + half(f) / 2);
    lock(f, 'charge', 'smash', from, at(from, bearing, b.radius + knightR(f)));
    const mark = hazard(f).shape;
    if (mark.kind !== 'circle') throw new Error('the Smash has no ring');
    expect(far(mark, ring) + half(f)).toBeGreaterThan(ring.r);
    untilPhase(f, 'strike', 'smash');
    const st = stone(f);
    const stands = at(ring, bearing, ring.r - half(f));
    isAskew(f, stands, ring);
    expect(st.x).toBeCloseTo(stands.x, CLOSE);
    expect(st.y).toBeCloseTo(stands.y, CLOSE);
  });

  it.each(BEARINGS)('the second Charge at a bearing of %f, short of the wall: the stone is driven in at the lane\'s end', (bearing) => {
    const f = boggart();
    const ring = ringOf(f);
    const away = f.data.number('breaker.smash.range_L') + NEAR;
    const from = at(ring, bearing + TURN / 2, ring.r - bossBody(f).radius);
    lock(f, 'charge', 'charge', from, at(from, bearing, away));
    expect(own(f).step).toBe(1);
    const lane = laneOf(hazard(f));
    expect(own(f).toWall).toBe(false);
    isAskew(f, { x: lane.x1, y: lane.y1 }, from);
    until(f, () => own(f).phase === 'recovery', 'the Charge\'s recovery');
    const st = stone(f);
    expect(st.x).toBeCloseTo(lane.x1, CLOSE);
    expect(st.y).toBeCloseTo(lane.y1, CLOSE);
  });
});

describe('Standing Stone askew of both axes on a moved ring: the strip (l.53, l.56)', () => {
  /** The stone planted a Smash's reach from the ring's middle at a bearing, and the Boggart moved off the middle, askew of that line, for the Quake. */
  function staged(f: BossFixture, bearing: number): { st: { x: number; y: number; r: number; id: number }; from: Vec } {
    const ring = ringOf(f);
    const st = planted(f, { x: ring.x, y: ring.y }, bearing);
    // The Boggart a quarter turn back round from the stone's bearing, half as far from the middle as the stone.
    const from = at(ring, bearing - TURN / 4, reach(f) / 2);
    isAskew(f, st, from);
    return { st, from };
  }

  it.each(BEARINGS)('the Boggart off the ring\'s middle, the stone at a bearing of %f from the middle: the strip lies on the line from the Boggart through the stone, from the stone\'s far side to the ring\'s wall', (bearing) => {
    const f = boggart();
    const ring = ringOf(f);
    const { st, from } = staged(f, bearing);
    quake(f, from, behind(st, from, halfL(f)));
    const lee = s(f).lee;
    if (lee === null) throw new Error('no strip');
    expect(lee.x).toBe(from.x);
    expect(lee.y).toBe(from.y);
    expect(Math.cos(lee.dir)).toBeCloseTo((st.x - from.x) / far(st, from), CLOSE);
    expect(Math.sin(lee.dir)).toBeCloseTo((st.y - from.y) / far(st, from), CLOSE);
    expect(lee.halfL).toBe(halfL(f));
    expect(lee.fromL).toBeCloseTo(far(st, from) + st.r, CLOSE);
    // Its far end lies on the ring's wall, beyond the stone.
    expect(lee.toL).toBeGreaterThan(lee.fromL);
    expect(far(at(from, lee.dir, lee.toL), ring)).toBeCloseTo(ring.r, CLOSE);
  });

  it.each([1, -1])('a strip that runs out toward the wall askew of the radius through the stone (to hand %i), one corner of its near end outside the ring and the other inside: no strip; the same a strip\'s width farther in: the strip', (hand) => {
    for (const [inward, shown] of [[[].length, false], [1, true]] as const) {
      const f = boggart();
      const ring = ringOf(f);
      const out = TURN / 9;
      // The stone stands between half its own width and half the strip's width inside the wall.
      const deep = (half(f) + halfL(f)) / 2 + inward * (halfL(f) + halfL(f));
      const stands = at(ring, out, ring.r - deep);
      // Planted by a Smash from the ring's middle side of it, straight outward.
      const st = planted(f, at(stands, out + TURN / 2, reach(f)), out);
      expect(st.x).toBeCloseTo(stands.x, CLOSE);
      expect(st.y).toBeCloseTo(stands.y, CLOSE);
      // For the Quake the Boggart stands a third of a turn round from the outward line, to the one hand or the
      // other, a little farther from the stone than the least a strip is owed at: the line from it through
      // the stone runs outward, a sixth of a turn off the radius.
      const from = at(stands, out + hand * (TURN / 3), (f.data.number('boggart.stone_min_from_L') * 5) / 4);
      expect(far(from, ring) + bossBody(f).radius).toBeLessThan(ring.r);
      // The stage holds: of the two corners of the strip's near end, at the stone's far side, the outer lies
      // outside the ring where no strip is owed, and the inner and the end's middle inside it.
      const end = behind(st, from, [].length);
      const outer = at(end, out + hand * (TURN / 12), halfL(f));
      const inner = at(end, out + hand * (TURN / 12) + TURN / 2, halfL(f));
      expect(far(outer, end)).toBeCloseTo(halfL(f), CLOSE);
      expect((outer.x - end.x) * (st.x - from.x) + (outer.y - end.y) * (st.y - from.y)).toBeCloseTo([].length, CLOSE);
      expect(far(outer, ring) > ring.r).toBe(!shown);
      expect(far(inner, ring)).toBeLessThan(ring.r);
      expect(far(end, ring)).toBeLessThan(ring.r);
      const knight = behind(st, from, knightR(f) + NEAR);
      expect(far(knight, ring)).toBeLessThan(ring.r);
      quake(f, from, knight);
      expect(s(f).lee !== null, `inward ${inward}`).toBe(shown);
    }
  });

  it.each(BEARINGS)('the stone at a bearing of %f: a prop in the strip just behind the stone, and a prop in it by the wall, each leaves no strip; a prop on the Boggart\'s own side of the stone, on the very line, leaves it', (bearing) => {
    const cases: readonly (readonly [string, boolean])[] = [['behind', false], ['wall', false], ['before', true], ['none', true]];
    for (const [where, shown] of cases) {
      const f = boggart();
      const ring = ringOf(f);
      const { st, from } = staged(f, bearing);
      const r = knightR(f);
      const dir = Math.atan2(st.y - from.y, st.x - from.x);
      // How far it is from the Boggart along the line to the ring's wall: found by looking, a step of NEAR.
      let toWall = far(st, from);
      while (far(at(from, dir, toWall + NEAR), ring) < ring.r) toWall += NEAR;
      const along = where === 'behind' ? far(st, from) + st.r + r + NEAR : where === 'wall' ? toWall - r - NEAR : -(bossBody(f).radius + r + NEAR);
      // To a side of the middle line by a share of the strip's half width: in the strip, off its middle.
      const across = where === 'before' ? [].length : halfL(f) / 2;
      const prop = at(at(from, dir, along), dir + TURN / 4, across);
      if (where !== 'none') f.state.field.solids = [{ id: st.id + 1, class: 'small', shape: solidCircle(prop.x, prop.y, r) }];
      // The knight behind the stone on the strip's other side, clear of the prop.
      const knight = at(behind(st, from, halfL(f)), dir - TURN / 4, halfL(f) / 2);
      expect(far(knight, prop)).toBeGreaterThan(r + r);
      quake(f, from, knight);
      expect(s(f).lee !== null, where).toBe(shown);
    }
  });
});

describe('Standing Stone askew of both axes on a moved ring: the tantrum (l.54)', () => {
  /** Rides the Quake's strike through, the knight stood at a place; true where the band passed the stone. */
  function strike(f: BossFixture, where: Vec): boolean {
    untilPhase(f, 'strike', 'quake');
    until(f, () => {
      if (own(f).phase !== 'strike') return true;
      rideTo(f, where);
      return false;
    }, 'the end of the Quake\'s strike');
    return s(f).passed;
  }
  const live = (f: BossFixture): Hazard[] => f.state.hazards.filter((h) => h.owner === 'boss' && h.phase === 'live');

  it.each(BEARINGS)('the stone at a bearing of %f: a knight a hair inside the strip\'s side as the band passes the stone earns the tantrum, to either hand; a hair outside it, none; and a hair short of its near end, none', (bearing) => {
    const cases: readonly (readonly [number, number, boolean])[] = [[1, -NEAR, true], [-1, -NEAR, true], [1, NEAR, false], [-1, NEAR, false], [0, 0, false]];
    for (const [side, over, earned] of cases) {
      const f = boggart();
      const ring = ringOf(f);
      const st = planted(f, { x: ring.x, y: ring.y }, bearing);
      const from = at(ring, bearing - TURN / 4, reach(f) / 2);
      quake(f, from, behind(st, from, halfL(f)));
      const lee = s(f).lee;
      if (lee === null) throw new Error('no strip');
      const where = side === 0 ? inStrip(f, lee.fromL - NEAR, 0) : inStrip(f, lee.fromL + lee.halfL, side * (lee.halfL + over));
      isAskew(f, where, from);
      expect(strike(f, where), `${side} ${over}`).toBe(true);
      expect(live(f).some((h) => wholeOf(h.shape).kind === 'sector') || own(f).phase !== 'strike').toBe(true);
      expect(s(f).tantrum, `${side} ${over}`).toBe(earned);
    }
  });

  it('the stage holds: the Quake\'s band reaches beyond the far side of a stone a Smash\'s reach off', () => {
    const f = boggart();
    expect(reach(f) + half(f)).toBeLessThan(kitCardNumber('B3', 'Strike', 'to_L'));
  });
});

describe('Standing Stone, the strip asked of the signature\'s own seam with the Boggart, the knight and the props put by the test (l.53, l.56)', () => {
  const QUAKE = { attack: 'quake' } as BreakerNow;
  type Asked = { lee: BreakerLee | null; to: Vec[]; near: number[] };
  /**
   * The strip as the seam gives it (a stage of the test: the frame asks it once, as the Quake's tell begins,
   * and the tests above ride that; here it is asked again with the Boggart and the knight where the test
   * puts them). The reader of the knight's road is the test's own: it answers as told and keeps what it was asked.
   */
  function ask(f: BossFixture, boggartAt: Vec, riderAt: Vec, yes = true): Asked {
    put(f, boggartAt);
    rideTo(f, riderAt);
    rideTo(f, riderAt);
    const out: Asked = { lee: null, to: [], near: [] };
    out.lee = SIGN.seams.shelter!(f.state, f.ctx, f.state.boss!, bossBody(f), QUAKE, (to, near) => {
      out.to.push({ ...to });
      out.near.push(near);
      return yes;
    });
    return out;
  }
  /** How far a place lies from the nearest place of a stretch of a line, found by looking along it. */
  const LOOKS = 2000;
  function fromStretch(p: Vec, a: Vec, b: Vec): number {
    let least = Infinity;
    for (let k = [].length; k <= LOOKS; k++) least = Math.min(least, far(p, { x: a.x + ((b.x - a.x) * k) / LOOKS, y: a.y + ((b.y - a.y) * k) / LOOKS }));
    return least;
  }
  /** Too near an edge for the test's own look to judge: a hundredth of the stone's half width. */
  const hairOf = (f: BossFixture) => half(f) / 100;
  /** How far it is along a line from a place to the circle of a radius round the ring's middle, found by looking, a step of NEAR. */
  function toRound(f: BossFixture, from: Vec, dir: number, r: number, start: number): number {
    const ring = ringOf(f);
    let d = start;
    while (far(at(from, dir, d + NEAR), ring) < r) d += NEAR;
    return d;
  }

  it('the stone a little inside the wall and the Boggart at every turn about it: no strip where a corner of the strip\'s near end lies outside the ring, to either hand, or where the knight\'s body has no room behind the stone; the strip everywhere else', () => {
    const f = boggart();
    const ring = ringOf(f);
    const out = TURN / 9;
    // The stone planted with half its half width between it and the wall, by a Smash from the middle's side.
    const stands = at(ring, out, ring.r - half(f) - half(f) / 2);
    const st = planted(f, at(stands, out + TURN / 2, reach(f)), out);
    expect(far(st, stands)).toBeLessThan(NEAR);
    const TURNS = 360;
    const seen = { shown: [].length, left: [].length, right: [].length, tight: [].length };
    const aways = [(f.data.number('boggart.stone_min_from_L') * 5) / 4, reach(f)];
    for (const away of aways) {
      for (let turn = [].length; turn < TURNS; turn++) {
        const dir = (turn * TURN) / TURNS + NEAR;
        const from = at(st, dir + TURN / 2, away);
        // The Boggart stands whole inside the ring.
        if (far(from, ring) + bossBody(f).radius >= ring.r) continue;
        const end = at(st, dir, half(f));
        const left = far(at(end, dir - TURN / 4, halfL(f)), ring) - ring.r;
        const right = far(at(end, dir + TURN / 4, halfL(f)), ring) - ring.r;
        // The knight's body just behind the stone: whole inside the wall, or not.
        const room = ring.r - knightR(f) - far(at(end, dir, knightR(f)), ring);
        if (Math.min(Math.abs(left), Math.abs(right), Math.abs(room)) < hairOf(f)) continue;
        const want = left < [].length && right < [].length && room > [].length;
        const got = ask(f, from, at(end, dir, knightR(f))).lee !== null;
        expect(got, `away ${away} turn ${turn}: left ${left} right ${right} room ${room}`).toBe(want);
        if (want) seen.shown++;
        else if (room > [].length && left > [].length && right < [].length) seen.left++;
        else if (room > [].length && right > [].length && left < [].length) seen.right++;
        else if (left < [].length && right < [].length) seen.tight++;
      }
    }
    // The stage holds: each kind was met, the corner of each hand alone among them.
    for (const [kind, count] of Object.entries(seen)) expect(count, kind).toBeGreaterThan([].length);
  });

  it.each(BEARINGS)('the stone at a bearing of %f, one prop at a time at every place of a net over the ring: no strip where the prop lies nearer the strip\'s middle line, from the stone\'s far side to the wall, than half the strip\'s width and its own, and reaches inside the ring\'s wall; the strip everywhere else, a prop whole outside the wall among them', (bearing) => {
    const f = boggart();
    const ring = ringOf(f);
    const st = planted(f, { x: ring.x, y: ring.y }, bearing);
    const from = at(ring, bearing - TURN / 4, reach(f) / 2);
    const dir = Math.atan2(st.y - from.y, st.x - from.x);
    const knight = behind(st, from, halfL(f));
    const begin = at(from, dir, far(st, from) + st.r);
    const end = at(from, dir, toRound(f, from, dir, ring.r, far(st, from)));
    expect(far(end, ring)).toBeCloseTo(ring.r, 2);
    expect(ask(f, from, knight).lee).not.toBeNull();
    const r = knightR(f);
    const NET = 24;
    const seen = { shown: [].length, none: [].length, beside: [].length, past: [].length };
    for (let a = -NET; a <= NET; a++) {
      for (let b = -NET; b <= NET; b++) {
        const prop = { x: ring.x + (a * ring.r) / NET + NEAR, y: ring.y + (b * ring.r) / NET - NEAR };
        const gap = fromStretch(prop, begin, end) - halfL(f) - r;
        if (Math.abs(gap) < hairOf(f)) continue;
        // The strip ends at the ring's wall (l.53, "clear to the ring wall"): a prop that stands whole outside
        // the wall is in no strip's way, though it lies as near the far end of the middle line as the strip is
        // wide (the keeper's row O1137; breaker-la7-strip-past-wall.test.ts). The corners of the net lie there.
        const out = far(prop, ring) - r - ring.r;
        if (Math.abs(out) < hairOf(f)) continue;
        const clear = gap > [].length || out > [].length;
        f.state.field.solids = [{ id: st.id + 1, class: 'small', shape: solidCircle(prop.x, prop.y, r) }];
        const got = ask(f, from, knight).lee !== null;
        expect(got, `a prop at ${a} ${b} of the net, ${gap} clear of the strip, ${out} outside the wall`).toBe(clear);
        if (!clear) seen.none++;
        else seen.shown++;
        // Past the wall and within the strip's width of the far end of its line: the place the rule above turned.
        if (gap < [].length && out > [].length) seen.past++;
        // Beside the line between the Boggart and the stone's far side, as near it as the strip is wide: no part of the strip.
        if (gap > [].length && fromStretch(prop, from, begin) < halfL(f)) seen.beside++;
      }
    }
    for (const [kind, count] of Object.entries(seen)) expect(count, kind).toBeGreaterThan([].length);
  });

  it('a prop that carries the stone\'s own number, and a second thing raised on the field, each in the strip: no strip', () => {
    for (const what of ['prop', 'raised', 'none'] as const) {
      const f = boggart();
      const ring = ringOf(f);
      const st = planted(f, { x: ring.x, y: ring.y }, BEARINGS[0]!);
      const from = at(ring, BEARINGS[0]! - TURN / 4, reach(f) / 2);
      const knight = behind(st, from, knightR(f) + NEAR);
      const inIt = behind(st, from, halfL(f) + halfL(f));
      const shape = solidCircle(inIt.x, inIt.y, knightR(f));
      if (what === 'prop') f.state.field.solids = [{ id: st.id, class: 'small', shape }];
      if (what === 'raised') f.state.field.barriers = [...barriers(f), { ...barriers(f)[0]!, id: st.id + 1, shape }];
      expect(ask(f, from, knight).lee !== null, what).toBe(what === 'none');
    }
  });

  it.each(BEARINGS)('the stone at a bearing of %f: the place the knight is to reach is the place of the strip\'s middle line nearest him where his body stands clear of the stone and inside the wall, to within the strip\'s half width less his hurt radius; and where he does not reach it, no strip', (bearing) => {
    const f = boggart();
    const ring = ringOf(f);
    const st = planted(f, { x: ring.x, y: ring.y }, bearing);
    const from = at(ring, bearing - TURN / 4, reach(f) / 2);
    const dir = Math.atan2(st.y - from.y, st.x - from.x);
    const nearest = far(st, from) + st.r + knightR(f);
    const furthest = toRound(f, from, dir, ring.r - knightR(f), far(st, from));
    expect(furthest).toBeGreaterThan(nearest + halfL(f));
    const mid = (nearest + furthest) / 2;
    // The knight: beside the strip by its middle, to either hand; before the stone, off the line; beyond the
    // wall, off the line; and on the Boggart's far side.
    const cases: readonly (readonly [Vec, number])[] = [
      [at(at(from, dir, mid), dir + TURN / 4, halfL(f) + halfL(f)), mid],
      [at(at(from, dir, mid + halfL(f) / 2), dir - TURN / 4, halfL(f)), mid + halfL(f) / 2],
      [at(at(from, dir, nearest - halfL(f)), dir + TURN / 4, halfL(f)), nearest],
      [at(at(from, dir, furthest + halfL(f)), dir - TURN / 4, halfL(f)), furthest],
      [at(at(from, dir, -halfL(f)), dir + TURN / 4, halfL(f)), nearest],
    ];
    isAskew(f, st, from);
    for (const [knight, along] of cases) {
      const got = ask(f, from, knight);
      expect(got.lee).not.toBeNull();
      expect(got.to).toHaveLength(1);
      expect(got.to[0]!.x).toBeCloseTo(from.x + Math.cos(dir) * along, 2);
      expect(got.to[0]!.y).toBeCloseTo(from.y + Math.sin(dir) * along, 2);
      expect(got.near).toEqual([halfL(f) - f.data.number('rider_hurt_radius_L')]);
      expect(ask(f, from, knight, false).lee).toBeNull();
      expect(s(f).lee).toBeNull();
    }
  });
});

