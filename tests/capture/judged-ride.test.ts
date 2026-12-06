// A ride of the judged list holds the view the app tells (the lead's mail of Dec 4, 2026, 4:46 AM MT; settled
// with the riders by mail at 4:48 and 6:04 AM MT): the rule is the riders' rev's one function, bots/bar-view.ts
// barViewOf, over the app's own rule and view (src/ui/hud-top.ts: barMemoAtStart, barOwedNow, viewInputOf,
// windowView); tools/lib/judged-ride.mjs takes it and holds no line of it. windowStart hands the window's whole
// view under a kind of bar, as the app makes it; recordRide starts the run on the view of the level's first bar
// and hands playRun one teller a ride. Proved twice: by doubles, what is handed to whom; and by one ride of the
// first level through the real loop, played again by the app's own core, which must tell the rules of the view
// what the ride held, at the same ticks. The ride of a level whose bars are of two kinds is the riders' test
// (tests/bots/bar-view.test.ts); it is measured through this recorder by script (the report).
// No number is typed: the windows and the seed are config/showcase.json's, the level the data's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { recordRide, windowStart } from '../../tools/lib/judged-ride.mjs';
import { configWindows } from '../../tools/lib/views-read.mjs';
import * as bots from '../../bots/index';
import { createCore } from '../../src/app/core';
import * as dataIndex from '../../src/data/index';
import * as sim from '../../src/sim/index';
import type { InputEvent, ReplayFile, RunStart, ViewSize } from '../../src/sim/contract/index';
import * as hudTop from '../../src/ui/hud-top';
import * as windowRule from '../../src/ui/window-rule';
import { withFieldZoom } from '../sim/contract/field-zoom-data';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its last test rides a whole level through the real loop twice, the rider's ride and the app's own play
 * of it (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop).
 */
const TWO_RIDES_LIMIT_MS = 480_000;
vi.setConfig({ testTimeout: TWO_RIDES_LIMIT_MS, hookTimeout: TWO_RIDES_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
type Config = { seed: number; windows: Record<string, { width: number; height: number }> };
const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as Config;
const windows = configWindows(cfg) as Record<string, { width: number; height: number }>;
const data = sim.buildData();
const level = sim.firstRideStart(data).level;
const io = { read: (file: string) => readFileSync(join(ROOT, file), 'utf8') };
const textPct = dataIndex.settingNumber('text_size_pct');

const modules: Record<string, object> = { 'src/ui/window-rule.ts': windowRule, 'src/ui/hud-top.ts': hudTop, 'src/data/index.ts': dataIndex, 'bots/index.ts': bots };
const rules = { sim, data, load: async (file: string) => modules[file]! };

/** The app's whole view of a window of the config under a kind of bar: its one call. */
const appView = (name: string, kind?: hudTop.BarKind): ViewSize => {
  const win = windowRule.referenceWindow(name, windows[name]!);
  return hudTop.windowView(win, windowRule.layoutWindow(win), data, textPct, kind);
};
/** The kinds of bar of every fight of the data. */
const everyKind = [...new Set(bots.everyLevel(data).flatMap((id) => data.level(id).fights.map((f) => hudTop.barKindOf(f))))];
const views = (replay: ReplayFile): InputEvent[] => replay.inputs.filter((i) => i.type === 'view');

describe('the start of a ride in a named window, as the app views it', () => {
  it('the data\'s fights are of more than one kind of bar, so that the kinds below are told apart', () => {
    expect(everyKind.length).toBeGreaterThan(1);
  });

  it.each(Object.keys(windows))('%s: hands the app\'s whole view under every kind of bar, and with no kind named the view it starts readers with', async (name) => {
    const start = await windowStart(rules, cfg, name);
    expect(typeof start.viewOfKind).toBe('function');
    expect(start.view).toEqual(appView(name));
    expect(start.viewOfKind()).toEqual(appView(name));
    for (const kind of everyKind) expect(start.viewOfKind(kind), kind).toEqual(appView(name, kind));
    // The rule of the bar's view goes with the start: the app's own module, not a copy.
    expect(start.hudTop).toBe(hudTop);
  });

  it('some window of the config has a part of the HUD over the field, and its start holds it', async () => {
    const over = Object.keys(windows).filter((name) => (appView(name).hudOver ?? []).length > 0);
    expect(over.length).toBeGreaterThan(0);
    for (const name of over) expect((await windowStart(rules, cfg, name)).view.hudOver).toEqual(appView(name).hudOver);
  });
});

/** The view of a run's first tick, as the rules make it. */
type FirstView = ReturnType<typeof sim.viewAtStart>;

/**
 * What a view shows and of which window: its sides, its zoom and its base. Its place is left out: the rules'
 * own first steps set the camera on the knight before a rider is asked, and where it stands is theirs.
 */
const shown = (view: FirstView): Pick<FirstView, 'w' | 'h' | 'zoom' | 'base'> => ({ w: view.w, h: view.h, zoom: view.zoom, base: view.base });

describe('what the recorder hands the riders, by doubles', () => {
  /** A made-up window: its view is as wide as its kind's name is long, so the kinds are told apart. */
  const viewOfKind = (kind?: string): ViewSize => ({ w: (kind ?? '').length, h: 1 });
  const madeStart: ViewSize = { w: sim.viewOf(1, data, 0).w, h: sim.viewOf(1, data, 0).h };
  const ended = { replay: { end: { route: 'clear' } } };

  /** The riders' module with the two calls doubled: what barViewOf is asked, and what playRun is handed. */
  function doubled(teller: (() => unknown) | undefined, withData: typeof data = data) {
    const asked: unknown[][] = [];
    const tellers: unknown[] = [];
    const played: { start: RunStart; options: Record<string, unknown> }[] = [];
    const double = {
      ...bots,
      barViewOf: (...args: unknown[]) => {
        asked.push(args);
        return { start: madeStart, teller: () => { const t = teller?.(); tellers.push(t); return t; } };
      },
      playRun: (run: { state: { view: ViewSize } }, _mind: unknown, options: Record<string, unknown>) => {
        played.push({ start: { view: structuredClone(run.state.view) } as unknown as RunStart, options });
        return ended;
      },
    };
    return { asked, tellers, played, rules: { sim, data: withData, load: async (file: string) => (file === 'bots/index.ts' ? double : modules[file]!) } };
  }
  const ask = { level, rider: bots.RIDER_NAMES[0]!, seed: cfg.seed, start: { view: viewOfKind(), capRow: bots.CAP_ROW, viewOfKind, hudTop } };

  it('asks the riders\' one function with the app\'s rule, the data, the level and the window\'s view of a kind, once a ride', async () => {
    const d = doubled(() => () => null);
    await recordRide(d.rules, io, ask);
    expect(d.asked.length).toBe(1);
    expect(d.asked[0]![0]).toBe(hudTop);
    expect(d.asked[0]![1]).toBe(data);
    expect(d.asked[0]![2]).toBe(level);
    expect(d.asked[0]![3]).toBe(viewOfKind);
  });

  it('starts the run on the view the riders\' function gives for the level\'s first bar, not on the window\'s plain view', async () => {
    const d = doubled(() => () => null);
    await recordRide(d.rules, io, ask);
    expect(d.played.length).toBe(1);
    // What a run stands on at its first tick is the rules' own (src/sim/contract/state.ts, viewAtStart): the
    // start's view as the window, shown at the field zoom's start value, which a ride of the recorder does
    // not give and the rules read from the data (fieldZoomStart: the setting `field_zoom_start`). Both are
    // asked of the rules here, so the test holds at whatever start value the data holds (the lead's rule of
    // Dec 5, 2026, 7:56 PM MT: a test about the view reads the start from the data).
    const zoom = sim.fieldZoomStart({} as RunStart, data);
    const stood = d.played[0]!.start.view as unknown as FirstView;
    expect(shown(stood)).toEqual(shown(sim.viewAtStart(madeStart, zoom)));
    expect(shown(stood)).not.toEqual(shown(sim.viewAtStart(viewOfKind(), zoom)));
    // The window itself is the riders' start at any zoom.
    expect(stood.base.w).toBe(madeStart.w);
    expect(stood.base.h).toBe(madeStart.h);
  });

  // The same at every start value a ride may stand on (the data's own list `field_zoom_start_choices`), each
  // laid as the data's start value beside the data as it stands (tests/sim/contract/field-zoom-data.ts,
  // withFieldZoom: the rules read the start through the data's reader, so a row put in the table alone is
  // not met; the lead's mail of Dec 5, 2026, 11:55 PM MT): the recorder hands the riders' view to the
  // rules untouched, and the rules show it at the data's value (the lead's rule of the same mail: where a
  // rule reads the view, one more test of it at the closer view). No value is typed: the rows are the data's.
  it('at every start value of the field zoom the data lists, the run stands on the riders\' view shown at that value', async () => {
    const rows = sim.fieldZoomChoices(data);
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.some((row) => row < sim.ZOOM_NONE)).toBe(true);
    const sizes = new Set<number>();
    for (const row of rows) {
      // Laid through both of the data's doors (the contract's own helper: the reader `number` and the table).
      const laid = withFieldZoom({ start: row }, data);
      expect(sim.fieldZoomStart({} as RunStart, laid), String(row)).toBe(row);
      const d = doubled(() => () => null, laid);
      await recordRide(d.rules, io, ask);
      const stood = d.played[0]!.start.view as unknown as FirstView;
      expect(shown(stood), String(row)).toEqual(shown(sim.viewAtStart(madeStart, row)));
      expect(stood.zoom, String(row)).toBe(row);
      expect(stood.base.w, String(row)).toBe(madeStart.w);
      sizes.add(stood.w);
    }
    // Each row shows another width of ground: the rows are told apart in the run itself.
    expect(sizes.size).toBe(new Set(rows).size);
  });

  it('hands the ride one teller of its own, and a second ride another', async () => {
    const made: unknown[] = [];
    const d = doubled(() => { const t = () => null; made.push(t); return t; });
    await recordRide(d.rules, io, ask);
    await recordRide(d.rules, io, ask);
    expect(d.tellers.length).toBe(2);
    expect(d.played.map((p) => p.options.tell)).toEqual(made);
    expect(made[0]).not.toBe(made[1]);
  });

  it('hands no teller where the riders\' function gives none: the key is left out', async () => {
    const d = doubled(undefined);
    await recordRide(d.rules, io, ask);
    expect(d.played.length).toBe(1);
    expect('tell' in d.played[0]!.options).toBe(false);
  });

  it('refuses a start that holds no view of a kind: a ride\'s view is never the caller\'s own guess', async () => {
    const d = doubled(() => () => null);
    // A start as it was before the kinds: a caller's cast, since the type refuses it too.
    const bare = { view: viewOfKind(), capRow: bots.CAP_ROW } as unknown as typeof ask.start;
    await expect(recordRide(d.rules, io, { ...ask, start: bare })).rejects.toThrow(/viewOfKind/);
    expect(d.played.length).toBe(0);
  });
});

describe('a recorded ride of the first level and the app\'s own play of it', () => {
  it('the ride begins on the app\'s view of the level\'s first bar, and the app, playing its inputs but the views, tells the rules the same views at the same ticks', async () => {
    const name = bots.WINDOW_NAME;
    const start = await windowStart(rules, cfg, name);
    const fights = data.level(level).fights;
    const replay = (await recordRide(rules, io, { level, rider: bots.RIDER_NAMES[0]!, seed: cfg.seed, start })) as ReplayFile;
    expect(replay.start.view).toEqual(appView(name, hudTop.barMemoAtStart(fights).told));
    expect(replay.end).not.toBeNull();
    // The page's record of that ride: the app's core in the same window, playback off.
    const core = createCore({ window: windowRule.referenceWindow(name, windows[name]!), seed: cfg.seed });
    core.startRun(structuredClone(replay.start), cfg.seed, start.capRow as Parameters<typeof core.startRun>[2], '');
    core.queueInputs(replay.inputs.filter((i) => i.type !== 'view'));
    for (let i = 0; i < replay.steps; i++) core.step();
    const page = core.replay()!;
    expect(views(page)).toEqual(views(replay));
    expect(page.inputs).toEqual(replay.inputs);
    expect(page.end).toEqual(replay.end);
    // What the level's kinds say of the views told: one kind, none told.
    const kinds = new Set(fights.map((f) => hudTop.barKindOf(f)));
    if (kinds.size === 1) expect(views(replay)).toEqual([]);
    else expect(views(replay).length).toBeGreaterThan(0);
  });
});
