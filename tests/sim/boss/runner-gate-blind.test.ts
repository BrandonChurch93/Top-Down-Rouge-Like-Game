// A GATE THAT OPENS ONTO A WALL (the lead's br168 of Dec 10, 2026, 5:43 AM MT; found by the floors' builder on
// the iPad on the riders' ride of LA1.6, his fifty-fourth sheet: "the ring stands against the lower wall of
// the level, its lower opening unbars, and the Fox Plunder-Rider rides out straight at the stone wall and is
// gone there").
//
// The plan: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall"; l.542 "The gate farthest from the knight unbars, an edge marker
// points to it, and the Runner rides for it"; l.543 "it rides through the gate and is gone".
// kit/addenda/007, rule 5: "the ring lies whole inside the map's walls, measured at the outer edge of its
// band", so a ring locked beside a wall of its map leaves `boss_arena_band_L` of ground behind the gate on
// that side and no more; rule 8: "whether one of its two gates may face a prop or a map wall after a slide is
// not ruled here".
// The lead's ruling of Dec 4, 2026, 10:11 PM MT (tests/sim/boss/runner-other-gate.test.ts): "where the gate
// farthest from the knight lies beyond a wall of the map, or a solid stands on its place, THE OTHER GATE
// UNBARS ... a body gone at a wall where no gap is drawn reads as a fault of the game, and that weighs more
// than the longest last chance."
//
// What is held here, in every land that holds a Runner, with the knight in either half of the ring: a gate
// with no room behind it for the Runner's whole body beyond the ring's band counts as shut for the unbarring:
// - the ring at rule 5's limit beside a wall, open ground behind the other gate: the other gate unbars, the
//   ring's word of its gates names it, and the Runner is through on that gate's own place;
// - the same on the plan's two walled maps, by their own widths (BALANCE-feel.md l.304, l.306);
// - THE BOUND of the measure: a wall that leaves just the room for his whole body beyond the band shuts
//   nothing (the farthest unbars, l.542); a hair less room shuts it;
// - a solid in his way out behind the farthest gate: the other unbars; a solid beside that way, which his
//   body passes clear of, shuts nothing;
// - no room behind either gate: the farthest unbars, as l.542 has it;
// - a shut gate stays the worst (the ruling of Dec 4): the farthest shut by a solid on its place and the
//   other blind: the other unbars, as before this cure; the farthest blind and the other shut: the farthest.
//
// - THE LOCK'S OWN TOUCH (the floors' builder's finding of Dec 10, 2026, 6:21 AM MT, MEASURED by him with
//   this head's rule laid over his count: on LA2.5, seed 20261202, the lock had slid the ring until the
//   Runner's stand at a gate just touched a small prop that lay beside it and a little ahead; the body's
//   circle ridden out FROM THE STAND grazed it by a hundredth of an L and the gate read blind with 3.60 L of
//   clear ground behind it; both gates then ranked alike and the gate at the wall unbarred as before; 161
//   gates of his Bridge lattice, 18,464 unbarrings): a solid that touches the stand from beside, and no
//   more than a part of the way ahead, is no solid in its way out. The ground behind a gate is asked from
//   the gate's POINT on, where its middle crosses the wall's line; the ground inside the wall is the stand's,
//   which the word of a shut gate asks.
//
// And the word itself, `runnerGateBlind`, asked of a ring alone (the last block): bare ground, the bound to
// the rounding, a solid in the way and beside it, and that it says nothing of a gate's own place inside the
// wall (that is `runnerGateShut`'s).
//
// Every length of the game is read by its name from the data; the hair, the share of a body a solid stands
// off the way and the knight's place are the test's own choices.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT). Its ground: each case rides a fixture or two to the gate, well under a
// second alone, and a whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 240_000;
vi.setConfig({ testTimeout: FILE_MS });
import { TAU } from '../../../src/core/math';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, Vec } from '../../../src/sim/contract/index';
import { levels, proseNumber } from '../../../src/data/index';
import { footingOf, noRound } from '../../../src/sim/boss/role';
import { runner, runnerGateBlind, runnerGateShut, runnerGates, runnerOwn } from '../../../src/sim/boss/runner';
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
/** No measure of the game: the hair by which a wall is laid nearer than THE BOUND, as a share of his body's radius. */
const HAIR = 1 / 100;
/** No measure of the game: how far beyond touching a solid stands off his way out, as a share of his body's radius. */
const BESIDE = 1 / 4;

/**
 * No measure of the game: how far ahead of its stand, as a share of the reach at which the two touch, a solid
 * that touches the stand from beside lies (the floors' builder's case: 0.15 L ahead at a reach of 1.15 L).
 */
const AHEAD = 1 / 8;

const own = (f: F) => runnerOwn(f.fight);
const far = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const gatePoint = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + gate * f.fight.ring!.r });
/** A gate's own place: its point on the wall drawn in by the body (runner.ts, the place its ride heads for on bare ground). */
const gatePlace = (f: F, gate: Gate): Vec => ({ x: f.fight.ring!.x, y: f.fight.ring!.y + gate * (f.fight.ring!.r - f.body.radius) });
/** THE BOUND in ticks of a ride for a gate: the ring's whole wall once at Run (runner-gate-prop.test.ts). */
const bound = (f: F) => f.ctx.ticks((TAU * f.fight.ring!.r) / f.kit.runLs);
/** The width of a ring's band outside its wall (addendum 007, rule 5; BALANCE-feel.md l.132). */
const band = () => proseNumber('boss_arena_band_L');
/** THE BOUND of the measure: the ground behind a gate's point that holds his whole body beyond the ring's band. */
const room = (f: F) => band() + 2 * f.body.radius;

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
 * THE TEST'S HAND (as runner-other-gate.test.ts): a Runner at its ring's middle, the knight half way to the
 * gate named `near`, the ground laid by `lay` before its escape time runs out; then the time is run out and
 * it is ridden to the tick it turns for a gate.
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

/**
 * A map whose walls lie `behind` L beyond the point of each gate named (a gate not named: no wall on its
 * side); no wall to the left or the right. The ring lies whole inside them where `behind` is the band or more.
 */
function walls(f: F, behind: Partial<Record<'top' | 'bottom', number>>): void {
  const ring = f.fight.ring!;
  f.state.field.bounds = {
    x0: null,
    x1: null,
    y0: behind.top === undefined ? null : ring.y - ring.r - behind.top,
    y1: behind.bottom === undefined ? null : ring.y + ring.r + behind.bottom,
  };
}

/** The walls of a map `width` L across, top to bottom, the ring at rule 5's limit beside the wall of the gate named. */
function mapAtLimit(f: F, gate: Gate, width: number): void {
  const here = band();
  const there = width - 2 * f.fight.ring!.r - here;
  walls(f, gate < 0 ? { top: here, bottom: there } : { bottom: here, top: there });
}

/** A medium prop outside the ring behind the gate named, `aside` L off the gate's line, at the depth his body's middle comes to beyond the band. */
function propBehind(f: F, gate: Gate, aside: number, id: number): Solid {
  const point = gatePoint(f, gate);
  return { id, class: 'medium', shape: solidCircle(point.x + aside, point.y + gate * (band() + f.body.radius), f.data.number('prop_medium_radius_L')) };
}

/** A small prop that just touches the Runner's stand at the gate named, from beside and AHEAD of the way toward the gate's point (the lock's own touch). */
function propAtStand(f: F, gate: Gate, id: number): Solid {
  const stand = gatePlace(f, gate);
  const radius = f.data.number('prop_small_radius_L');
  const reach = f.body.radius + radius;
  return { id, class: 'small', shape: solidCircle(stand.x + reach * Math.sqrt(1 - AHEAD * AHEAD), stand.y + gate * reach * AHEAD, radius) };
}

/** What a ride that ends through the gate named is held to. */
function holdsGate(f: F, gate: Gate, what: string): void {
  expect(own(f).gate, `${what}: the gate it rides for`).toEqual(gatePoint(f, gate));
  // The contract's word of the ring's gates, which the edge marker reads: the top first.
  expect(f.fight.ring!.gates, `${what}: the gate that is unbarred`).toEqual(runnerGates(nameOf(gate)));
  const stood = through(f, what);
  expect(far(stood, gatePlace(f, gate)), `${what}: how far from the gate's own place it was through`).toBeLessThanOrEqual(TOUCH);
}

describe('A GATE THAT OPENS ONTO A WALL COUNTS AS SHUT FOR THE UNBARRING (the lead\'s br168; his ruling of Dec 4, 2026, 10:11 PM MT; ENEMIES-bosses.md l.542, l.543)', () => {
  it('the data holds a Runner in a land or more, and the plan\'s walled maps hold a Runner\'s ring with its band', () => {
    expect(LANDS.length).toBeGreaterThan(0);
    const f = roleFixture(runner, 'Runner', LANDS[0]!.strong, LANDS[0]!.land);
    const ringWide = 2 * (f.fight.ring!.r + band());
    expect(f.data.number('bridge_width_L')).toBeGreaterThanOrEqual(ringWide);
    expect(f.data.number('courtyard_size_L')).toBeGreaterThanOrEqual(ringWide);
  });

  for (const at of LANDS) {
    for (const near of GATES) {
      const farthest = -near as Gate;
      const said = `land ${at.land}${at.strong ? ', the stronger form' : ''}, the knight toward the ${nameOf(near)} gate`;

      it(`${said}: the ring lies at rule 5's limit, the band's width from a wall behind the ${nameOf(farthest)} gate, and open ground lies behind the other: the ${nameOf(near)} gate unbars, the marker's word names it, and the Runner is through on its own place`, () => {
        const f = leaving(at, near, (g) => walls(g, { [nameOf(farthest)]: band() }));
        holdsGate(f, near, said);
      });

      for (const map of ['bridge_width_L', 'courtyard_size_L'] as const) {
        it(`${said}: on a map as wide as ${map}, the ring at rule 5's limit beside the wall of the ${nameOf(farthest)} gate: the ${nameOf(near)} gate unbars, and the Runner is through on its own place`, () => {
          const f = leaving(at, near, (g) => mapAtLimit(g, farthest, g.data.number(map)));
          // The plan's map leaves the other gate the room: else this case says nothing of the map.
          expect(f.data.number(map) - 2 * f.fight.ring!.r - band(), `${said}: the ground behind the other gate`).toBeGreaterThanOrEqual(room(f));
          holdsGate(f, near, said);
        });
      }

      it(`${said}: THE BOUND: a wall behind the ${nameOf(farthest)} gate that leaves just the room for its whole body beyond the band shuts nothing: the ${nameOf(farthest)} gate unbars, the farthest (l.542)`, () => {
        const f = leaving(at, near, (g) => walls(g, { [nameOf(farthest)]: room(g) }));
        holdsGate(f, farthest, said);
      });

      it(`${said}: THE BOUND: a hair less room than that behind the ${nameOf(farthest)} gate: the ${nameOf(near)} gate unbars`, () => {
        const f = leaving(at, near, (g) => walls(g, { [nameOf(farthest)]: room(g) - HAIR * g.body.radius }));
        holdsGate(f, near, said);
      });

      it(`${said}: a solid stands in its way out behind the ${nameOf(farthest)} gate, outside the ring: the ${nameOf(near)} gate unbars`, () => {
        const f = leaving(at, near, (g) => {
          g.state.field.solids = [propBehind(g, farthest, 0, 1)];
        });
        holdsGate(f, near, said);
      });

      it(`${said}: a solid stands beside its way out behind the ${nameOf(farthest)} gate, clear of its body: the ${nameOf(farthest)} gate unbars, the farthest (l.542)`, () => {
        const f = leaving(at, near, (g) => {
          const aside = g.data.number('prop_medium_radius_L') + g.body.radius * (1 + BESIDE);
          g.state.field.solids = [propBehind(g, farthest, aside, 1)];
        });
        holdsGate(f, farthest, said);
      });

      it(`${said}: no room behind either gate (a wall the band's width behind each): the ${nameOf(farthest)} gate unbars, the farthest (l.542)`, () => {
        const f = leaving(at, near, (g) => walls(g, { top: band(), bottom: band() }));
        holdsGate(f, farthest, said);
      });

      it(`${said}: THE LOCK'S OWN TOUCH: a wall lies the band's width behind the ${nameOf(farthest)} gate, and a small prop just touches its stand at the ${nameOf(near)} gate from beside, open ground behind that gate: the ${nameOf(near)} gate unbars`, () => {
        const f = leaving(at, near, (g) => {
          walls(g, { [nameOf(farthest)]: band() });
          g.state.field.solids = [propAtStand(g, near, 1)];
        });
        expect(runnerGateShut(footingOf(f.state), f.fight.ring!, f.body.radius, gatePoint(f, near)), `${said}: is the ${nameOf(near)} gate shut by the prop at its stand`).toBe(false);
        holdsGate(f, near, said);
      });

      it(`${said}: A SHUT GATE STAYS THE WORST: a solid stands on the place of the ${nameOf(farthest)} gate and a wall lies the band's width behind the ${nameOf(near)} gate: the ${nameOf(near)} gate unbars, as the ruling of Dec 4 has it`, () => {
        const f = leaving(at, near, (g) => {
          const place = gatePlace(g, farthest);
          g.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(place.x, place.y, g.data.number('prop_medium_radius_L')) }];
          walls(g, { [nameOf(near)]: band() });
        });
        expect(own(f).gate, `${said}: the gate it rides for`).toEqual(gatePoint(f, near));
        expect(f.fight.ring!.gates, `${said}: the gate that is unbarred`).toEqual(runnerGates(nameOf(near)));
        const stood = through(f, said);
        expect(far(stood, gatePlace(f, near)), `${said}: how far from the gate's own place it was through`).toBeLessThanOrEqual(TOUCH);
      });

      it(`${said}: A SHUT GATE STAYS THE WORST: a wall lies the band's width behind the ${nameOf(farthest)} gate and a solid stands on the place of the ${nameOf(near)} gate: the ${nameOf(farthest)} gate unbars, the farthest`, () => {
        const f = leaving(at, near, (g) => {
          const place = gatePlace(g, near);
          g.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(place.x, place.y, g.data.number('prop_medium_radius_L')) }];
          walls(g, { [nameOf(farthest)]: band() });
        });
        holdsGate(f, farthest, said);
      });
    }
  }
});

describe('THE WORD runnerGateBlind: the ground behind a gate, asked of the ring alone', () => {
  /** A Runner's fixture with its ring, the ground laid by `lay`; gives the word of the gate named. */
  const blind = (at: { land: number; strong: boolean }, gate: Gate, lay: (f: F) => void): boolean => {
    const f = roleFixture(runner, 'Runner', at.strong, at.land);
    lay(f);
    return runnerGateBlind(footingOf(f.state), f.fight.ring!, f.body.radius, band(), gatePoint(f, gate));
  };

  it('the kit holds the band by its name of the data', () => {
    for (const at of LANDS) expect(roleFixture(runner, 'Runner', at.strong, at.land).kit.bandL).toBe(band());
  });

  for (const at of LANDS) {
    for (const gate of GATES) {
      const said = `land ${at.land}, the ${nameOf(gate)} gate`;

      it(`${said}: bare ground, and a map with no wall on its side: not blind`, () => {
        expect(blind(at, gate, () => {}), 'bare ground').toBe(false);
        expect(blind(at, gate, (f) => walls(f, { [nameOf(-gate as Gate)]: band() })), 'a wall behind the other gate alone').toBe(false);
      });

      it(`${said}: a wall the band's width behind it (rule 5's limit): blind; the other gate is not`, () => {
        const lay = (f: F) => walls(f, { [nameOf(gate)]: band() });
        expect(blind(at, gate, lay)).toBe(true);
        expect(blind(at, -gate as Gate, lay)).toBe(false);
      });

      it(`${said}: THE BOUND: the room for its whole body beyond the band: not blind; a hair less: blind; a hair more: not blind`, () => {
        expect(blind(at, gate, (f) => walls(f, { [nameOf(gate)]: room(f) })), 'just the room').toBe(false);
        expect(blind(at, gate, (f) => walls(f, { [nameOf(gate)]: room(f) - HAIR * f.body.radius })), 'a hair less').toBe(true);
        expect(blind(at, gate, (f) => walls(f, { [nameOf(gate)]: room(f) + HAIR * f.body.radius })), 'a hair more').toBe(false);
      });

      it(`${said}: a solid in its way out: blind; the same solid beside the way, clear of its body: not blind; a solid behind the other gate: not blind`, () => {
        expect(blind(at, gate, (f) => { f.state.field.solids = [propBehind(f, gate, 0, 1)]; }), 'in the way').toBe(true);
        expect(blind(at, gate, (f) => {
          f.state.field.solids = [propBehind(f, gate, f.data.number('prop_medium_radius_L') + f.body.radius * (1 + BESIDE), 1)];
        }), 'beside the way').toBe(false);
        expect(blind(at, gate, (f) => { f.state.field.solids = [propBehind(f, -gate as Gate, 0, 1)]; }), 'behind the other gate').toBe(false);
      });

      it(`${said}: THE LOCK'S OWN TOUCH: a small prop that just touches its stand from beside: not blind; the same prop straight ahead of its stand, in the gap: blind`, () => {
        expect(blind(at, gate, (f) => { f.state.field.solids = [propAtStand(f, gate, 1)]; }), 'beside its stand').toBe(false);
        expect(blind(at, gate, (f) => {
          const stand = gatePlace(f, gate);
          const radius = f.data.number('prop_small_radius_L');
          f.state.field.solids = [{ id: 1, class: 'small', shape: solidCircle(stand.x, stand.y + gate * (f.body.radius + radius), radius) }];
        }), 'straight ahead of its stand').toBe(true);
      });

      it(`${said}: a solid just beyond the room, its near edge where its whole body ends beyond the band: not blind`, () => {
        expect(blind(at, gate, (f) => {
          const point = gatePoint(f, gate);
          const r = f.data.number('prop_medium_radius_L');
          f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(point.x, point.y + gate * (room(f) + r + HAIR * f.body.radius), r) }];
        })).toBe(false);
      });
    }
  }
});
