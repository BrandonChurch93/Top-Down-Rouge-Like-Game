// The game's calls of the frame interface (src/capture/game-interface.ts), on the fake Game of ./fake/game.ts:
// the real loop of the rules with the fake's modules, no browser. Every expected number is read from the
// data, from the config or from the run itself.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { DEATH_MOMENT, deathMomentCalls, gameCalls, installGameInterface, refuseReplayFile } from '../../src/capture/game-interface';
import type { Game } from '../../src/contracts/game';
import { DATA_SET_HASH, settings } from '../../src/data/index';
import { REPLAY_FORMAT, ReplayDataSetError, ReplayFormatError, buildData, createSim, firstRideStart, ticksOf } from '../../src/sim/index';
import type { InputBody, ReplayFile } from '../../src/sim/index';
import { settingRow } from '../../src/ui/settings-rows';
import { createFakeGame } from './fake/game';
import type { FakeWindow } from './fake/game';
import { buildModules } from './fake/modules';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests ride the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test, none on the
 * runner's own limit).
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const data = buildData();
const hz = data.stepHz;

/** The windows by name: the sizes of config/showcase.json, touch and device scale of the plan's reference shapes. */
function windows(): Record<string, FakeWindow> {
  const sizes = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).windows as Record<string, { width?: number; height?: number }>;
  const shapes = JSON.parse(readFileSync(join(ROOT, 'src', 'scenes', 'test', 'plan-values.json'), 'utf8')).windows as Record<string, { touch: boolean; deviceScale: number }>;
  const out: Record<string, FakeWindow> = {};
  for (const [name, size] of Object.entries(sizes)) {
    if (typeof size.width !== 'number' || typeof size.height !== 'number' || !shapes[name]) continue;
    out[name] = { width: size.width, height: size.height, touch: shapes[name].touch, deviceScale: shapes[name].deviceScale };
  }
  return out;
}

function fake(window = 'wide', endHold?: number) {
  return createFakeGame({ windows: windows(), window, ...(endHold === undefined ? {} : { endHold }) });
}

/** The same game, with a run's end read as a death: what the capture asks before it passes the death moment. */
function asDeath(game: Game): Game {
  return { ...game, state: () => { const s = game.state(); return s === null || s.run.end === null ? s : { ...s, run: { ...s.run, end: { ...s.run.end, route: 'death' } } }; } };
}

/** The screen the fake shows at the end of the whole ride. */
const endScreenId = (): string => (whole.end!.route === 'clear' ? 'victory' : 'defeat');

/** A run of the fake's modules with steering, a pick on each hand and a Pause, for `stop` steps or to its end. */
function handMade(seed: number, stop: number | null, buildCommit?: string, keptAlive = false): ReplayFile {
  const start = firstRideStart();
  if (keptAlive) start.keptAlive = true;
  const run = createSim(start, seed, 'computer', buildModules(), buildCommit === undefined ? { data } : { data, buildCommit });
  let n = 0;
  while (stop === null ? run.state.run.end === null : n < stop) {
    const inputs: InputBody[] = [];
    const open = run.state.run.overlay;
    if (n % hz === 0) inputs.push({ type: 'steer', x: ((n * 37) % 2001) - 1000, y: ((n * 91) % 2001) - 1000 });
    if (open !== null && open.kind === 'hand' && run.state.run.gateTick === open.inputFrom) inputs.push({ type: 'pick', position: open.handNo % open.cards.length });
    if (n === 2 * hz) inputs.push({ type: 'pause' });
    if (n === 3 * hz) inputs.push({ type: 'resume' });
    run.step(inputs);
    n += 1;
  }
  return run.replay();
}

let whole: ReplayFile;
let short: ReplayFile;
/** Steps enough for the first hand of the fake's director and a pick on it: two minutes of the wave clock. */
const SHORT_STEPS = 2 * 60 * hz;

beforeAll(() => {
  whole = handMade(7, null);
  short = handMade(7, SHORT_STEPS);
});

describe('the hand-made replays of the fake', () => {
  it('hold a hand, a pick and checkpoints, and the whole one an end', () => {
    expect(short.steps).toBe(SHORT_STEPS);
    expect(short.inputs.some((i) => i.type === 'pick')).toBe(true);
    expect(short.checkpoints.some((c) => c.why === 'afterPick')).toBe(true);
    expect(whole.end).not.toBeNull();
    expect(whole.steps).toBeGreaterThan(short.steps);
  });
});

describe('loadReplay', () => {
  it('loads an object, starts its run at step 0 and says what it holds', async () => {
    const game = fake();
    const calls = gameCalls(game);
    const info = await calls.loadReplay(short);
    expect(info).toMatchObject({ name: null, seed: short.seed, capRow: short.capRow, level: short.start.level, modelWay: false, steps: short.steps, inputs: short.inputs.length, checkpoints: short.checkpoints.length, at: 0 });
    expect(calls.run()).toMatchObject({ step: 0, end: null });
    expect(calls.screen().id).toBe('hud');
  });

  it('loads by a name under replays/ through the page\'s fetch, and refuses a name that is a path', async () => {
    const asked: string[] = [];
    const calls = gameCalls(fake(), { fetchReplay: async (name) => { asked.push(name); return structuredClone(short); } });
    const info = await calls.loadReplay('warrior-la1-1');
    expect(asked).toEqual(['warrior-la1-1']);
    expect(info.name).toBe('warrior-la1-1');
    await expect(calls.loadReplay('../secret')).rejects.toThrow(/name/);
    expect(asked).toEqual(['warrior-la1-1']);
  });

  it('refuses another data set and another format by name, before a step', async () => {
    const game = fake();
    const calls = gameCalls(game);
    await expect(calls.loadReplay({ ...structuredClone(short), dataHash: 'another-data-set' })).rejects.toBeInstanceOf(ReplayDataSetError);
    await expect(calls.loadReplay({ ...structuredClone(short), format: REPLAY_FORMAT + 1 })).rejects.toBeInstanceOf(ReplayFormatError);
    expect(game.state()).toBeNull();
    expect(calls.replayInfo()).toBeNull();
    expect(() => refuseReplayFile(null)).toThrow(/no replay file/);
    expect(() => refuseReplayFile({ format: REPLAY_FORMAT, dataHash: DATA_SET_HASH })).toThrow(/not whole/);
    expect(refuseReplayFile(short)).toBe(short);
  });
});

describe('toTick and checkReplay', () => {
  it('steps to a tick with no picture between, and the page\'s checkpoints equal the file\'s', async () => {
    const game = fake();
    const calls = gameCalls(game);
    await calls.loadReplay(whole);
    const half = Math.floor(whole.steps / 2);
    const mid = calls.toTick(half);
    expect(mid.step).toBe(half);
    expect(game.seen.draws).toHaveLength(0);
    const part = calls.checkReplay();
    expect(part).toMatchObject({ equal: true, whole: false, endEqual: null, difference: null });
    expect(part.made).toBe(whole.checkpoints.filter((c) => c.gateTick < half).length);
    const end = calls.toTick(whole.steps);
    expect(end.step).toBe(whole.steps);
    expect(end.end).toEqual(whole.end);
    expect(calls.checkReplay()).toMatchObject({ equal: true, whole: true, made: whole.checkpoints.length, matched: whole.checkpoints.length, endEqual: true });
    expect(calls.stateHash()).toBe(whole.checkpoints[whole.checkpoints.length - 1]!.hash);
    // The state is the Game's own, handed on untouched.
    expect(calls.gameState()).toBe(game.state());
    expect(calls.gameState()?.run.end).toEqual(whole.end);
    expect(() => calls.toTick(whole.steps + 1)).toThrow(/beyond/);
  });

  it('goes back by starting again, and comes to the same hash', async () => {
    const calls = gameCalls(fake());
    await calls.loadReplay(short);
    const at = Math.floor(short.steps / 3);
    const first = calls.toTick(at).hash;
    calls.toTick(short.steps);
    const again = calls.toTick(at);
    expect(again.step).toBe(at);
    expect(again.hash).toBe(first);
  });

  it('counts on the world tick and on the wave clock when asked', async () => {
    const calls = gameCalls(fake());
    await calls.loadReplay(short);
    // The run was paused for a second: the world stood, the steps went on.
    const world = calls.toTick(4 * hz, 'world');
    expect(world.tick).toBe(4 * hz);
    expect(world.step).toBeGreaterThan(world.tick);
    const wave = calls.toTick(60 * hz, 'wave');
    expect(wave.wave).toBe(60 * hz);
    expect(() => calls.toTick(short.steps * 2, 'wave')).toThrow(/beyond/);
  });

  it('says where a changed replay parts from the page', async () => {
    const bent: ReplayFile = structuredClone(short);
    const pick = bent.inputs.findIndex((i) => i.type === 'pick');
    bent.inputs.splice(pick, 1);
    const calls = gameCalls(fake());
    await calls.loadReplay(bent);
    calls.toTick(bent.steps);
    const check = calls.checkReplay();
    expect(check.equal).toBe(false);
    expect(check.difference).not.toBeNull();
    expect(check.matched).toBeLessThan(check.recorded);
  });

  it('needs a replay and a run', () => {
    const calls = gameCalls(fake());
    expect(() => calls.toTick(1)).toThrow(/No replay/);
    expect(() => calls.checkReplay()).toThrow(/No replay/);
    expect(calls.run()).toBeNull();
    expect(calls.stateHash()).toBeNull();
    expect(calls.gameState()).toBeNull();
    expect(calls.gameReplay()).toBeNull();
    expect(calls.advance(3)).toBeNull();
  });
});

describe('the run by hand', () => {
  it('startRun, queueInputs and advance give the replay\'s hashes, and gameReplay gives the run back', async () => {
    const calls = gameCalls(fake());
    const start = calls.startRun(structuredClone(short.start), short.seed, short.capRow);
    expect(start.step).toBe(0);
    calls.queueInputs(short.inputs);
    const end = calls.advance(short.steps)!;
    expect(end.step).toBe(short.steps);
    const record = calls.gameReplay()!;
    expect(record.inputs).toEqual(short.inputs);
    expect(record.checkpoints).toEqual(short.checkpoints);
    expect(calls.replayInfo()).toBeNull();
    expect(() => calls.advance(-1)).toThrow(/whole number/);
  });

  it('says of a replay whether its ride was a test\'s with the knight kept alive, and starts it with the file\'s switch (RunStart.keptAlive, Contract 3)', async () => {
    const calls = gameCalls(fake());
    expect((await calls.loadReplay(short)).keptAlive).toBe(false);
    expect(Object.hasOwn(short.start, 'keptAlive')).toBe(false);
    const kept = handMade(short.seed, SHORT_STEPS, undefined, true);
    expect(kept.start.keptAlive).toBe(true);
    expect((await calls.loadReplay(kept)).keptAlive).toBe(true);
    calls.toTick(kept.steps);
    expect(calls.checkReplay()).toMatchObject({ equal: true, whole: true, matched: kept.checkpoints.length });
  });

  it('plays a replay under the file\'s own build name, so that the page meets its checkpoints (Game.startRun, Contract 3)', async () => {
    const name = 'a-build-name';
    const named = handMade(short.seed, SHORT_STEPS, name);
    expect(named.buildCommit).toBe(name);
    expect(named.checkpoints).not.toEqual(short.checkpoints);
    const calls = gameCalls(fake());
    expect((await calls.loadReplay(named)).buildCommit).toBe(name);
    expect(calls.gameState()!.meta.buildCommit).toBe(name);
    calls.toTick(named.steps);
    expect(calls.checkReplay()).toMatchObject({ equal: true, whole: true, matched: named.checkpoints.length });
    // Backwards is from the start again: the name is given again with it.
    calls.toTick(0);
    expect(calls.gameState()!.meta.buildCommit).toBe(name);
    // By hand: the name where one is given, the app's own where not.
    calls.startRun(structuredClone(named.start), named.seed, named.capRow, name);
    expect(calls.gameState()!.meta.buildCommit).toBe(name);
    calls.startRun(structuredClone(named.start), named.seed, named.capRow);
    expect(calls.gameState()!.meta.buildCommit).toBe(short.buildCommit);
  });

  it('hands a diagnostic view\'s name on to the Game where the Game has the call, and has no call where it has none', () => {
    expect('setDiagnostic' in gameCalls(fake())).toBe(false);
    const asked: string[] = [];
    const calls = gameCalls(Object.assign(fake(), { setDiagnostic: (view: string) => { asked.push(view); } }));
    calls.setDiagnostic!('standins');
    calls.setDiagnostic!('none');
    expect(asked).toEqual(['standins', 'none']);
    // The scene's own refusal of a name it has no view for comes through as it is.
    const refusing = gameCalls(Object.assign(fake(), { setDiagnostic: (view: string) => { throw new Error(`no view "${view}"`); } }));
    expect(() => refusing.setDiagnostic!('windows')).toThrow(/no view "windows"/);
  });

  it('hands the word of Flashing on to the Game where the Game has the calls, refuses a word that is none of its choices, and has no call where it has none', () => {
    expect('setFlashing' in gameCalls(fake())).toBe(false);
    expect('flashing' in gameCalls(fake())).toBe(false);
    // The choices are the settings table's own (game-plan/GAME-PLAN-settings.md l.36), read, not typed.
    const row = settingRow('flashing');
    if (row === null || row.kind !== 'choice') throw new Error('The settings table holds no choices for flashing.');
    const choices = [...row.choices];
    const set: string[] = [];
    let told: string | null = null;
    const calls = gameCalls(Object.assign(fake(), { flashings: () => [...choices], setFlashing: (word: string) => { set.push(word); }, world: () => ({ flashing: told }) }));
    expect(calls.flashing!()).toEqual({ choices, told: null });
    for (const word of choices) calls.setFlashing!(word);
    expect(set).toEqual(choices);
    // What the scene was told is read from the app's door to the world, not from what was asked.
    told = choices[1]!;
    expect(calls.flashing!().told).toBe(choices[1]);
    expect(() => calls.setFlashing!('bright')).toThrow(new RegExp(`no choice "bright".*${choices.join(', ')}`));
    expect(set).toEqual(choices);
    // A Game that names its choices and has no door's report: the word told is not known, and says so.
    const blind = gameCalls(Object.assign(fake(), { flashings: () => [...choices], setFlashing: () => undefined }));
    expect(blind.flashing!()).toEqual({ choices, told: null });
  });

  it('hands the share of Screen shake on to the Game where the Game has the call, refuses a share outside the row\'s ends, and has no call where it has none', () => {
    // The floors builder's want (kit/REQUESTS.md; the lead's cap46 of Dec 10, 2026, 1:53 AM MT): a maker of
    // stills draws a ride with the scene's shake off, by setScreenShake as setFlashing is.
    expect('setScreenShake' in gameCalls(fake())).toBe(false);
    expect('screenShake' in gameCalls(fake())).toBe(false);
    // The row's ends are the settings table's own (game-plan/GAME-PLAN-settings.md, `screen_shake_pct`), read, not typed.
    const row = settingRow('screen_shake_pct');
    if (row === null || row.kind !== 'range') throw new Error('The settings table holds no range for screen_shake_pct.');
    const ends = [row.least, row.most];
    const set: number[] = [];
    let told: number | null = null;
    let stored = row.most;
    // The app's report of its display doors (src/app/game.ts, displayDoors): the row is found by the scene's member that takes it.
    const doors = () => [
      { setting: 'vfx_brightness_pct', member: 'setBrightness', told: row.least - row.step, stored: row.least - row.step, values: [row.least - row.step] },
      { setting: 'screen_shake_pct', member: 'setScreenShake', told, stored, values: [...ends] },
    ];
    const calls = gameCalls(Object.assign(fake(), { setScreenShake: (pct: number) => { set.push(pct); stored = pct; }, displayDoors: doors }));
    expect(calls.screenShake!()).toEqual({ ends, told: null, stored: row.most });
    for (const pct of [row.least, row.least + row.step, row.most]) calls.setScreenShake!(pct);
    expect(set).toEqual([row.least, row.least + row.step, row.most]);
    // What the scene was told is read from the app's report, not from what was asked.
    told = row.least;
    stored = row.least;
    expect(calls.screenShake!()).toEqual({ ends, told: row.least, stored: row.least });
    for (const bad of [row.least - row.step, row.most + row.step, Number.NaN]) expect(() => calls.setScreenShake!(bad), String(bad)).toThrow(new RegExp(`Screen shake.*${row.least} to ${row.most}`));
    expect(() => (calls.setScreenShake as (pct: unknown) => void)('off')).toThrow(/Screen shake/);
    expect(set).toEqual([row.least, row.least + row.step, row.most]);
    // A Game that has the call and no report of its doors: the share is handed on, and what was told is not known, and says so.
    const blindSet: number[] = [];
    const blind = gameCalls(Object.assign(fake(), { setScreenShake: (pct: number) => { blindSet.push(pct); } }));
    blind.setScreenShake!(row.least);
    expect(blindSet).toEqual([row.least]);
    expect(blind.screenShake!()).toEqual({ ends: [], told: null, stored: null });
    expect(() => blind.setScreenShake!(Number.NaN)).toThrow(/Screen shake/);
    // A report that holds no door of the shake says nothing of it either.
    const doorless = gameCalls(Object.assign(fake(), { setScreenShake: () => undefined, displayDoors: () => doors().slice(0, 1) }));
    expect(doorless.screenShake!()).toEqual({ ends: [], told: null, stored: null });
  });

  it('turns the app\'s autopilot on for a file and off for a live run, where the Game has the call', async () => {
    const said: string[] = [];
    const base = fake();
    const startRun = base.startRun.bind(base);
    const game = Object.assign(base, {
      playback: (on: boolean) => { said.push(`playback ${on}`); },
      startRun: (...given: Parameters<Game['startRun']>) => { said.push('startRun'); return startRun(...given); },
    });
    const calls = gameCalls(game);
    await calls.loadReplay(short);
    expect(said).toEqual(['playback true', 'startRun']);
    // Backwards is from the start again, and the file plays again under the autopilot.
    calls.toTick(2 * hz);
    calls.toTick(hz);
    expect(said).toEqual(['playback true', 'startRun', 'playback true', 'startRun']);
    calls.startRun(structuredClone(short.start), short.seed, short.capRow);
    expect(said.slice(-2)).toEqual(['playback false', 'startRun']);
  });

  it('meets a file\'s checkpoints on a Game that speaks to the rules of its own accord unless a file plays', async () => {
    // The app tells the rules what a player's page tells them (the top strip's number at a change of bar,
    // src/app/core.ts, step()) unless its autopilot is on; here a Pause stands in for that input.
    const ownAccord = (): Game => {
      const base = fake();
      const advance = base.advance.bind(base);
      let auto = false;
      let spoke = false;
      return Object.assign(base, {
        playback: (on: boolean) => { auto = on; spoke = false; },
        advance: (steps: number) => {
          const state = base.state();
          if (!auto && !spoke && state !== null && state.run.gateTick >= hz) {
            spoke = true;
            base.queueInputs([{ tick: state.run.gateTick, type: 'pause' }]);
          }
          return advance(steps);
        },
      });
    };
    const calls = gameCalls(ownAccord());
    await calls.loadReplay(short);
    calls.toTick(hz);
    calls.toTick(short.steps);
    expect(calls.checkReplay()).toMatchObject({ equal: true, whole: true, matched: short.checkpoints.length });
    // A live run is the Game's own again: the same steps part from the file's.
    const live = ownAccord();
    live.startRun(structuredClone(short.start), short.seed, short.capRow, short.buildCommit);
    live.queueInputs(short.inputs);
    live.advance(hz);
    live.advance(short.steps - hz);
    expect(live.replay()!.checkpoints.map((c) => c.hash)).not.toEqual(short.checkpoints.map((c) => c.hash));
  });

  it('counts the sound events of the run', async () => {
    const calls = gameCalls(fake());
    expect(calls.soundCounts()).toEqual({});
    await calls.loadReplay(short);
    calls.toTick(short.steps);
    const counts = calls.soundCounts();
    const picks = short.inputs.filter((i) => i.type === 'pick').length;
    expect(counts.handPicked).toBe(picks);
    expect(counts.handOpened).toBeGreaterThanOrEqual(picks);
  });
});

describe('the window, the text size and the screens', () => {
  it('sets a window by name and by size, and the text size', () => {
    const game = fake();
    const calls = gameCalls(game);
    const all = windows();
    calls.setWindow('phoneUpright');
    expect(calls.layout()).toMatchObject({ widthPx: all.phoneUpright!.width, heightPx: all.phoneUpright!.height, capRow: 'phone' });
    const ask = { width: all.ipad!.width, height: all.ipad!.height, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } };
    calls.setWindow(ask);
    expect(calls.layout()).toMatchObject({ widthPx: ask.width, heightPx: ask.height, capRow: 'ipad' });
    expect(game.seen.windows).toEqual(['phoneUpright', ask]);
    expect(() => calls.setWindow('no-such-window')).toThrow(/no window/);
    const pct = data.number('text_size_pct');
    calls.setTextSize(pct);
    expect(calls.layout().scale).toBe(pct / 100);
  });

  it('hands on the focus the Game gives, and reads it without moving it', () => {
    const game = fake();
    const calls = gameCalls(game);
    // The fake's focus with no key and no button used yet: none. The call hands on what the Game says.
    expect(calls.focus()).toBe(null);
    const first = game.controls()[0]!.id;
    const before = game.screen();
    let asked = 0;
    const told = gameCalls(Object.assign(game, { focus: () => { asked += 1; return first; } }));
    expect(told.focus()).toBe(first);
    expect(asked).toBe(1);
    expect(game.screen()).toEqual(before);
  });

  it('opens a screen by id and moment, and plays both routes to a run by the controls', () => {
    const calls = gameCalls(fake());
    expect(calls.openScreen('title', 'returning_main')).toEqual({ id: 'title', moment: 'returning_main' });
    const game = fake();
    const route = gameCalls(game);
    const seen: string[] = [];
    route.openScreen('title', 'returning_main');
    for (let guard = 0; guard < 8 && route.run() === null; guard++) {
      seen.push(route.screen().id);
      game.press(route.controls()[0]!.id);
    }
    expect(seen).toEqual(['title', 'main_menu', 'land_view', 'loadout']);
    expect(route.screen().id).toBe('hud');
    expect(game.state()!.run.gateTick).toBe(0);
    route.openScreen('title', 'first_ride');
    expect(route.run()).toBeNull();
    game.press(route.controls()[0]!.id);
    expect(route.screen().id).toBe('hud');
    expect(() => route.openScreen('no_such_screen')).toThrow(/no screen/);
  });

  it('seeds the next run started from a screen, once', () => {
    const game = fake();
    const calls = gameCalls(game);
    calls.seedNextRun(short.seed);
    calls.openScreen('title', 'first_ride');
    game.press('menu.title.ride');
    expect(calls.gameReplay()!.seed).toBe(short.seed);
    calls.openScreen('title', 'first_ride');
    game.press('menu.title.ride');
    expect(calls.gameReplay()!.seed).not.toBe(short.seed);
    expect(() => calls.seedNextRun(0.5)).toThrow(/whole number/);
  });
});

describe('one frame, and info', () => {
  it('draws one picture with the interface on or off', async () => {
    const game = fake();
    const canvas = { toDataURL: (type: string) => `data:${type};base64,` };
    const calls = gameCalls(game, { canvas });
    await calls.loadReplay(short);
    calls.toTick(hz);
    const on = await calls.renderGame();
    expect(on).toMatchObject({ interface: true, alpha: 1, screen: { id: 'hud' }, widthPx: calls.layout().widthPx });
    expect(on.run!.step).toBe(hz);
    const off = await calls.renderGame({ interface: false, alpha: 0.5 });
    expect(off).toMatchObject({ interface: false, alpha: 0.5 });
    expect(game.seen.draws).toEqual([{ interface: true, alpha: 1 }, { interface: false, alpha: 0.5 }]);
    await expect(calls.renderGame({ alpha: 2 })).rejects.toThrow(/alpha/);
    expect(await calls.gamePng({ interface: false })).toBe('data:image/png;base64,');
    expect(game.seen.draws).toHaveLength(3);
    await expect(gameCalls(game).gamePng()).rejects.toThrow(/canvas/);
  });

  // THE DOOR THAT DRAWS A STILL TRUE (the lead's order of Dec 5, 2026, 2:24 AM MT; work/reports/capture_replay_builder.md):
  // a still by game.draw() with no word is painted at alpha 0 and its view is a tick late; gamePng with no word
  // asks the whole step (alpha at the top of its range, the same the page's loop reaches at a step's end) with
  // the interface, and reads the canvas after that one drawing and before any other.
  it('gamePng with no word draws the picture once at the whole step with the interface, and reads the canvas after it', async () => {
    const game = fake();
    const read: number[] = [];
    const canvas = { toDataURL: (type: string) => { read.push(game.seen.draws.length); return `data:${type};base64,`; } };
    const calls = gameCalls(game, { canvas });
    await calls.loadReplay(short);
    calls.toTick(hz);
    await calls.gamePng();
    const whole = (await calls.renderGame()).alpha;
    expect(game.seen.draws[0]).toEqual({ interface: true, alpha: whole });
    expect(whole).toBeGreaterThan(0);
    await expect(calls.renderGame({ alpha: whole + whole })).rejects.toThrow(/alpha/);
    expect(read).toEqual([game.seen.draws.length - 1]);
  });

  it('lists the stand-ins of the scene and of the screens in info()', async () => {
    const game = fake();
    const calls = gameCalls(game);
    await calls.loadReplay(short);
    calls.toTick(short.steps);
    const info = calls.info().game as Record<string, unknown>;
    expect(info.standIns).toEqual(game.standIns());
    expect(info.dataHash).toBe(DATA_SET_HASH);
    expect(info.replayFormat).toBe(REPLAY_FORMAT);
    expect(info.replay).toMatchObject({ steps: short.steps, at: short.steps });
    const counts = calls.soundCounts();
    expect(info.soundEventsFired).toBe(Object.values(counts).reduce((a, b) => a + b, 0));
    expect(info.soundEventsHeard).toBe(Object.keys(counts).length);
  });
});

describe('installGameInterface', () => {
  it('lays the game\'s calls beside Phase 0\'s and takes none away', async () => {
    const said: unknown[] = [];
    const base = {
      ready: Promise.resolve(),
      info: () => ({ mode: 'capture', scene: 'phase-0' }),
      setWindow: (ask: unknown) => { said.push(ask); },
      render: () => 'phase-0 frame',
      seek: (t: number) => t,
    };
    const game = fake();
    const api = installGameInterface(game, { base });
    await api.ready;
    expect(api.render()).toBe('phase-0 frame');
    expect(api.seek(3)).toBe(3);
    const info = api.info() as Record<string, unknown>;
    expect(info).toMatchObject({ mode: 'capture', scene: 'phase-0' });
    expect((info.game as { screen: unknown }).screen).toEqual({ id: 'title', moment: 'first_ride' });
    api.setWindow('ipad');
    expect(said).toEqual(['ipad']);
    expect(api.layout().capRow).toBe('ipad');
    for (const call of ['loadReplay', 'toTick', 'setWindow', 'setTextSize', 'openScreen', 'stateHash', 'soundCounts', 'renderGame', 'info'] as const) {
      expect(typeof api[call]).toBe('function');
    }
  });
});

describe('clock and advanceUntil', () => {
  it('stops after the step at which a hand opens, the minute changes or the run ends', async () => {
    const calls = gameCalls(fake());
    expect(calls.clock()).toBeNull();
    await calls.loadReplay(whole);
    const first = calls.advanceUntil(whole.steps);
    // The replay pauses after two seconds: the first stop is the step that took the Pause.
    expect(first.taken).toBe(2 * hz + 1);
    expect(first.screen.id).toBe('pause');
    expect(first.clock).toMatchObject({ step: first.taken, paused: true });
    const met = new Set<string>([first.screen.id]);
    let minutes = 0;
    let now = first;
    for (let stops = 1; !now.clock!.ended && stops < whole.steps; stops++) {
      const minute = now.clock!.minute;
      now = calls.advanceUntil(whole.steps - now.clock!.step);
      met.add(now.screen.id);
      if (now.clock!.minute !== minute) minutes += 1;
    }
    expect([...met]).toEqual(expect.arrayContaining(['pause', 'hud', 'level_up']));
    // Every change of the wave clock's minute was a stop: as many as the run's last minute.
    expect(minutes).toBe(now.clock!.minute);
    expect(now.clock).toMatchObject({ step: whole.steps, ended: true });
    expect(now.screen.id).toBe(whole.end!.route === 'clear' ? 'victory' : 'defeat');
    expect(calls.checkReplay().equal).toBe(true);
    expect(calls.advanceUntil(0)).toMatchObject({ taken: 0 });
  });

  // kit/addenda/012, rule 4 (the death moment): after a death the app holds the field's screen for some calls of
  // the loop. The fake's ride ends by a clear, so the tests read its end as a death (asDeath) and have the fake
  // hold its screen for a second of calls; the moment's length is handed to the capture as the data would.
  it('takes a run that ended by death on to the screen of its end, and counts the rules\' steps alone', async () => {
    const calls = gameCalls(asDeath(fake('wide', hz)), { endMomentCalls: hz });
    await calls.loadReplay(whole);
    let taken = 0;
    let now = calls.advanceUntil(whole.steps);
    taken += now.taken;
    for (let stops = 1; !now.clock!.ended && stops < whole.steps; stops++) {
      now = calls.advanceUntil(whole.steps - now.clock!.step);
      taken += now.taken;
    }
    expect(taken).toBe(whole.steps);
    expect(now.clock).toMatchObject({ step: whole.steps, ended: true });
    expect(now.screen.id).toBe(endScreenId());
    expect(calls.checkReplay().equal).toBe(true);
    // Asked again after the end, it takes nothing and the screen stays.
    expect(calls.advanceUntil(0)).toMatchObject({ taken: 0, screen: { id: endScreenId() } });
  });

  it('goes to a ride\'s last step and shows the screen of its end there, and the field\'s screen a step before', async () => {
    for (const hold of [undefined, hz]) {
      const calls = gameCalls(asDeath(fake('wide', hold)), { endMomentCalls: hz });
      await calls.loadReplay(whole);
      expect(calls.toTick(whole.steps - 1)).toMatchObject({ step: whole.steps - 1, end: null });
      expect(calls.screen().id, `hold ${hold}`).not.toBe(endScreenId());
      expect(calls.toTick(whole.steps)).toMatchObject({ step: whole.steps });
      expect(calls.screen().id, `hold ${hold}`).toBe(endScreenId());
      expect(calls.checkReplay().equal, `hold ${hold}`).toBe(true);
      // From the start in one call, and once more where it stands: the same.
      expect(calls.toTick(0)).toMatchObject({ step: 0 });
      expect(calls.toTick(whole.steps)).toMatchObject({ step: whole.steps });
      expect(calls.screen().id, `hold ${hold}`).toBe(endScreenId());
      expect(calls.toTick(whole.steps)).toMatchObject({ step: whole.steps });
      expect(calls.screen().id, `hold ${hold}`).toBe(endScreenId());
    }
  });

  it('calls nothing more after an end that is no death, and no more than the moment\'s length after a death', async () => {
    // No death: the held screen stays, for the capture passes the moment of a death alone.
    const clear = gameCalls(fake('wide', hz), { endMomentCalls: hz });
    await clear.loadReplay(whole);
    expect(clear.toTick(whole.steps)).toMatchObject({ step: whole.steps, end: whole.end });
    expect(clear.screen().id).toBe('hud');
    // A death whose screen comes later than the moment's length: the capture stops at that length and says nothing.
    const late = gameCalls(asDeath(fake('wide', hz + 2)), { endMomentCalls: hz });
    await late.loadReplay(whole);
    late.toTick(whole.steps);
    expect(late.screen().id).toBe('hud');
    // Two calls short of the screen: one more leaves the field's screen, the next brings the end's.
    late.advance(1);
    expect(late.screen().id).toBe('hud');
    late.advance(1);
    expect(late.screen().id).toBe(endScreenId());
    // No length handed and none in the data: no call.
    const none = gameCalls(asDeath(fake('wide', hz)), { endMomentCalls: 0 });
    await none.loadReplay(whole);
    none.toTick(whole.steps);
    expect(none.screen().id).toBe('hud');
  });

  it('says by name that a call of the loop after the end took a step of the rules', async () => {
    const game = asDeath(fake('wide', hz));
    let after = 0;
    // A game that is wrong: after the end its count of steps goes on.
    const wrong: Game = {
      ...game,
      state: () => { const s = game.state(); return s === null || s.run.end === null ? s : { ...s, run: { ...s.run, gateTick: s.run.gateTick + after } }; },
      advance: (steps) => { if (game.state()?.run.end != null) after += steps; game.advance(steps); },
    };
    const calls = gameCalls(wrong, { endMomentCalls: hz });
    await calls.loadReplay(whole);
    expect(() => calls.toTick(whole.steps)).toThrow(new RegExp(`after the run's end at step ${whole.steps} took a step of the rules \\(the run stands at step ${whole.steps + 1}\\)`));
  });

  it('reads the moment\'s length from the data by its name, in ticks, and none where the data has no such setting', () => {
    expect(deathMomentCalls({})).toBe(0);
    expect(deathMomentCalls({ [DEATH_MOMENT]: { value: 'a word' } })).toBe(0);
    for (const ticks of [1, hz, 2 * hz + 1]) expect(deathMomentCalls({ [DEATH_MOMENT]: { value: ticks / hz } })).toBe(ticksOf(ticks / hz));
    expect(deathMomentCalls({ [DEATH_MOMENT]: { value: 1 } })).toBe(hz);
    const ofData = (settings as Record<string, { value: unknown } | undefined>)[DEATH_MOMENT];
    expect(deathMomentCalls()).toBe(ofData === undefined ? 0 : ticksOf(ofData.value as number));
  });
});
