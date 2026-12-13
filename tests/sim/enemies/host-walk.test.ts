/**
 * Host.walk (../../../src/sim/enemies/frame.ts; the module's host, ../../../src/sim/enemies/index.ts, hostOf):
 * the frame's word for ONE STEP OF A WALK TO A PLACE, the way round a solid as the module's own walk takes it.
 * The keeper's row O3765 (the enemies builder's; the lead's el175 (3): "the way round by wayRound and moveRound
 * UNCHANGED, no number typed"). A hand of another file that walks its body between its cards has had the
 * word `step` alone, which stops where a solid stands in the line and slides along nothing: the elites'
 * backing off (row O3136) stood still before a prop. The word is for that hand to call; no hand calls it in
 * this head, and nothing of a ride is moved by it.
 *
 * WHAT IS RIDDEN: the enemies' bed (./driver, the real module), never stepped: a body is put, the field's
 * solids are laid by the test, and the host's word is called tick by tick as a hand would call it.
 *
 * WHAT IS HELD:
 *   1. The module's host has the word.
 *   2. On open ground a step goes the whole length straight at the place, and says so; the place nearer
 *      than the length, the step ends on it and says the share it went; with `past` it goes the whole length
 *      on, beyond the place. Nothing of the body is written but its place.
 *   3. No length, or a place the body stands on: nothing moved, 0 said.
 *   4. A prop in the line (the bed asks something: by `step` alone the body stalls before it): by `walk` the
 *      body comes to the place beyond it, on no step in the prop, on no step farther than the length, each
 *      step's answer the share it went. (That it went round is not held apart: a body that comes to the
 *      place and was on no step in the prop went round it.)
 *   5. A place IN a prop (it cannot open): the body walks straight at it and stands against the prop, on no
 *      step in it; a step that went nowhere says 0.
 *   6. A body that flies walks straight over the same prop (BALANCE-feel.md l.326, l.332).
 *   7. The wall of a locked ring (ENEMIES-bosses.md l.84) ends the step of a body that stood whole inside it,
 *      as it ends a stride of the module's own (the lead's pb131); with no ring the same step goes whole.
 * WHAT IS NOT HELD: any hand's use of the word (the elites builder's, row O3136); the crowd's room; the
 * knight in the way; the body's speed told and its facing, which are the caller's.
 *
 * THE VIEW: not a test of the view; the bed stands at a view of 1 BY NAME (./driver VIEW_OF_ONE). No number
 * of the game is typed: the radii, the stride and the ring are the data's by name. The loops are bounded.
 */
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { DataId, Enemy, Solid, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import type { Host } from '../../../src/sim/enemies/frame';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/** The form of a body of the waves. */
const FORM = 'regular';
/** The gait a hand walks at between its cards: a name of the frame's, no number. */
const GAIT = 'Walk';
/** Half of a length. */
const HALF = 1 / 2;
/** What the rounding may leave of a circle in a solid or beyond a line, in L: a bound of the arithmetic (as src/sim/enemies/clip.ts has it), no number of the game. */
const ROUNDING = 1e-9;
/** The class of a prop of the field that is no wall: a word of the contract's, as the field lays it. */
const PROP = 'medium';

const from = (at: Vec, to: Vec): number => hypot(to.x - at.x, to.y - at.y);

/** The first body of the first roster that flies, or that does not: by the module's own word of it. */
function firstBody(bed: Bed, flies: boolean): DataId {
  for (const roster of bed.data.tables.rosters) {
    for (const b of roster.bodies) {
      if (b.fields['Stats']?.classes?.['health']?.class === 'Elite') continue;
      const body = bodyId(bed.data, roster.code, b.name);
      if (bodyDef(bed.data, body, FORM).flies === flies) return body;
    }
  }
  throw new Error(`The rosters hold no body that ${flies ? 'flies' : 'walks'}`);
}

interface Scene { bed: Bed; host: Host; e: Enemy; len: number }

/** A bed with no solid on its field, one body set a little off the knight, the host, and the body's stride at the gait. */
function scene(flies = false): Scene {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  bed.state.field.solids = [];
  const rider = bed.state.rider;
  rider.vel = { x: 0, y: 0 };
  const body = firstBody(bed, flies);
  const r = bodyDef(bed.data, body, FORM).radius;
  const e = bed.put(body, FORM, { x: rider.pos.x + r + r + r + r, y: rider.pos.y + r + r + r + r });
  const host = hostOf(bed.state, bed.ctx);
  return { bed, host, e, len: host.stride(e, GAIT) };
}

/** Everything of the body but its place, as it stands. */
function rest(e: Enemy): unknown {
  const copy: Record<string, unknown> = { ...(structuredClone(e) as unknown as Record<string, unknown>) };
  delete copy['pos'];
  return copy;
}

/**
 * A prop three body radii wide in the body's line toward the greater x, a body's radius of free ground before
 * it, and the place as far beyond it and half a stride more: the straight way is no whole count of strides,
 * so its last step is one cut short at the place.
 */
function propAhead(s: Scene): { prop: Solid; to: Vec; way: number } {
  const r = s.e.radius;
  const wide = r + r + r;
  const off = wide + r + r;
  const prop: Solid = { id: 1, class: PROP, shape: solidCircle(s.e.pos.x + off, s.e.pos.y, wide) };
  s.bed.state.field.solids = [prop];
  // The straight way, and half the round of the prop at the body's own distance: no walk round it is longer.
  const straight = off + off + s.len * HALF;
  return { prop, to: { x: s.e.pos.x + straight, y: s.e.pos.y }, way: straight + Math.PI * (wide + r) };
}

describe('Host.walk: one step of a walk to a place, round a solid as the module walks (row O3765)', () => {
  it('the module\'s host has the word', () => {
    const s = scene();
    expect(typeof s.host.walk).toBe('function');
  }, RIDE_LIMIT_MS);

  it('open ground: the whole length straight at the place; on the place where it is nearer; beyond it with `past`; nothing written but the place', () => {
    const s = scene();
    expect(s.len, 'the bed: the body has a stride').toBeGreaterThan(0);
    const u = { x: HALF, y: Math.sqrt(1 - HALF * HALF) };
    // A place many strides off: the whole length.
    let was = { ...s.e.pos };
    let before = rest(s.e);
    const far = { x: was.x + u.x * s.len * s.bed.ctx.data.stepHz, y: was.y + u.y * s.len * s.bed.ctx.data.stepHz };
    const whole = s.host.walk!(s.e, far, s.len);
    expect(Math.abs(whole - 1), 'far: the whole length said').toBeLessThanOrEqual(ROUNDING);
    expect(from(s.e.pos, { x: was.x + u.x * s.len, y: was.y + u.y * s.len }), 'far: one length along the straight way').toBeLessThanOrEqual(ROUNDING);
    expect(rest(s.e), 'far: nothing of the body but its place').toEqual(before);
    // A place half a stride off: the step ends on it.
    was = { ...s.e.pos };
    before = rest(s.e);
    const near = { x: was.x + u.x * s.len * HALF, y: was.y + u.y * s.len * HALF };
    const short = s.host.walk!(s.e, near, s.len);
    expect(from(s.e.pos, near), 'near: on the place').toBeLessThanOrEqual(ROUNDING);
    expect(Math.abs(short - HALF), 'near: the share it went').toBeLessThanOrEqual(ROUNDING);
    expect(rest(s.e), 'near: nothing of the body but its place').toEqual(before);
    // The same place again, `past`: the whole length, beyond it.
    s.e.pos = { ...was };
    const on = s.host.walk!(s.e, near, s.len, true);
    expect(from(s.e.pos, { x: was.x + u.x * s.len, y: was.y + u.y * s.len }), 'past: one length along the straight way, beyond the place').toBeLessThanOrEqual(ROUNDING);
    expect(Math.abs(on - 1), 'past: the whole length said').toBeLessThanOrEqual(ROUNDING);
    expect(rest(s.e), 'past: nothing of the body but its place').toEqual(before);
  }, RIDE_LIMIT_MS);

  it('no length, or a place the body stands on: nothing moved, 0 said', () => {
    const s = scene();
    const was = { ...s.e.pos };
    expect(s.host.walk!(s.e, { x: was.x + s.len, y: was.y }, 0)).toBe(0);
    expect(s.e.pos).toEqual(was);
    expect(s.host.walk!(s.e, { ...was }, s.len)).toBe(0);
    expect(s.host.walk!(s.e, { ...was }, s.len, true)).toBe(0);
    expect(s.e.pos).toEqual(was);
  }, RIDE_LIMIT_MS);

  it('a prop in the line: `step` alone stalls before it; `walk` comes to the place beyond it, never in the prop, no step over the length', () => {
    // The bed asks something: straight steps of the same length stall on the near side of the prop.
    const plain = scene();
    const lie = propAhead(plain);
    const steps = Math.ceil(lie.way / plain.len) + Math.ceil(lie.way / plain.len);
    for (let n = 0; n < steps; n++) plain.host.step(plain.e, plain.len, 0);
    expect(plain.e.pos.x, 'by `step` alone the body stands before the prop').toBeLessThan(lie.prop.shape.x);

    const s = scene();
    const { prop, to } = propAhead(s);
    let deepest = Infinity;
    let longest = 0;
    let wrong = 0;
    let taken = 0;
    for (let n = 0; n < steps && from(s.e.pos, to) > ROUNDING; n++) {
      const was = { ...s.e.pos };
      const share = s.host.walk!(s.e, to, s.len);
      const went = from(was, s.e.pos);
      taken += 1;
      deepest = Math.min(deepest, solidGap(prop.shape, s.e.pos.x, s.e.pos.y, s.e.radius));
      longest = Math.max(longest, went);
      if (Math.abs(share * s.len - went) > ROUNDING) wrong += 1;
    }
    expect(from(s.e.pos, to), `the place is reached within ${steps} steps (${taken} taken)`).toBeLessThanOrEqual(ROUNDING);
    expect(deepest, 'on no step the body\'s circle in the prop').toBeGreaterThanOrEqual(-ROUNDING);
    expect(longest, 'no step longer than the length').toBeLessThanOrEqual(s.len + ROUNDING);
    expect(wrong, 'steps whose answer is not the share of the length they went').toBe(0);
  }, RIDE_LIMIT_MS);

  it('a place in a prop: the body comes as near as the prop lets it, on no step in it, and stands there', () => {
    const s = scene();
    const { prop } = propAhead(s);
    const mid = { x: prop.shape.x, y: prop.shape.y };
    // The steps of the straight way to the prop's middle: more than the way to its edge has, so the last ones stand.
    const steps = Math.ceil(from(s.e.pos, mid) / s.len);
    let deepest = Infinity;
    let last = Infinity;
    for (let n = 0; n < steps; n++) {
      last = s.host.walk!(s.e, mid, s.len);
      deepest = Math.min(deepest, solidGap(prop.shape, s.e.pos.x, s.e.pos.y, s.e.radius));
    }
    expect(deepest, 'on no step the body\'s circle in the prop').toBeGreaterThanOrEqual(-ROUNDING);
    expect(solidGap(prop.shape, s.e.pos.x, s.e.pos.y, s.e.radius), 'it stands against the prop').toBeLessThanOrEqual(ROUNDING);
    expect(last, 'its last step went nowhere and says 0').toBeLessThanOrEqual(ROUNDING);
  }, RIDE_LIMIT_MS);

  it('a body that flies walks straight over the prop', () => {
    const s = scene(true);
    const { prop, to } = propAhead(s);
    const y = s.e.pos.y;
    const start = from(s.e.pos, to);
    const steps = Math.ceil(start / s.len);
    let off = 0;
    let deepest = Infinity;
    for (let n = 0; n < steps; n++) {
      s.host.walk!(s.e, to, s.len);
      off = Math.max(off, Math.abs(s.e.pos.y - y));
      deepest = Math.min(deepest, solidGap(prop.shape, s.e.pos.x, s.e.pos.y, s.e.radius));
    }
    expect(off, 'never off the straight line').toBeLessThanOrEqual(ROUNDING);
    expect(deepest, 'the bed: the line crosses the prop').toBeLessThan(0);
    expect(from(s.e.pos, to), 'on the place by the straight way\'s own count of steps').toBeLessThanOrEqual(ROUNDING);
  }, RIDE_LIMIT_MS);

  it('the wall of a locked ring ends the step of a body that stood whole inside; with no ring the step goes whole', () => {
    for (const locked of [false, true]) {
      const s = scene();
      const tick = s.bed.state.clock.tick;
      const r = settingNumber('boss_arena_radius_L');
      const ring = { x: s.bed.state.rider.pos.x, y: s.bed.state.rider.pos.y, r, locked: true };
      if (locked) s.bed.state.boss = { fight: 0, last: false, card: '', enemyId: -1, stage: 'fight', warningUntil: tick, ring, open: false, openUntil: tick, own: {} };
      // Whole inside, half a stride short of where the body's circle touches the wall; the place beyond the wall.
      const most = r - s.e.radius;
      s.e.pos = { x: ring.x + most - s.len * HALF, y: ring.y };
      const share = s.host.walk!(s.e, { x: ring.x + r + s.e.radius, y: ring.y }, s.len);
      const beyond = from(ring, s.e.pos) - most;
      if (locked) {
        expect(beyond, 'locked: the body\'s circle no farther out than the wall').toBeLessThanOrEqual(ROUNDING);
        expect(Math.abs(share - HALF), 'locked: the share it went').toBeLessThanOrEqual(ROUNDING);
      } else {
        expect(Math.abs(beyond - s.len * HALF), 'no ring: the whole step, beyond where the wall would stand').toBeLessThanOrEqual(ROUNDING);
        expect(Math.abs(share - 1), 'no ring: the whole length').toBeLessThanOrEqual(ROUNDING);
      }
    }
  }, RIDE_LIMIT_MS);
});
