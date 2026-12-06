// BUILD-53 point 7, row (c) (work/manager/BUILD-53.md l.41), on THE REAL LOOP: "A FREEZE UNDER GROUND":
// weapons.freeze (the Stillwater Phial's way: src/sim/weapons/index.ts, freeze; the field asks it of every
// body on screen, src/sim/field/index.ts, with the Phial's three settings and its name) on a Burrower
// under the soil. The travel's clock stops: the body stands where it is for the Freeze's length, then
// travels on as its twin does, the same places that many ticks later, and comes up later by the Freeze's
// length. The Burrower, its dig, its travel and its hold are the enemies' own (burrower.ts, hold); the
// Freeze, its end and what the body shows are the weapons' own, in the loop's step 7.
// Asked two ways: by the call itself before a step, with the arguments the field hands it; and by a real
// Stillwater Phial put on the ground under the standing rider, which the field's own step collects and
// asks of every body on screen.
// THE LENGTH, AS BUILT: a Freeze of phial_freeze_s lasts from the tick it is laid to that many ticks
// after (status.frozenUntil), and the enemies' move of the tick it is laid on is already made, so the body
// stands for one move fewer than the Freeze has ticks and comes up that many ticks after its twin. The
// test takes either count (the Freeze's ticks, or one fewer) and holds the ride to the count it finds.
// WHAT e.shown HOLDS (the manager asks what is drawn, l.41), AS BUILT: 'frozen' and nothing else on every
// tick the body stands Frozen under the soil, and the Freeze is told laid (statusLaid) by the Phial's
// name; the body's pose stays 'under', no target and no touch. Kept below as built: it is no ruling.
// The bed is ./made_loop.ts; the knight carries no weapon. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState, takeId } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent } from '../../../src/sim/contract/index';
import { underground } from '../../../src/sim/enemies/burrower';
import { num } from '../../../src/sim/enemies/reads';
import { PICKUP } from '../../../src/sim/field/index';
import { LOOP_MS, firstOf, made, put, step, whole } from './made_loop';
import type { Made } from './made_loop';

const ERUPT = 'Erupt, Burrower';
const met = firstOf('Burrower');
const freezeS = settingNumber('phial_freeze_s');
/** Bounds and halves of the test's own, no numbers of the game. */
const TWICE = 2;
const NONE = 0;
/** The loop's own grain: one tick. */
const A_TICK = 1;
/** What a body Frozen under the soil shows, as built (the header). */
const SHOWN_AS_BUILT = ['frozen'];

interface Frame { tick: number; x: number; y: number; under: boolean; targetable: boolean; contact: boolean; pose: string; stunUntil: number; frozenUntil: number; shown: string[] }
interface Ride { m: Made; e: Enemy; frames: Frame[]; events: SimEvent[]; underAt: number; upAt: number; laidAt: number }
type Way = 'the call weapons.freeze' | 'a Phial on the ground under the rider';

/**
 * A Burrower in the middle of its dig band of the standing rider, ridden until it is up again. `into`: how
 * many ticks into its travel the Phial's Freeze is asked of it, before that tick's step (null: the twin).
 */
function ride(into: number | null, way: Way = 'the call weapons.freeze'): Ride {
  const m = made(met.level, null);
  const { state, ctx } = m.sim;
  const rider = state.rider.pos;
  const e = put(m, met.body, { x: rider.x + (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2, y: rider.y });
  const out: Ride = { m, e, frames: [], events: [], underAt: -1, upAt: -1, laidAt: -1 };
  const most = (ctx.ticks(settingNumber('arrival_grace_s')) + ctx.ticks(num(ERUPT, 'dig_s')) + ctx.ticks(settingNumber('burrower_soil_travel_s')) + ctx.ticks(freezeS)) * TWICE;
  for (let i = 0; i < most && out.upAt < 0; i += 1) {
    if (into !== null && out.underAt >= 0 && out.laidAt < 0 && state.clock.tick === out.underAt + into) {
      // As the field asks it for the Phial (src/sim/field/index.ts): the Phial's three settings and its name.
      // A Phial as the field lays one (src/sim/field/index.ts, placePickup: its amount is none), under the rider.
      if (way !== 'the call weapons.freeze') state.field.pickups.push({ id: takeId(state, 'pickup'), pos: { x: rider.x, y: rider.y }, kind: PICKUP.phial, amount: NONE });
      else m.modules.weapons.freeze!(state, ctx, e.id, freezeS, settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'), PICKUP.phial);
      out.laidAt = state.clock.tick;
    }
    out.events.push(...step(m));
    const tick = state.clock.tick;
    if (out.underAt < 0 && underground(e)) out.underAt = tick;
    if (out.underAt >= 0 && out.upAt < 0 && !underground(e)) out.upAt = tick;
    out.frames.push({ tick, x: e.pos.x, y: e.pos.y, under: underground(e), targetable: e.targetable, contact: e.contact, pose: e.pose ?? '', stunUntil: e.stunUntil, frozenUntil: (e.status as { frozenUntil?: number }).frozenUntil ?? -1, shown: [...(e.shown ?? [])] });
    expect(whole(e)).toBe(true);
    expect(() => hashState(state)).not.toThrow();
  }
  return out;
}

describe.each<Way>(['the call weapons.freeze', 'a Phial on the ground under the rider'])('BUILD-53 point 7 (c): a Freeze under ground, asked by %s on the real loop', (way) => {
  const twin = ride(null);
  const travel = twin.upAt - twin.underAt;

  it('the twin: the Burrower goes under, travels to the standing rider and comes up there before the travel\'s time', () => {
    expect(twin.underAt).toBeGreaterThan(0);
    expect(travel).toBeGreaterThan(0);
    expect(travel).toBeLessThan(twin.m.sim.ctx.ticks(settingNumber('burrower_soil_travel_s')));
    expect(twin.frames.every((f) => f.frozenUntil < 0 && f.shown.length === 0)).toBe(true);
  }, LOOP_MS);

  it.each([['on its first tick under the soil', NONE], ['in the middle of its travel', Math.floor(travel / TWICE)]])('asked %s: the Freeze is laid whole by the Phial\'s name, the body stands for its length and comes up that much later, its travel the twin\'s', (_when, into) => {
    const x = ride(into, way);
    const { ctx } = x.m.sim;
    const length = ctx.ticks(freezeS);
    // Laid: told once, of this body, by the Phial; its end the whole of phial_freeze_s after the tick it was asked.
    const laid = x.events.filter((ev) => ev.type === 'statusLaid');
    expect(laid).toEqual([expect.objectContaining({ id: x.e.id, status: 'freeze', weapon: PICKUP.phial })]);
    const frozen = x.frames.filter((f) => f.frozenUntil > f.tick);
    const until = frozen[0]!.frozenUntil;
    const asked = way === 'the call weapons.freeze' ? x.laidAt : (x.events.find((ev) => ev.type === 'pickupCollected') as { tick: number }).tick;
    expect(until - asked).toBe(length);
    expect(frozen.every((f) => f.frozenUntil === until && f.stunUntil === until)).toBe(true);
    // The case of the row: the travel's time, counted from the dig as the twin's is, would end inside the Freeze.
    expect(x.underAt + ctx.ticks(settingNumber('burrower_soil_travel_s'))).toBeLessThan(until);
    // While it lasts: one place, under the soil, no target, no touch.
    const stood = x.frames.filter((f) => f.tick > asked && f.tick < until);
    expect(stood.length).toBeGreaterThan(0);
    for (const f of stood) expect([f.tick, f.x, f.y, f.under, f.targetable, f.contact, f.pose]).toEqual([f.tick, stood[0]!.x, stood[0]!.y, true, false, false, 'under']);
    // How long it stood: the Freeze's ticks, or one fewer (the header). It comes up exactly that much later.
    const held = stood.length;
    expect(length - held).toBeGreaterThanOrEqual(NONE);
    expect(length - held).toBeLessThanOrEqual(A_TICK);
    expect(x.upAt - twin.upAt).toBe(held);
    // The travel's clock stood with it: after the thaw the ride is the twin's, place for place, that much later.
    const after = x.frames.filter((f) => f.tick >= until);
    expect(after.length).toBeGreaterThan(0);
    for (const f of after) {
      const t = twin.frames.find((g) => g.tick === f.tick - held)!;
      expect([f.tick, f.x, f.y, f.under, f.targetable, f.pose]).toEqual([f.tick, t.x, t.y, t.under, t.targetable, t.pose]);
    }
    // What it shows there, as built: 'frozen' on every tick it stands Frozen, from the tick after the one it was laid on.
    for (const f of stood) expect([f.tick, f.shown]).toEqual([f.tick, SHOWN_AS_BUILT]);
    expect(after.every((f) => f.shown.length === 0)).toBe(true);
  }, LOOP_MS);
});
