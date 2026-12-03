// The binder of the app icon's sheet: the icon at its export sizes and cuts with the game's name under it,
// a reference sheet and not a screen of a device (game-plan/SCREENS-menus.md l.592). It is laid once, on
// the computer's canvas; its only words of the game are the app's name, by its key. Nothing is laid over it,
// and no road of the game leads to it. See src/ui/bind.ts for a binder's shape.
import type { Binder } from '../bind';

export const screens = ['app_icon'] as const;

/** The one moment of the sheet. */
export const MOMENT = 'icon';
/** The key of the name under the icon. */
export const NAME = 'menu.app.name';

export const bind: Binder = () => {};
