// R114 ON THE REAL LOOP, A LANDED FLIER (the lead's mail of Dec 5, 2026, 3:53 AM MT: "R114 on the real loop,
// named not done in your last hand-in"; frame.ts, pushEnd, its second PICK: "a flier that has landed (its
// owner still clips it as a flier)" was named and not measured). The order (Dec 4, 2026, 4:00 PM MT): the
// capsule's x1,y1 is "the body's place after its push": where the body's OWNER puts it by that push.
//
// A MADE CASE ON THE REAL LOOP (./made_loop.ts: every real module but the director). What the test's hand
// does, and nothing else:
//   - the level is the one the first Flier of the rosters is first met on; one Flier of it is put a share of
//     the view's width before a standing knight, as the weapons' grid puts its bodies;
//   - the knight carries the Maw with its drops held, as the grid's Steel pulse does, so that the mount's
//     Steel line stands at its last stage; he is kept safe until the Flier's own dive has landed, so that
//     the dive's hit lets no pulse out before the test's (the pulse has a cooldown);
//   - the Flier lands by its own card (Enemy.pose leaves 'air': ENEMIES-behaviours.md l.434, the Flier; the
//     contract's E3). Then the knight rides straight away from it by one steering input, for a count of
//     ticks the test finds by trying (the first on which the pulse lays a push on the landed body);
//   - a barrier is raised by the field's own door (FieldModule.raise) on the push's way, a hair past the
//     body: a barrier stops a ground body and no flier (the contract's SOLID_STOPS);
//   - the rider takes a made hit of the lightest class by the rider's own `hurt`, and the pulse comes of it.
// THE PROBE is steel_pulse_loop.test.ts's: every place the body's owner writes to it in the tick after the
// pulse is noted, and the one written while the push still waits on the body is its place after its push.
// No number of the game is typed here: every one is read from the data, from the state or handed in and read back.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settings } from '../../../src/data/index';
import { STEER_GRID, firstHit, fliersSolids, sharedStatus, solidsOf } from '../../../src/sim/contract/index';
import type { Enemy, InputBody, Vec } from '../../../src/sim/contract/index';
import { mutationId, pulsedName } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows } from './helper';
import { LOOP_MS, carry, firstOf, holdDrops, levelTicks, made, put } from './made_loop';
import type { Made } from './made_loop';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 240,000 for a test that rides the real loop). No number of the game.
const FILE_MS = LOOP_MS;
vi.setConfig({ testTimeout: FILE_MS });

/** The plan's word of the behaviour (ENEMIES-behaviours.md l.434; the roster's Behaviour). */
const ROLE = 'Flier';
/** The body's place: this share of the view's width before the rider (the weapons' grid's quarter); and the share of his health the made hit asks (the grid's). */
const QUARTER = 4;
/** How far past the body the barrier's edge lies: the test's own hair, no number of the game. */
const HAIR = 1e-6;
/** The mount's line, as the build names it (the element of the armoury's Steel weapon), and the id its shapes are listed under. */
const LINE = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined).map((id) => factsOf(id)!.element).find((el) => el.toLowerCase() === 'steel')!;
const STEEL = mutationId('steel');

/** True while a body is in the air (Enemy.pose, the contract's E3). */
const inAir = (e: Enemy): boolean => e.pose === 'air';

/** One step of the loop; the health of the rider and of the body put made whole before it (made_loop.ts, step). */
function go(m: Made, inputs: InputBody[] = []): void {
  m.sim.state.rider.hp = m.sim.state.rider.maxHp;
  for (const e of m.put) if (!e.gone) e.hp = e.maxHp;
  m.sim.step(inputs);
}

interface Case {
  /** How many ticks the knight rode away before the pulse. */
  rode: number;
  /** The body's pose and role on the pulse's tick, its place and size then, and the push that stood on it; null where the pulse laid none. */
  pose: Enemy['pose']; role: string; at: Vec; radius: number; asked: Vec | null;
  /** The knight's place on the pulse's tick. */
  knight: Vec;
  /** The capsule the line listed for the body on the pulse's tick, or null. */
  capsule: { x0: number; y0: number; x1: number; y1: number; r: number } | null;
  /** How far along the push's way the first solid stands that stops a ground body, and the first that stops a flier (a share of the push; null = none). */
  ground: number | null; flier: number | null;
  /** The place the body's owner wrote while the push waited on it, in the tick after the pulse; null while none was written. */
  put: Vec | null;
}

/** The made case, the knight riding away `rode` ticks after the landing; null where the Flier is in the air again by then. */
function landed(rode: number): Case | null {
  const flier = firstOf(ROLE);
  const maw = checkRows('iron_snares').find((r) => r.form === 'evolved')!;
  const m = made(flier.level, null);
  const { state, ctx } = m.sim;
  const end = ctx.ticks(m.sim.data.level(state.meta.start.level).lengthS);
  go(m);
  carry(m, { id: 'iron_snares', rank: maw.rank, form: maw.form });
  holdDrops(m);
  if (state.build.mutation[LINE] !== (settings.mutation_stage_share.value as number[]).length) throw new Error('the Steel line is not at its last stage');
  const e = put(m, flier.body, { x: state.rider.pos.x + (state.rider.facing * state.view.w) / QUARTER, y: state.rider.pos.y }, state.rider.maxHp);
  // Until it has been in the air and has landed: the knight stands, and is safe (the dive's hit lets no pulse out).
  let flown = false;
  for (let i = 0; i < end && !(flown && !inAir(e)); i++) {
    state.rider.safetyUntil = state.clock.tick + end;
    go(m);
    flown ||= inAir(e);
  }
  if (!flown || inAir(e)) throw new Error('the Flier of the case never landed');
  // The knight rides straight away from the place the body was put, by one steering input.
  for (let i = 0; i < rode; i++) {
    state.rider.safetyUntil = state.clock.tick + end;
    go(m, i === 0 ? [{ type: 'steer', x: -state.rider.facing * STEER_GRID, y: 0 }] : []);
  }
  if (inAir(e)) return null;
  // The barrier, on the way from the knight through the body, a hair past the body: as wide as the body.
  const d = Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
  if (d === 0) return null;
  const way: Vec = { x: (e.pos.x - state.rider.pos.x) / d, y: (e.pos.y - state.rider.pos.y) / d };
  const reach = e.radius + e.radius + HAIR;
  m.modules.field.raise!(state, ctx, { shape: { kind: 'circle', x: e.pos.x + way.x * reach, y: e.pos.y + way.y * reach, r: e.radius }, until: state.clock.tick + end, owner: 'field' });
  // The made hit is one that takes his health (the grid's): the safety is ended by the test's hand.
  state.rider.safetyUntil = Math.min(state.rider.safetyUntil, state.clock.tick);
  m.modules.rider.hurt(state, ctx, { class: 'Graze', raw: state.rider.maxHp / QUARTER, attack: 'made', from: -1, contact: false });
  go(m);
  const tick = state.clock.tick;
  const asked = sharedStatus(e).push;
  const ids = (state.build.own['shapeIds'] ?? {}) as Record<string, number>;
  const id = ids[`${STEEL}|${pulsedName(tick, e.id)}`];
  const shape = id === undefined ? undefined : state.shapes.find((w) => w.id === id)?.shape;
  const out: Case = {
    rode, pose: e.pose, role: e.role, at: { x: e.pos.x, y: e.pos.y }, radius: e.radius,
    asked: asked !== undefined && asked.tick === tick ? { x: asked.x, y: asked.y } : null,
    knight: { x: state.rider.pos.x, y: state.rider.pos.y },
    capsule: shape !== undefined && shape.kind === 'capsule' ? { x0: shape.x0, y0: shape.y0, x1: shape.x1, y1: shape.y1, r: shape.r } : null,
    ground: null, flier: null, put: null,
  };
  if (out.asked !== null) {
    const all = solidsOf(state);
    out.ground = firstHit(all, e.pos.x, e.pos.y, e.pos.x + out.asked.x, e.pos.y + out.asked.y, e.radius)?.t ?? null;
    out.flier = firstHit(fliersSolids(all), e.pos.x, e.pos.y, e.pos.x + out.asked.x, e.pos.y + out.asked.y, e.radius)?.t ?? null;
  }
  // The probe (steel_pulse_loop.test.ts, watch): the place the owner writes while the push waits.
  let pos = e.pos;
  Object.defineProperty(e, 'pos', {
    configurable: true, enumerable: true,
    get: () => pos,
    set: (to: Vec) => {
      if (sharedStatus(e).push !== undefined) out.put = { x: to.x, y: to.y };
      pos = to;
    },
  });
  go(m);
  Object.defineProperty(e, 'pos', { configurable: true, enumerable: true, writable: true, value: pos });
  return out;
}

let found: Case | undefined;
/** The first count of ticks ridden on which the pulse lays a push on the landed body. */
function theCase(): Case {
  if (found !== undefined) return found;
  // The loop's bound: the level's own length in ticks (a ride of the case is no longer).
  const most = levelTicks(firstOf(ROLE).level);
  for (let rode = 1; rode <= most; rode++) {
    const c = landed(rode);
    if (c === null) throw new Error(`no pulse laid a push on the landed Flier: it was in the air again after ${rode} ticks`);
    if (c.asked !== null) return (found = c);
  }
  throw new Error(`no pulse laid a push on the landed Flier in the ${most} ticks of its level`);
}

describe('R114 on the real loop, a made case: the Steel pulse pushes a landed Flier over a barrier', () => {
  it('the case is what is asked: a Flier on the ground, a push of the pulse on it, a barrier on its way that stops no flier, and its owner moves it by the whole push', () => {
    const c = theCase();
    expect(c.role).toBe(ROLE);
    expect(c.pose).not.toBe('air');
    expect(c.asked).not.toBeNull();
    // A ground body would be stopped on the way; a flier is not.
    expect(c.ground).not.toBeNull();
    expect(c.ground!).toBeLessThan(1);
    expect(c.flier).toBeNull();
    expect(c.put).toEqual({ x: c.at.x + c.asked!.x, y: c.at.y + c.asked!.y });
  });

  it('the capsule is the landed body\'s: from the knight\'s place, as wide as the body', () => {
    const c = theCase();
    expect(c.capsule).not.toBeNull();
    expect({ x0: c.capsule!.x0, y0: c.capsule!.y0, r: c.capsule!.r }).toEqual({ x0: c.knight.x, y0: c.knight.y, r: c.radius });
  });

  it('THE CAPSULE\'S END is where its owner puts the landed Flier: past the barrier, not at it', () => {
    const c = theCase();
    console.log(`R114, a landed Flier: the knight rode ${c.rode} ticks; the push asked ${Math.hypot(c.asked!.x, c.asked!.y)} L; a ground body would stop at ${c.ground} of it; its owner put it ${Math.hypot(c.put!.x - c.at.x, c.put!.y - c.at.y)} L on; the capsule ends ${Math.hypot(c.capsule!.x1 - c.put!.x, c.capsule!.y1 - c.put!.y)} L from that place`);
    expect({ x: c.capsule!.x1, y: c.capsule!.y1 }).toEqual(c.put);
  });
});
