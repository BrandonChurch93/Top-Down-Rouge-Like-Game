// THE SWEEP OF CHANGES OVER THE GIANTS OF THE FIRST LAND, SWEEP 17 (the keeper's row O3041; the lead's br192
// of Dec 11, 2026): one line of src/sim/boss/index.ts that a change stood on through the lists, held here by
// scenes that turn red with that change (MEASURED, see the record). Tests alone; no line of src.
//
// THE COUNT OF THE LAST RESORT IS KEPT WHILE THE LANE IS STILL CUT (the lead's ruling of Dec 7, 2026, 1:23 AM
// MT: "Where a refused giant cannot give ground the width through one whole rest (the ring wall or a second
// solid at his back), the lunge is laid as the plan lays it, cut at the solid, even under its marks width: a
// short lane is a smaller fault than a knight who is never attacked."; the module's own words on its count,
// giveGround: "The count is spent when a lunge is told (startLunges) and when it walks at him with its lane
// not so cut."). tests/sim/boss/giant-last-resort.test.ts holds the one half: the count is spent where it
// walks at a knight who has ridden off, its lane no longer cut. The other half no test held: where it walks
// at a knight who has ridden off and its lane at him IS still cut, the count stands. The sweep's change spent
// it there too (`own.held !== undefined && !lungeCutHere(...)`, `&&` to `||`): a knight who steps out of the
// lunge's range along the line and back again would have set the giant's whole rest to nothing each time, and
// the knight who is never attacked was back.
//
// THE SCENE is that of giant-last-resort.test.ts (a test file hands nothing out, so it is written again
// here): the giant with the ring's wall at its back, the knight against its body, a Medium prop beside the
// line between them that cuts the lane under the mark's width. In the rest in which the giant is held, the
// count not yet full, the knight rides off ALONG THE SAME LINE, beyond the far end of the inherited lunge's
// range, and stands: the prop still cuts the lane at him. ASKED: on the first tick on which the giant walks
// at him the count stands as it stood at the rest's end, and the lane at him is still cut under the width
// (the test's own look along the line, not the module's).
//
// Every number of the game is read by name. The shares of the width, the places and the step of the look
// are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, kitCardNumber, levels, proseNumber } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { NEAR, at, bossBody, bossFixture, enter, own, rideTo, until } from './helpers';
import type { BossFixture } from './helpers';

/** The limit of a test of this file, in ms: a fixture a scene, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The land of the finding. */
const LAND = 1;
/** The lane the prop leaves, as a share of the mark's width: the test's own. */
const LANE = 1 / 4;
/** The room at the giant's back, as a share of the mark's width: the test's own. */
const ROOM = 1 / 4;
/** How far off the lunge's line the prop's middle stands, as a share of the reach at which the two bodies touch: the test's own. */
const SIDE = 9 / 10;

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

/** The inherited lunge of a giant: its lane's width, and the far end of the range it is told from, by name. */
function inherited(of: Behaviour): { wide: number; toL: number } {
  return of === 'Pack Flanker'
    ? { wide: enemyCardNumber(CUT_IN, 'Strike', 'wide_L'), toL: proseNumber('giant_cut_in_to_L') }
    : { wide: enemyCardNumber(RAM, 'Strike', 'wide_L'), toL: proseNumber('giant_ram_to_L') };
}

/** The widths of a giant's lunges: a lane under the least of them is under every lunge's width. */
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
 * The scene: the giant faces east with the ring's wall `room` behind its body, the knight against its body
 * east of it, a Medium prop beside the line between them that the giant's body run along that line meets
 * after `lane`. Gives the prop.
 */
function pinned(f: BossFixture, lane: number, room: number, side: number): Solid {
  const ring = f.state.boss!.ring!;
  const b = bossBody(f);
  const body = f.data.number('rider_body_radius_L');
  const r = f.data.number('prop_medium_radius_L');
  const from = { x: ring.x - (ring.r - b.radius) + room, y: ring.y };
  const knight = { x: from.x + b.radius + body, y: from.y };
  const reach = b.radius + r;
  const off = reach * SIDE * side;
  const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(from.x + lane + Math.sqrt(reach * reach - off * off), from.y + off, r) };
  expect(solidGap(prop.shape, from.x, from.y, b.radius)).toBeGreaterThan(-NEAR * NEAR);
  expect(solidGap(prop.shape, knight.x, knight.y, body)).toBeGreaterThan(0);
  b.pos = { ...from };
  b.prev = { ...from };
  f.state.field.solids = [prop];
  rideTo(f, knight);
  rideTo(f, knight);
  return prop;
}

/** How far the giant's body, run from a place along an aim, goes before it meets the prop; the step of the look is the test's own. */
function meets(f: BossFixture, prop: Solid, from: Vec, aim: number, most: number): number {
  const b = bossBody(f);
  for (let s = 0; s < most; s += NEAR) if (solidGap(prop.shape, from.x + Math.cos(aim) * s, from.y + Math.sin(aim) * s, b.radius) <= 0) return s;
  return Infinity;
}

describe.each<Behaviour>(['Pack Flanker', 'Charger'])('the giant made of the %s, held with the ring wall at its back, and a knight who rides off along the line, out of its range, the lane at him still cut', (of) => {
  it.each([1, -1])('keeps its count of the last resort on the tick it walks at him (the prop on side %d)', (side) => {
    const f = giant(of);
    const c = inherited(of);
    const ring = f.state.boss!.ring!;
    const b = bossBody(f);
    const body = f.data.number('rider_body_radius_L');
    const least = Math.min(...widths(of));
    beforeFirst(f);
    const prop = pinned(f, LANE * c.wide, ROOM * c.wide, side);
    until(f, () => own(f).phase === 'rest' && (own(f).held ?? 0) > 0 && (own(f).held ?? 0) < restTicks(f), 'a rest in which it is held, the count not yet full');
    // He rides off along the line, east, to the ring's far end, a body's width inside it (the test's own
    // place): beyond the far end of the inherited lunge's range from where the giant can stand.
    const far = { x: ring.x + ring.r - body - body, y: ring.y };
    expect(far.x - (ring.x - ring.r + b.radius + b.radius + (LANE + ROOM) * c.wide), 'the ring is too small for this scene: he cannot stand out of the range').toBeGreaterThan(c.toL);
    rideTo(f, far);
    rideTo(f, far);
    // The rest's end: no lunge is told (he is out of the range), and the giant walks at him.
    let held = own(f).held ?? 0;
    let from = { ...b.pos };
    until(f, () => {
      expect(own(f).phase === 'tell', 'a lunge was told: the test wants him out of the range').toBe(false);
      if (own(f).phase === 'approach' && away(b.pos, far) < away(from, far) - NEAR) return true;
      held = own(f).held ?? held;
      from = { ...b.pos };
      return false;
    }, 'the giant walks at him');
    // The tick it walked on began with its lane at him cut under every lunge's width.
    const aim = Math.atan2(far.y - from.y, far.x - from.x);
    expect(meets(f, prop, from, aim, least), 'the prop no longer cuts the lane at him: the scene is not the one meant').toBeLessThan(least);
    // The count stands.
    expect(held).toBeGreaterThan(0);
    expect(own(f).held).toBe(held);
  });
});
