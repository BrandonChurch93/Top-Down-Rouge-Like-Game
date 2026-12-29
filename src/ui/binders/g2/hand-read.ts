// 037:4,5,8. Direct generated stage, after lesson, face binding and handParts.
// The carried handDetail looks for rank/stat patterns these files do not have.
// Share its reason mapping and the rules' doors, not the carried sample boxes.
import styles from '../../../data/ui/styles.json';
import { cardTold, toolTold, type ToolTold } from '../../../sim/cards/told';
import type { HandCard, State } from '../../../sim/contract/types';
import { factsOf } from '../../../sim/weapons/recipes';
import { bodyLines, partnerLine } from '../../card-lines';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { lineMeasure, saidBy } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { designBox } from '../../window-rule';
import { hasWords } from '../../words';
import { REASON } from '../hand-detail';

type Box = [number, number, number, number];
type Field = Pick<LayoutElement, 'text_key' | 'name_id' | 'vars'> & { accent?: boolean };
type Group = Field[];
type Column = { lines: LayoutElement[]; height: number };
type Slot = { x: number; width: number };
export type ReadResult = 'idle' | 'unavailable' | 'widths-pending' | 'nonfit' | 'shown';

const { picks, floors } = inputs;
const clear = inputs.rule.rows_clear_pt;
const pad = picks.tag_pad_pt;
const finger = floors.finger_pt / 2;
const visible = (el: LayoutElement) => !el.hidden && (el.opacity ?? 1) > 0;
const box = (el: LayoutElement): Box | undefined => {
  const b = el.box;
  return b?.length === 4 && b.every(Number.isFinite) && b[2]! > 0 && b[3]! > 0 ? b as Box : undefined;
};
const key = (text_key: string, accent = false): Field => ({ text_key, accent });

function offer(state: State, card: HandCard): Group[] {
  const { item, kind, rank, isNew } = card;
  const title: Field = item === null ? key('run.card.fallback_' + kind + '_name', true) : { name_id: item, accent: true };
  const fields: Group[] = [[title]];
  if (item !== null) {
    fields.push([isNew ? key('run.card.rank_new') :
      { text_key: 'run.card.rank_change', vars: { from: rank - 1, to: rank } }]);
    if (kind === 'weapon') fields.push([key('card.element.' + factsOf(item)!.element.toLowerCase())]);
  }
  for (const line of bodyLines(kind, item, rank, state.meta.level.land, state.build.derived.goldMult, state.gold.collected)) {
    fields.push([{ text_key: line.key, vars: line.vars }]);
  }
  const { mount } = cardTold(state, card);
  // One group: no column break between the stage and what the player gains.
  if (mount) fields.push([
    { text_key: 'card.mutation.stage', vars: { n: mount.stage } },
    key('card.mutation.' + mount.id + '.name', true),
    key('card.mutation.' + mount.id + '.line'),
  ]);
  const partner = partnerLine(kind, item, state.build);
  if (partner) fields.push([{ text_key: partner.key, vars: partner.vars, accent: true }]);
  return fields;
}

// Use the composer's face, growth and actual line breaks. Set the computed
// size once: a one-line field keeps the data's own no-break spaces, even at
// larger Text settings. No fitting down, scrolling, clipping or partial return.
function measure(file: LayoutFile, fields: Field[], width: number, lane = false): Column | null {
  if (!(width > 0)) return null;
  const lines: LayoutElement[] = [];
  let height = 0;
  for (const { accent, ...source } of fields) {
    const style = accent ? 'small_gold' : 'small';
    const size = sizeAt({ size: floors.text_pt, scales: true }, file);
    const line = lane ? 1 : picks.line_height;
    const text: LayoutElement = {
      ...source, name: 'read ' + (source.text_key ?? source.name_id), style, size,
      scales: false, line_height: line, align: 'center', lines: 1, box: [0, height, width, size * line],
    };
    const words = saidBy(text);
    const wide = lineMeasure(style);
    if (!wide || !words || (source.text_key && !hasWords(source.text_key))) return null;
    if (words.split(' ').some(word => wide(word, size) > width)) return null;
    if (wide(words, size) > width) {
      if (lane) return null;
      text.lines = 2; // request the breaker's complete list, not a cap
      const rows = linesTold(text, file, words);
      if (!rows?.length || rows.some(row => wide(row, size) > width)) return null;
      const plain = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\u2060/g, '');
      if (plain(rows.join(' ')) !== plain(words)) return null;
      text.lines = rows.length;
    }
    // capsOnPlates centres wrapped blocks by their ink, moving the entire
    // box down. Leave a kit inset before the next field, inside the fit
    // calculation; a final block already has the wing's bottom inset.
    if ((lines.at(-1)?.lines ?? 0) > 1) height += pad;
    const tall = Math.ceil(size * line * text.lines! * 2) / 2;
    text.box = [0, height, width, tall];
    lines.push(text);
    height += tall;
  }
  return { lines, height };
}

function columns(file: LayoutFile, groups: Group[], slots: Slot[], top: number, bottom: number): LayoutElement[] | null {
  const room = bottom - top - 2 * pad;
  let best: Column[] | undefined;
  let least = Infinity;
  // Try every partition of the ordered fields. The two wings can be
  // disjoint around the middle card. Do not reorder the reading sequence.
  for (let i = 1; i <= groups.length; ++i) {
    if (slots.length === 1 ? i !== groups.length : i === groups.length) continue;
    const trial: Column[] = [];
    for (const [j, slot] of slots.entries()) {
      const part = j === 0 ? groups.slice(0, i) : groups.slice(i);
      const column = measure(file, part.flat(), slot.width - 2 * pad);
      if (!column || column.height > room) break;
      trial.push(column);
    }
    if (trial.length !== slots.length) continue;
    const tall = Math.max(...trial.map(c => c.height));
    if (tall < least) { least = tall; best = trial; }
  }
  if (!best) return null;
  const y = (bottom - top - least) / 2;
  return best.map(({ lines }, i) => {
    const { x, width } = slots[i]!;
    for (const el of lines) {
      el.box![0] = pad;
      el.box![1]! += y;
    }
    return {
      name: 'read wing ' + i, role: 'read', pin: 'centre', fill: styles.icon_colors.dark,
      box: [x, top, width, bottom - top], children: lines,
    };
  });
}

// The real card, including its full touch box, stays in sight. A finger can
// be at either edge: reserve its radius beyond BOTH sides, never just its
// centre. On a two-card supply hand the text needs only the opposite wing.
function wings(cards: LayoutElement[], index: number, target: Box, left: number, right: number): Slot[] {
  const [x, , width] = target;
  const before = { x: left, width: x - finger - left };
  const after = { x: x + width + finger, width: right - x - width - finger };
  if (index > 0 && index < cards.length - 1) return [before, after];
  const free = index === 0 ? after : before;
  if (cards.length === 2) return [free];
  const half = free.width / 2;
  return [{ x: free.x, width: half }, { x: free.x + half, width: half }];
}

/**
 * Use only on the final mutable frame copy, once per lay. No controls, lesson
 * decisions, clock or core state are written. A decline leaves every box alone.
 */
export function bindGeneratedRead(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts,
): ReadResult {
  const what = ui.handDetail ?? ui.handFocus;
  if (!what) return 'idle';
  const hand = state.run.overlay;
  const frame = ui.handMoment;
  if (file.screen_id !== 'level_up' || file.shape !== 'sideways_phone' || hand?.kind !== 'hand' ||
      ui.controllerLost || frame?.name === 'choice' || frame?.name === 'swap' || frame?.before != null) return 'unavailable';
  const cards = elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  const tools = elements.filter(e => e.kind === 'tool');
  const shade = elements.find(e => e.name === 'hint shade' && visible(e));
  const hint = elements.find(e => e.name === 'hint' && e.text_key === 'run.card.hint_read_all' && visible(e));
  if (!shade || !box(shade) || ![2, 3].includes(cards.length) || hand.cards.length !== cards.length ||
      !tools.length || cards.some(c => !box(c))) return 'unavailable';
  const safe = designBox(file.shape);
  const left = safe.x, right = safe.x + safe.width;
  const above = elements.filter(e => visible(e) && (e === shade || e.name.startsWith('relic slot ') ||
    e.name.startsWith('weapon slot ') || e.name.startsWith('head ') || e.text_key?.startsWith('run.teach.')));
  const below = elements.filter(e => e.kind === 'tool' || e.name.startsWith('tool '));
  if ([...above, ...below].some(e => !box(e))) return 'unavailable';
  const top = Math.max(...above.map(e => e.box![1]! + e.box![3]!)) + clear;
  const foot = Math.min(...below.map(e => e.box![1]!)) - clear;
  const groups: Group[] = [];
  let slots: Slot[];
  if ('card' in what) {
    const target = cards[what.card], card = hand.cards[what.card];
    if (!target || !card || !visible(target)) return 'unavailable';
    slots = wings(cards, what.card, box(target)!, left, right);
    groups.push(...offer(state, card));
  } else {
    const tool = tools.find(e => e.name === what.tool || e.name === 'tool ' + what.tool || e.control === what.tool);
    if (!tool || !visible(tool) || !box(tool)) return 'unavailable';
    const name = tool.name.slice('tool '.length);
    const told = toolTold(state, hand);
    if (!Object.hasOwn(told, name)) return 'unavailable';
    const reason = REASON[told[name as keyof ToolTold]](name);
    groups.push([key('run.card.help_' + name)]);
    if (reason) groups.push([key(reason, true)]);
    // Prefer the free margin on a supply hand, otherwise the opposite
    // outside card. A standing dim caption must also clear the tool.
    const [x, , width] = box(tool)!;
    const first = box(cards[0]!)!, last = box(cards.at(-1)!)!;
    const end = cards.length === 2 ? first[0] - clear : first[0] + first[2];
    const start = cards.length === 2 ? last[0] + last[2] + clear : last[0];
    slots = x + width / 2 < (left + right) / 2
      ? [{ x: Math.max(start, x + width + finger), width: right - Math.max(start, x + width + finger) }]
      : [{ x: left, width: Math.min(end, x - finger) - left }];
  }
  if (!lineMeasure('small') || !lineMeasure('small_gold')) return 'widths-pending';
  const made: LayoutElement[] = [];
  // 037:8. Focus starts in the hint lane. When a lesson owns the lane
  // there is no ordinary hint. A pick prompt is never an ordinary hint.
  const replace = !ui.handDetail && ui.handMode === 'pick' && hint && box(hint);
  if (replace) {
    const [x, y, width, height] = replace;
    const first = measure(file, groups[0]!, width, true);
    if (!first || first.lines.length !== 1) return 'nonfit';
    made.push({ ...first.lines[0]!, pin: 'centre', box: [x, y, width, height] });
    groups.shift();
  }
  if (groups.length) {
    const panels = columns(file, groups, slots, top, foot);
    if (!panels) return 'nonfit';
    made.push(...panels);
  }
  if (replace) hint!.hidden = true;
  elements.push(...made);
  return 'shown';
}
