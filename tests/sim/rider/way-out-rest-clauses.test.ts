// The way out, the rest: what the sweep of Dec 10, 2026 (the parts of src/sim/rider/way-out.ts no sweep had
// ridden: circleAbout, solidToBe, hurtsIn, solidNear, rideClear, lost, and the first reading and the walls of
// diskAt) found held by no test.
//  - game-plan/ENEMIES-behaviours.md l.39: a clear disk, "`way_out_clear_L` ... from every solid"; "A solid
//    here is a wall, a pillar, a ring wall or a body that blocks".
//  - l.561, l.562 (the Sand Ridges): "No solid collision in the tell", then "its exact footprint is solid";
//    the contract's word for it (src/sim/contract/types.ts, Hazard.effect 'solid': "Its shape is the very
//    footprint of the barrier its maker raises"), and a hazard's shape may be a box (Contract 3B, the note
//    over AnyShape there). No ridge of the data is a box today (STATED: not searched beyond the Sand Ridges):
//    the reading is held so that the first one that is counts as the round ones do.
// Found: with a box that will stand read about its middle by its half length alone, its half width left
// out, every test was green: the tests of a solid to be lay circles and capsules only.
// No number of the game is typed: every length is a setting's or a sum of settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Shape, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const HURT = settingNumber('rider_hurt_radius_L');
const CLEAR = settingNumber('way_out_clear_L');
const FROM_SOLID = CLEAR / TWO;
const STEP = ticksOf(probeStepS());
const N = probeBearings().length;
/** A hair of a length: what the arithmetic of a place may be off by. */
const HAIR = Math.sqrt(Number.EPSILON);

/** A rider at tick 1 on open ground, with the field's stub (the solids are the state's list). */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const at = (f: Fixture): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
const now = (f: Fixture): number => f.state.clock.tick;
/** A length no ride of a test comes to the end of. */
const longOf = (f: Fixture): number => f.state.build.derived.mountSpeed * stepSeconds() * STEP * N * TWO;
const circle = (x: number, y: number, r: number): Shape => ({ kind: 'circle', x, y, r });
/** A shape far off that hurts late, so that an asking has something to get out of and nothing near. */
const farOff = (f: Fixture): Laid => ({ shape: circle(at(f).x + longOf(f) * TWO, at(f).y + longOf(f) * TWO, HURT), from: now(f) + STEP * N, to: now(f) + STEP * (N + 1) });

describe('a solid to be counts for the disk\'s width whatever its shape (ENEMIES-behaviours.md l.39, l.561, l.562)', () => {
  // A box that will stand, short along its line and wide across it, its wide side toward him: the side's
  // middle lies farther from the box's middle than its half length and the disk's reach together, so a
  // reading of the box by its half length alone does not see it.
  const HALF_LONG = PAD;
  const HALF_WIDE = CLEAR * TWO;
  const ridge = (f: Fixture, o: Vec, gap: number): void => {
    hazard(f, { kind: 'box', x: o.x + gap + HALF_WIDE, y: o.y, hx: 0, hy: HALF_LONG, w: HALF_WIDE }, 'Hit', { effect: 'solid', phase: 'tell', liveAt: now(f) + STEP, endAt: now(f) + STEP * N * TWO });
  };

  it('the bed: his body and its pad are less than way_out_clear_L / 2, and the box is wider than its half length and the disk\'s reach twice over', () => {
    expect(BODY + PAD).toBeLessThan(FROM_SOLID - HAIR);
    expect(HALF_WIDE).toBeGreaterThan(HALF_LONG + FROM_SOLID * TWO + BODY + PAD);
  });

  it('a box that will stand, its wide side the pad clear of his body: the disk\'s middle lies way_out_clear_L / 2 from that side, off his place, and he need not move', () => {
    const f = bed();
    const o = at(f);
    ridge(f, o, BODY + PAD);
    const out = wayOut(f.state, f.ctx, [farOff(f)])!;
    expect(out).not.toBeNull();
    expect(out.still).toBe(true);
    expect(out.place.x).toBeCloseTo(o.x + BODY + PAD - FROM_SOLID);
    expect(out.place.y).toBeCloseTo(o.y);
    expect(Math.hypot(out.place.x - o.x, out.place.y - o.y)).toBeGreaterThan(HAIR);
  });

  it('with the same box way_out_clear_L / 2 and the pad from his place, the disk\'s middle is his own place', () => {
    const f = bed();
    const o = at(f);
    ridge(f, o, FROM_SOLID + PAD);
    const out = wayOut(f.state, f.ctx, [farOff(f)])!;
    expect(out).not.toBeNull();
    expect(out.still).toBe(true);
    expect(out.place).toEqual(o);
  });
});
