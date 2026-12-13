// THE SWEEP OF CHANGES OVER THE GIANTS OF THE FIRST LAND, SWEEPS 16 AND 17 (the keeper's row O3041; the
// lead's br192 of Dec 11, 2026): two lines of src/sim/boss/index.ts (ridesTo, the ring wall's hold of a
// stride) that changes stood on through the lists, held here by scenes that turn red with each change
// (MEASURED, see the record). Tests alone; no line of src.
//
// THE RING'S WALL HOLDS THE RIDE OF A WAY-OUT CHECK (index.ts, wayOut, its words: "Where a solid stands in
// that line, the path is the ride of a knight steered straight at the place for the ticks of his reach, the
// solid sliding him along its edge as it does on the field and the ring's wall holding him (ridesTo). A
// place he gets to by neither does not count, so no attack is told onto a gap a solid hides";
// ENEMIES-bosses.md l.144: "by a path clear of the ring wall, map walls, solid blocks and every mark live
// then"; BALANCE-feel.md l.326: "boss way-out checks treat pillars as solid so an attack's only safe gap
// never hides behind one"). The wall holds him by drawing his place back along the line from the ring's
// middle, each coordinate by its own line of the module. The sweeps changed a sign of each line (the place
// measured from the ring's middle, `-` to `+`, sweep 16; the drawn length, `*` to `/`, sweep 17) and each
// stood: the fixture's ring lies with its middle on the ground's own middle, where the first changes
// nothing, and no scene of the lists has a knight the wall and a solid hold together whose answer the
// wall's hold decides. One seeded ride of the real loop (standing-stone-can-do.test.ts, LA7.9) caught one
// sign of one line, by where its ring happened to lie.
//
// THE SCENE: the ring moved off both of the ground's axes, to each of the four sides. A Medium prop stands
// by the wall, on the bearing back toward the ground's middle. The knight stands against the wall on one
// hand of the prop. A round mark covers all the floor that counts but a strip along the wall on the prop's
// OTHER hand, its two ends hidden from him behind the prop, on the wall's side of the line from him through
// the prop's middle: steered at it he slides along the prop toward the wall. His reach is more than any way
// across the ring: time shuts nothing here.
//  - NO ROOM: the prop stands half his body's width from the wall. The wall holds him in the corner of the
//    prop and the wall; he gets no nearer: NO WAY OUT. (A changed hold threw him from that corner to a place
//    the game never takes him to, from where he rode on to the strip: a way out through a gap he does not
//    fit. MEASURED red under six changes, three of each line: the place measured from the ring's middle,
//    `-` to `+`; the drawn length, `*` to `/`; the ring's middle added, `+` to `-`. The fourth, `/ out` to
//    `* out`, throws him out of the ring for good, which answers as the corner does: it stands here, and a
//    hold that ends in a corner cannot tell the two apart.)
//  - ROOM: the same prop three halves of his width from the wall: he rides between the two, and the way out
//    is found, at a place beyond the prop.
// On either hand of the prop, in each of the four rings.
//
// Every number of the game is read by name. The bearings, the shares and the ring's places are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Shape, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter, own, rideTo } from './helpers';

/** The limit of a test of this file, in ms: a fixture a scene, not the real loop; no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const DEG = Math.PI / 180;
/** How far round the wall from the prop's bearing the knight stands: the test's own. */
const KNIGHT_TURN = 22 * DEG;
/** Where the clear strip begins and ends, round the wall from the prop's bearing, on the other hand: the test's own. */
const STRIP_FROM = 18 * DEG;
const STRIP_TO = 26 * DEG;
/** The gap between the prop and the wall, in halves of his body's width: one he does not fit, one he does. The test's own. */
const NO_ROOM = 1;
const ROOM = 3;
/** Where the mark's middle and the boss stand, as shares of the ring's radius from its middle, away from the scene: the test's own. */
/** His reach in radii of the ring: the test's own. */
const REACH_RADII = 3;
const MARK_BACK = 1 / 2;
const BOSS_BACK = 3 / 5;

/** Twice the area of the triangle a, b, c, signed: which hand of the line from a through b the place c lies on. */
const hand = (a: Vec, b: Vec, c: Vec): number => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

type Scene = { got: boolean; place: Vec | null; ring: { x: number; y: number; r: number }; prop: Vec; knight: Vec };

/**
 * The scene laid and the way-out check asked (the Frame's own door, as a role asks it). `sx`, `sy`: the side
 * of each axis the ring is moved to; `turn`: the hand of the prop the knight stands on; `halves`: the gap
 * between the prop and the wall in halves of his width.
 */
function asked(sx: number, sy: number, turn: number, halves: number): Scene {
  const f = bossFixture();
  const n = f.data.number;
  const his = n('rider_body_radius_L');
  const rp = n('prop_medium_radius_L');
  // The fight begins round the place he stands at: off both axes by the prop's and his body's radius together.
  rideTo(f, { x: sx * (rp + his), y: sy * (rp + his) });
  const body = enter(f, 0);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  expect(ring.x * sx).toBeGreaterThan(0);
  expect(ring.y * sy).toBeGreaterThan(0);
  // The floor that counts keeps half the clear width from the wall; the mark is grown by half the safe gap.
  const fromSolid = n('way_out_clear_L') / 2;
  const safe = n('boss_safe_gap_L') / 2;
  const most = ring.r - his;
  // The prop, on the bearing from the ring's middle back toward the ground's.
  const psi = Math.atan2(-sy, -sx);
  const gap = halves * his;
  const prop = at(ring, psi, ring.r - gap - rp);
  const shape = solidCircle(prop.x, prop.y, rp);
  const knight = at(ring, psi + turn * KNIGHT_TURN, most);
  // The mark: round, its middle back across the ring, its grown edge through the place of the counted
  // floor's edge where the strip begins; it covers the counted floor but the strip.
  const m = at(ring, psi - (turn * (STRIP_FROM + STRIP_TO)) / 2 + Math.PI, ring.r * MARK_BACK);
  const first = at(ring, psi - turn * STRIP_FROM, ring.r - fromSolid);
  const last = at(ring, psi - turn * STRIP_TO, ring.r - fromSolid);
  const mark: Shape = { kind: 'circle', x: m.x, y: m.y, r: Math.hypot(first.x - m.x, first.y - m.y) - safe };
  body.pos = at(ring, psi + Math.PI, ring.r * BOSS_BACK);
  body.prev = { ...body.pos };
  f.state.field.solids = [{ id: 1, class: 'medium', shape }];
  rideTo(f, knight);
  rideTo(f, knight);
  // The scene is what it says: he stands clear of the prop; the strip's two ends lie on the wall's side
  // of the line from him through the prop's middle (the ring's middle on the other), clear of the prop.
  expect(solidGap(shape, knight.x, knight.y, his)).toBeGreaterThan(0);
  for (const end of [first, last]) {
    expect(hand(knight, prop, end) * hand(knight, prop, ring)).toBeLessThan(0);
    expect(solidGap(shape, end.x, end.y, fromSolid)).toBeGreaterThan(0);
  }
  // His reach, in the tell less the margin at his plain riding speed (l.144): more than any way across the
  // ring, so that time shuts no way of this scene.
  const tellS = n('boss_reach_margin_s') + (ring.r * REACH_RADII) / n('knight_ride_speed_L_s');
  const got = FRAME.wayOut(f.state, f.ctx, fight, knight, tellS, [mark]);
  return { got, place: own(f).way?.place ?? null, ring, prop, knight };
}

describe.each([[1, 1], [1, -1], [-1, 1], [-1, -1]])('the ring moved off both axes (to the side %d of x, %d of y), a Medium prop by its wall, the only clear floor a strip along the wall behind the prop (index.ts, ridesTo; the sweep of row O3041)', (sx, sy) => {
  it.each([1, -1])('with half his width between the prop and the wall the wall holds him in their corner: no way out (the knight on hand %d of the prop)', (turn) => {
    const s = asked(sx, sy, turn, NO_ROOM);
    expect(s.got).toBe(false);
    expect(s.place).toBeNull();
  });

  it.each([1, -1])('with three halves of his width between them he rides through: the way out is found, beyond the prop (the knight on hand %d of the prop)', (turn) => {
    const s = asked(sx, sy, turn, ROOM);
    expect(s.got).toBe(true);
    expect(s.place).not.toBeNull();
    // Beyond the prop: on the other hand of the line from the ring's middle through the prop than he stands on.
    expect(hand(s.ring, s.prop, s.place!) * hand(s.ring, s.prop, s.knight)).toBeLessThan(0);
  });
});
