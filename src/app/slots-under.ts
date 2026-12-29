// The app's ONE memory of how strongly each part of the HUD is drawn while a body stands under it: the rows of
// slots under a big body (src/ui/hud-top.ts `partsUnderBody`, `UNDER_BODY_SHARE`; the lead's ruling of Dec 5,
// 2026, 12:51 PM MT), the pieces of the top strip under an elite in his tell (src/ui/slots-thin.ts
// `piecesUnderTell`; his ruling of Dec 6, 2026, 12:57 AM MT) and the pieces of the boss's block under a big
// body (src/ui/hud-top.ts `blockUnderBody`; R48, his sa24 of Dec 9, 3:52 PM MT), eased a step of the page a step, down to the share
// and back up, over UNDER_BODY_EASE_STEPS; under Reduce motion with no ease. Nothing of the rules reads this,
// and it reads the rules' state and the window's own rectangles alone: a replay shows the same strengths in the
// same window, as its steps stand the same bodies in the same places. Nothing of it is written to the state.
import type { State } from '../sim/contract/index';
import { bigBodyStands, blockAsShown, blockShares, flightBar, topFileOf, UNDER_BODY_EASE_STEPS, UNDER_BODY_SHARE } from '../ui/hud-top';
import { partsUnder, stripShares, THIN_PARTS } from '../ui/slots-thin';
import type { WindowLayout } from '../ui/window-rule';

/** The window the HUD is laid in now: where the pieces of its top stand. */
export interface TopNow {
  lay: WindowLayout;
  /** The Text size that stands, in percent. */
  textPct: number;
  /**
   * The screen the rules' state stands on (src/ui/flow.ts `runScreen`): the boss's block is laid on the boss's
   * bar alone, by its moment. Asked only on a step a big body stands on the field (a ride's every other step
   * does not pay for it).
   */
  screen?: () => { id: string; moment: string | null };
}

export interface SlotsUnder {
  /**
   * After a step of the rules: each part a step nearer to where it belongs; `calm` (Reduce motion): there at
   * once. With no window told, the rows of slots alone (their rectangles are the state's own).
   */
  note(state: State, calm: boolean, top?: TopNow): void;
  /** A run begins: every part at its whole strength. */
  reset(): void;
  /** The strength of each part, by its name: the whole is 1. The same object until a strength changes. */
  strengths(): Readonly<Record<string, number>>;
}

const FULL = 1; // the whole of a share: a unit
const PARTS = THIN_PARTS;

export function createSlotsUnder(): SlotsUnder {
  // How many steps of the ease each part has gone down: none at its whole strength, all of them at the share.
  let down: Record<string, number> = {};
  let said: Readonly<Record<string, number>> = Object.fromEntries(PARTS.map((part) => [part, FULL]));
  const whole = said;
  const say = (): void => {
    said = Object.fromEntries(PARTS.map((part) => [part, FULL - ((down[part] ?? 0) / UNDER_BODY_EASE_STEPS) * (FULL - UNDER_BODY_SHARE)]));
  };
  return {
    note(state, calm, top) {
      const hud = top === undefined ? null : topFileOf(top.lay, top.textPct);
      const stands = top?.screen === undefined || !bigBodyStands(state) ? null : top.screen();
      const bar = stands === null || stands.moment === null ? null : topFileOf(top!.lay, top!.textPct, stands.id, stands.moment);
      // The block where the scene shows it (blockAsShown): the window's own shares in a window's own ride.
      const docked = bar === null ? null : flightBar(bar, state);
      const strip = docked !== bar ? docked : hud;
      const under = partsUnder(state, strip === null ? [] : stripShares(strip, top!.lay), docked === null ? [] : blockAsShown(blockShares(docked, top!.lay), state.view, top!.lay));
      let moved = false;
      for (const part of PARTS) {
        const at = down[part] ?? 0;
        const to = under.includes(part) ? UNDER_BODY_EASE_STEPS : 0;
        const next = calm ? to : at + Math.sign(to - at);
        if (next !== at) { down[part] = next; moved = true; }
      }
      if (moved) say();
    },
    reset() { down = {}; said = whole; },
    strengths: () => said,
  };
}
