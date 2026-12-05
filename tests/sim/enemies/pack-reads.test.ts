// What the pack reads of a body (the lead's order of Dec 5, 2026, 7:52 AM and 7:59 AM MT, on the weapons
// builder's profile and the prober's measure of the pack's cost: "the cure of outOfCrowd alone ... MOVING NO
// RULE ... red first where a test can hold the cost (a count of neighbour reads a step, not a clock)").
// src/sim/enemies/pack.ts, outOfCrowd: a body is out of the crowd when it left the field or is a Burrower
// under the soil (ENEMIES-behaviours.md l.462, "Underground, body has no contact"). Whether a body is a
// Burrower was asked of the whole list of hands (hands.ts, handOf: every hand's `plays` in turn) for the
// walker and for every body its stride read, at every stride. The count held here: the list of hands is
// asked of a Burrower alone; a body the Burrower's own word does not play costs no search.
// The modules are the real ones (./driver.ts); the two mocks below change nothing, they only note who asks.
// No number of the game is typed here: the crowd is pack-cost.test.ts's (the director's floor of the land's
// Swarmer, circle beside circle round the rider), the Burrower's band its card's.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { burrower, digging, underground } from '../../../src/sim/enemies/burrower';
import { openPack, packStep } from '../../../src/sim/enemies/pack';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

/** The notes of the two mocks: how deep the walk is in the pack's step, the strides it held, the bodies whose hand was searched there. */
const notes = vi.hoisted(() => ({ depth: 0, strides: 0, asked: [] as unknown[] }));
vi.mock('../../../src/sim/enemies/pack', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/sim/enemies/pack')>();
  const step: typeof real.packStep = (...args) => {
    notes.depth += 1;
    notes.strides += 1;
    try {
      return real.packStep(...args);
    } finally {
      notes.depth -= 1;
    }
  };
  return { ...real, packStep: step };
});
vi.mock('../../../src/sim/enemies/hands', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/sim/enemies/hands')>();
  const handOf: typeof real.handOf = (e) => {
    if (notes.depth > 0) notes.asked.push(e);
    return real.handOf(e);
  };
  return { ...real, handOf };
});

const FACTOR = settingNumber('enemy_sep_factor');
const CROWD = settingNumber('lord_alive_min_end');
const ERUPT = 'Erupt, Burrower';

const probe = makeBed();
/** The first land whose roster holds both a Swarmer and a Burrower, and the two bodies. */
const [SWARMER, BURROWER]: [DataId, DataId] = (() => {
  for (const land of probe.data.tables.rosters) {
    const swarmer = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Swarmer');
    const digs = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Burrower');
    if (swarmer && digs) return [bodyId(probe.data, land.code, swarmer.name), bodyId(probe.data, land.code, digs.name)];
  }
  throw new Error('no land holds a Swarmer and a Burrower');
})();
const R = bodyDef(probe.data, SWARMER, 'regular').radius;
const WIDE = R + R;
const STRIDE = gaitSpeed(probe.data, bodyDef(probe.data, SWARMER, 'regular').gait) / probe.data.stepHz;

/** The places of the crowd: a square of rows round the rider, circle beside circle, the nearest rows first, none nearer him than three widths (pack-cost.test.ts). */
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

/** A Burrower in the middle of its dig band of the rider, stepped to its first tick under the soil (burrower-crowd.test.ts). */
function under(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  const e = bed.put(BURROWER, 'regular', { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y });
  for (let i = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s')); i > 0 && !digging(e); i--) bed.step();
  expect(digging(e)).toBe(true);
  for (let i = bed.ctx.ticks(num(ERUPT, 'dig_s')); i > 0 && !underground(e); i--) bed.step();
  expect(underground(e)).toBe(true);
  return e;
}

describe('what the pack reads of a body', () => {
  it('searches the hands of no body of a pressed crowd of Swarmers, at any stride', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const crowd = places(bed.state.rider.pos).map((pos) => bed.put(SWARMER, 'regular', pos));
    expect(crowd.some((e) => burrower.plays(e))).toBe(false);
    notes.strides = 0;
    notes.asked.length = 0;
    // The walk of three widths, the room the nearest row has to the rider: the crowd presses before it ends.
    bed.step(Math.ceil((3 * WIDE) / STRIDE));
    expect(notes.strides).toBeGreaterThanOrEqual(CROWD);
    expect(notes.asked.length).toBe(0);
  });

  it('passes over a Burrower under the soil where a stride meets it, and searches the hands of the Burrower alone', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const dug = under(bed);
    // A walker whose stride ends on the Burrower's own place, from a place outside their distance.
    const want = (R + dug.radius) * FACTOR;
    const was = { x: dug.pos.x + want + STRIDE, y: dug.pos.y };
    const walker = bed.put(SWARMER, 'regular', was);
    const to = { x: dug.pos.x + want / 2, y: dug.pos.y };
    const goal = { x: dug.pos.x - want, y: dug.pos.y };
    const stride = (other: Enemy): Vec => {
      const pack = openPack(bed.ctx, [walker, other]);
      pack.now = 0;
      return packStep(pack, was, to, [], goal, { x: -1, y: 0 });
    };
    notes.asked.length = 0;
    // The stride as it was laid, the same object: the pack held nothing of it.
    expect(stride(dug)).toBe(to);
    expect(notes.asked.length).toBeGreaterThan(0);
    expect(notes.asked.every((e) => e === dug)).toBe(true);
    // The same stride at a body above the ground on the same place is held.
    const above = bed.put(SWARMER, 'regular', { x: dug.pos.x, y: dug.pos.y });
    notes.asked.length = 0;
    expect(stride(above)).not.toBe(to);
    expect(notes.asked.length).toBe(0);
  });
});
