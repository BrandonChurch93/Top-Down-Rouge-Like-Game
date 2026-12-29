// The loop of the rules (work/PHASE-1-MAP.md, section 2 and module S1): one call of step() is one tick of the
// gate. It takes the tick's inputs, and, when no hand, chest, prompt, Pause or freeze is open, runs one world
// tick: the steps of STEPS, in that order, over the registry. It owns the clocks, the schedule, Pause and its
// prompts, the freeze, the checkpoints and the record a replay is made from.
//
// The loop holds nothing of the run outside the state but the record of the inputs: the state, the start and
// the inputs are the whole run.
import {
  MODULE_NAMES, REPLAY_FORMAT, SimCtx, VIEW_UNITS_PER_L, buildData, gateClosed, guardAnew, hashState, makeState, setFaceTold, setOptions, setViewBase,
} from '../contract/index';
import type {
  CapRow, CapRowName, Checkpoint, CheckpointWhy, InputBody, InputEvent, Modules, Overlay, ReplayFile, RunStart, SimData,
  SimEvent, State,
} from '../contract/index';

/** Seconds in a minute: a unit of time, not a number of the game. */
const S_PER_MIN = 60;

// The unit of the input `view` is VIEW_UNITS_PER_L of the contract's inputs.ts (revision 1 moved it there).

export interface SimOptions {
  /** The data; by default the data of src/data/. */
  data?: SimData;
  /** The build's commit, for the replay file; '' when not known. */
  buildCommit?: string;
}

/** What one call of step() did. */
export interface StepReport {
  /** True when a world tick ran; false when the gate was closed. */
  worldTick: boolean;
  /** The events sent in this call, in order. The first call also gives those sent before it: the modules' init and the checkpoint of the Ride's start. */
  events: SimEvent[];
  /** The checkpoints made at the end of this call. */
  checkpoints: Checkpoint[];
}

export interface Sim {
  readonly state: State;
  readonly ctx: SimCtx;
  readonly data: SimData;
  readonly modules: Modules;
  /**
   * One tick of the gate: take the inputs of this tick in the order given (the loop stamps each with
   * state.run.gateTick), then run one world tick unless the gate is closed.
   */
  step(inputs?: readonly InputBody[]): StepReport;
  /** The hash of the state as it stands. */
  hash(): string;
  /** The replay file of the run so far. */
  replay(): ReplayFile;
  /**
   * The state as it stood at the last checkpoint: a copy, kept in memory (ruling O16; exact-rules H2: "keeps
   * the last valid commit"). resumeSim takes a run up from it.
   */
  saved(): State;
}

/** The ticks of the wave clock at which the level's things fall due, and the lengths the loop counts. */
interface Plan {
  fights: number[];
  elites: number[];
  quarters: number[];
  minute: number;
  checkpoint: number;
}

function planOf(state: State, ctx: SimCtx): Plan {
  const level = ctx.data.level(state.meta.start.level);
  return {
    fights: level.fights.map((f) => ctx.ticks(f.atS)),
    elites: level.eliteTimesS.map((s) => ctx.ticks(s)),
    quarters: level.quarterMarksS.map((s) => ctx.ticks(s)),
    minute: ctx.ticks(S_PER_MIN),
    checkpoint: ctx.ticks(ctx.data.number('run_checkpoint_s')),
  };
}

function overlayOf(state: State): Overlay | null {
  return state.run.overlay;
}

function over(state: State): boolean {
  const phase = state.run.phase;
  return phase === 'victory' || phase === 'defeat' || phase === 'ended';
}

class Loop implements Sim {
  private readonly plan: Plan;
  private readonly inputs: InputEvent[] = [];
  private steps = 0;
  private endMarked: boolean;
  private kept: State;

  constructor(
    readonly state: State,
    readonly ctx: SimCtx,
    readonly data: SimData,
    readonly modules: Modules,
    /** False for a sim made on a state already under way: it holds no record of the inputs before it. */
    private readonly whole: boolean,
  ) {
    this.plan = planOf(state, ctx);
    this.endMarked = state.log.checkpoints.some((c) => c.why === 'end');
    this.kept = structuredClone(state);
  }

  step(inputs: readonly InputBody[] = []): StepReport {
    const { state, ctx } = this;
    const run = state.run;
    const gateTick = run.gateTick;
    // Step 0, the gate, and the inputs of step 1.
    for (const body of inputs) {
      const input = { ...body, tick: gateTick } as InputEvent;
      this.inputs.push(input);
      this.take(input);
    }
    this.steps += 1;
    let worldTick = false;
    if (!gateClosed(state)) {
      worldTick = true;
      if (run.phase === 'settling') this.settleTick();
      else this.worldTick();
    }
    run.gateTick = gateTick + 1;
    if (run.end !== null && !this.endMarked) {
      this.endMarked = true;
      ctx.checkpoint('end');
    }
    ctx.syncStreams();
    const checkpoints = this.makeCheckpoints();
    return { worldTick, events: ctx.takeEvents(), checkpoints };
  }

  hash(): string {
    this.ctx.syncStreams();
    return hashState(this.state);
  }

  replay(): ReplayFile {
    if (!this.whole) throw new Error('This run was taken up from a state under way: it holds no record of the inputs before that, so it gives no replay file.');
    const { meta, run, log } = this.state;
    return {
      format: REPLAY_FORMAT,
      seed: meta.seed,
      dataHash: meta.dataHash,
      buildCommit: meta.buildCommit,
      start: structuredClone(meta.start),
      capRow: meta.capRow.name,
      inputs: structuredClone(this.inputs),
      steps: this.steps,
      checkpoints: structuredClone(log.checkpoints),
      end: run.end === null ? null : { ...run.end },
    };
  }

  // PICK (work/PHASE-1-MAP.md O16 l.649, the manager's ruling: checkpoints kept in memory from Phase 1): the
  // state as it stood at the last checkpoint is kept as one copy in memory; saving it to the machine is Phase 2.
  saved(): State {
    return structuredClone(this.kept);
  }

  /** The checkpoint of the Ride's start (exact-rules H2), made once the modules have laid their start. */
  rideStart(): void {
    this.ctx.asks.unshift('rideStart');
    this.ctx.syncStreams();
    this.makeCheckpoints();
  }

  // -------------------------------------------------------------------------------------------------
  // Step 0 and step 1: the inputs

  private take(input: InputEvent): void {
    const { state, ctx, modules, data } = this;
    const run = state.run;
    // A run that is over takes nothing.
    if (over(state)) return;
    switch (input.type) {
      // PICK (work/PHASE-1-MAP.md section 2, steps 0 and 1): steering and the view are stored at once even
      // under a closed gate, so that the stick's last place stands when the world goes on. Storing them runs
      // no world step.
      case 'steer':
        modules.rider.steer(state, ctx, input);
        return;
      case 'face':
        // R101: a told facing side and its taking away are stored at once, under a closed gate too, as the
        // stick is. The loop writes the key itself; the rider's step 5 holds the side (R102).
        // T51: and the bearing told beside it, where one came (Rider.faceToldDir).
        setFaceTold(state, input.side, input.x, input.y);
        return;
      case 'view':
        // The camera at a ring (work/CAMERA.md): the window at 1.00x and its top HUD strip go to view.base; w
        // and h follow as the base's times the zoom that stands.
        // R82: the HUD's parts over the field ride the same input, in the same unit; absent is none.
        setViewBase(
          state, input.w / VIEW_UNITS_PER_L, input.h / VIEW_UNITS_PER_L, (input.hudTop ?? 0) / VIEW_UNITS_PER_L,
          input.hudOver?.map((p) => ({ part: p.part, x: p.x / VIEW_UNITS_PER_L, y: p.y / VIEW_UNITS_PER_L, w: p.w / VIEW_UNITS_PER_L, h: p.h / VIEW_UNITS_PER_L })),
          // R96: the tray's foot rides the same input, in the same unit; absent is none.
          input.hudTray === undefined ? undefined : input.hudTray / VIEW_UNITS_PER_L,
          // O592: the row's foot rides the same input, in the same unit; absent is none.
          input.hudRow === undefined ? undefined : input.hudRow / VIEW_UNITS_PER_L,
        );
        // Contract 2: the window of the solids follows the view at once, under a closed gate too, where no
        // step of the field runs. It draws nothing and moves no body.
        modules.field.solidsWindow?.(state, ctx);
        return;
      case 'options':
        // The player's options (GAME-PLAN-settings.md l.18: "Every setting takes effect immediately without
        // restarting a run"): stored at once, under any overlay and in Pause, as the view is. Storing them
        // runs no world step and makes no checkpoint.
        setOptions(state, input);
        return;
      case 'pause':
        if (run.pause === null) {
          run.pause = { stage: 'menu' };
          ctx.checkpoint('pause');
        }
        return;
      case 'resume':
        // Resume is a row of Pause itself (game-plan/GAME-PLAN-exact-rules.md l.103, G6). PICK: it is taken
        // from Pause's own rows only, so a prompt is cancelled first; `ask` is taken from any stage, for End the
        // run stands inside the Leave prompt.
        // O3188 (l.123, H3: "with fresh input guard"; the lead's ruling of Dec 11, 2026, 3:50 PM MT: "the same
        // fresh guard for the page that comes back from the background"): a decision that stood open under
        // the Pause is guarded anew from this tick of the gate, so the press that closed the Pause, or one
        // close behind it, picks nothing. PICK: it is armed at every closing of a Pause over a decision,
        // whoever opened the Pause; the stick and the told side are not moved here (l.167, "clears old
        // input": the page's, as at focusLost below).
        if (run.pause !== null && run.pause.stage === 'menu') {
          run.pause = null;
          guardAnew(state, data, input.tick);
        }
        return;
      case 'background':
        // The page is out of sight (game-plan/GAME-PLAN-exact-rules.md l.195, I6: "When visibility goes to
        // background, save and pause live play every time"; l.121, H2: a checkpoint at background;
        // GAME-PLAN-settings.md l.56: "backgrounding always saves and pauses"). No switch is asked here.
        if (run.pause === null) run.pause = { stage: 'menu' };
        ctx.checkpoint('background');
        return;
      case 'focusLost':
        // The page is still seen and lost the focus, or a frame stalled (exact-rules l.195, I6: "For ordinary
        // focus loss while still visible, `Pause on focus loss` controls whether live play pauses";
        // GAME-PLAN-settings.md l.56; BALANCE-feel.md l.412, the stall). With the switch on it is the input
        // `pause` to the letter, Pause's own checkpoint with it (H2); with the switch off it is nothing.
        // PICK (game-plan/GAME-PLAN-exact-rules.md l.195, I6: "always clear stale input" names no hand): the
        // loop moves no stick here, with the switch on or off; the page clears it with a `steer` at rest.
        if (!data.on('pause_on_focus_loss')) return;
        if (run.pause === null) {
          run.pause = { stage: 'menu' };
          ctx.checkpoint('pause');
        }
        return;
      case 'freeze':
        run.frozen = true;
        return;
      case 'thaw':
        run.frozen = false;
        return;
      case 'prompt':
        if (input.prompt === 'leave' || input.prompt === 'endRun' || input.prompt === 'restart') this.pausePrompt(input.prompt, input.answer);
        else this.overlayInput(input);
        return;
      default:
        this.overlayInput(input);
    }
  }

  /** Pause's prompts (exact-rules G6). */
  private pausePrompt(prompt: 'leave' | 'endRun' | 'restart', answer: 'ask' | 'confirm' | 'cancel'): void {
    const { state, ctx, modules } = this;
    const pause = state.run.pause;
    if (pause === null) return;
    if (answer === 'ask') {
      // End the run is also asked from the Leave prompt.
      pause.stage = prompt;
      return;
    }
    if (pause.stage !== prompt) return;
    if (answer === 'cancel') {
      pause.stage = 'menu';
      return;
    }
    if (prompt === 'leave') {
      // Save and leave "writes the current paused checkpoint ... without banking or ending anything"
      // (game-plan/GAME-PLAN-exact-rules.md l.103). PICK: the run stays paused and is not ended; the page
      // goes to Main. The checkpoint is kept in memory in Phase 1 (ruling O16).
      pause.stage = 'menu';
      ctx.checkpoint('pause');
      return;
    }
    state.run.pause = null;
    modules.field.endRun(state, ctx, prompt);
  }

  /** An input for the open hand, chest or revive prompt. Pause and the freeze stand over it. */
  private overlayInput(input: InputEvent): void {
    const { state, ctx, modules } = this;
    const run = state.run;
    const overlay = run.overlay;
    if (overlay === null || run.pause !== null || run.frozen) return;
    if (overlay.kind === 'hand') modules.cards.overlayInput(state, ctx, input);
    else if (overlay.kind === 'chest') modules.chests.overlayInput(state, ctx, input);
    else modules.rider.overlayInput(state, ctx, input);
    if (overlayOf(state) !== null) return;
    // It closed. What waits opens with no live tick between (exact-rules F1, D8): a touched chest, then the
    // oldest queued hand. When nothing waits after a reward, live play goes on with overlay_safety_s.
    // PICK (game-plan/GAME-PLAN-exact-rules.md l.95, G2): the revive prompt has a safety of its own, so
    // rider.rewardsClosed is not called when it closes.
    this.openRewards();
    if (overlayOf(state) === null && state.run.phase === 'live' && overlay.kind !== 'revive') modules.rider.rewardsClosed(state, ctx);
  }

  /** Step 13, and the gate after a closed overlay: a touched chest first, then the oldest queued hand. */
  private openRewards(): void {
    const { state, ctx, modules } = this;
    while (state.run.phase === 'live' && overlayOf(state) === null) {
      const chest = state.field.touchedChests[0];
      const queued = state.xp.handQueue.length;
      if (chest === undefined && queued === 0) return;
      // The fall of a middle boss is seen whole (BossModule.falling; the lead's bb64 and bb66 of Dec 11,
      // 2026): while it plays no chest and no hand opens. A touched chest waits on field.touchedChests and
      // an earned hand on xp.handQueue for the first step it is over; then the chest first, as ever.
      if (modules.boss.falling?.(state, ctx) === true) return;
      if (chest !== undefined) {
        modules.chests.open(state, ctx, chest);
        const opened = overlayOf(state);
        if (opened === null && state.field.touchedChests[0] === chest) {
          throw new Error(`chests.open neither opened the chest ${chest} nor took it off field.touchedChests: the loop would ask for it for ever`);
        }
        // Exact-rules H2: a checkpoint before a drawn chest shows.
        if (opened !== null && opened.kind === 'chest') ctx.checkpoint('beforeChest');
        continue;
      }
      modules.cards.openHand(state, ctx);
      const opened = overlayOf(state);
      if (opened === null && state.xp.handQueue.length >= queued) {
        throw new Error('cards.openHand neither opened a hand nor took one off xp.handQueue: the loop would ask for it for ever');
      }
      // Exact-rules H2: a checkpoint before a drawn hand shows.
      if (opened !== null && opened.kind === 'hand') ctx.checkpoint('beforeHand');
    }
  }

  // -------------------------------------------------------------------------------------------------
  // Steps 2 to 15: one world tick

  private worldTick(): void {
    const { state, ctx, modules: m, plan } = this;
    const clock = state.clock;
    const due = state.due;

    // 2. Clocks. The wave clock stands still during a warning and a fight (exact-rules F2), after Clear, and
    // while a warning that is due waits behind a reward (exact-rules F1). PICK (game-plan/GAME-PLAN-exact-rules.md
    // l.81, F2, says only "at a boss warning"): the wave clock stands from the tick the warning is due, so a
    // reward that opens on that tick does not move the fight's time.
    clock.tick += 1;
    clock.sinceCheckpoint += 1;
    this.pruneDeparted();
    const waveRuns = clock.held === 'none' && due.bossWarning === null;
    if (waveRuns) clock.wave += 1;

    // 3. Schedule: what falls due on the wave clock. Each mark is met once, on the tick the clock reaches it.
    due.elites = [];
    due.quarters = [];
    due.minuteChanged = false;
    if (waveRuns) {
      const wave = clock.wave;
      const fight = plan.fights.indexOf(wave);
      if (fight >= 0) due.bossWarning = fight;
      plan.elites.forEach((at, slot) => {
        if (at === wave) due.elites.push(slot);
      });
      plan.quarters.forEach((at, quarter) => {
        if (at === wave) due.quarters.push(quarter);
      });
      const minute = Math.floor(wave / plan.minute);
      if (minute !== clock.minute) {
        clock.minute = minute;
        due.minuteChanged = true;
      }
      for (const quarter of due.quarters) m.field.quarter(state, ctx, quarter);
    }

    // 4 to 7.
    m.director.spawn(state, ctx);
    m.rider.move(state, ctx);
    m.enemies.move(state, ctx);
    m.boss.move(state, ctx);
    m.weapons.fire(state, ctx);

    // 8. Clear: the last boss died. The rider is safe: steps 10 to 14 do not run.
    const cleared = clock.held === 'cleared';
    if (cleared && state.run.phase === 'live') m.field.beginClear(state, ctx);

    // 9.
    m.field.collect(state, ctx);

    if (!cleared) {
      // 10 to 12.
      m.rider.takeHits(state, ctx);
      m.rider.regen(state, ctx);
      m.rider.death(state, ctx);
      // 13. Rewards, unless the rider fell or the revive prompt stands (exact-rules F1).
      this.openRewards();
      // 14. A boss warning that is due starts after the reward pause: it waits while a reward is open.
      if (state.run.phase === 'live' && overlayOf(state) === null && due.bossWarning !== null) m.boss.warning(state, ctx);
    }

    // 15. Clean-up and the periodic checkpoint.
    m.enemies.cleanUp(state, ctx);
    m.field.cleanUp(state, ctx);
    if (clock.sinceCheckpoint >= plan.checkpoint) ctx.checkpoint('livePlay');
  }

  /** Revision 1 of the contract: state.departed holds the bodies that left on the last tick and on this one. */
  private pruneDeparted(): void {
    const state = this.state;
    const from = state.clock.tick - 1;
    if (state.departed.length > 0 && state.departed[0]!.tick < from) state.departed = state.departed.filter((d) => d.tick >= from);
  }

  /**
   * A tick of the fly-in after Clear (exact-rules F4): the clock, the rider's camera and the settlement,
   * nothing else. The camera's step (RiderModule.settleCamera, the lead's ruling of Dec 2, 2026, 9:11 PM MT)
   * moves no body.
   * PICK (game-plan/GAME-PLAN-exact-rules.md F4 names no place for it): the camera comes before the
   * settlement, as the rider's step 5 comes before every step that can end a run, so the tick that sets
   * Victory moves the camera too.
   */
  private settleTick(): void {
    this.state.clock.tick += 1;
    // The clock moves here as in a world tick, so the list of the departed is kept to its two ticks here too
    // (found by the bed's first ride that cleared, Dec 3, 2026: the bodies that left on the tick of Clear
    // stood in the list through the whole fly-in).
    this.pruneDeparted();
    this.modules.rider.settleCamera?.(this.state, this.ctx);
    this.modules.field.settle(this.state, this.ctx);
  }

  // -------------------------------------------------------------------------------------------------
  // Checkpoints (exact-rules H2)

  /** Make the checkpoints asked for in this call. They all hold the state as it stands when the call is whole. */
  private makeCheckpoints(): Checkpoint[] {
    const { state, ctx } = this;
    if (ctx.asks.length === 0) return [];
    let asks: CheckpointWhy[] = [];
    for (const why of ctx.asks) if (!asks.includes(why)) asks.push(why);
    ctx.asks = [];
    // The checkpoint of live play is for play that had no other (exact-rules H2: "otherwise live play").
    // PICK (game-plan/GAME-PLAN-exact-rules.md l.121, H2): run_checkpoint_s is counted in world ticks since the
    // last checkpoint of any cause, and the checkpoint of live play is dropped when another falls in the same call.
    if (asks.length > 1) asks = asks.filter((why) => why !== 'livePlay');
    state.clock.sinceCheckpoint = 0;
    const hash = hashState(state);
    const made: Checkpoint[] = [];
    for (const why of asks) {
      const checkpoint: Checkpoint = { gateTick: state.run.gateTick, tick: state.clock.tick, why, hash };
      state.log.checkpoints.push(checkpoint);
      ctx.emit({ type: 'checkpoint', why, hash });
      made.push({ ...checkpoint });
    }
    this.kept = structuredClone(state);
    return made;
  }
}

/**
 * Start a run: the state at tick 0, every module's init in the order of MODULE_NAMES, and the checkpoint of
 * the Ride's start.
 */
export function createSim(start: RunStart, seed: number, capRow: CapRow | CapRowName, modules: Modules, options: SimOptions = {}): Sim {
  const data = options.data ?? buildData();
  const row = typeof capRow === 'string' ? data.capRow(capRow) : capRow;
  const state = makeState(start, seed, row, { data, buildCommit: options.buildCommit ?? '' });
  const ctx = new SimCtx(state, data, modules);
  for (const name of MODULE_NAMES) modules[name].init(state, ctx);
  // Weapons derives permanent Health after the rider initializes. Apply it before the first HUD frame.
  modules.rider.follow(state, ctx);
  const sim = new Loop(state, ctx, data, modules, true);
  sim.rideStart();
  return sim;
}

/**
 * Take up a run from a state under way (a copy made with structuredClone, an open hand or chest and all).
 * The kept streams go on where they stood; no module's init runs; nothing is drawn (exact-rules H3). Such a
 * sim plays on but gives no replay file, for it holds no record of the inputs before it.
 * O3188 (H3: "with fresh input guard"): a hand, a chest or the Revive prompt that stands open in the state is
 * guarded anew (`guardAnew` of the contract), as an opening on the last tick of the gate the state has taken
 * would have left it: the one word of the state this door writes. A state kept at the checkpoint of an
 * opening holds that very guard, and is taken up word for word.
 */
export function resumeSim(state: State, modules: Modules, options: SimOptions = {}): Sim {
  const data = options.data ?? buildData();
  if (state.meta.dataHash !== data.hash) {
    throw new Error(`This state was made on the data set ${state.meta.dataHash}; the data set here is ${data.hash}. It is not taken up.`);
  }
  guardAnew(state, data, state.run.gateTick - 1);
  return new Loop(state, new SimCtx(state, data, modules), data, modules, false);
}

/**
 * O158 (game-plan/GAME-PLAN-exact-rules.md l.125, H4; the lead's ruling of Dec 7, 2026, 3:22 AM MT, and his
 * order ct127 of Dec 12, 2026, 5:46 PM MT): take up a run FROM THE STORE, its field laid anew. The state is
 * taken up as `resumeSim` takes it (the same refusal of another data set in the same words, the same guard
 * anew of an open decision), and then `resumed` of each module that has one is called once, in the order of
 * MODULE_NAMES, with the state and the sim's own ctx, before the first step. What is laid anew is each
 * module's own clause (src/sim/contract/modules.ts, `Resumable`): the loop lays nothing itself, runs no
 * tick and makes no checkpoint. What the doors draw from the kept streams is written back at once, and
 * `saved()` is the state as the doors left it; the events they send leave with the report of the first
 * step. A run that is over lays nothing anew: no door is called.
 * FOR WHOM: the app, for a take-up from the store alone. A return from the background or from Pause in one
 * sitting is no resume of H4; the tests, the bed and the tools keep `resumeSim`, which calls no module.
 */
export function resumeRide(state: State, modules: Modules, options: SimOptions = {}): Sim {
  const data = options.data ?? buildData();
  if (state.meta.dataHash !== data.hash) {
    throw new Error(`This state was made on the data set ${state.meta.dataHash}; the data set here is ${data.hash}. It is not taken up.`);
  }
  guardAnew(state, data, state.run.gateTick - 1);
  const ctx = new SimCtx(state, data, modules);
  if (!over(state)) {
    for (const name of MODULE_NAMES) modules[name].resumed?.(state, ctx);
    ctx.syncStreams();
  }
  return new Loop(state, ctx, data, modules, false);
}
