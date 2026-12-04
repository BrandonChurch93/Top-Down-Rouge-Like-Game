// The frame's way-out check and a solid that is to be raised (role.ts, Frame.wayOut, its last word `raised`;
// ENEMIES-bosses.md l.144; BALANCE-feel.md l.326 "boss way-out checks treat pillars as solid so an attack's
// only safe gap never hides behind one"; J2's ask of Dec 3, 2026, 9:00 PM MT, ruled 10:28 PM MT): a signature
// that raises a solid with its mark hands the solid's shape to the check, and the check counts it from the
// lock on as a solid that already stands. That is the reading that never counts the knight clear sooner
// than the game brings him clear: a place the solid will stand on is no way out.
//
// The test is of one thing: a shape handed as `raised` is answered exactly as the same shape standing in the
// state's list (solidsOf), case for case, and with no such word the check is the check as it was.
//
// No number of the game is typed here: the solids are the plan's three classes by their settings, the marks
// are sized by the ring.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import { proseNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle } from '../../../src/sim/contract/index';
import type { AnyShape, BossFight, Ctx, SolidShape, State, Vec } from '../../../src/sim/contract/index';
import { at, bossFixture, enter } from './helpers';
import type { BossFixture } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The parts a length of the test is cut in, and the bearings a solid is tried at round the rider. */
const PARTS = 8;
const TURN = 2 * Math.PI;

/** The frame's check with its last word, as role.ts is to name it. */
type WayOut = (state: State, ctx: Ctx, fight: BossFight, rider: Vec, tellS: number, marks: AnyShape[], raised?: readonly SolidShape[]) => boolean;
const wayOut = FRAME.wayOut as WayOut;

interface Case { what: string; rider: Vec; tellS: number; marks: AnyShape[]; solid: SolidShape }

function ringed(): { f: BossFixture; ring: { x: number; y: number; r: number }; body: Vec } {
  const f = bossFixture();
  const b = enter(f, 0);
  const ring = f.state.boss!.ring!;
  // The body stands half way out from the ring's middle.
  b.pos = { x: ring.x + ring.r / 2, y: ring.y };
  b.prev = { ...b.pos };
  return { f, ring, body: b.pos };
}

/** The solids of the plan's three classes, each set beside the rider at a bearing, a part of the clear disk off him. */
function solidsBy(f: BossFixture, rider: Vec, bearing: number): { what: string; shape: SolidShape }[] {
  const n = f.data.number;
  const knight = n('rider_body_radius_L');
  const off = n('way_out_clear_L') / PARTS;
  const small = n('prop_small_radius_L');
  const medium = n('prop_medium_radius_L');
  const depth = proseNumber('prop_long_depth_L');
  const s = at(rider, bearing, knight + small + off);
  const m = at(rider, bearing, knight + medium + off);
  const l = at(rider, bearing, knight + depth / 2 + off);
  return [
    { what: 'a small solid', shape: solidCircle(s.x, s.y, small) },
    { what: 'a medium solid', shape: solidCircle(m.x, m.y, medium) },
    // The Long solid lies across the bearing: a wall before him.
    { what: 'a Long solid across', shape: solidCapsule(l.x, l.y, proseNumber('prop_long_length_L'), depth, bearing + TURN / 4) },
  ];
}

function casesOf(f: BossFixture, ring: { x: number; y: number; r: number }, body: Vec): Case[] {
  const out: Case[] = [];
  const margin = f.data.number('boss_reach_margin_s');
  const knight = f.data.number('rider_body_radius_L');
  // Riders: near the ring's middle, at the wall away from the body, at the wall beside it.
  const riders: Vec[] = [
    at(ring, TURN / PARTS, ring.r / PARTS),
    at(ring, TURN / 2 + TURN / PARTS, ring.r - knight),
    at(ring, TURN / 4, ring.r - knight),
  ];
  for (const tells of [2, 3, 5]) for (const rider of riders) for (let part = 1; part <= PARTS; part += 2) {
    // A lane through the rider, across the line from the body to him.
    const dir = Math.atan2(rider.y - body.y, rider.x - body.x) + TURN / 4;
    const a = at(rider, dir, ring.r);
    const b = at(rider, dir + TURN / 2, ring.r);
    const lane: AnyShape = { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: (ring.r * part) / (2 * PARTS) };
    const round: AnyShape = { kind: 'circle', x: rider.x, y: rider.y, r: (ring.r * part) / (2 * PARTS) };
    for (const [name, marks] of [['a lane through him', [lane]], ['a circle on him', [round]]] as const) {
      for (let k = 0; k < PARTS; k++) for (const solid of solidsBy(f, rider, (TURN * k) / PARTS)) {
        out.push({
          what: `${name}, ${part}/${2 * PARTS} of the ring; ${solid.what} at bearing ${k}/${PARTS} of a turn; rider at (${(rider.x - ring.x).toFixed(2)}, ${(rider.y - ring.y).toFixed(2)}) from the ring's middle; a tell of ${tells} reach margins`,
          rider, tellS: margin * tells, marks: [...marks], solid: solid.shape,
        });
      }
    }
  }
  return out;
}

describe('the frame\'s way-out check counts a solid to be raised as a solid that stands (role.ts, Frame.wayOut, `raised`)', () => {
  const { f, ring, body } = ringed();
  const fight = f.state.boss!;
  const cases = casesOf(f, ring, body);

  it('a shape handed as raised is answered as the same shape standing in the state\'s list, case for case; and the solid changes the answer in some', () => {
    const wrong: string[] = [];
    let shut = 0;
    let yes = 0;
    let no = 0;
    for (const c of cases) {
      f.state.field.solids = [];
      const open = wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks);
      f.state.field.solids = [{ id: 1, class: 'small', shape: c.solid }];
      const stood = wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks);
      f.state.field.solids = [];
      const told = wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks, [c.solid]);
      if (told !== stood) wrong.push(`raised ${told}, standing ${stood}: ${c.what}`);
      if (stood !== open) shut += 1;
      if (stood) yes += 1; else no += 1;
    }
    console.log(`way out with a solid to be raised: ${cases.length} cases, ${yes} yes and ${no} no with the solid standing, ${shut} where the solid changes the answer`);
    expect(wrong).toEqual([]);
    // The test bites: there are cases the solid shuts, and both answers are met.
    expect(shut).toBeGreaterThan(0);
    expect(yes).toBeGreaterThan(0);
    expect(no).toBeGreaterThan(0);
  });

  it('a raised shape beside a standing one is answered as the two standing', () => {
    const wrong: string[] = [];
    let shut = 0;
    for (let i = 0; i + 1 < cases.length; i += 2) {
      const c = cases[i]!;
      // The second solid: the next case's, where it is of the same rider and mark (the cases run solid by solid).
      const other = cases[i + 1]!;
      if (other.rider !== c.rider || other.tellS !== c.tellS) continue;
      f.state.field.solids = [{ id: 1, class: 'small', shape: c.solid }];
      const one = wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks);
      const told = wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks, [other.solid]);
      f.state.field.solids = [{ id: 1, class: 'small', shape: c.solid }, { id: 2, class: 'small', shape: other.solid }];
      const both = wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks);
      if (told !== both) wrong.push(`one standing and one raised ${told}, both standing ${both}: ${c.what}`);
      if (both !== one) shut += 1;
    }
    f.state.field.solids = [];
    expect(wrong).toEqual([]);
    expect(shut).toBeGreaterThan(0);
  });

  it('with no such word, or an empty one, the check is the check as it was', () => {
    for (const c of cases) {
      f.state.field.solids = [{ id: 1, class: 'small', shape: c.solid }];
      const was = wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks);
      expect(wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks, []), c.what).toBe(was);
      expect(wayOut(f.state, f.ctx, fight, c.rider, c.tellS, c.marks, undefined), c.what).toBe(was);
    }
    f.state.field.solids = [];
  });
});
