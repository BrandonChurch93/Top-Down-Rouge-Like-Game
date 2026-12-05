// R114 ON THE REAL LOOP (the lead's order of Dec 4, 2026, 4:00 PM MT: "on a pulse's tick (the Steel line's
// pulse) the rules list one capsule a pushed body, weapon mutation_steel: x0,y0 the knight's place; x1,y1 the
// body's place after its push; r the body's radius; from = until = that tick"; the lead's mail of Dec 5,
// 2026, 12:41 AM MT: "NEXT: R114, the capsules end on the real loop"). mutation.test.ts keeps the capsule on
// the test's own enemies, which take a push whole; whether the capsule's far end is where the body's OWNER
// puts the body by that push is asked here, of the game as it is played (BALANCE-build.md l.112: "then clip
// displacement along the line away from the source against terrain or arena edges").
//
// THE REAL LOOP (src/sim/loop/) with every real module of the registry. What the test's hand does, and
// nothing else:
//   - the level is the first of the data on which a land's Burrower is met (the roster's Behaviour and its
//     "First met"; the level of burrower_loop.test.ts): Heavy bodies, elites and solid props are on it;
//   - the knight carries the Steel line's weapon alone at the cap of the ranks, evolved, so that the line
//     stands at its third stage from the first tick; he is steered as the integration bed steers its rider,
//     the bed answers his hands and chests, and his health is made whole on every step (the test asks where a
//     pushed body goes, not the rider's life). The bodies that touch him are the game's own: every pulse of
//     the ride is let out by a real hit.
//   - THE PROBE: a body the pulse pushed is watched for the one world tick that follows: every place its
//     owner writes to it is noted (a getter and a setter on its `pos`, which hand on what they are given).
//     The place written while the push still waits on the body (SharedStatus.push; the owner applies it in
//     its next move and clears it) is the body's place after its push. A twin ride without the probe ends in
//     the same state: the probe moves nothing.
// No number of the game is typed here: every one is read from the data or from the ride.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, rosters, settingNumber } from '../../../src/data/index';
import { sharedStatus, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, LevelId, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Modules, WeaponsModule } from '../../../src/sim/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, pulsedName } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 240,000 for a test that rides the real loop; none stands on vitest's own 5,000). The first test that
// asks for them rides the level twice, whole. No number of the game.
const FILE_MS = 480_000;
vi.setConfig({ testTimeout: FILE_MS });

const SEED = BED_SEEDS[0];
/** The line, and the contract's id of what it lists (state.shapes, `mutation_<line>`). */
const LINE = 'steel';
const STEEL = mutationId(LINE);
/** The plan's word of the role whose first level is ridden (ENEMIES-behaviours.md l.460; the roster's Behaviour). */
const ROLE = 'Burrower';

/** The first level of the data on which a Burrower is met: the first land whose roster holds one, at the level its row names. */
function theLevel(): LevelId {
  for (const land of rosters) {
    const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === ROLE);
    const met = body?.fields['First met']?.level;
    if (met !== undefined) return `LA${land.number}.${met}` as LevelId;
  }
  throw new Error(`no roster of the data holds a ${ROLE}`);
}

/** The weapon of the armoury whose element is the line's (mutation.test.ts, weaponOfLine). */
function weaponOfLine(): string {
  const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
  const id = pool.find((w) => factsOf(w)!.element.toLowerCase() === LINE);
  if (id === undefined) throw new Error(`no weapon of the armoury is of the ${LINE} line`);
  return id;
}

/** The real weapons, the run begun with the line's weapon alone, at the cap of the ranks, evolved: the line's last stage. */
function carrying(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      state.build.weapons = [{ item: weaponOfLine(), rank: settingNumber('rank_cap'), form: 'evolved', since: state.clock.tick, own: {} }];
      weapons.rebuild(state, ctx);
    },
  };
}

/** One body one pulse pushed, and what its owner made of the push in its next move. */
interface Shove {
  /** The pulse's tick. */
  tick: number;
  body: number;
  /** The body in words, for a red: its form, its health class, its role. */
  who: string;
  /** The capsule as the rules listed it on the pulse's tick. */
  capsule: { x0: number; y0: number; x1: number; y1: number; r: number; from: number; until: number };
  /** The knight's place, the body's place and its size on the ground, and the push that stood on it, as the pulse's tick ended. */
  knight: Vec; at: Vec; radius: number; asked: Vec;
  /** The body's place as its owner took the push up, and the place its owner wrote by it; null while none was written. */
  stood: Vec | null; put: Vec | null;
  /** Whether the body was gone, and whether the push of the pulse's tick still waited on it, when the next world tick ended. */
  gone: boolean; waits: boolean;
}

interface Ridden {
  level: LevelId;
  shoves: Shove[];
  /** The pulses of the ride (the line's circle), and every capsule the line listed, by tick. */
  pulses: number; capsules: number;
  /** The capsules that are no body's the pulse pushed (none is the rule). */
  stray: number;
  /** How the run ended, and the state's hash at the ride's end. */
  end: string; hash: string;
  threw: string | null;
}

/** Watch every place written to a body until `done` is called: the one written while a push waits is its place after the push. */
function watch(e: Enemy, s: Shove): () => void {
  let pos = e.pos;
  Object.defineProperty(e, 'pos', {
    configurable: true, enumerable: true,
    get: () => pos,
    set: (to: Vec) => {
      if (sharedStatus(e).push !== undefined) {
        s.stood = { x: pos.x, y: pos.y };
        s.put = { x: to.x, y: to.y };
      }
      pos = to;
    },
  });
  return () => { Object.defineProperty(e, 'pos', { configurable: true, enumerable: true, writable: true, value: pos }); };
}

/** Ride the level whole. `probed`: the bodies the pulse pushed are watched (the header); the twin is not. */
function ride(probed: boolean): Ridden {
  const level = theLevel();
  const modules: Modules = { ...buildModules(), weapons: carrying() };
  const row = data.level(level);
  const sim = createSim({ ...start, level, firstRun: false }, SEED, 'computer', modules);
  const state = sim.state;
  const bed = new EveryTickRider(SEED);
  const out: Ridden = { level, shoves: [], pulses: 0, capsules: 0, stray: 0, end: '', hash: '', threw: null };
  // The steps of the gate (a reward's pause is a step and no tick): twice the level's ticks at the most, as the bed.
  const cap = 2 * ticksOf(row.lengthS);
  let open: { e: Enemy; s: Shove; done: () => void }[] = [];
  try {
    for (let steps = 0; steps < cap && state.run.end === null; steps++) {
      state.rider.hp = state.rider.maxHp;
      const before = state.clock.tick;
      sim.step(bed.inputs(state));
      const tick = state.clock.tick;
      if (tick === before) continue;
      // The world tick after a pulse is through: what the owner made of each push.
      for (const { e, s, done } of open) {
        done();
        s.gone = e.gone;
        // A push of a later tick (another weapon's, laid after the owner's move) is not the pulse's.
        s.waits = sharedStatus(e).push?.tick === s.tick;
      }
      open = [];
      const mine = state.shapes.filter((w) => w.weapon === STEEL);
      if (mine.some((w) => w.shape.kind === 'circle' && w.from === tick)) out.pulses += 1;
      const listed = mine.filter((w) => w.shape.kind === 'capsule');
      out.capsules += listed.length;
      // The ids of the shapes that stand, by the weapon's id and the shape's name (frame.ts, writeShapes).
      const ids = (state.build.own['shapeIds'] ?? {}) as Record<string, number>;
      let owned = 0;
      for (const e of state.enemies) {
        const id = ids[`${STEEL}|${pulsedName(tick, e.id)}`];
        const shape = id === undefined ? undefined : listed.find((w) => w.id === id);
        if (shape === undefined || shape.shape.kind !== 'capsule') continue;
        owned += 1;
        const asked = sharedStatus(e).push;
        const c = shape.shape;
        const s: Shove = {
          tick, body: e.id, who: `${e.form} ${e.hpClass} ${e.role}`,
          capsule: { x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1, r: c.r, from: shape.from, until: shape.until },
          knight: { x: state.rider.pos.x, y: state.rider.pos.y }, at: { x: e.pos.x, y: e.pos.y }, radius: e.radius,
          asked: asked === undefined ? { x: 0, y: 0 } : { x: asked.x, y: asked.y },
          stood: null, put: null, gone: e.gone, waits: asked !== undefined,
        };
        out.shoves.push(s);
        open.push({ e, s, done: probed ? watch(e, s) : () => undefined });
      }
      out.stray += listed.length - owned;
    }
  } catch (error) {
    out.threw = (error as Error).stack ?? (error as Error).message;
  }
  for (const { done } of open) done();
  out.end = JSON.stringify(state.run.end);
  out.hash = sim.hash();
  return out;
}

let probedRide: Ridden | undefined;
let twinRide: Ridden | undefined;
const probed = (): Ridden => (probedRide ??= ride(true));
const twin = (): Ridden => (twinRide ??= ride(false));

/** The shoves whose body lived to take its push in the tick after the pulse: its owner wrote it a place by the push. */
const taken = (r: Ridden): Shove[] => r.shoves.filter((s) => s.put !== null && s.stood !== null);
/** How far the owner moved the body by the push, and how far the push asked. */
const went = (s: Shove): number => Math.hypot(s.put!.x - s.stood!.x, s.put!.y - s.stood!.y);
const askedOf = (s: Shove): number => Math.hypot(s.asked.x, s.asked.y);
/** A shove in words, for a red. */
const say = (s: Shove): string => `tick ${s.tick}, body ${s.body} (${s.who})`;

describe('R114 on the real loop: the Steel pulse\'s capsules against the bodies\' real places', () => {
  it('the probe moves nothing: the twin ride without it lists the same capsules and ends in the same state', () => {
    const a = probed();
    const b = twin();
    expect(a.threw).toBeNull();
    expect(b.threw).toBeNull();
    expect(a.shoves.map((s) => [s.tick, s.body, s.capsule])).toEqual(b.shoves.map((s) => [s.tick, s.body, s.capsule]));
    expect(a.end).toBe(b.end);
    expect(a.hash).toBe(b.hash);
  });

  it('the ride has what is asked: pulses let out by real hits, capsules, and bodies their owner moved whole and stopped short', () => {
    const r = probed();
    expect(r.threw).toBeNull();
    expect(r.pulses).toBeGreaterThan(0);
    expect(r.capsules).toBeGreaterThan(0);
    const moved = taken(r);
    expect(moved.filter((s) => s.put!.x === s.stood!.x + s.asked.x && s.put!.y === s.stood!.y + s.asked.y).length).toBeGreaterThan(0);
    expect(moved.filter((s) => went(s) < askedOf(s) && !(s.put!.x === s.stood!.x + s.asked.x && s.put!.y === s.stood!.y + s.asked.y)).length).toBeGreaterThan(0);
  });

  it('each capsule is one pushed body\'s, on the pulse\'s tick alone: from the knight\'s place, as wide as the body, a push of that tick on the body', () => {
    const r = probed();
    expect(r.stray).toBe(0);
    expect(r.capsules).toBe(r.shoves.length);
    const off: string[] = [];
    for (const s of r.shoves) {
      const c = s.capsule;
      if (c.x0 !== s.knight.x || c.y0 !== s.knight.y || c.r !== s.radius || c.from !== s.tick || c.until !== s.tick || askedOf(s) === 0) off.push(say(s));
    }
    expect(off).toEqual([]);
  });

  it('the owner takes the push up in the body\'s next move, from the place the body stood at on the pulse\'s tick', () => {
    const r = probed();
    const off: string[] = [];
    for (const s of r.shoves) {
      // A body that died before its move took none; no place is asked of it.
      if (s.gone && s.put === null) continue;
      if (s.put === null || s.stood === null || s.waits) off.push(`${say(s)}: the push was not taken up`);
      else if (s.stood.x !== s.at.x || s.stood.y !== s.at.y) off.push(`${say(s)}: it stood at ${s.stood.x}, ${s.stood.y}, not at ${s.at.x}, ${s.at.y}`);
    }
    expect(off).toEqual([]);
  });

  it('THE CAPSULE\'S END is the body\'s place after its push: where its owner puts it by that push, whole or stopped short', () => {
    const r = probed();
    const off: string[] = [];
    for (const s of taken(r)) {
      if (s.capsule.x1 !== s.put!.x || s.capsule.y1 !== s.put!.y) {
        off.push(`${say(s)}: the capsule ends ${Math.hypot(s.capsule.x1 - s.put!.x, s.capsule.y1 - s.put!.y)} L from the place; the owner moved the body ${went(s)} L of the ${askedOf(s)} L asked`);
      }
    }
    // The ride's facts, for the report (no assertion).
    const whole = taken(r).filter((s) => s.put!.x === s.stood!.x + s.asked.x && s.put!.y === s.stood!.y + s.asked.y).length;
    const none = taken(r).filter((s) => went(s) === 0).length;
    console.log(`R114, ${r.level}, seed ${SEED}: pulses ${r.pulses}; capsules ${r.capsules}; bodies that took the push ${taken(r).length} (whole ${whole}, stopped short ${taken(r).length - whole}, of them not moved at all ${none}); gone before their move ${r.shoves.filter((s) => s.gone && s.put === null).length}; capsules whose end is not the body's place ${off.length}; the run's end ${r.end}`);
    expect(off).toEqual([]);
  });
});
