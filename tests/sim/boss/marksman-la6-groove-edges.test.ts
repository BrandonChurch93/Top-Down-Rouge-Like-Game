// Slag-Fused Groove, the signature of the Ruin Arbalester (game-plan/boss-cards/LA6-ashen-citadel.md l.54 and
// l.55): the wedge the signature keeps in its state, the places tests/sim/boss/marksman-la6.test.ts did not
// stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/marksman-la6.ts was changed at a time; where its test file stayed green the place was read.
// The first file asks the wedge as the mark the role shows (the bag's `neutral`) and never as the state holds
// it (SlagGrooveOwn.wedge: "where the first line left the bow, its bearing in radians and its length; null
// when no first line has locked since the last recovery"), which a save keeps. Held here:
// - at the first line's lock the state's wedge is the mark's: its place, its bearing and its reach, on a
//   line that lies askew of both axes of the floor; one line is counted;
// - with the recovery the state holds no wedge and counts no line;
// - a Slag Fan's lock lays no wedge in the state;
// - l.54 "When the first Bolt line locks ... the flight groove glows" is the Cinder Bead's alone: with a wedge
//   left in the state by a Cinder Bead broken off before its recovery (a stage of the test) the groove of a
//   Slag Fan is cold.
//
// The role is ridden as the first file rides it. Every number of the game is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { kitCard } from '../../../src/data/index';
import type { Hazard, Shape, Vec } from '../../../src/sim/contract/index';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import type { MarksmanKit } from '../../../src/sim/boss/marksman';
import { grooveOf, slagFusedGroove, slagGrooveOwn } from '../../../src/sim/boss/marksman-la6';
import { NEAR, at, rideTo, roleFixture, until, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<MarksmanKit>;

const LAND = slagFusedGroove().land;
/** The name its lines carry: card M2's. */
const BURST = kitCard('M2').name;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 7;
/** A share of a half turn, the test's own: the rider stands so far round from the line to the ring's middle. */
const ASKEW = 1 / 5;

/** Half the wedge, in radians: `arbalester.overheat_arc_deg` (l.54); the half turn in degrees is a unit of an angle. */
const HALF_TURN_DEG = 180;
const half = (f: F) => (n(f, 'arbalester.overheat_arc_deg') * Math.PI) / HALF_TURN_DEG / 2;
/** A turn of the test's own, well past the wedge's side: a share of its half, no number of the game. */
const OUT = 3;

const arbalester = (): F => roleFixture((frame) => marksman(frame, [slagFusedGroove()]), 'Marksman', false, LAND);
const own = (f: F) => marksmanOwn(f.fight);
const sign = (f: F) => slagGrooveOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const bearing = (from: Vec, to: Vec) => Math.atan2(to.y - from.y, to.x - from.x);
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const beads = (f: F): Hazard[] => f.state.hazards.filter((h) => h.ownerId === f.body.id && h.attack === BURST);

/** The rider keeps the Marksman's own length from it, on its side of the ring's middle and askew of the line to it. */
function park(f: F): void {
  const middle = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  rideTo(f, at(f.body.pos, bearing(f.body.pos, middle) + ASKEW * Math.PI, n(f, 'marksman.keep_L')));
}

/** The rider parked, the loop is played to the tick the first line of the next Cinder Bead locked. */
function toBurst(f: F): void {
  const before = beads(f).length;
  until(f, () => {
    if (beads(f).length > before) return true;
    park(f);
    return false;
  }, 'the first line of a Cinder Bead');
  expect(own(f).attack).toBe('burst');
  expect(own(f).phase).toBe('tell');
}

describe('Slag-Fused Groove, Sees (LA6 l.54): the wedge as the state keeps it', () => {
  it('at the first line\'s lock the state\'s wedge is the mark\'s, its place, its bearing and its reach, on a line askew of both axes; one line is counted', () => {
    const f = arbalester();
    expect(sign(f).wedge).toBeNull();
    toBurst(f);
    const mark = own(f).neutral[0] as Extract<Shape, { kind: 'sector' }>;
    expect(mark.kind).toBe('sector');
    // The stage holds: the line leaves the bow off both axes and runs askew of both.
    expect(Math.abs(mark.x)).toBeGreaterThan(NEAR);
    expect(Math.abs(mark.y)).toBeGreaterThan(NEAR);
    expect(Math.abs(Math.cos(mark.dir) * Math.sin(mark.dir))).toBeGreaterThan(ASKEW * ASKEW);
    const kept = sign(f).wedge;
    if (kept === null) throw new Error('no wedge in the state');
    expect(kept.x).toBeCloseTo(mark.x, CLOSE);
    expect(kept.y).toBeCloseTo(mark.y, CLOSE);
    expect(turn(kept.dir - mark.dir)).toBeCloseTo(0, CLOSE);
    expect(kept.reach).toBeCloseTo(mark.rOuter, CLOSE);
    expect(sign(f).inside).toBe(1);
  });

  it('with the recovery the state holds no wedge and counts no line', () => {
    const f = arbalester();
    toBurst(f);
    const first = beads(f)[beads(f).length - 1]!.shape as Extract<Shape, { kind: 'capsule' }>;
    const base = bearing({ x: first.x0, y: first.y0 }, { x: first.x1, y: first.y1 });
    until(f, () => {
      const o = own(f);
      if (o.attack !== 'burst' || (o.phase !== 'tell' && o.phase !== 'strike')) return true;
      expect(sign(f).wedge).not.toBeNull();
      // The rider stands well past the wedge's side: no later line locks inside it, and no jam is earned.
      rideTo(f, at(f.body.pos, base + OUT * half(f), n(f, 'marksman.keep_L')));
      return false;
    }, 'the end of the Cinder Bead');
    expect(own(f).phase).toBe('recovery');
    expect(sign(f).jams).toBe(0);
    expect(sign(f).wedge).toBeNull();
    expect(sign(f).inside).toBe(0);
  });

  it('a Slag Fan\'s lock lays no wedge in the state', () => {
    const f = arbalester();
    park(f);
    untilPhase(f, 'tell', 'fan');
    let seen = 0;
    until(f, () => {
      if (own(f).attack !== 'fan') return true;
      seen += 1;
      expect(sign(f).wedge).toBeNull();
      park(f);
      return false;
    }, 'the Slag Fan\'s end');
    expect(seen).toBeGreaterThan(0);
  });

  it('the glow is the Cinder Bead\'s alone: with a wedge left in the state by a Cinder Bead broken off before its recovery (a stage of the test) the groove of a Slag Fan is cold', () => {
    const f = arbalester();
    toBurst(f);
    const left = { ...sign(f).wedge! };
    const g = arbalester();
    park(g);
    untilPhase(g, 'tell', 'fan');
    sign(g).wedge = left;
    sign(g).inside = 1;
    let seen = 0;
    until(g, () => {
      if (own(g).attack !== 'fan' || (own(g).phase !== 'tell' && own(g).phase !== 'strike')) return true;
      seen += 1;
      expect(grooveOf(g.fight)).toBe('cold');
      park(g);
      return false;
    }, 'the Slag Fan\'s strike is over');
    expect(seen).toBeGreaterThan(0);
  });
});
