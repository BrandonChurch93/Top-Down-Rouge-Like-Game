// 037:5,8,15; 038:3–5; 057. Detached first-hand reservation, NOT a
// LayoutFile. In particular faces[].row is a measurement host, not content.
import rules from '../../../data/ui/rules.json';
import styles from '../../../data/ui/styles.json';
import type { State } from '../../../sim/contract/types';
import { HAND_STANDARD } from '../../flow';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { lineMeasure, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { referenceLayout } from '../../status-row-bar';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { designBox, textScales, touchMin, type Rect, type WindowLayout } from '../../window-rule';
import { hasWords, words } from '../../words';
import { FIRST_CARD } from '../teach_captions';
import { settledArchway } from './hand-archway';
import { bindGeneratedCredit, type CreditStamp } from './hand-credit';
import { planHandDial } from './hand-dial';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedHud } from './hand-hud';
import { bindGeneratedLesson } from './hand-lesson';
import type { HandToolInput } from './hand-quote';
import { bindGeneratedTitle } from './hand-title';

const family = 'sideways_phone', safe = designBox(family);
const { rule, picks, lesson, tools, floors } = inputs;
const row = inputs.families[family], gap = rules.shapes[family].gap_min;
const clear = rule.rows_clear_pt;
const foot = (b: number[]) => b[1] + b[3];
const right = (b: number[]) => b[0] + b[2];
const box = (b?: number[]): b is number[] =>
  b?.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
const single = (list: LayoutElement[], name: string) => {
  const all = list.filter(e => e.name === name);
  return all.length === 1 && !all[0].hidden && (all[0].opacity ?? 1) > 0 ? all[0] : null;
};
function fresh(list: LayoutElement[], parent?: LayoutElement): boolean {
  return Array.isArray(list) && list.every(e => e && typeof e.name === 'string'
    && (box(e.box) || (parent?.part === 'bar.xp.track' && e.well && e.box === undefined))
    && e.depth === undefined && e.at_depth === undefined && !('interrupted' in e)
    && (!e.children || fresh(e.children, e)));
}

// Reserve the ready Reroll explanation even BEFORE the press. Two independent
// lines; keep the label whole, breaking the actual helper only at a space.
function explanation(file: LayoutFile, room: Rect, tool: string): LayoutElement | null {
  const title = 'menu.remap.' + tool, body = 'run.card.help_' + tool;
  const gold = lineMeasure('small_gold'), plain = lineMeasure('small');
  if (!gold || !plain || !hasWords(title) || !hasWords(body)) return null;
  const size = sizeAt({ size: floors.text_pt, scales: true }, file);
  const [px, py] = picks.shade_pad_pt;
  const line = Math.min(size * picks.line_height, (room.height - 2 * py) / 2);
  const name = Math.ceil(gold(words(title), size)), space = picks.tag_gap_pt;
  if (!(line >= size && name > 0)) return null;
  const parts = words(body).split(' ');
  if (parts.some(p => !p.trim())) return null;
  let width = Infinity, children: LayoutElement[] = [];
  const y = room.height / 2 - line;
  const type = { size, scales: false, lines: 1, line_height: 1 };
  for (let i = 1; i < parts.length; i++) {
    const a = parts.slice(0, i).join(' '), b = parts.slice(i).join(' ');
    const first = Math.ceil(plain(a, size)), last = Math.ceil(plain(b, size));
    const span = name + space + first, need = Math.max(span, last);
    if (!(first > 0 && last > 0 && need < width && need + 2 * px <= room.width)) continue;
    width = need;
    const x = (room.width - span) / 2;
    children = [
      { name: 'read ' + title, text_key: title, style: 'small_gold', ...type, box: [x, y, name, line] },
      { name: 'read ' + body, text: a, style: 'small', ...type, box: [x + name + space, y, first, line] },
      { name: 'read ' + body + ' end', text: b, style: 'small', ...type,
        box: [(room.width - last) / 2, y + line, last, line] },
    ];
  }
  return !children.length ? null : { name: 'read tool ' + tool, role: 'read', pin: 'centre',
    fill: styles.icon_colors.dark, box: [room.x, room.y, room.width, room.height], children };
}

// The new relic's description stays in its card. Its two additional
// figures use the same clear bay as a tool (the reads are exclusive).
function figures(file: LayoutFile, room: Rect, face: ReturnType<typeof bindGeneratedFace>[number]) {
  const { body, card } = face.facts;
  if (!card.isNew || body.length !== 3 || card.kind !== 'relic' || body[0].key !== face.facts.effect.key) return null;
  const [px, py] = picks.shade_pad_pt;
  const size = sizeAt({ size: floors.text_pt, scales: true }, file);
  const line = (room.height - 2 * py) / 2;
  const children = body.slice(1).map(({ key, vars }, i) => ({
    name: key, text_key: key, vars: { ...vars }, style: 'small', size, scales: false, lines: 1, line_height: 1,
    box: [px, py + i * line, room.width - 2 * px, line],
  }));
  if (line < size || children.some(e => !hasWords(e.text_key) ||
      (wordWidth(e, file) ?? Infinity) > e.box[2])) return null;
  return { name: 'read ' + card.item, role: 'read', pin: 'centre',
    fill: styles.icon_colors.dark, box: [room.x, room.y, room.width, room.height], children };
}

// Keep the entire quoted tree in the target. The wide payout plus key end
// pads sets one fixed side lane even when no key is shown. Never budget
// against just today's key: going from finger to PageDown must not move it.
function dock(columns: LayoutElement[], top: number, focus: number) {
  const payout = single(columns, 'tool skip')?.children?.find(e => e.part === 'badge.count.wide');
  if (!payout || !box(payout.box)) return false;
  const side = payout.box[2] + 2 * tools.cap_overlap_pt;
  const height = row.tool_pt, width = height + gap + side;
  const pitch = width + row.tool_gap_pt;
  const span = columns.length * pitch - row.tool_gap_pt;
  const min = touchMin(family);
  if (height < min.height || width < min.width || row.tool_gap_pt < focus + gap
      || span + 2 * focus > safe.width) return false;
  for (const [i, column] of columns.entries()) {
    const [rim, icon, badge, cap] = column.children ?? [];
    if (column.name !== 'tool ' + tools.order[i] || column.pin !== 'bottom'
        || !box(rim?.box) || !box(icon?.box) || !box(badge?.box)
        || rim.box[2] !== height || rim.box[3] !== height || (cap && !box(cap.box))) return false;
    column.box = [safe.x + (safe.width - span) / 2 + i * pitch, top, width, height];
    rim.box = [0, 0, height, height];
    icon.box = [(height - icon.box[2]) / 2, (height - icon.box[3]) / 2, ...icon.box.slice(2)];
    for (const field of [badge, cap]) {
      if (!field) continue;
      const [, , w, h] = field.box!;
      if (w > side || h > height) return false;
      field.box = [height + gap + (side - w) / 2, field === badge ? 0 : height - h, w, h];
    }
    if (cap && cap.box![1] - foot(badge.box) < clear) return false;
  }
  return true;
}

/**
 * Synchronous only. Supply the original generated source and a stamp for
 * this frame (state and layout identities). Insert three independently
 * proven intact rows in offer, INCLUDING their tag overhang, between head
 * and dock. A null, overdue detail or unproved face means no candidate.
 * No submission, credit, fallback selection or input ownership here.
 */
export function reserveHandJamb(file: LayoutFile | null, state: State, ui: RunUiFacts,
  input: HandToolInput | null, layout: WindowLayout, stamp: CreditStamp | { settled: true; flashing: string }) {
  const hand = state.run.overlay;
  const preview = 'settled' in stamp;
  if (!file || file.shape !== family || file.text_scale !== textScales().at(-1)
      || file.screen_id !== HAND_STANDARD.id || !fresh(file.elements)
      || JSON.stringify(layout) !== JSON.stringify(referenceLayout(family))
      || hand?.kind !== 'hand' || hand.cards.length !== 3 || !(state.run.gateTick >= hand.inputFrom)
      || (preview ? stamp.settled !== true || !settledArchway(file, state, ui) || input?.lastDevice !== 'pointer'
        : stamp.ride !== state || stamp.window !== layout || stamp.source !== file || ui.handMoment
          || stamp.scale !== file.text_scale || stamp.moment !== HAND_STANDARD.moment
          || stamp.cards.length !== hand.cards.length || hand.cards.some((c, i) => c !== stamp.cards[i]))
      || ui.handMode !== 'pick' || ui.handLessonBefore
      || (ui.handOpen != null && (!Number.isInteger(ui.handOpen) || !hand.cards[ui.handOpen]))
      || ui.look !== undefined || !ui.lesson || !ui.lessonsSeen || !input || input.lastDevice === 'pad') return null;
  const read = ui.handDetail ?? ui.handFocus;
  if ((ui.handDetail && ui.handFocus) || (!preview && read && (!('tool' in read) || 'card' in read || read.tool !== 'tool reroll'))
      || (ui.handDetail && input.lastDevice !== 'pointer') || (ui.handFocus && input.lastDevice !== 'keys')) return null;
  const hosts = structuredClone(file.elements);
  const lessons = preview ? bindGeneratedLesson(hosts, file, state, ui)
    : bindGeneratedCredit(hosts, file, state, ui, stamp, layout).refs;
  const line = lessons[0];
  if (lessons.length !== 1 || line.text_key !== FIRST_CARD || (!preview && !line.depth) || line.style !== 'small_bold'
      || line.pin !== 'centre' || !box(line.box) || (wordWidth(line, file) ?? Infinity) > line.box[2]) return null;
  const rows = hosts.filter(e => e.role === 'row');
  if (rows.length !== hand.cards.length || rows.some((r, i) => !r.name.startsWith('card ') || r.hidden
      || r.pin !== 'centre' || hosts[hosts.indexOf(rows[0]) + i] !== r || !r.children
      || !r.children.find(k => k.name.endsWith(' art'))?.picture
      || ['kind word', 'name', 'line'].some(s => !r.children!.some(k => k.name.endsWith(' ' + s) && box(k.box))))) return null;
  const faces = bindGeneratedFace(hosts, file, state, ui);
  if (faces.length !== rows.length || faces.some((f, i) => f.row !== rows[i])) return null;
  const tags = rows.map(r => r.children!.find(e => e.name.startsWith('badge ')));
  const rise = -(tags[0]?.box?.[1] ?? 0);
  const dial = planHandDial(hosts, file, state, ui, input, layout);
  if (!dial.band || dial.result.status !== 'bound' || dial.result.told.reroll !== 'ready'
      || dial.columns.length !== tools.order.length || rise < dial.band.focus
      || tags.some(e => !e || !box(e.box) || e.box[1] !== -rise)) return null;
  bindGeneratedHud(hosts, file, state, ui, preview ? stamp.flashing : undefined);
  const one = (name: string) => single(hosts, name);
  const plate = one('head plate'), word = one('head word'), pill = one('head pill'), shade = one('hint shade');
  const hp = one('health bar'), gold = one('gold plate'), kills = one('kills plate'), pause = one('Pause');
  const slots = hosts.filter(e => /^(weapon|relic) slot /.test(e.name));
  if (!plate || !word || !pill || !shade || !hp || !gold || !kills || !pause || !one('health')
      || !hosts.includes(line) || hosts.some(e => e.name.startsWith('read '))
      || hosts.filter(e => e.dim === 'play').length !== 1 || !hosts.every(e => box(e.box))
      || slots.length < 2 || !slots.some(e => e.name.startsWith('relic slot '))
      || !slots.some(e => e.name.startsWith('weapon slot '))
      || !one('experience bar') || word.style !== 'title' || word.size !== row.letters_pt || word.scales !== false
      || !plate.fill || !shade.fill || shade.pin !== 'centre'
      || slots.some(e => e.pin !== 'top_left')
      || plate.box![0] - right(hp.box!) < inputs.heading.clear_pt
      || gold.box![0] - right(plate.box!) < inputs.heading.clear_pt
      || Math.max(...slots.map(e => right(e.box!))) + clear > shade.box![0]) return null;

  const k = layout.pxPerUnit, focus = dial.band.focus;
  const bottom = safe.y + safe.height;
  const margin = Math.max(row.margin_pt, layout.insetsPx.bottom / k + rule.inset_plus_pt,
    layout.heightPx / k - bottom + focus);
  const top = layout.heightPx / k - margin - row.tool_pt;
  if (!dock(dial.columns, top, focus)) return null;
  // The sole word on each fill stands by its capitals at the middle of
  // that fill (capsOnPlates), NOT at the middle of its source text box.
  const titleCaps = capsOf(sizeAt(word, file), styles.styles.title.weight);
  const lessonCaps = capsOf(sizeAt(line, file), styles.styles.small_bold.weight);
  if (!titleCaps || !lessonCaps) return null;
  const dy = margin - (plate.box![3] - titleCaps) / 2 - plate.box![1];
  plate.box![1] += dy;
  word.box![1] += dy;
  const bay = Math.max(right(plate.box!), right(shade.box!)) + gap;
  pill.box![1] = Math.max(foot(gold.box!), foot(kills.box!)) + clear;
  const air = focus + gap;
  const shift = foot(pill.box!) + air - (shade.box![3] - lessonCaps) / 2 - shade.box![1];
  line.box[1] += shift;
  shade.box![1] += shift;
  if (plate.box![1] < foot(one('experience bar')!.box!) || foot(plate.box!) + clear > shade.box![1]
      || shade.box![1] - foot(pill.box!) < lesson.pill_clear_pt || line.box[1] < shade.box![1]
      || foot(line.box) > foot(shade.box!) || line.box[0] < shade.box![0] || right(line.box) > right(shade.box!)) return null;
  const tag = Math.max(Math.max(...slots.map(e => foot(e.box!))) + clear, foot(shade.box!) + lesson.tight_clear_pt);
  const offer: Rect = { x: safe.x + focus, y: tag, width: safe.width - 2 * focus, height: top - air - tag };
  if (offer.height - rise < touchMin(family).height || row.card_gap_pt < air) return null;
  const start = Math.max(foot(pill.box!) + clear, foot(pause.box!) + focus + clear);
  const room = { x: bay, y: start, width: safe.x + safe.width - bay, height: tag - clear - start };
  const captions = new Map<string, LayoutElement>();
  if (preview && Object.values(dial.result.told).some(status => status !== 'ready')) return null;
  for (const tool of preview ? tools.order : ['reroll']) {
    const caption = explanation(file, room, tool);
    if (!caption) return null;
    captions.set('tool ' + tool, caption);
  }
  if (preview) for (const [i, face] of faces.entries()) {
    if (face.mount) continue;
    const panel = figures(file, room, face);
    if (!panel) return null;
    captions.set('card:' + i, panel);
  }
  if (read && ('tool' in read ? 'card' in read || !captions.has(read.tool)
    : !Number.isInteger(read.card) || !faces[read.card])) return null;
  const caption = read ? captions.get('tool' in read ? read.tool : 'card:' + read.card) ?? null : null;
  const frame = bindGeneratedTitle(hosts, file, state, ui);
  if (!frame.ok) return null;
  const level = single(frame.elements, 'head pill');
  if (!level || !box(level.box) || bay + level.box[2] + clear + focus > pause.box![0]) return null;
  level.box[0] = bay;
  const cut = frame.elements.indexOf(rows[0]);
  if (cut < 0 || rows.some((r, i) => frame.elements[cut + i] !== r)
      || frame.elements.slice(cut + rows.length).some(e => !e.name.startsWith('tool '))) return null;
  return { status: 'reservation' as const, offer, rise, cardGap: row.card_gap_pt, open: ui.handOpen,
    head: frame.elements.slice(0, cut), faces, tools: dial.columns, read: caption, lessons };
}
