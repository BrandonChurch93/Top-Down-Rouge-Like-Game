// 037:5, 038:3, 057. Successor sideways hand only. This solves ONE axis:
// reserve the returned height and focus in the vertical layout before composing.
import { settingNumber } from '../../../data/index';
import rules from '../../../data/ui/rules.json';
import styles from '../../../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../../sim/cards/index';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import { CODE_MARKS } from '../../compose';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { saidBy, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { wordInk } from '../../strip-words';
import { designBox, touchMin, type WindowLayout } from '../../window-rule';
import { bindQuotedTools, type HandToolInput } from './hand-quote';

type Quote = ReturnType<typeof bindQuotedTools>;
type Caps = Extract<Quote, { reason: 'cap-space' }>;
type Tool = keyof ToolTold;
type Result = Exclude<Quote, Caps | { status: 'bound' }>
  | { status: 'unresolved'; reason: 'measure' | 'charges' | 'window' }
  | { status: 'unresolved'; reason: 'width'; required: number; available: number }
  | { status: 'bound'; axis: 'horizontal'; vertical: 'pending'; elements: LayoutElement[]; told: ToolTold;
      pitch: number; minimum: number; left: number; right: number; focus: number;
      top: number; height: number; drop: number; minHitHeight: number };

const family = 'sideways_phone';
const row = inputs.families[family], t = inputs.tools;
const order = t.order as Tool[];
const d = row.tool_pt, radius = d / 2, baseline = d + row.tool_gap_pt;
const badge = t.count_pt, rise = t.count_rise_pt;
const figure = { size: t.figure_pt, scales: false };
const ring = styles.focus_ring;
const gap = rules.shapes[family].gap_min;
const design = designBox(family);
const mid = design.x + design.width / 2;
const isTool = (e: LayoutElement) => e.kind === 'tool' || e.name.startsWith('tool ');

// hand-tools returns cap-space BEFORE replacing or checking the mutable
// hosts. Check those same generated anchors for either path, including the
// missing count sibling of Cancel. No second pass over an already bound tree.
function anchors(elements: readonly LayoutElement[], file: LayoutFile, mode: RunUiFacts['handMode']) {
  const hosts = elements.filter(isTool);
  const original = file.elements.filter(isTool);
  const top = original[0]?.box?.[1];
  if (top === undefined || hosts.length !== original.length) return null;
  const y = top - rise;
  const across = Math.sqrt(radius ** 2 - (radius + rise - badge / 2) ** 2);
  const offset = Number((across - badge / 2).toFixed(1));
  const matches = (e: LayoutElement, name: string, tool: boolean, box: number[]) =>
    e?.name === name && e.pin === 'bottom' && !e.hidden && (e.opacity ?? 1) === 1 && !e.children
    && !e.off && !e.control && (tool ? e.kind === 'tool' && e.role === 'secondary' : !e.kind && !e.role)
    && e.box?.length === box.length && box.every((v, i) => e.box![i] === v);
  for (const list of [original, hosts]) {
    let at = 0;
    for (const [i, id] of order.entries()) {
      const x = mid + (i - (order.length - 1) / 2) * baseline;
      const name = 'tool ' + id;
      if (!matches(list[at++], name, true, [x - radius, top, d, d])) return null;
      if (mode === id) continue;
      const skip = id === 'skip';
      if (!matches(list[at++], name + (skip ? ' xp' : ' count'), false,
          [skip ? x - baseline / 2 : x + offset, y, skip ? baseline : badge, badge])) return null;
    }
    if (at !== list.length) return null;
  }
  return { y, offset };
}

// The numeric badges and the carried key style share the display face.
// Unknown widths are not a licence to shrink. Compose draws two pad marks
// geometrically, not with zero-advance missing glyphs.
function measured(el: LayoutElement, file: LayoutFile): number | null {
  const text = saidBy(el);
  if (text === CODE_MARKS.cross || text === CODE_MARKS.ring) return t.figure_pt;
  const width = wordWidth(el, file);
  const ink = wordInk(text, t.figure_pt, styles.styles.small_bold.weight);
  if (!ink || width === null || !Number.isFinite(width) || width <= 0) return null;
  return width + 2 * Math.max(0, -ink.left, -ink.right);
}

// Cap-space carries real, validated device labels but no bound children.
// Complete that branch directly from C5 and hand-tools' geometry, never
// by quoting again with a fictitious finger or cleared map. The payout
// keeps its original full width; moving the columns need not stretch it.
function capped(elements: readonly LayoutElement[], file: LayoutFile, state: State, mode: RunUiFacts['handMode'],
  caps: Caps, y: number, offset: number) {
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') return null;
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const told = toolTold(state, hand);
  const side = d * t.icon_share;
  const iconTop = (badge + rise + d - caps.overlap - side) / 2;
  const result: LayoutElement[] = [];
  let at = 0;
  for (const e of elements) {
    if (!isTool(e)) { result.push(e); continue; }
    if (e.kind !== 'tool') continue;
    const id = order[at++], name = e.name;
    const cancel = mode === id, skip = id === 'skip';
    const off = mode === 'pick' ? told[id] !== 'ready' : !cancel;
    const iron = skip || off;
    const children: LayoutElement[] = [
      { name: name + ' rim', part: 'button.round.' + (iron ? 'iron' : cancel ? 'lit' : 'gold'), box: [0, rise, d, d] },
      { name: name + ' icon', icon: 'icon.tool.' + id + (iron ? '.light' : ''), icon_h: side,
        box: [radius - side / 2, iconTop, side, side] },
      skip
        ? { name: name + ' xp', part: 'badge.count.wide', style: 'number_gold', ...figure,
            text_key: 'run.card.tool_skip_xp', vars: { xp }, box: [radius - baseline / 2, 0, baseline, badge] }
        : { name: name + ' count', part: 'badge.count', style: 'number', ...figure,
            text: String(state.charges[id]), box: [radius + offset, 0, badge, badge] },
    ];
    const label = caps.labels[id];
    if (label !== undefined) {
      const long = label.length > 1;
      const cap = { name: name + ' cap ' + caps.by, text: label, style: 'small_bold',
        part: long ? 'key.wide' : 'key.square', ...figure };
      const width = measured(cap, file);
      const h = caps.overlap + caps.drop;
      if (width === null || (!long && width > h)) return null;
      const w = long ? width + 2 * caps.overlap : h;
      children.push({ ...cap, box: [radius - w / 2, rise + d - caps.overlap, w, h] });
    }
    result.push({ name, kind: 'tool', role: 'secondary', pin: 'bottom', children,
      box: [e.box![0], y, d, rise + d + caps.drop],
      ...(off ? { off: true } : cancel ? { state: id === 'hold' ? 'selected' : 'armed' } : {}) });
  }
  return { elements: result, told, drop: caps.drop };
}

/**
 * On the fresh lesson-patched list, instead of bindQuotedTools alone, before
 * handParts. Supply the current layout and loaded word widths. Unrelated
 * elements keep their identity. Bottom pins are centred on the safe box.
 * Horizontal bounds in design units include the possible focus; top and
 * height describe the hard group, not a promise of vertical clearance.
 */
export function spaceHandTools(elements: readonly LayoutElement[], file: LayoutFile | null,
  state: State, ui: RunUiFacts, input: HandToolInput | null, layout: WindowLayout): Result {
  if (!file || elements === file.elements || !Array.isArray(file.elements)) return { status: 'unresolved', reason: 'layout' };
  const { scale, pxPerUnit, safe } = layout;
  if (layout.family !== family || ![scale, pxPerUnit, safe.width, layout.widthPx].every(n => Number.isFinite(n) && n > 0)
      || !(safe.x >= 0 && safe.x + safe.width <= layout.widthPx)) return { status: 'unresolved', reason: 'window' };
  const next = [...elements];
  const quote = bindQuotedTools(next, file, state, ui, input);
  if (quote.status === 'unresolved' && quote.reason !== 'cap-space') return quote;
  const a = anchors(elements, file, ui.handMode);
  if (!a) return { status: 'unresolved', reason: 'layout' };
  for (const id of order) if (id !== 'skip' && (!Number.isSafeInteger(state.charges[id]) || state.charges[id] < 0)) {
    return { status: 'unresolved', reason: 'charges' };
  }
  const bound = quote.status === 'bound' ? { elements: next, told: quote.told, drop: 0 }
    : capped(elements, file, state, ui.handMode, quote, a.y, a.offset);
  if (!bound) return { status: 'unresolved', reason: 'measure' };
  const tools = bound.elements.filter(e => e.kind === 'tool');
  const touch = touchMin(family);
  const focus = input?.lastDevice === 'pointer' ? 0 : ring.offset + ring.gold_w + ring.dark_w;
  const spans: { left: number; right: number }[] = [];
  // Enclose each painted tree in its own control. Otherwise an outlying
  // PageDown or Skip plate can intersect its OWN ring. Preserve every child's
  // coordinates relative to the circle, including the asymmetric count.
  for (const tool of tools) {
    let left = radius, right = radius;
    for (const child of tool.children!) {
      const [x, , width] = child.box!;
      if (child.text !== undefined || child.text_key !== undefined) {
        const need = measured(child, file);
        if (need === null || need > width) return { status: 'unresolved', reason: 'measure' };
      }
      left = Math.max(left, radius - x);
      right = Math.max(right, x + width - radius);
    }
    const grow = Math.max(0, touch.width / scale - left - right) / 2;
    spans.push({ left: left + grow, right: right + grow });
  }
  // Exactly one focus may be present. handParts changes tool light only,
  // not position or scale, in both schedules. The adjacent inequalities
  // suffice because the spans are ordered and disjoint. Keep stock pitch
  // when legal, else the first centred pitch with anchors on tenths.
  let minimum = baseline;
  for (let i = 1; i < spans.length; i++) {
    minimum = Math.max(minimum, spans[i - 1].right + spans[i].left + focus + gap);
  }
  const pitch = 2 * Math.ceil(minimum * 10 / 2) / 10;
  const half = pitch * (spans.length - 1) / 2;
  const left = mid - half - spans[0].left - focus;
  const right = mid + half + spans[spans.length - 1].right + focus;
  const required = 2 * Math.max(mid - left, right - mid);
  const available = safe.width / pxPerUnit;
  if (!Number.isFinite(required) || required > available) return { status: 'unresolved', reason: 'width', required, available };
  const height = rise + d + bound.drop;
  for (const [i, tool] of tools.entries()) {
    const span = spans[i];
    tool.box = [mid + (i * 2 - tools.length + 1) * pitch / 2 - span.left, a.y, span.left + span.right, height];
    for (const child of tool.children!) child.box![0] += span.left - radius;
  }
  return { status: 'bound', axis: 'horizontal', vertical: 'pending', ...bound, pitch, minimum, left, right,
    focus, top: a.y, height, minHitHeight: touch.height / scale };
}
