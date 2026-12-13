// THE SWEEP OF CHANGES OVER THE GIANT OF LEVEL 1, SWEEP 2 (the keeper's row O3041; the lead's br192 of
// Dec 11, 2026): three lines of the way-out check (src/sim/boss/index.ts) that a change stood on through
// the lists, each held here by a scene that turns red with that change (MEASURED, see the record). Tests
// alone; no line of src. The check is asked through the frame's own hand (FRAME.wayOut), as a role asks it.
//
// 1. THE TICK HE SETS OUT AFTER THE SHOVE (kit/addenda/008-a-boss-over-the-knight.md rule 3: the way out of
//    the body is the shove's own, "the check never counts him clear sooner than the game's own movement
//    brings him clear"; game-plan/ENEMIES-bosses.md l.144 "by a path clear of ... every mark live then"). A
//    knight who lies over the boss's body is at the end of the shove's way after the ticks of that way, and
//    his ride on begins then. The sweep's change counted his ride from that many ticks BEFORE the lock
//    (`now + shoved` to `-`): a blow that begins to hurt on the end of the shove's way just as he comes there
//    was ridden out of before he had come. The scenes: no blow, a way; a blow from the tick after he comes
//    there, none; the same blow begun only after a ride from there is clear of it, a way.
//    THE TICK HE COMES THERE IS A TICK OF THE SHOVE'S WAY (wayOutOf: "he is read on the straight line from his
//    place to its end, a tick a share"). Sweep 7's change left the way's last tick unread (`i <= shoved` to
//    `<`): a blow that hurts at its end on that one tick alone, begun as he comes there and over on the tick
//    after, refused nothing. The scene: that blow of one tick, none.
//
// 2. A BLOW HE IS CAUGHT IN, WAITED OUT WHERE HE STANDS (the lead's yes of Dec 7, 2026, 12:48 PM MT, Q2, and
//    his ruling of 8:19 PM MT, as src/sim/boss/index.ts wayOutOf holds them: "he may wait where he stands and
//    set out on the tick before a shape read by its ticks ends"; a blow he is caught in "refuses neither his
//    wait in it nor his ride OUT of it"). A knight who needs no ride, under a blow that hurts from the lock
//    and ends inside his reach: he waits it out, and his stand from the tick it hurts no more is clear. The
//    sweep's change read his stand from two ticks sooner (`timed.out + i + 1` to `- 1`), the last ticks of
//    the blow he waited out, and refused him. The scenes: no blow, a way; the blow that ends in his reach, a
//    way; one that ends a few ticks past his reach, none; one that hurts through the strike, none.
//    THE WAITS ARE TRIED SHORTEST FIRST (the same lines: "the waits tried are none and one for each such end",
//    and a wait past his reach ends the trying). Sweep 3's change of the waits' order (`a - b` to `a + b` in
//    their sort) left them in the order the blows were laid: with a second blow far across the ring, laid
//    FIRST and hurting through the strike, the long wait was tried before the short one and ended the
//    trying. The scene: that far blow and then the blow that ends in his reach, a way.
//
// 3. THE ROUND OF A FAN'S FAR CORNER (ENEMIES-bosses.md l.144, "at least boss_safe_gap_L ... wide between two
//    danger marks": the centre of a clear disk keeps half that from the mark). Past a far corner of a fan the
//    ground nearer the corner than that is neither the arc's nor the side's: the nearest clear place lies on
//    the round of that corner. The sweep's change laid the round of one corner elsewhere (`e2.x * fan.rOuter`
//    to `/`), and nothing asked for a knight who stands there. The scenes: at each far corner of a fan turned
//    three ways, a knight on the line that halves the corner; with the reach that gets him to the round and
//    not to the next nearest clear place, a way; with less than gets him to the round, none.
//
// 4. THE STAND AT A RIDE'S END, UP TO THE STRIKE (wayOutOf: "no tick of his way to the place, nor of his stand
//    there to the strike, may be struck"; the lead's yes of Dec 7, 2026, 12:48 PM MT, Q3: a shape read by its
//    ticks that hurts after he sets out "forbids its ground, grown by boss_safe_gap_L / 2"). Sweep 7's change
//    read his stand up to a tick before the lock (`now + ctx.ticks(tellS)` to `-`), so no tick of it, and it
//    stood: BY THE WIDTHS OF TODAY IT CHANGES NOTHING. He stands with his pivot no farther than half
//    way_out_clear_L from a place that counts; every blow that hurts after he set out keeps that place half
//    boss_safe_gap_L off; and half way_out_clear_L and his hurt circle together are less than that. The
//    clause holds that fact by the settings' names: should a width move so that a blow can lie over such a
//    stand, it turns red and the stand's ticks are owed a scene of their own.
//
// 5. A STRIDE STRAIGHT DOWN THE GROUND, ACROSS ITS LINE OF NO HEIGHT (wayOutOf's ride, ridesTo: "Held where
//    he is, by a solid's face or in the corner of a solid and the wall: he gets no nearer", told by how far a
//    stride moved him, in both parts). Sweep 9's change added the two heights of a stride where it takes the
//    one from the other (`next.y - y` to `+`): a knight who truly stood held was still refused, when his
//    ticks ran out, and it stood; but a stride straight along y from half a stride on one side of the line
//    y = 0 to half a stride on the other moved him by nothing in that sum, and he was called held. The ring
//    of the fixture lies about that line. The scenes: a knight under a round mark, straight above its
//    nearest clear place, a blow of another body far off so that his ride is read by its ticks; from half a
//    stride above the line, and from two other heights, a way; with a reach short of the ride, none.
//
// 6. THE REACH THE SHOVE TOOK IS NOT GIVEN BACK (addendum 008 rule 3: "the check never counts him clear sooner
//    than the game's own movement brings him clear"; wayOutOf: "the ticks waited are taken from his reach",
//    "the waits tried are none and one for each such end"). A wait is tried for a blow that ends after he
//    has come to the end of the shove's way, and for no other. Sweep 10's change (`wait > 0 && ...` to `||`)
//    let in a wait of fewer ticks than none, for a blow of another body that ends while he is still shoved:
//    his reach grew by those ticks, his ride set out before he had come there, and a knight shoved out of
//    the body was told a way to a place he cannot reach. The scenes: a knight over the body, the handed mark
//    about the end of the shove's way; the fewest ticks of reach that give him a way with no blow; with one
//    tick fewer, none, a blow far off that ends during the shove or no blow; with a few more, a way, that
//    blow or none.
//
// 7. A SHAPE THAT HURTS ON NO TICK FORBIDS NO GROUND (blowsOf: a shape hurts "from `from` up to and not on
//    `to`"; one whose end is its first tick hurts on none and is left out). Sweep 12's change let such a
//    shape in (`!(to > from)` to `>=`): it struck him on no tick, but its ground, grown by half
//    boss_safe_gap_L, was forbidden to his stand all the same, and a knight who stood by a clear place was
//    told none. Every older scene laid its blows with a tick or more. The scenes: a knight who needs no
//    ride and has the reach for none; a shape over him whose end is its first tick, a tick before the
//    strike: a way, as with no shape; the same shape with that one tick: none.
//
// 8. THE STRIKE'S OWN TICK (blowsOf: "It hurts on no tick after the lock and up to the strike"). NO CHANGE
//    OF A SWEEP: laid beside clause 7, where I first read the sweep's column on that line as its middle
//    part (`from > strike`). The line was drawn once, so that part was never changed by the tool; laid by
//    hand to `>=` it turns this scene red and no other of this file (MEASURED; the lists were not run with
//    it). The scenes: the same knight under a blow of one tick; begun the tick before the strike or on the
//    strike's own tick, none; begun the tick after it, a way, as with no blow.
//
// 9. THE RIDE OUT OF THE BODY THAT LEAVES NO REACH (addendum 008, rule 4, as wayOutOf holds it: "Where
//    neither side is free, or the ride out leaves no reach, the check fails"). Sweep 14's change let a knight
//    on whose ride out of the body ALL his reach went, to the last bit, go on to the check with a reach of
//    nothing (`if (reach <= 0) return null;` to `<`): where the shove sets him clear of the handed mark he
//    was told a way. It stood because no scene of the lists has a reach that is the shove's whole ticks of
//    strides to the last bit. The scenes: a knight over the body, the handed mark across the ring; the tell
//    whose reach is the shove's ticks of strides, found by the same sum the check makes and asked to be
//    nothing to the last bit: none; a tick of reach more: a way; a tick fewer: none. He lies at many depths
//    in the body and the sum comes to nothing at some of them alone: the others ask the tick more and the
//    tick fewer, and the clause asks that one at least was nothing.
//
// No number of the game is typed: every size is a share of the reach, of the knight's hurt circle, of the
// boss's body or of a width of the settings. The angles are the test's own, off the axes so that both parts
// of every place count.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { NO_MAKER, addHazard } from '../../../src/sim/contract/index';
import type { BossFight, Ctx, Enemy, Hazard, HazardShape, Shape, State, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: a few fixtures of the real loop on a loaded machine; no number of the game. */
const SCENES_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: SCENES_LIMIT_MS });

const TURN = 2 * Math.PI;
/** The tell of a scene with a ride in it, in reach margins: long enough for a ride with ticks to spare. A length of the test. */
const TELLS = 5;
/** A few ticks either side of a tick the test works out: what a rounding may move. A slack of the test. */
const FEW = 3;
/** The turns of the scenes, in radians: none on an axis or a diagonal. The test's own. */
const ANGLES = [1 / 3, TURN / 4 + 1 / 5, (TURN * 5) / 8 + 1 / 7] as const;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

interface Scene {
  f: BossFixture;
  body: Enemy;
  fight: BossFight;
  ring: { x: number; y: number; r: number };
  now: number;
  stride: number;
  hurt: number;
  margin: number;
  speed: number;
  /** Half boss_safe_gap_L: what the centre of a clear disk keeps from a mark. */
  fromDamage: number;
  /** Half way_out_clear_L: how near that centre his pivot must come. */
  half: number;
}

/** The giant's fight of the fixture's level, its ring locked, the boss set at a place. */
function scene(bossAt: (ring: { x: number; y: number; r: number }) => Vec): Scene {
  const f = bossFixture();
  const body = enter(f, 0);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  body.pos = bossAt(ring);
  body.prev = { ...body.pos };
  const n = f.data.number;
  return {
    f, body, fight, ring, now: f.state.clock.tick, stride: n('knight_ride_speed_L_s') / f.data.stepHz, hurt: n('rider_hurt_radius_L'),
    margin: n('boss_reach_margin_s'), speed: n('knight_ride_speed_L_s'), fromDamage: n('boss_safe_gap_L') / 2, half: n('way_out_clear_L') / 2,
  };
}

/** The sizes of the scene a turn lays (the boss a quarter of the ring from its middle), for a bound of a search. */
const s0 = (turn: number): Scene => scene((ring) => at(ring, turn, ring.r / 4));

/** A shape of another body that hurts on the ticks from `from` up to and not on `to`. */
function blow(s: Scene, shape: HazardShape, from: number, to: number): Hazard {
  return addHazard(s.f.state, {
    ownerId: NO_MAKER, owner: 'enemies', attack: 'a blow of the test', class: 'Graze', phase: from <= s.now ? 'live' : 'tell',
    shape, liveAt: from, endAt: to, once: false, own: {},
  });
}

describe("the way-out check by time: the knight over the boss's body, and the blow he waits out (ENEMIES-bosses.md l.144; addendum 008 rule 3)", () => {
  it("his ride on from the end of the shove's way begins when he has come there: a blow that hurts there from the tick after refuses him, one that hurts there on the one tick he comes refuses him, and the same blow begun after a ride from there is clear of it does not", () => {
    for (const turn of ANGLES) {
      const lay = (which: 'no blow' | 'as he comes' | 'on the one tick he comes' | 'after he is clear'): boolean => {
        const s = scene((ring) => at(ring, turn, ring.r / 4));
        const tellS = s.margin * TELLS;
        const reach = (tellS - s.margin) * s.speed;
        // The handed mark lies across the ring from the boss: he is clear of it where the shove sets him.
        const far = at(s.ring, turn + TURN / 2, s.ring.r / 2);
        const mark: Shape = { kind: 'circle', x: far.x, y: far.y, r: reach / 4 };
        // He lies over the body, half its radius from its middle, on a line off the axes.
        const knight = at(s.body.pos, turn + TURN / 3, s.body.radius / 2);
        const way = (s.f.ctx.modules.rider as { shoveWay?: (state: State, ctx: Ctx, body: unknown, from?: Vec) => { at: Vec; far: number } | null }).shoveWay!(s.f.state, s.f.ctx, s.body, knight)!;
        const ticks = Math.ceil(way.far / s.stride);
        const r = s.hurt / 4;
        // The strides of a ride from the blow's middle to where his hurt circle is clear of it.
        const clearOfIt = Math.ceil((r + s.hurt) / s.stride);
        // The blow does not lie over him at the lock: he is not caught in it.
        expect(away(way.at, knight), which).toBeGreaterThan(r + s.hurt + s.stride);
        // The scene has the ticks for it: the shove's way, the ride clear of the blow and on to a clear place.
        expect((ticks + clearOfIt + FEW * 2) * s.stride + r + s.fromDamage, which).toBeLessThan(reach);
        const strike = s.now + s.f.ctx.ticks(tellS);
        if (which === 'as he comes') blow(s, { kind: 'circle', x: way.at.x, y: way.at.y, r }, s.now + ticks + 1, strike + 1);
        // The last tick of the shove's way and no other: it hurts as his circle comes there, and is over.
        if (which === 'on the one tick he comes') blow(s, { kind: 'circle', x: way.at.x, y: way.at.y, r }, s.now + ticks, s.now + ticks + 1);
        if (which === 'after he is clear') blow(s, { kind: 'circle', x: way.at.x, y: way.at.y, r }, s.now + ticks + clearOfIt + FEW, strike + 1);
        return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [mark]);
      };
      expect(lay('no blow'), `turn ${turn}`).toBe(true);
      expect(lay('as he comes'), `turn ${turn}`).toBe(false);
      expect(lay('on the one tick he comes'), `turn ${turn}`).toBe(false);
      expect(lay('after he is clear'), `turn ${turn}`).toBe(true);
    }
  });

  it('a knight who needs no ride waits out a blow he is caught in where it ends inside his reach, and his stand is read from the tick it hurts no more, a far blow that ends later or none; one that ends past his reach, or hurts through the strike, refuses him', () => {
    for (const turn of ANGLES) {
      const lay = (which: 'no blow' | 'ends in his reach' | 'ends past his reach' | 'through the strike' | 'a far blow laid first'): boolean => {
        const s = scene((ring) => at(ring, turn + TURN / 2, ring.r / 2));
        const middle = at(s.ring, turn, s.ring.r / 4);
        const mark: Shape = { kind: 'circle', x: middle.x, y: middle.y, r: s.fromDamage };
        // He stands outside the mark, nearer the nearest clear place than his pivot must come to it: no ride is owed.
        const knight = at(middle, turn + TURN / 2 + 1 / 7, s.fromDamage * 2 + s.half / 2);
        // His reach: the ticks of the wait and half a stride, less than one stride of a ride after it.
        const tellS = s.margin + (FEW + 1 / 2) / s.f.data.stepHz;
        const on: HazardShape = { kind: 'circle', x: knight.x, y: knight.y, r: s.hurt };
        if (which === 'a far blow laid first') {
          // Beside the boss, across the ring from him, ending after every wait his reach holds. Its ground grown by the clear distance lies over no place his pivot is near enough to.
          const off = at(s.body.pos, turn + 1, s.body.radius + s.fromDamage * 2);
          expect(away(off, knight), which).toBeGreaterThan(s.fromDamage + s.hurt * 2 + s.half);
          blow(s, { kind: 'circle', x: off.x, y: off.y, r: s.hurt }, s.now - 1, s.now + s.f.ctx.ticks(tellS) + 1);
          blow(s, on, s.now - 1, s.now + FEW + 1);
        }
        if (which === 'ends in his reach') blow(s, on, s.now - 1, s.now + FEW + 1);
        if (which === 'ends past his reach') blow(s, on, s.now - 1, s.now + FEW + 1 + FEW);
        if (which === 'through the strike') blow(s, on, s.now - 1, s.now + s.f.ctx.ticks(tellS) + 1);
        return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [mark]);
      };
      expect(lay('no blow'), `turn ${turn}`).toBe(true);
      expect(lay('ends in his reach'), `turn ${turn}`).toBe(true);
      expect(lay('a far blow laid first'), `turn ${turn}`).toBe(true);
      expect(lay('ends past his reach'), `turn ${turn}`).toBe(false);
      expect(lay('through the strike'), `turn ${turn}`).toBe(false);
    }
  });
});

describe("the way out past a far corner of a fan (ENEMIES-bosses.md l.144: the centre of a clear disk keeps boss_safe_gap_L / 2 from the mark)", () => {
  it('a knight past a far corner of a fan, nearer the corner than the clear distance: the nearest clear place lies on the round of that corner; with the reach for it he has a way, with less he has none; both corners, the fan turned three ways', () => {
    /** The fan of the test: its length in clear distances, its half angle a share of a turn, and how far past the corner he stands, a share of the clear distance. */
    const LONG = 3;
    const HALF_ANGLE = TURN / 12;
    const PAST = 1 / 4;
    for (const dir of ANGLES) {
      for (const corner of [-1, 1] as const) {
        const s = scene((ring) => at(ring, dir + TURN / 2, ring.r / 2));
        const rOuter = s.fromDamage * LONG;
        // The fan's point lies behind the ring's middle, the boss behind that: its far corners lie in the open floor.
        const o = at(s.ring, dir + TURN / 2, rOuter / 2);
        const fan: Shape = { kind: 'sector', x: o.x, y: o.y, rInner: 0, rOuter, dir, halfAngle: HALF_ANGLE };
        // The side that ends in this corner, as a line from the point, and the way square to it out of the fan.
        const along = at({ x: 0, y: 0 }, dir + corner * HALF_ANGLE, 1);
        const outOf = at({ x: 0, y: 0 }, dir + corner * (HALF_ANGLE + TURN / 4), 1);
        const tip = { x: o.x + along.x * rOuter, y: o.y + along.y * rOuter };
        // He stands past the corner on the line that halves it: beyond the arc and beyond the side.
        const halves = { x: (along.x + outOf.x) / Math.SQRT2, y: (along.y + outOf.y) / Math.SQRT2 };
        const past = s.fromDamage * PAST;
        const knight = { x: tip.x + halves.x * past, y: tip.y + halves.y * past };
        const what = `the fan turned ${dir}, corner ${corner}`;
        // The ride to the round of the corner, and to the next nearest clear places: the arc's and the side's, each grown by the clear distance.
        const toRound = s.fromDamage - past - s.half;
        const toNext = s.fromDamage - past / Math.SQRT2 - s.half;
        const between = (toNext - toRound) / 2;
        // The scene is what it says: the round is the nearer by more than a rounding, and a ride is owed for it.
        expect(between, what).toBeGreaterThan(s.stride / 4);
        expect(toRound - between, what).toBeGreaterThan(0);
        // The round's own place lies on the floor and clear of the boss's body.
        const place = { x: tip.x + halves.x * s.fromDamage, y: tip.y + halves.y * s.fromDamage };
        expect(away(place, s.ring), what).toBeLessThan(s.ring.r - s.half - s.stride);
        expect(away(place, s.body.pos), what).toBeGreaterThan(s.body.radius + s.half + s.stride);
        const asked = (ride: number): boolean => FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, s.margin + ride / s.speed, [fan]);
        expect(asked(toRound + between), what).toBe(true);
        expect(asked(toRound - between), what).toBe(false);
      }
    }
  });
});

describe("a ride straight along the ground's second part, across its line of no height (ENEMIES-bosses.md l.144; wayOutOf's ride by time)", () => {
  it('a knight straight above the nearest clear place of a round mark rides down to it whatever his height over the line y = 0, half a stride above it too, where one stride lays him as far below; with a reach short of the ride he has none', () => {
    /** His heights over the line, in strides: the half is the one a stride mirrors across the line; the others are the test's own. */
    const HEIGHTS = [1 / 2, 1 / 4, 2] as const;
    /** How far from the ring's middle the boss and the far blow stand, a share of the ring; how deep under the mark's middle he stands, a share of its radius. The test's own. */
    const FAR = 3 / 4;
    const DEEP = 3 / 4;
    for (const height of HEIGHTS) {
      const lay = (which: 'the reach for it' | 'a reach too short'): boolean => {
        // The boss stands far off on the line across his way (turned by nothing: the ring's own first part), the blow of another body across the ring from it.
        const s = scene((ring) => at(ring, 0, ring.r * FAR));
        // The scene needs the line inside the ring: the ring's middle lies on it.
        expect(s.ring.y, which).toBe(0);
        const knight = { x: s.ring.x, y: height * s.stride };
        const r = s.fromDamage;
        const deep = r * DEEP;
        // The mark's middle straight above him: its nearest clear place lies straight below him, on the mark grown by the clear distance.
        const mark: Shape = { kind: 'circle', x: knight.x, y: knight.y + deep, r };
        const grown = r + s.fromDamage;
        const ride = grown - deep - s.half;
        // A ride is owed, of more strides than one, and the first of them crosses the line from the half.
        expect(ride, which).toBeGreaterThan(s.stride * FEW);
        const reach = which === 'the reach for it' ? ride + s.stride * FEW : ride - s.stride * FEW;
        const tellS = s.margin + reach / s.speed;
        // No other clear place is in that reach. The floor's edge and the boss's body lie farther.
        expect(s.ring.r - s.half - away(knight, s.ring) - s.half, which).toBeGreaterThan(reach + s.stride);
        expect(away(knight, s.body.pos) - s.body.radius - s.half * 2, which).toBeGreaterThan(reach + s.stride);
        // And so do the places where a line of sight past the boss's body crosses the grown mark: such a line
        // leaves him within the body's own angle of the way to the boss, twice that here, and the grown mark
        // lies farther from him along it than his reach.
        const shadow = Math.asin((s.body.radius + s.f.data.number('rider_body_radius_L')) / away(knight, s.body.pos)) * 2;
        const down = Math.sin(shadow);
        const along = Math.sqrt(deep * deep * down * down + grown * grown - deep * deep) - deep * down;
        expect(along - s.half, which).toBeGreaterThan(reach + s.stride);
        // The far blow hurts through the strike: his ride is read by its ticks. Its ground, grown, lies off his whole way.
        const off = at(s.ring, TURN / 2, s.ring.r * FAR);
        expect(away(off, knight), which).toBeGreaterThan(s.fromDamage + s.hurt * 2 + reach + s.stride);
        blow(s, { kind: 'circle', x: off.x, y: off.y, r: s.hurt }, s.now - 1, s.now + s.f.ctx.ticks(tellS) + 1);
        return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [mark]);
      };
      expect(lay('the reach for it'), `${height} of a stride above the line`).toBe(true);
      expect(lay('a reach too short'), `${height} of a stride above the line`).toBe(false);
    }
  });
});

describe("the reach of a knight shoved out of the boss's body (ENEMIES-bosses.md l.144; addendum 008 rule 3)", () => {
  it('a blow of another body that ends while he is still shoved gives him back none of the reach the shove took: with one tick of reach fewer than the fewest that give him a way he has none, that blow or no blow; with a few more he has one', () => {
    /** The handed mark's radius, in clear distances: a ride of many strides out of it. The test's own. */
    const WIDE = 1;
    for (const turn of ANGLES) {
      /** The scene with a reach of that many ticks and half a stride; the blow, where asked, far across the ring, hurting at the lock and over while he is shoved. */
      const lay = (reachTicks: number, which: 'no blow' | 'a blow that ends as he is shoved'): { way: boolean; shoved: number } => {
        const s = scene((ring) => at(ring, turn, ring.r / 4));
        const knight = at(s.body.pos, turn + TURN / 3, s.body.radius / 2);
        const way = (s.f.ctx.modules.rider as { shoveWay?: (state: State, ctx: Ctx, body: unknown, from?: Vec) => { at: Vec; far: number } | null }).shoveWay!(s.f.state, s.f.ctx, s.body, knight)!;
        const shoved = Math.ceil(way.far / s.stride);
        // The shove is of more ticks than a rounding moves: what the changed line gave back is more than a tick or two.
        expect(shoved, which).toBeGreaterThan(FEW + 1);
        const mark: Shape = { kind: 'circle', x: way.at.x, y: way.at.y, r: s.fromDamage * WIDE };
        const tellS = s.margin + (reachTicks + 1 / 2) / s.f.data.stepHz;
        if (which === 'a blow that ends as he is shoved') {
          const off = at(s.ring, turn + TURN / 2, s.ring.r * (3 / 4));
          // Off his whole way: every place that counts in his reach lies on or inside the mark grown by the clear distance, his pivot no farther from it than half way_out_clear_L.
          expect(away(off, way.at), which).toBeGreaterThan(s.fromDamage * (WIDE + 1) + s.half + s.hurt * 2);
          expect(away(off, knight), which).toBeGreaterThan(s.hurt * 2 + way.far + s.stride);
          // It hurts on the lock's tick and the next and is over: the second tick of a shove of more.
          blow(s, { kind: 'circle', x: off.x, y: off.y, r: s.hurt }, s.now - 1, s.now + 2);
        }
        return { way: FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [mark]), shoved };
      };
      // The fewest ticks of reach that give him a way with no blow: from the shove's own ticks up, a tick at a time.
      const { shoved } = lay(0, 'no blow');
      const most = shoved + Math.ceil((s0(turn).fromDamage * (WIDE + 2)) / s0(turn).stride);
      let fewest = shoved;
      while (fewest <= most && !lay(fewest, 'no blow').way) fewest++;
      expect(fewest, `turn ${turn}`).toBeLessThanOrEqual(most);
      // A ride is owed past the shove: of more ticks than a rounding moves.
      expect(fewest - shoved, `turn ${turn}`).toBeGreaterThan(FEW);
      expect(lay(fewest - 1, 'no blow').way, `turn ${turn}`).toBe(false);
      expect(lay(fewest - 1, 'a blow that ends as he is shoved').way, `turn ${turn}`).toBe(false);
      expect(lay(fewest + FEW, 'no blow').way, `turn ${turn}`).toBe(true);
      expect(lay(fewest + FEW, 'a blow that ends as he is shoved').way, `turn ${turn}`).toBe(true);
    }
  });
});

describe("a shape that hurts on no tick (ENEMIES-bosses.md l.144; blowsOf, \"from `from` up to and not on `to`\"; sweep 12 of O3041)", () => {
  it('a knight who needs no ride and has the reach for none, a shape over him a tick before the strike: one whose end is its first tick forbids him nothing, he has a way as with no shape; the same shape with that one tick refuses him', () => {
    for (const turn of ANGLES) {
      const lay = (which: 'no shape' | 'a shape of no tick' | 'the same shape for one tick'): boolean => {
        const s = scene((ring) => at(ring, turn + TURN / 2, ring.r / 2));
        const middle = at(s.ring, turn, s.ring.r / 4);
        const mark: Shape = { kind: 'circle', x: middle.x, y: middle.y, r: s.fromDamage };
        // He stands outside the mark, nearer the nearest clear place than his pivot must come to it: no ride is owed.
        const knight = at(middle, turn + TURN / 2 + 1 / 7, s.fromDamage * 2 + s.half / 2);
        const tellS = s.margin + (FEW + 1 / 2) / s.f.data.stepHz;
        const strike = s.now + s.f.ctx.ticks(tellS);
        // The shape begins after he could set out and before the strike: it is read by its ticks.
        expect(strike - 1, which).toBeGreaterThan(s.now + 1);
        const on: HazardShape = { kind: 'circle', x: knight.x, y: knight.y, r: s.hurt };
        if (which === 'a shape of no tick') blow(s, on, strike - 1, strike - 1);
        if (which === 'the same shape for one tick') blow(s, on, strike - 1, strike);
        return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [mark]);
      };
      expect(lay('no shape'), `turn ${turn}`).toBe(true);
      expect(lay('a shape of no tick'), `turn ${turn}`).toBe(true);
      expect(lay('the same shape for one tick'), `turn ${turn}`).toBe(false);
    }
  });
});

describe("a blow that first hurts on the strike's own tick (ENEMIES-bosses.md l.144; blowsOf, \"up to the strike\"; laid beside sweep 12 of O3041)", () => {
  it('a knight who needs no ride and stands under a blow of one tick: begun the tick before the strike or on the strike\'s own tick he has no way; begun the tick after it he has one, as with no blow', () => {
    for (const turn of ANGLES) {
      const lay = (which: 'no blow' | 'the tick before the strike' | 'on the strike\'s tick' | 'the tick after the strike'): boolean => {
        const s = scene((ring) => at(ring, turn + TURN / 2, ring.r / 2));
        const middle = at(s.ring, turn, s.ring.r / 4);
        const mark: Shape = { kind: 'circle', x: middle.x, y: middle.y, r: s.fromDamage };
        // He stands outside the mark, nearer the nearest clear place than his pivot must come to it: no ride is owed.
        const knight = at(middle, turn + TURN / 2 + 1 / 7, s.fromDamage * 2 + s.half / 2);
        const tellS = s.margin + (FEW + 1 / 2) / s.f.data.stepHz;
        const strike = s.now + s.f.ctx.ticks(tellS);
        const on: HazardShape = { kind: 'circle', x: knight.x, y: knight.y, r: s.hurt };
        if (which === 'the tick before the strike') blow(s, on, strike - 1, strike);
        if (which === 'on the strike\'s tick') blow(s, on, strike, strike + 1);
        if (which === 'the tick after the strike') blow(s, on, strike + 1, strike + 1 + 1);
        return FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [mark]);
      };
      expect(lay('no blow'), `turn ${turn}`).toBe(true);
      expect(lay('the tick before the strike'), `turn ${turn}`).toBe(false);
      expect(lay('on the strike\'s tick'), `turn ${turn}`).toBe(false);
      expect(lay('the tick after the strike'), `turn ${turn}`).toBe(true);
    }
  });
});

describe("a ride out of the boss's body that leaves no reach (addendum 008 rule 4; wayOutOf; sweep 14 of O3041)", () => {
  it('a knight over the body whose reach is the ticks of the shove\'s way in strides, to the last bit, has no way though the shove sets him clear of the mark; with a tick of reach more he has one, with a tick fewer none', () => {
    /** How far across the ring from its middle the handed mark lies, in radii: the test's own. */
    const ACROSS = 3 / 4;
    /** How deep in the body the knight lies, in its radii: the test's own. */
    const DEPTHS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((k) => k / 16);
    let exact = 0;
    for (const turn of ANGLES) {
      // The knight at many depths in the body: shoves of many lengths, so that a reach of nothing to the last bit is found.
      for (const deep of DEPTHS) {
        const lay = (more: number): { way: boolean; left: number; shoved: number } => {
          const s = scene((ring) => at(ring, turn, ring.r / 4));
          const knight = at(s.body.pos, turn + TURN / 3, s.body.radius * deep);
          const way = (s.f.ctx.modules.rider as { shoveWay?: (state: State, ctx: Ctx, body: unknown, from?: Vec) => { at: Vec; far: number } | null }).shoveWay!(s.f.state, s.f.ctx, s.body, knight)!;
          const shoved = Math.ceil(way.far / s.stride);
          const tellS = s.margin + (shoved + more) / s.f.data.stepHz;
          // The reach the ride out leaves, by the check's own sum: the tell less the margin at the riding speed, less the shove's ticks of strides.
          const left = Math.max(0, tellS - s.margin) * s.speed - shoved * s.stride;
          // The handed mark lies across the ring: where the shove sets him he is clear of it by more than the clear distance.
          const off = at(s.ring, turn + TURN / 2, s.ring.r * ACROSS);
          expect(away(off, way.at), `turn ${turn}, ${deep} deep`).toBeGreaterThan(s.fromDamage * 2 + s.hurt * 2);
          const mark: Shape = { kind: 'circle', x: off.x, y: off.y, r: s.hurt };
          return { way: FRAME.wayOut(s.f.state, s.f.ctx, s.fight, knight, tellS, [mark]), left, shoved };
        };
        const none = lay(0);
        expect(none.shoved, `turn ${turn}, ${deep} deep`).toBeGreaterThan(1);
        // A tick of reach more, a way; a tick fewer, none: whatever the last bit of the sum.
        const more = lay(1);
        expect(more.left, `turn ${turn}, ${deep} deep`).toBeGreaterThan(0);
        expect(more.way, `turn ${turn}, ${deep} deep: a tick of reach left`).toBe(true);
        expect(lay(-1).way, `turn ${turn}, ${deep} deep: a tick short`).toBe(false);
        // The scene of the line: nothing left, to the last bit.
        if (none.left !== 0) continue;
        exact += 1;
        expect(none.way, `turn ${turn}, ${deep} deep: no reach left`).toBe(false);
      }
    }
    // The scene stood: a reach of nothing to the last bit was found and asked. Should the settings move so
    // that no depth of the list gives one, this line turns red: the scene is owed another depth, the game no cure.
    expect(exact).toBeGreaterThan(0);
  });
});

describe("the stand at a ride's end and the ground a blow forbids (ENEMIES-bosses.md l.144; the lead's yes of Dec 7, 2026, 12:48 PM MT, Q3)", () => {
  it('a knight who stands where his ride ended, his pivot half way_out_clear_L from a place that counts, is clear of every blow that forbids its ground: half boss_safe_gap_L is more than that and his hurt circle together', () => {
    const s = scene((ring) => at(ring, ANGLES[0], ring.r / 4));
    expect(s.half).toBeGreaterThan(0);
    expect(s.hurt).toBeGreaterThan(0);
    expect(s.half + s.hurt).toBeLessThan(s.fromDamage);
  });
});
