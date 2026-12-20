// Carried computer hand only, Screen 15:899,907. This is an alternative
// binding of a fresh file, not a second pass over a previously drawn hand.
// Returning null leaves the consumer with no proof that this lesson fits.
import type { State } from '../../../sim/contract/types';
import { bound } from '../../bound';
import { HAND_STANDARD, runScreen } from '../../flow';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { needOf, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { kitInset } from '../../sheet-inset';
import { designBox, textScales, unitsPerPt } from '../../window-rule';
import { words } from '../../words';
import { firstHandLesson, handRoom } from '../first-hand-lesson';
import { handCards } from '../hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';

type Area = { left: number; right: number; top: number; foot: number };
type Box = [number, number, number, number];
const valid = (b?: number[]): b is Box =>
  b?.length === 4 && b.every(Number.isFinite) && b[2]! > 0 && b[3]! > 0;
const lit = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) > 0;
function pieces(e: LayoutElement, x = 0, y = 0): Area[] {
  if (!lit(e)) return [];
  const [dx, dy, width, height] = e.box ?? [];
  const left = x + (dx ?? 0), top = y + (dy ?? 0);
  const own = e.box ? [{ left, top, right: left + width!, foot: top + height! }] : [];
  return own.concat((e.children ?? []).flatMap(k => pieces(k, left, top)));
}
const separate = (a: Area, b: Area, gap: number) =>
  a.right + gap <= b.left || b.right + gap <= a.left || a.foot + gap <= b.top || b.foot + gap <= a.top;

// Preserve both stud insets and the complete keyed line. The line breaker
// and the painter must agree at its own size; no smaller fallback is allowed.
function fit(model: LayoutElement, file: LayoutFile, room: Area) {
  const plate = structuredClone(model);
  const [left, right, line] = plate.children ?? [];
  if (!valid(plate.box) || plate.role !== 'read' || !left || !right || !line || plate.children?.length !== 3
      || [left, right, line].some(e => e.children?.length || e.role || e.control || e.icon)
      || !valid(left.box) || !valid(right.box) || !valid(line.box)
      || ![plate, left, right, line].every(lit) || left.part !== 'plate.lesson.stud' || right.part !== left.part
      || line.text_key !== CARD_TOOLS || line.text !== undefined || line.depth !== undefined
      || !line.size || !line.scales || !line.style || line.pad !== undefined) return null;
  const [, , original, tall] = plate.box;
  const inset = kitInset(plate, file);
  const width = Math.min(original, room.right - room.left);
  const pad = line.box[0], end = original - line.box[2] - pad;
  if (Math.min(pad, end) < inset || width <= pad + end) return null;
  line.box[2] = width - pad - end;
  const text = words(CARD_TOOLS);
  const need = needOf(line, file, text);
  if (!text || !need) return null;
  line.lines = need.lines;
  const height = Math.max(tall, need.height + inset * 2);
  if (height > room.foot - room.top) return null;
  line.box[3] = height;
  const rows = linesTold(line, file, text);
  if (!rows || rows.length !== need.lines || rows.join(' ').replace(/\s+/g, ' ') !== text
      || rows.some(row => (wordWidth(line, file, row) ?? Infinity) > line.box![2]!)) return null;
  right.box[0] += width - original;
  for (const stud of [left, right]) stud.box![1] = stud.box![1]! + (height - tall) / 2;
  if (left.box[0] + left.box[2] > pad || right.box[0] < width - end) return null;
  plate.box = [room.left, room.top, width, height];
  if (pieces(plate).some(p => p.left < room.left || p.right > room.right
      || p.top < room.top || p.foot > room.foot)) return null;
  return plate;
}

// The caller supplies the held first and second files and the actual 100%
// lesson file for H6. Never consult an account or fabricate a device. Bind
// synchronously from the current state so the row, caps, reason and focus
// cannot be taken from an older frame. Submit with the original source file
// and normal prepareHand, exactly as for any other carried picture.
export function vaultHand(file: LayoutFile, state: State, ui: RunUiFacts,
  first: LayoutFile | null, second: LayoutFile | null, base: LayoutFile | null): LayoutFile | null {
  const h = state.run.overlay;
  const scales = textScales();
  if (!first || !second || !base || file.shape !== 'computer' || file.text_scale !== scales[1]
      || file.screen_id !== HAND_STANDARD.id || 'lessonLane' in file
      || ![first, second, base].every(f => f.shape === file.shape && f.screen_id === 'teach_captions')
      || first.text_scale !== file.text_scale || second.text_scale !== file.text_scale || base.text_scale !== scales[0]
      || !first.screen.endsWith(HAND_MOMENTS.first) || !base.screen.endsWith(HAND_MOMENTS.first)
      || !second.screen.endsWith(HAND_MOMENTS.second) || platesOf(second.elements).length
      || h?.kind !== 'hand' || state.run.end !== null || state.run.frozen || state.run.pause !== null
      || h.banishAsk !== null || ui.controllerLost || ui.handMode !== 'pick' || !ui.lesson || !ui.lessonsSeen
      || ui.handMoment?.name !== 'rest' || ui.handMoment.before !== null || state.run.gateTick < h.inputFrom
      || ui.handMoment.parts.swap !== null || ui.handMoment.parts.cards.length !== h.cards.length
      || !['keys', 'controller'].includes(ui.lesson.device)) return null;
  const screen = runScreen(state, ui);
  const due = firstHandLesson(state, ui);
  if (screen.id !== file.screen_id || (screen.moment !== HAND_STANDARD.moment && screen.moment !== 'hand_held_card')
      || !file.screen.endsWith(', ' + screen.moment) || !due?.keys.includes(CARD_TOOLS)) return null;
  const raw = file.elements.filter(e => e.kind === 'tool');
  if (raw.length !== 4 || new Set(raw.map(e => e.name)).size !== raw.length
      || raw.some(e => !valid(e.box) || !e.part || e.depth) || platesOf(file.elements).length
      || !raw.find(e => e.name === 'tool skip')?.children?.some(e => e.text_key === 'run.card.tool_skip_xp')) return null;
  const models = platesOf(first.elements).filter(p => p.lines.some(k => k.text_key === CARD_TOOLS));
  const model = models[0];
  if (!model || models.length !== 1 || model.lines.length !== 1 || !first.elements.includes(model.plate)
      || platesOf(base.elements).filter(p => p.lines.some(k => k.text_key === FIRST_CARD)).length !== 1) return null;
  const clearance = handRoom(base);
  if (clearance === null || !(clearance > 0)) return null;
  const laid = bound(screen.id, file, state, ui, true);
  const elements = laid.elements.filter(lit);
  const existing = platesOf(elements).flatMap(p => p.lines.filter(lit).map(k => k.text_key));
  const both = due.keys.includes(FIRST_CARD);
  if (both ? existing.length !== 1 || existing[0] !== FIRST_CARD : existing.length !== 0) return null;
  const cards = handCards(elements);
  const tools = elements.filter(e => e.kind === 'tool');
  if (cards.length !== h.cards.length || !cards.length || !cards.every(e => valid(e.box) && elements.includes(e))
      || tools.length !== 4 || !tools.every(e => valid(e.box) && e.children?.some(k => lit(k) && k.part?.startsWith('button.round.')))) return null;
  const faces = cards.flatMap(c => pieces(c)), row = tools.flatMap(t => pieces(t));
  // Same half-button reservation as the carried tool detail. Include the
  // entire payout, charge and remapped legend, not just the round controls.
  const gap = Math.min(...tools.map(t => t.box![2]!)) / 2;
  const page = designBox(file.shape);
  const top = Math.max(Math.min(...row.map(r => r.top)), Math.max(...faces.map(r => r.foot)) + clearance);
  const foot = page.y + page.height - gap;
  const left = Math.max(page.x + gap, Math.min(...cards.map(c => c.box![0]!)));
  const right = Math.min(page.x + page.width - gap, Math.max(...cards.map(c => c.box![0]! + c.box![2]!)));
  const fileGround = elements[0];
  if (!fileGround?.bleed || !fileGround.name.startsWith('the field ')) return null;
  const occupied = elements.filter(e => e !== fileGround && e.dim !== 'play')
    .flatMap(e => pieces(e));
  const air = 2 * unitsPerPt(file.shape);
  for (const room of [
    { left, right: Math.min(...row.map(r => r.left)) - gap, top, foot },
    { left: Math.max(...row.map(r => r.right)) + gap, right, top, foot },
  ]) {
    if (![room.left, room.right, top, foot].every(Number.isFinite)) continue;
    const plate = fit(model.plate, file, room);
    if (!plate || !occupied.every(p => separate(p, room, air))) continue;
    laid.elements.push(plate);
    return laid;
  }
  return null;
}
