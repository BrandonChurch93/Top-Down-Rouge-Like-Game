// After bound, before the frame key. Nothing is retained between pictures.
// Pass the ring owner, not the last steering device or the passive mouse rest.
import type { State } from '../../../sim/contract/index';
import { iconWidth } from '../../beside';
import { each } from '../../bind';
import type { Line } from '../../card-lines';
import { iconPart, type Composed } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { itemOf } from '../../item-art';
import { COMMITTED, frameIn } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { over, saidBy, wordWidth } from '../../own-words';
import { LiveLesson, type RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { blockRect, textScales, unitsPerPt, type WindowLayout } from '../../window-rule';
import { nameOf, words } from '../../words';
import { handCards } from '../hand-parts';
import { captureHandFaces } from './hand-face';

interface Reading {
  source: LayoutFile;
  file: LayoutFile;
  layout: WindowLayout;
  page: Pick<Composed, 'controls'> | null;
  state: State | null;
  ui: RunUiFacts;
  owner: 'keys' | 'pad' | 'pointer';
  ring: string | null;
  pressed: boolean;
}

type Placed = LayoutElement & { box: [number, number, number, number] };
type Offer = ReturnType<typeof captureHandFaces>[number];
const visible = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) > 0;
const placed = (e: LayoutElement): e is Placed => e.box?.length === 4 &&
  e.box.every(Number.isFinite) && e.box[2]! > 0 && e.box[3]! > 0;
const bottom = (e: Placed) => e.box[1] + e.box[3];
const writes = (e: LayoutElement, l: Line) =>
  e.text_key === l.key && e.text === undefined && saidBy(e) === words(l.key, l.vars);
const one = <T>(all: T[], is: (e: T) => boolean) => {
  const found = all.filter(is);
  return found.length === 1 ? found[0] : undefined;
};

// The stock body can hold a reservation several lines taller than its ink.
// Reclaim only whole spare rows. Count the same icon and breaks as compose.
function measure(e: Placed, file: LayoutFile) {
  if (!e.size || !e.scales || !e.line_height || !e.style || e.pad || e.role || e.control || e.children) return false;
  if (e.icon && (!e.icon_h || !e.gap || e.icon_side === 'top')) return false;
  const taken = e.icon ? iconWidth(COMMITTED, { part: iconPart(e.icon), pt: 1 }, e.icon_h!) + e.gap! : 0;
  const room = e.box[2] - taken;
  const lines = linesTold(e, file, saidBy(e), taken);
  if (!lines?.length || !(room > 0) || lines.some(s => over(wordWidth(e, file, s) ?? Infinity, room))) return false;
  e.lines = lines.length;
  e.box[3] = Math.ceil(e.lines * sizeAt(e, file) * e.line_height);
  return e.box[3] >= (e.icon_h ?? 0) && linesTold(e, file, saidBy(e), taken)?.length === e.lines;
}

// On longer benefits, put rank and pips side by side in the rank's existing
// lane to the right of the art. Never scale, shorten, or cover the key cap.
function packRank(rank: Placed, pips: Placed, file: LayoutFile, gap: number) {
  const width = Math.ceil(wordWidth(rank, file) ?? Infinity);
  const [left, top, room, height] = rank.box;
  const spare = room - width - gap - pips.box[2];
  if (!(spare >= 0) || height < pips.box[3] || rank.icon || rank.pad) return false;
  rank.box = [left + spare / 2, top, width, height];
  pips.box[0] = rank.box[0] + width + gap;
  pips.box[1] = top + (height - pips.box[3]) / 2;
  return linesTold(rank, file, saidBy(rank))?.length === 1;
}

function expand(file: LayoutFile, row: Placed, offer: Offer, gap: number) {
  const { mount, partner, rankWord, element, card } = offer;
  if (!mount || !partner || !card.item || !element || !rankWord || !row.part || offer.partners.length !== 1) return false;
  const frame = frameIn(COMMITTED, row.part, row.slice_pt);
  const kids = row.children?.filter(visible);
  if (!frame || !kids?.every(placed)) return false;
  const get = (suffix: string) => one(kids, k => k.name.endsWith(' ' + suffix));
  const art = get('art'), title = get('name'), pips = get('rank'), rank = get('rank words');
  const grade = get('kind'), foot = get('foot rule');
  const rule = one(kids, k => k !== foot && k.name.endsWith(' rule'));
  const body = kids.filter(k => / line \d+$/.test(k.name));
  const gain = one(kids, k => writes(k, mount.gains));
  const evo = one(kids, k => writes(k, partner));
  const picture = one(kids, k => / foot \d+ picture \d+$/.test(k.name));
  if (!art?.picture || itemOf(art.picture) !== card.item || !title || saidBy(title) !== nameOf(card.item)
      || !grade || !writes(grade, element) || !rank || !writes(rank, rankWord) || !pips?.children?.length
      || ![offer.kindKey, ...offer.badges].every(key => one(kids, k => k.text_key === key))
      || !one(kids, k => k.name.startsWith('key cap ') && !!saidBy(k))
      || !rule || !foot || !gain?.icon || !evo || !picture?.picture || itemOf(picture.picture) !== offer.partners[0]
      || !body.length || body.length !== offer.body.length || body.some((k, i) => !writes(k, offer.body[i]!))) return false;

  const [x, , width] = foot.box;
  const edge = frame.band + gap;
  const end = row.box[3] - edge;
  const note = (name: string, line: Line): Placed => ({
    name: row.name + name, text_key: line.key, vars: { ...line.vars }, box: [x, 0, width, gain.box[3]],
    style: gain.style, scales: gain.scales, size: gain.size, line_height: gain.line_height,
  });
  const stage = note(' mount stage', mount.stageWord);
  const benefit = note(' mount benefit', mount.benefit);
  const below = [...body, foot, stage, gain, benefit, evo];
  if ([...below, picture, rule].some(k => k.box[0] < edge || k.box[0] + k.box[2] > row.box[2] - edge)
      || picture.box[0] + picture.box[2] + gap > evo.box[0]
      || !below.every(k => k === foot || measure(k, file))) return false;
  evo.box[3] = Math.max(evo.box[3], picture.box[3]);
  const above = kids.filter(k => !below.includes(k) && k !== picture && k !== rule);
  const start = () => Math.max(...above.map(bottom)) + gap;
  const stack = [rule, ...below];
  const ink = stack.reduce((sum, k) => sum + k.box[3], 0);
  const gaps = stack.length - 1;
  const latest = end - ink - gaps * gap;
  if (start() > latest && !packRank(rank, pips, file, gap)) return false;
  if (!(start() <= latest)) return false;
  // Keep the divider at its normal height if possible. Share the spare room
  // between the reading groups and the bottom rather than lowering the last line.
  let y = Math.min(rule.box[1], latest);
  if (y < start()) return false;
  const space = gap + (latest - y) / stack.length;
  for (const k of stack) {
    k.box[1] = y;
    y = bottom(k) + space;
  }
  picture.box[1] = evo.box[1] + (evo.box[3] - picture.box[3]) / 2;
  row.children!.push(stage, benefit);
  return bottom(evo) <= end;
}

/** A null result leaves the original bound picture in charge, including on
 * contact, tool targeting, a missing measurement or a change of ring owner. */
export function handNave(reading: Reading): LayoutFile | null {
  const { source, file, layout, state, ui, owner, ring, pressed, page } = reading;
  if (!page || pressed !== false || (owner !== 'keys' && owner !== 'pad')) return null;
  return focused(source, file, layout, state, ui, { page, ring });
}

// Ordinary 037:4 focus is already resolved by tellHandFocus (including mouse).
// Only read the core's current hand; never infer a press, ring or lesson receipt.
export function secondNave(source: LayoutFile, file: LayoutFile, state: State, ui: RunUiFacts): LayoutFile | null {
  const hand = state.run.overlay;
  if (source.shape !== 'computer' || source.text_scale !== 1.5 || source.screen_id !== HAND_STANDARD.id
      || hand?.kind !== 'hand' || hand.handNo !== 2 || hand.op !== 1 || hand.level !== state.xp.level
      || state.xp.handsShown !== hand.handNo || state.xp.handQueue.length || !ui.lesson || ui.handOpen !== null
      || !ui.handFocus || !('card' in ui.handFocus) || ui.handMoment?.name !== 'rest'
      || ui.handMoment.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null)) return null;
  const room = LiveLesson.geometry(ui.lesson, state);
  if (!room || room.textPct !== 150 ||
      loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, source.shape, room.textPct) !== source) return null;
  return focused(source, file, room.layout, state, ui, null);
}

function focused(source: LayoutFile, file: LayoutFile, layout: WindowLayout, state: State | null, ui: RunUiFacts,
    staged: { page: NonNullable<Reading['page']>; ring: Reading['ring'] } | null): LayoutFile | null {
  const hand = state?.run.overlay, focus = ui.handFocus, moment = ui.handMoment;
  if (!state || hand?.kind !== 'hand' || hand.cards.length !== 3 || hand.banishAsk !== null
      || state.run.pause || state.run.end || state.run.frozen || state.run.gateTick < hand.inputFrom
      || ui.controllerLost || ui.handMode !== 'pick' || ui.handDetail || !ui.lesson
      || moment?.name !== 'rest' || moment.before !== null || moment.chosen !== null || moment.parts.swap !== null
      || moment.parts.cards.length !== hand.cards.length
      || !focus || !('card' in focus)
      || !Number.isInteger(focus.card) || (staged && staged.ring !== 'card:' + focus.card)) return null;
  const screen = runScreen(state, ui);
  if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || !file || !source || file.elements === source.elements || layout?.family !== 'computer'
      || !(layout.pxPerUnit > 0) || [file, source].some(f => f.shape !== layout.family
        || f.screen_id !== screen.id || !f.screen.endsWith(', ' + screen.moment)
        || f.text_scale !== textScales().at(-1) || 'lessonLane' in f)) return null;
  const cards = handCards(file.elements), originals = handCards(source.elements);
  const at = focus.card, card = cards[at];
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(file.shape);
  if (cards.length !== hand.cards.length || originals.length !== cards.length || !card || !placed(card)
      || cards.some((row, i) => {
        const given = hand.cards[i]!, held = originals[i]!;
        if (!placed(row) || !placed(held) || !file.elements.includes(row) || row.off || !visible(row)
            || row.name !== 'card ' + (given.item ?? given.kind) || row.part !== held.part
            || row.box.some((n, j) => n !== held.box[j]) || row.control && row.control !== 'card:' + i) return true;
        const [x, y, width, height] = row.box;
        const r = blockRect(layout, { x, y, width, height }), s = layout.safe;
        const prev = cards[i - 1]?.box;
        return !(r.x >= s.x && r.y >= s.y && r.x + r.width <= s.x + s.width && r.y + r.height <= s.y + s.height
          && (!prev || (y === prev[1] && x >= prev[0]! + prev[2]! + gap)));
      })) return null;
  if (staged) {
    const { page, ring } = staged;
    // A ring from the previous deal or a differently sized window cannot
    // vouch for this row. The host already has this list for Focus.peek.
    const held = one(page.controls, c => c.id === ring);
    const [x, y, width, height] = card.box;
    const target = blockRect(layout, { x, y, width, height });
    if (!held?.enabled || held.unseen || held.name !== card.name
        || held.drawn.x !== target.x || held.drawn.y !== target.y
        || held.drawn.width !== target.width || held.drawn.height !== target.height) return null;
  }
  const offer = captureHandFaces(state)[at];
  if (!offer?.mount || [...each(file.elements)].some(k => visible(k) &&
    (k.name === 'detail strip' || k.text_key === offer.mount!.stageWord.key || k.text_key === offer.mount!.benefit.key))) return null;
  const expanded = structuredClone(card);
  if (!expand(file, expanded, offer, gap)) return null;
  return { ...file, elements: file.elements.map(e => e === card ? expanded : e) };
}
