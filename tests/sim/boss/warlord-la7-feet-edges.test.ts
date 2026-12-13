// Between the Stilts, the signature of the Hollow Herald (game-plan/boss-cards/LA7-gloaming-glade.md l.165 to
// l.166): the feet and the line between them, the places tests/sim/boss/warlord-la7.test.ts did not stand on.
//
// FOUND BY THE SWEEP (the lead's sb33 of Dec 10, 2026, 6:35 PM MT: "change one line at a time in a scratch
// copy, ride the one file that should catch it, and hold each gap with a test"). One line of
// src/sim/boss/warlord-la7.ts was changed at a time; where its test file stayed green the place was read. In
// every test before, the knight stood from the Herald along one axis of the floor when it planted its
// stilts, so the line between the feet lay along the other, and one half of each foot's place was never
// asked. Held here:
// - l.165 with the knight askew of the Herald on both axes: the feet herald.stilt_gap_L apart, the body's
//   middle between them, square to the line to the knight;
// - the file's PICK under l.165 ("Should the knight stand on its very middle then, along the floor's first
//   axis"): it faces along that axis, the feet to the two sides of it;
// - l.166 over a line between the feet that lies askew: a stride across it between the feet topples it, one
//   beyond a foot does not;
// - the file's PICK under l.166 ("between the two feet or on a foot"): a stride whose line runs through a
//   foot, to the bit, either way and over either foot, passes over the line.
//
// Every number of the game is read from the data by its name; every place the knight is put at is a stage of
// the test (the rider's stand-in of these fixtures moves nobody).
import { describe, expect, it, vi } from 'vitest';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { betweenTheStilts, stiltsOwn } from '../../../src/sim/boss/warlord-la7';
import { NEAR, at, rideTo, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT: no test stands on vitest's own 5,000). These tests ride a fixture. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<WarlordKit>;
type P = { x: number; y: number };

const LAND = 7;
/** toBeCloseTo's count of digits after the point: two lengths that are one but for the rounding. */
const CLOSE = 7;
/** Shares of a turn and of a length, the test's own. */
const THIRD = 1 / 3;
const HALF = 1 / 2;
/** The turns the knight stands at from the Herald, each askew of both axes of the floor. */
const ASKEW = [THIRD, 1 - THIRD, 1 + THIRD, 2 - THIRD].map((share) => share * Math.PI);

const herald = (): F => landFixture((frame) => warlord(frame, [betweenTheStilts()]), LAND, 'Warlord', false);
const own = (f: F) => warlordOwn(f.fight);
const stilts = (f: F) => stiltsOwn(f.fight);
const n = (f: F, name: string) => f.data.number(name as Parameters<F['data']['number']>[0]);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const gap = (f: F) => n(f, 'herald.stilt_gap_L');
/** A stride of the knight's, as long as his speed gives in a tick. */
const stride = (f: F) => n(f, 'knight_ride_speed_L_s') / f.ctx.ticks(1);

/**
 * Run to the tick the signature sees the stilts planted wide in the tell of the Call to Arms, the knight
 * kept, tick by tick, where `knight` says from the Herald's own place (a stage of the test).
 */
function planted(f: F, knight: (body: P) => P): void {
  const limit = f.ctx.ticks(n(f, 'level_length_s'));
  for (let i = 0; i < limit; i++) {
    if (stilts(f).wide && own(f).phase === 'tell' && own(f).attack === 'call') return;
    const place = knight(f.body.pos);
    rideTo(f, place);
    rideTo(f, place);
    tick(f);
  }
  throw new Error('never reached: the stilts planted wide in the call\'s tell');
}

/** The two feet, the middle between them, the step of length one along them, and the one across them. */
function feet(f: F) {
  const s = stilts(f);
  const a = { x: s.x0, y: s.y0 };
  const b = { x: s.x1, y: s.y1 };
  const long = far(a, b);
  const along = { x: (b.x - a.x) / long, y: (b.y - a.y) / long };
  return { a, b, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, along, across: { x: -along.y, y: along.x } };
}

/** A place by the line between the feet: so far along it from its middle, so far across it. */
function by(f: F, along: number, across: number): P {
  const s = feet(f);
  return { x: s.mid.x + s.along.x * along + s.across.x * across, y: s.mid.y + s.along.y * along + s.across.y * across };
}

/** The knight's one stride from a place to a place, and the tick of it. */
function rides(f: F, from: P, to: P): void {
  rideTo(f, from);
  rideTo(f, to);
  tick(f);
}

describe('Between the Stilts, Sees (LA7 l.165): the feet of a Herald the knight stands askew of', () => {
  it('herald.stilt_gap_L between its feet, its middle between them, square to the line to the knight, at every turn he stands at', () => {
    for (const turn of ASKEW) {
      const f = herald();
      planted(f, (body) => at(body, turn, gap(f) + gap(f)));
      const s = feet(f);
      const knight = f.state.rider.pos;
      const toward = { x: knight.x - f.body.pos.x, y: knight.y - f.body.pos.y };
      // The stage holds: the knight stands askew, far on both axes.
      expect(Math.abs(toward.x)).toBeGreaterThan(gap(f) * HALF);
      expect(Math.abs(toward.y)).toBeGreaterThan(gap(f) * HALF);
      expect(far(s.a, s.b)).toBeCloseTo(gap(f), CLOSE);
      expect(s.mid.x).toBeCloseTo(f.body.pos.x, CLOSE);
      expect(s.mid.y).toBeCloseTo(f.body.pos.y, CLOSE);
      expect(far(s.a, f.body.pos)).toBeCloseTo(gap(f) * HALF, CLOSE);
      expect(far(s.b, f.body.pos)).toBeCloseTo(gap(f) * HALF, CLOSE);
      expect((toward.x * s.along.x + toward.y * s.along.y) / far(toward, { x: 0, y: 0 })).toBeCloseTo(0, CLOSE);
    }
  });

  it('the knight on the Herald\'s very middle when it plants them (a stage of the test): it faces along the floor\'s first axis, a foot to each side of that', () => {
    const f = herald();
    planted(f, (body) => ({ ...body }));
    const s = feet(f);
    expect(f.state.rider.prev).toEqual(f.body.pos);
    expect(far(s.a, s.b)).toBeCloseTo(gap(f), CLOSE);
    expect(s.a.x).toBeCloseTo(f.body.pos.x, CLOSE);
    expect(s.b.x).toBeCloseTo(f.body.pos.x, CLOSE);
    expect(Math.abs(s.a.y - f.body.pos.y)).toBeCloseTo(gap(f) * HALF, CLOSE);
    expect(Math.abs(s.b.y - f.body.pos.y)).toBeCloseTo(gap(f) * HALF, CLOSE);
  });
});

describe('Between the Stilts, Happens (LA7 l.166): the line between feet that lie askew', () => {
  it('a stride across the line between the feet topples it, one beyond a foot does not, at every turn the feet lie at', () => {
    for (const turn of ASKEW) {
      for (const [share, falls] of [[0, true], [HALF - NEAR, true], [NEAR - HALF, true], [HALF + NEAR, false], [-HALF - NEAR, false]] as const) {
        const f = herald();
        planted(f, (body) => at(body, turn, gap(f) + gap(f)));
        const along = share * gap(f);
        rides(f, by(f, along, stride(f) * HALF), by(f, along, -stride(f) * HALF));
        expect(own(f).phase, `turn ${turn}, ${share} of the gap along`).toBe(falls ? 'beat' : 'tell');
      }
    }
  });

  it('a stride whose line runs through a foot, to the bit, passes over the line: either way, over either foot', () => {
    for (const foot of ['a', 'b'] as const) {
      for (const way of [1, -1]) {
        const f = herald();
        planted(f, (body) => at(body, THIRD * Math.PI, gap(f) + gap(f)));
        const on = feet(f)[foot];
        // Along the floor's second axis, so that the foot lies on the stride's line to the bit.
        const reach = way * stride(f) * HALF;
        rides(f, { x: on.x, y: on.y + reach }, { x: on.x, y: on.y - reach });
        expect(own(f).phase, `foot ${foot}, way ${way}`).toBe('beat');
      }
    }
  });
});
