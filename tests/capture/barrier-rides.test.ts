// T50, by the lead's word of Dec 5, 2026, 3:01 PM MT (the mapper's row O1671): (1) THE WORD THAT RIDES A LEVEL
// OUTSIDE THE JUDGED LIST AND KEEPS ITS REPLAY (`node tools/judged.mjs --ride`: rideAsk, rideKept, ridesRecord,
// keptLine) and (2) THE FACT THAT A BARRIER STANDS AMONG THE MOMENTS (tools/lib/judged-ride.mjs: barriersOf,
// raiseBook, raisesOf, raiseWords, and `barriers`, `barriersInView` of factsOf; `node tools/views.mjs --moments`
// prints each raise by raiseWords).
// The fact is held three ways: by doubles (what is read of a state, what a book keeps over the steps); on the
// REAL FIELD in the REAL LOOP (a barrier raised by field.raise inside a run of the first level, the run's own
// replay file played again by raisesOf: the tick is the field's, the steps are counted beside the play); and
// in the record of a kept ride. The word is held by its refusals and by ONE ride of the data's level after the
// first through the real loop, kept in a folder git ignores and played again from the file it wrote.
// No number of the game is typed: the windows and the seed are config/showcase.json's, the levels the data's,
// the sizes and the lengths settings and sums of them, the words the contract's lists. The sizes of the
// doubles' views and shapes are this file's own (a 4 by 2 view), as tests/capture/judged-set.test.ts has them.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { RIDES_OUT, RIDES_RECORD, WORDS, keptLine, main, rideAsk, rideKept, ridesRecord } from '../../tools/judged.mjs';
import { barriersOf, chestShowOf, factsOf, firstChestFault, raiseBook, raiseWords, raisesOf, replayName } from '../../tools/lib/judged-ride.mjs';
import { REPLAY_DIRS, checkFile } from '../../tools/lib/replay-run.mjs';
import { configWindows } from '../../tools/lib/views-read.mjs';
import * as bots from '../../bots/index';
import { CAP_ROW } from '../../bots/command';
import * as showData from '../../src/app/chest-show/data';
import * as showPlayer from '../../src/app/chest-show/player';
import * as dataIndex from '../../src/data/index';
import * as simState from '../../src/sim/contract/state';
import * as sim from '../../src/sim/index';
import { BARRIER_WHATS, solidCapsule, solidCircle } from '../../src/sim/contract/index';
import type { BarrierAsk, Ctx, Modules, ReplayFile, State } from '../../src/sim/contract/index';
import * as flow from '../../src/ui/flow';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its last test rides a whole level through the real loop and plays the ride three times more (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop). Raised from
 * 600,000 by the lead's ruling of Dec 7, 2026, 2:21 PM MT: the ride took 521.2 s run alone (MEASURED Dec 7,
 * 11:38 to 11:55 AM MT, tests/capture on 2d99baa9) and 793.9 s beside a whole npm test (STATED by the floors
 * builder, on 8915e724), so the old limit stood fifteen percent over the run alone. To undo: this one constant.
 */
const RIDE_LIMIT_MS = 1_200_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
type Config = { seed: number; windows: Record<string, { width: number; height: number }> };
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windowNames = Object.keys(configWindows(cfg) as Record<string, unknown>);
const data = sim.buildData();
const levels = bots.everyLevel(data) as string[];
const riders = [...bots.RIDER_NAMES] as string[];
const firstLevel = sim.firstRideStart(data).level;
const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };
const modules: Record<string, object> = {
  'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': bots, 'src/ui/flow.ts': flow,
  'src/app/chest-show/player.ts': showPlayer, 'src/app/chest-show/data.ts': showData, 'src/sim/contract/state.ts': simState,
};
const rules = { sim, data, load: async (file: string) => modules[file]! };

type Raise = { id: number; what: string | null; owner: string; step: number; tick: number | null; until: number; x: number; y: number; inViewStep: number | null; endStep: number | null };
type Standing = { id: number; what: string | null; owner: string; from: number | null; until: number; x: number; y: number; inView: boolean };

describe('the fact that a barrier stands, read of a state', () => {
  const view = { x: 0, y: 0, w: 4, h: 2 };
  const state = (barriers?: object[]) => ({
    view, enemies: [], hazards: [], boss: null, run: { overlay: null, pause: null, end: null }, rider: { vel: { x: 0, y: 0 } },
    build: { derived: { mountSpeed: 1 }, weapons: [] }, ...(barriers === undefined ? {} : { field: { barriers } }),
  });
  const circle = (x: number, y: number, r = 0.5) => ({ kind: 'circle', x, y, r });

  it('gives none for a state whose field holds none, and for a state of a field with no list', () => {
    expect(barriersOf(state())).toEqual([]);
    expect(barriersOf(state([]))).toEqual([]);
    expect(factsOf(state(), 0)).toMatchObject({ barriers: '', barriersInView: 0 });
  });

  it('gives each barrier in the field\'s order with its id, what it is, whose, the tick of its raise, the tick it stands until and its middle', () => {
    const [ridge, block] = BARRIER_WHATS;
    const got = barriersOf(state([
      { id: 7, class: 'barrier', shape: circle(1, 0), until: 90, owner: 'boss', what: block, from: 30 },
      { id: 9, class: 'barrier', shape: circle(-1, 0.5), until: 120, owner: 'enemies', ownerId: 4, what: ridge, from: 45 },
    ])) as Standing[];
    expect(got).toEqual([
      { id: 7, what: block, owner: 'boss', from: 30, until: 90, x: 1, y: 0, inView: true },
      { id: 9, what: ridge, owner: 'enemies', from: 45, until: 120, x: -1, y: 0.5, inView: true },
    ]);
  });

  it('makes up no word and no tick: a barrier whose maker said not what, of a field that wrote no tick, has neither', () => {
    const got = barriersOf(state([{ id: 3, class: 'barrier', shape: circle(0, 0), until: 60, owner: 'director' }])) as Standing[];
    expect(got).toEqual([{ id: 3, what: null, owner: 'director', from: null, until: 60, x: 0, y: 0, inView: true }]);
  });

  it('says a barrier is in the view where its shape touches it: a circle by its radius, a capsule by its spine and its radius each way', () => {
    const seen = (shape: object) => (barriersOf(state([{ id: 1, class: 'barrier', shape, until: 1, owner: 'field' }])) as Standing[])[0]!.inView;
    // The view reaches 2 each way along x and 1 each way along y.
    expect(seen(circle(2.4, 0))).toBe(true);
    expect(seen(circle(2.6, 0))).toBe(false);
    expect(seen(circle(0, -1.4))).toBe(true);
    expect(seen(circle(0, 1.6))).toBe(false);
    // A capsule lying along x reaches hx + r along x and r along y; standing along y, the other way round.
    expect(seen({ kind: 'capsule', x: 3.4, y: 0, hx: 1, hy: 0, r: 0.5 })).toBe(true);
    expect(seen({ kind: 'capsule', x: 3.6, y: 0, hx: 1, hy: 0, r: 0.5 })).toBe(false);
    expect(seen({ kind: 'capsule', x: 3.4, y: 0, hx: 0, hy: 1, r: 0.5 })).toBe(false);
    expect(seen({ kind: 'capsule', x: 0, y: -2.4, hx: 0, hy: -1, r: 0.5 })).toBe(true);
  });

  it('stands among what a state gives the finders: each barrier as id:what, and how many touch the view', () => {
    const [ridge] = BARRIER_WHATS;
    const facts = factsOf(state([
      { id: 7, class: 'barrier', shape: circle(0, 0), until: 90, owner: 'boss', what: ridge, from: 30 },
      { id: 8, class: 'barrier', shape: circle(9, 9), until: 90, owner: 'boss' },
    ]), 5);
    expect(facts).toMatchObject({ step: 5, barriers: `7:${ridge},8:`, barriersInView: 1 });
  });
});

describe('the raises of a ride, kept step by step', () => {
  const view = { x: 0, y: 0, w: 4, h: 2 };
  const at = (barriers: object[], over: object = view) => ({ view: over, field: { barriers } });
  const [what] = BARRIER_WHATS;
  const near = { id: 5, class: 'barrier', shape: { kind: 'circle', x: 1, y: 0, r: 0.5 }, until: 40, owner: 'boss', what, from: 11 };
  const far = { id: 6, class: 'barrier', shape: { kind: 'circle', x: 9, y: 0, r: 0.5 }, until: 99, owner: 'enemies', from: 12 };

  it('keeps a raise from the first step it stands after to the first step it stands after no more, with the first step it is in the view', () => {
    const book = raiseBook();
    book.note(at([]), 0);
    book.note(at([]), 1);
    book.note(at([near]), 2);
    book.note(at([near, far]), 3);
    // The view rides to the far one: it is in the view from this step, and the near one stays so.
    book.note(at([near, far], { ...view, x: 7 }), 4);
    book.note(at([far], { ...view, x: 7 }), 5);
    book.note(at([far]), 6);
    expect(book.raises as Raise[]).toEqual([
      { id: 5, what, owner: 'boss', step: 2, tick: 11, until: 40, x: 1, y: 0, inViewStep: 2, endStep: 5 },
      { id: 6, what: null, owner: 'enemies', step: 3, tick: 12, until: 99, x: 9, y: 0, inViewStep: 4, endStep: null },
    ]);
  });

  it('keeps a barrier that never touched the view as never seen, and an id that stands again as a raise of its own', () => {
    const book = raiseBook();
    book.note(at([far]), 1);
    book.note(at([]), 2);
    book.note(at([far]), 3);
    expect((book.raises as Raise[]).map((r) => [r.step, r.inViewStep, r.endStep])).toEqual([[1, null, 2], [3, null, null]]);
  });

  it('says a raise in one line: the second and the step, what and whose, the tick of the raise, whether a picture shows it, how long it stood', () => {
    const hz = data.stepHz;
    const raise: Raise = { id: 5, what, owner: 'boss', step: 2 * hz, tick: 2 * hz - 1, until: 9 * hz, x: 0, y: 0, inViewStep: 2 * hz, endStep: 3 * hz };
    expect(raiseWords(raise, hz)).toBe(`second 2.00 (step ${2 * hz}): a barrier stands, the ${what} of boss (id 5), raised at world tick ${2 * hz - 1}, until tick ${9 * hz}; in the view at the raise; stood to second 3.00 (step ${3 * hz})`);
    expect(raiseWords({ ...raise, inViewStep: 4 * hz, endStep: null }, hz)).toContain(`out of the view at the raise, first in it at second 4.00 (step ${4 * hz}); stands at the ride's last step`);
    expect(raiseWords({ ...raise, what: null, tick: null, inViewStep: null }, hz)).toContain('its maker says not what of boss (id 5), raised at world tick not written by this field');
    expect(raiseWords({ ...raise, inViewStep: null }, hz)).toContain('never in the view while it stood');
  });
});

describe('the fact on the real field in the real loop: a barrier raised inside a run, read from the run\'s own replay file', () => {
  const TWO = 1 + 1;
  /** A length of time of the plan, in seconds: any setting in seconds serves (tests/sim/field/barrier-words.test.ts takes the same). */
  const A_WHILE_S = dataIndex.settingNumber('victory_settle_s');
  const R = dataIndex.settingNumber('prop_small_radius_L');
  const [, what] = BARRIER_WHATS;

  /**
   * The real modules with ONE thing more: at a named tick, in the field's own step 15, a maker asks the real
   * field to raise two barriers: one beside the knight (in the view), one a whole view away (out of it).
   * `seen` is told the tick and the ids the field gave.
   */
  const withRaise = (atTick: number, standS: number, seen: (tick: number, near: number, far: number) => void) => (): Modules => {
    const real = sim.buildModules();
    const raise = real.field.raise;
    if (raise === undefined) throw new Error('the field of the real modules has no raise');
    let done = false;
    return {
      ...real,
      field: {
        ...real.field,
        cleanUp(state: State, ctx: Ctx) {
          if (!done && state.clock.tick >= atTick) {
            done = true;
            const until = state.clock.tick + ctx.ticks(standS);
            const { x, y } = state.rider.pos;
            const near: BarrierAsk = { shape: solidCircle(x + R * TWO * TWO, y, R), until, owner: 'boss', what: what! };
            const far: BarrierAsk = { shape: solidCapsule(x + state.view.w, y, R * TWO * TWO, R * TWO, 0), until: until + ctx.ticks(standS) * TWO, owner: 'enemies' };
            seen(state.clock.tick, raise(state, ctx, near), raise(state, ctx, far));
          }
          real.field.cleanUp(state, ctx);
        },
      },
    };
  };

  it('gives each raise at the step it first stands after, with the tick the field wrote, what its maker said, and the step it stood to', () => {
    const start = sim.firstRideStart(data);
    let told = { tick: -1, near: -1, far: -1 };
    const makers = withRaise(Math.round(A_WHILE_S * data.stepHz), A_WHILE_S, (tick, near, far) => { told = { tick, near, far }; });
    const run = sim.createSim(structuredClone(start), cfg.seed, CAP_ROW, makers(), { data, buildCommit: '' });
    // The run stands for three such lengths: the raise after one, the near barrier's end after two; the far
    // barrier is raised for three (its end a whole length past the run's), so it stands at the run's last step.
    const steps = Math.round(A_WHILE_S * data.stepHz) * (TWO + 1);
    const stood: { near: number[]; far: number[] } = { near: [], far: [] };
    for (let step = 0; step < steps; step++) {
      run.step([]);
      const ids = (run.state.field.barriers ?? []).map((b) => b.id);
      if (ids.includes(told.near)) stood.near.push(step + 1);
      if (ids.includes(told.far)) stood.far.push(step + 1);
    }
    expect(told.tick).toBeGreaterThan(0);
    expect(stood.near.length).toBeGreaterThan(0);
    expect(stood.near.at(-1)!).toBeLessThan(steps);
    expect(stood.far.at(-1)!).toBe(steps);
    const file = JSON.parse(JSON.stringify(run.replay())) as ReplayFile;
    // The file is played again by the same makers: the rules are the real ones, the maker stands in for an enemy.
    const read = raisesOf({ sim: { ...sim, buildModules: makers }, data }, file) as { raises: Raise[]; hash: string; end: object | null };
    expect(read.hash).toBe(run.hash());
    expect(read.end).toBeNull();
    expect(read.raises.map((r) => r.id)).toEqual([told.near, told.far]);
    const [near, far] = read.raises as [Raise, Raise];
    // The tick is the field's own (Barrier.from), the one the maker raised in; the word is the maker's.
    expect(near).toMatchObject({ what, owner: 'boss', tick: told.tick, step: stood.near[0], inViewStep: stood.near[0], endStep: stood.near.at(-1)! + 1 });
    expect(far).toMatchObject({ what: null, owner: 'enemies', tick: told.tick, step: stood.far[0], inViewStep: null, endStep: null });
    expect(near.until).toBe(told.tick + Math.round(A_WHILE_S * data.stepHz));
    // And the same state gives the finders the fact: after the raise's step both stand, one in the view (in the
    // field's order, the newest first: the far one was raised second).
    const again = sim.createSim(structuredClone(file.start), file.seed, file.capRow, makers(), { data, buildCommit: file.buildCommit ?? '' });
    for (let step = 0; step < near.step; step++) again.step([]);
    expect(factsOf(again.state, near.step)).toMatchObject({ barriers: `${told.far}:,${told.near}:${what}`, barriersInView: 1 });
  });

  it('a run of the real rules alone, where no maker raises one, holds none', () => {
    const run = sim.createSim(structuredClone(sim.firstRideStart(data)), cfg.seed, CAP_ROW, sim.buildModules(), { data, buildCommit: '' });
    for (let step = 0; step < Math.round(A_WHILE_S * data.stepHz); step++) run.step([]);
    expect(raisesOf({ sim, data }, JSON.parse(JSON.stringify(run.replay())) as ReplayFile).raises).toEqual([]);
  });
});

describe('the word that rides a level outside the judged list: what it is asked', () => {
  const [level, other] = levels.filter((l) => l !== firstLevel) as [string, string];
  const [rider] = riders as [string];
  const ask = (a: Record<string, unknown>) => rideAsk(a, cfg, levels, riders);

  it('is a word of the command, with its rider, its windows and its folder', () => {
    expect(WORDS).toMatchObject({ ride: 'value', rider: 'value', window: 'value', out: 'value', seed: 'value' });
  });

  it('takes the levels and the rider asked; with no more said, every window of the config, the config\'s seed and a folder git ignores', () => {
    expect(ask({ ride: `${level}, ${other},${level}`, rider })).toEqual({ levels: [level, other], rider, windows: windowNames, seed: cfg.seed, out: RIDES_OUT });
    expect(RIDES_OUT.startsWith('out/work/')).toBe(true);
    const [first, second] = windowNames as [string, string];
    expect(ask({ ride: level, rider, window: `${second},${first}`, seed: String(cfg.seed + 1), out: './work/rides/barriers/' })).toEqual({ levels: [level], rider, windows: [second, first], seed: cfg.seed + 1, out: 'work/rides/barriers' });
  });

  it('refuses a level the data does not hold, a rider bots/ does not hold and a window the config does not hold, each with the list', () => {
    expect(() => ask({ ride: 'no-such-level', rider })).toThrow(`there is no level "no-such-level". The levels are: ${levels.join(', ')}.`);
    expect(() => ask({ ride: true, rider })).toThrow(/--ride takes levels of the data/);
    expect(() => ask({ ride: level })).toThrow(`--ride takes --rider, one of: ${riders.join(', ')}.`);
    expect(() => ask({ ride: level, rider: 'nobody' })).toThrow(/there is no rider "nobody"/);
    expect(() => ask({ ride: level, rider, window: 'no-window' })).toThrow(`there is no window "no-window". The windows are: ${windowNames.join(', ')}.`);
    expect(() => ask({ ride: level, rider, seed: 'x' })).toThrow(/--seed takes a whole number/);
  });

  it('never keeps a ride in a folder of committed replays: the riders\' and the judged list\'s are each written by their own command', () => {
    for (const dir of REPLAY_DIRS as string[]) {
      expect(() => ask({ ride: level, rider, out: dir })).toThrow(`${dir}/ is a folder of committed replays`);
      expect(() => ask({ ride: level, rider, out: `./${dir}/more/` })).toThrow(`${dir}/ is a folder of committed replays`);
      expect(ask({ ride: level, rider, out: `${dir}-beside` }).out).toBe(`${dir}-beside`);
    }
  });

  it('goes with its own words alone, and its words go with it alone: refused before anything is ridden', async () => {
    await expect(main({ _: [], ride: level, rider, tries: '2' })).rejects.toThrow(/--ride goes with --rider, --window, --seed, --out alone, and --tries was given/);
    await expect(main({ _: [], ride: level, rider, set: 'sample' })).rejects.toThrow(/--set was given/);
    await expect(main({ _: [], set: 'sample', rider })).rejects.toThrow(/--rider goes with --ride alone/);
    await expect(main({ _: [], check: true, out: 'x' })).rejects.toThrow(/--check takes no other word/);
  });

  it('keeps the record of a folder: the rides of this run, and the earlier ones that still lie there and were not ridden again, in name order', () => {
    const earlier = [{ file: 'b.json', seed: 1 }, { file: 'gone.json', seed: 1 }, { file: 'c.json', seed: 1 }, null, { seed: 3 }];
    const ridden = [{ file: 'c.json', seed: 2 }, { file: 'a.json', seed: 2 }];
    expect(ridesRecord(earlier, ridden, (file: string) => file !== 'gone.json')).toEqual([{ file: 'a.json', seed: 2 }, { file: 'b.json', seed: 1 }, { file: 'c.json', seed: 2 }]);
  });
});

describe('the word that rides a level outside the judged list: one ride through the real loop, kept and played again from its file', () => {
  // The level after the data's first (the judged list rides the first alone), in the config's first window, the config's seed.
  const level = levels.filter((l) => l !== firstLevel)[0]!;
  const window = windowNames[0]!;
  const rider = riders[0]!;
  const folder = join(ROOT, 'out', 'work', 'tests', 'barrier-rides');

  it('rides the level in the window, keeps the replay under the judged name of its level, rider, seed and window, and its record says the end and the barriers the file holds', async () => {
    const made = await rideKept(rules, cfg, io, { level, rider, seed: cfg.seed, window, buildCommit: 'a-test' }) as { name: string; replay: ReplayFile; record: Record<string, unknown> & { barriers: Raise[]; end: { route: string; tick: number }; firstChest: { step: number; places: number; due: number | null; stood: number | null } | null } };
    expect(made.name).toBe(replayName(level, rider, cfg.seed, window));
    expect(made.replay.start.level).toBe(level);
    expect(made.replay.seed).toBe(cfg.seed);
    expect(made.replay.end).not.toBeNull();
    // Kept as the command keeps it, then read back: the file plays again equal at every checkpoint and at the end.
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, made.name), `${JSON.stringify(made.replay)}\n`);
    writeFileSync(join(folder, RIDES_RECORD), `${JSON.stringify({ rides: ridesRecord([], [made.record], (file: string) => existsSync(join(folder, file))) })}\n`);
    const file = JSON.parse(readFileSync(join(folder, made.name), 'utf8')) as ReplayFile;
    const again = checkFile(rules, file) as { equal: boolean; checkpoints: number };
    expect(again.equal).toBe(true);
    expect(again.checkpoints).toBeGreaterThan(0);
    // Played once more for its barriers and, in the same play, for what became of its first chest.
    const read = raisesOf(rules, file, { chestShow: await chestShowOf(rules) });
    const record = (JSON.parse(readFileSync(join(folder, RIDES_RECORD), 'utf8')) as { rides: (typeof made.record)[] }).rides[0]!;
    expect(record).toMatchObject({
      file: made.name, level, rider, seed: cfg.seed, window, dataHash: data.hash, buildCommit: 'a-test', steps: file.steps,
      end: file.end, hash: read.hash, checkpoints: again.checkpoints, barriers: read.raises,
    });
    expect(record.end).toEqual(read.end);
    expect(typeof record.endScreen).toBe('string');
    // Every raise of the record lies inside the ride, and its tick is one the field wrote.
    for (const raise of record.barriers) {
      expect(raise.step).toBeGreaterThan(0);
      expect(raise.step).toBeLessThanOrEqual(file.steps);
      expect(Number.isInteger(raise.tick)).toBe(true);
    }
    // THE RIDER OF A KEPT RIDE WAITS THROUGH THE SHOW OF ITS FIRST CHEST, as the judged rider does (the lead's
    // ruling of Dec 7, 2026, 5:54 AM MT: "made by your --ride (taught first to wait through the first chests
    // show, red first)"): the file played again says how long that chest's reveal stood, and it is the length
    // a rider who waits leaves it standing; the record says the same. This ride must hold such a chest, or the
    // lines below would prove nothing.
    const seen = read.firstChest;
    expect(seen).not.toBeNull();
    expect(seen!.due).not.toBeNull();
    expect(seen!.stood).toBe(seen!.due);
    expect(firstChestFault(seen)).toBeNull();
    expect(record.firstChest).toEqual({ step: seen!.step, places: seen!.places, due: seen!.due, stood: seen!.stood });
    const line = keptLine(record, 'a/folder') as string;
    expect(line.startsWith(`a/folder/${made.name}: ${level}, rider ${rider}, seed ${cfg.seed}, ${window}`)).toBe(true);
    expect(line).toContain(`${record.end.route} at step ${file.steps}`);
    expect(line).toContain(record.barriers.length === 0 ? 'no barrier stands in it' : `${record.barriers.length} barrier`);
    expect(line).toContain(`the show of its first chest waited through (it opens on step ${seen!.step}, its reveal stood ${seen!.stood} steps)`);
    // A ride in which no chest opens says so, and one whose first chest owes no show.
    expect(keptLine({ ...record, firstChest: null }, 'a/folder')).toContain('no chest opens in it');
    expect(keptLine({ ...record, firstChest: { ...record.firstChest, due: null, stood: null } }, 'a/folder')).toContain(`its first chest (it opens on step ${seen!.step}) owes no show`);
    rmSync(folder, { recursive: true, force: true });
  });
});
