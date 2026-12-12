// The bed's count of the locks of its rides, held on made rings and on one real ride (row O190, the bed's
// half; kit/addenda/007-a-ring-and-the-solids.md, rules 2, 5, 8 and 9; locks.ts beside this file).
// Every number of the game is read by name; the places of the made props are sums of those numbers.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { PROP_CLASSES } from '../../../src/sim/contract/index';
import type { LevelId, Solid, SolidClass, State } from '../../../src/sim/contract/index';
import { walledLevel } from '../../../src/sim/field/maps';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, bedRun, data, factLines, realModules, start } from './bed';
import { rideLimit } from './limits';
import { LOCK_EPS_L, lockLines, newLockFacts, noteLocks, offRoom, pocketsAt, readLock } from './locks';
import type { LockRead, NearReader } from './locks';
import { RING_BAND_L } from './ring';

rideLimit();

const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
const BODY = data.number('rider_body_radius_L');
/** The first land of the data, and of its levels the first with a wall, the first with none, and the first with a lord's fight in any land. */
const LAND = levels[0]!;
const idOf = (land: number, level: number): LevelId => `LA${land}.${level}`;
const WALLED = idOf(LAND.number, LAND.levels.find((l) => walledLevel(l.level))!.level);
const OPEN = idOf(LAND.number, LAND.levels.find((l) => !walledLevel(l.level))!.level);
const ALL: LevelId[] = levels.flatMap((land) => land.levels.map((l) => idOf(land.number, l.level)));
const LORDS = ALL.find((id) => data.level(id).fights.some((f) => f.row.lord === true))!;

/** A made ring of the test: a round number of the test's own for its breadth, many times the band the rule keeps. */
const R = CLEAR + KEEP + KEEP;
/** A made prop's own radius: half the band the rule keeps, so that a prop fits whole inside that band. */
const PROP_R = CLEAR / 2;
/** A length well over the arithmetic's width and well under every length of the rule: the test's own. */
const HAIR = LOCK_EPS_L * 1000;

let ids = 0;
const round = (x: number, y: number, r: number = PROP_R, cls: SolidClass = PROP_CLASSES[0]): Solid => ({ id: (ids += 1), class: cls, shape: { kind: 'circle', x, y, r } } as Solid);
const long = (x: number, y: number, hx: number, hy: number, r: number = PROP_R): Solid => ({ id: (ids += 1), class: PROP_CLASSES[PROP_CLASSES.length - 1]!, shape: { kind: 'capsule', x, y, hx, hy, r } } as Solid);
const ring = { x: 0, y: 0, r: R };

/** A state of the real loop on a level, the knight set where the test says: the test's own copy, stepped by nobody. */
function stateOn(level: LevelId, x: number, y: number): State {
  const state = createSim({ ...start, level, firstRun: false }, BED_SEEDS[0], 'computer', buildModules()).state;
  state.rider.pos.x = x;
  state.rider.pos.y = y;
  return state;
}

/** A state with a fight whose ring is locked where the test says: the contract's own words of a fight, no more. */
function locked(level: LevelId, fight: number, at: { x: number; y: number; r: number }): State {
  const state = stateOn(level, at.x, at.y);
  state.boss = { fight, ring: { x: at.x, y: at.y, r: at.r, locked: true } } as unknown as State['boss'];
  return state;
}

describe('the bed\'s count of the locks: a pocket by rule 2 of addendum 007', () => {
  it('a prop the wall crosses makes a pocket; one that stands outside and only touches the wall makes none', () => {
    expect(pocketsAt([round(R, 0)], ring, CLEAR)).toBe(1);
    expect(pocketsAt([round(R + PROP_R + HAIR, 0)], ring, CLEAR)).toBe(0);
    expect(pocketsAt([round(R + PROP_R, 0)], ring, CLEAR)).toBe(0);
  });

  it('a prop inside makes a pocket where its edge is nearer the wall than way_out_clear_L, and none where it is that far or farther', () => {
    // Its far edge stands `gap` inside the wall.
    const inside = (gap: number): Solid => round(R - gap - PROP_R, 0);
    expect(pocketsAt([inside(CLEAR - HAIR)], ring, CLEAR)).toBe(1);
    expect(pocketsAt([inside(HAIR)], ring, CLEAR)).toBe(1);
    expect(pocketsAt([inside(CLEAR)], ring, CLEAR)).toBe(0);
    expect(pocketsAt([inside(CLEAR + HAIR)], ring, CLEAR)).toBe(0);
    expect(pocketsAt([round(0, 0)], ring, CLEAR)).toBe(0);
  });

  it('a long prop is measured at its farthest edge, whichever end that is', () => {
    // A capsule along the ring's own radius: its inner end deep inside, its outer end `gap` inside the wall.
    const out = (gap: number): Solid => long(R - gap - PROP_R - CLEAR, 0, CLEAR, 0);
    expect(pocketsAt([out(CLEAR - HAIR)], ring, CLEAR)).toBe(1);
    expect(pocketsAt([out(CLEAR + HAIR)], ring, CLEAR)).toBe(0);
    // The same turned about: the far end is the other one.
    const back = (gap: number): Solid => long(-(R - gap - PROP_R - CLEAR), 0, CLEAR, 0);
    expect(pocketsAt([back(CLEAR - HAIR)], ring, CLEAR)).toBe(1);
    expect(pocketsAt([back(CLEAR + HAIR)], ring, CLEAR)).toBe(0);
  });

  it('only a prop of the three classes makes one: a wall, a pillar, a gate and a barrier across the ring\'s wall make none', () => {
    const others: SolidClass[] = ['wall', 'pillar', 'gate', 'barrier'];
    for (const cls of others) expect(pocketsAt([round(R, 0, PROP_R, cls)], ring, CLEAR), cls).toBe(0);
    for (const cls of PROP_CLASSES) expect(pocketsAt([round(R, 0, PROP_R, cls)], ring, CLEAR), cls).toBe(1);
    expect(pocketsAt([round(R, 0), round(0, R), round(0, 0), round(R, 0, PROP_R, 'wall')], ring, CLEAR)).toBe(2);
  });
});

describe('the bed\'s count of the locks: the cases of rule 5 and the knight inside', () => {
  const bounds = stateOn(WALLED, 0, 0).field.bounds!;
  /** A place on the walled map's own ground a ring's middle may lie on, and the wall it is measured from: the first side that has one. */
  const side = bounds.x0 !== null ? 'x0' : bounds.x1 !== null ? 'x1' : bounds.y0 !== null ? 'y0' : 'y1';
  const wall = bounds[side]!;
  const inward = side === 'x0' || side === 'y0' ? 1 : -1;
  /** A place `off` from that wall, inward, on the other axis at the map's own middle or at nothing where it has no walls. */
  const from = (off: number): { x: number; y: number } => {
    const mid = (lo: number | null, hi: number | null): number => (lo !== null && hi !== null ? (lo + hi) / 2 : lo !== null ? lo + R + R : hi !== null ? hi - R - R : 0);
    return side === 'x0' || side === 'x1' ? { x: wall + inward * off, y: mid(bounds.y0, bounds.y1) } : { x: mid(bounds.x0, bounds.x1), y: wall + inward * off };
  };
  const move = (p: { x: number; y: number }, by: number): { x: number; y: number } => (side === 'x0' || side === 'x1' ? { x: p.x + inward * by, y: p.y } : { x: p.x, y: p.y + inward * by });

  it('the walled level has a wall and the open level has none (the data\'s own first of each)', () => {
    expect(stateOn(WALLED, 0, 0).field.bounds).toBeDefined();
    expect(stateOn(OPEN, 0, 0).field.bounds).toBeUndefined();
  });

  it('offRoom: nothing on the ground a whole ring\'s middle may lie on; else the way to it, the wall drawn in by the radius and the band', () => {
    expect(offRoom(bounds, from(R + RING_BAND_L), R)).toBeCloseTo(0);
    expect(offRoom(bounds, from(R + RING_BAND_L + HAIR), R)).toBe(0);
    expect(offRoom(bounds, from(R), R)).toBeCloseTo(RING_BAND_L);
    expect(offRoom(bounds, from(BODY), R)).toBeCloseTo(R + RING_BAND_L - BODY);
  });

  it('both kept: the ring whole inside the walls and its middle no farther from the knight than its radius less the keep-inside', () => {
    const middle = from(R + RING_BAND_L + HAIR);
    const state = stateOn(WALLED, move(middle, R - KEEP - HAIR).x, move(middle, R - KEEP - HAIR).y);
    const lock = readLock(data, state, { ...middle, r: R }, 0, []);
    expect([lock.walled, lock.case, lock.inside]).toEqual([true, 'both kept', true]);
    expect(lock.slid).toBeCloseTo(R - KEEP - HAIR);
  });

  it('the 2 L yields: the ring whole inside the walls, the knight nearer its wall than the keep-inside', () => {
    const middle = from(R + RING_BAND_L + HAIR);
    const at = move(middle, R - KEEP + HAIR);
    const lock = readLock(data, stateOn(WALLED, at.x, at.y), { ...middle, r: R }, 0, []);
    expect([lock.walled, lock.case, lock.inside]).toEqual([true, 'the 2 L yields', true]);
  });

  it('the walls yield: the ring\'s band past a wall, whatever the 2 L does', () => {
    const middle = from(R + RING_BAND_L - HAIR);
    expect(readLock(data, stateOn(WALLED, middle.x, middle.y), { ...middle, r: R }, 0, []).case).toBe('the walls yield');
    const far = move(middle, R - KEEP + HAIR);
    expect(readLock(data, stateOn(WALLED, far.x, far.y), { ...middle, r: R }, 0, []).case).toBe('the walls yield');
  });

  it('on a field with no wall there is no case; the ring round the knight has not slid', () => {
    const lock = readLock(data, stateOn(OPEN, R, R), { x: R, y: R, r: R }, 0, []);
    expect([lock.walled, lock.case, lock.slid, lock.inside]).toEqual([false, null, 0, true]);
  });

  it('kept always, counted whichever way it speaks: the knight\'s whole body inside the wall, his edge on it, and past it', () => {
    const inside = (off: number): boolean => readLock(data, stateOn(OPEN, off, 0), { x: 0, y: 0, r: R }, 0, []).inside;
    expect([inside(R - BODY - HAIR), inside(R - BODY), inside(R - BODY + HAIR), inside(R + BODY)]).toEqual([true, true, false, false]);
  });

  it('the pockets are counted at the locked wall and at the wall of a ring round the knight, each by itself', () => {
    // A prop across the wall of the ring round the knight, deep inside a ring that lies elsewhere.
    const knight = { x: R, y: 0 };
    const prop = round(knight.x + R, 0);
    // The ring as it would lie with that prop at its very middle: the test's own, as far off the wall as a prop can stand.
    const slidTo = { x: prop.shape.x, y: prop.shape.y, r: R };
    const lock = readLock(data, stateOn(OPEN, knight.x, knight.y), slidTo, 0, [prop]);
    expect([lock.pocketsRound, lock.pockets]).toEqual([1, 0]);
    expect(lock.slid).toBeCloseTo(R);
    // And the other way about: a prop across the locked wall, far from the ring round the knight.
    const other = round(slidTo.x + R, 0);
    const turned = readLock(data, stateOn(OPEN, knight.x, knight.y), slidTo, 0, [other]);
    expect([turned.pocketsRound, turned.pockets]).toEqual([0, 1]);
  });
});

describe('the bed\'s count of the locks: the watch and the line', () => {
  const none: NearReader = () => [];

  it('a fight is read once, on the first state its ring is locked in, and not before the lock', () => {
    const facts = newLockFacts();
    const state = locked(OPEN, 0, { x: R, y: R, r: R });
    const ringOf = state.boss!.ring as { locked: boolean };
    ringOf.locked = false;
    noteLocks(facts, data, state, none);
    expect([facts.looks, facts.read.length]).toEqual([1, 0]);
    ringOf.locked = true;
    noteLocks(facts, data, state, none);
    noteLocks(facts, data, state, none);
    expect([facts.looks, facts.read.length, facts.lords, facts.unread]).toEqual([3, 1, 0, 0]);
    expect(facts.read[0]).toMatchObject({ level: OPEN, seed: BED_SEEDS[0], fight: 0, tick: state.clock.tick, slid: 0 });
    // The next fight of the level is another lock.
    state.boss = { fight: 1, ring: { x: 0, y: 0, r: R, locked: true } } as unknown as State['boss'];
    noteLocks(facts, data, state, none);
    expect(facts.read.map((l) => l.fight)).toEqual([0, 1]);
  });

  it('the reader is asked for the solids within the ring\'s breadth of the knight', () => {
    const asked: number[][] = [];
    const state = locked(OPEN, 0, { x: R, y: KEEP, r: R });
    noteLocks(newLockFacts(), data, state, (_s, at, reach) => {
      asked.push([at.x, at.y, reach]);
      return [];
    });
    expect(asked).toEqual([[R, KEEP, R + R]]);
  });

  it('a lord\'s lock is counted and not read (rule 8); with no reader a lock is counted as not read', () => {
    const lords = data.level(LORDS).fights.findIndex((f) => f.row.lord === true);
    const facts = newLockFacts();
    noteLocks(facts, data, locked(LORDS, lords, { x: 0, y: 0, r: R }), none);
    expect([facts.read.length, facts.lords, facts.unread]).toEqual([0, 1, 0]);
    const bare = newLockFacts();
    noteLocks(bare, data, locked(OPEN, 0, { x: 0, y: 0, r: R }), null);
    expect([bare.read.length, bare.lords, bare.unread]).toEqual([0, 0, 1]);
    expect(lockLines(bare)).toHaveLength(1);
  });

  it('the line: none for a ride that met no lock; by field shape, with rule 5\'s cases on a walled field alone', () => {
    expect(lockLines(newLockFacts())).toEqual([]);
    const made = (field: string, over: Partial<LockRead>): LockRead => ({
      level: OPEN, seed: BED_SEEDS[0], field, fight: 0, tick: 0, knight: { x: 0, y: 0 }, ring: { x: 0, y: 0, r: R }, slid: 0, pockets: 0, pocketsRound: 0, inside: true, walled: false, case: null, ...over,
    });
    const facts = newLockFacts();
    facts.read.push(made('an open one', {}), made('an open one', { slid: KEEP, pocketsRound: 1 }), made('an open one', { slid: KEEP, pockets: 2, pocketsRound: 1 }));
    facts.read.push(made('a walled one', { walled: true, case: 'both kept' }), made('a walled one', { walled: true, case: 'the walls yield', pockets: 1, slid: KEEP, inside: false }), made('a walled one', { walled: true, case: 'the 2 L yields', slid: KEEP }));
    facts.lords = 1;
    const [line, ...more] = lockLines(facts);
    expect(more).toEqual([]);
    expect(line).toBe(
      '  the locks (addendum 007, rule 9, the bed\'s half): '
      + 'an open one: 3 locks, 2 slid, a prop makes a pocket at the locked wall in 1 (rule 4: no spot free; 0 of them where the walls yield), a prop makes a pocket round the knight in 2, the knight\'s whole body inside the wall in 3'
      + ' | a walled one: 3 locks, 2 slid, a prop makes a pocket at the locked wall in 1 (rule 4: no spot free; 1 of them where the walls yield), a prop makes a pocket round the knight in 0, the knight\'s whole body inside the wall in 2'
      + '; by rule 5\'s cases: the walls and the 2 L both kept 1, the 2 L yields 1, the walls yield 1'
      + '; a lord\'s locks, not read 1; not read for want of a reader 0',
    );
  });
});

describe('the bed\'s count of the locks: a real ride of the bed', () => {
  /** The ride: the bed's own rider on the level the bed rides, from its first tick to a little past the lock of its first fight. */
  const first = data.level(start.level).fights[0]!;
  const steps = (s: number): number => Math.ceil(s * data.stepHz);
  /** Past the warning's end by the warning's own length again: the lock is then seen. A stop of the test's, no number of the game. */
  const CAP = steps(first.atS) + 2 * steps(data.number('boss_warning_s'));
  const ride = (near?: NearReader | null) => bedRun('the locks', BED_SEEDS[0], new EveryTickRider(BED_SEEDS[0]), { capSteps: CAP, ...(near === undefined ? {} : { locksNear: near }) });

  it('every lock the ride meets is read once, the line is printed after the ring\'s, and the ride\'s hash is the hash of the ride not read', () => {
    const read = ride();
    const bare = ride(null);
    expect(read.facts.boss.ringsLocked).toBeGreaterThan(0);
    expect(read.facts.locks.read.length + read.facts.locks.lords).toBe(read.facts.boss.ringsLocked);
    expect([bare.facts.locks.read.length, bare.facts.locks.unread]).toEqual([0, bare.facts.boss.ringsLocked]);
    expect(read.hash).toBe(bare.hash);
    expect(read.faults).toEqual(bare.faults);
    const lock = read.facts.locks.read[0]!;
    expect(lock).toMatchObject({ level: start.level, seed: BED_SEEDS[0], fight: 0, inside: true });
    expect(lock.ring.r).toBeGreaterThan(0);
    const lines = factLines('the locks', realModules(), read.facts);
    const at = lines.findIndex((l) => l.startsWith('  the locks (addendum 007, rule 9, the bed\'s half): '));
    expect(lines[at]).toBe(lockLines(read.facts.locks)[0]);
    expect(lines[at - 1]!.startsWith('  the ring: ')).toBe(true);
    console.log(lines[at]);
  });
});
