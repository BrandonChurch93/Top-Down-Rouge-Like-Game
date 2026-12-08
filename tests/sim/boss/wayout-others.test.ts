// READING C (the lead's ruling of Dec 7, 2026, 12:39 PM MT, and his word of 12:48 PM MT on the four picks):
// the way-out check of a boss reads the shapes of OTHER bodies by the ticks they hurt; and, by his rulings of
// 7:14 PM MT, a guard's blow to come from the first frame of its tell (Q1) and the earlier marks of the boss
// himself (Q2), each as another body's shape is read. The plan:
// game-plan/ENEMIES-bosses.md l.144 ("by a path clear of the ring wall, map walls, solid blocks and every
// mark live then"), l.145 (the plain attack, then the rest) and game-plan/ENEMIES-behaviours.md l.39
// ("checking swept travel against solids and hazard start/end times", "A standstill answer counts if it
// remains safe").
//   PLACES: a shape of another body that still hurts after the knight sets out forbids its ground, grown
//     by boss_safe_gap_L / 2, to the strike; one that has ended by the tick he sets out forbids none.
//   THE PATH, BY TIME: no stride of his way touches a shape of another body on a tick it hurts, by his own
//     hurt circle (rider_hurt_radius_L, no pad); he may wait where he stands, the ticks waited taken from
//     his reach, and a knight who stands inside a blow as the tell locks may wait that blow out.
//   A BLOW TO COME (Q1; ENEMIES-behaviours.md l.37, ENEMIES-bosses.md l.485): a guard in the tell of a card
//     that lays no mark has no shape on the field before its strike; the enemies' module says the shape, the
//     tick it goes live and the tick it ends, and the check reads it as a hazard in its tell. The call is
//     OWED by the contract (working name `toldBlows`): the test lays it on the fixture's enemies as a stub.
//   HIS OWN (Q2; l.144 "every mark live then"): a hazard of owner 'boss', his or a part's, and the giant's
//     inherited move, which the enemies' module lays under his id.
//   CAUGHT (the lead's ruling of Dec 7, 2026, 8:19 PM MT, his conditions (5) to (7); l.144 "Every tell leaves
//     a way out the player can see", l.145): a shape that lies over him at the lock and that he cannot clear
//     before it hurts (it hurts then, or no ride clears it in time) refuses neither his wait in it nor his
//     ride OUT of it, up to the tick he is first clear of it; then it refuses again. Its ground is no place.
//     One that lies over him and that he CAN clear is read as every other. No hit moves him
//     (rider_hit_push_L; BALANCE-feel.md l.252), so his reach is the same after the old mark's hit.
//   NOT READ: a hazard that never hurts (an `effect`), one that is spent, one seen and hurting no more, one
//     that first hurts after the strike.
//   THE KNOWN GAP (the lead's ruling of Dec 7, 2026, 8:06 PM MT, conditions (1) and (2)): a bolt of the
//     Tracking Burst in flight is written anew each tick and is read where it lies at the lock; what is not
//     read is the ground it flies on to, for the ticks it has left. Those are held here on every Marksman
//     of the data: at most the card's own strike time, fewer than the ticks of boss_reach_margin_s; and on
//     LA7.5, whose bolt flies in pieces, at most the ticks measured on the stored ride of that level.
//
// The check is asked through the frame's own hand (FRAME.wayOut), as a role asks it. No number of the game
// is typed: every size is a share of the reach, of the knight's hurt circle or of a width of the settings.
import { describe, expect, it } from 'vitest';
import { kitCard, kitCardNumber, levels } from '../../../src/data/index';
import { FRAME } from '../../../src/sim/boss/index';
import { NO_MAKER, addHazard } from '../../../src/sim/contract/index';
import type { BossFight, Ctx, Hazard, HazardShape, LevelId, Shape, State, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter, tick } from './helpers';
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

/** What the enemies' module says of a blow to come (the call owed by the contract; src/sim/boss/index.ts, ToldBlow). */
interface Told { ownerId: number; shape: HazardShape; liveAt: number; endAt: number }

/** Lays the reader on the fixture's enemies: it answers the list handed, and counts its askings. */
function tells(s: Scene, list: () => readonly Told[]): { asked: number } {
  const seen = { asked: [].length };
  (s.f.ctx.modules.enemies as { toldBlows?: (state: State, ctx: Ctx) => readonly Told[] }).toldBlows = (state, ctx) => {
    expect(state).toBe(s.f.state);
    expect(ctx).toBe(s.f.ctx);
    seen.asked += 1;
    return list();
  };
  return seen;
}

/** An id of a body that is not the boss. */
const guard = (s: Scene): number => s.fight.enemyId + [s].length;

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

describe("the boss's own earlier marks are read as another body's (the lead's ruling of Dec 7, 2026, 7:14 PM MT, Q2; ENEMIES-bosses.md l.144 \"every mark live then\")", () => {
  /** An earlier mark of the boss himself, of a part of his, and the giant's inherited move (laid by the enemies' module under his id). */
  const OWN: ((s: Scene) => Partial<Hazard>)[] = [
    (s) => ({ owner: 'boss', ownerId: s.fight.enemyId }),
    (s) => ({ owner: 'boss', ownerId: guard(s) }),
    (s) => ({ owner: 'enemies', ownerId: s.fight.enemyId }),
  ];

  it('a mark of his that is live at the lock and hurts at the strike, over every place his ride could end at: none', () => {
    for (const own of OWN) {
      const s = scene();
      blow(s, beyond(s), s.now - 1, s.strike + 1, own(s));
      expect(s.asked(), JSON.stringify(own(s))).toBe(false);
    }
  });

  it('a mark of his that is told at the lock and goes live before the strike forbids its ground too (a pick: the strict side)', () => {
    for (const own of OWN) {
      const s = scene();
      blow(s, beyond(s), s.strike - 1, s.strike + 1, own(s));
      expect(s.asked(), JSON.stringify(own(s))).toBe(false);
    }
  });

  it('a mark of his that has ended by the tick the knight sets out, or first hurts after the strike, forbids nothing', () => {
    for (const own of OWN) {
      const ended = scene();
      blow(ended, beyond(ended), ended.now, ended.now + 2, own(ended));
      expect(ended.asked()).toBe(true);
      const late = scene();
      blow(late, beyond(late), late.strike + 1, late.strike + 2, own(late));
      expect(late.asked()).toBe(true);
    }
  });

  it('a hazard of his that never hurts, one that is spent and one seen and hurting no more are not read', () => {
    for (const more of [{ effect: 'none' }, { effect: 'slow', share: 1 / 2 }, { effect: 'solid' }, { phase: 'spent' }, { once: true, seen: 'spent' }] as Partial<Hazard>[]) {
      const s = scene();
      blow(s, beyond(s), s.strike - 1, s.strike + 1, { ...more, owner: 'boss', ownerId: s.fight.enemyId });
      expect(s.asked(), JSON.stringify(more)).toBe(true);
    }
  });

  it('the path, by time: a band of his across every way out that hurts from the lock through the strike answers none; one that ends while his reach still holds the ride after it is waited out', () => {
    for (const own of OWN) {
      const shut = scene();
      blow(shut, band(shut), shut.now, shut.strike + 1, own(shut));
      expect(shut.asked(), JSON.stringify(own(shut))).toBe(false);
      const open = scene();
      blow(open, band(open), open.now, open.now + open.spare - FEW, own(open));
      expect(open.asked(), JSON.stringify(own(open))).toBe(true);
      const late = scene();
      blow(late, band(late), late.now, late.now + late.spare + FEW, own(late));
      expect(late.asked(), JSON.stringify(own(late))).toBe(false);
    }
  });
});

describe("a guard's blow to come counts from the first frame of its tell (the lead's ruling of Dec 7, 2026, 7:14 PM MT, Q1; ENEMIES-behaviours.md l.37, ENEMIES-bosses.md l.485)", () => {
  it('a blow to come over every place his ride could end at, live by the strike: none; the enemies are asked with the state and the frame', () => {
    const s = scene();
    const seen = tells(s, () => [{ ownerId: guard(s), shape: beyond(s), liveAt: s.strike - 1, endAt: s.strike + 1 }]);
    expect(s.asked()).toBe(false);
    expect(seen.asked).toBeGreaterThan([].length);
  });

  it('the same field with an enemies module that says no blow, and with one that has no such call: he is aimed at', () => {
    const none = scene();
    tells(none, () => []);
    expect(none.asked()).toBe(true);
    const without = scene();
    expect((without.f.ctx.modules.enemies as { toldBlows?: unknown }).toldBlows).toBeUndefined();
    expect(without.asked()).toBe(true);
  });

  it("an entry under the boss's own id is left out: his own tells are the marks the check is handed", () => {
    const s = scene();
    tells(s, () => [{ ownerId: s.fight.enemyId, shape: beyond(s), liveAt: s.strike - 1, endAt: s.strike + 1 }]);
    expect(s.asked()).toBe(true);
  });

  it('a blow to come that first hurts after the strike, or has ended by the tick he sets out, is not read', () => {
    const late = scene();
    tells(late, () => [{ ownerId: guard(late), shape: beyond(late), liveAt: late.strike + 1, endAt: late.strike + 2 }]);
    expect(late.asked()).toBe(true);
    const ended = scene();
    tells(ended, () => [{ ownerId: guard(ended), shape: beyond(ended), liveAt: ended.now, endAt: ended.now + 2 }]);
    expect(ended.asked()).toBe(true);
  });

  it('the path, by time: a band to come across every way out, live from the tick after the lock through the strike: none', () => {
    const s = scene();
    tells(s, () => [{ ownerId: guard(s), shape: band(s), liveAt: s.now + 1, endAt: s.strike + 1 }]);
    expect(s.asked()).toBe(false);
  });

  it('the same band going live only once he has crossed it: he is aimed at', () => {
    const s = scene();
    const crossed = Math.ceil((s.hurt * 4) / s.stride) + FEW;
    tells(s, () => [{ ownerId: guard(s), shape: band(s), liveAt: s.now + crossed, endAt: s.strike + 1 }]);
    expect(s.asked()).toBe(true);
  });

  it('a band to come that ends while his reach still holds the ride after it is waited out; one that ends too late is not', () => {
    const open = scene();
    tells(open, () => [{ ownerId: guard(open), shape: band(open), liveAt: open.now + 1, endAt: open.now + open.spare - FEW }]);
    expect(open.asked()).toBe(true);
    const late = scene();
    tells(late, () => [{ ownerId: guard(late), shape: band(late), liveAt: late.now + 1, endAt: late.now + late.spare + FEW }]);
    expect(late.asked()).toBe(false);
  });

  it('every entry of the list is read, and one body may stand in it more than once (a shot is one entry a ray): the second entry of the same body shuts the way the first leaves', () => {
    const s = scene();
    const harmless: Told = { ownerId: guard(s), shape: beyond(s), liveAt: s.strike + 1, endAt: s.strike + 2 };
    const shuts: Told = { ownerId: guard(s), shape: beyond(s), liveAt: s.strike - 1, endAt: s.strike + 1 };
    tells(s, () => [harmless, shuts]);
    expect(s.asked()).toBe(false);
    const first = scene();
    tells(first, () => [{ ...harmless, ownerId: guard(first), shape: beyond(first) }]);
    expect(first.asked()).toBe(true);
  });

  it('a blow to come and a hazard on the field are read together: each alone leaves a way, the two shut it', () => {
    // The band hurts from the lock and ends in time; the blow to come lies over the place he waits at while it does.
    const first = scene();
    const comes = Math.ceil((first.hurt * 2) / first.stride) + FEW;
    const wait = (of: Scene): Told => ({ ownerId: guard(of), shape: { kind: 'circle', x: of.knight.x, y: of.knight.y, r: of.hurt }, liveAt: of.now + comes, endAt: of.now + comes + FEW });
    const both = scene();
    expect(comes + FEW * 2).toBeLessThan(both.spare - FEW);
    blow(both, band(both), both.now, both.now + both.spare - FEW);
    tells(both, () => [wait(both)]);
    expect(both.asked()).toBe(false);
    const hazard = scene();
    blow(hazard, band(hazard), hazard.now, hazard.now + hazard.spare - FEW);
    expect(hazard.asked()).toBe(true);
    const told = scene();
    tells(told, () => [wait(told)]);
    expect(told.asked()).toBe(true);
  });
});

describe("the knight caught in a mark as the tell locks (the lead's ruling of Dec 7, 2026, 8:19 PM MT, conditions (5) to (7); ENEMIES-bosses.md l.144, l.145)", () => {
  /** His own earlier mark, a part's, the giant's inherited move, and another body's: one reading for all. */
  const MAKERS: ((s: Scene) => Partial<Hazard>)[] = [
    (s) => ({ owner: 'boss', ownerId: s.fight.enemyId }),
    (s) => ({ owner: 'boss', ownerId: guard(s) }),
    (s) => ({ owner: 'enemies', ownerId: s.fight.enemyId }),
    () => ({}),
  ];
  /** A mark laid on the knight's own place, as an aimed blow is: he stands at its middle; it forbids no place the handed mark leaves. */
  const onHim = (s: Scene): Shape => ({ kind: 'circle', x: s.knight.x, y: s.knight.y, r: s.hurt * 2 });
  /** The ticks a ride on open floor takes to clear `onHim`: its radius and his own hurt circle. */
  const clears = (s: Scene): number => Math.ceil((s.hurt * 3) / s.stride);

  it('the scene: the mark on him forbids no place the handed mark leaves, and a ride clears it with ticks either side', () => {
    const s = scene();
    expect(s.hurt * 2).toBeLessThan(s.r / 2);
    expect(clears(s) - FEW).toBeGreaterThan([].length);
    expect(clears(s) + FEW).toBeLessThan(s.spare);
  });

  it('a told mark on him that goes live before any ride clears it (the next line of a burst, the next keg of a volley) and hurts through the strike: he is aimed at', () => {
    for (const maker of MAKERS) {
      const s = scene();
      blow(s, onHim(s), s.now + clears(s) - FEW, s.strike + 1, maker(s));
      expect(s.asked(), JSON.stringify(maker(s))).toBe(true);
    }
  });

  it("a guard's blow to come on him that no ride clears before it is live: he is aimed at", () => {
    const s = scene();
    tells(s, () => [{ ownerId: guard(s), shape: onHim(s), liveAt: s.now + clears(s) - FEW, endAt: s.strike + 1 }]);
    expect(s.asked()).toBe(true);
  });

  it("ground that hurts where he stands, live at the lock and through the strike (the Charge's burning crack): he is aimed at, his ride out of it counted", () => {
    for (const maker of MAKERS) {
      const s = scene();
      blow(s, onHim(s), s.now - 1, s.strike + s.reachTicks, maker(s));
      expect(s.asked(), JSON.stringify(maker(s))).toBe(true);
    }
  });

  it('the place he must reach is clear of the mark he is caught in: one too wide for his reach, told or live, answers none', () => {
    for (const maker of MAKERS) {
      const told = scene();
      blow(told, over(told), told.now + 1, told.strike + 1, maker(told));
      expect(told.asked(), JSON.stringify(maker(told))).toBe(false);
      const live = scene();
      blow(live, over(live), live.now - 1, live.strike + 1, maker(live));
      expect(live.asked(), JSON.stringify(maker(live))).toBe(false);
    }
  });

  it('a told mark over him that a ride CAN clear is read as before: held where he stands past its live tick by a band he must wait out, none; the same mark too near in time to clear, with the same band, he is aimed at', () => {
    /** The mark on the place he waits at, and the band round it that hurts from the lock and ends in time for his ride. */
    const spot = (s: Scene): Shape => ({ kind: 'circle', x: s.knight.x, y: s.knight.y, r: s.hurt });
    const clear = (s: Scene): number => Math.ceil((s.hurt * 2) / s.stride);
    for (const maker of MAKERS) {
      const can = scene();
      expect(clear(can) + FEW).toBeLessThan(can.spare - FEW);
      expect(clear(can) - FEW).toBeGreaterThan([].length);
      blow(can, band(can), can.now, can.now + can.spare - FEW);
      blow(can, spot(can), can.now + clear(can) + FEW, can.strike + 1, maker(can));
      expect(can.asked(), JSON.stringify(maker(can))).toBe(false);
      const cannot = scene();
      blow(cannot, band(cannot), cannot.now, cannot.now + cannot.spare - FEW);
      blow(cannot, spot(cannot), cannot.now + clear(cannot) - FEW, cannot.strike + 1, maker(cannot));
      expect(cannot.asked(), JSON.stringify(maker(cannot))).toBe(true);
      // The mark he can clear, alone: he rides off before it is live.
      const alone = scene();
      blow(alone, spot(alone), alone.now + clear(alone) + FEW, alone.strike + 1, maker(alone));
      expect(alone.asked(), JSON.stringify(maker(alone))).toBe(true);
    }
  });

  it('a told mark with a hole, over him and too near in time, is never one he is caught in (the hole may be the nearer way: the strict side); the same mark whole, he is aimed at', () => {
    const holed = scene();
    const off = at(holed.knight, TURN / 4, holed.hurt * 4);
    blow(holed, { kind: 'holed', of: onHim(holed), hole: { kind: 'box', x: off.x, y: off.y, hx: holed.hurt, hy: [].length, w: holed.hurt } }, holed.now + 1, holed.strike + 1);
    expect(holed.asked()).toBe(false);
    const whole = scene();
    blow(whole, onHim(whole), whole.now + 1, whole.strike + 1);
    expect(whole.asked()).toBe(true);
  });

  it('once his circle is first clear of the blow he is caught in it refuses again: a ring he stands in the near side of, its far side across his one way out, answers none', () => {
    /**
     * The handed mark is a fan from a point behind him, open only in a narrow gap ahead: the nearest place
     * that counts lies on the gap's middle line. The ring lies ahead of him on that line, he in its near
     * side; his way crosses its hole, where his circle is clear of it, and then its far side.
     */
    const lay = (ringOf: (s: Scene, ring: Shape) => void): boolean => {
      const s = scene();
      const n = s.f.data.number;
      const g = n('boss_safe_gap_L') / 2;
      const h = s.hurt;
      const open = TURN / 32;
      const ring: Shape = { kind: 'ring', ...at(s.knight, [].length, h * 3), rInner: h * 2, rOuter: h * 4 };
      // The nearest place that counts in the gap lies its half width over the sine of its half angle from the fan's point.
      const behind = g / Math.sin(open) - (h * 3 + h * 4 + g) - h;
      expect(behind).toBeGreaterThan([].length);
      // His circle stands clear of the ring inside its hole for more than a stride, and the place is in his reach.
      expect(h * 2).toBeGreaterThan(s.stride * 2);
      expect(h * 8 + g).toBeLessThan(s.reach);
      const from = at(s.knight, TURN / 2, behind);
      const fan: Shape = { kind: 'sector', x: from.x, y: from.y, rInner: [].length, rOuter: s.reach * 4, dir: TURN / 2, halfAngle: TURN / 2 - open };
      ringOf(s, ring);
      return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, s.knight, s.tellS, [fan]);
    };
    // With no ring read he is aimed at: the gap is a way.
    expect(lay(() => undefined)).toBe(true);
    expect(lay((s, ring) => blow(s, ring, s.now - 1, s.strike + 1, { effect: 'none' }))).toBe(true);
    // The ring hurts from the lock through the strike: he is caught in its near side, clear of it in its hole, and its far side refuses him.
    expect(lay((s, ring) => blow(s, ring, s.now - 1, s.strike + 1))).toBe(false);
    expect(lay((s, ring) => blow(s, ring, s.now - 1, s.strike + 1, { owner: 'boss', ownerId: s.fight.enemyId }))).toBe(false);
    // A mark on him alone, which his way leaves once: he is aimed at.
    expect(lay((s) => blow(s, { kind: 'circle', x: s.knight.x, y: s.knight.y, r: s.hurt }, s.now - 1, s.strike + 1))).toBe(true);
  });

  it("he is caught only in a blow that lies over him at the lock: one that hurts then on the end of the shove's way out of the boss's body, and not over him, refuses that way (addendum 008 rule 3)", () => {
    const lay = (blown: boolean): boolean => {
      const s = scene();
      const body = s.f.state.enemies.find((e) => e.id === s.fight.enemyId)!;
      // He lies over the body, half its radius in from its edge on the side of the ring's middle.
      const knight = at(body.pos, TURN / 2, body.radius / 2);
      const way = (s.f.ctx.modules.rider as { shoveWay?: (state: State, ctx: Ctx, body: unknown, from?: Vec) => { at: Vec; far: number } | null }).shoveWay!(s.f.state, s.f.ctx, body, knight)!;
      expect(way.far).toBeGreaterThan(s.hurt * 2);
      expect(Math.ceil(way.far / s.stride) + FEW * 2).toBeLessThan(s.spare);
      if (blown) blow(s, { kind: 'circle', x: way.at.x, y: way.at.y, r: s.hurt }, s.now - 1, s.now + Math.ceil(way.far / s.stride) + FEW);
      return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, s.tellS, [s.mark]);
    };
    expect(lay(false)).toBe(true);
    expect(lay(true)).toBe(false);
  });

  it("no hit moves the knight (rider_hit_push_L): the reach he has after the old mark's hit is the reach the check gave him", () => {
    expect(bossFixture().data.number('rider_hit_push_L')).toBe([].length);
  });
});

describe("the known gap: a bolt in flight is read where it lies at the lock (the lead's ruling of Dec 7, 2026, 8:06 PM MT, conditions (1) and (2); src/sim/boss/index.ts, blowsOf)", () => {
  /** The ride of the test, in seconds of ticks: several loops of the Marksman. A length of the test. */
  const RIDE_S = 30;
  /**
   * The most ticks a bolt of the Tracking Burst in flight had left at a lock of replays/la7-5-all-seed-0.json,
   * as measured on Dec 7, 2026 (7 locks, 2 to 3 ticks): the land's bolt flies in pieces. A figure of that
   * measure, which the lead's condition (2) has held here so that a change of the role that widens it goes
   * red; no number of the game (the game's is the card's strike time, read below).
   */
  const LEFT_ON_LA7_5 = 3;

  /** The most ticks a bolt of the Tracking Burst that hurts has left, over a ride of a knight who stands still. */
  function left(level: LevelId, who: number): { seen: number; left: number; f: BossFixture } {
    const f = bossFixture({ level });
    enter(f, who);
    const burst = kitCard('M2').name;
    const got = { seen: [].length, left: [].length, f };
    for (let i = [].length; i < f.ctx.ticks(RIDE_S); i++) {
      tick(f);
      for (const h of f.state.hazards) {
        if (h.owner !== 'boss' || h.attack !== burst || h.phase !== 'live') continue;
        got.seen += 1;
        got.left = Math.max(got.left, h.endAt - f.state.clock.tick);
      }
    }
    return got;
  }

  it("on every Marksman of the data a bolt of the Tracking Burst that hurts has at most the ticks of the card's strike time left, and those are fewer than the ticks of boss_reach_margin_s; on LA7.5 at most the ticks measured", () => {
    let fights = [].length;
    for (const land of levels) {
      for (const lv of land.levels) {
        lv.fights.forEach((x, who) => {
          if (x.role !== 'Marksman') return;
          const level: LevelId = `LA${land.number}.${lv.level}`;
          const got = left(level, who);
          const most = Math.max([got].length, got.f.ctx.ticks(kitCardNumber('M2', 'Strike', 'time_s')));
          fights += 1;
          expect(got.seen, level).toBeGreaterThan(RIDE_S);
          expect(got.left, level).toBeGreaterThan([].length);
          expect(got.left, level).toBeLessThanOrEqual(most);
          expect(most, level).toBeLessThan(got.f.ctx.ticks(got.f.data.number('boss_reach_margin_s')));
          if (level === 'LA7.5') expect(got.left, level).toBeLessThanOrEqual(LEFT_ON_LA7_5);
        });
      }
    }
    expect(fights).toBeGreaterThan(levels.length);
  });
});
