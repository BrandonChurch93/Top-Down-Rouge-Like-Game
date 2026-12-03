// The binder of the HUD of live play, and of the app's own layer over it. See src/ui/bind.ts for a binder's shape.
import { bindHud } from '../bind';
import type { Binder } from '../bind';

export const screens = ['hud', 'controller_lost'] as const;

export const bind: Binder = (elements, { state }) => {
  if (state !== null) bindHud(elements, state);
};
