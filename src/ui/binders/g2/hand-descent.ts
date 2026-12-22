// 037 / 038 / 044 / 057. Geometry only, for the successor's finger lane.
// Use IN PLACE OF the handParts call on the outgoing half only. Supply the
// old, fully bound elements at rest (including the actual lesson lane, the
// margin debit and the old quoted tool group), not the incoming deal. The
// caller still owns face fit, focus, horizontal pitch and the upper bands.
import type { WindowSpec } from '../../../core/window';
import { settingNumber } from '../../../data/index';
import rules from '../../../data/ui/rules.json';
import { ticksOf } from '../../../sim/contract/ticks';
import type { HandCard } from '../../../sim/contract/types';
import type { HandMomentNow } from '../../hand-moment';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { capsOf } from '../../strip-words';
import { hitRects, layoutWindow, pinnedRect, textScales, touchMin } from '../../window-rule';
import type { Rect } from '../../window-rule';
import { handCards, handParts, handTools, laysNew } from '../hand-parts';

type Result =
  | { ok: true; elements: LayoutElement[]; roomPx: number }
  | { ok: false; reason: 'layout' | 'frame' | 'before' | 'targets' }
  | { ok: false; reason: 'pulse' | 'room'; deficitPx: number };

const card = (el: LayoutElement) => el.role === 'row' && el.name.startsWith('card ');
const same = (a: HandCard, b?: HandCard) => !!b && a.kind === b.kind && a.item === b.item
  && a.rank === b.rank && a.held === b.held && a.guaranteed === b.guaranteed && a.isNew === b.isNew;
const box = (el: LayoutElement): el is LayoutElement & { box: [number, number, number, number] } =>
  el.box?.length === 4 && el.box.every(Number.isFinite) && el.box[2] > 0 && el.box[3] > 0
  && !el.bleed && !el.clip && !el.rotate && !el.well && (el.stroke_w === undefined ||
    (Number.isFinite(el.stroke_w) && el.stroke_w >= 0));
const foot = (r: Rect) => r.y + r.height;
const unit = (v: number) => Number.isFinite(v) && v >= 0 && v <= 1;

// Enclose all four corners, even on a round plate. Include stand-in strokes
// (compose -> paint.shape), the wide XP badge outside its parent and any
// protruding children. Reject unmeasured geometry, never clip it to its host.
function span(el: LayoutElement, rect: Rect, k: number): [number, number] | null {
  if (!box(el)) return null;
  const edge = el.part || el.stroke ? Math.max(1, (el.stroke_w ?? 1) * k) / 2 : 0;
  let top = rect.y - edge, bottom = foot(rect) + edge;
  for (const child of el.children ?? []) {
    if (child.hidden) continue;
    if (!box(child) || child.pin !== undefined) return null;
    const [x, y, width, height] = child.box;
    const extent = span(child, { x: rect.x + x * k, y: rect.y + y * k, width: width * k, height: height * k }, k);
    if (!extent) return null;
    top = Math.min(top, extent[0]);
    bottom = Math.max(bottom, extent[1]);
  }
  return [top, bottom];
}

/** A positive result certifies only the outgoing vertical card/tool seam.
 * The schedule and all the effects, including withdrawal at swap's halfway
 * point, belong to handParts. Never install a partial result on failure. */
export function boundHandDescent(
  file: LayoutFile | null, before: readonly HandCard[], frame: HandMomentNow | null,
  win: WindowSpec, by: 'finger' | 'keys' | 'pad', steady = false,
): Result {
  const layout = { ok: false, reason: 'layout' } as const;
  const invalid = { ok: false, reason: 'frame' } as const;
  const targets = { ok: false, reason: 'targets' } as const;
  if (!file || file.screen_id !== 'level_up' || file.shape !== 'sideways_phone'
      || !file.screen?.startsWith('Level-up cards, hand_') || !textScales().includes(file.text_scale)
      || !Array.isArray(file.elements) || by !== 'finger' || !win.touch
      || ![win.deviceScale, win.width, win.height].every(v => Number.isFinite(v) && v > 0)
      || !Object.values(win.insets).every(v => Number.isFinite(v) && v >= 0)) return layout;
  const lay = layoutWindow(win);
  const k = lay.pxPerUnit;
  if (lay.family !== file.shape || !Number.isFinite(k) || k <= 0) return layout;
  if (!frame || !frame.parts || !frame.stage || !unit(frame.stage.centre)
      || (frame.name !== 'choice' && frame.name !== 'swap')
      || (frame.by !== 'skip' && frame.by !== 'pick') || !frame.before || laysNew(frame.parts)
      || frame.step === null || frame.steps === null || !Number.isInteger(frame.step) || !Number.isInteger(frame.steps)
      || frame.step < 0 || frame.step >= frame.steps
      || frame.parts.swap !== (frame.name === 'choice' ? null : frame.step / frame.steps)
      || (frame.by === 'skip' ? frame.chosen !== null :
        frame.chosen === null || !Number.isInteger(frame.chosen) || frame.chosen < 0 || frame.chosen >= before.length)
      || !unit(frame.parts.tools) || (frame.parts.flight !== null && !unit(frame.parts.flight))) return invalid;
  const words = frame.stage.words;
  if (words !== null && (!unit(words.light) || !unit(words.fall) ||
      !Number.isFinite(words.scale) || words.scale <= 0)) return invalid;
  const prior = frame.before;
  if (!before.length || prior.length !== before.length || !before.every((a, i) => same(a, prior[i]))) {
    return { ok: false, reason: 'before' };
  }
  const rest = file.elements;
  const rows = rest.filter(card);
  const tools = rest.filter(e => e.kind === 'tool');
  const order = inputs.tools.order;
  if (rows.length !== before.length || rows.length < 2 || handCards(rest).length !== rows.length ||
      tools.length !== order.length || handTools(rest).length !== tools.length) return layout;
  const parts = frame.parts;
  if (parts.cards.length !== rows.length || !parts.cards.every((p, i) => p.rise === 1 &&
      unit(p.light) && unit(p.fall) && (p.pulse === null || unit(p.pulse)) &&
      (i === frame.chosen ? p.fall === 0 : p.pulse === null))) return invalid;
  const project = (e: LayoutElement, pin: 'centre' | 'bottom') => {
    if (e.pin !== pin || !box(e)) return null;
    const [x, y, width, height] = e.box;
    return pinnedRect(lay, { x, y, width, height }, pin);
  };
  const drawn: Rect[] = [];
  let ceiling = foot(lay.safe);
  for (const [i, tool] of tools.entries()) {
    const rect = project(tool, 'bottom');
    const children = tool.children;
    if (!rect || tool.hidden || tool.name !== 'tool ' + order[i] || tool.role !== 'secondary'
        || children?.length !== 3 || children.some(c => c.hidden)
        || !children[0]!.part?.startsWith('button.round.') || !children[1]!.icon
        || children[2]!.part !== (order[i] === 'skip' ? 'badge.count.wide' : 'badge.count')) return layout;
    const extent = span(tool, rect, k);
    if (!extent) return layout;
    const bottom = lay.heightPx - lay.insetsPx.bottom;
    if (extent[1] > bottom || foot(rect) > bottom - inputs.rule.inset_plus_pt * win.deviceScale
        + Number.EPSILON * lay.heightPx) return targets;
    ceiling = Math.min(ceiling, extent[0]);
    drawn.push(rect);
  }
  const min = touchMin(lay.family);
  // Reserve the unrestricted hits. A narrower pitch that prevents the
  // targets reaching their floor needs a horizontal decision first.
  for (const hit of hitRects(lay, drawn, win.deviceScale)) {
    if (hit.width + Number.EPSILON * lay.widthPx < min.width * win.deviceScale ||
        hit.height + Number.EPSILON * lay.heightPx < min.height * win.deviceScale) return targets;
    ceiling = Math.min(ceiling, hit.y);
  }
  const limit = Math.floor(ceiling) - rules.tolerance_px;
  const elements = handParts(rest, parts, steady, frame, capsOf);
  let roomPx = Infinity;
  const moving = new Map<LayoutElement, number>();
  for (const [i, row] of rows.entries()) {
    const at = rest.indexOf(row);
    const posed = elements[at]!;
    const restRect = project(row, 'centre');
    if (!restRect || row.hidden || !row.part?.startsWith('card.frame.') || !row.children?.length) return layout;
    const fixed = i === frame.chosen;
    const face = fixed && !posed.hidden ? posed : row;
    const rect = project(face, 'centre');
    if (!rect) return layout;
    const extent = span(face, rect, k);
    if (!extent || extent[0] < lay.safe.y) return layout;
    const left = limit - Math.ceil(extent[1]);
    if (fixed) {
      if (left < 0) return { ok: false, reason: 'pulse', deficitPx: -left };
    } else {
      roomPx = Math.min(roomPx, left);
      if (!posed.hidden && parts.cards[i]!.fall > 0) moving.set(posed, i);
    }
  }
  if (!Number.isFinite(roomPx)) return layout;
  // A barely positive gap need not give even one visible pixel by the
  // last lit step. This is a feasibility check, not a second player.
  const ticks = ticksOf(settingNumber('level_up_choice_fall_s'));
  const last = Math.min(ticks, frame.name === 'swap' ? Math.ceil(frame.steps / 2) : frame.steps) - 1;
  if (last < 1 || ticks <= 0) return invalid;
  const need = Math.ceil(rules.tolerance_px / (last / ticks) ** 3);
  if (roomPx < need) return { ok: false, reason: 'room', deficitPx: need - roomPx };
  if (!moving.size) return { ok: true, elements, roomPx };
  // Cap the AMPLITUDE, not each frame at a common y (which would stop the
  // fall early). H2's distance remains the upper bound, H1 and H3 untouched.
  const bounded = elements.map(el => {
    const i = moving.get(el);
    if (i === undefined) return el;
    const y = rows[i]!.box![1]! + roomPx / k * parts.cards[i]!.fall ** 3;
    if (el.box![1]! <= y) return el;
    return { ...el, box: el.box!.map((v, j) => j === 1 ? y : v) };
  });
  return { ok: true, elements: bounded, roomPx };
}
