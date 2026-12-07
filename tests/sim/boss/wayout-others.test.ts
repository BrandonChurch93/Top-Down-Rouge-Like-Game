// READING C (the lead's ruling of Dec 7, 2026, 12:39 PM MT, and his word of 12:48 PM MT on the four picks):
// the way-out check of a boss reads the shapes of OTHER bodies by the ticks they hurt. The plan:
// game-plan/ENEMIES-bosses.md l.144 ("by a path clear of the ring wall, map walls, solid blocks and every
// mark live then"), l.145 (the plain attack, then the rest) and game-plan/ENEMIES-behaviours.md l.39
// ("checking swept travel against solids and hazard start/end times", "A standstill answer counts if it
// remains safe").
//   PLACES: a shape of another body that still hurts after the knight sets out forbids its ground, grown
//     by boss_safe_gap_L / 2, to the strike; one that has ended by the tick he sets out forbids none.
//   THE PATH, BY TIME: no stride of his way touches a shape of another body on a tick it hurts, by his own
//     hurt circle (rider_hurt_radius_L, no pad); he may wait where he stands, the ticks waited taken from
//     his reach, and a knight who stands inside a blow as the tell locks may wait that blow out.
//   NOT READ: a hazard that never hurts (an `effect`), one that is spent, one seen and hurting no more, one
//     that first hurts after the strike; and, until the step after, the earlier marks of the boss himself.
//
// The check is asked through the frame's own hand (FRAME.wayOut), as a role asks it. No number of the game
// is typed: every size is a share of the reach, of the knight's hurt circle or of a width of the settings.
import { describe, expect, it } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { NO_MAKER, addHazard } from '../../../src/sim/contract/index';
import type { BossFight, Hazard, HazardShape, Shape, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter } from './helpers';
import type { BossFixture } from './helpers';

const TURN = 2 * Math.PI;
/** The tell of the test, in reach margins: long enough for a ride with ticks to spare. A length of the test. */
const TELLS = 5;
/** A few ticks either side of a tick the test works out: what a rounding may move. A slack of the test. */
const FEW = 3;

interface Scene {
  f: BossFixture;
  fight: BossFight;
  now: number;
  /** The tick of the strike, and the last tick of his reach. */
  strike: number;
  reachTicks: number;
  /** The knight, the handed mark (a circle he stands in, off its middle), and the ticks his ride out of it leaves to spare. */
  knight: Vec;
  mark: Shape;
  tellS: number;
  spare: number;
  stride: number;
  reach: number;
  hurt: number;
  /** The middle and the radius of the handed mark. */
  middle: Vec;
  r: number;
  asked: () => boolean;
}

/**
 * The giant's fight of the fixture's level, its ring locked. The knight stands half way out from the ring's
 * middle on the side away from the boss; the handed mark is a circle half his reach in radius whose middle
 * lies a quarter of his reach behind him, toward the wall: his way out is the ride toward the ring's middle.
 */
function scene(): Scene {
  const f = bossFixture();
  const body = enter(f, 0);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  body.pos = { x: ring.x + ring.r / 2, y: ring.y };
  body.prev = { ...body.pos };
  const n = f.data.number;
  const stride = n('knight_ride_speed_L_s') / f.data.stepHz;
  const tellS = n('boss_reach_margin_s') * TELLS;
  const reach = (tellS - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s');
  const r = reach / 2;
  const knight = at(ring, TURN / 2, ring.r / 2);
  const middle = at(knight, TURN / 2, r / 2);
  const mark: Shape = { kind: 'circle', x: middle.x, y: middle.y, r };
  // His pivot rides to the nearest point of the clear disk (LR471 (1) point 2).
  const ride = r / 2 + n('boss_safe_gap_L') / 2 - n('way_out_clear_L') / 2;
  const now = f.state.clock.tick;
  return {
    f, fight, now, strike: now + f.ctx.ticks(tellS), reachTicks: Math.round(reach / stride), knight, mark, tellS, stride, reach, hurt: n('rider_hurt_radius_L'), middle, r,
    spare: Math.floor((reach - ride) / stride),
    asked: () => FRAME.wayOut(f.state, f.ctx, fight, knight, tellS, [mark]),
  };
}

/** A shape of another body that hurts on the ticks from `from` up to and not on `to`. */
function blow(s: Scene, shape: HazardShape, from: number, to: number, more: Partial<Hazard> = {}): Hazard {
  return addHazard(s.f.state, {
    ownerId: NO_MAKER, owner: 'enemies', attack: 'a blow of the test', class: 'Graze', phase: from <= s.now ? 'live' : 'tell',
    shape, liveAt: from, endAt: to, once: false, own: {}, ...more,
  });
}

/** The ground beyond the handed mark, out to twice his reach: every place his ride out could end at. */
const beyond = (s: Scene): Shape => ({ kind: 'ring', x: s.middle.x, y: s.middle.y, rInner: s.r, rOuter: s.r + s.reach * 2 });
/** A band round the knight that he stands clear of, inside the handed mark: every way out crosses it. */
const band = (s: Scene): Shape => ({ kind: 'ring', x: s.knight.x, y: s.knight.y, rInner: s.hurt * 2, rOuter: s.hurt * 3 });
/** A blow he stands inside, wider than any ride of his. */
const over = (s: Scene): Shape => ({ kind: 'circle', x: s.knight.x, y: s.knight.y, r: s.reach * 2 });

describe('the scene of the test', () => {
  it('with no shape of another body the knight is aimed at, with ticks of his reach to spare; the band lies inside the handed mark and he stands clear of it', () => {
    const s = scene();
    expect(s.asked()).toBe(true);
    expect(s.spare).toBeGreaterThan(FEW * 4);
    expect(s.spare).toBeLessThan(s.reachTicks - FEW * 4);
    // The band forbids no place the handed mark leaves, and his ride ends clear of it.
    expect(s.hurt * 3).toBeLessThan(s.r / 2);
    expect(s.hurt).toBeGreaterThan(0);
  });
});

describe('the places: a shape of another body that hurts still when he sets out forbids its ground to the strike (ENEMIES-bosses.md l.144)', () => {
  it('a shape of another body over every place his ride could end at, which hurts on no tick of his ride and hurts at the strike: none', () => {
    const s = scene();
    blow(s, beyond(s), s.strike - 1, s.strike + 1);
    expect(s.asked()).toBe(false);
  });

  it('the same of a body of the field and of a body with an id of its own that is not the boss: none', () => {
    const s = scene();
    blow(s, beyond(s), s.strike - 1, s.strike + 1, { ownerId: s.fight.enemyId + [s].length });
    expect(s.asked()).toBe(false);
  });

  it('a strip of floor between the handed mark and a shape of another body that hurts at the strike counts from boss_safe_gap_L wide, and no narrower, though his hurt circle would stand in it', () => {
    const gap = (s: Scene): number => s.f.data.number('boss_safe_gap_L');
    const strip = (s: Scene, wide: number): Shape => ({ kind: 'ring', x: s.middle.x, y: s.middle.y, rInner: s.r + wide, rOuter: s.r + wide + s.reach * 2 });
    const narrow = scene();
    const less = gap(narrow) * (1 - 1 / 8);
    // His hurt circle stands in the narrow strip clear of both: it is the width between two danger marks that refuses it.
    expect(less).toBeGreaterThan(narrow.hurt * 2);
    blow(narrow, strip(narrow, less), narrow.strike - 1, narrow.strike + 1);
    expect(narrow.asked()).toBe(false);
    const wide = scene();
    blow(wide, strip(wide, gap(wide) * (1 + 1 / 8)), wide.strike - 1, wide.strike + 1);
    expect(wide.asked()).toBe(true);
  });

  it('the same shape ended by the tick he sets out forbids no place: he waits the tick it hurts and is aimed at', () => {
    const s = scene();
    blow(s, beyond(s), s.now, s.now + 2);
    expect(s.asked()).toBe(true);
  });

  it('the same shape ended before the lock, or first hurting after the strike, is not read', () => {
    const ended = scene();
    blow(ended, beyond(ended), ended.now - 2, ended.now);
    expect(ended.asked()).toBe(true);
    const late = scene();
    blow(late, beyond(late), late.strike + 1, late.strike + 2);
    expect(late.asked()).toBe(true);
  });

  it('a hazard that never hurts, one that is spent and one seen and hurting no more are not read', () => {
    for (const more of [{ effect: 'none' }, { effect: 'slow', share: 1 / 2 }, { effect: 'solid' }, { phase: 'spent' }, { once: true, seen: 'spent' }] as Partial<Hazard>[]) {
      const s = scene();
      blow(s, beyond(s), s.strike - 1, s.strike + 1, more);
      expect(s.asked(), JSON.stringify(more)).toBe(true);
    }
  });

  it("an earlier mark of the boss himself is not read: the step after this one (the lead's ruling of Dec 7, 2026, 12:39 PM MT)", () => {
    const s = scene();
    blow(s, beyond(s), s.strike - 1, s.strike + 1, { owner: 'boss', ownerId: s.fight.enemyId });
    expect(s.asked()).toBe(true);
    // The giant's inherited move is laid by the enemies' module under the boss's own id: his own too.
    const t = scene();
    blow(t, beyond(t), t.strike - 1, t.strike + 1, { ownerId: t.fight.enemyId });
    expect(t.asked()).toBe(true);
  });
});

describe('the path, by time: no stride touches a shape of another body on a tick it hurts (ENEMIES-behaviours.md l.39)', () => {
  it('a band across every way out that hurts from the lock through the strike: none', () => {
    const s = scene();
    blow(s, band(s), s.now, s.strike + 1);
    expect(s.asked()).toBe(false);
  });

  it('the same band hurting only from the tick after he has crossed it: he is aimed at', () => {
    const s = scene();
    const crossed = Math.ceil((s.hurt * 4) / s.stride) + FEW;
    blow(s, band(s), s.now + crossed, s.strike + 1);
    expect(crossed).toBeLessThan(s.reachTicks);
    expect(s.asked()).toBe(true);
  });

  it('the same band hurting from the tick before he would be across it: none', () => {
    const s = scene();
    // He is across the inner edge once he has ridden a hurt circle's width; the band hurts from the first tick.
    blow(s, band(s), s.now + 1, s.strike + 1);
    expect(s.asked()).toBe(false);
  });

  it('a band that ends while his reach still holds the ride after it: he waits where he stands and is aimed at', () => {
    const s = scene();
    blow(s, band(s), s.now, s.now + s.spare - FEW);
    expect(s.asked()).toBe(true);
  });

  it('a band that ends too late for the ride after it, though before the strike: none', () => {
    const s = scene();
    const end = s.now + s.spare + FEW;
    expect(end).toBeLessThan(s.strike);
    blow(s, band(s), s.now, end);
    expect(s.asked()).toBe(false);
  });
});

describe("the knight who stands inside a blow as the tell locks (the lead's condition (2) of Dec 7, 2026, 12:39 PM MT)", () => {
  it('inside the blow of another body that ends before his reach runs out he is still aimed at: a way by time', () => {
    const s = scene();
    blow(s, over(s), s.now - 1, s.now + s.spare - FEW);
    expect(s.asked()).toBe(true);
  });

  it('inside a blow that outlasts his reach: none', () => {
    const s = scene();
    blow(s, over(s), s.now - 1, s.now + s.reachTicks + FEW);
    expect(s.asked()).toBe(false);
  });

  it('inside a blow that ends before his reach runs out and too late for the ride out of the handed mark: none', () => {
    const s = scene();
    blow(s, over(s), s.now - 1, s.now + s.spare + FEW);
    expect(s.asked()).toBe(false);
  });

  it('he may wait out the blow he stands in and no other: a second blow that comes over the place he waits at, and ends before the first, answers none', () => {
    const s = scene();
    // The second blow comes when a knight who rode off at the lock is clear of it, and while the first still hurts.
    const comes = Math.ceil((s.hurt * 2) / s.stride) + FEW;
    expect(comes + FEW * 2).toBeLessThan(s.spare - FEW);
    const second = (of: Scene): Hazard => blow(of, { kind: 'circle', x: of.knight.x, y: of.knight.y, r: of.hurt }, of.now + comes, of.now + comes + FEW);
    blow(s, over(s), s.now - 1, s.now + s.spare - FEW);
    second(s);
    expect(s.asked()).toBe(false);
    // The second blow alone, which he does not stand in at the lock: he rides off before it comes, and is aimed at.
    const t = scene();
    second(t);
    expect(t.asked()).toBe(true);
  });
});
