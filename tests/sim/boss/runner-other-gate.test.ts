// THE OTHER GATE UNBARS (the lead's ruling of Dec 4, 2026, 10:11 PM MT, on the question of the hunt with the
// drawn gap): "where the gate farthest from the knight lies beyond a wall of the map, or a solid stands on
// its place (the Bridges 77), THE OTHER GATE UNBARS, the edge marker points to it and the Runner rides for
// it; a marked PICK on ENEMIES-bosses.md l.542, which names no gate beyond a wall. My reason: l.542 makes the
// escape a ride through a gate that unbars with a marker pointing at it; a body gone at a wall where no gap
// is drawn reads as a fault of the game, and that weighs more than the longest last chance."
//
// The plan: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall"; l.542 "The gate farthest from the knight unbars, an edge marker
// points to it, and the Runner rides for it"; l.543 "it rides through the gate and is gone".
//
// What is held, in every land that holds a Runner, with the knight in either half of the ring:
// - a wall of the map between the ring's middle and the farthest gate: the other gate unbars, the ring's
//   word of its gates (the contract's `ring.gates`, what the edge marker reads) names that one open, and the
//   Runner is through on that gate's own place;
// - a solid on the farthest gate's place: the same;
// - both gates free (a prop elsewhere in the ring, the map's walls outside it): the farthest unbars, as
//   l.542 has it;
// - both gates shut: the farthest unbars, as l.542 has it, and the ride ends as it did (runner.ts, at the
//   nearest free place to its gate that it can come to).
//
// Every length of the game is read by its name from the data; the shares of the ring's radius the walls and
// the knight are set at are the test's own choices.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: each case rides a few fixtures to the gate, well under a
// second alone, and a whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { TAU } from '../../../src/core/math';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, Vec } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { noRound } from '../../../src/sim/boss/role';
import { runner, runnerGates, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<RunnerKit>;
/** The two gates: -1 the top (the top of the screen is where y is least), +1 the bottom. */
const GATES = [-1, 1] as const;
type Gate = (typeof GATES)[number];
const nameOf = (gate: Gate) => (gate < 0 ? 'top' : 'bottom');

/** No measure of the game: the rounding two bodies that touch may differ by. */
const TOUCH = 1e-9;

const own = (f: F) => runnerOwn(f.fight);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const gatePoint = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + gate * f.fight.ring!.r });
/** A gate's own place: its point on the wall drawn in by the body (runner.ts, the place its ride heads for on bare ground). */
const gatePlace = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + gate * (f.fight.ring!.r - f.body.radius) });
/** THE BOUND in ticks: the ring's whole wall once at Run (runner-gate-prop.test.ts). */
const bound = (f: F) => f.ctx.ticks((TAU * f.fight.ring!.r) / f.kit.runLs);

/** The lands that hold a Runner, each with the form of its first Runner's fight. */
const LANDS: { land: number; strong: boolean }[] = [];
for (const l of levels) {
  for (const lv of l.levels) {
    const fight = lv.fights.find((x) => x.role === 'Runner');
    if (fight === undefined) continue;
    LANDS.push({ land: l.number, strong: fight.strongerForm });
    break;
  }
}

function wallGap(b: Bounds | null, r: number, at: Vec): number {
  if (b === null) return Infinity;
  return Math.min(
    b.x0 === null ? Infinity : at.x - r - b.x0,
    b.x1 === null ? Infinity : b.x1 - r - at.x,
    b.y0 === null ? Infinity : at.y - r - b.y0,
    b.y1 === null ? Infinity : b.y1 - r - at.y,
  );
}

/** Is this a place the body can stand on: inside the ring's wall and the map's, clear of every solid. */
function free(f: F, at: Vec): boolean {
  const ring = f.fight.ring!;
  if (far(at, ring) > ring.r - f.body.radius + TOUCH) return false;
  if (wallGap(f.state.field.bounds ?? null, f.body.radius, at) < -TOUCH) return false;
  return (f.state.field.solids ?? []).every((s) => solidGap(s.shape, at.x, at.y, f.body.radius) >= -TOUCH);
}

/**
 * THE TEST'S HAND: a Runner at its ring's middle, the knight half way to the gate named `near`, the ground
 * laid by `lay` before its escape time runs out; then the time is run out and it is ridden to the tick it
 * turns for a gate.
 */
function leaving(at: { land: number; strong: boolean }, near: Gate, lay: (f: F) => void): F {
  const f = roleFixture(runner, 'Runner', at.strong, at.land);
  const ring = f.fight.ring!;
  rideTo(f, { x: ring.x, y: ring.y + (near * ring.r) / 2 });
  lay(f);
  f.body.pos = { x: ring.x, y: ring.y };
  f.body.prev = { ...f.body.pos };
  own(f).round = noRound();
  tick(f);
  expect(ring.gates!.map((g) => g.open), 'both gates are barred while the time runs').toEqual([false, false]);
  own(f).lived = f.ctx.ticks(f.data.number('runner.escape_s'));
  until(f, () => own(f).phase === 'gate', 'the ride for the gate');
  return f;
}

/** It rides until it is through: free on every tick, and through within THE BOUND. Gives where it stood then. */
function through(f: F, what: string): Vec {
  const most = bound(f);
  let ticks = 0;
  while (!own(f).escaped) {
    ticks += 1;
    if (ticks > most) expect.fail(`${what}: not through its gate in ${most} ticks`);
    tick(f);
    if (!free(f, f.body.pos)) expect.fail(`${what}: tick ${ticks}: the body lies over a solid or through a wall at (${f.body.pos.x}, ${f.body.pos.y})`);
  }
  return { ...f.body.pos };
}

/** A wall of the map across the ring, between its middle and the gate named: a share of the radius short of that gate. */
function wallBefore(f: F, gate: Gate): void {
  const ring = f.fight.ring!;
  const y = ring.y + gate * (ring.r - ring.r / 4);
  f.state.field.bounds = { x0: null, x1: null, y0: gate < 0 ? y : null, y1: gate > 0 ? y : null };
}

/** A medium prop with its middle on the place of the gate named. */
function propOn(f: F, gate: Gate, id: number): Solid {
  const at = gatePlace(f, gate);
  return { id, class: 'medium', shape: solidCircle(at.x, at.y, f.data.number('prop_medium_radius_L')) };
}

/** What a ride that ends through the gate named is held to. */
function holdsGate(f: F, gate: Gate, what: string): void {
  expect(own(f).gate, `${what}: the gate it rides for`).toEqual(gatePoint(f, gate));
  // The contract's word of the ring's gates, which the edge marker reads: the top first.
  expect(f.fight.ring!.gates, `${what}: the gate that is unbarred`).toEqual(runnerGates(nameOf(gate)));
  const stood = through(f, what);
  expect(far(stood, gatePlace(f, gate)), `${what}: how far from the gate's own place it was through`).toBeLessThanOrEqual(TOUCH);
}

describe('THE OTHER GATE UNBARS (the lead\'s ruling of Dec 4, 2026, 10:11 PM MT; ENEMIES-bosses.md l.542)', () => {
  it('the data holds a Runner in a land or more', () => {
    expect(LANDS.length).toBeGreaterThan(0);
  });

  for (const at of LANDS) {
    for (const near of GATES) {
      const farthest = -near as Gate;
      const said = `land ${at.land}${at.strong ? ', the stronger form' : ''}, the knight toward the ${nameOf(near)} gate`;

      it(`${said}: a wall of the map lies between the ring's middle and the ${nameOf(farthest)} gate: the ${nameOf(near)} gate unbars, the marker's word names it, and the Runner is through on its own place`, () => {
        const f = leaving(at, near, (g) => wallBefore(g, farthest));
        holdsGate(f, near, said);
      });

      it(`${said}: a solid stands on the ${nameOf(farthest)} gate's place: the ${nameOf(near)} gate unbars, the marker's word names it, and the Runner is through on its own place`, () => {
        const f = leaving(at, near, (g) => {
          g.state.field.solids = [propOn(g, farthest, 1)];
        });
        holdsGate(f, near, said);
      });

      it(`${said}: both gates are free, a prop stands elsewhere in the ring and the map's walls lie outside it: the ${nameOf(farthest)} gate unbars, the farthest (l.542)`, () => {
        const f = leaving(at, near, (g) => {
          const ring = g.fight.ring!;
          const r = g.data.number('prop_medium_radius_L');
          g.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(ring.x + ring.r / 2, ring.y, r) }];
          g.state.field.bounds = { x0: ring.x - ring.r - r, x1: ring.x + ring.r + r, y0: ring.y - ring.r - r, y1: ring.y + ring.r + r };
        });
        holdsGate(f, farthest, said);
      });

      it(`${said}: a solid stands on each gate's place: the ${nameOf(farthest)} gate unbars, the farthest (l.542), and the Runner is through at the nearest free place to it`, () => {
        const f = leaving(at, near, (g) => {
          g.state.field.solids = [propOn(g, farthest, 1), propOn(g, near, 2)];
        });
        expect(own(f).gate, said).toEqual(gatePoint(f, farthest));
        expect(f.fight.ring!.gates, said).toEqual(runnerGates(nameOf(farthest)));
        const stood = through(f, said);
        // No free place is the gate's own: it is through beside the prop, on the farthest gate's side of the ring.
        expect(far(stood, gatePlace(f, farthest)), said).toBeLessThan(far(stood, gatePlace(f, near)));
      });
    }
  }
});
