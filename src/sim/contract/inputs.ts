// The input events (work/PHASE-1-MAP.md, 3.6; kit/05-ARCHITECTURE.md, the sim: "Logged inputs"). Nothing
// else enters the rules. One tagged union; each input carries its tick.
//
// The tick of an input is the count of calls of step() before the call that takes it (state.run.gateTick):
// PICK, because under a hand, a chest, Pause or a prompt no world tick runs (exact-rules F1), so the world
// tick alone cannot order the inputs given under an overlay.
import type { DataId, HudRect, Tick } from './types';

/**
 * The grid of steering: `steer` holds x and y as whole numbers from -STEER_GRID to STEER_GRID. A code
 * constant of the file format, not a number of the game: the tilt is x / STEER_GRID.
 */
export const STEER_GRID = 1000;

/**
 * Revision 1 (moved here from the loop): the input `view` holds the camera rectangle in whole parts of L,
 * this many to one L. A code constant of the file format, not a number of the game: the width in L is
 * w / VIEW_UNITS_PER_L. PICK (work/PHASE-1-MAP.md section 3.3: the inputs hold whole numbers only).
 */
export const VIEW_UNITS_PER_L = 1000;

/** The answers of a prompt (exact-rules D3 to D8, G1, G6). */
export type PromptAnswer =
  /** A chest's choice: a ready recipe by its data id, or Not now (null). */
  | { prompt: 'chestChoice'; choice: DataId | null }
  | { prompt: 'chestRedraw' }
  | { prompt: 'chestCollect' }
  /** The revive prompt: Rise again (true) or Fall (false). */
  | { prompt: 'revive'; rise: boolean }
  /** Pause's prompts. `ask` opens the prompt, `confirm` commits it, `cancel` goes back to Pause. */
  | { prompt: 'leave'; answer: 'ask' | 'confirm' | 'cancel' }
  | { prompt: 'endRun'; answer: 'ask' | 'confirm' | 'cancel' }
  | { prompt: 'restart'; answer: 'ask' | 'confirm' | 'cancel' };

/** An input without its tick. */
export type InputBody =
  /** Steering, logged when it changes: the tilt and direction after the device's own settings. */
  | { type: 'steer'; x: number; y: number }
  /**
   * R101 (kit/REQUESTS.md; GAME-PLAN-systems.md l.93, D4; GAME-PLAN-settings.md l.49, l.51, l.279): a facing
   * side the player tells with the mouse (`mouse_control_mode` = `face`) or the controller's right stick
   * (`right_stick_facing`), logged when it changes, as `steer`: `side` 1 is right and -1 is left, as
   * rider.facing. An input with no `side` takes the told side away (the stick let go, the mode turned off,
   * the pointer gone): absent is the one way to say none. Which side a pointer or a stick tells, after the
   * device's own settings and its dead zone, is the page's; the page sends it only while one of the two
   * options is on. The rules read no option for it. The loop stores it in state.rider.faceTold.
   * T51 (kit/addenda/036, rule 5: "the told facing becomes a direction (the pointer's bearing from the
   * knight, the right stick's own bearing)"): beside its side the input may carry a bearing, `x` and `y`,
   * whole numbers on the grid of STEER_GRID as `steer` holds them, y down the screen: the pointer's place
   * from the knight on the ground or the stick's own lean, of any length but nought. The loop stores it
   * over its length in state.rider.faceToldDir (setFaceTold of state.ts). A bearing with no side tells
   * nothing; a side with no bearing, with one part alone or with a bearing of no length tells the side
   * alone, as before the keys. How coarse the page makes the bearing is the page's: it is logged at each
   * change, as the stick is.
   */
  | { type: 'face'; side?: 1 | -1; x?: number; y?: number }
  /** A card picked by its visible position, from 0. */
  | { type: 'pick'; position: number }
  | { type: 'reroll' }
  | { type: 'skip' }
  | { type: 'hold'; position: number }
  /** Banish asks for a confirm; then `confirm` or `cancel`. */
  | { type: 'banish'; position: number }
  | { type: 'confirm' }
  | { type: 'cancel' }
  | { type: 'pause' }
  | { type: 'resume' }
  | ({ type: 'prompt' } & PromptAnswer)
  /** The window rule's freeze and its end (LR515 (h)). */
  | { type: 'freeze' }
  | { type: 'thaw' }
  /**
   * The page went out of sight (the tab hidden, the app in the background): Pause and the checkpoint
   * `background`, every time, whatever `pause_on_focus_loss` says (exact-rules l.195, I6; l.121, H2;
   * GAME-PLAN-settings.md l.56 "backgrounding always saves and pauses").
   */
  | { type: 'background' }
  /**
   * The page is still seen and lost the focus, or a frame stalled (the accumulator's `stalled`): where
   * `pause_on_focus_loss` is on it is the input `pause` to the letter (Pause, and Pause's checkpoint if none
   * stood); where the switch is off it does nothing (exact-rules l.195, I6; BALANCE-feel.md l.412). The
   * loop reads the switch from the data. The stale input of I6 ("always clear stale input") is the page's
   * to clear, with a `steer` at rest: this input moves no stick.
   */
  | { type: 'focusLost' }
  /**
   * The window's logical camera rectangle changed, in thousandths of L (whole numbers), at 1.00x. See
   * RunStart.view. `hudTop` is the top HUD strip of that window in the same unit (work/CAMERA.md); absent is 0.
   * R82: `hudOver` is the HUD's parts over the field in that window, in the same unit (types.ts, HudRect);
   * absent is none. The window is told whole: an input without the list takes the list away.
   * R96: `hudTray` is the foot of the HUD's tray in that window, in the same unit, whole (types.ts,
   * ViewSize.hudTray): sent only where the tray hangs lower than the strip's foot; absent is the one way to
   * say none (never 0), and an input without it takes the tray away.
   * O592: `hudRow` is the foot of the top HUD's row alone in that window, in the same unit, whole (types.ts,
   * ViewSize.hudRow): sent only where the row's foot is above the foot of the boss's block (`hudTop`); absent
   * is the one way to say none (never 0), and an input without it takes the row away.
   */
  | { type: 'view'; w: number; h: number; hudTop?: number; hudOver?: HudRect[]; hudTray?: number; hudRow?: number }
  /**
   * The player changed an option that reaches the rules (PlayerOptions of types.ts). It holds the keys that
   * changed; a key that is absent stays as it stands. Taken at the gate of the call it comes in, under any
   * overlay and in Pause (Settings opens from Pause: GAME-PLAN-settings.md l.18), and it stands from that
   * call's world tick on. `cardInputDelayS` is the player's number of the guard of a hand, in seconds
   * (PlayerNumbers of types.ts; fault 46, row O3146): the rules hold it where it is finite and not below 0,
   * and a hand, a reroll, a refill or a chest's decision that begins after it is guarded by it.
   */
  | { type: 'options'; reduceMotion?: boolean; quickChests?: boolean; cardInputDelayS?: number };

/** An input as the rules take it and the replay file holds it. */
export type InputEvent = InputBody & { tick: Tick };

export type InputType = InputEvent['type'];

/** The inputs a world tick takes (step 1). All others are taken at the gate (step 0). */
export const WORLD_INPUTS = ['steer', 'view', 'face'] as const satisfies readonly InputType[];
