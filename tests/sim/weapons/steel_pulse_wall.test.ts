// R114 ON THE REAL LOOP, THE WALL OF A LOCKED RING: A MADE CASE (the mapper's row O1590, its mail of Dec 5,
// 2026, 1:51 PM MT: "the wall's witness of the Steel Pulse's ride stands on one body of one ride: a made case
// is yours"; the lead's yes of 2:36 PM MT). The order (Dec 4, 2026, 4:00 PM MT): the capsule's x1,y1 is "the
// body's place after its push": where the body's OWNER puts it by that push. The wall of a locked ring is one
// of the two things that clip a push (src/sim/enemies/clip.ts, ringShare; ENEMIES-bosses.md l.84: "Ours is a
// solid wall"). Until this file the wall was asked of the weapons' step alone on a made ring
// (mutation.test.ts, "the wall of a locked ring stops it short") and, on the real loop, of rides alone
// (steel_pulse_loop.test.ts: whether a body is pushed onto the wall there is the ride's fact).
//
// A MADE CASE ON THE REAL LOOP (./made_loop.ts: every real module but the director). What the test's hand
// does, and nothing else:
//   - the level is the one the first Swarmer of the rosters is first met on; its FIRST FIGHT is made due by
//     the loop's own word (state.due.bossWarning, the index of the level's fight: what the loop's step 3
//     writes when the wave clock meets the fight's mark, src/sim/loop/sim.ts). From there the warning, the
//     ring, its place, its size and its locking are the boss module's own;
//   - the knight carries the Maw with its drops held, as the grid's Steel pulse does, so that the mount's
//     Steel line stands at its last stage; he is kept safe until the test's hit, so that no hit of the fight
//     lets a pulse out before the test's (the pulse has a cooldown);
//   - once the ring stands locked he rides straight away from the boss by one steering input, for a count of
//     ticks the test finds by trying (the first on which the pulse lays a push on the body);
//   - one Swarmer of the level is put on his way from the ring's centre, short of the wall by a share of its
//     own size, on the tick of the hit;
//   - the rider takes a made hit of the lightest class by the rider's own `hurt`, and the pulse comes of it.
// THE TWIN is the same hand with no fight made due: the same wait, the same ride, the same place, no ring.
// THE PROBE is steel_pulse_loop.test.ts's: every place the body's owner writes to it in the tick after the
// pulse is noted, and the one written while the push still waits on the body is its place after its push.
// No number of the game is typed here: every one is read from the data, from the state or handed in and read back.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settings } from '../../../src/data/index';
import { STEER_GRID, firstHit, sharedStatus, solidsOf } from '../../../src/sim/contract/index';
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

/** The plan's word of the behaviour of the body put (the roster's Behaviour): a body of the ground. */
const ROLE = 'Swarmer';
/** The fight made due: the first of the level's list. An index of a list, no number of the game. */
const FIRST = 0;
/** How far short of the wall the body is put: this share of its own size. The test's own, no number of the game. */
const HALF = 2;
/** The share of his health the made hit asks (the grid's quarter). */
const QUARTER = 4;
/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The mount's line, as the build names it (the element of the armoury's Steel weapon), and the id its shapes are listed under. */
const LINE = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined).map((id) => factsOf(id)!.element).find((el) => el.toLowerCase() === 'steel')!;
const STEEL = mutationId('steel');

/** One step of the loop; the health of the rider and of the body put made whole before it (made_loop.ts, step). */
function go(m: Made, inputs: InputBody[] = []): void {
  m.sim.state.rider.hp = m.sim.state.rider.maxHp;
  for (const e of m.put) if (!e.gone) e.hp = e.maxHp;
  m.sim.step(inputs);
}

interface Ring { x: number; y: number; r: number }

interface Case {
  /** How many ticks went by before the knight rode (in the fight: until the ring stood locked), and how many he rode. */
  waited: number; rode: number;
  /** The side he rode to, along the field's width: away from the boss. */
  side: number;
  /** The ring the body was put by: the fight's own, locked; in the twin, the fight's ring handed in. */
  by: Ring;
  /** The locked ring of a fight that is not dead, as the pulse's tick ended; null where none stands. */
  ring: Ring | null;
  /** The body's pose and role on the pulse's tick, its place and size then, and the push that stood on it; null where the pulse laid none. */
  pose: Enemy['pose']; role: string; at: Vec; radius: number; asked: Vec | null;
  /** The knight's place on the pulse's tick. */
  knight: Vec;
  /** The capsule the line listed for the body on the pulse's tick, or null. */
  capsule: { x0: number; y0: number; x1: number; y1: number; r: number } | null;
  /** How far along the push's way the first solid of the field stands that stops a ground body (a share of the push; null = none). */
  solid: number | null;
  /** The place the body's owner wrote while the push waited on it, in the tick after the pulse; null while none was written. */
  put: Vec | null;
}

/** The size on the ground of the body put, read off one the enemies' own spawn made on a loop of its own. */
let size: number | undefined;
function sizeOf(): number {
  if (size !== undefined) return size;
  const body = firstOf(ROLE);
  const m = made(body.level, null);
  return (size = put(m, body.body, m.sim.state.rider.pos).radius);
}

/** The locked ring of a fight that is not dead, or null. */
function lockedRing(m: Made): Ring | null {
  const fight = m.sim.state.boss;
  return fight !== null && fight.stage !== 'dead' && fight.ring !== null && fight.ring.locked ? { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r } : null;
}

/**
 * The made case, the knight riding `rode` ticks before the pulse. `twinOf` null: in the level's first fight,
 * from the tick its ring stands locked. Else the twin of that case: no fight, the same wait, the same side,
 * the body put by the same ring. Null where the knight stands on the ring's centre (no way to put the body on).
 */
function walled(rode: number, twinOf: Case | null): Case | null {
  const body = firstOf(ROLE);
  const maw = checkRows('iron_snares').find((r) => r.form === 'evolved')!;
  const m = made(body.level, null);
  const { state, ctx } = m.sim;
  const end = ctx.ticks(m.sim.data.level(state.meta.start.level).lengthS);
  const safe = (): void => { state.rider.safetyUntil = state.clock.tick + end; };
  go(m);
  carry(m, { id: 'iron_snares', rank: maw.rank, form: maw.form });
  holdDrops(m);
  if (state.build.mutation[LINE] !== (settings.mutation_stage_share.value as number[]).length) throw new Error('the Steel line is not at its last stage');
  let waited = 0;
  let by: Ring;
  let side: number;
  if (twinOf === null) {
    // The level's first fight is due: the loop's own word (sim.ts, step 3). The boss module does the rest.
    if (m.sim.data.level(state.meta.start.level).fights[FIRST] === undefined) throw new Error(`${body.level} has no fight`);
    state.due.bossWarning = FIRST;
    while (lockedRing(m) === null) {
      if (waited >= end) throw new Error('the ring of the fight never stood locked');
      safe();
      go(m);
      waited++;
    }
    by = lockedRing(m)!;
    const boss = state.enemies.find((e) => e.id === state.boss!.enemyId);
    if (boss === undefined) throw new Error('the fight has no body');
    side = boss.pos.x > by.x ? -1 : 1;
  } else {
    for (; waited < twinOf.waited; waited++) {
      safe();
      go(m);
    }
    by = twinOf.by;
    side = twinOf.side;
  }
  // The knight rides straight away from the boss, by one steering input.
  for (let i = 0; i < rode; i++) {
    safe();
    go(m, i === 0 ? [{ type: 'steer', x: side * STEER_GRID, y: 0 }] : []);
  }
  // The body: on his way from the ring's centre, its edge short of the wall by a share of its own size.
  const out = Math.hypot(state.rider.pos.x - by.x, state.rider.pos.y - by.y);
  if (out === 0) return null;
  const way: Vec = { x: (state.rider.pos.x - by.x) / out, y: (state.rider.pos.y - by.y) / out };
  const radius = sizeOf();
  const far = by.r - radius - radius / HALF;
  const e = put(m, body.body, { x: by.x + way.x * far, y: by.y + way.y * far }, state.rider.maxHp);
  // The made hit is one that takes his health (the grid's): the safety is ended by the test's hand.
  state.rider.safetyUntil = Math.min(state.rider.safetyUntil, state.clock.tick);
  m.modules.rider.hurt(state, ctx, { class: 'Graze', raw: state.rider.maxHp / QUARTER, attack: 'made', from: -1, contact: false });
  go(m);
  const tick = state.clock.tick;
  const asked = sharedStatus(e).push;
  const ids = (state.build.own['shapeIds'] ?? {}) as Record<string, number>;
  const id = ids[`${STEEL}|${pulsedName(tick, e.id)}`];
  const shape = id === undefined ? undefined : state.shapes.find((w) => w.id === id)?.shape;
  const c: Case = {
    waited, rode, side, by, ring: lockedRing(m),
    pose: e.pose, role: e.role, at: { x: e.pos.x, y: e.pos.y }, radius: e.radius,
    asked: asked !== undefined && asked.tick === tick ? { x: asked.x, y: asked.y } : null,
    knight: { x: state.rider.pos.x, y: state.rider.pos.y },
    capsule: shape !== undefined && shape.kind === 'capsule' ? { x0: shape.x0, y0: shape.y0, x1: shape.x1, y1: shape.y1, r: shape.r } : null,
    solid: null, put: null,
  };
  if (c.asked !== null) c.solid = firstHit(solidsOf(state), e.pos.x, e.pos.y, e.pos.x + c.asked.x, e.pos.y + c.asked.y, e.radius)?.t ?? null;
  // The probe (steel_pulse_loop.test.ts, watch): the place the owner writes while the push waits.
  let pos = e.pos;
  Object.defineProperty(e, 'pos', {
    configurable: true, enumerable: true,
    get: () => pos,
    set: (to: Vec) => {
      if (sharedStatus(e).push !== undefined) c.put = { x: to.x, y: to.y };
      pos = to;
    },
  });
  go(m);
  Object.defineProperty(e, 'pos', { configurable: true, enumerable: true, writable: true, value: pos });
  return c;
}

let found: Case | undefined;
/** The first count of ticks ridden on which the pulse lays a push on the body by the wall. */
function theCase(): Case {
  if (found !== undefined) return found;
  let last: Vec | undefined;
  // The loop's bound: the level's own length in ticks (a ride of the case is no longer).
  const most = levelTicks(firstOf(ROLE).level);
  for (let rode = 1; rode <= most; rode++) {
    const c = walled(rode, null);
    if (c === null) continue;
    if (c.asked !== null) return (found = c);
    // Pressed on the wall he rides no farther: no later count brings him nearer the body.
    if (last !== undefined && last.x === c.knight.x && last.y === c.knight.y) throw new Error(`no pulse laid a push on the body by the wall: the knight stood after ${rode} ticks`);
    last = c.knight;
  }
  throw new Error(`no pulse laid a push on the body by the wall in the ${most} ticks of its level`);
}

let twinned: Case | undefined;
/** The twin of the case: the same hand, no fight. */
function theTwin(): Case {
  if (twinned !== undefined) return twinned;
  const a = theCase();
  const c = walled(a.rode, a);
  if (c === null) throw new Error('the twin\'s knight stands on the ring\'s centre');
  return (twinned = c);
}

/** How far a place lies from a ring's centre. */
const fromCentre = (p: Vec, ring: Ring): number => Math.hypot(p.x - ring.x, p.y - ring.y);

describe('R114 on the real loop, a made case: the Steel pulse pushes a body onto the wall of a locked ring', () => {
  it('the case is what is asked: a ring its fight locked, a body of the ground inside it, a push of the pulse on it that would take it through the wall, and no solid of the field on its way', () => {
    const c = theCase();
    expect(c.ring).toEqual(c.by);
    expect(c.role).toBe(ROLE);
    expect(c.pose).not.toBe('air');
    expect(c.asked).not.toBeNull();
    // The body stands inside the wall, and the whole push would end outside it.
    expect(fromCentre(c.at, c.by)).toBeLessThan(c.by.r - c.radius);
    expect(fromCentre({ x: c.at.x + c.asked!.x, y: c.at.y + c.asked!.y }, c.by)).toBeGreaterThan(c.by.r - c.radius);
    expect(c.solid).toBeNull();
  });

  it('its owner stops the body on the wall: its centre the ring\'s radius less its own from the ring\'s centre, short of the whole push', () => {
    const c = theCase();
    expect(c.put).not.toBeNull();
    expect(Math.abs(fromCentre(c.put!, c.by) - (c.by.r - c.radius))).toBeLessThan(ROUND);
    expect(Math.hypot(c.put!.x - c.at.x, c.put!.y - c.at.y)).toBeLessThan(Math.hypot(c.asked!.x, c.asked!.y));
  });

  it('the capsule is the body\'s: from the knight\'s place, as wide as the body', () => {
    const c = theCase();
    expect(c.capsule).not.toBeNull();
    expect({ x0: c.capsule!.x0, y0: c.capsule!.y0, r: c.capsule!.r }).toEqual({ x0: c.knight.x, y0: c.knight.y, r: c.radius });
  });

  it('THE CAPSULE\'S END is where its owner puts the body: on the wall, not past it', () => {
    const c = theCase();
    console.log(`R114, a body by the wall: the ring of ${c.by.r} L stood locked after ${c.waited} ticks; the knight rode ${c.rode} ticks; the body of ${c.radius} L stood ${c.by.r - c.radius - fromCentre(c.at, c.by)} L short of the wall; the push asked ${Math.hypot(c.asked!.x, c.asked!.y)} L; its owner put it ${Math.hypot(c.put!.x - c.at.x, c.put!.y - c.at.y)} L on; the capsule ends ${Math.hypot(c.capsule!.x1 - c.put!.x, c.capsule!.y1 - c.put!.y)} L from that place`);
    expect({ x: c.capsule!.x1, y: c.capsule!.y1 }).toEqual(c.put);
  });
});

describe('R114 on the real loop, the made case\'s twin: the same hand with no fight, and so no wall', () => {
  it('the twin is the case but for the ring: no ring stands, and the body is put by the same ring, a body of the ground with a push of the pulse on it that would end past where the wall stood', () => {
    const a = theCase();
    const c = theTwin();
    expect(c.ring).toBeNull();
    expect({ waited: c.waited, rode: c.rode, side: c.side, by: c.by }).toEqual({ waited: a.waited, rode: a.rode, side: a.side, by: a.by });
    expect(c.role).toBe(ROLE);
    expect(c.pose).not.toBe('air');
    expect(c.asked).not.toBeNull();
    expect(fromCentre(c.at, c.by)).toBeLessThan(c.by.r - c.radius);
    expect(fromCentre({ x: c.at.x + c.asked!.x, y: c.at.y + c.asked!.y }, c.by)).toBeGreaterThan(c.by.r - c.radius);
    expect(c.solid).toBeNull();
  });

  it('with no ring its owner moves the body by the whole push, and the capsule ends there: past where the wall stood', () => {
    const c = theTwin();
    console.log(`R114, the twin with no ring: the push asked ${Math.hypot(c.asked!.x, c.asked!.y)} L; its owner put it ${Math.hypot(c.put!.x - c.at.x, c.put!.y - c.at.y)} L on, ${fromCentre(c.put!, c.by) - (c.by.r - c.radius)} L past where the wall stood`);
    expect(c.put).toEqual({ x: c.at.x + c.asked!.x, y: c.at.y + c.asked!.y });
    expect({ x: c.capsule!.x1, y: c.capsule!.y1 }).toEqual(c.put);
  });
});
