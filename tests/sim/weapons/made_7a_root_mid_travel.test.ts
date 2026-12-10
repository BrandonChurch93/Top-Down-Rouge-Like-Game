// BUILD-53 point 7, row (a) (work/manager/BUILD-53.md l.39), the weapon's root on THE REAL LOOP: "A ROOT
// THAT ENDS IN MID-TRAVEL": a Burrower rooted by a carried Iron Snare's own root (iron_snares.ts, snap;
// frame.ts, root) whose root ends before the travel's time travels on for what is left and comes up at
// that time's end (ENEMIES-behaviours.md l.462, "at most 1.20 s"; BALANCE-build.md l.108, "A root stops
// travel and nothing else"). The enemies' builder holds it on the enemies' bed with the root written by
// the test (tests/sim/enemies/burrower-root.test.ts); here the root is the weapon's own word, laid by the
// snap of a snare the Burrower springs while it digs (it is a target through the dig, l.462).
// The bed is ./made_loop.ts: every real module but the director, one made body, the snare one of the
// weapon's own drop carried under the body. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { digging, underground } from '../../../src/sim/enemies/burrower';
import { num } from '../../../src/sim/enemies/reads';
import { dist } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting } from './helper';
import { LOOP_MS, firstOf, holdDrops, laySnare, made, put, step, whole } from './made_loop';
import type { Made } from './made_loop';
import type { Snare } from '../../../src/sim/weapons/iron_snares';

const ID = 'iron_snares';
const ERUPT = 'Erupt, Burrower';
const r = checkRows(ID)[0]!;
const rootS = rowSetting('w_snares_root_s', r);
const digS = num(ERUPT, 'dig_s');
const travelS = settingNumber('burrower_soil_travel_s');

interface Frame { tick: number; x: number; y: number; under: boolean; rootUntil: number; left: number }
interface Ride { m: Made; e: Enemy; frames: Frame[]; digAt: number; underAt: number; upAt: number; target: Vec; sprung: number; rootUntil: number }

/** A bound of the test's own loop, no number of the game: twice the times a ride is made of. */
const TWICE = 2;
const met = firstOf('Burrower');

/**
 * A Burrower in the middle of its dig band of the standing rider, ridden from its spawn until it is up
 * again. `snareAt` is how many ticks into the dig the snare is laid under it (null: no snare, the twin).
 * A frame is read after a step: its tick is the clock's after it.
 */
function ride(snareAt: number | null): Ride {
  const m = made(met.level, { id: ID, rank: r.rank, form: r.form });
  holdDrops(m);
  const { state, ctx } = m.sim;
  const rider = state.rider.pos;
  const e = put(m, met.body, { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y });
  const out: Ride = { m, e, frames: [], digAt: -1, underAt: -1, upAt: -1, target: { x: rider.x, y: rider.y }, sprung: -1, rootUntil: -1 };
  let snare: Snare | null = null;
  const most = (ctx.ticks(settingNumber('arrival_grace_s')) + ctx.ticks(digS) + ctx.ticks(travelS) + ctx.ticks(rootS)) * TWICE;
  for (let i = 0; i < most && out.upAt < 0; i += 1) {
    if (out.digAt >= 0 && snareAt !== null && snare === null && state.clock.tick === out.digAt + snareAt) snare = laySnare(m, e.pos);
    step(m);
    const tick = state.clock.tick;
    if (out.digAt < 0 && digging(e)) out.digAt = tick;
    if (out.underAt < 0 && underground(e)) out.underAt = tick;
    if (out.underAt >= 0 && out.upAt < 0 && !underground(e)) out.upAt = tick;
    if (snare !== null && out.sprung < 0 && snare.sprungAt >= 0) {
      out.sprung = snare.sprungAt;
      out.rootUntil = sharedStatus(e).rootUntil ?? -1;
    }
    out.frames.push({ tick, x: e.pos.x, y: e.pos.y, under: underground(e), rootUntil: sharedStatus(e).rootUntil ?? -1, left: dist(e.pos, out.target) });
    // Every tick of the ride: no number that is no number on the body, and the loop's own guard reads the state.
    expect(whole(e)).toBe(true);
    expect(() => hashState(state)).not.toThrow();
  }
  return out;
}

const digTicks = () => made(met.level, null).sim.ctx.ticks(digS);

describe('BUILD-53 point 7 (a): a root that ends in mid-travel, the root laid by a carried Iron Snare on the real loop', () => {
  it('the twin with no snare: the Burrower digs, goes under, reaches the standing rider before the travel\'s time and comes up there', () => {
    const twin = ride(null);
    const { ctx } = twin.m.sim;
    expect(twin.digAt).toBeGreaterThan(0);
    expect(twin.underAt - twin.digAt).toBe(ctx.ticks(digS));
    expect(twin.upAt).toBeGreaterThan(twin.underAt);
    expect(twin.upAt).toBeLessThan(twin.underAt + ctx.ticks(travelS));
    expect(twin.frames.every((f) => f.rootUntil < 0)).toBe(true);
    // It came up because it arrived: no way is left to the point it dug for.
    expect(twin.frames.at(-1)!.left).toBeLessThan(twin.frames.find((f) => f.under)!.left);
  }, LOOP_MS);

  it('the made case: a snare laid under it in the middle of its dig is sprung by it, and the snap\'s root is the row\'s, whole', () => {
    const x = ride(Math.floor(digTicks() / TWICE));
    const { ctx } = x.m.sim;
    // Sprung in the dig, where the body is a target; the root is the row's root_s, the whole of it on a regular.
    expect(x.sprung).toBeGreaterThanOrEqual(x.digAt);
    expect(x.sprung).toBeLessThan(x.underAt);
    expect(x.rootUntil - x.sprung).toBe(ctx.ticks(rootS));
    // The case of the row: the root ends after the body has gone under and before the travel's time.
    expect(x.rootUntil).toBeGreaterThan(x.underAt);
    expect(x.rootUntil).toBeLessThan(x.underAt + ctx.ticks(travelS));
  }, LOOP_MS);

  it('rooted under the soil it stands; when the root ends it travels on, a stride a tick as the twin does, and comes up when the travel\'s time ends, short of its point', () => {
    const twin = ride(null);
    const x = ride(Math.floor(digTicks() / TWICE));
    const { ctx } = x.m.sim;
    const travelEnd = x.underAt + ctx.ticks(travelS);
    const under = x.frames.filter((f) => f.under);
    // While the root lasts: one place, the place it dug at.
    const held = under.filter((f) => f.tick < x.rootUntil);
    expect(held.length).toBeGreaterThan(0);
    const dug = x.frames.find((f) => f.tick === x.underAt)!;
    for (const f of held) expect([f.tick, f.x, f.y]).toEqual([f.tick, dug.x, dug.y]);
    // After it: each tick nearer its point by the stride of the twin's travel.
    const strideOf = (frames: Frame[], i: number) => frames[i - 1]!.left - frames[i]!.left;
    const twinUnder = twin.frames.filter((f) => f.under);
    const stride = strideOf(twinUnder, twinUnder.length - TWICE);
    expect(stride).toBeGreaterThan(0);
    const after = under.filter((f) => f.tick > x.rootUntil);
    expect(after.length).toBeGreaterThan(0);
    for (let i = 1; i < after.length; i += 1) expect(strideOf(after, i)).toBeCloseTo(stride);
    // What is left of the travel's time, and no more: it is up on the tick that time ends, with way left to go.
    expect(x.upAt).toBe(travelEnd);
    expect(x.frames.at(-1)!.left).toBeGreaterThan(stride);
    expect(x.upAt).toBeGreaterThan(twin.upAt);
    expect(underground(x.e)).toBe(false);
  }, LOOP_MS);

  it('at every tick of the dig a snare can be laid: sprung, its root ends in mid-travel and the body is up no later than the travel\'s time, on that tick when way is left', () => {
    const cases = Array.from({ length: digTicks() }, (_, i) => ride(i)).filter((x) => x.sprung >= 0);
    expect(cases.length).toBeGreaterThan(0);
    let short = 0;
    for (const x of cases) {
      const { ctx } = x.m.sim;
      const travelEnd = x.underAt + ctx.ticks(travelS);
      expect(x.rootUntil - x.sprung).toBe(ctx.ticks(rootS));
      expect(x.rootUntil).toBeGreaterThan(x.underAt);
      expect(x.rootUntil).toBeLessThan(travelEnd);
      expect(x.upAt).toBeGreaterThan(x.rootUntil);
      expect(x.upAt).toBeLessThanOrEqual(travelEnd);
      // Way left where it came up: then only the travel's time brought it up.
      if (x.frames.at(-1)!.left > 0) {
        short += 1;
        expect(x.upAt).toBe(travelEnd);
      }
    }
    expect(short).toBeGreaterThan(0);
  }, LOOP_MS);
});
