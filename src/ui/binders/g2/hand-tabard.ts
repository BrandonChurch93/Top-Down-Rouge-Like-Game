// 037:4,8; 038:2–4. Intrinsic tag tiers only. The caller reserves an EMPTY
// rectangle at the top of this choice, clear of the label, hit areas and HUD.
// No card geometry, paint order, focus, controls or lesson credit here.
import styles from '../../../data/ui/styles.json';
import { itemCard } from '../../../sim/cards/hand';
import type { HandCard, State } from '../../../sim/contract/types';
import { iconWidth } from '../../beside';
import { pctOf } from '../../chest-extras';
import { iconPart } from '../../compose';
import { runScreen } from '../../flow';
import { COMMITTED, lay, rowOf } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { saidBy, wordWidth } from '../../own-words';
import edges from '../../part-edges.json';
import type { RunUiFacts } from '../../run-moments';
import { ascentOf, faceEnds, faceRows, hangOf, wordInk } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { textScales, type WindowLayout } from '../../window-rule';
import { hasWords } from '../../words';
import { firstHandLesson, HAND_SCREEN } from '../first-hand-lesson';
import { handCards } from '../hand-parts';
import { MUTATION_TAG } from '../level_up';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedLesson } from './hand-lesson';

interface Room {
  source: LayoutFile | null; // held generated hand, unbound
  file: LayoutFile | null;   // corresponding carried upright file
  state: State | null;
  ui: RunUiFacts;
  card: HandCard;
  view: WindowLayout;
  textPct: number;
  width: number;
  height: number;
}

const { picks, rule } = inputs;
const weight = styles.styles.badge_gold.weight;
const up = (n: number) => Math.ceil(n * 10) / 10; // lay-hand.mjs grain; never round a need down
const positive = (n: number) => Number.isFinite(n) && n > 0;
const visible = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) > 0 &&
  e.box?.length === 4 && e.box.every(Number.isFinite) && positive(e.box[2]) && positive(e.box[3]);

function tier(el: LayoutElement, hosts: LayoutElement[], file: LayoutFile, width: number, y: number) {
  if (!el.text_key || !hasWords(el.text_key) || el.style !== 'badge_gold' || !el.scales ||
      el.part !== 'pill.dark.plain' || !!el.icon !== (el.text_key === MUTATION_TAG)) return null;
  // A loan's Found uses the same plain host as New; never copy sample words.
  const host = hosts.find(h => h.text_key === el.text_key) ?? hosts.find(h => !h.icon && !el.icon);
  if (!host || !visible(host) || host.part !== el.part || host.style !== el.style ||
      host.size !== el.size || !host.scales || host.icon !== el.icon || host.gap !== el.gap) return null;
  const size = sizeAt(el, file);
  const text = saidBy(el), full = wordWidth(el, file), sides = wordInk(text, size, weight);
  const ascent = ascentOf(size, weight);
  if (!full || !sides || !ascent || size < inputs.floors.text_pt * file.text_scale) return null;
  const pad = picks.tag_pad_pt * file.text_scale;
  let art = 0, taken = 0;
  if (el.icon) {
    const part = iconPart(el.icon);
    if (part !== 'icon.horseshoe' || el.icon_h !== size || host.icon_h !== Math.round(size * 10) / 10 ||
        el.gap !== picks.tag_gap_pt || sides.left < 0) return null;
    const picture = rowOf(COMMITTED, { part, pt: 1 })?.row;
    const ink = edges.parts[part];
    if (!picture || picture.kind !== 'piece' || picture.turned || picture.bleed ||
        ink.ends.some(n => n !== 0) || ink.size.some((n, i) => n !== picture.size[i])) return null;
    art = Math.max(size, host.icon_h); // preserve the generator's taller rounded ornament at 125%
    taken = iconWidth(COMMITTED, { part, pt: 1 }, art) + el.gap;
  }
  // compose -> besideInk centres the PAINTED group. The first letter's
  // bearing is INSIDE the gap, not a second saving. For a centred plain
  // word the smaller bearing constrains BOTH ends (no shift by compose).
  const one = full + taken + 2 * pad - (art ? sides.right : 2 * Math.min(sides.left, sides.right));
  const wrap = one > width;
  if (wrap && (art || !text.includes(' '))) return null;
  const tag = { ...el };
  if (art) tag.icon_h = art;
  if (wrap) {
    tag.pad = pad;
    tag.lines = 2;
    tag.line_height = picks.line_height;
  }
  const plate = { part: el.part, pt: 1 };
  const row = rowOf(COMMITTED, plate)?.row;
  const edge = edges.parts[el.part];
  if (!row?.caps || row.kind !== 'plate' || row.turned || row.bleed ||
      edge.size.some((n, i) => n !== row.size[i])) return null;
  const flat = 1 - 2 * Math.max(...edge.flat) / row.size[1];
  const pitch = wrap ? size * picks.line_height : 0;
  const extent = Math.max(art / 2, ascent - sides.caps / 2, sides.caps / 2 + (hangOf(text, size, weight) ?? 0));
  const high = up(Math.max(host.box![3], 2 * picks.tag_rise_pt * file.text_scale,
    (pitch + 2 * (extent + inputs.foot.clear_pt)) / flat));
  const wide = wrap ? width : Math.min(up(one), width);
  if (!(positive(high) && positive(wide)) || wide < taken + (wrap ? 2 * pad : full)) return null;
  const box = { x: 0, y: 0, width: wide, height: high };
  const cut = lay(COMMITTED, plate, box);
  if (cut.kind !== 'slices' || cut.scale !== high / row.size[1] ||
      cut.width <= cut.cut.left + cut.cut.right) return null;
  const rows = faceRows(cut, box), ends = faceEnds(cut, box);
  if (!rows || !ends || rows.top > (high - pitch) / 2 - extent || rows.foot < (high + pitch) / 2 + extent) return null;
  // Check even the most inset row of either rounded end, not only its middle.
  const rim = Math.max(ends.left, wide - ends.right, ...edge.face_rows.flat().map(n => n * cut.scale));
  tag.box = [(width - wide) / 2, y, wide, high];
  if (!wrap) {
    if (one > wide || pad < rim) return null;
  } else {
    const lines = linesTold(tag, file, text);
    if (!lines || lines.length !== tag.lines || lines.join(' ') !== text) return null;
    for (const line of lines) {
      const ink = wordInk(line, size, weight), advance = wordWidth(tag, file, line);
      if (!ink || !advance || advance > wide - 2 * pad ||
          (wide - advance) / 2 + Math.min(ink.left, ink.right) < Math.max(pad, rim)) return null;
    }
  }
  return tag;
}

/** Fresh local boxes in tag order. [] means this offer wears none; null
 * rejects the reservation as a whole. Never mount these over existing rows. */
export function handTabard({ state, ui, source, file, card, view, textPct, width, height }: Room): LayoutElement[] | null {
  const hand = state?.run.overlay, frame = ui.handMoment;
  if (!state || !source || !file || !card || !positive(width) || !positive(height) ||
      hand?.kind !== 'hand' || state.run.gateTick < hand.inputFrom || ui.handMode !== 'pick' ||
      ui.controllerLost || ui.promptCaps != null || ui.handDetail != null ||
      (frame && (frame.name !== 'rest' || frame.before != null))) return null;
  const screen = runScreen(state, ui);
  if (screen.id !== HAND_SCREEN || !screen.moment || view.family !== 'upright_phone' ||
      file.shape !== view.family || source.shape !== 'sideways_phone' ||
      file.screen_id !== screen.id || source.screen_id !== screen.id || source.screen !== file.screen ||
      !file.screen.endsWith(', ' + screen.moment) || !textScales().includes(file.text_scale) ||
      pctOf(file.text_scale) !== textPct || source.text_scale !== file.text_scale ||
      !('lessonLane' in source) || !source.lessonLane ||
      !Array.isArray(source.elements) || !Array.isArray(file.elements)) return null;
  const index = hand.cards.indexOf(card), rows = handCards(file.elements);
  if (index < 0 || hand.cards.lastIndexOf(card) !== index || rows.length !== hand.cards.length ||
      !rows.every(visible) || width > rows[index]!.box![2]) return null;
  if (card.item !== null) {
    const current = itemCard(state, card.item, card.held, card.guaranteed);
    if (current.rank !== card.rank || current.kind !== card.kind || current.isNew !== card.isNew ||
        hand.cards.some(c => c !== card && c.item === card.item)) return null;
  }
  const fresh = structuredClone(source.elements);
  const lesson = bindGeneratedLesson(fresh, source, state, ui);
  if (!lesson.length && firstHandLesson(state, ui)) return null;
  const anchors = handCards(fresh);
  if (anchors.length !== rows.length || !anchors.every(row => visible(row) && row.children &&
      [' kind word', ' name', ' line', ' art'].every(end => {
        const list = row.children!.filter(e => e.name.endsWith(end));
        return list.length === 1 && visible(list[0]!) && (end !== ' art' || !!list[0]!.picture);
      }))) return null;
  const face = bindGeneratedFace(fresh, source, state, ui)[index];
  if (!face || face.row !== anchors[index]) return null;
  const hosts = anchors.flatMap(r => r.children!.filter(e => e.name.startsWith('badge ')));
  const out: LayoutElement[] = [];
  let y = 0;
  for (const el of face.tags) {
    const tag = tier(el, hosts, file, width, y);
    if (!tag?.box || y + tag.box[3] > height) return null;
    out.push(tag);
    y += tag.box[3] + Math.max(rule.rows_clear_pt, picks.step_min_pt);
  }
  return out;
}
