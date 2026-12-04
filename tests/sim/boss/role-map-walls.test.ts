// A role's ground body and the walls of a map since the field lays them as solids too.
//
// The contract's walls' seam (src/sim/contract/README.md, "The walls' seam", Dec 3, 2026, 10:57 PM MT): on a
// walled map the field lays, for each edge of `state.field.bounds`, a solid of class `wall` whose flat inner
// face lies on the bound's line, and "`state.field.bounds` STAYS the one statement of the inner faces. A
// reader holds a body by the solid or by the bounds, never by both." The field says the same of its walls
// (src/sim/field/solids.ts, wallsOfMap): "who holds a body by the bounds reads no wall, and who holds it by
// the wall reads no bounds."
//
// A role's ground body is held by the bounds (role.ts: inBounds, heldIn, holdOnGround, the strides' walls).
// So its footing reads no wall and no gate of the map as a solid to go round, to be put clear of or to end a
// lane on: with the walls laid as the field lays them, each role's ride is the ride on the bounds alone,
// place for place.
//
// The plan: BALANCE-feel.md l.304 to l.306 (the Courtyard's four walls, the Bridge's two);
// ENEMIES-behaviours.md l.25 ("Walled Courtyard and Bridge have solid boundary walls").
//
// A test sets its own walls, by shares of the ring's own radius; the wall's depth is read by its name, as the
// field reads it. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: no test file stands on vitest's own 5,000).
// Its ground: such a test rides a fixture, a few seconds alone, and a whole run on two cores has made a file
// many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { solidCircle } from '../../../src/sim/contract/index';
import type { Bounds, Solid, Vec } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { footingOf } from '../../../src/sim/boss/role';
import type { Frame, Role, RoleKit, RoleName } from '../../../src/sim/boss/role';
import { runner } from '../../../src/sim/boss/runner';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import { strikeTheStandard } from '../../../src/sim/boss/warlord-la1';
import { rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;
/** No measure of the game: how many ticks of a ride are compared. */
const TICKS = 3000;

const MAKE: Record<string, (frame: Frame) => Role<RoleKit>> = {
  Bombardier: (frame) => bombardier(frame, []) as unknown as Role<RoleKit>,
  Marksman: (frame) => marksman(frame, []) as unknown as Role<RoleKit>,
  Runner: (frame) => runner(frame, []) as unknown as Role<RoleKit>,
  // The Warchief: the kit alone stands where it entered; with the Keep's signature it runs to its toppled
  // standard (LA1-borderland-keep.md l.149), which is its ride here.
  Warlord: (frame) => warlord(frame, [strikeTheStandard()]) as unknown as Role<RoleKit>,
};
const GROUND: RoleName[] = ['Bombardier', 'Marksman', 'Runner', 'Warlord'];

/** The walls of a test: four, `cut` inside the ring's wall. */
function boundsOf(f: RoleFixture, cut: number): Bounds & { x0: number; x1: number; y0: number; y1: number } {
  const ring = f.fight.ring!;
  const half = ring.r - cut;
  return { x0: ring.x - half, x1: ring.x + half, y0: ring.y - half, y1: ring.y + half };
}

/**
 * The four walls as the field lays them (src/sim/field/solids.ts, wallOf and wallsOfMap): a capsule past the
 * bound's line with its flat face on it, its spine past both corners by the wall's depth. Written apart from
 * the field's, from the contract's words.
 */
function wallsOf(f: RoleFixture, b: { x0: number; x1: number; y0: number; y1: number }, firstId: number): Solid[] {
  const r = f.data.number('camera_wall_overscan_L') / 2;
  const past = r + r;
  const wall = (id: number, alongX: boolean, face: number, out: number, a: number, c: number): Solid => {
    const mid = (a + c) / 2;
    const half = (c - a) / 2;
    const off = face + out * r;
    return { id, class: 'wall', shape: alongX ? { kind: 'capsule', x: mid, y: off, hx: half, hy: 0, r } : { kind: 'capsule', x: off, y: mid, hx: 0, hy: half, r } };
  };
  return [
    wall(firstId, false, b.x0, -1, b.y0 - past, b.y1 + past),
    wall(firstId + 1, false, b.x1, 1, b.y0 - past, b.y1 + past),
    wall(firstId + 2, true, b.y0, -1, b.x0 - past, b.x1 + past),
    wall(firstId + 3, true, b.y1, 1, b.x0 - past, b.x1 + past),
  ];
}

/**
 * The Warchief's ride: whenever its standard stands planted and it is not on its way to it, it is set in the
 * walls' corner farthest from the standard, its edge at both walls, and the standard is toppled by a hit that
 * fills its bar, as the frame deals a part's hit (role-solids.test.ts, topple): it runs back from the walls.
 * True where it now runs to its standard.
 */
function topple(f: RoleFixture, b: { x0: number; x1: number; y0: number; y1: number }): boolean {
  const own = warlordOwn(f.fight);
  if (!own.planted || own.toppled || own.standard < 0 || own.phase === 'start' || own.phase === 'beat' || own.phase === 'toBanner' || own.phase === 'raise') return false;
  const part = f.state.enemies.find((e) => e.id === own.standard);
  if (!part || !(part.hp > 0)) return false;
  const r = f.body.radius;
  const from = { x: own.banner.x < (b.x0 + b.x1) / 2 ? b.x1 - r : b.x0 + r, y: own.banner.y < (b.y0 + b.y1) / 2 ? b.y1 - r : b.y0 + r };
  f.body.pos = { ...from };
  f.body.prev = { ...from };
  const dealt = Math.min(part.hp, f.data.number('warchief.standard_topple_share') * f.body.maxHp);
  part.hp -= dealt;
  f.role.hit!(f.state, f.ctx, f.fight, part, dealt);
  // The hit moved the phase: read anew, past what the lines above narrowed it to.
  return (own.phase as string) === 'toBanner';
}

interface Ride {
  places: Vec[];
  /** Ticks on which the body's edge was at a wall of the map, and how far it went in all. */
  atWall: number;
  ridden: number;
  /** The Warchief's runs to its toppled standard. */
  runs: number;
}

/**
 * A ride of a role on a walled field: the rider keeps `chase` from the body on the side of the ring's
 * middle, inside the walls, so the body is driven at the walls and along them. `solid`: the walls are laid
 * as solids beside the bounds, as the field lays them.
 */
function ride(name: RoleName, solid: boolean, cutShare: number, chaseShare: number): Ride {
  const f = roleFixture(MAKE[name]!, name, false);
  const ring = f.fight.ring!;
  const b = boundsOf(f, ring.r * cutShare);
  const chase = ring.r * chaseShare;
  f.state.field.bounds = b;
  if (solid) f.state.field.solids = wallsOf(f, b, 1);
  // The body enters inside the walls.
  f.body.pos = { x: Math.min(f.body.pos.x, b.x1 - f.body.radius), y: f.body.pos.y };
  f.body.prev = { ...f.body.pos };
  const knight = f.data.number('rider_body_radius_L');
  const out: Ride = { places: [], atWall: 0, ridden: 0, runs: 0 };
  let was = { ...f.body.pos };
  for (let i = 0; i < TICKS; i++) {
    const dx = ring.x - f.body.pos.x;
    const dy = ring.y - f.body.pos.y;
    const d = Math.hypot(dx, dy) || 1;
    const to = { x: f.body.pos.x + (dx / d) * chase, y: f.body.pos.y + (dy / d) * chase };
    rideTo(f, { x: Math.max(b.x0 + knight, Math.min(b.x1 - knight, to.x)), y: Math.max(b.y0 + knight, Math.min(b.y1 - knight, to.y)) });
    if (name === 'Warlord' && topple(f, b)) {
      out.runs += 1;
      was = { ...f.body.pos };
    }
    tick(f);
    const p = { x: f.body.pos.x, y: f.body.pos.y };
    out.places.push(p);
    out.ridden += Math.hypot(p.x - was.x, p.y - was.y);
    const gap = Math.min(p.x - b.x0, b.x1 - p.x, p.y - b.y0, b.y1 - p.y) - f.body.radius;
    expect(gap, `${name}, tick ${i}: its edge through a wall of the map`).toBeGreaterThanOrEqual(-TOUCH);
    if (gap <= TOUCH) out.atWall += 1;
    was = p;
  }
  return out;
}

describe('a role\'s ground body where the field lays the map\'s walls as solids (the contract\'s walls\' seam: "by the solid or by the bounds, never by both")', () => {
  it('the footing holds the bounds and no wall or gate of the map among its solids; a prop, a pillar and a barrier stay', () => {
    const f = roleFixture(MAKE['Warlord']!, 'Warlord', false);
    const ring = f.fight.ring!;
    const b = boundsOf(f, ring.r / 2);
    const r = f.data.number('prop_medium_radius_L');
    const prop: Solid = { id: 1, class: 'medium', shape: solidCircle(ring.x, ring.y, r) };
    const pillar: Solid = { id: 2, class: 'pillar', shape: solidCircle(ring.x + ring.r / 4, ring.y, r) };
    const barrier: Solid = { id: 3, class: 'barrier', shape: solidCircle(ring.x - ring.r / 4, ring.y, r) };
    const walls = wallsOf(f, b, 4);
    const gate: Solid = { ...walls[0]!, id: 8, class: 'gate', passableBy: 'plunderer' };
    f.state.field.bounds = b;
    f.state.field.solids = [prop, pillar, barrier, ...walls, gate];
    const g = footingOf(f.state);
    expect(g.bounds).toEqual(b);
    expect(g.solids.map((s) => s.class)).toEqual(['medium', 'pillar', 'barrier']);
    expect(g.solids.map((s) => s.id)).toEqual([1, 2, 3]);
    // With no wall among them the list is the state's own, as before.
    f.state.field.solids = [prop, pillar, barrier];
    expect(footingOf(f.state).solids).toEqual([prop, pillar, barrier]);
  });

  for (const name of GROUND) {
    it(`the ${name}: with the walls laid as solids beside the bounds its ride is the ride on the bounds alone, place for place`, () => {
      let atWall = 0;
      let ridden = 0;
      let runs = 0;
      // The walls a sixth and a half of the ring's radius inside its wall; the rider a quarter and two thirds of it from the body.
      for (const cutShare of [1 / 6, 1 / 2]) {
        for (const chaseShare of [1 / 4, 2 / 3]) {
          const alone = ride(name, false, cutShare, chaseShare);
          const laid = ride(name, true, cutShare, chaseShare);
          const first = alone.places.findIndex((p, i) => p.x !== laid.places[i]!.x || p.y !== laid.places[i]!.y);
          expect(first, `${name}, walls ${cutShare} of the ring's radius inside, rider ${chaseShare} of it away: the first tick the two rides part`).toBe(-1);
          atWall += alone.atWall;
          ridden += alone.ridden;
          runs += alone.runs;
        }
      }
      // The test asked what it says: the body rode, and stood with its edge at a wall of the map.
      expect(ridden).toBeGreaterThan(0);
      expect(atWall).toBeGreaterThan(0);
      if (name === 'Warlord') expect(runs).toBeGreaterThan(0);
      console.log(`A GROUND ROLE AND THE WALLS AS SOLIDS, ${name}: ${ridden.toFixed(1)} L ridden over ${TICKS * 4} ticks on the bounds alone, ${atWall} ticks with its edge at a wall${name === 'Warlord' ? `, ${runs} runs to its standard from the walls' corner` : ''}`);
    });
  }
});
