// Private standing-face study, 037:4 and 038:3. Only the generated standard
// lesson lane at the first Text size. Not a press handler or a screen route.
import { settingNumber } from '../../../data/index';
import { itemCard } from '../../../sim/cards/hand';
import { RELIC_IDS, WEAPON_IDS } from '../../../sim/cards/pool';
import type { State } from '../../../sim/contract/types';
import { iconWidth } from '../../beside';
import { iconPart } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { COMMITTED, frameIn } from '../../kit-register';
import standard from '../../laid/level_up/hand_standard_sideways_phone.json';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { lineMeasure, saidBy } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { hasWords } from '../../words';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedLesson } from './hand-lesson';

const { picks: p, floors, well, families: { sideways_phone: phone } } = inputs;
const [width, height] = phone.card_pt;
const pad = p.card_pad_pt, inner = width - 2 * pad, air = p.step_min_pt;
const up = (v: number) => Math.ceil(v * 10 - 1e-6) / 10;
type Face = ReturnType<typeof bindGeneratedFace>[number];

function ink(el: LayoutElement, file: LayoutFile) {
  const measure = lineMeasure(el.style, undefined, el.tracking_em);
  const size = sizeAt(el, file);
  const text = saidBy(el);
  if (!measure || !text || !(size >= floors.text_pt) || (el.text_key && !hasWords(el.text_key))) return null;
  return { text, size, wide: (s: string) => measure(s, size) };
}

// Ask the same breaker as compose, first with the entire allowance and then
// with the actual height. No override of the text or the measured breaks.
function block(el: LayoutElement, file: LayoutFile, x: number, y: number, room: number) {
  const read = ink(el, file);
  if (!read || !el.line_height) return null;
  const pitch = read.size * el.line_height;
  el.lines = phone.line_lines;
  el.break = 'sentence';
  el.box = [x, y, room, up(pitch * el.lines)];
  const lines = linesTold(el, file, read.text);
  if (!lines?.length || lines.length > el.lines || lines.some(l => !(read.wide(l) <= room)) ||
      lines.join(' ').replace(/\s/g, ' ') !== read.text.replace(/\s/g, ' ')) return null;
  el.lines = lines.length;
  el.box[3] = up(pitch * lines.length);
  const final = linesTold(el, file, read.text) ?? [read.text];
  if (lines.length !== final.length || lines.some((s, i) => s !== final[i])) return null;
  return { foot: y + el.box[3], wrapped: lines.length > 1 };
}

function badges(tags: LayoutElement[], file: LayoutFile, y: number, left: number, room: number) {
  let span = 0;
  for (const tag of tags) {
    const read = ink(tag, file);
    if (!read || read.size > 2 * p.tag_rise_pt) return false;
    const taken = tag.icon ? iconWidth(COMMITTED, { part: iconPart(tag.icon), pt: 1 }, tag.icon_h!) + tag.gap! : 0;
    const w = up(read.wide(read.text) + taken + 2 * p.tag_pad_pt);
    if (span) span += p.tag_gap_pt;
    tag.box = [span, y, w, 2 * p.tag_rise_pt];
    span += w;
  }
  if (!(span <= room)) return false;
  for (const tag of tags) tag.box![0] += left + (room - span) / 2;
  return true;
}

function stand(face: Face, file: LayoutFile): boolean {
  const { row, tags, kind, evo, partners, title, art, pips, effect, mount } = face;
  const frame = row.part && frameIn(COMMITTED, row.part, row.slice_pt);
  if (!frame || row.box?.[2] !== width || row.box[3] !== height || !evo || !partners.length ||
      !pips[face.facts.card.rank - 1] || !badges(tags, file, -p.tag_rise_pt, pad, inner)) return false;
  const label = ink(kind, file);
  if (!label || label.wide(label.text) > inner) return false;
  const start = Math.max(frame.band + air, p.tag_rise_pt + air);
  kind.box = [pad, start, inner, label.size];
  const top = start + label.size + air;
  const host = row.children?.find(k => k.part === 'well.art');
  if (!host?.box || !art.box) return false;
  const rim = art.box[0] - host.box[0], side = well.min_pt;
  if (!(rim > 0 && 2 * rim < side)) return false;
  const backing = { ...host, name: art.name + ' well', box: [pad, top, side, side] };
  art.box = [pad + rim, top + rim, side - 2 * rim, side - 2 * rim];

  // The well and marked partners start above the first letter of the
  // name. Only the empty space beside the well is spent a second time.
  const gap = p.partner_gap_pt, icon = p.partner_pt;
  const left = pad + side + gap, room = inner - side - gap;
  const reserved = partners.length * (gap + icon);
  evo.part = 'pill.dark.plain';
  if (!badges([evo], file, top + icon / 2 - p.tag_rise_pt, left, room - reserved)) return false;
  let x = evo.box![0] + evo.box![2] + gap;
  for (const partner of partners) {
    partner.box = [x, top, icon, icon];
    x += icon + gap;
  }
  const name = block(title, file, left, top + icon + air, room);
  const pitch = p.pip_pt + p.pip_gap_pt, span = pitch * pips.length - p.pip_gap_pt;
  if (!name || span > room) return false;
  const rankY = name.foot + (name.wrapped ? gap : air);
  pips.forEach((pip, i) => { pip.box = [pitch * i, 0, p.pip_pt, p.pip_pt]; });
  const rank = { name: face.facts.card.item + ' rank', box: [left + (room - span) / 2, rankY, span, p.pip_pt], children: pips };
  const body = mount ? [effect, mount.gains, mount.benefit] : [effect];
  let y = Math.max(top + side, rankY + p.pip_pt) + air;
  for (const word of body) {
    const line = block(word, file, pad, y, inner);
    if (!line || line.foot + frame.band + air + (line.wrapped ? gap : 0) > height) return false;
    y = line.foot + (line.wrapped ? p.tag_pad_pt : air);
  }
  row.children = [...tags, kind, backing, art, evo, ...partners, title, rank, ...body];
  return true;
}

/** After bindGeneratedLesson, before handParts. A detached result or no
 * candidate at all. Never reapply sparse child deltas to this result. */
export function standingLedge(elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts): LayoutElement[] | null {
  try {
    const hand = state.run.overlay, frame = ui.handMoment;
    if (hand?.kind !== 'hand' || hand.banishAsk !== null || hand.handNo !== state.xp.handsShown ||
        state.run.end !== null || state.run.pause !== null || state.run.frozen || ui.controllerLost ||
        ui.handMode !== 'pick' || frame?.name !== 'rest' || frame.before !== null ||
        frame.chosen !== null || frame.by !== null || frame.parts.cards.length !== hand.cards.length ||
        hand.cards.length !== settingNumber('hand_size') || new Set(hand.cards.map(c => c.item)).size !== hand.cards.length) return null;
    const screen = runScreen(state, ui);
    if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment ||
        JSON.stringify(file) !== JSON.stringify(standard)) return null;
    for (const c of hand.cards) {
      if (!c.item || !(WEAPON_IDS.includes(c.item) || RELIC_IDS.includes(c.item))) return null;
      const next = itemCard(state, c.item, c.held, c.guaranteed);
      if (c.kind !== next.kind || c.rank !== next.rank || c.isNew !== next.isNew) return null;
    }
    const fresh = structuredClone(file.elements);
    if (!bindGeneratedLesson(fresh, file, state, ui).length || JSON.stringify(fresh) !== JSON.stringify(elements)) return null;
    const faces = bindGeneratedFace(fresh, file, state, ui);
    return faces.length === hand.cards.length && faces.every(face => stand(face, file)) ? fresh : null;
  } catch {
    // A malformed offer or unavailable host must not expose a sample card.
    return null;
  }
}
