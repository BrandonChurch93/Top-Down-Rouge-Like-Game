// A WALL'S ANSWER NEVER HANGS ON ITS JOINTS (the lead's ruling of Dec 4, 2026, 9:39 AM MT, on the Hellhound
// of LA6.5 the rider's agent measured at 9:32 AM MT). game-plan/ENEMIES-behaviours.md l.25: "Every ground
// foe picks a goal as its card says, walks straight if clear, and otherwise keeps the nearer free side of a
// solid object until the goal opens ... Walled Courtyard and Bridge have solid boundary walls". A Pack
// Flanker's goal is its side of the lead point (l.125), so it lies in the parapet whenever the knight rides
// within the side offset of it; a goal that lies in the solid cannot open, and the body walks straight at
// it (wayRound). The parapet is laid in pieces, a gate one solid between two stretches of wall
// (BALANCE-feel.md l.307): the body's way must be the same where the goal lies in the gate's piece and the
// stretch beside it stands in the straight way, as where both are one stretch.
// The bed is the real loop (createSim, sim.step) with the real field and the real enemies, a rider that
// stands where the case puts him, no director: a made case. Every place is measured from the field's own
// bounds and gates; every length is the data's.
import { describe, expect, it } from 'vitest';
import { levels, proseNumber, settingNumber } from '../../../src/data/index';
import { firstRideStart, gatesNear, levelId, solidGap, solidsOf, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, Solid, State, Vec } from '../../../src/sim/contract/index';
import { mapShapes, walledLevel } from '../../../src/sim/director/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { enemies } from '../../../src/sim/enemies/index';
import { field } from '../../../src/sim/field/index';
import { createSim } from '../../../src/sim/loop/index';

/** The time limit of a test of this file, in milliseconds: it steps the real loop; no number of the game. */
const LIMIT_MS = 240_000;
/** What the rounding of two places a gate's spacing apart may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-6;

/** The Hellhound's land (ENEMIES-catalogue: "Regular: Pack Flanker", LA6), the body of the measured ride. */
const LAND = levels.find((l) => l.name.includes('Ashen Citadel'))!;
const GATE = 'N-1';
const SPACING = settingNumber('bridge_escape_gate_spacing_L');
const AHEAD = proseNumber('ground_enemy_feeler_ahead_L');
const RIDER_R = settingNumber('rider_body_radius_L');

interface Case {
  state: State;
  /** The loop's own count of steps in a span of seconds. */
  ticks(seconds: number): number;
  hound: Enemy;
  /** The knight's place. */
  knight: Vec;
  /** The solids of the boundary in which the hound's goal lies. */
  holds: Solid[];
  /** The hound's place less the knight's, after each step. */
  track: Vec[];
  /** The room between the hound and the boundary's nearest piece, after each step. */
  gaps: number[];
}

/** The land's first level with an open way along x (the Bridge). */
function bridgeLevel(): number {
  for (const level of mapShapes().map((r) => r.level).filter(walledLevel).sort((a, b) => a - b)) {
    const sim = createSim({ ...firstRideStart(), level: levelId({ land: LAND.number, level }) }, 1, 'computer', { ...stubModules(), enemies, field });
    const b = sim.state.field.bounds;
    if (b && b.x0 === null && b.x1 === null) return level;
  }
  throw new Error('The land has no Bridge');
}

/**
 * The knight stands against the north parapet at the gate's middle moved `dx` along the wall, a Flanker
 * a feeler's length farther along and two of its radii off the wall's face; `steps` steps of the loop.
 */
function ride(dx: number, steps: number, made?: (c: Case) => void): Case {
  const start = { ...firstRideStart(), level: levelId({ land: LAND.number, level: bridgeLevel() }) };
  const sim = createSim(start, 1, 'computer', { ...stubModules(), enemies, field });
  const { state, ctx } = sim;
  const gate = gatesNear(state, ctx, { x: 0, y: 0 }, SPACING * 2).find((g) => g.id === GATE);
  if (!gate) throw new Error(`The Bridge has no gate ${GATE}`);
  const mid = (state.field.bounds!.y0! + state.field.bounds!.y1!) / 2;
  // Into the ground from the wall's face: +1 or -1 along y.
  const inward = mid > gate.y ? 1 : -1;
  const knight = { x: gate.x + dx, y: gate.y + inward * RIDER_R };
  const rider = state.rider;
  const stand = (): void => {
    rider.pos = { ...knight };
    rider.prev = { ...knight };
    rider.vel = { x: 0, y: 0 };
    state.view.x = knight.x;
    state.view.y = knight.y;
    field.solidsWindow?.(state, ctx);
  };
  stand();
  const body = bodyId(sim.data, `LA${LAND.number}`, 'Hellhound');
  const probe = enemies.spawn(state, ctx, { body, form: 'regular', pos: { x: knight.x, y: mid }, hpMult: 1, hp: null, slot: -1 });
  const at = { x: gate.x + dx + gate.width / 2 + settingNumber('camera_wall_overscan_L') / 2 + AHEAD, y: gate.y + inward * probe.radius * 2 };
  enemies.remove(state, ctx, probe.id, 'silent');
  const hound = enemies.spawn(state, ctx, { body, form: 'regular', pos: at, hpMult: 1, hp: null, slot: -1 });
  // Its side of the rider's line is the wall's: his way forward lies so (goal(), the line of a rider who
  // stands is rider.dir, addendum 036, rule 6). A made case: no module of this bed rides him, so the test
  // writes the contract's word as his step would have, along the wall. His picture shows that side too.
  rider.facing = Number(hound.ai['side']) * inward > 0 ? -1 : 1;
  rider.dir = { x: rider.facing, y: 0 };
  const goal = { x: knight.x, y: knight.y - inward * proseNumber('flanker_side_offset_L') };
  const holds = solidsOf(state).filter((s) => (s.class === 'wall' || s.class === 'gate') && solidGap(s.shape, goal.x, goal.y, hound.radius) < 0);
  const track: Vec[] = [];
  const gaps: number[] = [];
  const c: Case = { state, ticks: (seconds) => ctx.ticks(seconds), hound, knight, holds, track, gaps };
  made?.(c);
  for (let i = 0; i < steps; i++) {
    stand();
    sim.step();
    track.push({ x: hound.pos.x - knight.x, y: hound.pos.y - knight.y });
    gaps.push(Math.min(...solidsOf(state).filter((w) => w.class === 'wall' || w.class === 'gate').map((w) => solidGap(w.shape, hound.pos.x, hound.pos.y, hound.radius))));
  }
  return c;
}

/**
 * The steps of a ride up to the hound's first touch of the boundary: the way wayRound gave it, before the
 * slide (the contract's moveRound) takes the step. From the touch on the slide alone rules, and through the
 * round ends of two pieces at a joint it is not to the last digit the slide along one flat face (MEASURED
 * here: 4.4e-3 L along the wall in the 4 steps before the rest; the contract's and the field's, not this
 * rule's).
 */
function tillTouch(c: Case): Vec[] {
  const at = c.gaps.findIndex((g) => g < ROUND);
  if (at < 0) throw new Error('The hound never touched the wall in the ride');
  return c.track.slice(0, at);
}

/** The largest distance between two tracks, step by step; Infinity where they differ in length. */
function apart(a: readonly Vec[], b: readonly Vec[]): number {
  if (a.length !== b.length) return Infinity;
  return a.reduce((most, p, i) => Math.max(most, Math.abs(p.x - b[i]!.x), Math.abs(p.y - b[i]!.y)), 0);
}

/** A span of the test's own, in steps: the seconds a gate's spacing holds feeler lengths. No number of the game. */
const stepsOf = (c: Case): number => c.ticks(SPACING / AHEAD);

describe("a Flanker whose goal lies in the parapet: the wall's answer does not hang on its joints", () => {
  it('the made cases: at the gate the goal lies in the gate alone, half a spacing on in one stretch of wall alone; no prop stands near either', () => {
    for (const [dx, cls] of [[0, 'gate'], [SPACING / 2, 'wall']] as const) {
      const c = ride(dx, 0);
      expect(c.holds.map((s) => s.class)).toEqual([cls]);
      // The stretch in the straight way at the gate is another piece than the one that holds the goal.
      const near = solidsOf(c.state).filter((s) => solidGap(s.shape, c.hound.pos.x, c.hound.pos.y, c.hound.radius) < AHEAD);
      expect(near.every((s) => s.class === 'wall' || s.class === 'gate')).toBe(true);
      expect(near.some((s) => s.class === 'wall')).toBe(true);
    }
  }, LIMIT_MS);

  it('walks the same way to the wall where the goal lies in the gate beside the stretch it meets as where both are one stretch', () => {
    const steps = stepsOf(ride(0, 0));
    const joint = tillTouch(ride(0, steps));
    const whole = tillTouch(ride(SPACING / 2, steps));
    expect(whole.length).toBeGreaterThan(1);
    expect(apart(joint, whole)).toBeLessThan(ROUND);
  }, LIMIT_MS);

  it('a turn kept round a stretch ends when the goal lies in the gate beside it: the same way as where both are one stretch', () => {
    const steps = stepsOf(ride(0, 0));
    const whole = tillTouch(ride(SPACING / 2, steps));
    const kept = tillTouch(ride(0, steps, (c) => {
      const stretch = solidsOf(c.state)
        .filter((s) => s.class === 'wall')
        .sort((a, b) => solidGap(a.shape, c.hound.pos.x, c.hound.pos.y) - solidGap(b.shape, c.hound.pos.x, c.hound.pos.y))[0]!;
      expect(c.holds.includes(stretch)).toBe(false);
      // The turn as wayRound keeps it: the side that leads along the wall toward the gate, round that stretch.
      c.hound.ai['round'] = c.hound.pos.y > c.knight.y ? 1 : -1;
      c.hound.ai['roundOf'] = stretch.id;
    }));
    expect(apart(kept, whole)).toBeLessThan(ROUND);
  }, LIMIT_MS);
});
