// THE GARGOYLE HOUND'S CUT-IN, AND AN ELITE HOUND, ARE MET INSIDE THE FIRST TEN MINUTES OF A NEW SAVE'S FIRST
// RIDE: A MEASURE AND NO LOOK (row O443 of work/OWED.md, one of the two open rows whose place in the first
// ten minutes of level 1 stood UNKNOWN; the keeper's mail of Dec 10, 2026, 8:08 PM MT: "does the same ride
// bring a Hound's Cut-in (and an elite Hound) inside the first ten minutes?").
//
// THE ROW'S THING: "the Hound's cut-in is told by its crouch alone", "no mark on the ground belongs to it",
// and of the ride its finder looked at, "no elite Hound came".
// THE RIDE, THE RIDER THAT LIVES AND THE TEN MINUTES: new-save-ride.ts beside this file, with their PICKs: the
// plan's rider of no upgrades, not kept alive, on the start of a first Ride of a new save; ten minutes are the
// first level's own length in the data, on the world's tick.
// Held, one clause a test, on each seed:
//   the rider is the plan's own and the save a new one: his start is the fixture's start of a first Ride;
//   the data: the catalogue holds one body of the name the row gives, a regular of the role whose card the
//     Cut-in is;
//   the rider lives: no end of the run inside the ten minutes;
//   a Hound's Cut-in is met: inside the ten minutes a Hound that is no elite begins the wind-up of the Cut-in;
//   it is told by the body alone (game-plan/ENEMIES-behaviours.md l.130, "No ground mark for a regular"): on
//     no step of such a wind-up does the Hound own a shape on the ground. (The rule itself, on every Cut-in of
//     four rides kept alive, is tests/sim/integration/cut-in-ride.test.ts's; this file says that the new
//     save's own ride meets it so.)
//   an elite Hound is met: inside the ten minutes an elite of that body arrives (the event eliteArrived), and
//     it begins an attack of its own before the ten minutes are out.
// PRINTED AND NOT JUDGED: every card an elite Hound played, with the kinds of mark its shapes bore; how many
// wind-ups there were, by the body's form.
// NOT HELD: anything painted (the crouch itself, how small the difference is at true size: the bodies'
// builder's picture and the play review's to judge, by the row's own words); a page; a window of the game; a
// player's own clock over his hands; any other seed.
// No number of the game is typed: the body is found in the data's catalogue by the name the row gives it, the
// card by its data id; every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { catalogue, enemyAttack } from '../../../src/data/index';
import { READ_MS, RIDE_MS, SEEDS, START, TEN_MINUTES, planRiderStart, rideTenMinutes, when } from './new-save-ride';
import type { NewSaveRide } from './new-save-ride';

/** The row of the list measured here. */
const ROW = 'O443';
/** The body, by the name the row gives it: found in the data's catalogue by this word. */
const HOUND = 'Gargoyle Hound';
/** The catalogue's column of a body's name as a player reads it, and of its kind and role. */
const SHOWN = 'Shown name';
const KIND = 'Kind and role';
/** The role's word of the plan (game-plan/ENEMIES-behaviours.md l.123) and the card, by its data id (l.127). */
const FLANKER = 'Pack Flanker';
const CUT = 'Cut-in, Pack Flanker';
/** The forms of a body that is an elite (the contract's EnemyForm). */
const ELITE = 'elite';
/** The states of an act: the wind-up, and the one in which a body plays no card. */
const TELL = 'tell';
const MOVE = 'move';
/** Counts of the test, no number of the game. */
const NONE = 0;

/** The data ids of the bodies the catalogue shows by a name. */
function bodiesNamed(name: string): { id: string; kind: string }[] {
  return Object.values(catalogue).flatMap((group) => group.order
    .filter((id) => group.items[id]?.[SHOWN]?.raw === name)
    .map((id) => ({ id, kind: String(group.items[id]?.[KIND]?.raw) })));
}

interface At { tick: number; gate: number }
/** What a ride met of the Hound. */
interface Met {
  ride: NewSaveRide;
  /** The first step a Hound of each form stood on the field. */
  came: Record<string, At>;
  /** The wind-ups of the Cut-in begun by Hounds, by the body's form: how many, and the first. */
  cuts: Record<string, { count: number; first: At }>;
  /** The steps of a wind-up of the Cut-in of a Hound that is no elite, and those on which it owned a shape on the ground. */
  tellSteps: number;
  tellLaid: string[];
  /** The elites of that body that arrived. */
  elites: (At & { id: number; slot: number })[];
  /** Every card an elite Hound played: its first step, and the kinds of mark its shapes bore while it played it. */
  eliteActs: Record<string, At & { marks: string[] }>;
}

function ride(seed: number, body: string): Met {
  const met: Met = { ride: null as unknown as NewSaveRide, came: {}, cuts: {}, tellSteps: NONE, tellLaid: [], elites: [], eliteActs: {} };
  /** The wind-ups seen, by the body and the tick its act began. */
  const begun = new Set<string>();
  met.ride = rideTenMinutes(seed, (state, events, worldTick) => {
    const at: At = { tick: state.clock.tick, gate: state.run.gateTick };
    for (const e of events) if (e.type === 'eliteArrived' && e.body === body) met.elites.push({ ...at, id: e.id, slot: e.slot });
    if (!worldTick) return;
    for (const e of state.enemies) {
      if (e.gone || e.body !== body) continue;
      met.came[e.form] ??= at;
      const act = e.act;
      if (act === undefined || act.state === MOVE) continue;
      const laid = state.hazards.filter((h) => h.ownerId === e.id);
      if (e.form === ELITE) {
        const seen = (met.eliteActs[`${act.card}, ${act.state}`] ??= { ...at, marks: [] });
        for (const h of laid) if (!seen.marks.includes(String(h.mark?.kind))) seen.marks.push(String(h.mark?.kind));
      }
      if (act.card !== CUT || act.state !== TELL) continue;
      const key = `${e.id} ${act.since}`;
      if (!begun.has(key)) {
        begun.add(key);
        const sum = (met.cuts[e.form] ??= { count: NONE, first: at });
        sum.count += 1;
      }
      if (e.form === ELITE) continue;
      met.tellSteps += 1;
      if (laid.length > NONE && met.tellLaid.length === NONE) met.tellLaid.push(`the body ${e.id} (${e.form}) owns ${laid.length} shapes on the tick ${at.tick} of its wind-up: ${laid.map((h) => `${String(h.card)} ${h.phase} ${String(h.mark?.kind)}`).join('; ')}`);
    }
  });
  return met;
}

describe(`the Gargoyle Hound's Cut-in and an elite Hound inside the first ten minutes of a new save's first ride (row ${ROW})`, () => {
  const named = bodiesNamed(HOUND);
  const body = named[NONE]?.id ?? '';

  it('the rider is the plan\'s own and the save a new one: the plan\'s rider of no upgrades starts the first level with the very start of a first Ride on a new save, not kept alive', () => {
    expect(planRiderStart()).toEqual(START);
    expect(START.firstRun).toBe(true);
    expect(START.keptAlive).toBeUndefined();
    expect(START.permanentRanks).toEqual({});
  }, READ_MS);

  it('the data: the catalogue holds one body of the name the row gives, a regular of the role whose card the Cut-in is', () => {
    expect(named.length).toBe([HOUND].length);
    expect(named[NONE]!.kind).toContain(FLANKER);
    expect(enemyAttack(CUT)).toBeDefined();
    expect(CUT).toContain(FLANKER);
    console.log(`ROW ${ROW}, THE DATA: the catalogue shows "${HOUND}" for the body ${body} (${named[NONE]!.kind}); the card "${CUT}" is a card of the data.`);
  }, READ_MS);

  describe.each(SEEDS.map((seed) => ({ seed })))('the ride of the seed $seed', ({ seed }) => {
    let met: Met;

    beforeAll(() => {
      met = ride(seed, body);
      const forms = Object.entries(met.came).map(([form, at]) => `${form} on ${when(at)}`).join('; ');
      const cuts = Object.entries(met.cuts).map(([form, c]) => `${form}: ${c.count}, the first on ${when(c.first)}`).join('; ');
      const elites = met.elites.map((e) => `the slot ${e.slot} on ${when(e)}`).join('; ');
      const acts = Object.entries(met.eliteActs).map(([act, a]) => `"${act}" first on the world's tick ${a.tick}, marks of its shapes: ${a.marks.join(', ') || 'no shape'}`).join('; ');
      console.log(
        `ROW ${ROW}, MEASURED, seed ${seed}: the plan's rider of no upgrades on a new save, not kept alive, rode ${met.ride.steps} steps to ${when(met.ride)}; the run's end by then: ${met.ride.end ?? 'none, he rides on'}; his health ${met.ride.hp} of ${met.ride.maxHp}. ` +
        `THE ${HOUND.toUpperCase()} FIRST STOOD ON THE FIELD, by form: ${forms || 'never'}. WIND-UPS OF "${CUT}" BEGUN, by form: ${cuts || 'none'}. Steps of such a wind-up of a Hound that is no elite: ${met.tellSteps}; with a shape on the ground of its own: ${met.tellLaid.length === NONE ? 'none' : met.tellLaid.join(' | ')}. ` +
        `ELITE HOUNDS ARRIVED: ${elites || 'none'}. WHAT AN ELITE HOUND PLAYED (printed, not judged): ${acts || 'nothing'}.`,
      );
    }, RIDE_MS);

    it('the rider lives: no end of the run inside the ten minutes', () => {
      expect(met.ride.end).toBeNull();
      expect(met.ride.tick).toBe(TEN_MINUTES);
      expect(met.ride.hp).toBeGreaterThan(NONE);
    });

    it('a Hound\'s Cut-in is met: inside the ten minutes a Hound that is no elite begins the wind-up of the Cut-in', () => {
      const plain = Object.entries(met.cuts).filter(([form]) => form !== ELITE);
      expect(plain.length).toBeGreaterThan(NONE);
      for (const [, c] of plain) {
        expect(c.count).toBeGreaterThan(NONE);
        expect(c.first.tick).toBeGreaterThan(NONE);
        expect(c.first.tick).toBeLessThan(TEN_MINUTES);
      }
    });

    it('it is told by the body alone: on no step of such a wind-up does the Hound own a shape on the ground', () => {
      expect(met.tellSteps).toBeGreaterThan(NONE);
      expect(met.tellLaid).toEqual([]);
    });

    it('an elite Hound is met: inside the ten minutes an elite of that body arrives, and it begins an attack of its own before the ten minutes are out', () => {
      expect(met.elites.length).toBeGreaterThan(NONE);
      expect(met.elites[NONE]!.tick).toBeGreaterThan(NONE);
      expect(met.elites[NONE]!.tick).toBeLessThan(TEN_MINUTES);
      expect(met.came[ELITE]).toBeDefined();
      const told = Object.entries(met.eliteActs).filter(([act]) => act.endsWith(`, ${TELL}`));
      expect(told.length).toBeGreaterThan(NONE);
      for (const [, a] of told) expect(a.tick).toBeLessThan(TEN_MINUTES);
    });
  });
});
