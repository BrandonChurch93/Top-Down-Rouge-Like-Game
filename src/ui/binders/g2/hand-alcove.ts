// 037:4–5. A detached alternative to binding the hand when a tool is being read.
// Bind the current moment, never a cached hand (its cards, payout and charges may
// already have changed). Null means no placement proved, not a playable layout.
import type { State } from '../../../sim/contract/index';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import { bound } from '../../bound';
import { compose, type ComposeOptions } from '../../compose';
import { runScreen } from '../../flow';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { needOf, saidBy, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { inkAir, kitInset } from '../../sheet-inset';
import { blockRect, unitsPerPt, type Rect, type WindowLayout } from '../../window-rule';
import { REASON } from '../hand-detail';
import { handCards } from '../hand-parts';

interface Reading {
  state: State | null;
  ui: RunUiFacts;
  layout: WindowLayout;
  options: ComposeOptions;
  sibling: (moment: string) => LayoutFile | null;
  view?: unknown;
  flashing?: string;
}

const right = (b: Rect) => b.x + b.width;
const foot = (b: Rect) => b.y + b.height;
const visible = (e: LayoutElement) => !e.hidden && e.opacity !== 0;
const valid = (r: Rect) => [r.x, r.y, right(r), foot(r)].every(Number.isFinite) && r.width > 0 && r.height > 0;

// In the hand's own units, including things outside the parent's box (ribbons,
// key caps, count and payout). A well without its own box shares its host's.
function pieces(e: LayoutElement, left = 0, top = 0): Rect[] {
  if (!visible(e)) return [];
  const [x, y, width, height] = e.box ?? [];
  const at = left + (x ?? 0), down = top + (y ?? 0);
  const own = width && height ? [{ x: at, y: down, width, height }] : [];
  return [...own, ...(e.children ?? []).flatMap(k => pieces(k, at, down))];
}

// Rebreak the localized lines at their bound size. Keep the kit inset to
// capitals and baseline, as for the card sheet. A supply hand can use its
// name for the caption: its own leading is the compact alternative, not a
// reduction of its type size. No word may need the painter's fit correction.
function setLines(file: LayoutFile, panel: LayoutElement, available: number, gap: number, leading?: number) {
  const inset = kitInset(panel, file);
  const kids = panel.children!;
  const full = kids.map(k => wordWidth(k, file));
  if (full.some(w => w === null || !(w > 0))) return null;
  const room = Math.min(available - 2 * inset, Math.max(...full.map(w => w!)) + gap);
  if (!(room > 0)) return null;
  const children: LayoutElement[] = [];
  let y = 0;
  for (const kid of kids) {
    const line = { ...kid, box: [inset, y, room, 0] };
    if (leading !== undefined) line.line_height = leading;
    const need = needOf(line, file);
    if (!need || need.lines > 2 || !(need.height > 0)) return null;
    line.lines = need.lines;
    line.box[3] = need.height;
    const text = saidBy(line);
    const rows = linesTold(line, file, text) ?? [text];
    const letters = (s: string) => s.replace(/[\s\u2060]/g, '');
    if (rows.length !== need.lines || letters(rows.join(' ')) !== letters(text)
      || rows.some(r => (wordWidth(line, file, r) ?? Infinity) > room)) return null;
    children.push(line);
    y += need.height + gap;
  }
  const above = Math.max(0, inset - inkAir(children[0]!, file).over);
  const below = Math.max(0, inset - inkAir(children[children.length - 1]!, file).under);
  for (const child of children) child.box![1] = child.box![1]! + above;
  return { width: room + 2 * inset, height: above + y - gap + below, children };
}

export function handAlcove({ state, ui, layout, options, sibling, view, flashing }: Reading): LayoutFile | null {
  if (!state || layout.family !== 'computer' || !options.overScene || !(options.deviceScale > 0)
    || ui.controllerLost || state.run.pause || state.run.end
    || (ui.handMoment && (ui.handMoment.name !== 'rest' || ui.handMoment.before !== null))) return null;
  const hand = state.run.overlay;
  const demand = ui.handDetail ?? ui.handFocus;
  if (hand?.kind !== 'hand' || hand.banishAsk !== null || !demand || !('tool' in demand)
    || (ui.handDetail && state.run.gateTick < hand.inputFrom)
    || (ui.handFocus && (!('tool' in ui.handFocus) || ui.handFocus.tool !== demand.tool))) return null;
  const { id, moment } = runScreen(state, ui);
  if (id !== 'level_up' || !moment) return null;
  const source = sibling(moment);
  if (!source || source.screen_id !== id || !source.screen.endsWith(', ' + moment)
    || source.shape !== layout.family || source.text_scale !== 1) return null;
  const order = inputs.tools.order;
  const hosts = source.elements.filter(e => e.kind === 'tool');
  if (hosts.length !== order.length || order.some(k => !hosts.some(e => e.name === 'tool ' + k && e.box))
    || !handCards(source.elements).length || source.elements.some(e => e.name.startsWith('detail tool '))) return null;
  const file = bound(id, source, state, ui, true, sibling, view, flashing);
  const all = file.elements;
  const cards = handCards(all);
  if (!cards.length || cards.length !== hand.cards.length || cards.some((e, i) => {
    const card = hand.cards[i]!;
    return !e.box || e.name !== 'card ' + (card.item ?? card.kind);
  })) return null;
  const tools = all.filter(e => visible(e) && e.kind === 'tool' && e.box).sort((a, b) => a.box![0]! - b.box![0]!);
  const index = tools.findIndex(e => e.name === demand.tool);
  if (index < 0 || tools.length !== order.length || tools.some((e, i) => e.name !== 'tool ' + order[i])) return null;
  const tool = order[index] as keyof ToolTold;
  const why = REASON[toolTold(state, hand)[tool]](tool);
  const keys = ['run.card.help_' + tool, ...(why ? [why] : [])];
  const panels = all.filter(e => visible(e) && e.part === 'tooltip');
  const panel = panels[0];
  if (panels.length !== 1 || !panel || panel.role !== 'read' || panel.name !== 'detail ' + demand.tool
    || panel.children?.length !== keys.length || panel.children.some((k, i) =>
      !visible(k) || !k.size || k.text_key !== keys[i] || saidBy(k) !== options.words(keys[i]!))) return null;

  const { safe, pxPerUnit: scale } = layout;
  if (!valid(safe) || !(scale > 0) || !Number.isFinite(scale)) return null;
  const origin = blockRect(layout, { x: 0, y: 0, width: 0, height: 0 });
  const local = (r: Rect): Rect => ({
    x: (r.x - origin.x) / scale, y: (r.y - origin.y) / scale, width: r.width / scale, height: r.height / scale,
  });
  const page = local(safe);
  const dim = all.findIndex(e => visible(e) && e.dim === 'play');
  if (dim < 0) return null;
  const surface = pieces(all[dim]!)[0];
  if (!surface || !valid(surface)) return null;
  const gap = unitsPerPt(file.shape) * inputs.rule.rows_clear_pt;
  const controls = compose(file, layout, options).controls;
  const row = controls.filter(c => order.some(k => c.id === 'run.card.tool_' + k));
  if (row.length !== order.length || tools.some(t => !row.some(c => c.name === t.name))) return null;
  const hulls = (c: typeof controls[number]) => [c.hit, c.drawn, ...c.over.map(o => o.rect)].map(local);
  const rail = [...row.flatMap(hulls), ...tools.flatMap(t => pieces(t))];
  const other = [
    ...controls.filter(c => !row.includes(c)).flatMap(hulls),
    ...all.slice(dim + 1).filter(e => e !== panel && !tools.includes(e)).flatMap(e => pieces(e)),
  ];
  const first = Math.max(page.y, surface.y, ...other.map(foot)) + gap;
  const last = Math.min(foot(page), foot(surface)) - gap;
  const middle = (Math.min(...rail.map(r => r.y)) + Math.max(...rail.map(foot))) / 2;
  // Half a target beyond the entire rail, including overhanging badges.
  const clear = Math.max(...row.map(c => local(c.drawn).width)) / 2;
  const left = { start: Math.max(page.x, surface.x) + gap, end: Math.min(...rail.map(r => r.x)) - clear };
  const rightBay = { start: Math.max(...rail.map(right)) + clear, end: Math.min(right(page), right(surface)) - gap };
  const bays = index < tools.length / 2 ? [left, rightBay] : [rightBay, left];
  const name = cards[0]!.children?.find(k => k.name.endsWith(' name') && k.size === panel.children![0]!.size);
  const settings = name?.line_height === undefined ? [undefined] : [undefined, name.line_height];
  for (const leading of settings) for (const bay of bays) {
    const laid = setLines(file, panel, bay.end - bay.start, gap, leading);
    if (!laid || !(laid.height <= last - first)) continue;
    const x = bay === left ? bay.end - laid.width : bay.start;
    const y = Math.max(first, Math.min(middle - laid.height / 2, last - laid.height));
    if (!row.some(c => local(c.drawn).y < y + laid.height && foot(local(c.drawn)) > y)) continue;
    const placed = { ...panel, box: [x, y, laid.width, laid.height], children: laid.children };
    return { ...file, elements: all.map(e => e === panel ? placed : e) };
  }
  return null;
}
