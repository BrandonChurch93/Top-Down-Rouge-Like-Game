// The binder of the resting card of an evolution or a fusion (game-plan/SCREENS-run.md, the evolution's resting
// card): the weapon the open chest has just made, what it does and what it used. See src/ui/bind.ts for a
// binder's shape. The change is the first place of the open chest that is an evolution or a fusion: the rules
// write a change into the chest's first place (exact-rules D2 to D4), and its item is the id of what is made.
// The rules' state holds no moment of its own for this screen: it is shown when the screen is opened by its
// id while such a chest stands open; with no such chest the file is left as it stands.
import type { State } from '../../sim/contract/index';
import { bindHud, each, find } from '../bind';
import type { Binder } from '../bind';
import { chestOf } from './chest';
import { bindChange, changeOf } from './evolve_fuse_choice';
import type { Change } from './evolve_fuse_choice';

export const screens = ['evolution'] as const;

const TITLE = /^run\.(evolve|fuse)\.title$/;

/** The change the open chest has made: its first place of an evolution or a fusion; null when it has none. */
export function madeChange(state: State): Change | null {
  const place = chestOf(state)?.places.find((p) => p.kind === 'evolve' || p.kind === 'fuse');
  return place === undefined || place.item === null ? null : changeOf(place.item);
}

/** The banner's key: the word of the kind of change (game-plan/GAME-PLAN-text.md, run.evolve.title, run.fuse.title). */
export function bannerKey(change: Change): string {
  return change.kind === 'fuse' ? 'run.fuse.title' : 'run.evolve.title';
}

export const bind: Binder = (elements, { state }) => {
  if (state === null) return;
  bindHud(elements, state);
  const change = madeChange(state);
  if (change === null) return;
  for (const el of each(elements)) {
    if (el.text_key !== undefined && TITLE.test(el.text_key)) el.text_key = bannerKey(change);
    // The card: its picture, its name, what it does and what it used, as on the card of the choice; the
    // mount's cue is taken off there as here (STAND-IN ui.mount-cue).
    if (el.name.startsWith('card ') && find(el.children ?? [], (k) => k.name_id !== undefined) !== null) bindChange(el, change, state, []);
  }
};
