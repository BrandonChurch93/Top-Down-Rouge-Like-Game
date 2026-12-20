// 037:5, 038, 057. A caption for the generated row, not the carried rail.
// Use after the indexed lesson, quoted tools and handParts. The caller lends
// the same frame's composition (device pixels) and appends ONLY a proven
// result. No sample selection, key allocation, input, or lesson credit here.
import styles from '../../../data/ui/styles.json';
import type { State } from '../../../sim/contract/types';
import type { ToolTold } from '../../../sim/cards/told';
import type { Composed } from '../../compose';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { lineMeasure, saidBy, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { designBox, pinnedRect, type Rect, type WindowLayout } from '../../window-rule';
import { hasWords, words } from '../../words';
import { REASON } from '../hand-detail';
import { bindQuotedTools, type HandToolInput } from './hand-quote';

const { picks, floors, rule } = inputs;
const { offset, gold_w, dark_w } = styles.focus_ring;
const valid = (r: Rect) => [r.x, r.y, r.width, r.height].every(Number.isFinite) && r.width > 0 && r.height > 0;
const right = (r: Rect) => r.x + r.width;
const bottom = (r: Rect) => r.y + r.height;
const apart = (a: Rect, b: Rect, gap: number) =>
  right(a) + gap <= b.x || right(b) + gap <= a.x || bottom(a) + gap <= b.y || bottom(b) + gap <= a.y;

// Name and reason are separate, unbroken gold fields. Break only the helper,
// at ordinary spaces. Minimise row count, then widest line. No fitting down.
function caption(file: LayoutFile, tool: keyof ToolTold, told: ToolTold, width: number, height: number) {
  const label = 'menu.remap.' + tool, helper = 'run.card.help_' + tool;
  const reason = REASON[told[tool]](tool);
  const light = lineMeasure('small'), gold = lineMeasure('small_gold');
  if (!light || !gold || !hasWords(label) || !hasWords(helper) || (reason && !hasWords(reason))) return null;
  const size = sizeAt({ size: floors.text_pt, scales: true }, file);
  const [padX, padY] = picks.shade_pad_pt;
  const room = width - 2 * padX;
  const name = Math.ceil(gold(words(label), size)), help = words(helper).split(' ');
  const why = reason ? Math.ceil(gold(words(reason), size)) : 0;
  if (!(name > 0 && name <= room) || (reason && !(why > 0 && why <= room))) return null;
  const gap = picks.tag_gap_pt;
  if (help.some(word => !word.trim())) return null;
  type Field = { key: string; w: number; text?: string };
  type Row = { parts: Field[]; width: number };
  const stop = 1 + help.length + Number(!!reason);
  const best: { rows: Row[]; widest: number }[] = [{ rows: [], widest: 0 }];
  for (let from = 0; from < stop; ++from) {
    const prefix = best[from];
    if (!prefix) continue;
    for (let to = from + 1; to <= stop; ++to) {
      const parts: Field[] = [];
      if (!from) parts.push({ key: label, w: name });
      const text = help.slice(Math.max(0, from - 1), to - 1).join(' ');
      if (text) parts.push({ key: helper, text, w: Math.ceil(light(text, size)) });
      if (reason && to === stop) parts.push({ key: reason, w: why });
      const width = parts.reduce((n, p) => n + p.w + gap, -gap);
      if (!(width <= room) || parts.some(p => !(p.w > 0))) continue;
      const widest = Math.max(prefix.widest, width), old = best[to];
      if (!old || prefix.rows.length + 1 < old.rows.length ||
          (prefix.rows.length + 1 === old.rows.length && widest < old.widest)) {
        best[to] = { rows: [...prefix.rows, { parts, width }], widest };
      }
    }
  }
  const rows = best[stop]?.rows;
  if (!rows) return null;
  const count = rows.length;
  // Use the generated line spacing, or the ordinary hint's single-em lane
  // per independent line. Keep the shade's actual pads at both ends.
  const pitch = Math.min(size * picks.line_height, (height - 2 * padY) / count);
  if (pitch < size) return null;
  const y = (height - count * pitch) / 2;
  const fields: LayoutElement[] = [];
  const put = (row: number, x: number, w: number, key: string, text?: string) => {
    fields.push({ name: 'read ' + key + ' ' + row, box: [x, y + pitch * row, w, pitch],
      style: text === undefined ? 'small_gold' : 'small', align: 'center', size, lines: 1,
      scales: false, line_height: 1, ...(text === undefined ? { text_key: key } : { text }) });
  };
  for (const [row, line] of rows.entries()) {
    let x = (width - line.width) / 2;
    for (const part of line.parts) {
      put(row, x, part.w, part.key, part.text);
      x += part.w + gap;
    }
  }
  return fields;
}

/** The full control is reserved for contact, plus a finger on any edge.
 * Pass any further tracked sweep (including the finger) in device pixels.
 * A null result is not permission to omit help. In particular a Dial with
 * caps needs a new vertical allocation of the whole group, not a local lift. */
export function handSaddle(elements: LayoutElement[], file: LayoutFile | null, state: State, ui: RunUiFacts,
  input: HandToolInput | null, layout: WindowLayout, page: Composed, sweep?: Rect): LayoutElement | null {
  const request = ui.handDetail ?? ui.handFocus;
  const hand = state.run.overlay;
  const { safe, pxPerUnit: k } = layout;
  if (!request || !('tool' in request) || !file || file.elements === elements || !Array.isArray(file.elements)
      || file.shape !== 'sideways_phone' || layout.family !== file.shape || !valid(safe)
      || ![layout.widthPx, layout.heightPx, ...Object.values(layout.insetsPx)].every(Number.isFinite)
      || safe.x < layout.insetsPx.left || safe.y < layout.insetsPx.top
      || right(safe) > layout.widthPx - layout.insetsPx.right || bottom(safe) > layout.heightPx - layout.insetsPx.bottom
      || !Number.isFinite(k) || !(k > 0) || !Number.isFinite(layout.scale) || layout.scale < 1
      || hand?.kind !== 'hand' || ui.handMode !== 'pick' || (ui.handMoment && ui.handMoment.name !== 'rest')
      || ui.handMoment?.before != null || (sweep && !valid(sweep))
      || (ui.handDetail && (input?.lastDevice !== 'pointer' || !input.fingerLast || state.run.gateTick < hand.inputFrom))) return null;
  const design = designBox(file.shape);
  if (safe.width < design.width * k || safe.height < design.height * k
      || elements.some(e => e.name.startsWith('read ') && !e.hidden)
      || !elements.some(e => e.name === 'hint shade' && !e.hidden)
      || !elements.some(e => e.dim === 'play' && !e.hidden)) return null;
  // Verify all four charged faces against this hand and binding, not just
  // the requested one. The earlier quote rejects absent or unpaid caps.
  const fresh = structuredClone(file.elements);
  const quote = bindQuotedTools(fresh, file, state, ui, input);
  if (quote.status !== 'bound') return null;
  const tools = elements.filter(e => e.kind === 'tool');
  if (JSON.stringify(tools) !== JSON.stringify(fresh.filter(e => e.kind === 'tool'))) return null;
  const target = tools.find(e => e.name === request.tool);
  const point = ui.handFocus;
  if (!target || (point && ('tool' in point ? !tools.some(t => t.name === point.tool)
    : !Number.isInteger(point.card) || !hand.cards[point.card]))) return null;
  for (const key of ['reroll', 'hold', 'banish'] as const) {
    if (!Number.isSafeInteger(state.charges[key]) || state.charges[key] < 0) return null;
  }
  const tool = target.name.slice('tool '.length) as keyof ToolTold;
  const focus = (offset + gold_w + dark_w) * k, clear = rule.rows_clear_pt * k;
  let left = right(safe), end = safe.x, foot = 0;
  const buttons = page.controls.filter(c => c.id.startsWith('run.card.tool_'));
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  const offers = elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (buttons.length !== tools.length || cards.length !== hand.cards.length || offers.length !== cards.length) return null;
  for (const [i, el] of tools.entries()) {
    const b = buttons[i]!, [x, y, width, height] = el.box!;
    const actual = pinnedRect(layout, { x, y, width, height }, 'bottom');
    const value = el.children?.at(-1);
    const wide = value && wordWidth(value, file);
    if (!value?.box || !wide || !(wide > 0 && wide <= value.box[2]) || !valid(b.hit) || b.unseen
        || b.name !== el.name || b.id !== 'run.card.tool_' + el.name.slice('tool '.length)
        || b.enabled !== !el.off || b.drawn.x !== actual.x || b.drawn.y !== actual.y
        || b.drawn.width !== actual.width || b.drawn.height !== actual.height) return null;
    const [dx, dy, w, h] = value.box;
    const figures = page.items.filter(i => {
      if (i.kind !== 'text' || !(i.alpha > 0 && i.color.alpha > 0)) return false;
      const cx = (i.rect.x + i.rect.width / 2 - actual.x) / k;
      const cy = (i.rect.y + i.rect.height / 2 - actual.y) / k;
      return cx >= dx && cx <= dx + w && cy >= dy && cy <= dy + h;
    });
    const glyph = figures[0];
    if (figures.length !== 1 || glyph?.kind !== 'text' || glyph.text !== saidBy(value)
        || glyph.clip || (glyph.fit ?? 1) < 1) return null;
    const finger = ui.handDetail && target === el ? floors.finger_pt * k / 2 : 0;
    const origin = actual.x + dx * k;
    left = Math.min(left, Math.min(b.drawn.x, origin) - focus, b.hit.x - finger);
    end = Math.max(end, Math.max(right(b.drawn), origin + w * k) + focus, right(b.hit) + finger);
    foot = Math.max(foot, bottom(b.drawn));
  }
  if (foot > bottom(safe) || left >= end) return null;
  let top = safe.y;
  for (const [i, c] of cards.entries()) {
    if (!valid(c.drawn) || !valid(c.hit) || c.unseen || c.id !== 'card:' + i) return null;
    const offer = offers[i]!;
    if (offer.pin !== 'centre' || offer.hidden || !offer.box || offer.name !== c.name) return null;
    const [x, y, width, height] = offer.box;
    const r = pinnedRect(layout, { x, y, width, height }, 'centre');
    if (r.x !== c.drawn.x || r.y !== c.drawn.y || r.width !== c.drawn.width || r.height !== c.drawn.height) return null;
    const on = ui.handFocus && 'card' in ui.handFocus && ui.handFocus.card === i;
    top = Math.max(top, bottom(c.drawn) + (on ? focus : 0), bottom(c.hit));
  }
  const start = Math.ceil(top + clear);
  const height = (foot - start) / k;
  if (!(height > 0)) return null;
  const bounds = [[safe.x, left - clear], [end + clear, right(safe)]];
  // Prefer the opposite side. Check actual visible parts (including artwork,
  // count plates and lesson words), not just nominal tool centres or pitch.
  if (target.box![0] + target.box![2] / 2 < design.x + design.width / 2) bounds.reverse();
  for (const [x, edge] of bounds) {
    const box = { x, y: start, width: edge - x, height: height * k };
    if (!valid(box) || (sweep && !apart(sweep, box, clear))) continue;
    if (page.controls.some(c => !c.unseen && (!apart(c.hit, box, clear) || !apart(c.drawn, box, clear)))) continue;
    let ground = 0;
    const blocked = page.items.some(i => {
      if (!(i.alpha > 0)) return false;
      const r = i.rect;
      if (i.kind === 'rect' && !i.piece && i.fill && !i.stroke && !r.x && !r.y
          && r.width === layout.widthPx && r.height === layout.heightPx) { ++ground; return false; }
      return !apart(r, box, clear);
    });
    if (blocked || ground !== 1) continue;
    const width = box.width / k;
    const children = caption(file, tool, quote.told, width, height);
    if (!children) continue;
    const bx = design.x + design.width / 2 + (x - safe.x - safe.width / 2) / k;
    const by = bottom(design) - (bottom(safe) - box.y) / k;
    return { name: 'read ' + target.name, role: 'read', pin: 'bottom',
      box: [bx, by, width, height], fill: styles.icon_colors.dark, children };
  }
  return null;
}
