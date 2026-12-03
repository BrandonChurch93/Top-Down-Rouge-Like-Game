// The game without a canvas: the run on hand, the screen that stands, the window's layout, the inputs held
// for the next step, the sound counts. src/app/game.ts puts the picture and the devices on it; the tests
// and the headless checks drive it as it is.
import { frameStallPauseS } from '../data/index';
import { mix32 } from '../core/rng';
import type { WindowSpec } from '../core/window';
import { buildData, firstRideStart, newSaveStart, OPTION_NAMES, optionOn, viewOf } from '../sim/contract/index';
import type { CapRowName, InputBody, InputEvent, PlayerOptions, ReplayFile, RunStart, SimData, SimEvent, State, ViewSize } from '../sim/contract/index';
import { redrawDim } from '../ui/binders/chest';
import { freshRunUi, runScreen } from '../ui/flow';
import { layoutMoments } from '../ui/layouts';
import type { RunUi, ScreenNow } from '../ui/flow';
import { hudTopShare } from '../ui/hud-top';
import { changeAsksPause, layoutWindow } from '../ui/window-rule';
import type { WindowLayout } from '../ui/window-rule';
import { windowRestS, windowSideChangeShare } from './open';
import { buildModules, createSim, frame, frameRules, VIEW_UNITS_PER_L } from './rules';
import type { FrameRules, Sim } from './rules';
import { SoundSession } from '../sound/session';
import { createEliteCues } from './elite-cue';
import type { Leaving } from '../ui/edge-marker';
import { withStandInXp, xpIsStandIn } from './standins/modules';
import { inputOf as reviveInput } from '../ui/binders/revive_prompt';
import { press as pressSetting, SET, viewOf as settingsViewOf } from '../ui/binders/settings';
import type { SettingsView } from '../ui/binders/settings';
import { choiceAt, settingRow } from '../ui/settings-rows';
import { createStore } from './store';
import type { MotionWord, Store } from './store';
import type { Modules } from '../sim/contract/index';

export interface CoreOptions {
  window: WindowSpec;
  /** The seed of the first run started from a screen (config/showcase.json's seed, given by the page). */
  seed: number;
  buildCommit?: string;
  /** Whether the device asks for less motion (the page reads it); read where Reduce motion stands on `auto`. Absent: it does not. */
  deviceReduceMotion?: boolean;
  /** The registry of the rules; by default buildModules() of src/sim/index.ts. A test may lay a module over it. */
  modules?: () => Modules;
}

/** Whether a press was taken, and what it became: an input of the rules, a move between screens, or nothing. */
export type Taken = 'input' | 'screen' | 'none';

export interface Core {
  readonly data: SimData;
  readonly store: Store;
  screen(): ScreenNow;
  /** True while the screen shown was opened from outside with the fixed state of its moment (Game.openScreen). */
  fixed(): boolean;
  openScreen(id: string, moment?: string): void;
  /**
   * Open a screen of the menus as the road shows it: bound by its binder, its controls live, its way back the
   * Main menu. For a still of a binder's work and for a check from outside; a run on hand is left.
   */
  openLive(id: string, moment?: string): void;
  window(): WindowSpec;
  layout(): WindowLayout;
  capRow(): CapRowName;
  setWindow(spec: WindowSpec): void;
  setTextSize(pct: number): void;
  /**
   * The player's options that reach the rules (src/sim/contract: PlayerOptions), as they stand: Reduce motion
   * by the player's word, and by the device where the word is `auto`; Quick Chests. A run started from a screen
   * is given them in RunStart.options; a change while a run stands goes to the rules as the input `options`.
   */
  options(): Required<PlayerOptions>;
  setReduceMotion(word: MotionWord): void;
  setQuickChests(on: boolean): void;
  setDeviceReduceMotion(on: boolean): void;
  startRun(start: RunStart, seed: number, capRow: CapRowName): void;
  seedNextRun(seed: number): void;
  queueInputs(inputs: readonly InputEvent[]): void;
  /** A replay is playing: the queued inputs are the only ones the rules get; the devices, the window and a stalled frame give none. */
  setPlayback(on: boolean): void;
  /** An input of a device, for the next step. */
  press(body: InputBody): void;
  /** The steering of the devices, on the grid of the contract; sent when it changes. */
  steer(x: number, y: number): void;
  /** Press a control of the screen showing, by its id (src/ui/controls.ts names them). */
  /**
   * `along`: where along a slider the press landed, from its left end to its right, none to all (a pointer's
   * press on its groove; game-plan/GAME-PLAN-settings.md l.297).
   */
  act(control: string, along?: number): Taken;
  /** The view the road holds of the screen showing, for its binder (BindContext.view); undefined where the road holds none. */
  view(): unknown;
  /** The controller that steered went away, or came back (SETTINGS l.311). */
  setControllerLost(lost: boolean): void;
  /** One call of step() of the rules; false outside a run and after its end. */
  step(): boolean;
  /** The page's own loop: one picture's worth of steps by the accumulator. Returns the alpha of the drawing. */
  frame(frameS: number): number;
  ui(): RunUi;
  state(): State | null;
  /** The elites that withdrew at the boss's warning that stands, for their edge cue (src/app/elite-cue.ts); none outside a run. */
  leaving(): readonly Leaving[];
  stateHash(): string | null;
  replay(): ReplayFile | null;
  soundCounts(): Record<string, number>;
  /** True while a hand opens by the app's stand-in and not by the rules' cards. */
  standInCards(): boolean;
  /** Called after every step with the state and the step's events: the scene ticks with it. */
  onStep: ((state: State, events: readonly SimEvent[]) => void) | null;
  /** Called when a run starts: the scene is reset. */
  onRun: (() => void) | null;
}

const at = (id: string, moment: string | null = id): ScreenNow => ({ id, moment });
/** The id the way back is pressed by: the Back arrow of a screen (src/ui/compose.ts gives an icon box its name), Escape and the controller's B. */
export const BACK = 'back';
/** The gear of the Title and of Main, and the screen it opens. */
export const SETTINGS = 'settings';
/** A tab of the Settings' rail by its text key, and the moment of its group: `group_<name>`, or `group_<name>_<kind of device>`. */
export const SETTINGS_TAB = /^menu\.settings\.(group_\w+)$/;
/** PICK (game-plan/SCREENS-menus.md l.516, "The six groups in a left rail of `tab` parts"; no line names the group the Settings open on): the first tab of the rail, Sound. */
const SETTINGS_FIRST = 'group_sound';
/** The setting whose change is the app's own road (the layouts follow it), and the one Reduce Motion sets (the plan's names). */
const TEXT_SIZE = 'text_size_pct', FLASHING = 'flashing';

export function createCore(options: CoreOptions): Core {
  const data = buildData();
  const store = createStore();
  const sounds = new SoundSession();
  const cues = createEliteCues();
  // STAND-IN (src/app/standins/modules.ts): while the registry's cards are the stub, a hand opens by the app's own few lines.
  const modules = options.modules ?? ((): Modules => withStandInXp(buildModules()));
  const rules: FrameRules = frameRules(data, frameStallPauseS());
  let win = options.window;
  let lay = layoutWindow(win);
  let sim: Sim | null = null;
  let last: { start: RunStart; capRow: CapRowName } | null = null;
  let ui = freshRunUi();
  let menu: ScreenNow = at('title', 'first_ride');
  let fixed: ScreenNow | null = null;
  /** The way back: the screens left to come to this one, the opener last (game-plan/SCREENS-menus.md l.569, "Parent and Back"). */
  let trail: ScreenNow[] = [];
  let held: InputBody[] = [];
  let queued: InputEvent[] = [];
  let playback = false;
  let steering = { x: 0, y: 0 };
  let steerSent = { x: 0, y: 0 };
  let carry = 0;
  let oneSeed: number | null = null;
  let relay: { spec: WindowSpec; stepsLeft: number } | null = null;
  /** A Skip pressed on a chest's reveal that the rules have not taken yet. */
  let skipOwed = false;
  let deviceCalm = options.deviceReduceMotion ?? false;
  /**
   * The options as they stand. PICK (game-plan/BALANCE-feel.md l.467, `reduce_motion = auto`, "Reads OS Reduce
   * Motion on frame 1"; the contract's PICK 3 of CONTRACT OPTIONS): on `auto` the app gives what the device says.
   */
  function optionsNow(): Required<PlayerOptions> {
    const word = store.reduceMotionWord();
    return { reduceMotion: word === 'on' || (word === 'auto' && deviceCalm), quickChests: store.quickChests() };
  }

  /** LR515 (i) and the cap rows of the data: no touch, computer; else by the family the window got. */
  function capRowOfWindow(): CapRowName {
    if (lay.family === 'computer') return 'computer';
    return lay.family === 'ipad' ? 'ipad' : 'phone';
  }
  /** The window's view at 1.00x with the top HUD strip of a ring fight (work/CAMERA.md: hudTop, at the start and in every input view). */
  function viewNow(): ViewSize {
    return viewOf(win.width / win.height, data, hudTopShare(lay, store.textSizePct()));
  }
  /** The input view: thousandths of L, whole numbers. */
  function viewInput(): InputBody {
    const view = viewNow();
    return { type: 'view', w: Math.round(view.w * VIEW_UNITS_PER_L), h: Math.round(view.h * VIEW_UNITS_PER_L), hudTop: Math.round((view.hudTop ?? 0) * VIEW_UNITS_PER_L) };
  }
  function titleMoment(): string { return store.hasSave() ? 'returning_main' : 'first_ride'; }

  function begin(start: RunStart, seed: number, capRow: CapRowName): void {
    sim = createSim(start, seed, capRow, modules(), { data, buildCommit: options.buildCommit ?? '' });
    last = { start: structuredClone(start), capRow };
    ui = freshRunUi();
    fixed = null;
    held = [];
    queued = [];
    steerSent = { x: 0, y: 0 };
    carry = 0;
    relay = null;
    skipOwed = false;
    cues.reset();
    store.countRun();
    sounds.runBegins(start);
    core.onRun?.();
  }

  /** A run started from a screen: the seed is the page's, moved on by the count of runs (src/core/rng.ts), or the one given once. */
  function ride(first: boolean): void {
    const seed = oneSeed ?? (store.runsStarted() === 0 ? options.seed : mix32(options.seed + store.runsStarted()));
    oneSeed = null;
    // Ruling O1: the level's id is text; Phase 1 has the one level, the first of the first land, with the first loadout.
    const base = firstRideStart(data);
    const start = newSaveStart(base.level, base.loadout, viewNow());
    // Ruling O10: a run started from a screen never has the model's way on; newSaveStart leaves it off.
    start.firstRun = first;
    // The options as they stand at the start (CONTRACT OPTIONS: "fill RunStart.options at the start"): both keys, so the log holds them.
    start.options = optionsNow();
    begin(start, seed, capRowOfWindow());
  }

  function leaveRun(to: ScreenNow): void {
    sim = null;
    store.setHasSave(true);
    menu = to;
    // Main's way back is the Title (game-plan/SCREENS-menus.md l.576).
    trail = [at('title', titleMoment())];
    fixed = null;
  }

  /** Open a screen of the menus from the one showing, which becomes its way back. */
  function open(to: ScreenNow): Taken {
    trail.push({ ...menu });
    menu = to;
    return 'screen';
  }

  /** The Settings' view: every value the store holds, and what the device asks of motion. */
  const settingsView = (): SettingsView => settingsViewOf(store.settings(), { values: {}, calm: deviceCalm });
  /**
   * Reduce Motion, while active, "defaults `flashing` to `reduced` (if player had `on`; keeps `off` if player chose
   * `off`)" (game-plan/GAME-PLAN-settings.md l.94).
   * PICK (the same line; it does not say what Flashing is when Reduce Motion ends, nor whether the player may
   * set it on again meanwhile): the value itself is set once, when Reduce Motion becomes active, and is the
   * player's to change after; it is not set back when Reduce Motion ends.
   */
  let calmWas = false;
  function calmFlashing(): void {
    const calm = optionsNow().reduceMotion, row = settingRow(FLASHING);
    if (calm && !calmWas && row !== null && row.kind === 'choice' && choiceAt(row, store.setting(FLASHING)) === 0) store.setSetting(FLASHING, row.choices[1]!);
    calmWas = calm;
  }
  calmFlashing();
  /** One value of the Settings set: the Text size by its own road (a run that stands is told), the others in the store. */
  function setSetting(name: string, value: string | number): void {
    if (name === TEXT_SIZE) core.setTextSize(Number(value)); else store.setSetting(name, value);
    calmFlashing();
  }

  /** The moment of a group of the Settings that this window's family has a layout of; null when it has none. */
  function settingsMoment(group: string): string | null {
    const held = layoutMoments(lay.family).filter((m) => m.startsWith(`${SETTINGS}/`)).map((m) => m.slice(SETTINGS.length + 1));
    // The Controls group is composed twice, for the keys and for touch: a touch window shows the touch one where the family holds both.
    const kinds = held.filter((m) => m.startsWith(`${group}_`));
    return held.find((m) => m === group) ?? kinds.find((m) => m.endsWith(win.touch ? '_touch' : '_computer')) ?? kinds[0] ?? null;
  }

  function send(body: InputBody): Taken { held.push(body); return 'input'; }

  function actInRun(control: string, state: State): Taken {
    const run = state.run;
    const overlay = run.overlay;
    if (run.end !== null) {
      if (control === 'run.result.retry') { store.setHasSave(true); ride(false); return 'screen'; }
      if (control === 'run.result.main_menu') { leaveRun(at('main_menu', 'saved')); return 'screen'; }
      return 'none';
    }
    if (ui.controllerLost) {
      if (control === 'run.ctrl.lost_resume') { ui.controllerLost = false; return 'screen'; }
      return 'none';
    }
    if (run.pause !== null) {
      const stage = run.pause.stage;
      if (stage === 'menu') {
        switch (control) {
          case 'run.pause.resume': sounds.app('resume'); return send({ type: 'resume' });
          case 'run.pause.tab_build': ui.pauseTab = 'build'; return 'screen';
          case 'run.pause.tab_stats': ui.pauseTab = 'stats'; return 'screen';
          case 'run.pause.restart': sounds.app('panelOpens'); return send({ type: 'prompt', prompt: 'restart', answer: 'ask' });
          case 'run.pause.leave': sounds.app('panelOpens'); return send({ type: 'prompt', prompt: 'leave', answer: 'ask' });
          default: return 'none';
        }
      }
      if (stage === 'leave') {
        // Save and leave shows dim in Phase 1 (the manager's ruling: checkpoints are in memory): it takes no press.
        if (control === 'run.pause.leave_end_btn') return send({ type: 'prompt', prompt: 'endRun', answer: 'ask' });
        if (control === 'run.pause.leave_cancel') return send({ type: 'prompt', prompt: 'leave', answer: 'cancel' });
        return 'none';
      }
      if (stage === 'endRun') {
        if (control === 'run.pause.leave_end_btn') { sounds.app('destructiveConfirm'); return send({ type: 'prompt', prompt: 'endRun', answer: 'confirm' }); }
        if (control === 'run.pause.leave_cancel') return send({ type: 'prompt', prompt: 'endRun', answer: 'cancel' });
        return 'none';
      }
      if (control === 'run.pause.restart_btn') { sounds.app('destructiveConfirm'); return send({ type: 'prompt', prompt: 'restart', answer: 'confirm' }); }
      if (control === 'run.pause.leave_cancel') return send({ type: 'prompt', prompt: 'restart', answer: 'cancel' });
      return 'none';
    }
    if (control === 'pause') { sounds.app('pause'); return send({ type: 'pause' }); }
    if (overlay === null) return 'none';
    // card_input_delay_s: the rules take no press on an overlay before its inputFrom; the app sends none.
    if (run.gateTick < overlay.inputFrom) {
      // But the Skip of a chest's reveal is kept for the tick the guard is over (the ruling under the chest's branch below).
      if (overlay.kind === 'chest' && overlay.stage === 'reveal' && control === 'run.chest.skip') { skipOwed = true; return 'input'; }
      return 'none';
    }
    // The FALLEN prompt: RISE and FALL are the rules' own input; Back is no control of it (src/ui/binders/revive_prompt.ts).
    if (overlay.kind === 'revive') { const body = reviveInput(control); return body === null ? 'none' : send(body); }
    if (overlay.kind === 'hand') {
      if (overlay.banishAsk !== null) {
        if (control === 'run.card.banish_confirm') { ui.handMode = 'pick'; return send({ type: 'confirm' }); }
        if (control === 'run.card.cancel' || control === 'run.card.tool_banish') { ui.handMode = 'pick'; return send({ type: 'cancel' }); }
        return 'none';
      }
      const card = /^card:(\d+)$/.exec(control);
      if (card) {
        const position = Number(card[1]);
        if (position >= overlay.cards.length) return 'none';
        const mode = ui.handMode;
        if (mode === 'hold') { ui.handMode = 'pick'; return send({ type: 'hold', position }); }
        if (mode === 'banish') return send({ type: 'banish', position });
        return send({ type: 'pick', position });
      }
      const c = state.charges;
      switch (control) {
        case 'run.card.tool_reroll': return ui.handMode === 'pick' && c.reroll > 0 ? send({ type: 'reroll' }) : 'none';
        case 'run.card.tool_hold':
          if (ui.handMode === 'hold') { ui.handMode = 'pick'; return 'screen'; }
          if (ui.handMode === 'pick' && c.hold > 0) { ui.handMode = 'hold'; return 'screen'; }
          return 'none';
        case 'run.card.tool_banish':
          if (ui.handMode === 'banish') { ui.handMode = 'pick'; return 'screen'; }
          if (ui.handMode === 'pick' && c.banish > 0) { ui.handMode = 'banish'; return 'screen'; }
          return 'none';
        case 'run.card.tool_skip': return ui.handMode === 'pick' ? send({ type: 'skip' }) : 'none';
        default: return 'none';
      }
    }
    if (overlay.kind === 'chest') {
      // The manager's ruling of Dec 2 (point 12): "the screen sends its `skip` when the guard is over, or again
      // until it is taken." The rules drop a skip inside card_input_delay_s (src/sim/chests/index.ts, `early`),
      // so the press is kept and sent by step() at the first tick the guard is over.
      if (overlay.stage === 'reveal') {
        if (control !== 'run.chest.skip') return 'none';
        skipOwed = true;
        return 'input';
      }
      if (overlay.stage === 'choice') {
        const card = /^card:(\d+)$/.exec(control);
        if (card) {
          const choice = overlay.choices[Number(card[1])];
          return choice === undefined ? 'none' : send({ type: 'prompt', prompt: 'chestChoice', choice });
        }
        if (control === 'run.chest.not_now') return send({ type: 'prompt', prompt: 'chestChoice', choice: null });
        return 'none';
      }
      if (control === 'run.chest.collect') return send({ type: 'prompt', prompt: 'chestCollect' });
      if (control === 'run.chest.redraw') return redrawDim(state, overlay) === null ? send({ type: 'prompt', prompt: 'chestRedraw' }) : 'none';
      return 'none';
    }
    return 'none';
  }

  function actInMenu(control: string, along?: number): Taken {
    // The way back: the opener, as it was left (game-plan/SCREENS-menus.md l.571; the Title has none, l.575).
    if (control === BACK) {
      const to = trail.pop();
      if (to === undefined) return 'none';
      menu = to;
      return 'screen';
    }
    if (menu.id === SETTINGS) {
      const group = SETTINGS_TAB.exec(control)?.[1];
      const moment = group === undefined ? null : settingsMoment(group);
      if (moment !== null) { menu = at(SETTINGS, moment); return 'screen'; }
      // A row of the list: its binder answers the press with the one value to set, and the screen stays.
      const step = pressSetting(settingsView(), control, along);
      if (step === null || step.kind !== 'deed' || step.deed.type !== SET) return 'none';
      setSetting(String(step.deed.setting), step.deed.value as string | number);
      return 'screen';
    }
    // The gear of the Title and of Main opens the Settings (l.575, l.576), on the first group of its rail.
    if (control === SETTINGS && (menu.id === 'title' || menu.id === 'main_menu')) {
      const first = settingsMoment(SETTINGS_FIRST);
      return first === null ? 'none' : open(at(SETTINGS, first));
    }
    switch (`${menu.id}/${control}`) {
      // Ruling O2: on the first launch the Title's Ride goes straight into the level.
      case 'title/menu.title.ride': ride(true); return 'screen';
      case 'title/menu.title.main_menu': return open(at('main_menu', 'saved'));
      case 'main_menu/level_select': return open(at('land_view', 'level_open'));
      case 'land_view/menu.land.start': return open(at('loadout', 'save_a'));
      case 'loadout/menu.loadout.ride_out': ride(false); return 'screen';
      default: return 'none';
    }
  }

  function applyWindow(spec: WindowSpec): void {
    const before = lay;
    win = spec;
    lay = layoutWindow(win);
    if (sim === null || sim.state.run.end !== null) return;
    held.push(viewInput());
    held.push({ type: 'thaw' });
    if (changeAsksPause(before, lay, windowSideChangeShare()) && sim.state.run.pause === null) held.push({ type: 'pause' });
  }

  function step(): boolean {
    if (sim === null) return false;
    const state = sim.state;
    // The run has ended: the results stand and the rules take no more steps.
    if (state.run.end !== null) return false;
    if (relay !== null) {
      if (relay.stepsLeft <= 0) { const spec = relay.spec; relay = null; applyWindow(spec); } else relay.stepsLeft -= 1;
    }
    const tick = state.run.gateTick;
    const bodies: InputBody[] = [];
    const later: InputEvent[] = [];
    for (const input of queued) {
      if (input.tick > tick) { later.push(input); continue; }
      const { tick: _its, ...body } = input;
      void _its;
      bodies.push(body as InputBody);
    }
    queued = later;
    // A replay plays its own inputs and no other: what the page gathered is dropped.
    if (playback) { held = []; steering = { ...steerSent }; }
    if ((steering.x !== steerSent.x || steering.y !== steerSent.y) && state.run.end === null) {
      bodies.push({ type: 'steer', x: steering.x, y: steering.y });
      steerSent = { ...steering };
    }
    bodies.push(...held);
    held = [];
    // The player's options (the manager's ruling of Dec 2, point 13): a change while the run stands goes to the
    // rules as logged input, with the keys that changed. What the rules hold is asked of their one reader.
    if (!playback) {
      const now = optionsNow();
      const changed: PlayerOptions = {};
      for (const name of OPTION_NAMES) if (optionOn(state, data, name) !== now[name]) changed[name] = now[name];
      if (Object.keys(changed).length > 0) bodies.push({ type: 'options', ...changed });
    }
    // A Skip pressed on a chest's reveal: sent when the rules' guard is over, and dropped when the reveal is gone.
    if (skipOwed) {
      const open = state.run.overlay;
      if (playback || open === null || open.kind !== 'chest' || open.stage !== 'reveal') skipOwed = false;
      else if (tick >= open.inputFrom) bodies.push({ type: 'skip' });
    }
    const hadOverlay = state.run.overlay;
    const report = sim.step(bodies);
    for (const event of report.events) {
      sounds.event(event);
      if (event.type === 'runEnded') afterEnd(event.route);
    }
    if (sim !== null && state.run.overlay !== hadOverlay) ui.handMode = 'pick';
    cues.note(state, report.events);
    core.onStep?.(state, report.events);
    return true;
  }

  function afterEnd(route: string): void {
    store.setHasSave(true);
    if (route === 'restart' && last !== null) {
      // Restart: the same level and loadout, a new seed, at once (work/PHASE-1-MAP.md 6.1, Pause).
      const again = last;
      const seed = mix32(options.seed + store.runsStarted());
      begin(again.start, seed, again.capRow);
    } else if (route === 'leave') leaveRun(at('main_menu', 'saved'));
  }

  const core: Core = {
    data,
    store,
    onStep: null,
    onRun: null,
    screen() {
      if (fixed !== null) return { ...fixed };
      if (sim !== null) return runScreen(sim.state, ui);
      return menu.id === 'title' ? at('title', titleMoment()) : { ...menu };
    },
    fixed: () => fixed !== null,
    openScreen(id, moment) {
      // The two routes of the gate open here: the Title of a first launch and the Title of a save.
      if (id === 'title' && (moment === undefined || moment === 'first_ride' || moment === 'returning_main')) {
        if (moment !== undefined) store.setHasSave(moment === 'returning_main');
        if (sim !== null) { sim = null; ui = freshRunUi(); }
        menu = at('title', titleMoment());
        trail = [];
        fixed = null;
        return;
      }
      // A fixed moment is shown from outside with no press and no state: a run on hand is left (the rules stop; nothing steps under the screen).
      if (sim !== null) { sim = null; ui = freshRunUi(); }
      fixed = at(id, moment ?? id);
    },
    openLive(id, moment) {
      if (sim !== null) { sim = null; ui = freshRunUi(); }
      trail = [at('title', titleMoment()), at('main_menu', 'saved')];
      menu = at(id, moment ?? id);
      fixed = null;
    },
    window: () => win,
    layout: () => lay,
    capRow: () => (sim !== null && last !== null ? last.capRow : capRowOfWindow()),
    setWindow(spec) {
      if (sim === null || sim.state.run.end !== null) { applyWindow(spec); return; }
      // LR515 (h): the run freezes at once; after the rest the window is laid again. A change during the rest starts the rest again.
      if (relay === null) held.push({ type: 'freeze' });
      relay = { spec, stepsLeft: Math.round(windowRestS() * data.stepHz) };
    },
    setTextSize(pct) {
      store.setTextSizePct(pct);
      // The strip's height follows the Text size: a run that stands is told, as at a change of the window.
      if (sim !== null && sim.state.run.end === null) held.push(viewInput());
    },
    options: () => optionsNow(),
    setReduceMotion(word) { store.setReduceMotionWord(word); calmFlashing(); },
    setQuickChests(on) { store.setQuickChests(on); },
    setDeviceReduceMotion(on) { deviceCalm = on; calmFlashing(); },
    startRun(start, seed, capRow) { begin(start, seed, capRow); },
    seedNextRun(seed) { oneSeed = seed; },
    queueInputs(inputs) { queued.push(...inputs.map((i) => ({ ...i }))); },
    setPlayback(on) { playback = on; },
    press(body) { if (sim !== null) held.push(body); },
    steer(x, y) { steering = { x, y }; },
    act(control, along) {
      if (fixed !== null) return 'none';
      if (playback && sim !== null) return 'none';
      return sim !== null ? actInRun(control, sim.state) : actInMenu(control, along);
    },
    setControllerLost(lost) {
      if (sim === null || sim.state.run.end !== null || playback) return;
      ui.controllerLost = lost;
    },
    step,
    frame(frameS) {
      if (sim === null) return 0;
      const f = frame(carry, frameS, rules);
      carry = f.carry;
      if (f.stalled) held.push({ type: 'background' });
      // A stalled frame runs no tick; its Pause is taken by one step so that the screen shows it.
      const ticks = f.stalled ? 1 : f.ticks;
      for (let i = 0; i < ticks && sim !== null; i++) step();
      return carry;
    },
    ui: () => ui,
    view: () => (fixed === null && sim === null && menu.id === SETTINGS ? settingsView() : undefined),
    state: () => (sim === null ? null : sim.state),
    leaving: () => (sim === null ? [] : cues.standing(sim.state)),
    stateHash: () => (sim === null ? null : sim.hash()),
    replay: () => (sim === null ? null : sim.replay()),
    soundCounts: () => sounds.counts(),
    standInCards: () => options.modules === undefined && xpIsStandIn(buildModules()),
  };
  return core;
}
