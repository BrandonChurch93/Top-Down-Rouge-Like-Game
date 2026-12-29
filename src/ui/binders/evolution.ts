// The binder of an evolution's reveal (game-plan/SCREENS-run.md, the evolution's four moments, l.618 to l.621;
// Skip, CONTINUE and Back, l.633, LR495): the weapon and the relic used, the weapon the open chest has just
// made, what it does and what it used. See src/ui/bind.ts for a binder's shape. The change is the first place
// of the open chest that is an evolution or a fusion: the rules write a change into the chest's first place
// (exact-rules D2 to D4), and its item is the id of what is made.
// The reveal itself is no state of the rules (exact-rules D7: "Continue from the reveal is visual only"): how
// far it has come is the app's (RunFacts.reveal, as the fusion's, src/ui/binders/fusion.ts), and the moments
// 1 to 3 pass by themselves, each for its setting's length (kit/addenda/012 rule 9; src/app/core.ts counts).
// Opened by its id with no reveal held, the file is bound as it stands; with no such chest it is left.
import type { DataId, State } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import { settingNumber } from '../../data/index';
import type { LayoutElement } from '../layouts';
import { bindHud, each, find, kids, setText, setVars } from '../bind';
import type { Binder } from '../bind';
import type { RunUiFacts } from '../run-moments';
import { nameOf } from '../words';
import { chestOf, itemName } from './chest';
import { bindChange, bindRevealMount, changeName, changeOf } from './evolve_fuse_choice';
import type { Change } from './evolve_fuse_choice';
import { layPointedRules } from '../pointed-rule';

export const screens = ['evolution'] as const;

/** The reveal's moments in their order (SCREENS-run.md l.618 to l.621); the last is the card at rest. */
export const MOMENTS = ['evolution_m1', 'evolution_m2', 'evolution_m3', 'evolution_m4'] as const;
const LAST = MOMENTS.length - 1;
export const KEY_RECIPE = 'run.evolve.recipe';
/** A thing used, as the first moments name its group. */
const PART = /^part \d+$/;

const TITLE = /^run\.(evolve|fuse)\.title$/;

/** The change the open chest has made: its first place of an evolution or a fusion; null when it has none. */
export function madeChange(state: State): Change | null {
  const place = chestOf(state)?.places.find((p) => p.kind === 'evolve' || p.kind === 'fuse');
  return place === undefined || place.item === null ? null : changeOf(place.item);
}

/** The evolution the open chest has made; null when it has made none (a fusion is the other screen's). */
export function evolutionOf(state: State): Change | null {
  const change = madeChange(state);
  return change !== null && change.kind === 'evolve' ? change : null;
}

/**
 * The moment that shows now, or null: the reveal the app holds, while the chest it is of stands open on its
 * summary with an evolution made and nothing stands over it. With no reveal given the screen does not show.
 */
export function momentOf(state: State, ui: RunUiFacts): string | null {
  const { run } = state;
  if (run.end !== null || run.pause !== null || ui.controllerLost) return null;
  const overlay = chestOf(state);
  const reveal = ui.reveal ?? null;
  if (overlay === null || overlay.stage !== 'summary' || reveal === null || reveal.chestId !== overlay.chestId) return null;
  if (evolutionOf(state) === null) return null;
  return MOMENTS[Math.max(0, Math.min(reveal.step, LAST))]!;
}

/** The banner's key: the word of the kind of change (game-plan/GAME-PLAN-text.md, run.evolve.title, run.fuse.title). */
export function bannerKey(change: Change): string {
  return change.kind === 'fuse' ? 'run.fuse.title' : 'run.evolve.title';
}

const withPicture = (el: { picture?: string }, id: DataId): void => { if (el.picture !== undefined) el.picture = el.picture.replace(/[^/]+(?=\.\w+$)/, id); };

const durations = ['transformation.moment_1_s', 'transformation.moment_2_s', 'transformation.moment_3_s'] as const;
function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

// The first two layouts have identical cards. Use the running reveal clock, not
// combat time (frozen here). Only an evolution sends an intact relic home.
export function revealCards(elements: LayoutElement[], step: number, left: number,
  result: { relicSlot: number } | { fusion: DataId }): void {
  const duration = durations[step];
  if (!duration) return;
  const t = 1 - left / ticksOf(settingNumber(duration));
  const at = elements.findIndex(e => e.name.startsWith('PLACEHOLDER '));
  const box = elements[at]?.box;
  if (!box) return;
  const [x, y, w, h] = box;
  const cx = x + w / 2, cy = y + h / 2;
  const light = step === 0 ? ease(t) * .55 : step === 1 ? .55 + .45 * ease(t / .55) : 1 - ease(t) * .7;
  const size = w * (1 + light * .65);
  elements[at] = {
    name: 'transformation light', box: [cx - size / 2, cy - size / 2, size, size], opacity: light,
    fill: 'fusion' in result
      ? 'radial-gradient(closest-side, #fffde1, rgba(255,171,34,.88) 30%, rgba(233,62,5,0) 100%)'
      : 'radial-gradient(closest-side, #fff9cb, rgba(255,185,38,.68) 30%, rgba(255,151,15,0) 100%)',
  };
  if (step === 2) {
    const card = elements.find(e => e.name === 'new card with its seal');
    if (card?.box) {
      card.box[1] += card.box[3] * .08 * (1 - ease(t / .5));
      card.rotate = (card.rotate ?? 0) * (1 - ease(t));
    }
    return;
  }
  const pull = step === 0 ? .58 * ease(t) : .58 + .42 * ease(t / .42);
  const out = step === 1 ? ease((t - .4) / .55) : 0;
  let parentPicture: string | undefined;
  for (const card of elements.filter(e => PART.test(e.name))) {
    if (!card.box) continue;
    const [a, b, width] = card.box;
    const right = card.name === 'part 2';
    const target = cx + (right ? 1 : -1) * width / 2;
    card.box[0] += (target - a - width / 2) * pull;
    card.rotate = (card.rotate ?? 0) * (1 - pull);
    if (step !== 1) continue;
    card.opacity = 1 - out;
    const relic = right && 'relicSlot' in result;
    const home = relic ? elements.find(e => e.name === 'relic slot ' + (result.relicSlot + 1))?.box : [cx, cy, 0, 0];
    const frame = kids(card).find(e => e.name.startsWith('card '));
    const art = frame && find(kids(frame), e => !!e.picture);
    if (!home || !frame?.box || !art?.picture || !art.box || !out) continue;
    // Only the pictures leave the parchment; the two labels never cross.
    const start = [card.box[0] + frame.box[0] + art.box[0], b + frame.box[1] + art.box[1], art.box[2], art.box[3]];
    parentPicture = art.picture;
    elements.push({ name: relic ? 'kept relic' : 'joining ' + card.name, picture: art.picture, fit: 'contain',
      box: start.map((v, i) => v + (home[i] - v) * out), opacity: 1 - ease((out - .9) * 10) });
    art.hidden = true;
  }
  if ('fusion' in result && parentPicture && out > .5) {
    // Meet the incoming card with its own painted weapon, not an empty glow.
    const rise = ease((out - .5) * 2);
    const side = w * .84 * rise;
    const joined: LayoutElement = { name: 'joined weapon', picture: parentPicture, fit: 'contain',
      box: [cx - side / 2, cy - side / 2, side, side], opacity: rise, rotate: -18 * (1 - rise) };
    withPicture(joined, result.fusion);
    elements.push(joined);
  }
}

export const bind: Binder = (elements, { state, ui }) => {
  // Every stand-in of the pointed rule in the tree is laid from the kit (src/ui/pointed-rule.ts: arm, star, arm
  // mirrored in the rule's own box), before all else, so that a file shown with no
  // run on hand wears it too.
  layPointedRules(elements);
  if (state === null) return;
  bindHud(elements, state);
  const change = madeChange(state);
  if (change === null) return;
  const [a, b] = change.from as [DataId, DataId];
  // The recipe under the new card (Moment 3): the weapon and its relic, as "Uses ..." names them on the card at rest.
  if (change.kind === 'evolve') setVars(elements, KEY_RECIPE, { base_weapon: nameOf(a), relic: itemName(b) });
  for (const el of each(elements)) if (el.text_key !== undefined && TITLE.test(el.text_key)) el.text_key = bannerKey(change);
  let part = 0;
  for (const el of elements) {
    // The name of the weapon made, where it stands alone under the banner (Moments 1 and 2).
    if (el.name_id !== undefined) { setText(el, changeName(change)); continue; }
    // A thing used: the weapon, then its relic, in the data's order, as the file lays them.
    if (PART.test(el.name)) {
      const id = change.from[part++];
      if (id !== undefined) for (const k of each(kids(el))) { withPicture(k, id); if (k.name_id !== undefined) k.name_id = id; }
      continue;
    }
    // The card of the weapon made: its picture, its name, what it does and what it used, as on the card of the
    // choice. Only the card at rest has the mount band.
    for (const card of each([el])) {
      if (!card.name.startsWith('card ') || find(kids(card), (k) => k.name_id !== undefined) === null) continue;
      bindChange(card, change, state, []);
      bindRevealMount(card, change, state);
    }
  }
  const reveal = (ui as RunUiFacts).reveal;
  if (change.kind === 'evolve' && reveal && ui.revealLeft !== undefined && !state.options?.reduceMotion) {
    revealCards(elements, reveal.step, ui.revealLeft, { relicSlot: state.build.relics.findIndex(r => r.item === b) });
  }
};
