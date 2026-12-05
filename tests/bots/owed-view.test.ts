// The silent fall, closed (the lead's order of Dec 5, 2026, 1:24 AM MT): `viewOf` and `bar` of the app's window
// rule are owed to every command and ride of bots/. Before, a caller that handed neither rode the hand view
// {w, h, hudTop}: the ground under a share, with no tray's foot and no strip of the bar ahead, a view no player
// sees, and nothing said so. Now each entrance throws, as tools/lib/judged-ride.mjs (recordRide) does.
// Nothing is typed: the level, the seed and the windows are the data's, the plan's and the config's.
import { describe, expect, it } from 'vitest';
import * as simIndex from '../../src/sim/index';
import type { CapRowName, RunStart, SimData } from '../../src/sim/contract/index';
import { barViewOf } from '../../bots/bar-view';
import type { BarRule } from '../../bots/bar-view';
import { SHOWCASE_FILE, WINDOW_NAME, parseArgs, runCommand, startWindow } from '../../bots/command';
import type { HudStrip, SimApi } from '../../bots/command';
import { HOLDS_STATUS, heldPlan } from '../../bots/held';
import { LEVELS_RIDER, levelRide, levelsCommand, levelsPlan, levelsSetup, parseLevelsArgs, rideWindows } from '../../bots/levels-ride';
import type { LevelsOptions, WindowRule } from '../../bots/levels-ride';
import { MODEL_FILE, readModelSeeds } from '../../bots/plan';
import { recordCommand } from '../../bots/record';
import { DoubleSim, appRule, appView } from './doubles';
import { LEVEL_ID, data, read } from './files';
import { LOOP_MS, PACK_MS } from './limits';

/** The words every refusal holds: the two things owed, by their names. */
const OWED = /`viewOf` and `bar`/;
const seedFrom = readModelSeeds(read(MODEL_FILE)).value.from;
const starts: RunStart[] = [];
const sims: SimApi = {
  buildData: simIndex.buildData, buildModules: simIndex.buildModules, viewOf: simIndex.viewOf, EVENT_TYPES: simIndex.EVENT_TYPES,
  stubModules: simIndex.stubModules, MODULE_NAMES: simIndex.MODULE_NAMES,
  createSim: (start: RunStart, seed: number, capRow: CapRowName, _modules, options?: { data?: SimData }) => {
    starts.push(start);
    return new DoubleSim(start, seed, capRow, { ticks: data.stepHz, route: 'clear' }, options?.data);
  },
};
const io = (readme = '') => ({ read: (file: string): string => (file === 'replays/README.md' ? readme : read(file)), write: (): void => undefined });
const README = `# Replays\n- \`one-none-seed-0.json\`: level ${LEVEL_ID}, rider none, seed ${seedFrom}. It proves: a run plays again.\n`;

/** The app's rule, and what a caller of before handed: nothing, the share alone, or all but one of the two. */
const rule = appRule();
const none = undefined as unknown as WindowRule & HudStrip;
const shareAlone = { shareOf: rule.shareOf, familyOf: rule.familyOf, from: rule.from } as WindowRule & HudStrip;
const noView = { ...shareAlone, bar: rule.bar } as WindowRule & HudStrip;
const noBar = { ...shareAlone, viewOf: rule.viewOf } as WindowRule & HudStrip;
const without = [['no rule', none], ['the share alone', shareAlone], ['no viewOf', noView], ['no bar', noBar]] as const;

describe('a command or a ride that is handed no view of the app', () => {
  it.each(without)('%s: the command of the table and the recording throw, and no run is made', (_name, handed) => {
    const before = starts.length;
    const args = parseArgs(['--level', LEVEL_ID, '--seeds', '1', '--rider', 'none']);
    expect(() => startWindow(simIndex, { read }, data, handed)).toThrow(OWED);
    expect(() => runCommand(args, sims, io(), '', '', handed)).toThrow(OWED);
    expect(() => recordCommand('replays', sims, io(README), '', '', handed)).toThrow(OWED);
    expect(starts.length).toBe(before);
  }, LOOP_MS);

  it.each(without)('%s: the windows, the setup and the plans of the levels throw, and a ride of a setup without it names the throw', (_name, handed) => {
    const before = starts.length;
    const first = ['--levels', LEVEL_ID];
    expect(() => rideWindows(simIndex, { read }, data, handed)).toThrow(OWED);
    expect(() => levelsSetup(sims, { read }, LEVELS_RIDER, undefined, '', handed)).toThrow(OWED);
    expect(() => levelsPlan(parseLevelsArgs(first), sims, { read }, { windowRule: handed })).toThrow(OWED);
    expect(() => levelsCommand(parseLevelsArgs(first), sims, io(), { windowRule: handed })).toThrow(OWED);
    expect(() => heldPlan(parseLevelsArgs([...first, '--holds', HOLDS_STATUS]), sims, { read }, { windowRule: handed })).toThrow(OWED);
    const whole = levelsSetup(sims, { read }, LEVELS_RIDER, undefined, '', rule);
    const window = rideWindows(simIndex, { read }, data, rule)[0]!;
    const lost = levelRide({ ...whole, windowRule: handed }, LEVEL_ID, window, seedFrom);
    expect(lost.thrown?.message).toMatch(OWED);
    expect(lost.end).toBeNull();
    expect(starts.length).toBe(before);
  }, LOOP_MS);

  it('throws as well where a caller of before named no options and no rule at all', () => {
    const first = parseLevelsArgs(['--levels', LEVEL_ID]);
    const noOptions = undefined as unknown as LevelsOptions;
    expect(() => levelsPlan(first, sims, { read }, noOptions)).toThrow(OWED);
    expect(() => levelsCommand(first, sims, io(), noOptions)).toThrow(OWED);
    expect(() => barViewOf(undefined as unknown as BarRule, data, LEVEL_ID, () => simIndex.viewOf(1, data))).toThrow(OWED);
  }, PACK_MS);
});

describe('with the app\'s rule', () => {
  const showcase = (JSON.parse(read(SHOWCASE_FILE)) as { windows: Record<string, { width: number; height: number }> }).windows;

  it('the command\'s window holds the app\'s whole view of each kind of bar', () => {
    const made = startWindow(simIndex, { read }, data, rule);
    expect(made.view).toEqual(appView(WINDOW_NAME, showcase[WINDOW_NAME]!, data));
    expect(made.share).toBe(rule.shareOf(WINDOW_NAME, showcase[WINDOW_NAME]!));
  }, PACK_MS);

  it('each window of the levels holds the app\'s whole view, and a run starts on the view of the level\'s first bar', () => {
    const windows = rideWindows(simIndex, { read }, data, rule);
    expect(windows.length).toBeGreaterThan(0);
    for (const w of windows) expect(w.view).toEqual(appView(w.name, w.box, data));
    const before = starts.length;
    const window = windows[0]!;
    const ride = levelRide(levelsSetup(sims, { read }, LEVELS_RIDER, undefined, '', rule), LEVEL_ID, window, seedFrom);
    expect(ride.thrown).toBeNull();
    expect(starts.length).toBe(before + 1);
    expect(starts[before]!.view).toEqual(barViewOf(rule.bar, data, LEVEL_ID, (kind) => appView(window.name, window.box, data, kind)).start);
  }, LOOP_MS);
});
