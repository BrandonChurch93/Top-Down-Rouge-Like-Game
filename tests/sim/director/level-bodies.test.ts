// The one word of a level's bodies (the lead's order O1421 of Dec 5, 2026: every body a level can bear with
// what those bear in turn; the shape settled with the sheets' builder at 7:08 AM MT: the key is (body,
// form), by the data alone, before a State is).
// Held here from three sides: against the director's own words (the taught bodies, the elite slots, every
// minute's sending slots, every outcome of an event's draw, the sweep, the gold runner); against the
// enemies' own word of what a Summoner raises (swarmBody); and against the real loop, where no body of the
// enemies is born on a ride that the word does not hold. No number of the game is typed: the levels are the
// data's, the rides' seeds the bed's.
import { describe, expect, it } from 'vitest';
import type { DataId, EnemyForm, LevelId, SimEvent } from '../../../src/sim/contract/index';
import { EVENT_KINDS, LEVEL_BODY_CAUSES, eliteSlots, eventBody, goldRunner, levelBodies, minutePlan, profilesByMinute, roleOfBody, taughtBodies } from '../../../src/sim/director/index';
import type { LevelBody } from '../../../src/sim/director/index';
import { sweepBody } from '../../../src/sim/director/sweep';
import { swarmBody } from '../../../src/sim/enemies/summoner';
import { buildModules, createSim, enemyById } from '../../../src/sim/index';
import type { RunStart } from '../../../src/sim/index';
import { makeBed } from '../enemies/driver';
import { BED_SEEDS, EveryTickRider, start } from '../integration/bed';

/** A test that reads the data of every level. */
const PACK_LIMIT_MS = 60_000;
/** A test that rides the real loop. */
const RIDE_LIMIT_MS = 240_000;

const bed = makeBed();
const data = bed.data;
const LEVELS: LevelId[] = data.tables.levels.flatMap((land) => land.levels.map((l) => `LA${land.number}.${l.level}` as LevelId));
const keyOf = (b: { body: DataId; form: EnemyForm }): string => `${b.body} ${b.form}`;
const holds = (list: readonly LevelBody[], body: DataId, form: EnemyForm): boolean => list.some((b) => b.body === body && b.form === form);

describe('levelBodies: every body a level can bear, with what those bear in turn', () => {
  it('holds each (body, form) once, the same at every asking, with a cause of the list and a bearer for a raise and a split alone', { timeout: PACK_LIMIT_MS }, () => {
    expect(LEVELS.length).toBeGreaterThan(0);
    for (const id of LEVELS) {
      const level = data.level(id);
      const list = levelBodies(data, level);
      expect(list.length, id).toBeGreaterThan(0);
      expect(new Set(list.map(keyOf)).size, id).toBe(list.length);
      expect(levelBodies(data, level), id).toEqual(list);
      for (const b of list) {
        expect(LEVEL_BODY_CAUSES, id).toContain(b.by);
        expect(b.of === null, `${id} ${keyOf(b)} by ${b.by}`).toBe(b.by !== 'raise' && b.by !== 'split');
        if (b.of !== null) expect(list.some((o) => o.body === b.of), `${id} ${keyOf(b)}: its bearer is a body of the level`).toBe(true);
      }
    }
  });

  it('holds what the director sends: the taught bodies, each minute\'s sending slots, the elite slots, every outcome of an event\'s draw, the sweep, the gold runner', { timeout: PACK_LIMIT_MS }, () => {
    let slots = 0;
    let elites = 0;
    let sweeps = 0;
    let runners = 0;
    for (const id of LEVELS) {
      const level = data.level(id);
      const list = levelBodies(data, level);
      const taught = taughtBodies(data, level);
      for (const b of taught) expect(holds(list, b.id, 'regular'), `${id} ${b.name}`).toBe(true);
      profilesByMinute(data, level).forEach((_names, minute) => {
        for (const slot of minutePlan(data, level, minute).slots) {
          slots += 1;
          expect(holds(list, slot.body, 'regular'), `${id} minute ${minute} ${slot.role}`).toBe(true);
        }
      });
      for (const slot of eliteSlots(data, level)) {
        elites += 1;
        expect(holds(list, slot.body, slot.form), `${id} elite ${slot.body}`).toBe(true);
      }
      const sweep = sweepBody(data, level);
      if (sweep !== null) {
        sweeps += 1;
        expect(holds(list, sweep.id, 'event'), `${id} the sweep`).toBe(true);
      }
      for (const kind of EVENT_KINDS) {
        if (kind === 'stampede' && sweep !== null) continue;
        // The draw is of two at most (eventBody): each answer a draw can give is asked, and one past it.
        for (const answer of [0, 1, 2]) {
          const body = eventBody(kind, taught, (n) => Math.min(answer, n - 1));
          expect(holds(list, body.id, 'event'), `${id} ${kind} ${body.name}`).toBe(true);
        }
      }
      const runner = goldRunner(data, level);
      if (runner !== null && taught.some((b) => b.id === runner.id)) {
        runners += 1;
        expect(holds(list, runner.id, 'regular'), `${id} the gold runner`).toBe(true);
      }
    }
    // The askings were not empty.
    expect(slots).toBeGreaterThan(0);
    expect(elites).toBeGreaterThan(0);
    expect(sweeps).toBeGreaterThan(0);
    expect(runners).toBeGreaterThan(0);
  });

  it('holds what those bear: a Summoner\'s raise is the enemies\' own swarm body of its land, a Splitter\'s children its own body, each as a regular', { timeout: PACK_LIMIT_MS }, () => {
    let raises = 0;
    let splits = 0;
    for (const id of LEVELS) {
      const level = data.level(id);
      const list = levelBodies(data, level);
      for (const b of list) {
        if (b.form === 'namedElite') continue;
        const role = roleOfBody(data, level, b.body);
        if (role === 'Summoner') {
          raises += 1;
          expect(holds(list, swarmBody(bed.ctx, b.body), 'regular'), `${id} ${b.body}`).toBe(true);
        }
        if (role === 'Splitter') {
          splits += 1;
          expect(holds(list, b.body, 'regular'), `${id} ${b.body}`).toBe(true);
        }
      }
    }
    expect(raises).toBeGreaterThan(0);
    expect(splits).toBeGreaterThan(0);
  });

  // The rides: the first level of the data that has taught a Summoner, the first that has taught a Splitter
  // and the first that has met a sweep's flock, each on the bed's first seed with the bed's own rider.
  const firstWith = (has: (id: LevelId) => boolean): LevelId => {
    const found = LEVELS.find(has);
    if (found === undefined) throw new Error('The data holds no such level');
    return found;
  };
  const taughtRole = (role: string) => (id: LevelId): boolean => taughtBodies(data, data.level(id)).some((b) => b.role === role);
  const RIDES: readonly { what: string; level: LevelId }[] = [
    { what: 'a Summoner', level: firstWith(taughtRole('Summoner')) },
    { what: 'a Splitter', level: firstWith(taughtRole('Splitter')) },
    { what: 'a sweep', level: firstWith((id) => sweepBody(data, data.level(id)) !== null) },
  ];
  /** The forms of a fight's own bodies and of a planted part: not this word's (its header, NOT HELD). */
  const NOT_HELD: readonly EnemyForm[] = ['giant', 'boss', 'helper', 'part'];

  for (const { what, level } of RIDES) {
    it(`on a ride of ${level}, a level with ${what}, no body of the enemies is born that the word does not hold`, { timeout: RIDE_LIMIT_MS }, () => {
      const seed = BED_SEEDS[0];
      const begin: RunStart = { ...start, level };
      const sim = createSim(begin, seed, 'computer', buildModules());
      const rider = new EveryTickRider(seed);
      const state = sim.state;
      const list = levelBodies(sim.data, sim.data.level(level));
      const cap = Math.round(sim.data.level(level).lengthS * sim.data.stepHz);
      const born = new Map<string, number>();
      const strange: string[] = [];
      for (let i = 0; i < cap && state.run.end === null; i++) {
        // The knight is kept whole: the ride asks what is born, not whether he lives.
        state.rider.hp = state.rider.maxHp;
        const events: SimEvent[] = sim.step(rider.inputs(state)).events;
        for (const ev of events) {
          if (ev.type !== 'enemySpawned') continue;
          const e = enemyById(state, ev.id);
          if (!e || e.owner !== 'enemies' || NOT_HELD.includes(e.form)) continue;
          // What a named elite's card bears is the elites' folder's (the header, NOT HELD).
          const parent = e.parent === undefined ? null : enemyById(state, e.parent);
          if (parent && (parent.form === 'namedElite' || NOT_HELD.includes(parent.form) || parent.owner !== 'enemies')) continue;
          const key = keyOf(e);
          born.set(key, (born.get(key) ?? 0) + 1);
          if (!holds(list, e.body, e.form) && !strange.includes(key)) strange.push(key);
        }
      }
      expect(strange, `born on the ride and not in the word (tick ${state.clock.tick})`).toEqual([]);
      // The ride was one: bodies of more than one key were born.
      expect(born.size).toBeGreaterThan(1);
    });
  }
});
