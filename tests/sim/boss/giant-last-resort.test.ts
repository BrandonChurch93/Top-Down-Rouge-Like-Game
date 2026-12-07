/**
 * THE LAST RESORT OF A REFUSED GIANT (the lead's ruling of Dec 7, 2026, 1:23 AM MT, on the mapper's row
 * O1885 and on my pick (A), giveGround's backsOff):
 *
 * "Where a refused giant cannot give ground the width through one whole rest (the ring wall or a second solid
 * at his back), the lunge is laid as the plan lays it, cut at the solid, even under its marks width: a short
 * lane is a smaller fault than a knight who is never attacked."
 *
 * THE PLAN: game-plan/ENEMIES-bosses.md l.636 to l.641 (card G2), l.154 "a mark that would pass the ring wall,
 * a map wall or a solid block is drawn only up to it"; ENEMIES-behaviours.md l.155 "Stop on solid terrain";
 * rule 2 of the manager's addendum 005 ("while it is open the giant walks at the rider and tries on every
 * tick"); point 3 of the manager's BUILD-55 (on no field a place where a knight who stands still is never
 * attacked).
 *
 * WHAT WAS NOT CURED BEFORE IT (my report J 78): a giant whose lunge a prop cuts under its mark's width backs
 * off from the knight (tests/sim/boss/giant-lunge-short-lane.test.ts); with the ring's wall or a second solid
 * at its back it cannot, stands there, and a knight who stands still is never attacked.
 *
 * HELD HERE, on the boss's fixture, for the two giants whose every attack is a lunge (the Pack Flanker's, the
 * Charger's), the knight against the giant's body and standing still, a prop beside the line between them
 * that cuts the lane under the mark's width, and at the giant's back the ring's wall or a wall of the field:
 * a lunge is told; its lane is the plan's lane cut at the prop, under the width; it is not told before the
 * giant has stood refused through one whole rest of the land; and with the room behind it to back the width
 * off it backs off as before and tells no lane under the width.
 *
 * Every number of the game is read by name. The shares of the width, the places in the ring, the wall's size
 * and the giant's pace are the test's own.
 */
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardNumber, levels } from '../../../src/data/index';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The land of the finding. */
const LAND = 1;
/** The lane the prop leaves, as a share of the mark's width: the test's own. */
const LANE = 1 / 4;
/** How far off the lunge's line the prop's middle stands, as a share of the reach at which the two bodies touch: the test's own. */
const SIDE = 9 / 10;
/**
 * The scenes, the test's own: what stands at the giant's back, the room it has behind it as a share of its
 * mark's width (with the lane above, under the width in all), the side of the line the prop stands on, and the
 * share of its pace the giant walks at.
 */
const BACKS = ['the ring wall', 'a wall of the field'] as const;
type Back = (typeof BACKS)[number];
const SCENES: readonly (readonly [Back, number, number, number])[] = BACKS.flatMap((back) => [0, 1 / 4].flatMap((room) => [1, -1].flatMap((side) => [1, 1 / 2].map((slow) => [back, room, side, slow] as const))));

const CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';
const RAM = 'Giant Ram, inherited giant Telegraphed Charger move';

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

type Behaviour = 'Pack Flanker' | 'Charger';

/** A giant of the land made of a behaviour, in its ring. */
function giant(of: Behaviour): BossFixture {
  for (const lv of levels.find((l) => l.number === LAND)!.levels) {
    const fight = lv.fights.findIndex((x) => x.giantOf?.[0] === of);
    if (fight < 0) continue;
    const f = bossFixture({ level: `LA${LAND}.${lv.level}` as LevelId });
    enter(f, fight);
    expect(own(f).kind).toBe('giant');
    expect(own(f).giant).toBe(of);
    return f;
  }
  throw new Error(`land ${LAND} has no giant made of the ${of}`);
}

/** The inherited lunge of a giant: its name in the bag, its lane's width and length, the time of a whole lunge. */
function inherited(of: Behaviour): { attack: 'cutin' | 'ram'; wide: number; long: number; travelS: number } {
  return of === 'Pack Flanker'
    ? { attack: 'cutin', wide: enemyCardNumber(CUT_IN, 'Strike', 'wide_L'), long: enemyCardNumber(CUT_IN, 'Strike', 'long_L'), travelS: enemyCardNumber(CUT_IN, 'Strike', 'for_s') }
    : { attack: 'ram', wide: enemyCardNumber(RAM, 'Strike', 'wide_L'), long: kitCardNumber('G3', 'Tell', 'long_L'), travelS: enemyCardNumber(RAM, 'Strike', 'in_s') };
}

/** The widest mark of a giant's lunges: no lane under it is under every lunge's width. */
function widths(of: Behaviour): number[] {
  return of === 'Pack Flanker' ? [inherited(of).wide, kitCardNumber('G2', 'Tell', 'wide_L')] : [inherited(of).wide, kitCardNumber('G3', 'Tell', 'wide_L')];
}

/** The ticks of the land's rest. */
function restTicks(f: BossFixture): number {
  return f.ctx.ticks(f.data.numbers('boss_rest_by_land_s')[LAND - 1]!);
}

/** The way from the giant to the ring's middle; along x where it stands on it. */
function inward(f: BossFixture): number {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f).pos;
  return Math.hypot(ring.x - b.x, ring.y - b.y) > NEAR ? Math.atan2(ring.y - b.y, ring.x - b.x) : 0;
}

/** Run to the last tick before the first place of the giant's loop begins, the rider on the giant: nearer than every range. */
function beforeFirst(f: BossFixture): void {
  until(f, () => {
    rideTo(f, at(bossBody(f).pos, inward(f), 0));
    const o = own(f);
    return o.phase === 'entry' && o.until - f.state.clock.tick <= 1;
  }, 'the last tick before the first place');
}

/**
 * The scene: the giant faces east, the knight against its body east of it, a Medium prop beside the line
 * between them that the giant's body run along that line meets after `lane`, and at the giant's back, `room`
 * behind its body, the ring's wall or a wall of the field (a capsule across the line, as long as the ring's
 * radius and as deep as the prop is wide: the test's own). Gives the prop.
 */
function pinned(f: BossFixture, back: Back | null, lane: number, room: number, side: number): Solid {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const body = f.data.number('rider_body_radius_L');
  const r = f.data.number('prop_medium_radius_L');
  const from = back === 'the ring wall' ? { x: ring.x - (ring.r - b.radius) + room, y: ring.y } : { x: ring.x - ring.r / 2, y: ring.y };
  const knight = { x: from.x + b.radius + body, y: from.y };
  const reach = b.radius + r;
  const off = reach * SIDE * side;
  const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(from.x + lane + Math.sqrt(reach * reach - off * off), from.y + off, r) };
  const solids: Solid[] = [prop];
  if (back === 'a wall of the field') solids.push({ id: 2, class: 'medium', shape: solidCapsule(from.x - b.radius - r - room, from.y, ring.r, r + r, Math.PI / 2) });
  // The giant's body and the knight's are clear of every solid, to the arithmetic's width.
  for (const s of solids) {
    expect(solidGap(s.shape, from.x, from.y, b.radius)).toBeGreaterThan(-NEAR * NEAR);
    expect(solidGap(s.shape, knight.x, knight.y, body)).toBeGreaterThan(0);
  }
  b.pos = { ...from };
  b.prev = { ...from };
  f.state.field.solids = solids;
  rideTo(f, knight);
  rideTo(f, knight);
  return prop;
}

const isLunge = (attack: string): boolean => attack === 'cutin' || attack === 'ram' || attack === 'pounce' || attack === 'wallbreaker';

/** How far the giant's body, run along a lane from its start, goes before it meets a solid; the step of the look is the test's own. */
function meets(f: BossFixture, prop: Solid, l: { x: number; y: number; aim: number }, most: number): number {
  const b = bossBody(f);
  for (let s = 0; s < most; s += NEAR) if (solidGap(prop.shape, l.x + Math.cos(l.aim) * s, l.y + Math.sin(l.aim) * s, b.radius) <= 0) return s;
  return Infinity;
}

/**
 * The knight stands still until a lunge is told: the ticks it took, the ticks of them the giant stood in a
 * rest with its lane cut under the width, and the module's count of the ticks it could not give ground on
 * (own.held) as it last stood before the lunge spent it.
 */
function untilLunge(f: BossFixture, slow: number): { ticks: number; refused: number; held: number } {
  const b = bossBody(f);
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let ticks = 0;
  let refused = 0;
  let held = 0;
  while (!(own(f).phase === 'tell' && isLunge(own(f).attack))) {
    expect(ticks, 'no lunge was told in a level\'s length: the knight who stands still is never attacked').toBeLessThan(limit);
    b.slowMult = slow;
    tick(f);
    ticks += 1;
    if (own(f).phase === 'rest' && own(f).backs === true) refused += 1;
    held = own(f).held ?? held;
  }
  return { ticks, refused, held };
}

describe.each<Behaviour>(['Pack Flanker', 'Charger'])('the giant made of the %s, refused for a lane a prop cuts under its mark\'s width, with no room at its back', (of) => {
  it.each(SCENES)('lays the lunge as the plan lays it, cut at the prop, after one whole rest (%s at its back, %f of the width behind it, the prop on side %d, at %f of its pace)', (back, room, side, slow) => {
    const f = giant(of);
    const c = inherited(of);
    const b = bossBody(f);
    // The lane and the room behind it are under every lunge's width together: backed to the wall, it is still refused.
    for (const wide of widths(of)) expect((LANE + room) * c.wide).toBeLessThan(wide);
    expect(LANE * c.wide).toBeGreaterThan(c.long / f.ctx.ticks(c.travelS));
    beforeFirst(f);
    const prop = pinned(f, back, LANE * c.wide, room * c.wide, side);
    b.slowMult = slow;
    tick(f);
    // Refused: the slot is open and no mark is laid.
    expect(own(f).phase).toBe('approach');
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length).toBe(0);
    const got = untilLunge(f, slow);
    const l = own(f).chain[0]!;
    const wide = own(f).attack === c.attack ? c.wide : widths(of)[1]!;
    console.log(`GIANT-LAST-RESORT: the giant made of the ${of} (${back} ${room} of the width behind it, the prop on side ${side}, at ${slow} of its pace) told a ${own(f).attack} after ${got.ticks} ticks, ${got.refused} of them in a rest with its lane cut; the lane ${l.travel.toFixed(3)} L of a mark ${wide} L wide`);
    // The lane is the plan's, cut at the prop: under the width, and as long as the body's way to the prop.
    expect(l.travel).toBeLessThan(wide);
    expect(Math.abs(meets(f, prop, l, wide) - l.travel)).toBeLessThanOrEqual(NEAR + NEAR);
    // Its mark is laid.
    expect(f.state.hazards.filter((h) => h.owner === 'boss' && h.phase !== 'spent').length).toBeGreaterThanOrEqual(1);
    // After one whole rest of the land in which it stood refused, and no second: not before it could not give
    // ground on as many ticks as that rest is long, and on the first try after.
    expect(got.refused).toBe(restTicks(f));
    expect(got.held).toBe(restTicks(f));
    // The count is spent with the lunge: the next refusal has its whole rest again.
    expect(own(f).held).toBeUndefined();
    expect(own(f).backs).toBeUndefined();
  });

  it('the count is spent where it walks at a knight who has ridden off, its lane no longer cut: the next refusal has its whole rest again', () => {
    const f = giant(of);
    const c = inherited(of);
    const ring = f.state.boss!.ring!;
    beforeFirst(f);
    // The prop south of the line; a quarter of the width behind it: it backs, then is held, in its first rest.
    pinned(f, 'the ring wall', LANE * c.wide, c.wide / 4, -1);
    until(f, () => own(f).phase === 'rest' && (own(f).held ?? 0) > 0 && (own(f).held ?? 0) < restTicks(f), 'a rest in which it is held, the count not yet full');
    // He rides off to the ring's north end, a body's width inside it (the test's own place): the prop cuts no lane at him there.
    const body = f.data.number('rider_body_radius_L');
    const far = at(ring, Math.PI / 2, ring.r - body - body);
    rideTo(f, far);
    rideTo(f, far);
    const b = bossBody(f);
    const from = { ...b.pos };
    // It walks at him: until it has walked its own body's width (the test's own measure) no lunge is told.
    until(f, () => {
      expect(own(f).phase === 'tell', 'a lunge was told before it walked: the test wants him out of every range').toBe(false);
      return own(f).phase === 'approach' && away(b.pos, from) > b.radius + b.radius;
    }, 'the giant has walked at him');
    expect(away(b.pos, far)).toBeLessThan(away(from, far));
    expect(own(f).held).toBeUndefined();
    expect(own(f).backs).toBeUndefined();
  });

  // FOUND with the last resort, NOT CURED (my report J 79; the lead's word wanted): where the lane the last
  // resort would lay is shorter than one tick of the lunge (the prop against the giant's body, the wall at its
  // back, the knight against it), nothing is laid, as the PICK of lungeFrom has it for every lane, and the
  // knight who stands still is not attacked. The measure of the fields of land 1 finds no such pair
  // (tests/sim/boss/giant-no-room.measure.test.ts).
  it.todo('pinned with a lane shorter than one tick of the lunge, it still attacks the knight who stands still');

  it.each([1, -1])('with the room behind it to back the width off (no wall at its back), it backs off and tells no lane under the width, as before (the prop on side %d)', (side) => {
    const f = giant(of);
    const c = inherited(of);
    beforeFirst(f);
    const prop = pinned(f, null, LANE * c.wide, 0, side);
    tick(f);
    expect(own(f).phase).toBe('approach');
    untilLunge(f, 1);
    const l = own(f).chain[0]!;
    const wide = own(f).attack === c.attack ? c.wide : widths(of)[1]!;
    expect(meets(f, prop, l, wide), 'the prop cuts the lane told under its width').toBe(Infinity);
    expect(own(f).held).toBeUndefined();
  });

  it('a wall a whole width and more behind it is no wall at its back: it backs off and tells no lane under the width', () => {
    const f = giant(of);
    const c = inherited(of);
    beforeFirst(f);
    // The room: the widest mark's width and a half, the test's own.
    const room = (Math.max(...widths(of)) * 3) / 2;
    const prop = pinned(f, 'a wall of the field', LANE * c.wide, room, 1);
    tick(f);
    expect(own(f).phase).toBe('approach');
    untilLunge(f, 1);
    const l = own(f).chain[0]!;
    const wide = own(f).attack === c.attack ? c.wide : widths(of)[1]!;
    expect(meets(f, prop, l, wide), 'the prop cuts the lane told under its width').toBe(Infinity);
    expect(away(bossBody(f).pos, f.state.rider.pos)).toBeGreaterThan(0);
  });
});
