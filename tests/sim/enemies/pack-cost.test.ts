// The pack's cost (the lead's ruling of Dec 5, 2026, 4:54 AM MT, on D PACK 1: "THE COST TEST: YES ... a
// ratio not a count of time: at most TWICE the step without the rule ... time the two sides turn about
// (with, without, with, without), five rounds, and judge the middle one of each side").
// The two sides are the same module, the real one (./driver.ts), on the same crowd from the same start. The
// side without the rule is the module with an empty crowd handed to the pack (openPack with no body: the
// walk then takes every stride as it laid it, pack.ts packStep l.124), so that nothing of src/ carries a
// switch for this test. The test first shows that the switch is one: with the rule the pressed crowd holds
// its room, without it the crowd presses under it, as the lead's probe of T44 found it.
// The crowd is the largest the director's own floor names (`lord_alive_min_end`, BALANCE.md l.285) of the
// land's Swarmer, a body that only pursues, laid circle beside circle round the rider. The rounds and the
// bound are the ruling's; the places are this file's own stand-ins; no number of the game is typed here.
// A machine's clock is read here and nowhere in src/ (tests/no-clock.test.ts): it judges a ratio of two
// times of one process, never a time.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { RIDE_LIMIT_MS, makeBed } from './driver';

const rule = vi.hoisted(() => ({ on: true }));
vi.mock('../../../src/sim/enemies/pack', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/sim/enemies/pack')>();
  const openPack: typeof real.openPack = (ctx, all) => real.openPack(ctx, rule.on ? all : []);
  return { ...real, openPack };
});

/** The ruling's rounds: each side is timed this often, turn about. */
const ROUNDS = 5;
/** The ruling's bound: the step with the rule costs at most this many times the step without it. */
const AT_MOST = 2;
/** What the rounding may leave of a pair under its distance: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const FACTOR = settingNumber('enemy_sep_factor');
const CROWD = settingNumber('lord_alive_min_end');
const LAND = 'LA1';

const probe = makeBed();
const SWARMER: DataId = (() => {
  const land = probe.data.tables.rosters.find((l) => l.code === LAND)!;
  const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Swarmer')!;
  return bodyId(probe.data, LAND, body.name);
})();
const R = bodyDef(probe.data, SWARMER, 'regular').radius;
const WIDE = R + R;
const STRIDE = gaitSpeed(probe.data, bodyDef(probe.data, SWARMER, 'regular').gait) / probe.data.stepHz;

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const moving = (e: Enemy): boolean => (e.ai as unknown as { st: string }).st === 'move';

/** The places of the crowd: a square of rows round the rider, circle beside circle, the nearest rows first, none nearer him than three widths. */
function places(rider: Vec): Vec[] {
  const out: Vec[] = [];
  for (let ring = 3; out.length < CROWD; ring++) {
    for (let a = -ring; a <= ring && out.length < CROWD; a++) {
      for (let b = -ring; b <= ring && out.length < CROWD; b++) {
        if (Math.max(Math.abs(a), Math.abs(b)) !== ring) continue;
        out.push({ x: rider.x + a * WIDE, y: rider.y + b * WIDE });
      }
    }
  }
  return out;
}

/** The farthest a body of the crowd starts from the rider, in L. */
const WAY = Math.max(...places({ x: 0, y: 0 }).map((p) => dist(p, { x: 0, y: 0 })));
/** The ticks of one ride: the farthest body's walk to the rider twice over, so that half of it is a pressed crowd. */
const TICKS = Math.ceil(WAY / STRIDE) * 2;

/** The least distance of a pair of pursuing bodies, as a share of the sum of their radii. */
function leastShare(bodies: readonly Enemy[]): number {
  let least = Infinity;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i]!;
      const b = bodies[j]!;
      if (a.gone || b.gone || !moving(a) || !moving(b)) continue;
      least = Math.min(least, dist(a.pos, b.pos) / (a.radius + b.radius));
    }
  }
  return least;
}

/** One ride of the crowd on one side: the time its steps took, in the machine's milliseconds, and the least share of its last tick. */
function ride(on: boolean): { ms: number; least: number } {
  rule.on = on;
  try {
    const bed = makeBed();
    const crowd = places(bed.state.rider.pos).map((pos) => bed.put(SWARMER, 'regular', pos));
    const from = performance.now();
    bed.step(TICKS);
    const ms = performance.now() - from;
    return { ms, least: leastShare(crowd) };
  } finally {
    rule.on = true;
  }
}

const middle = (times: number[]): number => [...times].sort((a, b) => a - b)[(times.length - 1) / 2]!;

describe('the pack\'s cost: the step with the rule against the step without it', () => {
  it('the switch of this test is one: with the rule the pressed crowd holds its room, without it it does not', { timeout: RIDE_LIMIT_MS }, () => {
    expect(CROWD).toBeGreaterThan(1);
    expect(ride(true).least).toBeGreaterThanOrEqual(FACTOR - ROUND);
    expect(ride(false).least).toBeLessThan(FACTOR - ROUND);
  });

  it('costs at most twice the step without the rule: five rounds turn about, the middle one of each side', { timeout: RIDE_LIMIT_MS }, () => {
    // The first ride of a process pays for the machine's reading of the code: one ride of each side is thrown away.
    ride(true);
    ride(false);
    const withRule: number[] = [];
    const without: number[] = [];
    for (let round = 0; round < ROUNDS; round++) {
      withRule.push(ride(true).ms);
      without.push(ride(false).ms);
    }
    const a = middle(withRule);
    const b = middle(without);
    expect(b).toBeGreaterThan(0);
    expect(a / b, `with the rule ${a.toFixed(1)} ms, without ${b.toFixed(1)} ms, of ${CROWD} bodies over ${TICKS} ticks; rounds with: ${withRule.map((t) => t.toFixed(1)).join(', ')}; without: ${without.map((t) => t.toFixed(1)).join(', ')}`).toBeLessThanOrEqual(AT_MOST);
  });
});
