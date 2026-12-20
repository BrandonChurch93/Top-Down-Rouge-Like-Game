// 037:5, 038:3, 057. A direct stage, never the carried rail's binder.
// Run after bindGeneratedLesson, before handParts. An unresolved row must not
// be composed as if it were bound. Leave the entire sample untouched in that case.
import { toolTold } from '../../../sim/cards/told';
import type { ToolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { laysNew } from '../hand-parts';
import type { Keys } from '../remap_keys';

type Tool = keyof ToolTold;
const order: readonly Tool[] = ['reroll', 'hold', 'banish', 'skip'];
const row = inputs.families.sideways_phone;
const t = inputs.tools;

// Explicit last physical input, not the window family or lesson device.
// The caller supplies ownKeys() or ownButtons(bindings.prompts). Controller
// overrides are the family-resolved core.bindings().controller, not saved labels.
type Caps =
  | { by: 'finger' }
  | { by: 'keys'; defaults: Keys }
  | { by: 'pad'; defaults: Keys; controller?: Keys };
type Facts = {
  /** Quote for this open hand from the existing Skip rule, never from sample vars. */
  skipXp: number;
  caps: Caps;
};
type Result =
  | { status: 'bound'; told: ToolTold }
  | { status: 'unresolved'; reason: 'layout' | 'hand' | 'before' | 'quote' | 'bindings' }
  | { status: 'unresolved'; reason: 'cap-space'; by: 'keys' | 'pad';
      labels: Partial<Record<Tool, string>>; drop: number; overlap: number };

function capSpace(caps: Caps, ui: RunUiFacts): Result | null {
  if (caps.by === 'finger') return null;
  const bound = caps.by === 'keys' ? ui.toolKeys : caps.controller;
  const labels: Partial<Record<Tool, string>> = {};
  for (const tool of order) {
    const slots = bound?.[tool] ?? caps.defaults[tool];
    if (!slots) return { status: 'unresolved', reason: 'bindings' };
    const label = slots.find(key => key !== null);
    if (label !== undefined) labels[tool] = label;
  }
  // Null slots release space. Even one real key needs the whole group's
  // capped layout: 038 measures to the cap's foot, not the rim. No local lift.
  return Object.keys(labels).length === 0 ? null : {
    status: 'unresolved', reason: 'cap-space', by: caps.by, labels,
    drop: t.cap_drop_pt, overlap: t.cap_overlap_pt,
  };
}

const boxOf = (el?: LayoutElement): el is LayoutElement & { box: [number, number, number, number] } =>
  el?.pin === 'bottom' && !el.hidden && el.box?.length === 4 && el.box.every(Number.isFinite)
  && el.box[2] > 0 && el.box[3] > 0;

// The six pick files have a pick hint instead of a lesson lane. Their
// carried twins share the screen name but not the hint or the horizontal
// geometry. Read the original file here: a lesson can move the cloned cards.
function generated(file: LayoutFile, mode: RunUiFacts['handMode']): boolean {
  if (file.screen_id !== 'level_up' || file.shape !== 'sideways_phone'
    || ![1, 1.25, 1.5].includes(file.text_scale)) return false;
  const prefix = 'Level-up cards, hand_';
  const ordinary = ['standard', 'held_card', 'tools_used_up', 'fallback_only',
    'short_one_item_heal_gold', 'short_two_items_heal'];
  const cards = file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  const hints = file.elements.filter(e => e.name === 'hint');
  const hint = hints[0];
  if (hints.length !== 1 || !hint?.box || hint.box.length !== 4 || !hint.box.every(Number.isFinite)
    || hint.box[2] <= 0 || hint.box[3] <= 0) return false;
  if (mode === 'pick') {
    const lane = (file as LayoutFile & { lessonLane?: { y: number; h: number; children: unknown[] } }).lessonLane;
    if (!ordinary.some(name => file.screen === prefix + name) || hint.text_key !== 'run.card.hint_read_all'
      || !lane || !Number.isFinite(lane.y) || !Number.isFinite(lane.h) || lane.h <= 0
      || !Array.isArray(lane.children) || lane.children.length !== cards.length) return false;
  } else if (file.screen !== prefix + 'pick_' + mode || hint.text_key !== 'run.card.pick_' + mode
    || 'lessonLane' in file) return false;

  const centre = row.window_pt[0] / 2;
  const left = (i: number, count: number, width: number, gap: number) =>
    centre - width / 2 + (i - (count - 1) / 2) * (width + gap);
  const tools = file.elements.filter(e => e.kind === 'tool');
  const top = tools[0]?.box?.[1];
  if (top === undefined || tools.length !== order.length || !tools.every((e, i) =>
    boxOf(e) && e.name === 'tool ' + order[i] && e.role === 'secondary'
      && e.box[0] === left(i, order.length, row.tool_pt, row.tool_gap_pt)
      && e.box[1] === top && e.box[2] === row.tool_pt && e.box[3] === row.tool_pt)) return false;
  const width = row.card_pt[0], below = hint.box[1] + hint.box[3];
  return cards.length === (file.screen === prefix + 'fallback_only' ? 2 : 3)
    && cards.every(({ pin, box }, i) => pin === 'centre' && box?.length === 4 && box.every(Number.isFinite)
      && box[0] === left(i, cards.length, width, row.card_gap_pt) && box[2] === width
      && box[1] > below && box[3] > 0 && box[1] + box[3] < top - t.count_rise_pt);
}

export function bindGeneratedTools(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts, facts: Facts,
): Result {
  const invalid = { status: 'unresolved', reason: 'layout' } as const;
  if (!generated(file, ui.handMode)) return invalid;
  const frame = ui.handMoment;
  // before carries cards but not the prior charges or the prior Skip quote.
  if (frame?.before != null && !laysNew(frame.parts)) return { status: 'unresolved', reason: 'before' };
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') return { status: 'unresolved', reason: 'hand' };
  if (!Number.isSafeInteger(facts.skipXp) || facts.skipXp < 0) return { status: 'unresolved', reason: 'quote' };
  const pending = capSpace(facts.caps, ui);
  if (pending) return pending;

  const tools = elements.filter(e => e.kind === 'tool');
  const marks = elements.filter(e => e.name.startsWith('tool ') && e.kind !== 'tool');
  const first = tools[0], count = marks[0];
  if (tools.length !== order.length || !boxOf(first) || !boxOf(count) || count.name !== 'tool reroll count') return invalid;
  const [left, top, d] = first.box;
  const [cx, y, badge, h] = count.box;
  const rise = top - y, step = d + row.tool_gap_pt;
  if (d !== row.tool_pt || rise !== t.count_rise_pt || badge !== t.count_pt || h !== badge) return invalid;
  const radius = d / 2, side = d * t.icon_share;
  // Use the generator's own rounded count anchor. Only a pick's Cancel
  // lacks a count sibling; its centre belongs on exactly the same rim.
  const offset = cx - left;
  const across = Math.sqrt(radius ** 2 - (radius + rise - badge / 2) ** 2);
  if (cx !== Number((left + radius + across - badge / 2).toFixed(1))) return invalid;
  const figure = { size: t.figure_pt, scales: false };
  const iconTop = (badge + rise + d - t.cap_overlap_pt - side) / 2;
  const told = toolTold(state, hand);
  const replacements = new Map<LayoutElement, LayoutElement>();
  const consumed = new Set<LayoutElement>();
  for (const [i, tool] of order.entries()) {
    const sample = tools[i], name = 'tool ' + tool;
    if (!boxOf(sample) || sample.name !== name || sample.role !== 'secondary' || sample.children) return invalid;
    const [x, rimTop, w, height] = sample.box;
    if (x !== left + i * step || rimTop !== top || w !== d || height !== d) return invalid;
    const skip = tool === 'skip';
    const title = name + (skip ? ' xp' : ' count');
    const mark = marks.find(e => e.name === title);
    const dx = skip ? radius - step / 2 : offset;
    const width = skip ? step : badge;
    if (mark) {
      if (!boxOf(mark) || mark.box[0] !== x + dx || mark.box[1] !== y
        || mark.box[2] !== width || mark.box[3] !== badge) return invalid;
      consumed.add(mark);
    } else if (tool !== ui.handMode || (tool !== 'hold' && tool !== 'banish')) return invalid;

    const cancel = ui.handMode === tool;
    const off = ui.handMode === 'pick' ? told[tool] !== 'ready' : !cancel;
    const iron = skip || off;
    const rim = iron ? 'iron' : cancel ? 'lit' : 'gold';
    const icon = 'icon.tool.' + tool + (iron ? '.light' : '');
    const value: LayoutElement = { name: title, box: [dx, 0, width, badge], ...figure,
      ...(skip
        ? { part: 'badge.count.wide', style: 'number_gold', text_key: 'run.card.tool_skip_xp', vars: { xp: facts.skipXp } }
        : { part: 'badge.count', style: 'number', text: String(state.charges[tool]) }) };
    // Just the parent owns the press, the off fade and the frame's share.
    // controlId reads its original name even while the action means Cancel.
    replacements.set(sample, {
      name, role: 'secondary', kind: 'tool', pin: 'bottom', box: [x, y, d, rise + d],
      ...(off ? { off: true } : cancel ? { state: tool === 'hold' ? 'selected' : 'armed' } : {}),
      children: [
        { name: name + ' rim', part: 'button.round.' + rim, box: [0, rise, d, d] },
        { name: name + ' icon', icon, icon_h: side, box: [radius - side / 2, iconTop, side, side] },
        value,
      ],
    });
  }
  if (consumed.size !== marks.length) return invalid;
  const next = elements.filter(e => !consumed.has(e)).map(e => replacements.get(e) ?? e);
  elements.splice(0, elements.length, ...next);
  return { status: 'bound', told };
}
