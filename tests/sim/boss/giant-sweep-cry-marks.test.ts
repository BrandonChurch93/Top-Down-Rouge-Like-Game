// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 6 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): two lines of src/sim/boss/index.ts, of those both bosses of the first land run, that a
// change stood on through the lists, each held here by a scene that turns red with that change (MEASURED,
// see the record). Tests alone; no line of src.
//
// 1. WHERE THE CRY'S HELPERS ARE TOLD (game-plan/ENEMIES-bosses.md l.628, card G1: the entry marks stand at
//    as many points of the ring wall as the cap; src/sim/boss/index.ts, the Warcry's tell: "the first mark
//    stands half a step round from the line to the rider, the others at even steps from it"). The sweep's
//    change laid every mark on the other side of the ring's middle, east for west (`ring.x + cos(a) * ring.r`
//    to `-`): the marks still stood on the wall, as many, and evenly, so every scene that asked those things
//    held; and with the rider due east or west of the giant, as the older scenes have him, the marks even
//    stood on the same points, in another order. The scene: the rider off the axes and off every twelfth of
//    a turn; each mark is held to its own point of the wall, counted from the line to him.
//
// 2. A HIT THAT TAKES NOTHING (src/sim/boss/index.ts, `damage`, its first line: a body that is gone, a body
//    with no health left and a hit of no amount each end the hit there, with nothing dealt and nothing said).
//    The sweep's change asked two of the three at once (`enemy.hp <= 0 || hit.amount <= 0` to `&&`): a hit
//    of less than nothing went on to the giant's health and ADDED to it, and a hit on a giant with no health
//    left went on to his death a second time. No weapon sends either on the 24 rides the sweep's probe
//    plays, so every ride ended as before. The scenes: a hit of nothing and one of less than nothing on the
//    living giant; a hit on a giant whose health the test has set to nothing, his body not yet gone.
//
// No number of the game is typed: the cap, the ring, the range and the giant's health are read by name.
import { describe, expect, it, vi } from 'vitest';
import { at, bossBody, bossFixture, enter, events, hit, hookMeasure, own, planNumber, rideRound, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: the boss's fixture through one loop, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const TURN = 2 * Math.PI;
/**
 * Where the rider stands round the giant, in radians: on the side of the giant the older scenes have him on
 * (with him across the giant from there the fixture's giant never came to his cry: seen once in the making
 * of this scene, its cause not read), off the axes and off every twelfth of a turn. The test's own.
 */
const ROUND = TURN / 2 + 2 / 7;
/** How near a mark lies to its point, in digits after the point of an L: the engine's own sine against the machine's. A slack of the test. */
const CLOSE = 6;
/** A hit a test builds: any amount under the boss's health; no number of the game. */
const HIT = 10;

const away = (p: { x: number; y: number }, q: { x: number; y: number }): number => Math.hypot(p.x - q.x, p.y - q.y);

/** The giant in the ring, the rider inside the Hook's range at a turn round him. */
function giantWithRiderAt(round: number): BossFixture {
  const f = bossFixture();
  enter(f, 0);
  rideRound(f, hookMeasure('When', 'L') / 2, round);
  return f;
}

describe("the Warcry's entry marks stand where the card counts them (ENEMIES-bosses.md l.628; sweep 6 of O3041)", () => {
  it('each mark at its own point of the ring wall: the first half a step round from the line to the rider, the others at even steps on from it, the rider off the axes', () => {
    const f = giantWithRiderAt(ROUND);
    untilPhase(f, 'tell', 'warcry');
    const ring = f.state.boss!.ring!;
    const boss = bossBody(f).pos;
    const rider = f.state.rider.pos;
    const cap = planNumber('giant.warcry.helper_cap');
    const marks = own(f).marks;
    expect(marks.length).toBe(cap);
    // The line to the rider, as the giant locked it at the tell.
    const aim = own(f).aim;
    const line = Math.atan2(rider.y - boss.y, rider.x - boss.x);
    expect(Math.cos(aim - line)).toBeCloseTo(1, CLOSE);
    // The scene's own ground: he stands on no twelfth of a turn from the giant, where east and west are one set of points.
    const twelfths = (aim * 12) / TURN;
    expect(Math.abs(twelfths - Math.round(twelfths))).toBeGreaterThan(1 / 12);
    const step = TURN / cap;
    for (let k = 0; k < cap; k++) {
      const point = at(ring, aim + (k + 1 / 2) * step, ring.r);
      expect(marks[k]!.x, `mark ${k}, east and west`).toBeCloseTo(point.x, CLOSE);
      expect(marks[k]!.y, `mark ${k}, north and south`).toBeCloseTo(point.y, CLOSE);
      // And no mark of the cry lies on that point's twin across the ring's middle, east for west.
      const twin = { x: ring.x - (point.x - ring.x), y: point.y };
      for (const m of marks) expect(away(m, twin), `mark ${k}'s twin across the middle`).toBeGreaterThan(ring.r / cap / 12);
    }
  });
});

describe('a hit that takes nothing (src/sim/boss/index.ts, damage; sweep 6 of O3041)', () => {
  it('a hit of no amount, and one of less than none, deals nothing to the living giant, adds nothing to his health and says nothing', () => {
    const f = giantWithRiderAt(Math.PI);
    untilPhase(f, 'tell', 'hook');
    const body = bossBody(f);
    const health = body.hp;
    expect(health).toBeGreaterThan(HIT);
    const said = f.ctx.events.length;
    for (const amount of [0, -HIT]) {
      expect(hit(f, amount), `a hit of ${amount}`).toEqual({ dealt: 0, killed: false });
      expect(body.hp, `his health after a hit of ${amount}`).toBe(health);
    }
    expect(f.ctx.events.length).toBe(said);
    // The scene's own ground: a hit of an amount does take it off him and is said.
    expect(hit(f, HIT).dealt).toBeGreaterThan(0);
    expect(body.hp).toBeLessThan(health);
    expect(events(f, 'enemyHit').length).toBeGreaterThan(0);
  });

  it('a hit on a giant with no health left, his body not yet gone, deals nothing and kills nobody a second time', () => {
    const f = giantWithRiderAt(Math.PI);
    untilPhase(f, 'tell', 'hook');
    const body = bossBody(f);
    // The test's own hand: no health left, the body still on the field (what the line's second word asks).
    body.hp = 0;
    expect(body.gone).toBeFalsy();
    const said = f.ctx.events.length;
    expect(hit(f, HIT)).toEqual({ dealt: 0, killed: false });
    expect(f.ctx.events.length).toBe(said);
    expect(body.gone).toBeFalsy();
    expect(f.state.boss!.stage).toBe('fight');
  });
});
