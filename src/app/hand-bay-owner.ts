// Installed render capability only. A frame, contact and credit still need
// the route's own identity and presentation checks. No runtime imports.
import type { Core } from './core';
import type { terrace } from './hand-terrace';

const owners = new WeakMap<Core, typeof terrace>();
export const bayOwner = (core: Core) => owners.get(core);
export const installBay = (core: Core, plan: typeof terrace) => { owners.set(core, plan); };
export const hasBayPresenter = (core: Core) => owners.has(core);
