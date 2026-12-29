// The binder of a fusion's reveal (game-plan/SCREENS-run.md, the fusion's four moments, l.663 to l.666; what
// they must hold, l.674 to l.683; Skip, Continue and Back, l.677, LR495): the two weapons used, the weapon
// made, what it does, and the slot that comes free. See src/ui/bind.ts for a binder's shape. The fusion is
// the change of the open chest (src/ui/binders/evolution.ts, madeChange): the rules write it into the chest's
// first place when it is chosen and make it at Collect (exact-rules D4, D8), so the reveal stands between the
// choice and the summary, over a build that still carries both parents.
// The reveal itself is no state of the rules (exact-rules D7: "Continue from the reveal is visual only"): how
// far it has come is the app's (RunFacts.reveal), and its two buttons are no inputs of the rules.
import { shownItem } from '../item-art';
import { weaponsAfter as rowAfter } from '../../sim/chests/after';
import type { DataId, State } from '../../sim/contract/index';
import { bindHud, each, isFinalForm, kids, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import type { RunFacts, RunUiFacts } from '../run-moments';
import { nameOf } from '../words';
import { chestOf } from './chest';
import { madeChange, revealCards } from './evolution';
import { bindChange, bindRevealMount, changeName, shownParents } from './evolve_fuse_choice';
import type { Change } from './evolve_fuse_choice';
import { layPointedRules } from '../pointed-rule';

export const screens = ['fusion'] as const;

/** The reveal's moments in their order (SCREENS-run.md l.663 to l.666); the last is the card at rest. */
export const MOMENTS = ['fusion_m1', 'fusion_m2', 'fusion_m3', 'fusion_m4'] as const;
const LAST = MOMENTS.length - 1;
/** The ids of the two controls, as the layout composes them (a control with no id of its own takes its text key). */
export const SKIP = 'run.chest.skip';
export const CONTINUE = 'run.evolve.continue';
export const KEY_RECIPE = 'run.fuse.recipe';
/** The kit's names of a slot of the HUD and of the slot of a weapon in its last form, as the card's strip has them. */
const SLOT = 'slot.hud';
const SLOT_FINAL = 'slot.hud.final';
/** A weapon used, as the first moments name its group. */
const PART = /^part \d+$/;

export type Reveal = NonNullable<RunFacts['reveal']>;

/** The fusion the open chest has made; null when it has made none (an evolution is the other screen's). */
export function fusionOf(state: State): Change | null {
  const change = madeChange(state);
  return change !== null && change.kind === 'fuse' ? change : null;
}

/**
 * The reveal the app starts when a fusion is chosen (the event chestChoice with a fusion's id): the chest it
 * is of, at the first moment. Null with no fusion made.
 */
export function revealOf(state: State): Reveal | null {
  const overlay = chestOf(state);
  return overlay === null || fusionOf(state) === null ? null : { chestId: overlay.chestId, step: 0 };
}
/** The reveal a moment on, when a moment's own show is over: to the card at rest and no further. */
export const onward = (reveal: Reveal): Reveal => ({ ...reveal, step: Math.min(reveal.step + 1, LAST) });
/** Whether the reveal stands on the card at rest. */
export const atRest = (reveal: Reveal): boolean => reveal.step >= LAST;

/**
 * A press of one of the screen's own controls: the reveal after it, null when the reveal is left.
 * Skip lands on the card at rest; CONTINUE there leaves the reveal (l.677, LR495). Anything else, Back among
 * them, does nothing (l.677: "Back does nothing on the fusion screen").
 */
export function press(reveal: Reveal, control: string): Reveal | null {
  if (control === SKIP && !atRest(reveal)) return { ...reveal, step: LAST };
  if (control === CONTINUE && atRest(reveal)) return null;
  return reveal;
}

/**
 * The moment that shows now, or null: the reveal the app holds, while the chest it is of stands open on its
 * summary with a fusion made and nothing stands over it. With no reveal given the screen does not show.
 */
export function momentOf(state: State, ui: RunUiFacts): string | null {
  const { run } = state;
  if (run.end !== null || run.pause !== null || ui.controllerLost) return null;
  const overlay = chestOf(state);
  const reveal = ui.reveal ?? null;
  if (overlay === null || overlay.stage !== 'summary' || reveal === null || reveal.chestId !== overlay.chestId) return null;
  if (fusionOf(state) === null) return null;
  return MOMENTS[Math.max(0, Math.min(reveal.step, LAST))]!;
}

/** What a slot of the build shows: the id of the weapon and whether it is a fusion. */
export interface Carried { item: DataId; fused: boolean; final: boolean }
/**
 * The weapons as they stand once the fusion is made, each by the id its picture is filed under: the rules' own
 * row (src/sim/chests/after.ts `weaponsAfter`, the weapons' own making of the change on a copy; exact-rules D4;
 * the lead's ruling of Dec 5, 2026, 9:46 AM MT: the binder works out no rule). Where the change is not ready (it
 * is made already), it is the build as it stands.
 */
export function weaponsAfter(state: State, change: Change): Carried[] {
  return rowAfter(state, change.into).map((slot) => ({
    item: shownItem(slot), fused: slot.form === 'fusion', final: isFinalForm(slot),
  }));
}

const withPicture = (el: LayoutElement, id: DataId): void => { if (el.picture !== undefined) el.picture = el.picture.replace(/[^/]+(?=\.\w+$)/, id); };

/**
 * The strip of weapon slots on the card at rest: the weapons after the fusion, then the freed slot, then the
 * empty ones. The file holds one of each kind of slot as composed (a weapon's, the fusion's, the freed one,
 * an empty one): each place of the strip takes a copy of the slot of its kind, in the place's own box.
 */
function bindStrip(card: LayoutElement, after: readonly Carried[]): void {
  // The strip lies on the card, or on the group of the card's words where the card scrolls.
  for (const group of each([card])) if (kids(group).some(isSlot)) bindSlots(group, after);
}
const isSlot = (el: LayoutElement): boolean => el.part === SLOT || el.part === SLOT_FINAL;
function bindSlots(card: LayoutElement, after: readonly Carried[]): void {
  const strip = kids(card).filter(isSlot);
  const filled = (el: LayoutElement): boolean => kids(el).some((k) => k.picture !== undefined);
  const weapon = strip.find((el) => el.part === SLOT && filled(el));
  const final = strip.find((el) => el.part === SLOT_FINAL && filled(el));
  const bare = strip.filter((el) => !filled(el));
  // As composed, the slot after the last weapon is the freed one and the last of the strip is empty.
  const freed = bare[0];
  const empty = bare[bare.length - 1];
  if (weapon === undefined || final === undefined || freed === undefined || empty === undefined || after.length >= strip.length) return;
  const names = strip.map((el) => el.name).filter((name) => name !== freed.name);
  names.splice(after.length, 0, freed.name);
  const made = strip.map((place, i) => {
    const held = after[i];
    const own = structuredClone(held === undefined ? (i === after.length ? freed : empty) : held.final ? final : weapon);
    own.box = place.box;
    for (const k of kids(own)) k.name = k.name.replace(own.name, names[i]!);
    own.name = names[i]!;
    if (held !== undefined) for (const k of kids(own)) withPicture(k, held.item);
    return own;
  });
  card.children = kids(card).map((el) => (strip.includes(el) ? made[strip.indexOf(el)]! : el));
}

export const bind: Binder = (elements, { state, ui }) => {
  // Every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts: arm, star, arm
  // mirrored in the rule's own box), before all else, so that a file shown with no
  // run on hand wears it too.
  layPointedRules(elements);
  if (state === null) return;
  bindHud(elements, state);
  const change = fusionOf(state);
  if (change === null) return;
  const parents = shownParents(change, state);
  const [a, b] = parents;
  setVars(elements, KEY_RECIPE, { weapon_a: nameOf(a), weapon_b: nameOf(b) });
  let parent = 0;
  for (const el of elements) {
    // The name of the weapon made, where it stands alone under the banner.
    if (el.name_id !== undefined) { setText(el, changeName(change)); continue; }
    // A weapon used: the parents in the data's order, as the file lays them.
    if (PART.test(el.name)) {
      const id = parents[parent++];
      if (id !== undefined) for (const k of each(kids(el))) { withPicture(k, id); if (k.name_id !== undefined) k.name_id = id; }
      continue;
    }
    // The card at rest also shows the chosen recipe's mount stages and the strip of slots.
    for (const card of each([el])) {
      if (!card.name.startsWith('card ') || !kids(card).some((k) => k.name_id !== undefined)) continue;
      bindChange(card, change, state, []);
      bindRevealMount(card, change, state);
      bindStrip(card, weaponsAfter(state, change));
    }
  }
  const reveal = (ui as RunUiFacts).reveal;
  if (reveal && ui.revealLeft !== undefined && !state.options?.reduceMotion) {
    revealCards(elements, reveal.step, ui.revealLeft, { fusion: change.into });
  }
};
