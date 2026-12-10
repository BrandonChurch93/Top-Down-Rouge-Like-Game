// THE BED'S LINE OF A FIGHT WITH NO PLACE FOR THE HIERARCH'S STANDARD (the keeper's row O698; the lead's ruling
// of Dec 10, 2026, 3:24 PM MT, his fr8r177: "O698: (b) the bed prints the line; you write it with the owners
// yes (addenda 014 l.27)"; the yes of the bed's owner, 3:29 PM MT, with four bounds).
// kit/addenda/014-the-hierarchs-standard.md, rule 4: "Where no place in the ring passes, no square is laid in
// that fight. ... Such a fight is one line to the manager: the level, the seed and the field"; the row adds
// "the ring's middle beside each".
//
// What is held here:
//  - on the real loop (buildModules, no stub), the Hierarch's own fight on the land's walled level, the knight
//    stood by a corner of the yard until the ring locks: the signature finds no place, and the family
//    (./place.ts) writes one line with the level, the seed, the field and the ring's middle;
//  - the same fight with the knight in the yard's middle: a place is found, and no line is written;
//  - a Warlord's fight of another land: nothing is sought, and no line is written;
//  - the owner's bound (1): the reader writes nothing of the state: the same ride hashes the same with the
//    family looking on every step and with nobody looking;
//  - the owner's bound (2): a ride with no such fight prints, letter for letter, what it printed before;
//  - the bed asks the family of every step of a ride (bed.ts, bedRun) and prints its lines (factLines).
//
// THE READER. The bed's own reader, STANDARD of ./place.ts, reads the contract's word alone, BossFight.standard
// (src/sim/contract/types.ts; the lead's ct73 and the word of the bed's owner, Dec 10, 2026, 4:09 PM MT):
// absent = no such rule, or not sought yet; null = sought and none passes; a place = the standard's place.
// It reaches into no module's bag (the owner's bound (3)). NO FILE OF THE RULES WRITES THAT WORD YET, so on
// the real loop the bed's own reader says nothing and the bed prints no line. Until the boss's module writes
// it, the rides of this file hand the family the signature's own word (src/sim/boss/warlord-la8.ts, squareOwn),
// which is where the place is found and kept; the bed's own reader is held on states that carry the word as
// the contract says it, each a copy the test makes, and against the signature's word where the rules write it.
//
// No number of the game is typed: the yard's walls, the ring, the body and the level's length are the
// state's and the data's.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { BREAK_THE_SQUARE_KEY, squareOwn } from '../../../src/sim/boss/warlord-la8';
import { standardStray, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, Vec } from '../../../src/sim/contract/index';
import { mapShape, walledLevel } from '../../../src/sim/field/maps';
import { buildModules, createSim } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { BED_SEEDS, bedRun, data, factLines, realModules, start } from './bed';
import { rideLimit } from './limits';
import { STANDARD, newPlaceFacts, notePlace, placeLines } from './place';
import type { PlaceFacts, StandardReader } from './place';
import { postLine } from './posts';

// THE TIME LIMIT of every test and every hook of this file: the ride's, RIDE_MS of limits.ts, said once at
// the file's head as limits.test.ts asks of every file of the bed (the lead's rule 1: at least 240,000
// milliseconds for a test that rides the real loop). No number of the game.
rideLimit();

const SEED = BED_SEEDS[0];
/** The land of the Hierarch: where the Warlord's signature seeks a place for its standard. */
const LAND = 8;
/** Another land, whose Warlord has no such rule. */
const OTHER_LAND = 1;
/** Half: the yard's middle, and the share of the level's length a ride may last (tests/sim/boss/warlord-la8-place-ride.test.ts). */
const HALF = 1 / 2;
/** The steps of the short ride of the bed itself: a count of the test, no number of the game. */
const BED_STEPS = 3;
/** The steps a ride goes on after the lock, so that the family looks at the same fight more than once: a count of the test. */
const AFTER = 3;

/** The signature's own word of the fight that stands: undefined where it seeks no place (or not yet), null where none passes. */
const SIGNATURE: StandardReader = (state) => {
  const fight = state.boss;
  if (fight === null || !(BREAK_THE_SQUARE_KEY in fight.own)) return undefined;
  const at = squareOwn(fight).place;
  return at === null ? null : { x: at.x, y: at.y };
};

/** The first level of a land with a Warlord's fight, walled or not as asked, and the fight's place in its row. */
function warlordOf(land: number, walled: boolean): { level: LevelId; fight: number } {
  for (const lv of levels.find((l) => l.number === land)!.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Warlord');
    if (fight >= 0 && walledLevel(lv.level) === walled) return { level: `LA${land}.${lv.level}` as LevelId, fight };
  }
  throw new Error(`land ${land} has no Warlord's fight on a level that is ${walled ? '' : 'not '}walled`);
}

type Ride = {
  facts: PlaceFacts;
  /** The ring's middle at the lock; null where the ring never locked. */
  ring: Vec | null;
  /** The signature's word at the lock. */
  word: Vec | null | undefined;
  /** The steps ridden, and the hash of the state at the end. */
  steps: number;
  hash: string;
  field: string;
};

/**
 * The fight ridden on the real loop from the tick before its warning, the knight stood at `stand` until the
 * ring locks and kept alive, and `AFTER` steps more. `look`: the family looks at the state after every step.
 */
function ride(where: { level: LevelId; fight: number }, stand: (state: State) => Vec, look: boolean): Ride {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const at = stand(state);
  const cap = ticksOf(row.lengthS) * HALF;
  const out: Ride = { facts: newPlaceFacts(), ring: null, word: undefined, steps: 0, hash: '', field: mapShape(state) };
  for (let after = 0; state.run.end === null && out.steps < cap && after < AFTER; ) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    if (before === null || before.stage !== 'fight') state.rider.pos = { x: at.x, y: at.y };
    sim.step([]);
    out.steps += 1;
    if (look) notePlace(out.facts, state, SIGNATURE);
    const fight = state.boss;
    if (fight === null || fight.fight !== where.fight || fight.stage !== 'fight' || fight.ring === null) continue;
    if (out.ring === null) {
      out.ring = { x: fight.ring.x, y: fight.ring.y };
      out.word = SIGNATURE(state);
    }
    after += 1;
  }
  out.hash = sim.hash();
  return out;
}

/** The knight's places from a corner of the yard inward along its diagonal, a body's width from each to the next, as far as a ring is wide. */
function byTheCorner(state: State): Vec[] {
  const b = state.field.bounds!;
  const body = data.number('rider_body_radius_L');
  const reach = data.number('boss_arena_radius_L');
  const out: Vec[] = [];
  for (let off = body; off < reach; off += body) out.push({ x: b.x0! + off, y: b.y0! + off });
  return out;
}

const YARD = warlordOf(LAND, true);

/** The state of the fight on the real loop at the step its ring locks, the knight stood at `stand` and kept alive. */
function locked(where: { level: LevelId; fight: number }, stand: (state: State) => Vec): State {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const at = stand(state);
  for (let steps = 0, cap = ticksOf(row.lengthS) * HALF; steps < cap && (state.boss === null || state.boss.stage !== 'fight' || state.boss.ring === null); steps++) {
    state.rider.hp = state.rider.maxHp;
    state.rider.pos = { x: at.x, y: at.y };
    sim.step([]);
  }
  return state;
}

/**
 * A copy of the state whose fight carries the contract's word as given (undefined: the key absent). The
 * state handed in is not written: the copy is of the state's top and of its fight alone.
 */
function withWord(state: State, word: Vec | null | undefined): State {
  const fight = { ...state.boss! };
  if (word === undefined) delete fight.standard;
  else fight.standard = word === null ? null : { x: word.x, y: word.y };
  return { ...state, boss: fight };
}

/** The first place by the corner whose ring holds no place for the standard, by the signature's own word; null where every ring holds one. */
function noPlaceStand(): Vec | null {
  const places = byTheCorner(createSim({ ...start, level: YARD.level, firstRun: false }, SEED, 'computer', buildModules()).state);
  for (const p of places) {
    const r = ride(YARD, () => p, false);
    if (r.ring !== null && r.word === null) return p;
  }
  return null;
}

describe('the bed\'s line of a Hierarch\'s fight with no place for its standard (addendum 014, rule 4; O698)', () => {
  it('on the real loop, the knight by a corner of the yard: the ring holds no place, and the family writes one line with the level, the seed, the field and the ring\'s middle', () => {
    const stand = noPlaceStand();
    // The control of the search: this field has such a ring.
    expect(stand).not.toBeNull();
    const r = ride(YARD, () => stand!, true);
    expect(r.ring).not.toBeNull();
    expect(r.word).toBeNull();
    const lines = placeLines(r.facts);
    console.log(`THE BED'S LINE OF NO PLACE, the knight stood at (${stand!.x}, ${stand!.y}), ${r.steps} steps, the family asked ${r.facts.looks} times:\n${lines.join('\n')}`);
    // One fight, looked at on every step and counted once.
    expect(r.facts.looks).toBe(r.steps);
    expect(r.facts.sought).toBe(1);
    expect(r.facts.none).toEqual([{ level: YARD.level, seed: SEED, field: r.field, fight: YARD.fight, ring: r.ring }]);
    expect(lines).toHaveLength(1);
    for (const word of [YARD.level, String(SEED), r.field, String(r.ring!.x), String(r.ring!.y)]) expect(lines[0]).toContain(word);
    expect(lines[0]).toContain('addendum 014, rule 4');
  });

  it('the same fight with the knight in the yard\'s middle: a place is found, and no line is written', () => {
    const middle = (state: State): Vec => {
      const b = state.field.bounds!;
      return { x: b.x0! + (b.x1! - b.x0!) * HALF, y: b.y0! + (b.y1! - b.y0!) * HALF };
    };
    const r = ride(YARD, middle, true);
    expect(r.ring).not.toBeNull();
    expect(r.word === null || r.word === undefined).toBe(false);
    expect([r.facts.sought, r.facts.none]).toEqual([1, []]);
    expect(placeLines(r.facts)).toEqual([]);
  });

  it('a Warlord\'s fight of another land: no place is sought, and no line is written', () => {
    const where = warlordOf(OTHER_LAND, false);
    const r = ride(where, (state) => ({ x: state.rider.pos.x, y: state.rider.pos.y }), true);
    expect(r.ring).not.toBeNull();
    expect(r.word).toBeUndefined();
    expect(r.facts.looks).toBe(r.steps);
    expect([r.facts.sought, r.facts.none]).toEqual([0, []]);
    expect(placeLines(r.facts)).toEqual([]);
  });

  it('the reader writes nothing: the ride of the fight with no place hashes the same with the family looking on every step and with nobody looking', () => {
    const stand = noPlaceStand();
    expect(stand).not.toBeNull();
    const seen = ride(YARD, () => stand!, true);
    const unseen = ride(YARD, () => stand!, false);
    expect(seen.facts.none).toHaveLength(1);
    expect(unseen.facts.looks).toBe(0);
    expect([seen.steps, seen.hash]).toEqual([unseen.steps, unseen.hash]);
  });

  it('with no reader nothing is sought and nothing is written, whatever fight stands', () => {
    const stand = noPlaceStand();
    expect(stand).not.toBeNull();
    const facts = newPlaceFacts();
    const row = data.level(YARD.level);
    const sim = createSim({ ...start, level: YARD.level, firstRun: false }, SEED, 'computer', buildModules());
    const state = sim.state;
    state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < YARD.fight);
    state.clock.wave = ticksOf(row.fights[YARD.fight]!.atS) - 1;
    let steps = 0;
    for (const cap = ticksOf(row.lengthS) * HALF; steps < cap && (state.boss === null || state.boss.stage !== 'fight' || state.boss.ring === null); steps++) {
      state.rider.hp = state.rider.maxHp;
      state.rider.pos = { x: stand!.x, y: stand!.y };
      sim.step([]);
      notePlace(facts, state, null);
    }
    expect(SIGNATURE(state)).toBeNull();
    expect([facts.looks, facts.sought, facts.none]).toEqual([steps, 0, []]);
    expect(placeLines(facts)).toEqual([]);
  });

  it('the bed asks the family of every step of a ride, and a ride with no such fight prints what it printed before: its last line is the posts\'', () => {
    const run = bedRun('no place', SEED, { inputs: () => [] }, { capSteps: BED_STEPS });
    expect(run.steps).toBe(BED_STEPS);
    expect(run.facts.place.looks).toBe(run.steps);
    expect(run.facts.place.none).toEqual([]);
    const lines = factLines('no place', realModules(), run.facts);
    expect(lines[lines.length - 1]).toBe(postLine(run.facts.posts));
    expect(lines.filter((line) => line.includes('addendum 014'))).toEqual([]);
  });

  it('the bed prints the family\'s lines after the posts\', one for each fight with no place', () => {
    const stand = noPlaceStand();
    expect(stand).not.toBeNull();
    const fight = ride(YARD, () => stand!, true);
    const run = bedRun('no place', SEED, { inputs: () => [] }, { capSteps: BED_STEPS });
    const plain = factLines('no place', realModules(), run.facts);
    const lines = factLines('no place', realModules(), { ...run.facts, place: fight.facts });
    expect(lines).toEqual([...plain, ...placeLines(fight.facts)]);
    expect(lines).toHaveLength(plain.length + 1);
  });

  it('the bed\'s own reader is the contract\'s word, BossFight.standard: absent says nothing, null is the fight of rule 4 and the bed prints its line, a place prints none', () => {
    const stand = noPlaceStand();
    expect(stand).not.toBeNull();
    const state = locked(YARD, () => stand!);
    const fight = state.boss!;
    const ring = { x: fight.ring!.x, y: fight.ring!.y };
    expect(STANDARD).not.toBeNull();
    // Absent: nothing is sought, nothing is written.
    const absent = newPlaceFacts();
    notePlace(absent, withWord(state, undefined));
    expect([absent.looks, absent.sought, absent.none]).toEqual([1, 0, []]);
    // Null: the fight rule 4 names, counted once however often it is looked at.
    const none = newPlaceFacts();
    const nulled = withWord(state, null);
    expect(standardStray(nulled.boss)).toBe(false);
    for (let look = 0; look < AFTER; look++) notePlace(none, nulled);
    expect([none.looks, none.sought]).toEqual([AFTER, 1]);
    expect(none.none).toEqual([{ level: YARD.level, seed: SEED, field: mapShape(state), fight: YARD.fight, ring }]);
    // A place (the ring's own middle stands in for one: no number typed): sought, and no line.
    const found = newPlaceFacts();
    const placed = withWord(state, ring);
    expect(standardStray(placed.boss)).toBe(false);
    notePlace(found, placed);
    expect([found.sought, found.none]).toEqual([1, []]);
    // And the bed prints the one line, after its posts'.
    const run = bedRun('no place', SEED, { inputs: () => [] }, { capSteps: BED_STEPS });
    const plain = factLines('no place', realModules(), run.facts);
    const lines = factLines('no place', realModules(), { ...run.facts, place: none });
    expect(lines).toEqual([...plain, ...placeLines(none)]);
    expect(lines).toHaveLength(plain.length + 1);
    for (const word of [YARD.level, String(SEED), mapShape(state), String(ring.x), String(ring.y), 'addendum 014, rule 4']) expect(lines[lines.length - 1]).toContain(word);
    // The copies were the test's: the state of the ride carries what the rules gave it, no more.
    expect(state.boss).toBe(fight);
  });

  it('where the rules write the contract\'s word it is the signature\'s own word, by a corner and in the yard\'s middle, and the contract\'s guard passes it', () => {
    const stand = noPlaceStand();
    expect(stand).not.toBeNull();
    const middle = (state: State): Vec => {
      const b = state.field.bounds!;
      return { x: b.x0! + (b.x1! - b.x0!) * HALF, y: b.y0! + (b.y1! - b.y0!) * HALF };
    };
    const said: string[] = [];
    for (const [name, at] of [['by the corner', () => stand!], ['in the middle', middle]] as const) {
      const state = locked(YARD, at);
      const fight = state.boss!;
      expect(fight.ring).not.toBeNull();
      expect(standardStray(fight)).toBe(false);
      const own = SIGNATURE(state);
      expect(own).not.toBeUndefined();
      const word = STANDARD === null ? undefined : STANDARD(state);
      said.push(`${name}: the signature's own word ${own === null ? 'NO PLACE' : `(${own!.x}, ${own!.y})`}, the contract's word ${word === undefined ? 'NOT WRITTEN' : word === null ? 'NO PLACE' : `(${word.x}, ${word.y})`}`);
      // The clause bites from the commit in which the boss's module writes the word.
      if (word !== undefined) expect(word).toEqual(own);
    }
    console.log(`THE CONTRACT'S WORD OF THE STANDARD ON THE REAL LOOP, ${YARD.level} fight ${YARD.fight}, seed ${SEED}: ${said.join('; ')}`);
  });
});
