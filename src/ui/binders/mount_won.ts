// The binder of Mount won: the mount a lord's first fall gives, named in capitals over its painting. A menu:
// no run is on hand (state is null). The painting, the land behind it and the rules beside the name are the
// composed moment's own (one moment a mount), so the app shows the moment of the mount won (momentOf) and the
// binder says its name from the data. See src/ui/bind.ts for a binder's shape.
import { catalogue } from '../../data/index';
import { find, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf } from '../words';
import type { Step } from '../road';
import { viewIn } from './g2/view';
import { lastAwarded } from './g2/account';
import type { Kept } from './g2/account';

export const screens = ['mount_won'] as const;

/** What Mount won shows: the mount won, by its id in the Stable's table. */
export interface MountWonView { mount: string }

const STABLE = catalogue['Stable'];
/** The mounts in the Stable's order (game-plan/GAME-PLAN-catalogue.md, Stable). */
export const MOUNTS: readonly string[] = STABLE?.order ?? [];
const LAND = /\bLA\d+\b/;
/** The land whose lord gives a mount, by its code, read from the table's "Opened by"; null for the mount of the start. */
export function landOfMount(mount: string): string | null {
  const opened = (STABLE?.items[mount]?.['Opened by'] as { raw?: string } | undefined)?.raw;
  return opened === undefined ? null : LAND.exec(opened)?.[0] ?? null;
}
/** The mounts a lord gives, in the order of their lands. */
export const WON: readonly string[] = MOUNTS.filter((m) => landOfMount(m) !== null);

const ART = 'mount art ';
/** The mount a file is composed for: the id its painting is named by. */
export function mountOn(elements: LayoutElement[]): string | null {
  const art = find(elements, (el) => el.name.startsWith(ART));
  return art === null ? null : art.name.slice(ART.length);
}

const snake = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
/** The moment the composed lists call "the longest name": its mount is the one whose shown name is longest. */
export const LONGEST = 'longest_name';
export const longestNamed = (): string | undefined => [...WON].sort((a, b) => nameOf(b).length - nameOf(a).length)[0];
/** The mark of a moment the build composed itself (pipeline/compose/moments/mount_won.py): not approved, Brandon has not seen it. */
export const BUILT = '_not_approved';
/**
 * The moment composed for a mount, among the moments the screen holds: the one named by the mount's shown
 * name, the planning's before the build's own, or the longest name's; null where no moment is composed for
 * it (its painting has no place yet).
 */
export function momentOf(view: MountWonView, moments: readonly string[]): string | null {
  const own = snake(nameOf(view.mount));
  for (const moment of [own, `${own}${BUILT}`]) if (moments.includes(moment)) return moment;
  return view.mount === longestNamed() && moments.includes(LONGEST) ? LONGEST : null;
}

/** Show the mount won on a file's elements, in place: its name, in capitals. */
export function show(elements: LayoutElement[], view: MountWonView): void {
  setVars(elements, 'menu.mount_won.name', { mount_caps: nameOf(view.mount).toUpperCase() });
}

/**
 * The view shown while no save holds a mount won. PICK (game-plan/GAME-PLAN-exact-rules.md l.127, H5: the
 * mount comes from the Clear receipt's `mount_awarded_id`, which no save keeps yet): the mount the file is
 * composed for, or else the first mount a lord gives (game-plan/GAME-PLAN-catalogue.md, Stable).
 */
export function shownView(elements: LayoutElement[]): MountWonView | null {
  const mount = mountOn(elements) ?? WON[0];
  return mount === undefined ? null : { mount };
}

export const bind: Binder = (elements, ctx) => {
  const view = viewIn<MountWonView>(ctx) ?? shownView(elements);
  if (view !== null) show(elements, view);
};

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/** The control of CONTINUE: its own text key (src/ui/compose.ts, controlId). */
export const CONTINUE = 'menu.mount_won.continue';

/**
 * The view of an account: the mount the opener named. PICK (GAME-PLAN-exact-rules.md l.127, H5: a receipt
 * keeps its `mount_awarded_id`): where the opener names none, the mount the newest settled run awarded, the
 * receipts taken in the order they are kept, else the first a lord gives.
 */
export function viewOf(account: Kept, was?: MountWonView): MountWonView {
  return { mount: was?.mount ?? lastAwarded(account) ?? WON[0] ?? '' };
}

/** A press: CONTINUE returns to the opener (the road goes on from there: GAME-PLAN-exact-rules.md l.89, F6). */
export function press(view: MountWonView, control: string): Step<MountWonView> | null {
  return control === CONTINUE ? { kind: 'back', view } : null;
}
