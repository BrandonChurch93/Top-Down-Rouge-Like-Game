// The game's additions to the frame interface (kit/05-ARCHITECTURE.md, The frame interface): the calls
// Phase 0 left for later. Every one is a thin call onto Game (src/contracts/game.ts) and onto no inner part
// of the app. Phase 0's calls stay as they are: `installGameInterface` lays these beside them.
//
//   window.showcase.loadReplay(nameOrFile)       a name under replays/, or the replay file's object; it answers when the
//                                                ride's land has entered (landed), so no step is taken before it
//   window.showcase.landed()                     answers when the land of the run on hand has entered: for a run a tool
//                                                starts by startRun and means to draw
//   window.showcase.replayInfo()                 the replay on hand, and where the run stands in it
//   window.showcase.toTick(tick, clock?)         go to a tick of it: from the start, stepping, no picture between
//   window.showcase.checkReplay()                the checkpoints the page made so far against the file's
//   window.showcase.startRun(start, seed, capRow, buildCommit?), queueInputs(inputs), advance(steps)
//   window.showcase.clock()                      the run's clocks and what stands open, with no hash made
//   window.showcase.advanceUntil(steps)          steps one at a time, and stops early after the step at which the
//                                                screen, the open reward or the wave clock's minute changed, or the run ended
//                                                (a run that ended by death is taken on to the screen of its end: passEnd)
//   window.showcase.seedNextRun(seed)            the next run started from a screen takes this seed, once
//   window.showcase.setWindow(nameOrSpec)        a name of `windows`, or { width, height, insets?, touch?, deviceScale? }
//   window.showcase.setTextSize(pct)             the setting text_size_pct
//   window.showcase.openScreen(id, moment?)      a screen by its id in the composed lists, at a moment of it
//   window.showcase.screen(), controls(), layout()
//   window.showcase.focus()                      the id of the control the keys' and the controller's focus stands on
//                                                (Game.focus()): read, never moved; null where there is none
//   window.showcase.stateHash()                  the hash of the rules' state; null outside a run
//   window.showcase.gameState()                  the rules' state itself (Game.state()), for a rider that reads it; null outside a run
//   window.showcase.run()                        where the run stands (step, ticks, phase, overlay, end, hash)
//   window.showcase.gameReplay()                 the run on hand as a replay file
//   window.showcase.soundCounts()                how often each sound event fired
//   window.showcase.setDiagnostic(name)          the level scene's diagnostic view (Game.setDiagnostic), there only
//                                                where the app's Game has the call
//   window.showcase.setFlashing(word)            the setting Flashing set (the app tells the scene at the next drawing)
//   window.showcase.flashing()                   its choices, and the word the scene was last told; both there only
//                                                where the app's Game has the calls
//   window.showcase.setScreenShake(pct)          the setting Screen shake set (the app tells the scene at the next drawing)
//   window.showcase.screenShake()                the row's two ends, the share the scene was last told and the share
//                                                the Settings hold; both there only where the app's Game has the call
//   window.showcase.renderGame(options?)         draws one picture of the game, the interface on or off
//   window.showcase.gamePng(options?)            the same, and resolves to the picture as a PNG data address
//   window.showcase.info()                       Phase 0's, with `game`: the screen, the layout, the run, the
//                                                replay and the stand-ins of the scene and the screens
//
// PICK (kit/05-ARCHITECTURE.md l.112, The frame interface: "The names of the calls are the Builder's, logged"):
// the names above. PICK (the same line asks for a call to "go to a tick of it" and names no clock): toTick counts on the steps
// taken (the tick of an input) unless the caller names the world tick or the wave clock.
import { DATA_SET_HASH, settings } from '../data/index';
import type { Game, GameWindowAsk, ControlBox, LayoutNow, ScreenNow } from '../contracts/game';
import type { SceneDiagnostic, SceneStandIn } from '../contracts/level-scene';
import { REPLAY_FORMAT, ReplayDataSetError, ReplayFormatError, ticksOf } from '../sim/contract/index';
import type { CapRowName, Checkpoint, InputEvent, ReplayFile, RunEnd, RunStart, State } from '../sim/contract/index';

/** The clock a tick is counted on: `step` is the count of calls of step() (the tick of an input), `world` the world tick, `wave` the wave clock. */
export type TickClock = 'step' | 'world' | 'wave';

/** Where the run on hand stands. */
export interface RunNow {
  /** Calls of step() so far (state.run.gateTick). */
  step: number;
  /** The world tick and the wave clock, in ticks. */
  tick: number;
  wave: number;
  minute: number;
  phase: string;
  /** The open reward or prompt of the rules, by its kind; null when none. */
  overlay: string | null;
  paused: boolean;
  frozen: boolean;
  end: RunEnd | null;
  hash: string;
}

/** The clocks of the run on hand and what stands open, read with no hash. */
export interface ClockNow {
  step: number;
  tick: number;
  wave: number;
  minute: number;
  overlay: string | null;
  /** The number of the open hand; null when no hand is open. */
  handNo: number | null;
  paused: boolean;
  ended: boolean;
}

export interface ReplayInfo {
  /** The name it was loaded by; null for an object. */
  name: string | null;
  seed: number;
  capRow: CapRowName;
  level: string;
  modelWay: boolean;
  /** Contract 3 (RunStart.keptAlive): true where the file's ride was a test's, with the knight kept alive; no run started from a screen is one. */
  keptAlive: boolean;
  steps: number;
  inputs: number;
  checkpoints: number;
  end: RunEnd | null;
  dataHash: string;
  buildCommit: string;
  /** Calls of step() played so far. */
  at: number;
}

/** The checkpoints the page made, against the file's, as far as the run has come. */
export interface ReplayPageCheck {
  /** True when every checkpoint made so far equals the file's and, at the last step, there are as many and the end is equal. */
  equal: boolean;
  /** True when the run stands at the file's last step. */
  whole: boolean;
  /** How many checkpoints the page made, and how many of them equal the file's, from the first. */
  made: number;
  matched: number;
  recorded: number;
  difference: { index: number; recorded: Checkpoint | null; played: Checkpoint | null } | null;
  endEqual: boolean | null;
}

export interface GameFrameOptions {
  /** The interface over the field, on or off. On when not given. */
  interface?: boolean;
  /** Where between the last two states the picture stands, from 0 to 1. 1 when not given: the state as it is. */
  alpha?: number;
}

export interface GameFrameReport {
  screen: ScreenNow;
  interface: boolean;
  alpha: number;
  widthPx: number;
  heightPx: number;
  run: RunNow | null;
}

/** The stand-ins in use, as the app gives them. */
export interface GameStandIns {
  scene: readonly SceneStandIn[];
  screens: readonly SceneStandIn[];
}

export interface GameCalls {
  ready: Promise<void>;
  loadReplay(nameOrFile: string | ReplayFile): Promise<ReplayInfo>;
  /**
   * Answers when the land of the run on hand has entered (the app's door to the painted world, `world().entering`),
   * at once where it has, where no run is on hand and on a Game with no such door. loadReplay waits for it itself.
   */
  landed(): Promise<void>;
  replayInfo(): ReplayInfo | null;
  toTick(tick: number, clock?: TickClock): RunNow;
  checkReplay(): ReplayPageCheck;
  /** `buildCommit` is the name the run's state carries (Game.startRun, Contract 3); the app's own where not given. */
  startRun(start: RunStart, seed: number, capRow: CapRowName, buildCommit?: string): RunNow;
  /**
   * The level scene's diagnostic view, handed on by the Game (Game.setDiagnostic, Contract 3; kit/REQUESTS.md, R6).
   * The call is on the interface only where the app's Game has it, so that a tool can ask before it calls.
   */
  setDiagnostic?(name: string): void;
  /**
   * The setting Flashing (game-plan/GAME-PLAN-settings.md l.36), set as a player sets it: the app tells the scene
   * its word at the next drawing (kit/REQUESTS.md, the giants' painter's request; the lead's word of Dec 4, 2026,
   * 1:29 AM MT). A word that is none of the Game's choices is refused by name. `flashing()` gives the choices
   * and the word the scene was last told, null before the first telling or where the Game does not report it.
   * Both calls are on the interface only where the app's Game has them, so that a tool can ask before it calls.
   */
  setFlashing?(word: string): void;
  flashing?(): { choices: string[]; told: string | null };
  /**
   * The setting Screen shake (game-plan/GAME-PLAN-settings.md, the row `screen_shake_pct`), set as a player's row
   * sets it: the app tells the scene its share at the next drawing, by its display doors (src/app/display-doors.ts).
   * For a maker of stills that draws a ride with the scene's shake off (the floors builder's want, kit/REQUESTS.md;
   * the lead's cap46 of Dec 10, 2026, 1:53 AM MT). A share that is no number, or lies outside the row's two ends
   * where the Game reports them, is refused by name. `screenShake()` gives the row's ends, the share the scene was
   * last told (null before the first telling) and the share the Settings hold; no ends and two nulls where the
   * Game reports no door of the shake. Both calls are on the interface only where the app's Game has the call.
   */
  setScreenShake?(pct: number): void;
  screenShake?(): { ends: number[]; told: number | null; stored: number | null };
  queueInputs(inputs: readonly InputEvent[]): void;
  seedNextRun(seed: number): void;
  advance(steps: number): RunNow | null;
  /** The clocks of the run on hand, with no hash made: cheap enough to ask after every step. */
  clock(): ClockNow | null;
  advanceUntil(steps: number): { taken: number; screen: ScreenNow; clock: ClockNow | null };
  setWindow(ask: GameWindowAsk): void;
  setTextSize(pct: number): void;
  openScreen(id: string, moment?: string): ScreenNow;
  screen(): ScreenNow;
  controls(): readonly ControlBox[];
  /** The control in focus, as the Game gives it (Game.focus()): read, never moved. */
  focus(): string | null;
  layout(): LayoutNow;
  stateHash(): string | null;
  /** The state of the rules, as the Game gives it: read, never written. Null outside a run. */
  gameState(): State | null;
  run(): RunNow | null;
  gameReplay(): ReplayFile | null;
  soundCounts(): Record<string, number>;
  renderGame(options?: GameFrameOptions): Promise<GameFrameReport>;
  gamePng(options?: GameFrameOptions): Promise<string>;
  info(): Record<string, unknown>;
}

/** What the calls need beside the Game. */
export interface GameCallDeps {
  /** The canvas the Game draws on, for gamePng. Without it gamePng says so. */
  canvas?: { toDataURL(type: string): string } | null;
  /** Gives the replay file of a name under replays/. In the page: a fetch by a relative path. */
  fetchReplay?: (name: string) => Promise<unknown>;
  /** The hash of the data set of this build; the data's own when not given. */
  dataHash?: string;
  /** The most calls of the loop the moment after a death lasts; the data's own (deathMomentCalls) when not given. */
  endMomentCalls?: number;
  /**
   * One turn of the page: answers after the page has done what waited (a file that came, a picture decoded).
   * The page's own when not given (pageTurn); a test hands its own and counts them.
   */
  turn?: () => Promise<void>;
}

/** The data's name of the length of the death moment (kit/addenda/012, the settings and rule 4). */
export const DEATH_MOMENT = 'death_moment_s';

/**
 * The most calls of the loop the moment after a death lasts: the setting's length in ticks, read by its name.
 * Where the data has no such setting there is no moment, and the count is none.
 */
export function deathMomentCalls(all: Record<string, { value: unknown } | undefined> = settings): number {
  const setting = all[DEATH_MOMENT];
  return setting !== undefined && typeof setting.value === 'number' ? ticksOf(setting.value) : 0;
}

/**
 * One turn of the page: a task of its own behind every task that waits, so a file that came and a picture that
 * was decoded are heard before it answers. It reads no clock and hands none on: how long the turn took is told
 * to nobody, and nothing of the game or of a picture hangs on it.
 */
export function pageTurn(): Promise<void> {
  return new Promise((done) => { setTimeout(done, 0); });
}

const REPLAY_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/** The replay of a name, read from replays/ beside the page by a relative path: nothing leaves the site. */
async function fetchByName(name: string): Promise<unknown> {
  const answer = await fetch(`./replays/${name}.json`);
  if (!answer.ok) throw new Error(`There is no replay "${name}": replays/${name}.json answered ${answer.status}.`);
  return answer.json();
}

function sameCheckpoint(a: Checkpoint, b: Checkpoint): boolean {
  return a.gateTick === b.gateTick && a.tick === b.tick && a.why === b.why && a.hash === b.hash;
}

function sameEnd(a: RunEnd | null, b: RunEnd | null): boolean {
  if (a === null || b === null) return a === b;
  return a.route === b.route && a.tick === b.tick && a.bankedGold === b.bankedGold && a.runLevel === b.runLevel && a.kills === b.kills;
}

/**
 * Refuses, by name, a replay this build must not play, before any step: another file format
 * (ReplayFormatError), another data set (ReplayDataSetError). Then the shape the calls rely on.
 */
export function refuseReplayFile(given: unknown, dataHash: string = DATA_SET_HASH): ReplayFile {
  if (given === null || typeof given !== 'object' || Array.isArray(given)) throw new Error('This is no replay file: its top is no object.');
  const file = given as ReplayFile;
  if (file.format !== REPLAY_FORMAT) throw new ReplayFormatError(file.format);
  if (file.dataHash !== dataHash) throw new ReplayDataSetError(String(file.dataHash), dataHash);
  if (!Number.isInteger(file.steps) || file.steps < 0 || !Array.isArray(file.inputs) || !Array.isArray(file.checkpoints) || !Number.isInteger(file.seed) || typeof file.start !== 'object' || file.start === null) {
    throw new Error('This replay file is not whole: it needs seed, start, capRow, inputs, steps and checkpoints.');
  }
  return file;
}

function runOf(state: State, hash: string): RunNow {
  return {
    step: state.run.gateTick,
    tick: state.clock.tick,
    wave: state.clock.wave,
    minute: state.clock.minute,
    phase: state.run.phase,
    overlay: state.run.overlay === null ? null : state.run.overlay.kind,
    paused: state.run.pause !== null,
    frozen: state.run.frozen,
    end: state.run.end === null ? null : { ...state.run.end },
    hash,
  };
}

/** The calls, made on a Game. Nothing is put on `window` here. */
export function gameCalls(game: Game, deps: GameCallDeps = {}): GameCalls {
  const dataHash = deps.dataHash ?? DATA_SET_HASH;
  const fetchReplay = deps.fetchReplay ?? fetchByName;
  const endMomentCalls = deps.endMomentCalls ?? deathMomentCalls();
  const turn = deps.turn ?? pageTurn;
  let loaded: { name: string | null; file: ReplayFile } | null = null;

  function run(): RunNow | null {
    const state = game.state();
    if (state === null) return null;
    const hash = game.stateHash();
    if (hash === null) throw new Error('The game holds a run and gives no hash of its state.');
    return runOf(state, hash);
  }

  function clock(): ClockNow | null {
    const state = game.state();
    if (state === null) return null;
    const open = state.run.overlay;
    return {
      step: state.run.gateTick, tick: state.clock.tick, wave: state.clock.wave, minute: state.clock.minute,
      overlay: open === null ? null : open.kind, handNo: open !== null && open.kind === 'hand' ? open.handNo : null,
      paused: state.run.pause !== null, ended: state.run.end !== null,
    };
  }

  function needRun(): RunNow {
    const now = run();
    if (now === null) throw new Error('No run is on hand. Load a replay or start a run first.');
    return now;
  }

  function needReplay(): { name: string | null; file: ReplayFile } {
    if (loaded === null) throw new Error('No replay is loaded. Call loadReplay first.');
    return loaded;
  }

  /**
   * The app's autopilot, where the Game has the call: while a file plays, the file's inputs are the only ones
   * the rules get. Without it the app tells the rules of its own accord what a player's page tells them (the
   * top strip's number at a change of bar, src/app/core.ts, step()), which no file recorded off the page holds,
   * and the page parts from the file's checkpoints at that step (MEASURED Dec 4, 2026, on 43ae4af6, LA1.1,
   * the rider all: one key of the state parts, view.base.hudTop; the report holds the step).
   * The call is the contract's (src/contracts/game.ts, `playback?(on)`, R83; the lead's ruling of Dec 4, 2026,
   * 3:35 AM MT): asked where the Game fills it, by no cast, and a Game without it plays as before.
   */
  function autopilot(on: boolean): void {
    game.playback?.(on);
  }

  /**
   * The Game's calls for the setting Flashing, or null where it has none.
   * PICK (src/contracts/game.ts names no call for a setting of the picture; the app's own Game has them,
   * src/app/game.ts l.73 to l.74, `flashings` and `setFlashing`, and its door to the world reports the word
   * told, `world().flashing`): they are asked where the Game has them, as setDiagnostic is.
   */
  type FlashingGame = { flashings(): string[]; setFlashing(word: string): void; world?(): { flashing?: string | null } };
  const flashingGame = ((): FlashingGame | null => {
    const g = game as Game & Partial<FlashingGame>;
    return typeof g.flashings === 'function' && typeof g.setFlashing === 'function' ? (g as Game & FlashingGame) : null;
  })();

  /**
   * The Game's call for the setting Screen shake, or null where it has none.
   * PICK (src/contracts/game.ts names no call for a setting of the picture; the app's own Game has the call,
   * src/app/game.ts `setScreenShake`, and reports its display doors, `displayDoors`, each with the scene's
   * member that takes it, what the scene took last, what the Settings hold and the values its row can take):
   * asked where the Game has the call, as setFlashing is; the report is read where the Game has it. The door is
   * found by the member's name, the contract's (LevelScene.setScreenShake): no name of a setting is typed here.
   */
  type ShakeDoor = { member: string; told: unknown; stored: unknown; values: readonly unknown[] };
  type ShakeGame = { setScreenShake(pct: number): void; displayDoors?(): readonly ShakeDoor[] };
  const SHAKE_MEMBER: keyof ShakeGame = 'setScreenShake';
  const shakeGame = ((): ShakeGame | null => {
    const g = game as Game & Partial<ShakeGame>;
    return typeof g.setScreenShake === 'function' ? (g as Game & ShakeGame) : null;
  })();
  const shareOf = (value: unknown): number | null => (typeof value === 'number' && Number.isFinite(value) ? value : null);
  /** What the Game reports of the shake's door: the row's ends in their order, the share told, the share stored. */
  function shakeNow(of: ShakeGame): { ends: number[]; told: number | null; stored: number | null } {
    const door = of.displayDoors?.().find((d) => d.member === SHAKE_MEMBER);
    if (door === undefined) return { ends: [], told: null, stored: null };
    const ends = door.values.map(shareOf).filter((v): v is number => v !== null);
    return { ends, told: shareOf(door.told), stored: shareOf(door.stored) };
  }

  /**
   * The Game's door to the painted world, or null where it has none.
   * PICK (src/contracts/game.ts names no call that says a run's land has come: `ready` is the Game's own and
   * `draw` waits for the layouts a screen asked for; the app's own Game has the door's report, src/app/game.ts
   * `world()`, and its word `entering`, src/app/world.ts: "the scene is not shown yet and no step is taken"):
   * asked where the Game has it, as the Flashing is, and a Game without it is waited for as before. To undo:
   * drop `landed` from loadReplay.
   */
  type WorldGame = { world(): { entering?: boolean } };
  const worldGame = ((): WorldGame | null => {
    const g = game as Game & Partial<WorldGame>;
    return typeof g.world === 'function' ? (g as Game & WorldGame) : null;
  })();

  /** True while the land of the run on hand is still coming in; false on a Game with no door to a world. */
  const entering = (): boolean => worldGame !== null && worldGame.world().entering === true;

  /**
   * Waits until the land of the run on hand has entered, a turn of the page at a time. The app's played loop
   * takes no step of a ride while its land comes in (src/app/game.ts, the loop's own condition); the driven
   * loop steps when it is told to (advance), and the scene makes what a step shows by what the page holds at
   * that step (the painters of a pack that has not come make nothing: found by the sheets builder, Dec 10,
   * 2026, MT, tests/capture/ride-land.test.ts). So a ride a capture loads is stepped in its land, as a
   * player's page plays it. The door never refuses (src/app/world.ts: "enter never rejects"), so the wait ends.
   */
  async function landed(): Promise<void> {
    while (entering()) await turn();
  }

  /**
   * The replay's run at its start: the same start, seed and cap row, with every input waiting for its tick, under
   * the file's own build name (Game.startRun, Contract 3: the name is a part of the state hash, so the page meets
   * the file's checkpoints only under it).
   */
  function restart(file: ReplayFile): void {
    autopilot(true);
    game.startRun(structuredClone(file.start), file.seed, file.capRow, file.buildCommit);
    game.queueInputs(file.inputs);
    const now = needRun();
    if (now.step !== 0) throw new Error(`A run just started stands at step ${now.step}, not 0.`);
  }

  function info(): ReplayInfo | null {
    if (loaded === null) return null;
    const { name, file } = loaded;
    return {
      name, seed: file.seed, capRow: file.capRow, level: file.start.level, modelWay: file.start.modelWay, keptAlive: file.start.keptAlive === true, steps: file.steps,
      inputs: file.inputs.length, checkpoints: file.checkpoints.length, end: file.end === null ? null : { ...file.end },
      dataHash: file.dataHash, buildCommit: file.buildCommit, at: run()?.step ?? 0,
    };
  }

  const sameScreen = (a: ScreenNow, b: ScreenNow): boolean => a.id === b.id && a.moment === b.moment;

  /**
   * Passes the moment after a death. The app holds the field's screen for a moment after the step at which the
   * knight dies, before the end's screen stands (kit/addenda/012-sizes-and-lengths.md l.39, rule 4: `death_moment_s`,
   * counted by the app; the rules take no step in it, so the state's hash and the replay stay). The screen that
   * stands right after the ending step stands through the whole moment, and the first change is to the end's
   * screen (STATED by the app's builder, Dec 3, 2026, 10:26 AM MT). So, for a run that ended by death alone:
   * while that screen still stands the loop is called again, a step at a time, for at most the moment's length
   * in ticks; if it never changes, it was the end's screen. Every other end calls nothing.
   * PICK (kit/addenda/012-sizes-and-lengths.md l.39 gives the moment its length, no word on a capture's way through it): a view of
   * a ride's last step, and advanceUntil's stop at an end, show the screen of the end, not the moment before it.
   */
  function passEnd(): void {
    const state = game.state();
    if (state === null || state.run.end === null || state.run.end.route !== 'death') return;
    const stood = game.screen();
    const step = state.run.gateTick;
    for (let calls = 0; calls < endMomentCalls && sameScreen(game.screen(), stood); calls++) {
      game.advance(1);
      const now = clock();
      if (now === null || now.step !== step) throw new Error(`A call of the loop after the run's end at step ${step} took a step of the rules (the run stands at ${now === null ? 'no run' : `step ${now.step}`}).`);
    }
  }

  /** True while a run is on hand and has not ended. */
  const runLive = (): boolean => clock()?.ended === false;

  function wholeNumber(value: number, what: string): void {
    if (!Number.isInteger(value) || value < 0) throw new Error(`${what} is a whole number from 0 up, got ${value}.`);
  }

  const calls: GameCalls = {
    ready: game.ready,

    async loadReplay(nameOrFile) {
      await game.ready;
      let name: string | null = null;
      let given: unknown = nameOrFile;
      if (typeof nameOrFile === 'string') {
        if (!REPLAY_NAME.test(nameOrFile)) throw new Error(`A replay's name is letters, digits, dots, dashes and underscores, got "${nameOrFile}".`);
        name = nameOrFile;
        given = await fetchReplay(nameOrFile);
      }
      const file = structuredClone(refuseReplayFile(given, dataHash));
      restart(file);
      loaded = { name, file };
      await landed();
      return info()!;
    },

    landed,

    replayInfo: info,

    toTick(tick, clock = 'step') {
      wholeNumber(tick, 'A tick');
      const { file } = needReplay();
      const read = (now: RunNow): number => (clock === 'step' ? now.step : clock === 'world' ? now.tick : now.wave);
      let now = needRun();
      // Backwards is from the start again: the rules run one way.
      if (read(now) > tick || now.step > file.steps) {
        restart(file);
        // toTick answers at once and cannot wait for a land: a ride whose land comes in again at its start is
        // loaded anew, where the load waits for it. (The app enters a level that stands again with no wait.)
        if (entering()) throw new Error('The ride\'s land comes in again at its start, and toTick cannot wait for it: load the ride anew (loadReplay), then go to the tick.');
        now = needRun();
      }
      if (clock === 'step') {
        if (tick > file.steps) throw new Error(`This replay has ${file.steps} steps; step ${tick} is beyond it.`);
        if (tick > now.step) {
          // A ride that ends at this step is taken on to the screen of its end (passEnd): what a view of a ride's end shows.
          const live = runLive();
          game.advance(tick - now.step);
          if (live) passEnd();
        }
        return needRun();
      }
      // A world tick or a tick of the wave clock: at most one a step, so the way there is never overshot.
      while (read(now) < tick) {
        const left = file.steps - now.step;
        if (left <= 0) throw new Error(`This replay ends at ${clock} tick ${read(now)} (step ${now.step}); tick ${tick} is beyond it.`);
        game.advance(Math.min(tick - read(now), left));
        now = needRun();
      }
      return now;
    },

    checkReplay() {
      const { file } = needReplay();
      const now = needRun();
      const record = game.replay();
      if (record === null) throw new Error('The game holds a run and gives no replay of it.');
      const made = record.checkpoints;
      const recorded = file.checkpoints;
      let matched = 0;
      while (matched < made.length && matched < recorded.length && sameCheckpoint(made[matched]!, recorded[matched]!)) matched += 1;
      const whole = now.step >= file.steps;
      const soFar = matched === made.length;
      const endEqual = whole ? sameEnd(record.end, file.end) : null;
      const equal = soFar && (!whole || (made.length === recorded.length && endEqual === true));
      const differs = !soFar || (whole && made.length !== recorded.length);
      return {
        equal, whole, made: made.length, matched, recorded: recorded.length,
        difference: differs ? { index: matched, recorded: recorded[matched] ?? null, played: made[matched] ?? null } : null,
        endEqual,
      };
    },

    startRun(start, seed, capRow, buildCommit) {
      loaded = null;
      // A run started by hand is the Game's own again: its page speaks to the rules as a player's does.
      autopilot(false);
      if (buildCommit === undefined) game.startRun(start, seed, capRow);
      else game.startRun(start, seed, capRow, buildCommit);
      return needRun();
    },

    // The scene refuses a name it has no view for (LevelScene.setDiagnostic); the name goes on as it was given.
    ...(typeof game.setDiagnostic === 'function' ? { setDiagnostic(name: string) { game.setDiagnostic!(name as SceneDiagnostic); } } : {}),

    ...(flashingGame === null ? {} : {
      setFlashing(word: string) {
        const choices = flashingGame.flashings();
        if (!choices.includes(word)) throw new Error(`Flashing has no choice "${word}". The choices are: ${choices.join(', ')}.`);
        flashingGame.setFlashing(word);
      },
      flashing() {
        return { choices: [...flashingGame.flashings()], told: flashingGame.world?.().flashing ?? null };
      },
    }),

    ...(shakeGame === null ? {} : {
      setScreenShake(pct: number) {
        const { ends } = shakeNow(shakeGame);
        const least = ends.length === 0 ? null : Math.min(...ends);
        const most = ends.length === 0 ? null : Math.max(...ends);
        if (shareOf(pct) === null) throw new Error(`Screen shake takes a share as a number${least === null ? '' : `, ${least} to ${most}`}, and was given ${String(pct)}.`);
        if (least !== null && most !== null && (pct < least || pct > most)) throw new Error(`Screen shake has no share ${pct}. The row goes from ${least} to ${most}.`);
        shakeGame.setScreenShake(pct);
      },
      screenShake() {
        return shakeNow(shakeGame);
      },
    }),

    queueInputs(inputs) {
      game.queueInputs(inputs);
    },

    seedNextRun(seed) {
      if (!Number.isInteger(seed)) throw new Error(`A seed is a whole number, got ${seed}.`);
      game.seedNextRun(seed);
    },

    advance(steps) {
      wholeNumber(steps, 'A count of steps');
      // 0 is passed on too: the app reads its devices when asked for steps, and a proof asks for that alone.
      game.advance(steps);
      return run();
    },

    clock,

    advanceUntil(steps) {
      wholeNumber(steps, 'A count of steps');
      const from = game.screen();
      const before = clock();
      let taken = 0;
      while (taken < steps) {
        game.advance(1);
        taken += 1;
        const screen = game.screen();
        const now = clock();
        if (screen.id !== from.id || screen.moment !== from.moment) break;
        if (now === null || before === null || now.ended || now.minute !== before.minute || now.overlay !== before.overlay || now.handNo !== before.handNo) break;
      }
      // A run that ended in this call is taken to the screen of its end; `taken` and the clock count the rules' steps alone.
      if (taken > 0 && before !== null && !before.ended) passEnd();
      return { taken, screen: game.screen(), clock: clock() };
    },

    setWindow(ask) {
      game.setWindow(ask);
    },

    setTextSize(pct) {
      game.setTextSize(pct);
    },

    openScreen(id, moment) {
      game.openScreen(id, moment);
      return game.screen();
    },

    screen: () => game.screen(),
    controls: () => game.controls(),
    focus: () => game.focus(),
    layout: () => game.layout(),
    stateHash: () => game.stateHash(),
    gameState: () => game.state(),
    run,
    gameReplay: () => game.replay(),
    soundCounts: () => ({ ...game.soundCounts() }),

    async renderGame(options = {}) {
      await game.ready;
      const withInterface = options.interface ?? true;
      const alpha = options.alpha ?? 1;
      if (!(alpha >= 0 && alpha <= 1)) throw new Error(`alpha is from 0 to 1, got ${alpha}.`);
      await game.draw({ interface: withInterface, alpha });
      const layout = game.layout();
      return { screen: game.screen(), interface: withInterface, alpha, widthPx: layout.widthPx, heightPx: layout.heightPx, run: run() };
    },

    async gamePng(options = {}) {
      if (!deps.canvas) throw new Error('gamePng needs the canvas the game draws on; none was given to the frame interface.');
      await calls.renderGame(options);
      // Read in the same task as the drawing is done, so the canvas still holds the picture.
      return deps.canvas.toDataURL('image/png');
    },

    info() {
      const counts = game.soundCounts();
      return {
        game: {
          screen: game.screen(),
          layout: game.layout(),
          run: run(),
          replay: info(),
          dataHash,
          replayFormat: REPLAY_FORMAT,
          soundEventsFired: Object.values(counts).reduce((sum, n) => sum + n, 0),
          soundEventsHeard: Object.keys(counts).filter((id) => counts[id]! > 0).length,
          // The stand-ins of the scene and of the screens, as the app lists them.
          standIns: game.standIns(),
        },
      };
    },
  };
  return calls;
}

/** Phase 0's interface, as far as these calls touch it. */
interface BaseInterface {
  ready: Promise<void>;
  info(): Record<string, unknown>;
  setWindow(ask: never): void;
}

/**
 * Lays the game's calls beside Phase 0's on one object and puts it on `window.showcase`. Nothing of Phase 0
 * is taken away: `info()` gives both, `setWindow` sets the window of both, `ready` waits for both.
 */
export function installGameInterface<Base extends object>(game: Game, options: GameCallDeps & { base?: Base } = {}): Base & GameCalls {
  const calls = gameCalls(game, options);
  const base = (options.base ?? {}) as Base & Partial<BaseInterface>;
  const baseReady = base.ready;
  const baseInfo = typeof base.info === 'function' ? base.info.bind(base) : null;
  const baseSetWindow = typeof base.setWindow === 'function' ? (base.setWindow.bind(base) as (ask: GameWindowAsk) => void) : null;
  const api = Object.assign(base, calls, {
    ready: baseReady ? Promise.all([baseReady, game.ready]).then(() => undefined) : game.ready,
    info: () => ({ ...(baseInfo ? baseInfo() : {}), ...calls.info() }),
    setWindow(ask: GameWindowAsk) {
      baseSetWindow?.(ask);
      calls.setWindow(ask);
    },
  }) as Base & GameCalls;
  if (typeof window !== 'undefined') (window as unknown as { showcase: unknown }).showcase = api;
  return api;
}
