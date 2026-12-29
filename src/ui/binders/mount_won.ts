// The binder of Mount won: the mount a lord's first fall gives, named in capitals over its painting.
// The painting, the land behind it and the rules beside the name are the
// composed moment's own (one moment a mount), so the app shows the moment of the mount won (momentOf) and the
// binder says its name from the data. See src/ui/bind.ts for a binder's shape.
import { dataTableIds, unlockOf } from '../../data/index';
import { find, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { composedPicture } from '../item-art';
import { WON_MOUNT } from '../menu-pictures';
import { nameOf } from '../words';
import type { Step } from '../road';
import { viewIn } from './g2/view';
import { lastAwarded } from './g2/account';
import type { Kept } from './g2/account';
import { pointed } from './g2/pointed';
import { dressPreview } from './g2/loadout-rider';
import { firstRide } from './g2/ride';
import { DEED } from './g2/deeds';

export const screens = ['mount_won'] as const;

/** What Mount won shows: the mount won, by its id in the Stable's table. */
export interface MountWonView { mount: string; starter?: string; look?: Kept['look']; equipped?: boolean }

const canEquipHere = (mount: string): boolean => mount === 'mount_giant_boar' || mount === 'mount_gryphon';
const EQUIP = 'menu.stable.equip';

/** The mounts in the Stable's order (the mounts' table of the data; game-plan/GAME-PLAN-catalogue.md, Stable). */
export const MOUNTS: readonly string[] = dataTableIds('mounts');
/** The land whose lord gives a mount, by its code, as the data tells it (`unlockOf(id).land`, work/OWED.md O78); null for the mount of the start. */
export const landOfMount = (mount: string): string | null => (MOUNTS.includes(mount) ? unlockOf(mount).land : null);
/** The mounts a lord gives, in the order of their lands. */
export const WON: readonly string[] = MOUNTS.filter((m) => landOfMount(m) !== null);

const ART = 'mount art ';
/** The mount a file is composed for: the id its painting is named by. */
export function mountOn(elements: LayoutElement[]): string | null {
  const art = find(elements, (el) => el.name.startsWith(ART) || el.name.startsWith(WON_MOUNT));
  return art === null ? null : art.name.slice(art.name.startsWith(ART) ? ART.length : WON_MOUNT.length);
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

/** Use the Stable's whole painted mount in the reveal's slot, not the cropped loadout portrait. */
export function show(elements: LayoutElement[], view: MountWonView): void {
  setVars(elements, 'menu.mount_won.name', { mount_caps: nameOf(view.mount).toUpperCase() });
  const next = elements.find(el => el.text_key === CONTINUE);
  if (view.equipped !== undefined && next?.box) {
    // Keep Continue the default. The phone layouts have only one plate's
    // width below the name, so share that row without covering the mount.
    const [x, y, w, h] = next.box as [number, number, number, number];
    const compact = w < 300;
    const gap = compact ? 8 : 16;
    const width = Math.round(w * (compact ? .40 : .72));
    const left = compact ? x : x - Math.round((width + gap) / 2);
    next.box = [left + width + gap, y, compact ? w - width - gap : w, h];
    if (compact) next.size = 21;
    elements.push({
      name: 'Equip ' + nameOf(view.mount), box: [left, y, width, h], part: 'button.iron',
      style: 'button_on_iron', size: compact ? 18 : Math.round(h * .38), scales: false,
      text_key: view.equipped ? 'menu.stable.equipped' : EQUIP,
      ...(view.equipped ? {} : { role: 'secondary' }),
    });
  }
  const figure = find(elements, (el) => el.name.startsWith(ART) || el.name.startsWith(WON_MOUNT));
  if (!figure || !MOUNTS.includes(view.mount)) return;
  figure.name = WON_MOUNT + view.mount;
  figure.picture = composedPicture(view.mount);
  Object.assign(figure, { starter: view.starter ?? firstRide().starter });
  const cloth = view.look?.['Horse Cloth'];
  if (cloth && cloth !== 'horse_cloth_crimson_sunbursts') figure.wears = cloth;
  else delete figure.wears;
  if (view.look) dressPreview(elements, figure, view.mount, view.look);
  const wash = find(elements, (el) => el.name.startsWith('PLACEHOLDER reveal painting'));
  if (wash) {
    wash.fill = 'radial-gradient(closest-side, rgba(255,211,115,.52), rgba(60,34,18,.22) 55%, rgba(14,9,6,.70))';
    delete wash.stroke;
    delete wash.stroke_w;
  }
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

// The pointed rules are laid from the kit, once, after the binder's own hand (./g2/pointed.ts; row O2373).
export const bind: Binder = pointed((elements, ctx) => {
  const view = viewIn<MountWonView>(ctx) ?? shownView(elements);
  if (!view) return;
  // The first reveal still has the winning run; View Victory may not.
  const starter = ctx.state?.meta.start.loadout.starter;
  show(elements, starter ? { ...view, starter } : view);
});

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/** The control of CONTINUE: its own text key (src/ui/compose.ts, controlId). */
export const CONTINUE = 'menu.mount_won.continue';

/**
 * The view of an account: the mount the opener named. PICK (GAME-PLAN-exact-rules.md l.127, H5: a receipt
 * keeps its `mount_awarded_id`): where the opener names none, the mount the newest settled run awarded, the
 * receipts taken in the order they are kept, else the first a lord gives.
 */
export function viewOf(account: Kept, was?: MountWonView): MountWonView {
  const view: MountWonView = { mount: was?.mount ?? lastAwarded(account) ?? WON[0] ?? '' };
  if (canEquipHere(view.mount) && account.unlocks.mounts.includes(view.mount)) view.equipped = account.loadout?.mount === view.mount;
  if (account.loadout) view.starter = account.loadout.starter;
  if (account.look.Armour || account.look.Dyes || account.look['Horse Cloth']) view.look = account.look;
  return view;
}

/** A press: CONTINUE returns to the opener (the road goes on from there: GAME-PLAN-exact-rules.md l.89, F6). */
export function press(view: MountWonView, control: string): Step<MountWonView> | null {
  if (control === EQUIP && canEquipHere(view.mount) && view.equipped === false)
    return { kind: 'deed', view, deed: { type: DEED.equipMount, mount: view.mount }, then: 'stay' };
  return control === CONTINUE ? { kind: 'back', view } : null;
}
