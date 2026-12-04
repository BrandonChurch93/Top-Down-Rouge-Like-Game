// The Frame of the roles and a solid that is to be raised (role.ts, Frame.wayOut, its seventh word `raised`;
// ENEMIES-bosses.md l.144; BALANCE-feel.md l.326 "boss way-out checks treat pillars as solid so an attack's
// only safe gap never hides behind one"; J's word of Dec 4, 2026, 1:23 AM MT: "FRAME.wayOut takes a seventh,
// optional word raised?: readonly SolidShape[] ... the Frame line in role.ts is yours to write once it is on
// main"). That a raised shape is answered as the same shape standing is the frame's own test
// (tests/sim/boss/raised.test.ts). Held here: a role and a signature reach that word through the Frame they
// are handed, with no cast, and the roles' test frame tells a card's test which shapes it was handed.
//
// No number of the game is typed here: every length is a share of the ring or a setting read by name.
import { describe, expect, it, vi } from 'vitest';
import { FRAME } from '../../../src/sim/boss/index';
import type { Frame } from '../../../src/sim/boss/role';
import { runner } from '../../../src/sim/boss/runner';
import { solidCircle } from '../../../src/sim/contract/index';
import type { AnyShape, SolidShape } from '../../../src/sim/contract/index';
import { bossFixture, enter } from './helpers';
import { roleFixture } from './role-helpers';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file stands on vitest's own 5,000).
// Its ground: these tests ride a fixture, well under a second alone. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The tells of the test, in the frame's own reach margins: long enough to ride clear of a small mark. */
const TELLS = 5;

describe('the roles\' Frame hands a solid to be raised to the way-out check (role.ts, Frame.wayOut, `raised`)', () => {
  it('through the Frame, with no cast: a small mark on the knight has a way out; with a solid to be raised over every place of the ring it has none; an empty list changes nothing', () => {
    const f = bossFixture();
    enter(f, 0);
    const fight = f.state.boss!;
    const ring = fight.ring!;
    const frame: Frame = FRAME;
    const rider = { x: ring.x, y: ring.y };
    const tellS = f.data.number('boss_reach_margin_s') * TELLS;
    const marks: AnyShape[] = [{ kind: 'circle', x: rider.x, y: rider.y, r: f.data.number('rider_body_radius_L') }];
    const over: SolidShape = solidCircle(ring.x, ring.y, ring.r + ring.r);
    f.state.field.solids = [];
    expect(frame.wayOut(f.state, f.ctx, fight, rider, tellS, marks)).toBe(true);
    expect(frame.wayOut(f.state, f.ctx, fight, rider, tellS, marks, [])).toBe(true);
    expect(frame.wayOut(f.state, f.ctx, fight, rider, tellS, marks, [over])).toBe(false);
    // And the state's list is not written: the solid is only counted.
    expect(f.state.field.solids).toEqual([]);
  });

  it('the roles\' test frame tells which shapes it was handed as raised: a copy of them, and none when the word is left out', () => {
    let frame!: Frame;
    const f = roleFixture((handed) => {
      frame = handed;
      return runner(handed, []);
    }, 'Runner');
    const ring = f.fight.ring!;
    const rider = { x: ring.x, y: ring.y };
    const marks: AnyShape[] = [{ kind: 'circle', x: rider.x, y: rider.y, r: f.data.number('rider_body_radius_L') }];
    const raised: SolidShape[] = [solidCircle(ring.x + ring.r / 2, ring.y, f.data.number('prop_small_radius_L'))];
    const tellS = f.data.number('boss_reach_margin_s') * TELLS;
    const before = f.calls.wayOut.length;
    frame.wayOut(f.state, f.ctx, f.fight, rider, tellS, marks);
    frame.wayOut(f.state, f.ctx, f.fight, rider, tellS, marks, raised);
    const [plain, told] = f.calls.wayOut.slice(before);
    expect(plain!.raised).toEqual([]);
    expect(told!.raised).toEqual(raised);
    expect(told!.raised![0]).not.toBe(raised[0]);
  });
});
