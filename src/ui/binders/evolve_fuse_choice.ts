// The binder of the chest's choice of a change: one card for each evolution or fusion the open chest offers, in
// the overlay's own order (a card is pressed by its place among the choices), and the header that says how many.
// See src/ui/bind.ts for a binder's shape. What a change is, what it uses and what it closes are read from the
// data (the catalogue's evolved ids, the fusions' parents, the weapons' relics) and from the build as it stands.
import { fusions, weapons } from '../../data/index';
import { isRankTarget } from '../../sim/cards/hand';
import { partnerRelic } from '../../sim/cards/pool';
import { chestTold } from '../../sim/chests/told';
import type { ChestOverlay, DataId, State } from '../../sim/contract/index';
import { bindHud, each, kids, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import { needOf } from '../own-words';
import { composedPicture, shownItem } from '../item-art';
import { layLights } from '../change-light';
import { layPlainRule, paintMiddle, PLAIN_RULE, PLAIN_RULE_PT } from '../plain-rule';
import { layPointedRules, pointedParts } from '../pointed-rule';
import { hasWords, nameOf } from '../words';
import { chestOf, itemName } from './chest';
import { badgeFit } from './g2/badge-plate';
import { growRun } from './g2/card-run';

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

/** Recipes keep base IDs for eligibility. Show the equipped forms the player will actually lose. */
export function shownParents(change: Change, state?: State): [DataId, DataId] {
  const [a, b] = change.from as [DataId, DataId];
  if (!state || change.kind !== 'fuse') return [a, b];
  const held = (id: DataId) => shownItem(state.build.weapons.find(slot => slot.item === id) ?? { item: id });
  return [held(a), held(b)];
}

/** "Uses ...": the weapon and the relic that stays, or the two parents (game-plan/GAME-PLAN-text.md, run.chest.choice_uses_*). */
export function usesLine(change: Change, state?: State): Line {
  const [a, b] = shownParents(change, state);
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
/** A sideways phone's detail panel repeats the row but isn't itself a control. */
export function recipeDetail(elements: LayoutElement[]): LayoutElement | null {
  const names = new Set<string>();
  for (const el of each(elements)) if (isCard(el)) {
    if (names.has(el.name)) return el;
    names.add(el.name);
  }
  return null;
}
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

/** Preview only the recipe's first place, not ranks from the rest of the chest. The same
 * read-only rule as Collect omits stages the mount has already earned on another weapon. */
function bindMount(card: LayoutElement, change: Change, state: State): void {
  const chest = chestOf(state);
  if (chest?.stage !== 'choice' || !chest.choices.includes(change.into)) return;
  paintMount(card, state, chest, { kind: change.kind, item: change.into, rank: 0, gold: 0 });
}

/** The final reveal has a real first place. Later rank rewards belong to the summary. */
export function bindRevealMount(card: LayoutElement, change: Change, state: State): void {
  const chest = chestOf(state);
  const first = chest?.places[0];
  if (chest?.stage !== 'summary' || first?.kind !== change.kind || first.item !== change.into) return;
  // At large text the short landscape card scrolls. Its cue and both
  // cut-outs move together inside the words, not on the card itself.
  const band = kids(card).find(el => el.name === 'resting card words') ?? card;
  paintMount(band, state, chest, first);
}

function paintMount(card: LayoutElement, state: State, chest: ChestOverlay, place: ChestOverlay['places'][number]): void {
  const rows = kids(card);
  const cue = rows.filter(isCue);
  const label = cue.find(el => el.name === CUE);
  const icons = cue.filter(el => el.picture !== undefined);
  const first = icons[0];
  if (!label?.box || !first?.box) return;
  const [stages = []] = chestTold(state, { ...chest, places: [place] });
  const [a, b] = stages;
  if (!a) return;
  const pill = cue.find(el => el.name === 'mount cue pill');
  if (pill) pill.hidden = false;

  // A fusion can occupy a one-icon sample card. Share its cue band without moving
  // the description, closing line or any other card.
  if (b && !icons[1]) {
    const second = structuredClone(first);
    second.name = CUE + ' cut-out 2';
    const step = label.box[0]! - first.box[0]!;
    const edge = label.box[0]! + label.box[2]!;
    const margin = rows.find(el => el.name === 'what it closes or keeps')?.box?.[0] ?? first.box[0]!;
    first.box[0] = Math.max(margin, first.box[0]! - step);
    second.box![0] = first.box[0] + step;
    label.box[0] = second.box![0] + step;
    label.box[2] = edge - label.box[0];
    rows.splice(rows.indexOf(first) + 1, 0, second);
    icons.push(second);
  }
  for (const [index, stage] of stages.entries()) {
    const icon = icons[index]!;
    icon.hidden = false;
    // Keep the cut marker so the composer loads the dedicated whole _cue painting.
    icon.picture = composedPicture(stage.id);
  }
  label.hidden = false;
  put(label, b
    ? { key: 'run.chest.choice_mount_two', vars: { stage: nameOf(a.id), stage_b: nameOf(b.id) } }
    : { key: 'run.chest.choice_mount_one', vars: { stage: nameOf(a.id) } });
}

/** One card, or the part of a card a narrow file sets apart: every element it has is bound by what it is. */
export function bindChange(card: LayoutElement, change: Change, state: State, choices: readonly DataId[]): void {
  const closes = closesLine(state, change, choices);
  const does = doesKey(change);
  const parts = kids(card);
  parts.forEach((el, i) => {
    for (const inner of each([el])) {
      if (isCue(inner)) { inner.hidden = true; continue; }
      // The picture of what is made, by the file's own way of naming it. Where the file cut the planning's
      // picture to fit a small box (its `crop`, counted in that picture's pixels; the sideways phone), the cut is
      // taken off: the site holds what is made as a file of its own, which is drawn whole in the same box, so the
      // card shows the picture and not a bare plate. PICK (game-plan/SCREENS-run.md, Screen 21, read with LR495:
      // each card shows what the change makes): the item's own file whole, as every other window's card draws it.
      if (inner.picture !== undefined) { inner.picture = inner.picture.replace(/[^/]+(?=\.\w+$)/, change.into); delete inner.crop; }
      if (inner.name_id !== undefined) setText(inner, changeName(change));
      else if (inner.text_key === undefined) continue;
      else if (inner.text_key.startsWith('run.chest.choice_badge_')) inner.text_key = `run.chest.choice_badge_${change.kind}`;
      else if (inner.text_key.startsWith('run.chest.choice_uses_')) put(inner, usesLine(change, state));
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
  if (choices.includes(change.into)) bindMount(card, change, state);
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

// A short recipe name can land in a two-line title slot with only one line
// for its effect. Spend the spare title height before laying the dividers.
function fitChoiceWords(card: LayoutElement, file: LayoutFile): void {
  const rows = kids(card);
  const row = (name: string) => rows.find(el => !el.hidden && el.name === name);
  const title = row('new weapon'), uses = row('what it uses'), effect = row('what it does'), cue = row(CUE);
  if (!title?.box || !uses?.box || !effect?.box) return;
  const extra = (el: LayoutElement) => (needOf(el, file)?.height ?? el.box![3]!) - el.box![3]!;
  const spare = -extra(title);
  if (spare <= 0) return;
  const description = Math.max(0, extra(effect));
  const stage = cue?.box ? Math.max(0, extra(cue)) : 0;
  const take = description + stage;
  if (!take || take > spare) return;
  title.box[3] -= take;
  uses.box[1] -= take;
  effect.box[1] -= take;
  effect.box[3] += description;
  if (stage && cue?.box) {
    cue.box[1] -= stage;
    cue.box[3] += stage;
    for (const icon of rows) if (isCue(icon) && icon.picture && icon.box) icon.box[1] -= stage / 2;
  }
}

// Use spare room for dividers only when the mount band is empty.
// The other binders that borrow bindChange (the reveals) have different bands.
const GOLD_SHARE = 0.6; // the composing file's rule_row, three fifths of the text measure
const AIR = 1; // a point either side of each ornament
const STAR_HEIGHT = 6; // inside the shortest 10 pt foot of a closed iPad row
function separateRows(card: LayoutElement, wide: boolean): void {
  const rows = kids(card);
  const visible = rows.filter(el => !el.hidden && el.box);
  const name = visible.find(el => el.name === 'new weapon')?.box;
  const uses = visible.find(el => el.name === 'what it uses')?.box;
  const effect = visible.find(el => el.name === 'what it does')?.box;
  const closing = visible.find(el => el.name === 'what it closes or keeps')?.box;
  const cue = visible.find(isCue);
  const foot = (box: number[]) => box[1]! + box[3]!;
  const band = (box: number[], top: number, height: number) => {
    const width = box[2]! * GOLD_SHARE;
    return [box[0]! + (box[2]! - width) / 2, top, width, height];
  };
  if (wide && name && !cue) {
    const top = foot(name) + AIR;
    if (uses) uses[1] = Math.max(uses[1]!, top + STAR_HEIGHT + AIR);
    const box = band(name, top, STAR_HEIGHT);
    const title = 'change name divider';
    const children = pointedParts(title, box[2]!, STAR_HEIGHT);
    if (children) rows.push({ name: title, box, children });
  }
  // Closed rows provide only the name. The split phone's separate detail pane has no name.
  if (!uses || !effect) return;
  if (!cue) effect[1] = Math.max(effect[1]!, foot(uses) + PLAIN_RULE_PT + 2 * AIR);
  const plain = (label: string, after: number[], before: number, existing?: LayoutElement) => {
    const centre = (foot(after) + before) / 2;
    const line = existing ?? { name: label, box: band(after, centre, PLAIN_RULE_PT), part: PLAIN_RULE };
    line.box![1] = centre - line.box![3]! * paintMiddle(PLAIN_RULE);
    if (!existing) rows.push(line);
  };
  plain('change uses divider', uses, effect[1]!);
  if (cue) return; // The authored closing rule already sits below the mount.
  // Reuse the old visible closing rule, not the separator above the cost on compact phones.
  const end = visible.find(el => el.name === RULE && el.box![1]! > effect[1]!);
  plain('change effect divider', effect, closing?.[1] ?? card.box![3]!, end);
}

export const bind: Binder = (elements, { state, file, ui }) => {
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
  // Not Now keeps the current build. With no legal target every position pays overflow gold.
  if (![...state.build.weapons, ...state.build.relics].some(slot => isRankTarget(state, slot))) {
    for (const el of each(elements)) if (el.text_key === 'run.chest.not_now_helper') el.text_key = 'run.chest.not_now_gold';
  }
  const known = changes.filter((c): c is Change => c !== null);
  for (const el of each(elements)) if (el.text_key?.startsWith(KEY_TITLE) === true) el.text_key = titleKey(known);
  const fitBadges = badgeFit(elements);
  // More changes than the file has cards (LR360: "every ready change ..., with no cap"): the run is grown by a
  // card a change, a copy of the file's card of that kind, and scrolls where it no longer fits (src/ui/binders/g2/card-run.ts).
  growRun(elements, changes.length, isCard, (cards, place) => likeCard(cards, changes[place] ?? null));

  // The cards of the file, in its order. A file too narrow for whole cards names a card twice: once in the row
  // of cards, once as the words set apart; the second is the same choice's, and a press on it is the same press.
  // Only the repeated card follows focus. Keep the row in the chest's order, including
  // any extra scrolling choices, so the panel and its row send the same choice.
  const focused = Math.max(0, overlay.choices.findIndex((_, i) => ui.recipeFocus === `card:${i}`));
  const detail = recipeDetail(elements);
  let next = 0;
  for (const card of [...each(elements)].filter(isCard)) {
    const at = card === detail ? focused : next++;
    if (detail && at === focused) card.state = 'selected';
    else if (detail && card.state === 'selected') delete card.state;
    const change = changes[at];
    if (change === undefined || change === null) { card.hidden = true; continue; }
    bindChange(card, change, state, overlay.choices);
    if (file.shape === 'computer' && changes.length >= 3) fitChoiceWords(card, file);
    separateRows(card, file.shape === 'computer' || file.shape === 'ipad');
    // The light behind what the change makes (the look sample's line 147; src/ui/change-light.ts): under every
    // weapon picture, never behind the mount paintings.
    layLights(card, picture => !isCue(picture));
    card.control = `card:${at}`;
    card.name = `card ${change.into}`;
  }
  // A badge is as wide as the file composes the badge of the word it now says (row CP2; src/ui/binders/g2/badge-plate.ts).
  fitBadges(elements);
};
