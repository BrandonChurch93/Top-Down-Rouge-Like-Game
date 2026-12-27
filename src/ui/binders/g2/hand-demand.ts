// 037:4,8 and 059. The dense computer deal has no filed detail bay.
// Reserve the same foot on all three cards, even with no focus, so that
// reading another offer never moves a target or the source of its flight.
import type { State } from '../../../sim/contract/types';
import type { Line } from '../../card-lines';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement as El, LayoutFile } from '../../layouts';
import { needOf, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { unitsPerPt } from '../../window-rule';
import { cardFallShare } from '../hand-parts';
import { captureHandFaces } from './hand-face';

type Offer = ReturnType<typeof captureHandFaces>[number];
const { picks } = inputs;
const pt = unitsPerPt('computer');
const pad = Math.ceil(picks.card_pad_pt * pt);

function reading(file: LayoutFile, offer: Offer, size: number, span: number, pitch: number) {
  const { card, element, partner, rankWord, mount, body } = offer;
  if (!card.item || !partner || !rankWord) return null;
  const style = { style: 'small', size, scales: true, lines: 1, align: 'center', line_height: picks.line_height };
  const label = (l: Line): El => ({ ...style, name: l.key, text_key: l.key, vars: l.vars });
  const rows: El[][] = [[{ ...style, name: 'detail owner', name_id: card.item }, label(rankWord),
    ...(element ? [label(element)] : []), label(partner)]];
  if (mount) rows.push([label(mount.stageWord), label(mount.gains)], [label(mount.benefit)]);
  if (body.length > 1) rows.push(body.slice(1).map(label));
  if (rows.length > 3) return null;
  for (const [i, row] of rows.entries()) {
    const widths = row.map(el => Math.ceil(wordWidth(el, file) ?? Infinity) + pad * 2);
    const gap = (span - widths.reduce((a, b) => a + b, 0)) / (row.length + 1);
    if (gap < pad) return null;
    let x = gap;
    for (const [j, el] of row.entries()) {
      el.box = [x, pad + (i + (3 - rows.length) / 2) * pitch, widths[j], pitch];
      x += widths[j] + gap;
    }
  }
  return rows.flat();
}

export function demandHand(file: LayoutFile, state: State, ui: RunUiFacts, opening?: 100 | 150): LayoutFile {
  const h = state.run.overlay, frame = ui.handMoment;
  if (file.shape !== 'computer' || file.text_scale !== (opening ?? 125) / 100 || h?.kind !== 'hand'
      || (opening && h.handNo !== 1)
      || (h.handNo !== 1 && h.handNo !== 2) || h.op !== 1 || h.cards.length !== 3
      || h.banishAsk !== null || state.run.pause || state.run.frozen || state.run.end
      || !frame || frame.parts.swap !== null || (frame.name === 'choice' && frame.by !== 'pick')
      || h.cards.some(c => !c.item || c.item === state.meta.start.loan || !c.isNew || c.held || c.rank !== 1)
      || file.elements.some(e => e.name === 'detail strip' && !e.hidden)) return file;
  const rows = file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (rows.length !== h.cards.length || rows.some((e, i) => !e.box || e.name !== 'card ' + h.cards[i].item)) return file;
  const offers = captureHandFaces(state);
  const elements = file.elements.slice();
  const left = rows[0].box![0], last = rows[rows.length - 1].box!;
  const span = last[0] + last[2] - left;
  const panels: El[][] = [];
  let bottom = 0, height = 0;
  for (const [i, row] of rows.entries()) {
    const offer = offers[i], kids = row.children ?? [];
    const title = kids.find(k => k.name.endsWith(' name'));
    const rank = kids.find(k => k.name.endsWith(' rank'));
    const rule = kids.find(k => k.name.endsWith(' rule') && !k.name.endsWith(' foot rule'));
    const picture = kids.find(k => / foot \d+ picture 1$/.test(k.name));
    const effect = kids.find(k => k.name === row.name + ' line 1');
    const badge = kids.find(k => !k.hidden && k.text_key === 'run.card.badge_new');
    const rim = badge?.box;
    if (!title?.box || !rank?.box || !rule?.box || !picture?.picture || offer.partners.length !== 1
        || (wordWidth(title, file) ?? Infinity) > title.box[2]
        || !effect?.size || effect.text_key !== offer.effect.key || !rim) return file;
    // A long native foot can have borrowed a smaller size. The short
    // effect and detail have their own room; restore the deal's type.
    const size = opening ? Math.max(effect.size, badge?.size ?? 0) : effect.size;
    const pitch = Math.ceil(sizeAt({ ...effect, size }, file) * picks.line_height);
    const panel = reading(file, offer, size, span, pitch);
    if (!panel) return file;
    panels.push(panel);
    height = Math.max(height, 3 * pitch + 2 * pad);

    // Anchor to the bound content, not the pulsing frame. Only state
    // ribbons stay on the rim; every kind uses the same title column.
    const [x, y, width] = rule.box, axis = title.box[0] + title.box[2] / 2;
    const mark: El = { name: 'partner mark', text_key: 'run.card.partner_evo',
      style: 'ink_text', size, scales: true, align: 'center', lines: 1 };
    const wide = Math.ceil(wordWidth(mark, file) ?? Infinity) + pad * 2;
    if (wide + pitch > title.box[2]) return file;
    const start = axis - (wide + pitch) / 2;
    const children = kids.filter(k => /^(badge |key cap )/.test(k.name) || / (well|art)$/.test(k.name));
    const well = children.find(k => k.part === 'well.art')?.box;
    const kind = children.find(k => k.text_key === offer.kindKey);
    if (!well || !kind?.box) return file;
    // Half the gutter beside the well, rounded out, separates each
    // row. Keep the well and its flight corridor free on the left.
    const [, , w, h] = kind.box;
    const gutter = Math.ceil((title.box[0] - well[0] - well[2]) / 2);
    // Five spaces from the actual ribbon to the rule. The shortest
    // header cannot spend the entire gutter on every one.
    const spare = y - rim[1] - rim[3] - h - pitch - title.box[3] - rank.box[3];
    const gap = opening ? Math.min(gutter, Math.floor(spare / 5)) : gutter;
    if (opening && gap < inputs.rule.rows_clear_pt * pt) return file;
    const kindY = rim[1] + rim[3] + gap;
    const pairY = kindY + h + gap;
    const titleY = pairY + pitch + gap;
    // The pulse adds the same fractional offset to ribbon and rule.
    // Count back from the rule so repeated additions cannot round an
    // exact fit past it. Four gaps precede the rank; leave all spare after them.
    const rankY = opening === 100 && frame.name === 'choice' && frame.parts.cards[i].pulse !== null
      ? y - (spare - 4 * gap) - rank.box[3]
      : titleY + title.box[3] + gap;
    if (gap <= 0 || w > title.box[2] || rankY + rank.box[3] + gap > y) return file;
    children[children.indexOf(kind)] = { ...kind, box: [axis - w / 2, kindY, w, h] };
    mark.box = [start + pitch, pairY, wide, pitch];
    const line = { ...effect, size, box: [x, y + pad, width, 2 * pitch], lines: 2, align: 'center' };
    const need = needOf(line, file);
    if (!need || need.lines > 2) return file;
    children.push({ ...picture, box: [start, pairY, pitch, pitch] }, mark,
      { ...title, box: [title.box[0], titleY, title.box[2], title.box[3]] },
      { ...rank, box: [rank.box[0], rankY, rank.box[2], rank.box[3]] }, rule, line);
    const box = row.box!.slice();
    const trim = 3 * pitch + 4 * pad;
    box[3] -= trim;
    if (opening && y + pad + 2 * pitch + pad > box[3]) return file;
    // handParts already moved the full-height row. Remove just the
    // trimmed foot's share of the fall, once, from the entire visible row.
    if (frame.name === 'choice' && !row.hidden) box[1] -= trim * cardFallShare(frame.parts.cards[i].fall);
    bottom = Math.max(bottom, box[1] + box[3]);
    elements[elements.indexOf(row)] = { ...row, box, children };
  }
  // Never read the quick-pick position. Tool help belongs to its own
  // native plate; even the first outgoing frame has no card reading.
  const focus = ui.handFocus;
  if (frame.name === 'rest' && focus && 'card' in focus && panels[focus.card]) {
    elements.push({ name: 'detail strip', role: 'read', fill: picks.plate_fill,
      box: [left, bottom + pad, span, height], children: panels[focus.card] });
  }
  return { ...file, elements };
}
