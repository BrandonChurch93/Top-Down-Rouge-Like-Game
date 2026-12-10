// The riders' second table (bots/held.ts; the lead's ruling of Dec 4, 2026, 8:56 AM MT, point 10): a rider who
// holds a weapon that lays a status, on levels whose bodies have states of their own. The rides of the table
// are made-up runs of a double of the loop; one test rides the real rules to the first hand.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import { LAID_STATUSES } from '../../src/sim/contract/index';
import type { CapRowName, Enemy, LevelId, RunStart, SimData, State } from '../../src/sim/contract/index';
import { REVEAL_SCHEDULE, loanAt } from '../../src/sim/cards/pool';
import { WINDOW_NAME } from '../../bots/command';
import type { SimApi } from '../../bots/command';
import { MODEL_FILE, readModelSeeds } from '../../bots/plan';
import { HELD_RECORD, HELD_STATUSES, HELD_TABLE, HOLDS_STATUS, heldLevels, heldPlan, heldRecordOf, heldResult, heldWell, printHeld, stateLines, statusWeapons, statusesOf, weaponsAsked } from '../../bots/held';
import { GONE_BODY, GROUND_POSE, LEVELS_RECORD, LEVELS_RIDER, LEVELS_TABLE, MOVE_ACT, OWN_END, everyLevel, gatherRides, inState, levelRide, levelRides, levelsSetup, parseLevelsArgs, rideWindows, stateOf } from '../../bots/levels-ride';
import type { LevelRide } from '../../bots/levels-ride';
import { DoubleSim, appRule } from './doubles';
import type { DoubleScript } from './doubles';
import { data, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

/** The app's window rule, as bots/levels.mjs hands it: every plan and ride of this file holds it (a ride without it throws). */
const rule = appRule();
const hz = data.stepHz;
const seedFrom = readModelSeeds(read(MODEL_FILE)).value.from;
const weapons = statusWeapons(data);
const held = weapons[0]!;
const other = weapons[1]!;
const [laidA, laidB] = HELD_STATUSES;

/** A made-up run of a few seconds: the weapon joins the build at the first second; a body under the soil, one aloft, one on the ground. */
const TICKS = 4 * hz;
const UNDER = 1;
const ALOFT = 2;
const WALKS = 3;
const body = (state: State, id: number, role: string, more: Partial<Enemy> = {}) => {
  const at = { x: state.view.x, y: state.view.y };
  state.enemies.push({ ...({} as Enemy), id, owner: 'enemies', form: 'regular', role, pos: { ...at }, prev: { ...at }, radius: 0, contact: false, gone: false, ...more });
};
const script = (holds: string | null, more: Partial<DoubleScript> = {}): DoubleScript => ({
  ticks: TICKS,
  route: 'clear',
  lay(state) {
    body(state, UNDER, 'Digger', { pose: 'under' });
    body(state, ALOFT, 'Wing', { pose: 'air' });
    body(state, WALKS, 'Walker');
  },
  each(state, send) {
    const t = state.clock.tick;
    const of = (id: number) => state.enemies.find((e) => e.id === id)!;
    if (t === hz && holds !== null) state.build.weapons.push({ item: holds, rank: 1, form: 'base', since: t, own: {} });
    if (t === 2 * hz && holds !== null) {
      const slot = state.build.weapons.find((w) => w.item === holds)!;
      slot.rank += 1;
      // The held weapon lays its status on the body under the soil and on the one that walks; another weapon's laying is not its own.
      send({ type: 'statusLaid', tick: t, id: UNDER, status: laidA!, weapon: holds });
      send({ type: 'statusLaid', tick: t, id: WALKS, status: laidA!, weapon: holds });
      send({ type: 'statusLaid', tick: t, id: ALOFT, status: laidB!, weapon: `not ${holds}` });
      // A body the list no longer holds.
      send({ type: 'statusLaid', tick: t, id: -1, status: laidB!, weapon: holds });
      of(UNDER).shown = ['root'];
      of(WALKS).shown = ['root'];
    }
    // The walker tells its attack at the third second, with its status still shown.
    if (t === 3 * hz) of(WALKS).act = { state: 'tell', since: t, until: t + hz, card: 'c', dir: { x: 1, y: 0 } };
  },
  ...more,
});

/** The api of the rules with a double for the loop; the double is told which weapon its start lends. */
const api = (make: (start: RunStart, seed: number, capRow: CapRowName, d?: SimData) => DoubleSim): SimApi => ({
  buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
  stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
  createSim: (start, seed, capRow, _modules, options) => make(start, seed, capRow, options?.data),
});
const starts: RunStart[] = [];
const sims = api((start, seed, capRow, d) => {
  starts.push(start);
  return new DoubleSim(start, seed, capRow, script(start.loan), d);
});
/** A double whose build never takes the weapon. */
const neverSims = api((start, seed, capRow, d) => new DoubleSim(start, seed, capRow, script(null), d));
const io = () => {
  const written = new Map<string, string>();
  return { made: { read, write: (file: string, text: string) => void written.set(file, text) }, written };
};

describe('the words and the choice of the second table', () => {
  it('reads --holds as the word `status` or the ids of weapons, and the ride of the levels has none', () => {
    expect(parseLevelsArgs([]).holds).toBeNull();
    expect(parseLevelsArgs(['--holds', HOLDS_STATUS]).holds).toEqual([HOLDS_STATUS]);
    expect(parseLevelsArgs(['--holds', `${held},${other}`]).holds).toEqual([held, other]);
    expect(() => parseLevelsArgs(['--holds', 'Not An Id'])).toThrow(/--holds takes/);
    expect(() => parseLevelsArgs(['--holds'])).toThrow(/needs a value/);
  }, PACK_MS);

  it('holds the statuses of the contract\'s list but the two it names, and a weapon lays one when a setting of its own holds the word whole', () => {
    for (const status of HELD_STATUSES) expect(LAID_STATUSES).toContain(status);
    expect(HELD_STATUSES.length).toBeGreaterThan(0);
    expect(HELD_STATUSES.length).toBeLessThan(LAID_STATUSES.length);
    const word = HELD_STATUSES[0]!;
    const made = { tables: { weapons: { whole: { settings: [`w_whole_${word}_s`] }, part: { settings: [`w_part_${word}ation_s`, `w_part_un${word}`] }, bare: {} } } } as unknown as SimData;
    expect(statusesOf('whole', made)).toEqual([word]);
    expect(statusesOf('part', made)).toEqual([]);
    expect(statusesOf('bare', made)).toEqual([]);
    expect(statusesOf('no weapon', made)).toEqual([]);
    expect(statusWeapons(made)).toEqual(['whole']);
  }, PACK_MS);

  it('takes from the data every weapon one of whose settings names a held status, in the data\'s order, and no other', () => {
    const ids = Object.keys(data.tables.weapons);
    expect(weapons.length).toBeGreaterThan(1);
    expect(weapons).toEqual(ids.filter((id) => weapons.includes(id)));
    for (const id of ids) {
      const named = (data.tables.weapons[id]!.settings ?? []).some((name) => HELD_STATUSES.some((status) => new RegExp(`(^|_)${status}(_|$)`).test(name)));
      expect(weapons.includes(id), id).toBe(named);
    }
    expect(weaponsAsked([HOLDS_STATUS], data)).toEqual(weapons);
    expect(weaponsAsked([other, held, other], data)).toEqual([other, held]);
    expect(() => weaponsAsked(['no_weapon'], data)).toThrow(/is no weapon of the data/);
  }, PACK_MS);

  it('rides one level a land, each a level of the data, when the words name none', () => {
    const all = everyLevel(data);
    const levels = heldLevels(data);
    expect(levels.length).toBe(data.tables.levels.length);
    for (const id of levels) expect(all).toContain(id);
    expect(levels.map((id) => id.split('.')[0])).toEqual(data.tables.levels.map((land) => `LA${land.number}`));
  }, PACK_MS);

  it('plans each weapon on each level in the wide window on each seed; the words name other levels, windows and seeds', () => {
    const whole = heldPlan(parseLevelsArgs(['--holds', HOLDS_STATUS]), sims, { read }, { windowRule: rule });
    expect(whole.weapons).toEqual(weapons);
    expect(whole.levels).toEqual(heldLevels(data));
    expect(whole.windows.map((w) => w.name)).toEqual([WINDOW_NAME]);
    expect(whole.todo.length).toBe(weapons.length * heldLevels(data).length);
    expect(whole.todo.every((ride) => ride.holds !== undefined && ride.seed === seedFrom)).toBe(true);
    for (const weapon of weapons) expect(whole.todo.filter((ride) => ride.holds === weapon).map((ride) => ride.level)).toEqual(heldLevels(data));
    const first = everyLevel(data)[0]!;
    const windows = rideWindows(simIndex, { read }, data, rule).map((w) => w.name);
    const asked = heldPlan(parseLevelsArgs(['--holds', held, '--levels', first, '--windows', windows.join(','), '--seeds', '2']), sims, { read }, { windowRule: rule });
    expect(asked.todo.length).toBe(windows.length * 2);
    expect(asked.todo.every((ride) => ride.holds === held && ride.level === first)).toBe(true);
    expect(() => heldPlan(parseLevelsArgs([]), sims, { read }, { windowRule: rule })).toThrow(/rides with --holds/);
  }, LOOP_MS);

  it('writes its table and its record beside the first table\'s, not over them', () => {
    expect(HELD_TABLE).not.toBe(LEVELS_TABLE);
    expect(HELD_RECORD).not.toBe(LEVELS_RECORD);
    expect(HELD_TABLE.startsWith('bots/out/')).toBe(true);
    expect(HELD_RECORD.startsWith('out/work/bots/')).toBe(true);
  }, PACK_MS);
});

describe('one ride of a rider who holds a weapon', () => {
  const setup = levelsSetup(sims, { read }, LEVELS_RIDER, undefined, '', rule);
  const window = rideWindows(simIndex, { read }, data, rule)[0]!;
  const level = heldLevels(data)[0]!;

  it('names a body\'s state by its role, its pose and what its card does, and counts none on the ground that only moves', () => {
    expect(stateOf({ role: 'Digger', pose: 'under' })).toBe(`Digger under ${MOVE_ACT}`);
    expect(stateOf({ role: 'Walker' })).toBe(`Walker ${GROUND_POSE} ${MOVE_ACT}`);
    expect(inState({})).toBe(false);
    expect(inState({ pose: 'ground', act: { state: 'move', since: 0, until: 0, card: 'c', dir: { x: 1, y: 0 } } })).toBe(false);
    expect(inState({ pose: 'air' })).toBe(true);
    expect(inState({ act: { state: 'recover', since: 0, until: 0, card: 'c', dir: { x: 1, y: 0 } } })).toBe(true);
  }, PACK_MS);

  it('lends him the weapon, and tells when it joined his build, its rank and form, what it laid on which state, and which states showed a status', () => {
    starts.length = 0;
    const ride = levelRide(setup, level, window, seedFrom, held);
    expect(starts.length).toBe(1);
    expect(starts[0]!.loan).toBe(held);
    expect(starts[0]!.keptAlive).toBe(true);
    expect(ride.thrown).toBeNull();
    expect(ride.end!.route).toBe(OWN_END);
    expect(ride.held).toEqual({
      weapon: held, since: hz, rank: 2, form: 'base',
      // Two layings of its own on bodies of the list, one on a body that was gone; the other weapon's is not counted.
      laid: { [laidA!]: { [`Digger under ${MOVE_ACT}`]: 1, [`Walker ${GROUND_POSE} ${MOVE_ACT}`]: 1 }, [laidB!]: { [GONE_BODY]: 1 } },
      // The walker is a state only once it tells.
      states: { [`Digger under ${MOVE_ACT}`]: 1, [`Wing air ${MOVE_ACT}`]: 1, [`Walker ${GROUND_POSE} tell`]: 1 },
      shown: { root: { [`Digger under ${MOVE_ACT}`]: 1, [`Walker ${GROUND_POSE} tell`]: 1 } },
    });
    expect(heldWell(ride)).toBe(true);
  }, LOOP_MS);

  // Until Dec 9, 2026 the riders' start laid no loan and this read "no loan" (toBeNull). The rider now starts a
  // level as a player of the app does (bots/riders.ts, riderStart: game-plan/GAME-PLAN-exact-rules.md l.67,
  // l.75), and the first of the held levels is one the reveal schedule lends on: the ride carries the level's
  // own find, by the rules' own function, and the weapon of --holds no more than before.
  it('leaves a ride of the first table with the find its level lends alone, and no word of a held weapon in it', () => {
    starts.length = 0;
    const ride = levelRide(setup, level, window, seedFrom);
    expect(starts[0]!.loan).toBe(loanAt(level, starts[0]!.poolUnlocks));
    expect(REVEAL_SCHEDULE.find((row) => row.level === level)?.weapon ?? null).toBe(starts[0]!.loan);
    expect('held' in ride).toBe(false);
    expect(heldWell(ride)).toBe(false);
  }, LOOP_MS);

  it('says so of a ride whose build never took the weapon', () => {
    const ride = levelRide(levelsSetup(neverSims, { read }, LEVELS_RIDER, undefined, '', rule), level, window, seedFrom, held);
    expect(ride.end!.route).toBe(OWN_END);
    expect(ride.held).toMatchObject({ weapon: held, since: null, rank: 0, form: '', laid: {} });
    expect(heldWell(ride)).toBe(false);
  }, LOOP_MS);

  it('on the real rules is offered the lent weapon by the first hand and takes it', () => {
    // The real loop, stopped by the test one step after the weapon stands in the build.
    const STOP = 'the test stops the ride: the weapon is held';
    const real: SimApi = {
      ...simIndex,
      createSim: (start, seed, capRow, modules, options) => {
        const sim = simIndex.createSim(start, seed, capRow, modules, options);
        return {
          get state() {
            return sim.state;
          },
          step(inputs) {
            if (sim.state.build.weapons.some((w) => w.item === held)) throw new Error(STOP);
            return sim.step(inputs);
          },
          replay: () => sim.replay(),
        };
      },
    } as SimApi;
    const ride = levelRide(levelsSetup(real, { read }, LEVELS_RIDER, undefined, '', rule), level, window, seedFrom, held);
    expect(ride.thrown!.message).toBe(STOP);
    expect(ride.held!.since).not.toBeNull();
    expect(ride.held!.since!).toBeLessThanOrEqual(ride.ticks);
    expect(ride.held!.rank).toBe(1);
    // It was the first hand, and its only pick: one hand opened and one was picked before the stop.
    expect(ride.events['handOpened']).toBe(1);
    expect(ride.events['handPicked']).toBe(1);
  }, LOOP_MS);
});

describe('the table and the record', () => {
  const first = everyLevel(data)[0]!;
  const words = ['--holds', `${held},${other}`, '--levels', first, '--out', 'x/held.md'];
  const args = parseLevelsArgs(words);
  const options = { buildCommit: 'abc1234', rules: 'The rules of the test.', windowRule: rule };
  const plan = heldPlan(args, sims, { read }, options);
  const rides = levelRides(plan, null);
  const files = io();
  const result = heldResult(plan, rides, args, files.made, options);
  const lines = result.text.split('\n');
  const cells = (startsWith: string) => lines.find((l) => l.startsWith(startsWith))!.split(' | ').map((c) => c.replace(/^\| | \|$/g, ''));

  it('passes when every ride held its weapon and reached the level\'s own end, and writes the table where the words ask', () => {
    expect(rides.length).toBe(2);
    expect(rides.map((r) => r.held!.weapon)).toEqual([held, other]);
    expect(result.pass).toBe(true);
    expect(files.written.get('x/held.md')).toBe(result.text);
    expect(result.text).toContain(`Of 2 rides, 2 hold their weapon and reach the level's own end (${OWN_END})`);
    expect(result.text).toContain('build abc1234. The rules of the test.');
    expect(result.text).toBe(printHeld({ rides, plan, args, buildCommit: 'abc1234', rules: 'The rules of the test.' }));
  }, LOOP_MS);

  it('prints one line a ride: the weapon, its statuses by the plan, the end, when it was held, its rank and form, what it laid and what of that on a state', () => {
    const head = cells('| Weapon | Its statuses by the plan | Level');
    const row = cells(`| ${held} | `);
    const at = (name: string) => row[head.indexOf(name)];
    expect(at('Its statuses by the plan')).toBe(statusesOf(held, data).join(', '));
    expect(at('Level')).toBe(first);
    expect(at('Window')).toBe(WINDOW_NAME);
    expect(at('The end')).toContain(`the level's own: ${OWN_END} at `);
    expect(at('Held from')).toBe('0:01');
    expect(at('Rank and form held last')).toBe('2, base');
    // Both of its layings of the first status, and the one on a body that was gone; on a state only the one under the soil.
    expect(at('Laid')).toBe([`${laidA} 2`, `${laidB} 1`].sort().join(', '));
    expect(at('Laid on a state')).toBe(`${laidA} 1`);
  }, LOOP_MS);

  it('sums the states over the rides: the bodies seen in each, those that showed a status there, what was laid there and by whose rides', () => {
    const states = stateLines(rides);
    expect(states.map((s) => s.state)).toEqual([`Digger under ${MOVE_ACT}`, `Walker ${GROUND_POSE} tell`, `Wing air ${MOVE_ACT}`]);
    expect(states[0]).toEqual({ state: `Digger under ${MOVE_ACT}`, bodies: 2, shown: { root: 2 }, laid: { [laidA!]: 2 }, weapons: [held, other] });
    expect(states[1]).toEqual({ state: `Walker ${GROUND_POSE} tell`, bodies: 2, shown: { root: 2 }, laid: {}, weapons: [] });
    expect(states[2]).toEqual({ state: `Wing air ${MOVE_ACT}`, bodies: 2, shown: {}, laid: {}, weapons: [] });
    expect(result.states).toEqual(states);
    expect(cells(`| Digger under ${MOVE_ACT} | `)).toEqual([`Digger under ${MOVE_ACT}`, '2', 'root 2', `${laidA} 2`, `${held}, ${other}`]);
    expect(result.text).toContain(`3 states were seen; 1 of them never showed a status and had none laid: Wing air ${MOVE_ACT}.`);
  }, LOOP_MS);

  it('names beside each weapon the statuses of the plan it never laid', () => {
    const head = cells('| Weapon | Its statuses by the plan | Rides');
    const row = lines.filter((l) => l.startsWith(`| ${held} | `))[1]!.split(' | ').map((c) => c.replace(/^\| | \|$/g, ''));
    expect(row[head.indexOf('Rides')]).toBe('1');
    expect(row[head.indexOf('Hold it')]).toBe('1');
    const never = statusesOf(held, data).filter((status) => status !== laidA && status !== laidB);
    expect(row[head.length - 1]).toBe(never.join(', ') || '-');
  }, LOOP_MS);

  it('fails when a ride never held its weapon, and names it in the table and in the record', () => {
    const none = heldPlan(args, neverSims, { read }, options);
    const bad = heldResult(none, levelRides(none, null), args, io().made, options);
    expect(bad.pass).toBe(false);
    expect(bad.text).toContain('2 never hold the weapon');
    expect(bad.text).toContain('| NEVER HELD |');
    const record = JSON.parse(heldRecordOf(bad, none, { commit: 'c', tree: 't', srcTree: 's', dataHash: data.hash, table: null })) as { pass: boolean; notWell: { weapon: string; level: LevelId; why: string }[] };
    expect(record.pass).toBe(false);
    expect(record.notWell).toEqual([held, other].map((weapon) => ({ weapon, level: first, window: WINDOW_NAME, seed: seedFrom, why: 'never held' })));
    expect(heldResult(none, [], args, io().made, options).pass).toBe(false);
  }, LOOP_MS);

  it('writes a record of the commit, the trees, the data, the weapons, the levels and every ride with what it held', () => {
    const record = JSON.parse(heldRecordOf(result, plan, { commit: 'c', tree: 't', srcTree: 's', dataHash: data.hash, table: 'x/held.md' })) as Record<string, unknown> & { rides: Record<string, unknown>[] };
    expect(record).toMatchObject({ commit: 'c', tree: 't', srcTree: 's', dataHash: data.hash, table: 'x/held.md', pass: true, ridesCount: 2, weapons: [held, other], levels: [first], windows: [WINDOW_NAME], notWell: [] });
    expect(record['states']).toEqual(result.states);
    expect(record.rides.map((r) => r['weapon'])).toEqual([held, other]);
    expect(record.rides[0]).toMatchObject({ level: first, window: WINDOW_NAME, seed: seedFrom, end: OWN_END, noEnd: false, thrown: null, well: true, held: rides[0]!.held });
  }, LOOP_MS);

  it('gives the same table when the rides are ridden in shares and put back in order, each weapon\'s ride its own', () => {
    const of = 2;
    const shares = Array.from({ length: of }, (_, index) => JSON.parse(JSON.stringify(levelRides(plan, { index, of }))) as LevelRide[]).reverse();
    const again = heldResult(plan, gatherRides(plan, shares), args, io().made, options);
    expect(again.text).toBe(result.text);
    expect(() => gatherRides(plan, shares.slice(1))).toThrow(/hold 0 rides/);
  }, LOOP_MS);
});
