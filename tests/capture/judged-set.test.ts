// The parts of `node tools/judged.mjs` with no ride in them: the plan of each unit it sets, the window of each
// planned view, the views as the config holds them once set, the folder's README, a replay's file name, what
// a state gives the finders, and the start of a ride in a named window. The rides themselves are the
// command's (three of about 45 seconds each for the two units of the first level), not this file's.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FOLDER, PLAN, README, readme, readmeEntries, replaysNamed, viewsSet, windowsOfUnit } from '../../tools/judged.mjs';
import { FINDERS } from '../../tools/lib/judged-find.mjs';
import { SCREEN_LISTS, endScreen, factsOf, fileWord, replayName, windowStart } from '../../tools/lib/judged-ride.mjs';
import { CLIP, configWindows, kindOf, replayFitsWindow, viewLacks } from '../../tools/lib/views-read.mjs';
import { JUDGED_DIR, REPLAY_DIR, REPLAY_DIRS, committedReplays } from '../../tools/lib/replay-run.mjs';
import * as sim from '../../src/sim/index';
import * as windowRule from '../../src/ui/window-rule';
import * as hudTop from '../../src/ui/hud-top';
import * as dataIndex from '../../src/data/index';
import * as flow from '../../src/ui/flow';
import { CAP_ROW, WINDOW_NAME } from '../../bots/command';

const ROOT = join(import.meta.dirname, '../..');
type View = Record<string, unknown> | null;
type Config = { seed: number; windows: Record<string, { width: number; height: number }>; units: Record<string, { views: Record<string, View>; viewsNote?: string }> };
const real = (): Config => JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windows = configWindows(real()) as Record<string, { width: number; height: number }>;
const windowNames = Object.keys(windows);
const data = sim.buildData();
const level = sim.firstRideStart(data).level;
const plan = PLAN as Record<string, { rider: string; views: Record<string, string>; clipSeconds: number }>;
const FIRST_SCREEN = 'firstScreen';

describe('the plan of the units this command sets', () => {
  it('names a view of the config for every rule, a rule there is for every view of a ride, and one clip a unit', () => {
    const cfg = real();
    for (const [unit, p] of Object.entries(plan)) {
      expect(Object.keys(p.views), unit).toEqual(Object.keys(cfg.units[unit]!.views));
      for (const [view, rule] of Object.entries(p.views)) {
        if (rule !== FIRST_SCREEN) expect(Object.hasOwn(FINDERS, rule), `${unit}.${view}: ${rule}`).toBe(true);
      }
      expect(Object.keys(p.views).filter((v) => kindOf(v) === 'clip'), unit).toEqual([CLIP]);
      expect(p.clipSeconds, unit).toBeGreaterThan(0);
    }
  });

  it('gives every planned view a window of the config: its own, or the unit\'s first still\'s where the table leaves it open', () => {
    const cfg = real();
    for (const unit of Object.keys(plan)) {
      const got = windowsOfUnit(unit, cfg) as Record<string, string>;
      const views = cfg.units[unit]!.views;
      const firstStill = Object.entries(views).find(([name, v]) => kindOf(name) === 'still' && typeof v?.window === 'string')![1]!.window;
      for (const [name, window] of Object.entries(got)) {
        expect(windowNames, `${unit}.${name}`).toContain(window);
        expect(window, `${unit}.${name}`).toBe(typeof views[name]!.window === 'string' ? views[name]!.window : firstStill);
      }
    }
  });

  it('refuses a unit with no views and a unit whose stills name no window', () => {
    expect(() => windowsOfUnit('no-such-unit', real())).toThrow(/There is no unit "no-such-unit"/);
    const cfg = real();
    const [unit] = Object.keys(plan) as [string];
    for (const v of Object.values(cfg.units[unit]!.views)) if (v) v.window = null;
    expect(() => windowsOfUnit(unit, cfg)).toThrow(/No still of .* names a window/);
  });
});

describe('a unit\'s views once set', () => {
  const [unit] = Object.keys(plan) as [string];
  const cfg = real();
  const [aWindow, otherWindow] = windowNames as [string, string];
  const ride = { name: replayName(level, plan[unit]!.rider, cfg.seed, aWindow) };
  const found: Record<string, Record<string, unknown>> = {};
  let step = 0;
  for (const [name, rule] of Object.entries(plan[unit]!.views)) {
    step += 1;
    found[name] = rule === FIRST_SCREEN ? { window: otherWindow, rule, screen: 'title', moment: 'first_ride' } : { window: aWindow, seed: cfg.seed, level, step, second: step / data.stepHz, words: 'x', rule, ride };
  }
  const set = viewsSet(unit, cfg, found, FOLDER) as Record<string, Record<string, unknown>>;

  it('keeps the table\'s words, takes the values found, and drops who the view waited on', () => {
    for (const [name, view] of Object.entries(set)) {
      const before = cfg.units[unit]!.views[name]!;
      expect(view.shows, name).toBe(before.shows);
      expect(Object.hasOwn(view, 'waitsOn'), name).toBe(false);
      expect(view.window, name).toBe(found[name]!.window);
      if (found[name]!.rule === FIRST_SCREEN) {
        expect([view.screen, view.moment], name).toEqual(['title', 'first_ride']);
        continue;
      }
      expect([view.seed, view.level, view.second, view.replay], name).toEqual([cfg.seed, level, found[name]!.second, `${FOLDER}/${ride.name}`]);
      expect(view.lengthSeconds, name).toBe(kindOf(name) === 'clip' ? plan[unit]!.clipSeconds : undefined);
    }
  });

  it('gives views that lack nothing, by the same reading the list and the views command use', () => {
    for (const [name, view] of Object.entries(set)) expect(viewLacks({ name, kind: kindOf(name), view }, windowNames), name).toEqual([]);
  });

  it('leaves a view it found nothing for as the config holds it', () => {
    const [first, ...rest] = Object.keys(found) as [string, ...string[]];
    const part = viewsSet(unit, cfg, { [first]: found[first]! }, FOLDER) as Record<string, View>;
    for (const name of rest) expect(part[name], name).toEqual(cfg.units[unit]!.views[name]);
  });

  it('writes the end\'s screen on a view of a ride\'s end, and takes an earlier ride\'s end off a view that names none now', () => {
    const [first] = Object.keys(found).filter((n) => found[n]!.rule !== FIRST_SCREEN) as [string];
    const withEnd = viewsSet(unit, cfg, { [first]: { ...found[first]!, end: 'Defeat' } }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(withEnd[first]!.end).toBe('Defeat');
    const next: Config = structuredClone(cfg);
    next.units[unit]!.views = withEnd;
    const again = viewsSet(unit, next, { [first]: found[first]! }, FOLDER) as Record<string, Record<string, unknown>>;
    expect(Object.hasOwn(again[first]!, 'end')).toBe(false);
    for (const view of Object.values(set)) expect(Object.hasOwn(view, 'end')).toBe(false);
  });

  it('names the replays of the folder that the config\'s views name, each once', () => {
    const next: Config = structuredClone(cfg);
    expect(replaysNamed(next, FOLDER)).toEqual([]);
    next.units[unit]!.views = set;
    expect(replaysNamed(next, FOLDER)).toEqual([ride.name]);
    expect(replaysNamed(next, 'another-folder')).toEqual([]);
  });
});

describe('the folder\'s README', () => {
  const hz = data.stepHz;
  const rideOf = (window: string, passedOver: string[] = []) => ({
    name: replayName(level, 'none', 1, window), level, rider: 'none', seed: 1, window, capRow: 'computer', passedOver,
    replay: { dataHash: data.hash, steps: hz, checkpoints: [{}, {}], end: { route: 'clear', tick: hz } },
  });
  const [aWindow, otherWindow] = windowNames as [string, string];
  const a = { ...rideOf(aWindow, ['seed 0: w: x still1 (r): never']), end: { title: 'Defeat' } };
  const b = rideOf(otherWindow);
  const found = { unitA: { still1: { ride: a, second: 0.5, step: hz / 2, rule: 'densestCrowd', words: 'most' }, clip: { ride: b, second: 0, step: 0, rule: 'opening', words: 'start' } } };
  const text = readme([a, b], found, hz, 'abc1234', data.hash) as string;

  it('holds a line a replay with its level, rider, seed, window, cap row, data set, length, end and views, and the seeds passed over', () => {
    const entries = readmeEntries(text) as Map<string, string[]>;
    expect([...entries.keys()].sort()).toEqual([a.name, b.name].sort());
    const [line, passed] = entries.get(a.name)!;
    for (const word of [`level ${level}`, 'rider none', 'seed 1', `window ${aWindow}`, 'cap row computer', `data ${data.hash}`, `${hz} steps`, '2 checkpoints', `ends in clear at tick ${hz}`, 'unitA still1 at second 0.5', 'densestCrowd: most']) expect(line, word).toContain(word);
    expect(passed).toContain('seed 0: w: x still1 (r): never');
    expect(line).toContain(`ends in clear at tick ${hz}, on the screen Defeat.`);
    expect(entries.get(b.name)![0]).toContain(`ends in clear at tick ${hz}. Its views`);
    expect(entries.get(b.name)).toHaveLength(1);
    expect(text).toContain('build abc1234');
    expect(text).toContain(`node tools/judged.mjs --set`);
    expect(README).toBe(`${FOLDER}/README.md`);
  });

  it('keeps the lines of replays a later run did not ride, and writes a ridden one\'s line anew', () => {
    const before = readmeEntries(text) as Map<string, string[]>;
    const again = rideOf(aWindow);
    const next = readme([again], { unitA: { still1: { ride: again, second: 0.25, step: hz / 4, rule: 'densestCrowd', words: 'most' } } }, hz, 'def5678', data.hash, new Map([[b.name, before.get(b.name)!]])) as string;
    const entries = readmeEntries(next) as Map<string, string[]>;
    expect(entries.get(b.name)).toEqual(before.get(b.name));
    expect(entries.get(a.name)).toHaveLength(1);
    expect(entries.get(a.name)![0]).toContain('unitA still1 at second 0.25');
    expect(next).toContain('build def5678');
    expect(next).not.toContain('build abc1234');
  });
});

describe('a judged replay\'s file name', () => {
  it('is the level, the rider, the seed and the window in lower case with hyphens', () => {
    expect(fileWord('phoneUpright')).toBe('phone-upright');
    expect(fileWord('A.b c')).toBe('a-b-c');
    const names = new Set<string>();
    for (const window of windowNames) {
      const name = replayName(level, 'none', real().seed, window) as string;
      expect(name).toMatch(/^[a-z0-9-]+\.json$/);
      expect(name).toContain(`-seed-${real().seed}-`);
      expect(name.endsWith(`-${fileWord(window)}.json`)).toBe(true);
      names.add(name);
    }
    expect(names.size).toBe(windowNames.length);
  });
});

describe('what a state gives the finders', () => {
  const view = { x: 0, y: 0, w: 4, h: 2 };
  const enemy = (x: number, y: number, radius = 0.5) => ({ pos: { x, y }, radius });
  const state = (more: Record<string, unknown> = {}) => ({ view, enemies: [], hazards: [], boss: null, run: { overlay: null, pause: null, end: null }, ...more });

  it('counts the enemies whose body touches the view, and the boss\'s marks that lie as a warning', () => {
    const facts = factsOf(state({
      enemies: [enemy(0, 0), enemy(2.4, 0), enemy(2.6, 0), enemy(0, -1.5), enemy(0, 1.6), enemy(-3, 0, 1)],
      hazards: [{ owner: 'boss', phase: 'tell' }, { owner: 'boss', phase: 'live' }, { owner: 'enemies', phase: 'tell' }, { owner: 'boss', phase: 'tell' }],
    }), 7);
    expect(facts).toEqual({ step: 7, inView: 4, overlay: null, stage: null, paused: false, boss: null, bossMarks: 2, ended: false });
  });

  it('says what stops the world and which fight the boss is in', () => {
    const facts = factsOf(state({ boss: { fight: 1, last: true, stage: 'fight', more: 1 }, run: { overlay: { kind: 'chest', stage: 'reveal' }, pause: { since: 3 }, end: { route: 'clear' } } }), 0);
    expect(facts).toMatchObject({ overlay: 'chest', stage: 'reveal', paused: true, ended: true, boss: { fight: 1, last: true, stage: 'fight' } });
    expect(factsOf(state({ run: { overlay: { kind: 'hand' }, pause: null, end: null } }), 0)).toMatchObject({ overlay: 'hand', stage: null });
  });
});

describe('the start of a ride in a named window', () => {
  const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex };
  const rules = { sim, data, load: async (file: string) => modules[file]! };
  const cfg = real();

  it('gives every window of the config a view of its own shape with a top strip, and a cap row of the data', async () => {
    for (const name of windowNames) {
      const start = await windowStart(rules, cfg, name);
      const size = windows[name]!;
      expect(start.view.w / start.view.h, name).toBeCloseTo(size.width / size.height, 9);
      expect(start.view.hudTop, name).toBeCloseTo(start.hudTopShare * start.view.h, 9);
      expect(start.view.hudTop, name).toBeGreaterThan(0);
      expect(() => data.capRow(start.capRow as Parameters<typeof data.capRow>[0]), name).not.toThrow();
      expect(replayFitsWindow({ start: { view: start.view } }, { name, ...size }), name).toBe(true);
    }
  });

  it('gives the riders\' own window the cap row the riders ride it with', async () => {
    expect((await windowStart(rules, cfg, WINDOW_NAME)).capRow).toBe(CAP_ROW);
  });

  it('refuses a window the config does not hold', async () => {
    await expect(windowStart(rules, cfg, 'no-such-window')).rejects.toThrow(/There is no window "no-such-window"/);
  });
});

describe('the committed replays that M4\'s proof plays', () => {
  it('are the riders\' folder and the judged list\'s, the riders\' first, each in name order; a folder that is not there holds none', () => {
    expect(REPLAY_DIRS).toEqual([REPLAY_DIR, JUDGED_DIR]);
    expect(FOLDER).toBe(JUDGED_DIR);
    // Two folders of this test's own, under the folder git ignores.
    const base = `out/work/test-judged-set-${process.pid}`;
    const [one, two] = [`${base}/one`, `${base}/two`];
    try {
      for (const dir of [one, two]) mkdirSync(join(ROOT, dir), { recursive: true });
      for (const file of [`${one}/b.json`, `${one}/a.json`, `${one}/README.md`, `${two}/c.json`]) writeFileSync(join(ROOT, file), '{}');
      expect(committedReplays([one, two])).toEqual([`${one}/a.json`, `${one}/b.json`, `${two}/c.json`]);
      expect(committedReplays([two, `${base}/not-there`, one])).toEqual([`${two}/c.json`, `${one}/a.json`, `${one}/b.json`]);
      expect(committedReplays([`${base}/not-there`])).toEqual([]);
    } finally {
      rmSync(join(ROOT, base), { recursive: true, force: true });
    }
    // The folders of the repo as they stand: every file named lies in one of the two and is a .json.
    for (const file of committedReplays() as string[]) expect(REPLAY_DIRS.some((dir: string) => file.startsWith(`${dir}/`)) && file.endsWith('.json'), file).toBe(true);
  });
});

describe('the screen a ride ends on', () => {
  const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };
  const rules = { load: async () => flow };
  type Listed = { id: string; title?: string };
  const listed = (SCREEN_LISTS as string[]).flatMap((file) => (JSON.parse(io.read(file)) as { screens: Listed[] }).screens);
  /** As much of a state as the game's own pick of the screen reads at a run's end. */
  const ended = (route: string) => ({ run: { end: { route, tick: 1 }, overlay: null, pause: null }, gold: { chestGoldAtEnd: 0 }, boss: null });

  it('is the screen the game\'s own flow picks, with the name the plan\'s list gives it: one name for a clear, another for a death', async () => {
    const titles: string[] = [];
    for (const route of ['clear', 'death']) {
      const state = ended(route);
      const picked = flow.runScreen(state as unknown as Parameters<typeof flow.runScreen>[0], flow.freshRunUi());
      const end = await endScreen(rules, io, state);
      expect(end).toEqual({ id: picked.id, moment: picked.moment, title: listed.find((s) => s.id === picked.id)!.title, route });
      expect(typeof end.title).toBe('string');
      titles.push(end.title);
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('refuses a ride that is not over', async () => {
    await expect(endScreen(rules, io, { run: { end: null } })).rejects.toThrow(/is not over/);
  });
});
