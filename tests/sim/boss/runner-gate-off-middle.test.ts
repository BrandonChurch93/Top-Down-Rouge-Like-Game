// THE WORDS OF A RUNNER'S GATE ARE THE SAME WHEREVER ITS RING STANDS (src/sim/boss/runner.ts: runnerGateBlind,
// runnerGateShut, runnerLeaves), found by the sweep the lead asked for (br176 of Dec 10, 2026, 3:28 PM MT: "a
// sweep of small changes over your own src against its fast tests: name each change no test catches and write
// the missing test, tests alone").
//
// The sweep: every small change of one sign of runner.ts from runnerGatePoints to partsLost, one at a time,
// against the fast tests of the Runner. What stood with every fast test green, and why: every fixture of
// those tests has its ring on the world's own middle (the role's fixture stands the ring where the knight
// begins), so a way out reckoned from the gate's place PLUS the ring's, in the stead of LESS it, read the
// same (runnerGateBlind, the two lines of its bearing). A ring of the game stands where the lock slides it,
// never there.
//
// The plan: ENEMIES-bosses.md l.540, "two gates on opposite sides, at the top and the bottom of the ring";
// l.542, l.543; the lead's ruling of Dec 4, 2026, 10:11 PM MT (a gate shut); his br168 of Dec 10, 2026 (a
// gate blind; tests/sim/boss/runner-gate-blind.test.ts, whose words these are, asked there of a ring on the
// middle).
//
// What is held, in every land that holds a Runner, at both gates, with the ring moved off the world's middle
// by a stretch of the test's own that lies on no axis: every word of a gate is what it is of the ring on the
// middle with the same ground about it:
//   - blind: bare ground, no; a wall the band's width behind it, yes, and the other gate no; THE BOUND (the
//     room for its whole body beyond the band: no; a hair less: yes; a hair more: no); a solid in its way
//     out: yes; the same beside the way, on either side: no; behind the other gate: no;
//   - blind, of a body of another size than the Runner's (the word takes the body's radius): the room is that
//     body's own, the band and its own width (in every land the Runner's radius and the band make one L
//     together, by the data as it stands, and with that sum a way out reckoned as one OVER its length in the
//     stead of TIMES it read the same: the last line of runnerGateBlind);
//   - shut: bare ground, no; a solid on the gate's own place: yes, and the other gate no;
//   - where it leaves on bare ground: the gate's point drawn in by its body, straight under or over the
//     ring's middle.
// Every length of the game is read by its name from the data; the stretch, the hair and the share of a body
// a solid stands off the way are the test's own.
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { footingOf } from '../../../src/sim/boss/role';
import { runner, runnerGateBlind, runnerGateShut, runnerLeaves } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Solid, Vec } from '../../../src/sim/contract/index';
import { roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT; at least 60,000 for a test that reads a pack). Each case builds
 * a fixture and asks a word of it; no ride. No number of the game.
 */
const FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_MS });

type F = RoleFixture<RunnerKit>;
/** The two gates: -1 the top (the top of the screen is where y is least), +1 the bottom. */
const GATES = [-1, 1] as const;
type Gate = (typeof GATES)[number];
const nameOf = (gate: Gate) => (gate < 0 ? 'top' : 'bottom');

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** No measure of the game: the rounding two places that are one may differ by. */
const TOUCH = 1e-9;
/** No measure of the game: the hair by which a wall is laid nearer or farther than THE BOUND, as a share of its body's radius. */
const HAIR = 1 / 100;
/** No measure of the game: how far beyond touching a solid stands off its way out, as a share of its body's radius. */
const BESIDE = 1 / 4;
/**
 * No measure of the game: the stretches the ring is moved from where the fixture stands it, as counts of
 * its own radius to the side and down: none (the fixture's own place), and two that lie on no axis, one
 * into each half of the world.
 */
/** No measure of the game: other sizes of a body than the Runner's, as shares of its radius. */
const SIZES: readonly number[] = [1 / 2, 3 / 2];
const MOVES: readonly Vec[] = [{ x: NONE, y: NONE }, { x: 3, y: 5 }, { x: -7, y: -4 }];

const far = (a: Vec, b: Vec) => Math.sqrt((a.x - b.x) ** TWICE + (a.y - b.y) ** TWICE);
const band = () => proseNumber('boss_arena_band_L');
const gatePoint = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + gate * f.fight.ring!.r });
const gatePlace = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + gate * (f.fight.ring!.r - f.body.radius) });
/** THE BOUND of the measure: the ground behind a gate's point that holds its whole body beyond the ring's band. */
const room = (f: F) => band() + TWICE * f.body.radius;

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

/** A Runner's fixture, its ring and its body moved by a stretch (in the ring's radii), the ground then laid by `lay`. */
function moved(at: { land: number; strong: boolean }, by: Vec, lay: (f: F) => void): F {
  const f = roleFixture(runner, 'Runner', at.strong, at.land);
  const ring = f.fight.ring!;
  const dx = by.x * ring.r;
  const dy = by.y * ring.r;
  ring.x += dx;
  ring.y += dy;
  f.body.pos = { x: f.body.pos.x + dx, y: f.body.pos.y + dy };
  f.body.prev = { ...f.body.pos };
  lay(f);
  return f;
}

/** A map whose walls lie `behind` L beyond the point of each gate named; no wall to the left or the right. */
function walls(f: F, behind: Partial<Record<'top' | 'bottom', number>>): void {
  const ring = f.fight.ring!;
  f.state.field.bounds = {
    x0: null,
    x1: null,
    y0: behind.top === undefined ? null : ring.y - ring.r - behind.top,
    y1: behind.bottom === undefined ? null : ring.y + ring.r + behind.bottom,
  };
}

/** A medium prop outside the ring behind the gate named, `aside` L off the gate's line, at the depth its body's middle comes to beyond the band. */
function propBehind(f: F, gate: Gate, aside: number): Solid {
  const point = gatePoint(f, gate);
  return { id: ONE, class: 'medium', shape: solidCircle(point.x + aside, point.y + gate * (band() + f.body.radius), f.data.number('prop_medium_radius_L')) };
}

describe('the words of a Runner\'s gate are the same wherever its ring stands (runner.ts, runnerGateBlind, runnerGateShut, runnerLeaves; ENEMIES-bosses.md l.540, l.542, l.543)', () => {
  it('the test\'s stretches: the fixture\'s own place, and two that lie on no axis', () => {
    expect(MOVES.filter((m) => m.x !== NONE && m.y !== NONE && Math.abs(m.x) !== Math.abs(m.y)).length).toBe(MOVES.length - ONE);
  });

  for (const at of LANDS) {
    for (const by of MOVES) {
      for (const gate of GATES) {
        const said = `land ${at.land}, the ring moved (${by.x}, ${by.y}) of its radius, the ${nameOf(gate)} gate`;
        const other = -gate as Gate;
        const blind = (ask: Gate, lay: (f: F) => void): boolean => {
          const f = moved(at, by, lay);
          return runnerGateBlind(footingOf(f.state), f.fight.ring!, f.body.radius, band(), gatePoint(f, ask));
        };
        const shut = (ask: Gate, lay: (f: F) => void): boolean => {
          const f = moved(at, by, lay);
          return runnerGateShut(footingOf(f.state), f.fight.ring!, f.body.radius, gatePoint(f, ask));
        };
        const aside = (f: F): number => f.data.number('prop_medium_radius_L') + f.body.radius * (ONE + BESIDE);

        it(`${said}: blind: bare ground, no; a wall the band's width behind it, yes, and the other gate no`, () => {
          expect(blind(gate, () => {}), 'bare ground').toBe(false);
          expect(blind(gate, (f) => walls(f, { [nameOf(other)]: band() })), 'a wall behind the other gate alone').toBe(false);
          expect(blind(gate, (f) => walls(f, { [nameOf(gate)]: band() })), 'a wall the band\'s width behind it').toBe(true);
          expect(blind(other, (f) => walls(f, { [nameOf(gate)]: band() })), 'the other gate').toBe(false);
        });

        it(`${said}: blind: THE BOUND: the room for its whole body beyond the band, no; a hair less, yes; a hair more, no`, () => {
          expect(blind(gate, (f) => walls(f, { [nameOf(gate)]: room(f) })), 'just the room').toBe(false);
          expect(blind(gate, (f) => walls(f, { [nameOf(gate)]: room(f) - HAIR * f.body.radius })), 'a hair less').toBe(true);
          expect(blind(gate, (f) => walls(f, { [nameOf(gate)]: room(f) + HAIR * f.body.radius })), 'a hair more').toBe(false);
        });

        it(`${said}: blind: a solid in its way out, yes; the same beside the way on either side, no; behind the other gate, no`, () => {
          expect(blind(gate, (f) => { f.state.field.solids = [propBehind(f, gate, NONE)]; }), 'in the way').toBe(true);
          expect(blind(gate, (f) => { f.state.field.solids = [propBehind(f, gate, aside(f))]; }), 'beside the way, to the one side').toBe(false);
          expect(blind(gate, (f) => { f.state.field.solids = [propBehind(f, gate, -aside(f))]; }), 'beside the way, to the other').toBe(false);
          expect(blind(gate, (f) => { f.state.field.solids = [propBehind(f, other, NONE)]; }), 'behind the other gate').toBe(false);
        });

        it(`${said}: blind, of a body half and half again the Runner's size: bare ground, no; the room of that body beyond the band, no; a hair less, yes; a hair more, no`, () => {
          for (const size of SIZES) {
            const word = (behind: ((r: number) => number) | null): boolean => {
              const f = moved(at, by, () => {});
              const r = f.body.radius * size;
              if (behind) walls(f, { [nameOf(gate)]: behind(r) });
              return runnerGateBlind(footingOf(f.state), f.fight.ring!, r, band(), gatePoint(f, gate));
            };
            expect(word(null), `size ${size}: bare ground`).toBe(false);
            expect(word((r) => band() + TWICE * r), `size ${size}: just its room`).toBe(false);
            expect(word((r) => band() + TWICE * r - HAIR * r), `size ${size}: a hair less`).toBe(true);
            expect(word((r) => band() + TWICE * r + HAIR * r), `size ${size}: a hair more`).toBe(false);
          }
        });

        it(`${said}: shut: bare ground, no; a solid on the gate's own place, yes, and the other gate no; on bare ground it leaves on the gate's own place`, () => {
          const onPlace = (f: F) => {
            const place = gatePlace(f, gate);
            f.state.field.solids = [{ id: ONE, class: 'medium', shape: solidCircle(place.x, place.y, f.data.number('prop_medium_radius_L')) }];
          };
          expect(shut(gate, () => {}), 'bare ground').toBe(false);
          expect(shut(gate, onPlace), 'a solid on its place').toBe(true);
          expect(shut(other, onPlace), 'the other gate').toBe(false);
          const f = moved(at, by, () => {});
          expect(far(runnerLeaves(footingOf(f.state), f.fight.ring!, f.body.radius, gatePoint(f, gate)), gatePlace(f, gate)), 'where it leaves').toBeLessThanOrEqual(TOUCH);
        });
      }
    }
  }
});
