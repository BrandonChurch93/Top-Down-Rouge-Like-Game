// A HELPER ASKED ON A POINT OF THE RING'S WALL WHERE A SOLID OF THE FIELD STANDS (game-plan/
// ENEMIES-behaviours.md l.29, "Skip blocked or unsafe points"; ENEMIES-bosses.md l.108, "Helpers enter at
// least 2 L from the rider through the ring wall or on an entry mark").
//
// WHAT WAS MEASURED (Dec 10, 2026, on the Land 3 team's ride of LA3.4 with this builder's taken heads under
// it): the boss asked a helper on the wall of its ring where a solid of the field stood, the enemies' spawn
// bore it at the field's freePlace of that point (src/sim/enemies/index.ts, spawn), 0.78 L inside the wall,
// and the Land 3 team's clause of the helpers called it wrong: "stands on no told mark ... off the wall".
// THE PICK, the Land 3 team's and this builder's (their mails of Dec 10, 2026, 2:08 and 2:10 AM MT): the
// spawn stays, and the clause takes a fourth place, written by this builder in tests/lands/la3/level.ts by
// the owner's yes: movedOffSolid, taken "only where both hold: the body's own place is free (the field's
// freePlace of it is itself) and its radial wall point is not free. A body moved inward with a free wall
// point behind it stays wrong" (the owner's first point). This file holds that function on the real field
// of a level of the land, a case a test; a ride need not show the case for the clause to be held.
// The test is not about the view: its bed lies at a view of one by name (the land's startOf). No number of
// the game is typed: the ring of each case is the test's own geometry, made from the solid's own size.
import { describe, expect, it, vi } from 'vitest';
import { buildModules, makeFixture } from '../../../src/sim/index';
import type { Solid, State, Vec } from '../../../src/sim/index';
import { movedOffSolid } from '../../lands/la3/level';
import { levelAt, startOf } from '../../lands/la3/ride';

/** The time limit of a test of this file, in the machine's milliseconds: it reads the pack and asks a field; no number of the game. */
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

/** Counts and the test's own geometry, no number of the game. */
const NONE = 0;
const TWICE = 2;
const FOUR = 4;
/** The radius of the body asked, by the data's name: a helper is a regular of the land, and the lightest class is a body the land has. */
const BODY_RADIUS = 'enemy_light_body_radius_L';
/** The level of the land the field is made for: the first of its list. */
const PLACE = NONE;

interface Case { ended: State; radius: number; solid: Solid; free: (p: Vec) => Vec }

/** The real field of the level at its start, a body's radius, and a round solid of it that is no wall and no gate. */
function field(): Case {
  const f = makeFixture({ modules: buildModules(), start: startOf(levelAt(PLACE)) });
  const solid = (f.state.field.solids ?? []).find((s) => s.class !== 'wall' && s.class !== 'gate' && s.shape.kind === 'circle' && s.clearedAt === undefined);
  if (solid === undefined) throw new Error('The field of the level shows no round solid at its start');
  const radius = f.data.number(BODY_RADIUS);
  return { ended: f.state, radius, solid, free: (p) => f.modules.field.freePlace!(f.state, f.ctx, p, radius) };
}

/** A body borne at the field's free place of the solid's middle, and the ring whose wall passes through that middle on the body's line. */
function borne(c: Case): { x: number; y: number; radius: number; ringX: number; ringY: number; ringR: number } {
  const mid = { x: c.solid.shape.x, y: c.solid.shape.y };
  const at = c.free(mid);
  const off = Math.sqrt((at.x - mid.x) ** 2 + (at.y - mid.y) ** 2);
  expect(off).toBeGreaterThan(NONE);
  // The ring's middle lies on the line from the solid's middle through the body, four times as far.
  const r = off * FOUR;
  return { x: at.x, y: at.y, radius: c.radius, ringX: mid.x + ((at.x - mid.x) / off) * r, ringY: mid.y + ((at.y - mid.y) / off) * r, ringR: r };
}

describe("a boss's helper moved off a solid of the field that stands on the ring's wall (ENEMIES-behaviours.md l.29; ENEMIES-bosses.md l.108)", () => {
  it('is taken where its own place is free and its radial wall point is not', () => {
    const c = field();
    const b = borne(c);
    // The body's own place is the field's free place of itself; the wall point, the solid's middle, is not.
    expect(c.free({ x: b.x, y: b.y })).toEqual({ x: b.x, y: b.y });
    expect(c.free({ x: c.solid.shape.x, y: c.solid.shape.y })).not.toEqual({ x: c.solid.shape.x, y: c.solid.shape.y });
    expect(movedOffSolid(b, c.ended)).toBe(true);
  });

  it('is not taken where its radial wall point is free: a body moved inward with a free wall point behind it stays wrong', () => {
    const c = field();
    const b = borne(c);
    // The same body with a ring half as wide about the same middle: its wall point lies between the body and the ring's middle.
    const half = { ...b, ringR: b.ringR / TWICE };
    const fromMid = Math.sqrt((b.x - b.ringX) ** 2 + (b.y - b.ringY) ** 2);
    const wall = { x: b.ringX + ((b.x - b.ringX) / fromMid) * half.ringR, y: b.ringY + ((b.y - b.ringY) / fromMid) * half.ringR };
    expect(c.free(wall)).toEqual(wall);
    expect(movedOffSolid(half, c.ended)).toBe(false);
  });

  it('is not taken where its own place is not free: a body that stands in the solid stays wrong', () => {
    const c = field();
    const b = borne(c);
    // The body on the solid's own middle, the ring's wall through it still.
    const inIt = { ...b, x: c.solid.shape.x, y: c.solid.shape.y };
    expect(movedOffSolid(inIt, c.ended)).toBe(false);
  });

  it('is not taken where the ride kept no ring for it, where it stood on the ring\'s middle, or where the ride left no state', () => {
    const c = field();
    const b = borne(c);
    expect(movedOffSolid({ ...b, ringX: null, ringY: null, ringR: null }, c.ended)).toBe(false);
    expect(movedOffSolid({ ...b, x: b.ringX, y: b.ringY }, c.ended)).toBe(false);
    expect(movedOffSolid(b, null)).toBe(false);
  });
});
