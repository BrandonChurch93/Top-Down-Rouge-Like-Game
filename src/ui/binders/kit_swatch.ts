// The binder of the kit swatch: a reference sheet of the kit's materials and sample controls, not a screen
// of a device (game-plan/SCREENS-menus.md l.592). It is laid once, on the computer's canvas, with Save A's
// numbers as the lists composed them; nothing of an account or a run is laid over it, and no road of the
// game leads to it. See src/ui/bind.ts for a binder's shape.
import type { Binder } from '../bind';

export const screens = ['kit_swatch'] as const;

/** The one moment of the sheet. */
export const MOMENT = 'swatch';

export const bind: Binder = () => {};
