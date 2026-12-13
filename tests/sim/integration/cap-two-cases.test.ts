// Row O3521 (the keeper's PICK 1972, Dec 12, 2026): two made cases of the device's ordinary cap, on the
// upright phone's row. The riders' table of the third cut read the director's own count over that cap on a
// step with no body of an event alive (STATED by the riders builder; his ride of that level comes first and
// this file replaces none of it). Two ways such a count can stand were READ on 53fd4b19 and are made here,
// each alone, with the real modules they speak of and a stub for every other:
//
// (a) A CHILD. The enemies hold a child to the event's cap while any body of an event stands
//     (src/sim/enemies/index.ts, birthRoom, the PICK said there), and bear it in the waves' form (childForm).
//     When the event's last body is gone the child stays.
// (b) A HELPER. A boss and a lord bear their helpers through the enemies' door with the form 'helper'
//     (src/sim/boss/index.ts, the call of `enemies.spawn`; src/sim/boss/lords/frame.ts, the same); the door
//     gives every body the owner 'enemies' and reads no cap, so a helper stands among the bodies the
//     director counts (src/sim/director/index.ts, bodies: owner 'enemies', not gone, no part).
//
// The rules the clauses are read from (kit/addenda/017-the-bodies-a-cap-counts.md): rule 1, "A device's cap,
// ordinary or during an event, is of the bodies the director lays"; rule 3, "The helpers a boss or a lord
// calls are held by their own caps ... and not by the device's row"; rule 4, "M6 is read of the director's
// count". kit/07-QUALITY-BAR.md, M6: "the count of enemies alive never passes the cap of the row the window
// takes, ordinary or event". No state says an event is on: this file reads it as the riders' table does
// (bots/levels-ride.ts, aliveCount: "an event is on while a body of the form `event` lives"), and takes the
// count from the same reading, `director`: the count the table judges.
//
// A clause that holds is the rule as built. A clause that FAILS says the build stands otherwise than the
// rule as it is read here; whether that is a fault, and whose, is not this file's to say (the keeper names
// the owner; the lead and the manager rule). No line of src/ is moved by this file. The clauses of (b) that
// read rules 1 and 3 as "a helper takes no place of the device's row" are this file's reading, and are
// marked READING where they stand: a ruling that a helper does take one turns each by one line.
//
// No number of the game is typed: the cap is the row's, read by its name; every other count is a count of
// this file's own bodies, a card's measure by its name, or a length of the test's own patience.
import { describe, expect, it } from 'vitest';
import { firstRideStart, makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { CapRowName, DataId, Enemy, SimCtx, SimData, State, Vec } from '../../../src/sim/contract/index';
import { createSim } from '../../../src/sim/loop/index';
import { director, minutePlan } from '../../../src/sim/director/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { keysOf } from '../../../src/sim/enemies/hand';
import { enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { aliveCount } from '../../../bots/levels-ride';

/** The row of the riders' table: the upright phone's. */
const ROW: CapRowName = 'phone';
/** A seed of a test: any whole number, no number of the game. */
const SEED = 1;
/** The helpers of a made case: a count of this file's own bodies. */
const HELPERS = 3;
/** The limit of a test of this file, in ms: the runner's patience, no number of the game. */
const LIMIT_MS = 240_000;
const S_PER_MIN = 60;
const TAU = 2 * Math.PI;

const RAISE = 'Raise, Summoner';
const HEXER = { land: 'LA2', name: 'Coven Hexer' };

/** The count the riders' table judges: the director's (bots/levels-ride.ts, aliveCount). */
const laid = (state: State): number => aliveCount(state).director;
/** True while a body of an event lives, as the table reads it. */
const eventOn = (state: State): boolean => aliveCount(state).kind === 'event';
/** The bodies the director counts, read here a second way (src/sim/director/index.ts, bodies). */
const counted = (state: State): Enemy[] => state.enemies.filter((e) => e.owner === 'enemies' && !e.gone && e.form !== 'part');

/** The body the waves of the first Ride send first: the stuff a made field is filled with. */
function waveBody(data: SimData, state: State): DataId {
  return minutePlan(data, data.level(state.meta.start.level), 0).slots[0]!.body;
}

/** The rings a made field's places lie on, and how far in the innermost lies: this file's own lay, no measure of the game. */
const RINGS = 4;
const INMOST = 1 / 2;

/** `n` places round the rider, inside the view: a made field's, no place of the game's. */
function places(state: State, n: number, turn = 0): Vec[] {
  const r = Math.min(state.view.w, state.view.h) / 2;
  return Array.from({ length: n }, (_, k) => {
    const a = turn + (k * TAU) / n;
    const d = r * (1 - ((k % RINGS) / RINGS) * INMOST);
    return { x: state.rider.pos.x + d * Math.cos(a), y: state.rider.pos.y + d * Math.sin(a) };
  });
}

/** Bear `n` bodies by the enemies' door, as a caller of it does. */
function bear(state: State, ctx: SimCtx, body: DataId, form: Enemy['form'], n: number, turn = 0): Enemy[] {
  return places(state, n, turn).map((pos) => enemies.spawn(state, ctx, { body, form, pos, hpMult: 1, hp: null, slot: -1 }));
}

describe('the row is the plan\'s, read by its name', () => {
  it('the ordinary cap of the row is the setting cap_<row>, and the event\'s is over it', () => {
    const f = makeFixture({ capRow: ROW, modules: { enemies } });
    expect(f.state.meta.capRow.ordinary).toBe(f.data.number(`cap_${ROW}`));
    expect(f.state.meta.capRow.event).toBe(f.data.number(`cap_event_${ROW}`));
    expect(f.state.meta.capRow.event).toBeGreaterThan(f.state.meta.capRow.ordinary);
  });
});

// ---------------------------------------------------------------------------------------------------------
// (a) A child of an event's time that outlives the event's last body.
//
// The plan gives no line for it; the lead's PICK (mp236, Dec 12, 2026, 11:26 PM MT), "AS BUILT STANDS":
// "(a) No body is taken off the field at the end of an event; the count falls by the knights kills alone.
// (b) With no event body alive nothing new is laid over the ordinary cap: no arrival of the director and no
// child of a cast, save a birth promised under a shown warning while the event stood (BUILD-47 (b): no
// warning is shown for a body that is not born). (c) The count never passes the events cap." The clauses
// below are that PICK's, on a made field; the arrivals of the director are the director's own to hold.
// ---------------------------------------------------------------------------------------------------------

/** A made field of the enemies alone: the caster with the rider in its Raise's band, and the waves' bodies round it up to the ordinary cap. */
function fieldOfCaster() {
  const f = makeFixture({ capRow: ROW, modules: { enemies } });
  const { state, ctx, data } = f;
  const cap = state.meta.capRow.ordinary;
  /** Step `n` ticks of the enemies' two steps; stops at the first tick `each` answers true, and says so. */
  const step = (n: number, each?: () => boolean): boolean => {
    for (let i = 0; i < n; i++) {
      state.clock.tick += 1;
      enemies.move(state, ctx);
      enemies.cleanUp(state, ctx);
      ctx.takeEvents();
      if (each?.()) return true;
    }
    return false;
  };
  const mid = (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) / 2;
  const caster = enemies.spawn(state, ctx, { body: bodyId(data, HEXER.land, HEXER.name), form: 'regular', pos: { x: state.rider.pos.x - mid, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
  bear(state, ctx, waveBody(data, state), 'regular', cap - 1);
  return {
    state, ctx, data, cap, caster, step,
    childrenOf: (): Enemy[] => state.enemies.filter((o) => !o.gone && o.ai['parent'] === caster.id),
    /** The longest a Summoner that may cast walks before it does: its arrival and one cooldown, twice over. */
    patience: (1 + 1) * (ctx.ticks(data.number('arrival_grace_s')) + ctx.ticks(num(RAISE, 'cooldown_s'))),
    tells: (): boolean => keysOf(caster).st === 'tell',
    /** The ticks from a tell's first to the births. */
    tell: ctx.ticks(num(RAISE, 'tell_s')),
    /** One body of an event comes to stand: the field is the event's. */
    guest: (): Enemy => bear(state, ctx, waveBody(data, state), 'event', 1, TAU / 3)[0]!,
    /** A body goes, as one killed leaves the count. */
    goes: (e: Enemy): void => {
      enemies.remove(state, ctx, e.id, 'silent');
      step(1);
    },
  };
}

interface ChildRide {
  cap: number;
  eventCap: number;
  /** Before any event body: the count of the made field, the caster among it. */
  atCap: number;
  /** With no event body on the field: whether the caster began a cast in its patience, and its children then. */
  beganWithout: boolean;
  bornWithout: number;
  /** With one event body standing: whether it began, the children born, their forms, the highest count. */
  beganWith: boolean;
  bornWith: number;
  forms: string[];
  most: number;
  /** After that body is gone: whether an event body lives, the count by both readings, the children alive. */
  eventAfter: boolean;
  laidAfter: number;
  countedAfter: number;
  childrenAfter: number;
  /** And then, with no event body alive: whether the caster began a cast in its patience, the children at its end. */
  beganAfter: boolean;
  childrenAtEnd: number;
  laidAtEnd: number;
}

let childRide: ChildRide | null = null;

/** The one made ride of the child, made once and read by each clause. */
function rideOfChild(): ChildRide {
  if (childRide) return childRide;
  const f = fieldOfCaster();
  const { state } = f;
  const atCap = laid(state);
  const beganWithout = f.step(f.patience, f.tells);
  const bornWithout = f.childrenOf().length;
  const guest = f.guest();
  let most = laid(state);
  const high = (): boolean => {
    most = Math.max(most, laid(state));
    return false;
  };
  const beganWith = f.step(f.patience, () => high() || f.tells());
  f.step(f.tell, high);
  const born = f.childrenOf();
  f.goes(guest);
  const after = { eventAfter: eventOn(state), laidAfter: laid(state), countedAfter: counted(state).length, childrenAfter: f.childrenOf().length };
  const beganAfter = f.step(f.patience, () => high() || f.tells());
  childRide = {
    cap: f.cap, eventCap: state.meta.capRow.event, atCap, beganWithout, bornWithout,
    beganWith, bornWith: born.length, forms: [...new Set(born.map((c) => c.form))], most,
    ...after, beganAfter, childrenAtEnd: f.childrenOf().length, laidAtEnd: laid(state),
  };
  return childRide;
}

describe('(a) a child born while an event\'s body stood, after that body is gone (the lead\'s mp236)', () => {
  it('the made field stands at the ordinary cap, and with no event body the caster casts nothing in its patience', { timeout: LIMIT_MS }, () => {
    const r = rideOfChild();
    expect(r.atCap).toBe(r.cap);
    expect(r.beganWithout).toBe(false);
    expect(r.bornWithout).toBe(0);
  });

  it('with one event body standing the caster casts, and its children are born over the ordinary cap', { timeout: LIMIT_MS }, () => {
    const r = rideOfChild();
    expect(r.beganWith).toBe(true);
    expect(r.bornWith).toBeGreaterThan(0);
  });

  it('the child is no helper: it is born in the waves\' form, and addendum 017 rule 3 says nothing of it', { timeout: LIMIT_MS }, () => {
    expect(rideOfChild().forms).toEqual(['regular']);
  });

  it('(a) no body is taken off when the event\'s last body is gone: with no event body alive the director\'s count stands over the ordinary cap by the children alone', { timeout: LIMIT_MS }, () => {
    const r = rideOfChild();
    expect(r.eventAfter).toBe(false);
    expect(r.childrenAfter).toBe(r.bornWith);
    expect(r.laidAfter).toBe(r.cap + r.bornWith);
    // The two readings of the count agree on the made field: the riders' and the director's filter.
    expect(r.countedAfter).toBe(r.laidAfter);
  });

  it('(b) with no event body alive nothing new is laid over the ordinary cap: the caster casts nothing more in its patience', { timeout: LIMIT_MS }, () => {
    const r = rideOfChild();
    expect(r.beganAfter).toBe(false);
    expect(r.childrenAtEnd).toBe(r.bornWith);
    expect(r.laidAtEnd).toBe(r.laidAfter);
  });

  it('(c) the count never passes the event\'s cap', { timeout: LIMIT_MS }, () => {
    const r = rideOfChild();
    expect(r.most).toBeGreaterThan(r.cap);
    expect(r.most).toBeLessThanOrEqual(r.eventCap);
  });

  it('(b), the saving: a birth promised under a shown warning while the event stood is born after the event\'s last body is gone, the count told the count born (BUILD-47 (b))', { timeout: LIMIT_MS }, () => {
    const f = fieldOfCaster();
    const guest = f.guest();
    expect(f.step(f.patience, f.tells)).toBe(true);
    // The contract's word for the births a cast has promised and not yet borne (EnemiesModule.promisedBirths).
    const told = enemies.promisedBirths?.(f.state) ?? 0;
    expect(told).toBeGreaterThan(0);
    expect(f.childrenOf()).toEqual([]);
    f.goes(guest);
    expect(eventOn(f.state)).toBe(false);
    f.step(f.tell);
    expect(f.childrenOf().length).toBe(told);
    expect(laid(f.state)).toBe(f.cap + told);
  });
});

// ---------------------------------------------------------------------------------------------------------
// (b) The helpers of a boss or a lord, born by the enemies' door.
// ---------------------------------------------------------------------------------------------------------

describe('(b) the helpers of a fight, born by the enemies\' door, beside a field at the ordinary cap', () => {
  it('the door bears each helper on a field at the ordinary cap: the device\'s row does not hold it (addendum 017 rule 3)', { timeout: LIMIT_MS }, () => {
    const f = makeFixture({ capRow: ROW, modules: { enemies } });
    const cap = f.state.meta.capRow.ordinary;
    const body = waveBody(f.data, f.state);
    bear(f.state, f.ctx, body, 'regular', cap);
    expect(laid(f.state)).toBe(cap);
    const helpers = bear(f.state, f.ctx, body, 'helper', HELPERS, TAU / 3);
    expect(helpers.map((h) => ({ form: h.form, owner: h.owner, gone: h.gone }))).toEqual(Array.from({ length: HELPERS }, () => ({ form: 'helper', owner: 'enemies', gone: false })));
    expect(eventOn(f.state)).toBe(false);
  });

  // READING (rules 1, 3 and 4 together): the count M6 is judged by is of the bodies the director lays, and a
  // helper is held by its own cap, so the helpers are not in it.
  it('the count the row is judged by holds no helper: with the helpers alone over it and no event body alive, it does not stand over the ordinary cap (rules 1, 3 and 4)', { timeout: LIMIT_MS }, () => {
    const f = makeFixture({ capRow: ROW, modules: { enemies } });
    const cap = f.state.meta.capRow.ordinary;
    const body = waveBody(f.data, f.state);
    bear(f.state, f.ctx, body, 'regular', cap);
    bear(f.state, f.ctx, body, 'helper', HELPERS, TAU / 3);
    expect(eventOn(f.state)).toBe(false);
    expect(laid(f.state)).toBeLessThanOrEqual(cap);
  });

  /** A made field under the real director: `regulars` of the waves' form and `helpers`, then one minute of the waves. */
  function wavesBeside(regulars: number, helpers: number): { cap: number; born: number; stopped: number; most: number } {
    const sim = createSim(firstRideStart(), SEED, ROW, { ...stubModules(), enemies, director });
    const { state, ctx, data } = sim;
    const cap = state.meta.capRow.ordinary;
    const body = waveBody(data, state);
    const made = new Set([...bear(state, ctx, body, 'regular', regulars), ...bear(state, ctx, body, 'helper', helpers, TAU / 3)].map((e) => e.id));
    let most = 0;
    for (let i = ctx.ticks(S_PER_MIN); i > 0; i--) {
      sim.step();
      most = Math.max(most, state.enemies.filter((e) => !e.gone && e.form === 'regular').length);
    }
    const born = state.enemies.filter((e) => e.form === 'regular' && !made.has(e.id)).length;
    return { cap, born, stopped: state.director.unspawned, most };
  }

  it('the made minute is no empty one: with the field the helpers\' count short of the cap and no helper, the waves send into the room', { timeout: LIMIT_MS }, () => {
    const cap = makeFixture({ capRow: ROW, modules: { enemies } }).state.meta.capRow.ordinary;
    const r = wavesBeside(cap - HELPERS, 0);
    expect(r.born).toBeGreaterThan(0);
    expect(r.most).toBeLessThanOrEqual(r.cap);
  });

  it('at the cap with the waves\' bodies alone the director sends none and counts what it stopped', { timeout: LIMIT_MS }, () => {
    const cap = makeFixture({ capRow: ROW, modules: { enemies } }).state.meta.capRow.ordinary;
    const r = wavesBeside(cap, 0);
    expect(r.born).toBe(0);
    expect(r.stopped).toBeGreaterThan(0);
  });

  // READING (rules 1 and 3 together): the room of the device's row is the director's bodies', so the waves
  // fill it beside the helpers.
  it('the helpers take no place of the device\'s row: with the waves\' bodies the helpers\' count short of the cap and the helpers standing, the waves send into the room (rules 1 and 3)', { timeout: LIMIT_MS }, () => {
    const cap = makeFixture({ capRow: ROW, modules: { enemies } }).state.meta.capRow.ordinary;
    const r = wavesBeside(cap - HELPERS, HELPERS);
    expect(r.born).toBeGreaterThan(0);
    expect(r.most).toBeLessThanOrEqual(r.cap);
  });
});
