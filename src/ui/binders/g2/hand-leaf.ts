// Detached alternative to the carried standard hand at rest. The caller supplies
// the actual focus source, not the lesson's last steering device. No touch path,
// input handling, change to the hand clock, or second control over a choice.
import { cardTold } from '../../../sim/cards/told';
import type { HandCard, State } from '../../../sim/contract/types';
import { iconWidth } from '../../beside';
import { bound } from '../../bound';
import { bodyLines, partnerLine } from '../../card-lines';
import { pctOf } from '../../chest-extras';
import { HAND_STANDARD, runScreen } from '../../flow';
import { COMMITTED } from '../../kit-register';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import { needOf, saidBy, widestPiece, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { blockRect, textScales, touchMin, type WindowLayout } from '../../window-rule';
import { hasWords, nameOf, words } from '../../words';
import { FIRST_CARD, type RideDevice } from '../teach_captions';

type Boxed = LayoutElement & { box: number[] };
type Result =
  | { status: 'shown'; file: LayoutFile }
  | { status: 'nonfit'; shortBy: number }
  | { status: 'inactive' | 'unavailable' | 'lesson-missing' | 'no-mount' };
const unavailable = { status: 'unavailable' } as const;
const gainKey = 'run.card.mutation_line';
const rows = (f: LayoutFile) => f.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
const visible = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) > 0;
function boxed(e?: LayoutElement): e is Boxed {
  return !!e && visible(e) && e.box?.length === 4 && e.box.every(Number.isFinite) && e.box[2] > 0 && e.box[3] > 0;
}
const bottom = (e: Boxed) => e.box[1] + e.box[3];
const right = (e: Boxed) => e.box[0] + e.box[2];
function one(list: LayoutElement[], test: (e: LayoutElement) => boolean) {
  const found = list.filter(test);
  return found.length === 1 && boxed(found[0]) ? found[0] : null;
}

// Measure the actual words, including the space beside the carried horseshoe.
// needOf counts even an overlong indivisible word as a line; test it separately.
function place(file: LayoutFile, line: Boxed, x: number, y: number, width: number) {
  const mark = line.icon && line.icon_h ? (line.gap ?? 0) +
    Math.max(line.icon_h, iconWidth(COMMITTED, { part: line.icon, pt: 1 }, line.icon_h)) : 0;
  const room = width - mark;
  if (!(room > 0) || (widestPiece(line, file) ?? Infinity) > room) return false;
  const need = needOf({ ...line, box: [x, y, room, line.box[3]] }, file);
  if (!need || !(need.height > 0)) return false;
  line.box = [x, y, width, Math.max(need.height, line.icon_h ?? 0)];
  line.lines = need.lines;
  return true;
}

/** Only the original opening deal with its first lesson actually standing.
 * Choose the current card by identity too: a retained index from another
 * hand must not substitute another offer. A refusal carries no partial file.
 * Use the same held sibling lookup as the page when binding the build strip. */
export function focusLeaf(
  state: State | null, ui: RunUiFacts, lay: WindowLayout, textPct: number,
  source: RideDevice, offer: HandCard, sibling: (moment: string) => LayoutFile | null,
): Result {
  const focus = ui.handFocus;
  const frame = ui.handMoment;
  if (!state || (source !== 'keys' && source !== 'controller') || ui.controllerLost ||
      ui.handDetail != null || ui.promptCaps != null || ui.handMode !== 'pick' || !focus ||
      !('card' in focus) || 'tool' in focus || (frame && (frame.name !== 'rest' || frame.before != null)))
    return { status: 'inactive' };
  const hand = state.run.overlay;
  const screen = runScreen(state, ui);
  const index = focus.card;
  if (lay.family !== 'upright_phone' || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment ||
      hand?.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1 || hand.cards.length !== 3 ||
      state.run.gateTick < hand.inputFrom || !Number.isInteger(index) || !offer || hand.cards[index] !== offer) return unavailable;
  const sample = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, lay.family, textPct);
  if (!sample || sample.screen_id !== screen.id || sample.shape !== lay.family || pctOf(sample.text_scale) !== textPct) return unavailable;
  const columns = sample.text_scale === textScales()[0];
  if (columns ? ui.handOpen != null : ui.handOpen !== index) return unavailable;
  const mount = cardTold(state, offer).mount;
  if (!mount) return { status: 'no-mount' };
  if (offer.kind !== 'weapon' || !offer.item || !offer.isNew) return unavailable;
  const partner = partnerLine(offer.kind, offer.item);
  const body = bodyLines(offer.kind, offer.item, offer.rank, state.meta.level.land);
  if (!partner || body.length !== 1) return unavailable;

  // No stale text, tool cost, lesson deltas or geometry supplied by another
  // picture. The ordinary binder has already performed the one-open swap.
  const file = bound(screen.id, sample, state, ui, true, sibling);
  const lesson = one(file.elements, e => !!e.children?.some(k => visible(k) && k.text_key === FIRST_CARD));
  if (!lesson) return { status: 'lesson-missing' };
  const cards = rows(file);
  const row = cards[index];
  const min = touchMin(lay.family);
  if (cards.length !== hand.cards.length || !boxed(row)) return unavailable;
  let end = bottom(lesson);
  for (const card of cards) {
    if (!boxed(card) || card.box[2] < min.width || card.box[3] < min.height) return unavailable;
    const [x, y, width, height] = card.box;
    const top = y + Math.min(0, ...(card.children ?? []).filter(boxed).map(c => c.box[1]));
    const r = blockRect(lay, { x, y: top, width, height: height + y - top });
    if (!(top >= end && r.x >= lay.safe.x && r.y >= lay.safe.y &&
      r.x + r.width <= lay.safe.x + lay.safe.width && r.y + r.height <= lay.safe.y + lay.safe.height)) return unavailable;
    end = bottom(card);
  }
  const tools = file.elements.filter(e => e.kind === 'tool');
  if (tools.length !== 4 || tools.some(t => !boxed(t) || t.box[1] < end)) return unavailable;
  const kids = row.children?.filter(visible) ?? [];
  const desc = one(kids, e => e.text_key === body[0]!.key);
  const gain = one(kids, e => e.text_key === gainKey);
  const foot = one(kids, e => e.text_key === partner.key);
  const picture = one(kids, e => e.name.startsWith(foot?.name + ' picture '));
  const rule = one(kids, e => e.name.endsWith(' foot rule'));
  const head = one(kids, e => e.name.endsWith(' name'));
  if (!desc || !gain || !foot || !picture || !rule || !head || saidBy(head) !== nameOf(offer.item) ||
      saidBy(desc) !== words(body[0]!.key, body[0]!.vars) || saidBy(foot) !== words(partner.key, partner.vars)) return unavailable;
  const prefix = 'card.mutation.' + mount.id;
  if (!['card.mutation.stage', prefix + '.name', prefix + '.line'].every(hasWords) ||
      saidBy(gain) !== words(gainKey, { stage: words(prefix + '.name') })) return unavailable;

  // Geometry and type are the carried open template's, not a guessed scale.
  const template = rows(sample)[0];
  if (!boxed(template)) return unavailable;
  const parts = template.children ?? [];
  const last = one(parts, e => e.name.endsWith(' stat 4'));
  const bar = one(parts, e => e.name.endsWith(' foot rule'));
  const shoe = one(parts, e => e.text_key === gainKey);
  const evo = one(parts, e => e.text_key === partner.key);
  if (!last || !bar || !shoe || !evo || gain.size !== shoe.size || desc.size !== last.size ||
      foot.size !== evo.size || foot.icon || foot.children || !row.children) return unavailable;
  const before = bar.box[1] - bottom(last);
  const after = shoe.box[1] - bar.box[1];
  const gap = evo.box[1] - bottom(shoe);
  const lead = foot.box[0] - picture.box[0];
  const floor = row.box[3] - Math.max(template.box[3] - bottom(evo), row.box[3] - bottom(foot));
  const label = (suffix: string, text_key: string, vars: Record<string, number> = {}): Boxed =>
    ({ ...foot, name: row.name + ' mount ' + suffix, text_key, vars, box: [...foot.box] });
  const stage = label('stage', 'card.mutation.stage', { n: mount.stage });
  const title = label('name', prefix + '.name');
  const benefit = label('benefit', prefix + '.line');
  const [left, , width] = rule.box;
  if (!(gap >= 0 && before >= 0 && after >= bar.box[3] && lead >= picture.box[2]) ||
      !place(file, desc, desc.box[0], desc.box[1], desc.box[2])) return unavailable;
  let labelBelow = false;
  if (columns) {
    // Keep the complete art and rank stack together. The badges never move.
    const stack = [' well', ' art', ' rank words', ' rank'].map(s => one(kids, e => e.name.endsWith(s)));
    const [well, art, rank, pips] = stack;
    if (!well || !art || !rank || !pips) return unavailable;
    const top = Math.max(...kids.filter(e => e.name.startsWith('badge ')).filter(boxed).map(bottom));
    if (!Number.isFinite(top) || !place(file, stage, pips.box[0], 0, pips.box[2]) ||
        !place(file, title, pips.box[0], 0, pips.box[2])) return unavailable;
    const base = row.box[3] - Math.max(template.box[3] - bottom(evo), pips.box[0]);
    title.box[1] = base - title.box[3];
    stage.box[1] = title.box[1] - gap - stage.box[3];
    const lift = Math.max(0, bottom(pips) + gap - stage.box[1]);
    const shortBy = top + gap - (well.box[1] - lift);
    if (shortBy > 0) return { status: 'nonfit', shortBy };
    for (const bit of [well, art, rank, pips]) bit.box[1] -= lift;
  } else {
    // In a one-open hand keep the full width beside the horseshoe and
    // the partner picture. Set the stack beside the effect if possible,
    // otherwise beside the description. Neither gets an extra forced break.
    const labelWidth = Math.ceil(Math.max(wordWidth(stage, file) ?? Infinity, wordWidth(title, file) ?? Infinity));
    const gutter = lead - picture.box[2];
    const span = width - gutter - labelWidth;
    if (!Number.isFinite(labelWidth) || !place(file, stage, left + span + gutter, 0, labelWidth) ||
        !place(file, title, stage.box[0], bottom(stage) + gap, labelWidth) ||
        !place(file, benefit, left, 0, span)) return unavailable;
    labelBelow = benefit.box[3] <= bottom(title);
    if (!labelBelow) {
      if (!place(file, desc, left, desc.box[1], span)) return unavailable;
      stage.box[1] += desc.box[1];
      title.box[1] += desc.box[1];
    }
  }
  rule.box[1] = Math.max(bottom(desc), columns || labelBelow ? 0 : bottom(title)) + before;
  if (!place(file, gain, left, rule.box[1] + after, width)) return unavailable;
  const next = bottom(gain) + gap;
  if (labelBelow) {
    stage.box[1] += next;
    title.box[1] += next;
    benefit.box[1] = next;
  } else if (!place(file, benefit, left, next, width)) return unavailable;
  const at = Math.max(bottom(benefit), labelBelow ? bottom(title) : 0) + gap;
  if (!place(file, foot, left + lead, at, width - lead)) return unavailable;
  picture.box[0] = left;
  picture.box[1] = at + (foot.box[3] - picture.box[3]) / 2;
  const shortBy = Math.max(bottom(foot), bottom(picture)) - floor;
  if (shortBy > 0) return { status: 'nonfit', shortBy };
  const moved = [desc, rule, gain, stage, title, benefit, foot, picture];
  for (const line of moved) {
    if (!boxed(line) || line.box[0] < 0 || line.box[1] < 0 || right(line) > row.box[2] || bottom(line) > row.box[3]) return unavailable;
    if (kids.concat(stage, title, benefit).some(other => other !== line && boxed(other) &&
        right(other) > line.box[0] && other.box[0] < right(line) &&
        bottom(other) > line.box[1] && other.box[1] < bottom(line))) return unavailable;
  }
  row.children.push(stage, title, benefit);
  return { status: 'shown', file };
}
