// The input events (work/PHASE-1-MAP.md, 3.6; kit/05-ARCHITECTURE.md, the sim: "Logged inputs"). Nothing
// else enters the rules. One tagged union; each input carries its tick.
//
// The tick of an input is the count of calls of step() before the call that takes it (state.run.gateTick):
// PICK, because under a hand, a chest, Pause or a prompt no world tick runs (exact-rules F1), so the world
// tick alone cannot order the inputs given under an overlay.
import type { DataId, Tick } from './types';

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
  /** The page went to the background or stalled (pause_on_focus_loss): Pause, with its own checkpoint. */
  | { type: 'background' }
  /**
   * The window's logical camera rectangle changed, in thousandths of L (whole numbers), at 1.00x. See
   * RunStart.view. `hudTop` is the top HUD strip of that window in the same unit (work/CAMERA.md); absent is 0.
   */
  | { type: 'view'; w: number; h: number; hudTop?: number }
  /**
   * The player changed an option that reaches the rules (PlayerOptions of types.ts). It holds the keys that
   * changed; a key that is absent stays as it stands. Taken at the gate of the call it comes in, under any
   * overlay and in Pause (Settings opens from Pause: GAME-PLAN-settings.md l.18), and it stands from that
   * call's world tick on.
   */
  | { type: 'options'; reduceMotion?: boolean; quickChests?: boolean };

/** An input as the rules take it and the replay file holds it. */
export type InputEvent = InputBody & { tick: Tick };

export type InputType = InputEvent['type'];

/** The inputs a world tick takes (step 1). All others are taken at the gate (step 0). */
export const WORLD_INPUTS = ['steer', 'view'] as const satisfies readonly InputType[];
