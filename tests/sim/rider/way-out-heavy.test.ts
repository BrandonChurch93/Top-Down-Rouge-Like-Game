// The way out among Heavies and Elites: the probe reads such a body as his own step does.
//
// THE CLAUSES (game-plan/BALANCE-feel.md l.250: "pushing directly against one slides the knight smoothly
// around its circular flank at `rider_heavy_block_mult` ..., never `0.0x` and never trapping the mount";
// game-plan/ENEMIES-behaviours.md l.26: "heavies block the direct path ..., and always allow sliding around
// the body"; l.39: "reachable space at the rider's actual speed after any crowd yield"). His own step
// (src/sim/rider/index.ts, throughBodies; tests/sim/rider/crowd.test.ts, "riding away from it he is at full
// speed") slows him at a Heavy or an Elite only where he rides INTO it, and not at all from its very
// centre. The probe read it slower: a Heavy his circle overlapped slowed every stride from the place,
// whichever way it rode, so that a rider with a Golem standing on his very place was told "no way out"
// where he had one (the enemies' builder's case of Dec 5, 2026, 6:49 AM MT: with "Heavy weight pushes
// light weight", l.26, built into the crowd's walk a Sandstone Golem comes to stand on the standing
// knight, and tests/sim/rider/ridge-ride.test.ts found no way out at the ridge's end).
//
// THE SCENE is the crowd's own of tests/sim/rider/way-out.test.ts ("a small body on him takes its share of
// his stride"): a pool beside him that one whole stride on one bearing alone leads out of, and a slowed
// stride does not. So an answer one step off is a stride that was whole, and an answer two steps off is a
// stride that was slowed.
// No number of the game is typed: every size is a setting or reckoned from settings; a time is so many
// steps of the probe.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, Fixture, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const HURT = settingNumber('rider_hurt_radius_L');
const HELD = settingNumber('rider_heavy_block_mult');
const STEP = ticksOf(probeStepS());
const WAYS = probeBearings();
const N = WAYS.length;
/** The cosine half way between the first bearing's and its neighbour's: a stride on the neighbour falls short of it, a whole stride on the first does not. */
const BETWEEN = (WAYS[0]!.x * WAYS[1]!.x + WAYS[0]!.y * WAYS[1]!.y + 1) / TWO;

/** The bodies that slow him as a Heavy does (src/sim/rider/stand.ts, standOf: 'heavy'). */
const KINDS: readonly { name: string; over: Partial<Enemy> }[] = [
  { name: 'a Heavy', over: { hpClass: 'Heavy' } },
  { name: 'an Elite', over: { hpClass: 'Elite' } },
  { name: 'a body in its elite form', over: { form: 'elite' } },
];

function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const strideOf = (f: Fixture): number => f.state.build.derived.mountSpeed * stepSeconds() * STEP;

/**
 * The steps of the probe to his way out of the pool: it lies to his left, and the first bearing (to his
 * right) is the one whole stride that leads out of it. `where`: the body's place from his own, in parts of
 * the reach of the two circles (his body's and its own, as wide), or none for no body.
 */
function steps(over: Partial<Enemy> | null, where: Vec | null): number {
  const f = bed();
  const o = f.state.rider.pos;
  const r = strideOf(f) * N;
  const off = HURT + PAD - strideOf(f) * BETWEEN;
  if (over !== null && where !== null) body(f, o.x + where.x * (BODY + BODY), o.y + where.y * (BODY + BODY), { radius: BODY, ...over });
  const pool: Laid = { shape: { kind: 'circle', x: o.x - r - off, y: o.y, r }, from: f.state.clock.tick + STEP * N, to: f.state.clock.tick + STEP * (N + N) };
  const out = wayOut(f.state, f.ctx, [pool]);
  if (out === null) throw new Error('the scene has no way out');
  return (out.at - f.state.clock.tick) / STEP;
}

const HALF = 1 / TWO;
/** Places of the body about him, in parts of the two circles' reach: its very centre on his, behind the bearing he rides out on, and square to it on either hand. */
const CENTRE: Vec = { x: 0, y: 0 };
const BEHIND: Vec = { x: -HALF, y: 0 };
const BESIDE: readonly Vec[] = [{ x: 0, y: HALF }, { x: 0, y: -HALF }];
/** Ahead of him on the bearing he rides out on, the whole first stride short of its centre. */
const AHEAD: Vec = { x: 1 - HALF * HALF, y: 0 };

describe('the scene: one whole stride leads out, a stride at the slide\'s speed does not', () => {
  it('with no body he is out in one step; the slide\'s share is under what the one step needs, and two such strides are over it', () => {
    expect(steps(null, null)).toBe(1);
    expect(HELD).toBeLessThan(BETWEEN);
    expect(HELD + HELD).toBeGreaterThanOrEqual(BETWEEN);
  });
  it('the body ahead stands on the bearing he rides out on, his circle overlapping it, its centre past his first stride', () => {
    const f = bed();
    expect(AHEAD.x).toBeLessThan(1);
    expect(AHEAD.x * (BODY + BODY)).toBeGreaterThan(strideOf(f));
  });
});

for (const kind of KINDS) {
  describe(`${kind.name} his circle overlaps, read by the probe as by his own step`, () => {
    it('standing on his very place it slows no bearing: he is out in the one step, as with no body ("never trapping the mount")', () => {
      expect(steps(kind.over, CENTRE)).toBe(steps(null, null));
    });
    it('behind the bearing he rides out on, he rides away from it at his whole stride: out in the one step', () => {
      expect(steps(kind.over, BEHIND)).toBe(steps(null, null));
    });
    it('square to the bearing he rides out on, on either hand, he rides along it at his whole stride: out in the one step', () => {
      for (const where of BESIDE) expect(steps(kind.over, where)).toBe(steps(null, null));
    });
    it('ahead on the bearing he rides out on, he rides into it at rider_heavy_block_mult: the one step falls short, and he is out later', () => {
      expect(steps(kind.over, AHEAD)).toBeGreaterThan(steps(null, null));
    });
  });
}

describe('a small body is friction whichever way he rides (BALANCE-feel.md l.249), as before', () => {
  it('behind the bearing he rides out on it still takes its share of the stride: out a step later', () => {
    expect(settingNumber('rider_small_crowd_mult')).toBeLessThan(BETWEEN);
    expect(steps({ hpClass: 'Fodder' }, BEHIND)).toBe(steps(null, null) + 1);
  });
});
