// The app's memory of how strongly each row of slots is drawn while a big body stands under it (src/ui/hud-top.ts
// `partsUnderBody`, `UNDER_BODY_SHARE`; the lead's ruling of Dec 5, 2026, 12:51 PM MT): eased a step of the page
// a step, down to the share and back up, over UNDER_BODY_EASE_STEPS; under Reduce motion with no ease. Nothing
// of the rules reads this, and it reads the rules' state alone: a replay shows the same rows, as its steps
// stand the same bodies in the same places.
import type { State } from '../sim/contract/index';
import { HUD_OVER_PARTS, partsUnderBody, UNDER_BODY_EASE_STEPS, UNDER_BODY_SHARE } from '../ui/hud-top';

export interface SlotsUnder {
  /** After a step of the rules: each row a step nearer to where it belongs; `calm` (Reduce motion): there at once. */
  note(state: State, calm: boolean): void;
  /** A run begins: every row at its whole strength. */
  reset(): void;
  /** The strength of each row, by its part's name: the whole is 1. The same object until a strength changes. */
  strengths(): Readonly<Record<string, number>>;
}

const FULL = 1; // the whole of a share: a unit
const PARTS = Object.keys(HUD_OVER_PARTS);

export function createSlotsUnder(): SlotsUnder {
  // How many steps of the ease each row has gone down: none at its whole strength, all of them at the share.
  let down: Record<string, number> = {};
  let said: Readonly<Record<string, number>> = Object.fromEntries(PARTS.map((part) => [part, FULL]));
  const whole = said;
  const say = (): void => {
    said = Object.fromEntries(PARTS.map((part) => [part, FULL - ((down[part] ?? 0) / UNDER_BODY_EASE_STEPS) * (FULL - UNDER_BODY_SHARE)]));
  };
  return {
    note(state, calm) {
      const under = partsUnderBody(state);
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
