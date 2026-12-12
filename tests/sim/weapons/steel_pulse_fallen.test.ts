// R114 ON THE REAL LOOP, A BODY DEAD ON THE PULSE'S OWN TICK (the keeper's rows O2832 and O2606; the lead's
// rule of Dec 10, 2026, 2:46 PM MT: "the witness asks that each mark of a push belongs to a body that stood
// in the list when the push was dealt, not at the ticks end"). The order R114 (Dec 4, 2026, 4:00 PM MT): "on
// a pulse's tick (the Steel line's pulse) the rules list one capsule a pushed body, weapon mutation_steel:
// x0,y0 the knight's place; x1,y1 the body's place after its push; r the body's radius; from = until = that
// tick. A body the rule does not push gets none."
//
// WHY THIS FILE (the trace of row O2832, MEASURED on the enemies' builder's 1b7666af, Dec 10, 2026: ride
// LA2.5, seed 20261202, tick 34,682): the Steel line's pulse pushed a body, and on the same tick the Fire
// line, which acts after the Steel line in the same step (mutation.ts, tickMutations: "in the order of the
// lines"), took the rest of its health. The rules listed its capsule; its owner took the dead body off the
// list as the tick ended (src/sim/enemies/index.ts, cleanUp), and a witness that read the list at the tick's
// end alone called the capsule a stray. No fault: the plan lets a body die on the tick it is pushed. The
// witness of the rides (steel_pulse_loop.test.ts, `Ridden.fallen`) was widened for it; but on main NO ride of
// that file meets the case (each logs "dead on the pulse's tick 0"; floor reader 2's finding of Dec 11, 2026,
// 8:10 AM MT), so its clause for the fallen holds nothing there. This file MAKES the case, so that it is
// held on every tree.
//
// A MADE CASE ON THE REAL LOOP (./made_loop.ts: every real module but the director). What the test's hand
// does, and nothing else:
//   - the level is the one the first Swarmer of the rosters is first met on; one Swarmer of it is put a
//     share of the view's width before a standing knight, nearer than the weapons' grid puts its bodies
//     (`NEAR`): MEASURED Dec 11, 2026, at the grid's quarter the trail never reached it in 400 steps, the
//     body being slower than the knight;
//   - the knight carries the Maw, as the grid's Steel pulse does, so that the mount's Steel line stands at
//     its last stage, and beside it the first weapon of the armoury whose element is Fire, at its first
//     rank, so that the Fire line stands (BALANCE-build.md l.140: "Carry one matching weapon to show stage
//     1"); the drops of both are held, so that no weapon of his own touches the body: the two lines alone;
//   - he is kept safe, and rides straight away from the body by one steering input; the body runs after
//     him, along the trail the Fire line lays behind him;
//   - THE SCOUT rides so with the body's health made whole before every step, and notes each step on which
//     the Fire line's trail hits the body, and by how much;
//   - THE CASE rides the same way to such a step. Before it the rider takes a made hit of the lightest
//     class by the rider's own `hurt`, and the pulse comes of it; and the body's health is left at a share
//     of what the trail's hit took of it in the scout, so that the same hit takes all of it.
// The first such step on which the pulse lays a push on the body is the case. A step on which the line's
// Burn, not its trail, hits the body is passed over so: the statuses' beat comes before the lines, the body
// is dead before the pulse, and the pulse lays no push on it (MEASURED Dec 11, 2026: the scout's first hit,
// step 22, `kind: 'status'`, no push; its second, step 31, the trail's, is the case). No number of the game is
// typed here: every one is read from the data, from the state or handed in and read back.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settings } from '../../../src/data/index';
import { STEER_GRID, sharedStatus } from '../../../src/sim/contract/index';
import type { DataId, Enemy, InputBody, SimEvent, Slot, Vec } from '../../../src/sim/contract/index';
import { mutationId, pulsedName } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows } from './helper';
import { LOOP_MS, firstOf, levelTicks, made, put } from './made_loop';
import type { Made } from './made_loop';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 240,000 for a test that rides the real loop). No number of the game.
const FILE_MS = LOOP_MS;
vi.setConfig({ testTimeout: FILE_MS });

/** The plan's word of the behaviour of the body put (the roster's Behaviour): a body of the ground that runs straight at the knight. */
const ROLE = 'Swarmer';
/** The share of the knight's health the made hit asks (the weapons' grid's quarter). */
const QUARTER = 4;
/** The body's place: this share of the view's width before the rider (a quarter of the grid's quarter: the trail the Fire line lays is short, and the body is slower than the knight). */
const NEAR = QUARTER * QUARTER;
/** The share of the trail's hit the body's health is left at on the case's step: the test's own half, no number of the game. */
const HALF = 2;
/** How many of the scout's steps the case is looked for on, at the most: the test's own bound, no number of the game. */
const TRIES = 24;
/** The armoury's weapons, in its order, and the element of each as the build names it. */
const ARMOURY = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const elementOf = (line: string): string => ARMOURY.map((id) => factsOf(id)!.element).find((el) => el.toLowerCase() === line)!;
/** The two lines of the mount, as the build names them, and the ids their shapes and their hits are listed under. */
const STEEL_LINE = elementOf('steel');
const FIRE_LINE = elementOf('fire');
const STEEL = mutationId('steel');
const FIRE = mutationId('fire');
/** The first weapon of the armoury whose element is Fire. */
const FIRE_WEAPON: DataId = ARMOURY.find((id) => factsOf(id)!.element === FIRE_LINE)!;
/** A weapon's first rank, as the plan's check of it has it (its first row). */
const firstRank = (id: DataId) => checkRows(id)[0]!;

/** A hit of the Fire line's trail on the body, in the scout: the step it came on (counted from the first step ridden) and what it took. */
interface Singe { step: number; amount: number }

/** The bed of the case: the two weapons carried with their drops held, the body put, the knight not yet riding. */
function bed(): { m: Made; e: Enemy; end: number } {
  const swarmer = firstOf(ROLE);
  const maw = checkRows('iron_snares').find((r) => r.form === 'evolved')!;
  const first = firstRank(FIRE_WEAPON);
  const m = made(swarmer.level, null);
  const { state, ctx } = m.sim;
  const end = levelTicks(swarmer.level);
  m.sim.step([]);
  // The knight takes up the two on this tick: the Maw and the Fire weapon, the drops of each held past the level's end (frame.ts, cycle, reads slot.own.nextAt).
  const slots: Slot[] = [
    { item: 'iron_snares', rank: maw.rank, form: maw.form, since: state.clock.tick, own: {} },
    { item: FIRE_WEAPON, rank: first.rank, form: first.form, since: state.clock.tick, own: {} },
  ];
  for (const slot of slots) slot.own['nextAt'] = state.clock.tick + end;
  state.build.weapons = slots;
  m.modules.weapons.rebuild(state, ctx);
  if (state.build.mutation[STEEL_LINE] !== (settings.mutation_stage_share.value as number[]).length) throw new Error('the Steel line is not at its last stage');
  if (!((state.build.mutation[FIRE_LINE] ?? 0) > 0)) throw new Error('the Fire line does not stand');
  const e = put(m, swarmer.body, { x: state.rider.pos.x + (state.rider.dir.x * state.view.w) / NEAR, y: state.rider.pos.y }, state.rider.maxHp);
  return { m, e, end };
}

/** One step of the ride: the knight safe and whole, riding straight away from where the body was put by one steering input on the first step. */
function ride(m: Made, away: number, first: boolean, end: number): SimEvent[] {
  const { state } = m.sim;
  state.rider.hp = state.rider.maxHp;
  state.rider.safetyUntil = state.clock.tick + end;
  const inputs: InputBody[] = first ? [{ type: 'steer', x: away * STEER_GRID, y: 0 }] : [];
  return m.sim.step(inputs).events;
}

let scouted: Singe[] | undefined;
/** THE SCOUT: the steps on which the Fire line's trail hits the body whose health is made whole before every step, the first `TRIES` of them. */
function scout(): Singe[] {
  if (scouted !== undefined) return scouted;
  const { m, e, end } = bed();
  const away = -m.sim.state.rider.dir.x;
  const out: Singe[] = [];
  // The loop's bound: the level's own length in ticks.
  for (let step = 1; step <= end && out.length < TRIES && !e.gone; step++) {
    e.hp = e.maxHp;
    for (const event of ride(m, away, step === 1, end)) {
      if (event.type === 'enemyHit' && event.id === e.id && event.weapon === FIRE) out.push({ step, amount: event.amount });
    }
  }
  return (scouted = out);
}

interface Case {
  /** The scout's hit the case stands on, and the health the body was left before the step. */
  singe: Singe; left: number;
  /** The pulse's tick. */
  tick: number;
  /** The body: its id, whether it stood in the list, not gone, as the step began; whether it is in the list, and gone, as the step ends. */
  body: number; stoodBefore: boolean; listedAfter: boolean; gone: boolean;
  /** The body's place and size as the step ends, and the push that stands on it; null where the pulse laid none. */
  at: Vec; radius: number; asked: Vec | null;
  /** The knight's place on the pulse's tick. */
  knight: Vec;
  /** Whether the Steel line listed its pulse (the circle) on this tick. */
  pulse: boolean;
  /** The capsule the line listed for the body on the pulse's tick, or null; and how many capsules the line listed. */
  capsule: { x0: number; y0: number; x1: number; y1: number; r: number; from: number; until: number } | null; capsules: number;
  /** THE NARROW READING (the witness as it stood before row O2606): the capsules of this tick whose body is in the list as the tick ends. */
  ownedAtEnd: number;
  /** The step's `enemyKilled` of the body: the weapon it names; null where the body was not killed on this tick. And the weapons that hit it on this tick. */
  killedBy: DataId | null; hitBy: (DataId | null)[];
  /** The tick after: the body's place, whether it is in the list, and the capsules the Steel line lists then. */
  after: { at: Vec; listed: boolean; capsules: number };
}

/** The case on one of the scout's hits; null where the pulse laid no push on the body on that step. */
function caseOn(singe: Singe): Case | null {
  const { m, e, end } = bed();
  const { state, ctx } = m.sim;
  const away = -state.rider.dir.x;
  for (let step = 1; step < singe.step; step++) {
    e.hp = e.maxHp;
    ride(m, away, step === 1, end);
  }
  if (e.gone) return null;
  const stoodBefore = state.enemies.includes(e) && !e.gone;
  // The made hit is one that takes his health (the grid's): the safety is ended by the test's hand.
  const left = singe.amount / HALF;
  e.hp = left;
  state.rider.hp = state.rider.maxHp;
  state.rider.safetyUntil = Math.min(state.rider.safetyUntil, state.clock.tick);
  m.modules.rider.hurt(state, ctx, { class: 'Graze', raw: state.rider.maxHp / QUARTER, attack: 'made', from: -1, contact: false });
  state.rider.hp = state.rider.maxHp;
  const events = m.sim.step(singe.step === 1 ? [{ type: 'steer', x: away * STEER_GRID, y: 0 }] : []).events;
  const tick = state.clock.tick;
  const asked = sharedStatus(e).push;
  if (asked === undefined || asked.tick !== tick) return null;
  const mine = state.shapes.filter((w) => w.weapon === STEEL);
  const listed = mine.filter((w) => w.shape.kind === 'capsule');
  const ids = (state.build.own['shapeIds'] ?? {}) as Record<string, number>;
  const shapeOf = (id: number) => {
    const at = ids[`${STEEL}|${pulsedName(tick, id)}`];
    return at === undefined ? undefined : listed.find((w) => w.id === at);
  };
  const own = shapeOf(e.id);
  const killed = events.find((event) => event.type === 'enemyKilled' && event.id === e.id);
  const out: Case = {
    singe, left, tick, body: e.id, stoodBefore, listedAfter: state.enemies.includes(e), gone: e.gone,
    at: { x: e.pos.x, y: e.pos.y }, radius: e.radius, asked: { x: asked.x, y: asked.y },
    knight: { x: state.rider.pos.x, y: state.rider.pos.y },
    pulse: mine.some((w) => w.shape.kind === 'circle' && w.from === tick),
    capsule: own !== undefined && own.shape.kind === 'capsule' ? { x0: own.shape.x0, y0: own.shape.y0, x1: own.shape.x1, y1: own.shape.y1, r: own.shape.r, from: own.from, until: own.until } : null,
    capsules: listed.length,
    ownedAtEnd: state.enemies.filter((b) => shapeOf(b.id) !== undefined).length,
    killedBy: killed !== undefined && killed.type === 'enemyKilled' ? killed.weapon : null,
    hitBy: events.flatMap((event) => (event.type === 'enemyHit' && event.id === e.id ? [event.weapon] : [])),
    after: { at: { x: 0, y: 0 }, listed: false, capsules: 0 },
  };
  ride(m, away, false, end);
  out.after = { at: { x: e.pos.x, y: e.pos.y }, listed: state.enemies.includes(e), capsules: state.shapes.filter((w) => w.weapon === STEEL && w.shape.kind === 'capsule').length };
  return out;
}

let found: Case | undefined;
/** The first of the scout's hits on which the pulse lays a push on the body. */
function theCase(): Case {
  if (found !== undefined) return found;
  const singes = scout();
  if (singes.length === 0) throw new Error('the Fire line\'s trail never hit the body of the case');
  // The loop's bound: the scout's own list, `TRIES` at the most.
  for (const singe of singes) {
    const c = caseOn(singe);
    if (c !== null) return (found = c);
  }
  throw new Error(`the pulse laid no push on the body on any of the ${singes.length} steps the Fire line's trail hit it on`);
}

describe('R114 on the real loop, a made case: a body the Steel pulse pushed is dead on the pulse\'s own tick', () => {
  it('the case is what is asked: the body stood in the list as the step began, the pulse laid a push on it, and the Fire line, after the Steel line in the same step, took all its health', () => {
    const c = theCase();
    console.log(`R114, the fallen, made: the scout's hit ${JSON.stringify(c.singe)}, the body left ${c.left}; tick ${c.tick}, body ${c.body}; hit by ${JSON.stringify(c.hitBy)}, killed by ${c.killedBy}; capsules ${c.capsules}, of a body in the list as the tick ends ${c.ownedAtEnd}`);
    expect(c.stoodBefore).toBe(true);
    expect(c.pulse).toBe(true);
    expect(Math.hypot(c.asked!.x, c.asked!.y)).toBeGreaterThan(0);
    expect(c.left).toBeGreaterThan(0);
    expect(c.hitBy).toEqual([FIRE]);
    expect(c.killedBy).toBe(FIRE);
  });

  it('its owner takes the dead body off the list as that tick ends, and moves it no more: the push it never took up still stands on it', () => {
    const c = theCase();
    expect(c.gone).toBe(true);
    expect(c.listedAfter).toBe(false);
    expect(c.after.listed).toBe(false);
    expect(c.after.at).toEqual(c.at);
  });

  it('THE CAPSULE IS LISTED ALL THE SAME, and it is the dead body\'s own: from the knight\'s place, as wide as the body, on the pulse\'s tick alone', () => {
    const c = theCase();
    expect(c.capsule).not.toBeNull();
    expect(c.capsules).toBe(1);
    expect({ x: c.capsule!.x0, y: c.capsule!.y0 }).toEqual(c.knight);
    expect(c.capsule!.r).toBe(c.radius);
    expect(c.capsule!.from).toBe(c.tick);
    expect(c.capsule!.until).toBe(c.tick);
    expect(c.after.capsules).toBe(0);
  });

  it('RED CONTROL, the narrow reading: asked of the list as the tick ends alone, the capsule is no body\'s (the stray of row O2832)', () => {
    const c = theCase();
    expect(c.ownedAtEnd).toBe(0);
    expect(c.capsules - c.ownedAtEnd).toBe(1);
  });
});
