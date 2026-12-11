// The binder of the chest's choice of a change: one card for each evolution or fusion the open chest offers, in
// the overlay's own order (a card is pressed by its place among the choices), and the header that says how many.
// See src/ui/bind.ts for a binder's shape. What a change is, what it uses and what it closes are read from the
// data (the catalogue's evolved ids, the fusions' parents, the weapons' relics) and from the build as it stands.
import { fusions, weapons } from '../../data/index';
import { partnerRelic } from '../../sim/cards/pool';
import type { DataId, State } from '../../sim/contract/index';
import { bindHud, each, kids, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { layLights } from '../change-light';
import { layPlainRule } from '../plain-rule';
import { layPointedRules } from '../pointed-rule';
import { hasWords, nameOf } from '../words';
import { chestOf, itemName } from './chest';
import { badgeFit } from './g2/badge-plate';
import { growRun, runOf } from './g2/card-run';
import type { Run } from './g2/card-run';
import type { RunUiFacts } from '../run-moments';

export const screens = ['evolve_fuse_choice'] as const;

const KEY_TITLE = 'run.chest.choice_title_';
/** The name the carried files give the hair line over a card's closing line. */
const RULE = 'rule';
const KEY_CLOSES = ['run.chest.choice_closes', 'run.chest.choice_closes_both', 'run.chest.choice_closes_fusion', 'run.chest.choice_keeps_fusion'];

/** A change a chest can offer, read from the data by the id of what it makes. */
export interface Change {
  kind: 'evolve' | 'fuse';
  /** The id of the evolved form or of the fusion. */
  into: DataId;
  /** What it uses: the base weapon and its relic, or the fusion's two parents, in the data's order. */
  from: DataId[];
}

/** The change that makes an id: a fusion of the data, or the evolved form of a weapon of the catalogue; null for anything else. */
export function changeOf(into: DataId): Change | null {
  const fusion = fusions[into];
  if (fusion !== undefined) return { kind: 'fuse', into, from: [...fusion.parents] };
  const base = Object.keys(weapons).find((id) => weapons[id]!.armoury['Evolved ID'] === into);
  return base === undefined ? null : { kind: 'evolve', into, from: [base, partnerRelic(base)] };
}

/** The shown name of what a change makes, by the catalogue's own columns. */
export function changeName(change: Change): string {
  const name = change.kind === 'fuse' ? fusions[change.into]!.armoury['Shown name'] : weapons[change.from[0]!]!.armoury['Evolved name'];
  return name ?? nameOf(change.into);
}

/** The words a text element is given: a key of the data and its blanks. */
export interface Line { key: string; vars: Record<string, string> }

/** "Uses ...": the weapon and the relic that stays, or the two parents (game-plan/GAME-PLAN-text.md, run.chest.choice_uses_*). */
export function usesLine(change: Change): Line {
  const [a, b] = change.from as [DataId, DataId];
  return change.kind === 'evolve'
    ? { key: 'run.chest.choice_uses_evolve', vars: { weapon: nameOf(a), relic: itemName(b) } }
    : { key: 'run.chest.choice_uses_fuse', vars: { weapon_a: nameOf(a), weapon_b: nameOf(b) } };
}

/** "What it does": the data's line of the evolved form or of the fusion; null where the data holds none. */
export function doesKey(change: Change): string | null {
  const key = change.kind === 'evolve' ? `card.evolved.${change.into}.desc` : `card.fusion.${change.into}.desc`;
  return hasWords(key) ? key : null;
}

/**
 * The line of what a change closes or keeps; null when it has none (game-plan/GAME-PLAN-text.md,
 * run.chest.choice_closes*, run.chest.choice_keeps_fusion; exact-rules D3, D4; LR25).
 * A fusion: the parents carried in their base form can no longer evolve; only those are listed.
 * An evolution: its evolved form can still be fused.
 * PICK (game-plan/SCREENS-run.md, "Every word on it" of the choice, Sample Card 1: "No lockout in this example;
 * when shown beside Unbroken Charge, use ... choice_keeps_fusion"): the keeping line is shown when a fusion this
 * weapon is a parent of is offered by the same chest, as the sample shows it, and not for a fusion not yet ready.
 * run.chest.choice_closes_fusion is never shown: no weapon of the catalogue is a parent of two fusions.
 */
export function closesLine(state: State, change: Change, choices: readonly DataId[]): Line | null {
  if (change.kind === 'fuse') {
    const unevolved = change.from.filter((parent) => state.build.weapons.some((slot) => slot.item === parent && slot.form === 'base'));
    const [a, b] = unevolved;
    if (a === undefined) return null;
    if (b === undefined) return { key: 'run.chest.choice_closes', vars: { weapon: nameOf(a) } };
    return { key: 'run.chest.choice_closes_both', vars: { weapon_a: nameOf(a), weapon_b: nameOf(b) } };
  }
  const base = change.from[0]!;
  const kept = choices.some((id) => fusions[id]?.parents.includes(base) === true);
  return kept ? { key: 'run.chest.choice_keeps_fusion', vars: { weapon: changeName(change) } } : null;
}

/** The header's key: one word for a single change of each kind, another for a choice among several (SCREENS-run.md, the choice's Header). */
export function titleKey(changes: readonly Change[]): string {
  return `${KEY_TITLE}${changes.length > 1 ? 'multi' : changes[0]?.kind ?? 'multi'}`;
}

const isCard = (el: LayoutElement): boolean => el.name.startsWith('card ');
/** How the files name the cue of the mount's stage on a card. */
const CUE = 'mount cue';
const put = (el: LayoutElement, line: Line): void => { el.text_key = line.key; el.vars = { ...line.vars }; };
const KEY_BADGE = 'run.chest.choice_badge_';
const KEY_USES = 'run.chest.choice_uses_';
/** The card of a file that a card laid past the file's own is a copy of: the last of the change's kind that is laid as the last card is (with its lines, or closed), else the last. */
function likeCard(cards: readonly LayoutElement[], change: Change | null): LayoutElement {
  const last = cards[cards.length - 1]!;
  const keyed = (card: LayoutElement, key: string): string | undefined => [...each([card])].find((el) => el.text_key?.startsWith(key) === true)?.text_key;
  const open = (card: LayoutElement): boolean => keyed(card, KEY_USES) !== undefined;
  return [...cards].reverse().find((card) => open(card) === open(last) && change !== null && keyed(card, KEY_BADGE) === `${KEY_BADGE}${change.kind}`) ?? last;
}

/** One card, or the part of a card a narrow file sets apart: every element it has is bound by what it is. */
export function bindChange(card: LayoutElement, change: Change, state: State, choices: readonly DataId[]): void {
  const closes = closesLine(state, change, choices);
  const does = doesKey(change);
  const parts = kids(card);
  parts.forEach((el, i) => {
    for (const inner of each([el])) {
      // STAND-IN (ui.mount-cue): the stage a change gives the mount is the weapons' to tell and the state names
      // no stage to come, so the sample's cue is taken off rather than shown as this change's.
      if (inner.name.startsWith(CUE)) { inner.hidden = true; continue; }
      // The picture of what is made, by the file's own way of naming it. Where the file cut the planning's
      // picture to fit a small box (its `crop`, counted in that picture's pixels; the sideways phone), the cut is
      // taken off: the site holds what is made as a file of its own, which is drawn whole in the same box, so the
      // card shows the picture and not a bare plate. PICK (game-plan/SCREENS-run.md, Screen 21, read with LR495:
      // each card shows what the change makes): the item's own file whole, as every other window's card draws it.
      if (inner.picture !== undefined) { inner.picture = inner.picture.replace(/[^/]+(?=\.\w+$)/, change.into); delete inner.crop; }
      if (inner.name_id !== undefined) setText(inner, changeName(change));
      else if (inner.text_key === undefined) continue;
      else if (inner.text_key.startsWith('run.chest.choice_badge_')) inner.text_key = `run.chest.choice_badge_${change.kind}`;
      else if (inner.text_key.startsWith('run.chest.choice_uses_')) put(inner, usesLine(change));
      else if (/^card\.(evolved|fusion)\..+\.desc$/.test(inner.text_key)) { if (does === null) inner.hidden = true; else inner.text_key = does; }
      else if (KEY_CLOSES.includes(inner.text_key)) {
        if (closes !== null) { put(inner, closes); continue; }
        inner.hidden = true;
        // The rule that sets the line apart goes with it.
        const before = parts[i - 1];
        if (inner === el && before !== undefined && before.name === RULE) before.hidden = true;
      }
    }
  });
}

const isCue = (el: LayoutElement): boolean => el.name.startsWith(CUE);
/**
 * A card the binder tells nothing (a file shown with no run on hand: the page's fixed look, a sheet): its
 * sample stands as composed, drawn as a ride draws a card. The cut is taken off its picture, as `bindChange`
 * takes it off (the same PICK: the site holds the item's own file, drawn whole in the same box, and not the
 * planning's picture the cut is counted in), and the picture has its light (src/ui/change-light.ts). The
 * mount's cue stays as the file has it: its file IS its cut (src/ui/compose.ts), and a cue has no light.
 */
function dressSample(card: LayoutElement): void {
  for (const el of each([card])) if (el.picture !== undefined && !isCue(el)) delete el.crop;
  layLights(card, (picture) => !isCue(picture));
}

/**
 * THE FORM OF ONE OPEN, read off a file's own cards (the lead's ruling of Dec 10, 2026, 8:06 PM MT, row O2926;
 * research/round7/compose/look/evolve_fuse_choice/RULES.md, ruling 9: "upright phone at 125 and 150 and iPad at
 * 150, one open ...; sideways phone, the sideways Level up's form"). A choice is CLOSED where its card holds no
 * line of what the change uses. Null where every choice is laid whole. Else the run of the cards and where the
 * open choice's words stand: `at` the place in the run of the card that holds them itself (the cards stacked,
 * one of them open), or `pane` the part the file sets apart beside a run of closed cards (`at` is then -1).
 * The app asks it of the carried file to know whether a press on a choice opens it (src/app/chest-open.ts).
 */
export function oneOpenOf(elements: LayoutElement[]): { run: Run; at: number; pane: LayoutElement | null } | null {
  const run = runOf(elements, isCard);
  if (run === null) return null;
  const told = (card: LayoutElement): boolean => [...each([card])].some((el) => el.text_key?.startsWith(KEY_USES) === true);
  if (run.cards.every(told)) return null;
  const at = run.cards.findIndex(told);
  const pane = at >= 0 ? null : [...each(elements)].find((el) => isCard(el) && !run.cards.includes(el) && told(el)) ?? null;
  return at < 0 && pane === null ? null : { run, at, pane };
}

export const bind: Binder = (elements, { state, ui }) => {
  // The rule under the title (the look sample's line 145): the files lay it by code, two hair lines and a
  // diamond; it is the kit's pointed rule, arm, star, arm mirrored, in the same box (src/ui/pointed-rule.ts).
  // Laid before all else, so that a file shown with no run on hand wears it too.
  layPointedRules(elements);
  // The rule over a card's closing line (the look sample's line 146; src/ui/plain-rule.ts): the kit's plain rule
  // in the place of the file's hair line by code. With a run and with none, and before a line's fate is told, so
  // that a rule that goes with its line goes as the kit's piece too.
  for (const card of [...each(elements)].filter(isCard)) for (const el of each([card])) if (el.name === RULE) layPlainRule(el);
  if (state !== null) bindHud(elements, state);
  const overlay = state === null ? null : chestOf(state);
  // No run on hand, or no chest open: the file's sample cards stand, drawn as a ride draws a card.
  if (state === null || overlay === null) { for (const card of [...each(elements)].filter(isCard)) dressSample(card); return; }
  const changes = overlay.choices.map(changeOf);
  const known = changes.filter((c): c is Change => c !== null);
  for (const el of each(elements)) if (el.text_key?.startsWith(KEY_TITLE) === true) el.text_key = titleKey(known);
  const fitBadges = badgeFit(elements);
  // More changes than the file has cards (LR360: "every ready change ..., with no cap"): the run is grown by a
  // card a change, a copy of the file's card of that kind, and scrolls where it no longer fits (src/ui/binders/g2/card-run.ts).
  growRun(elements, changes.length, isCard, (cards, place) => likeCard(cards, changes[place] ?? null));

  // The cards of the file, in its order. A file too narrow for whole cards names a card twice: once in the row
  // of cards, once as the words set apart; the second is the same choice's, and a press on it is the same press.
  // WHICH CHOICE STANDS OPEN, where the file lays one open and the others closed (the lead's ruling of Dec 10,
  // 2026, 8:06 PM MT, row O2926: "a tap on a closed choice opens it, a tap on the open one takes it; with a
  // controller or keys, moving the focus opens and confirm takes"): the choice the app names (`chestOpen`,
  // src/ui/run-moments.ts; src/app/core.ts sets it). With none named, or the first, or a file of whole cards,
  // the file stands as it lies: its first choice open. Else the file's own forms change places, no box made:
  // - the cards stacked, one of them open: the open card goes to the named place of the run and the closed
  //   ones close up about it, each in its own box, at the file's own gap, from where the run begins;
  // - the words set apart beside a run of closed cards: the part set apart is the named choice's, and the
  //   mark of the chosen row (the file's `state` of its first row) goes to the named row.
  const open = (ui as RunUiFacts).chestOpen ?? null;
  const form = open === null || open === 0 ? null : oneOpenOf(elements);
  if (form !== null && open !== null && open < form.run.cards.length) {
    const { holder, cards } = form.run;
    const target = cards[open]!;
    if (form.pane !== null) {
      const row = cards.find((card) => card.name === form.pane!.name);
      if (row !== undefined && row !== target) {
        if (row.state !== undefined) { target.state = row.state; delete row.state; }
        form.pane.name = target.name;
      }
    } else if (form.at !== open && cards.length > 1) {
      const boxOf = (card: LayoutElement): [number, number, number, number] => card.box as [number, number, number, number];
      const [a, b] = [boxOf(cards[0]!), boxOf(cards[1]!)];
      const [along, size] = b[1] >= a[1] + a[3] ? [1, 3] as const : [0, 2] as const;
      const gap = b[along] - (a[along] + a[size]);
      const order = cards.filter((card) => card !== cards[form.at]);
      order.splice(open, 0, cards[form.at]!);
      const slots = cards.map((card) => holder.indexOf(card));
      let from = a[along];
      order.forEach((card, i) => {
        holder[slots[i]!] = card;
        const box: [number, number, number, number] = [...boxOf(card)];
        box[along] = from;
        card.box = box;
        from += box[size] + gap;
      });
    }
  }
  // Which card's words are set apart is told by the file's own second naming of a card (the same choice's, and
  // a press on it is the same press).
  const place = new Map<string, number>();
  let next = 0;
  for (const card of [...each(elements)].filter(isCard)) {
    const again = place.get(card.name);
    const at = again ?? next;
    if (again === undefined) { place.set(card.name, at); next += 1; }
    const change = changes[at];
    if (change === undefined || change === null) { card.hidden = true; continue; }
    bindChange(card, change, state, overlay.choices);
    // The light behind what the change makes (the look sample's line 147; src/ui/change-light.ts): under every
    // picture the card still shows, so not under a cue's that was taken off above.
    layLights(card);
    card.control = `card:${at}`;
  }
  // The new names are given last, so that a file's own two names of one card were still told apart above.
  for (const card of [...each(elements)].filter(isCard)) {
    const at = place.get(card.name);
    const id = at === undefined ? undefined : overlay.choices[at];
    if (id !== undefined) card.name = `card ${id}`;
  }
  // A badge is as wide as the file composes the badge of the word it now says (row CP2; src/ui/binders/g2/badge-plate.ts).
  fitBadges(elements);
};
