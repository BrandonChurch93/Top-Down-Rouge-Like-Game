// The contract between the app (src/app/: the screens, the inputs, the page's loop) and whoever drives it
// from outside (src/capture/: the frame interface, the proofs by the headless browser, a replay or a rider
// played in the page). Types only. It is the lead's: a change goes through the lead.
// (Not one of the store seams of kit/05-ARCHITECTURE.md: those are the doorways of STORES.md, section 4.)
//
// The app may add to its own object; it takes no call away. The frame interface (window.showcase) is built
// on these calls and on no inner part of the app.
import type { CapRowName, InputEvent, ReplayFile, RunStart, State } from '../sim/contract/index';
import type { Insets } from '../core/window';
import type { SceneDiagnostic, SceneStandIn } from './level-scene';

/** A window to lay the game out in: a name of `windows` in config/showcase.json, or a size in device pixels. */
export type GameWindowAsk =
  | string
  | { width: number; height: number; insets?: Partial<Insets>; touch?: boolean; deviceScale?: number };

export interface GameOptions {
  canvas: HTMLCanvasElement;
  /**
   * `clock`: the page's own loop steps the rules by the accumulator and draws (the mode `live`).
   * `driven`: nothing moves and nothing is drawn until the caller asks (capture, the proofs, autopilot).
   * In both, a key, a touch and a controller are listened to and become input events.
   */
  drive: 'clock' | 'driven';
  /** The window to start in; without it, the real window of the page. */
  window?: GameWindowAsk;
}

/** The screen showing now: its id in the composed lists and its moment. */
export interface ScreenNow {
  id: string;
  moment: string | null;
}

/** One control a pointer or a finger can press: its hit rectangle, in device pixels of the canvas. */
export interface ControlBox {
  /** The control's id in the composed lists (a card of a hand: its id and its position). */
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  enabled: boolean;
}

/** What the window rule (LR515) gave the window in use. */
export interface LayoutNow {
  family: string;
  scale: number;
  capRow: CapRowName;
  widthPx: number;
  heightPx: number;
}

export interface Game {
  /** Everything is loaded and the first screen stands. */
  readonly ready: Promise<void>;
  screen(): ScreenNow;
  /** Open a screen by its id in the composed lists, at a moment of it, with the fixed state of that moment. */
  openScreen(id: string, moment?: string): void;
  /** Every control of the screen showing, with its hit rectangle (LR515, point (f)). */
  controls(): readonly ControlBox[];
  /**
   * The id of the control in focus on the screen showing: an id of `controls()`, the one a Confirm lands on. Null where
   * no control takes a press and where the pointer was the last device. Read only: asking moves nothing (the lead's
   * ruling of Dec 2, 2026, 11:04 PM MT, so that the play proof reads the focus instead of reckoning it).
   */
  focus(): string | null;
  layout(): LayoutNow;
  /**
   * Start a run from outside, past the menus: a replay, or a rider played in the page.
   * Contract 3 (P2; kit/07-QUALITY-BAR.md l.97, M4): `buildCommit` is the commit the run's state carries
   * (meta.buildCommit, a part of the state hash): given by the page when it plays a replay file, so that the
   * replay meets its checkpoints; where not given, the app's own.
   */
  startRun(start: RunStart, seed: number, capRow: CapRowName, buildCommit?: string): void;
  /**
   * Contract 3 (P1; kit/05-ARCHITECTURE.md l.107; kit/REQUESTS.md, R6): hand the name on to the level
   * scene's own setDiagnostic (level-scene.ts). Optional until the app fills it.
   */
  setDiagnostic?(name: SceneDiagnostic): void;
  /** Hold these inputs: each is taken at its own tick (InputEvent.tick), beside what the devices give. */
  queueInputs(inputs: readonly InputEvent[]): void;
  /** `driven` only: call step() of the rules this many times, with no picture; the scene ticks with it. */
  advance(steps: number): void;
  /** `driven` only: draw one picture now and wait until it is on the canvas; the field with or without the interface over it. */
  draw(options?: { interface?: boolean; alpha?: number }): Promise<void>;
  setWindow(ask: GameWindowAsk): void;
  /** The setting text_size_pct, one of the values the plan allows. */
  setTextSize(pct: number): void;
  /** The state of the rules in the run on hand; null outside a run. Read it, never change it. */
  state(): State | null;
  /** The hash of that state (hashState of the contract); null outside a run. */
  stateHash(): string | null;
  /** The run on hand as a replay file, whole so far; null outside a run. */
  replay(): ReplayFile | null;
  /** How often each sound event fired since the page loaded, by its id in the plan's sound list. */
  soundCounts(): Record<string, number>;
  /** Every stand-in showing or loaded: the level scene's own list (LevelScene.standIns()) and the screens' parts. info() of the frame interface lists them. */
  standIns(): { scene: readonly SceneStandIn[]; screens: readonly SceneStandIn[] };
  /** `driven` only: the next run started from a screen (Ride pressed on the real Title) takes this seed, once. */
  seedNextRun(seed: number): void;
  /**
   * R83 (the capture's ask; the lead's ruling of Dec 4, 2026, 3:35 AM MT): a replay is playing (the
   * autopilot). While it is on, the inputs handed by queueInputs are the only ones the rules get: the devices
   * (a key, a touch, a controller), the window and a stalled frame give none (src/app/core.ts, setPlayback),
   * so that nothing of the page moves a checkpoint. Off: they are heard again. It starts no run and moves no
   * tick. Optional until every Game fills it: a caller asks `game.playback?.(on)`, by this contract and by no
   * cast.
   */
  playback?(on: boolean): void;
  destroy(): void;
}

/** What src/app/game.ts exports: `export const createGame: CreateGame = ...`. */
export type CreateGame = (options: GameOptions) => Game;
