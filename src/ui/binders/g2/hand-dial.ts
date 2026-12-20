// 037:5, 038:3, 057. A detached band, NOT an in-place repair of a hand.
// Bind on fresh generated elements after the lesson, before handParts. The
// group solver must allocate the full height and move all four parents by
// the same amount. Neither the sample y nor a local lift pays for a cap.
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../../sim/cards/index';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { designBox, type WindowLayout } from '../../window-rule';
import { keysOn, promptsOn } from '../remap_keys';
import { bindQuotedTools, type HandToolInput } from './hand-quote';

type Tool = keyof ToolTold;
type Labels = Partial<Record<Tool, string>>;
const order = inputs.tools.order as Tool[];
const t = inputs.tools, row = inputs.families.sideways_phone;
const { offset, gold_w, dark_w } = styles.focus_ring;
const focus = offset + gold_w + dark_w;
const d = row.tool_pt, r = d / 2, badge = t.count_pt, rise = t.count_rise_pt;
const step = d + row.tool_gap_pt, side = d * t.icon_share;
const across = Math.sqrt(r ** 2 - (r + rise - badge / 2) ** 2);
const dx = Number((r + across - badge / 2).toFixed(1));
const rimFoot = rise + d, capTop = rimFoot - t.cap_overlap_pt;
const capHeight = t.cap_overlap_pt + t.cap_drop_pt;
const figure = { size: t.figure_pt, scales: false };

// Do not infer a controller's hardware marks from string lengths. The caller
// lends the already resolved family's genuine Remap keys template.
function padParts(file: LayoutFile, family: string) {
  if (file.screen_id !== 'remap_keys' || promptsOn(file.elements) !== family) return null;
  const parts = new Map<string, string>();
  // The two fixed buttons occur in the legend, not the remappable slots.
  const slots = new Set(Object.values(keysOn(file.elements)).flat());
  const pending = file.elements.slice();
  while (pending.length) {
    const el = pending.pop()!;
    if (el.children) pending.push(...el.children);
    if (!el.text || !slots.has(el.text) || !el.part || !/^(cap\.|key\.wide$)/.test(el.part)) continue;
    if (el.style !== 'small_bold' || (parts.has(el.text) && parts.get(el.text) !== el.part)) return null;
    parts.set(el.text, el.part);
  }
  return parts;
}

function capFor(file: LayoutFile, tool: Tool, text: string, parts?: Map<string, string>) {
  const part = parts ? parts.get(text) : text.length > 1 ? 'key.wide' : 'key.square';
  if (!part) return null;
  const el: LayoutElement = { name: 'tool ' + tool + ' cap ' + text, part, text,
    style: 'small_bold', ...figure };
  const measured = wordWidth(el, file);
  if (measured === null || !Number.isFinite(measured) || measured <= 0) return null;
  const square = part === 'key.square' || part === 'cap.round' || part === 'cap.small';
  const width = square ? capHeight : Math.max(capHeight, measured + 2 * t.cap_overlap_pt);
  if (width < measured) return null;
  return { el, width };
}

function hosts(elements: LayoutElement[], cancel?: Tool) {
  const all = elements.filter(e => e.kind === 'tool' || e.name.startsWith('tool '));
  const origin = (row.window_pt[0]! - d - step * (order.length - 1)) / 2;
  const y = all[0]?.box?.[1];
  if (y === undefined || !Number.isFinite(y)) return false;
  let at = 0;
  function match(name: string, box: number[], tool: boolean) {
    const e = all[at++];
    return e?.name === name && e.pin === 'bottom' && !e.hidden && !e.children
      && (e.opacity ?? 1) > 0 && (tool ? e.kind === 'tool' && e.role === 'secondary' : !e.kind)
      && e.box?.length === box.length && box.every((v, i) => v === e.box![i]);
  }
  for (const [i, tool] of order.entries()) {
    const name = 'tool ' + tool, x = origin + i * step;
    if (!match(name, [x, y, d, d], true)) return false;
    if (tool === cancel) continue;
    const skip = tool === 'skip';
    if (!match(name + (skip ? ' xp' : ' count'),
      [x + (skip ? r - step / 2 : dx), y - rise, skip ? step : badge, badge], false)) return false;
  }
  return at === all.length;
}

// Geometry only: usable by a layout generator even for samples which cannot
// be dealt. Requires ready width tables. No charges, quotes or playable state.
export function measureHandDial(file: LayoutFile, layout: WindowLayout, labels: Labels,
  pad?: { family: string; template: LayoutFile }) {
  if (file.shape !== 'sideways_phone' || layout.family !== file.shape || file.screen_id !== 'level_up'
      || ![1, 1.25, 1.5].includes(file.text_scale) || !Number.isFinite(layout.scale) || layout.scale < 1
      || !(layout.pxPerUnit > 0) || !Number.isFinite(layout.pxPerUnit)) return null;
  const cancel = file.screen === 'Level-up cards, hand_pick_hold' ? 'hold'
    : file.screen === 'Level-up cards, hand_pick_banish' ? 'banish' : undefined;
  if (!Array.isArray(file.elements) || !hosts(file.elements, cancel)
      || Object.keys(labels).some(k => !order.includes(k as Tool))) return null;
  const parts = pad && padParts(pad.template, pad.family);
  if (parts === null) return null;
  const caps = new Map<Tool, LayoutElement>();
  // Centre each control on its rim. Include the off-centre badge, the full
  // payout and the widest cap. The original gap now separates the controls,
  // not just the rims. Even two outer focus strokes must have air between.
  let width = Math.max(d, step, 2 * (dx + badge - r), inputs.floors.finger_pt);
  for (const tool of order) {
    const text = labels[tool];
    if (text === undefined) continue;
    const cap = capFor(file, tool, text, parts);
    if (!cap) return null;
    width = Math.max(width, cap.width);
    caps.set(tool, { ...cap.el, box: [-cap.width / 2, capTop, cap.width, capHeight] });
  }
  width = Math.ceil(width);
  const pitch = width + row.tool_gap_pt;
  const span = pitch * (order.length - 1) + width;
  const height = rimFoot + (caps.size ? t.cap_drop_pt : 0);
  if (pitch - width <= 2 * focus || !(span + 2 * focus <= layout.safe.width / layout.pxPerUnit)
      || !(height + 2 * focus <= layout.safe.height / layout.pxPerUnit)) return null;
  const design = designBox(layout.family);
  const left = design.x + (design.width - span) / 2;
  // Bottom-pinned local coordinates; zero of this band is the outer stroke.
  const top = design.y + design.height - layout.safe.height / layout.pxPerUnit + focus;
  const bottom = top + height;
  const outer = { left: left - focus, right: left + span + focus, top: top - focus, bottom: bottom + focus };
  return { left, top, bottom, height, width, span, pitch, focus, outer, caps };
}

type Band = NonNullable<ReturnType<typeof measureHandDial>>;
type Quoted = ReturnType<typeof bindQuotedTools>;
type Dial = { result: Extract<Quoted, { status: 'bound' }>; columns: LayoutElement[]; band: Band }
  | { result: Extract<Quoted, { status: 'unresolved' }>; columns: LayoutElement[]; band: null };

/** The quote stage deliberately leaves the sample intact on cap-space. Only
 * that case is priced here; use the same open hand and C5 inputs as the
 * quote, never a sample count, made-up touch event or cleared binding. */
export function planHandDial(elements: LayoutElement[], file: LayoutFile | null, state: State,
  ui: RunUiFacts, input: HandToolInput | null, layout: WindowLayout, template?: LayoutFile): Dial {
  const invalid: Dial = { result: { status: 'unresolved', reason: 'layout' }, columns: [], band: null };
  if (!file || file.elements === elements || !Array.isArray(file.elements)) return invalid;
  const fresh = structuredClone(elements);
  const quote = bindQuotedTools(fresh, file, state, ui, input);
  if (quote.status === 'unresolved' && quote.reason !== 'cap-space') {
    return { result: quote, columns: [], band: null };
  }
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand' || !hosts(elements, ui.handMode === 'pick' ? undefined : ui.handMode)) return invalid;
  const labels: Labels = quote.status === 'bound' ? {} : quote.labels;
  if (input?.lastDevice === 'keys' && Object.values(labels).some(cap => input.capCode(cap) === 'Escape')) {
    return { result: { status: 'unresolved', reason: 'bindings' }, columns: [], band: null };
  }
  const family = input?.lastDevice === 'pad' ? input.bindings.prompts : undefined;
  if (family && !template && quote.status !== 'bound') return invalid;
  const band = measureHandDial(file, layout, labels, family && template ? { family, template } : undefined);
  if (!band) return invalid;
  const told = quote.status === 'bound' ? quote.told : toolTold(state, hand);
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const columns: LayoutElement[] = [];
  const centre = band.width / 2;
  for (const [i, tool] of order.entries()) {
    const name = 'tool ' + tool, skip = tool === 'skip';
    const cancel = ui.handMode === tool;
    const off = ui.handMode === 'pick' ? told[tool] !== 'ready' : !cancel;
    const iron = skip || off;
    const rim = iron ? 'iron' : cancel ? 'lit' : 'gold';
    const value: LayoutElement = skip ? {
      name: name + ' xp', part: 'badge.count.wide', style: 'number_gold', text_key: 'run.card.tool_skip_xp',
      vars: { xp }, box: [centre - step / 2, 0, step, badge], ...figure,
    } : {
      name: name + ' count', part: 'badge.count', style: 'number', text: String(state.charges[tool]),
      box: [centre - r + dx, 0, badge, badge], ...figure,
    };
    if (!skip && (!Number.isSafeInteger(state.charges[tool]) || state.charges[tool] < 0)) return invalid;
    const measured = wordWidth(value, file);
    if (!(measured !== null && measured > 0 && measured <= value.box![2]!)) return invalid;
    const children: LayoutElement[] = [
      { name: name + ' rim', part: 'button.round.' + rim, box: [centre - r, rise, d, d] },
      { name: name + ' icon', icon: 'icon.tool.' + tool + (iron ? '.light' : ''), icon_h: side,
        box: [centre - side / 2, (badge + capTop - side) / 2, side, side] },
      value,
    ];
    const cap = band.caps.get(tool);
    if (cap) children.push({ ...cap, box: [centre + cap.box![0]!, ...cap.box!.slice(1)] });
    columns.push({
      name, role: 'secondary', kind: 'tool', pin: 'bottom', children,
      box: [band.left + band.pitch * i, band.top, band.width, band.height],
      ...(off ? { off: true } : cancel ? { state: tool === 'hold' ? 'selected' : 'armed' } : {}),
    });
  }
  return { result: { status: 'bound', told }, columns, band };
}
