// Carried standard upright hand only. Offer on the first interactive frame,
// never promote a standing stock page under a finger. Frame ownership, kit,
// submission and cancellation remain with the caller. No reads of a loader.
import styles from '../../../data/ui/styles.json';
import type { State } from '../../../sim/contract/types';
import { HAND_STANDARD, runScreen } from '../../flow';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement as E, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { needOf, saidBy, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { inkAir, kitInset } from '../../sheet-inset';
import { textScales } from '../../window-rule';
import { firstHandLesson } from '../first-hand-lesson';
import { handDetail } from '../hand-detail';
import { handCards } from '../hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';

const gap = inputs.rule.rows_clear_pt;
const ring = styles.focus_ring;
const halo = ring.offset + ring.dark_w + ring.gold_w;
const shown = (e: E) => !e.hidden && (e.opacity ?? 1) > 0;
const foot = (e: E) => e.box![1] + e.box![3];
const valid = (e: E) => e.box?.length === 4 && e.box.every(Number.isFinite)
  && e.box[2] > 0 && e.box[3] > 0 && !e.pin && !e.clip;
const width = (e: E, file: LayoutFile) => Math.ceil(wordWidth(e, file) ?? Infinity);
const crown = (e: E) => e.box![1] + Math.min(0, ...e.children!.filter(shown).map(k => k.box![1]));

// Only the empty leading beneath a two-line effect is expendable. Carry
// every footer together (including its art); centre the intact pip bank.
function seat(row: E, top: number, height: number, file: LayoutFile) {
  const children = row.children?.filter(shown);
  if (!row.box || !children?.every(valid)) return false;
  const [column] = children.filter(k => k.name.endsWith(' column rule'));
  const [effect] = children.filter(k => k.name === row.name + ' line 1');
  const [well] = children.filter(k => k.part === 'well.art');
  const [rank] = children.filter(k => k.name.endsWith(' rank'));
  if (!column || !effect || !well || !rank || !children.some(k => k.name.startsWith('badge '))) return false;
  const inset = column.box![1];
  const bank = children.filter(k => k.box![0] < column.box![0] && !k.name.startsWith('badge '));
  const rise = well.box![1] - (height - (foot(rank) - well.box![1])) / 2;
  const feet = children.filter(k => !bank.includes(k) && k.box![1] >= foot(effect));
  // The same band plus a quarter of the label inset as level_up.footRoom.
  const floor = kitInset(row, file) - kitInset({}, file) * 3 / 4;
  const trim = Math.max(0, Math.max(...feet.map(foot)) + floor - height);
  const need = needOf(effect, file);
  if (!feet.length || !need || need.lines > (effect.lines ?? 1) || need.height > effect.box![3] - trim
    || well.box![1] - rise < inset || height > row.box[3]) return false;
  row.box[1] = top;
  row.box[3] = height;
  column.box![3] = height - inset * 2;
  for (const k of bank) k.box![1] -= rise;
  effect.box![3] -= trim;
  for (const k of feet) k.box![1] -= trim;
  return children.every(k => k.box![0] >= 0 && k.box![0] + k.box![2] <= row.box![2]
    && foot(k) <= height && (k.box![1] >= 0 || k.name.startsWith('badge ')));
}

// A stock stage sheet can swallow an adjacent choice. Use the width of
// its own row: name, rank and pill share a heading; Stage remains ABOVE
// the stage name, with the full benefit beside them. No new text or style.
function read(sheet: E, row: E, limit: number, file: LayoutFile) {
  const kids = sheet.children;
  if (!kids || !kids.every(k => shown(k) && valid(k)) || !row.box) return false;
  const [name, rank, element, body, ...tail] = kids;
  const partner = tail.pop();
  if (!partner?.name.endsWith(' evolve line') || !body?.name.endsWith(' line 1')
    || !name.name.endsWith(' name') || !rank.name.endsWith(' rank') || !element.name.endsWith(' element')) return false;
  const [x, , w] = row.box;
  const top = crown(row);
  const pad = kitInset(sheet, file), inner = w - 2 * pad;
  const head = name.box![3], right = w - pad;
  const left = right - element.box![2] - gap - width(rank, file);
  name.box = [pad, 0, left - gap - pad, head];
  rank.box = [left, (head - rank.box![3]) / 2, width(rank, file), rank.box![3]];
  element.box = [right - element.box![2], (head - element.box![3]) / 2, ...element.box!.slice(2)];
  if (width(name, file) > name.box[2] || rank.box[1] < 0 || element.box[1] < 0 || body.box![2] !== inner) return false;
  body.box![1] = head + gap;
  let end = foot(body);
  if (tail.length) {
    const [rule, stage, title, gain] = tail;
    if (tail.length !== 4 || !rule.fill || !stage.name.endsWith(' stage word')
      || !title.name.endsWith(' stage name') || !gain.name.endsWith(' stage line')) return false;
    rule.box![1] = end;
    const side = Math.max(width(stage, file), width(title, file));
    gain.box = [pad + side + gap, foot(rule), inner - side - gap, gain.box![3]];
    if (!(gain.box[2] > 0)) return false;
    const need = needOf(gain, file);
    if (!need) return false;
    gain.lines = need.lines;
    gain.box[3] = need.height;
    const labels = stage.box![3] + title.box![3];
    stage.box = [pad, foot(rule) + Math.max(0, need.height - labels) / 2, side, stage.box![3]];
    title.box = [pad, foot(stage), side, title.box![3]];
    end = Math.max(foot(gain), foot(title));
  }
  partner.box![1] = end + gap;
  const over = inkAir(name, file).over, under = inkAir(partner, file).under;
  const height = Math.max(foot(row) - top, foot(partner) + 2 * pad - over - under);
  if (!(top + height <= limit)) return false;
  const dy = (height - foot(partner) + under - over) / 2;
  for (const k of kids) k.box![1] += dy;
  sheet.box = [x, top, w, height];
  return true;
}

/** Both inputs must be fresh: the live binding before submission marks,
 * and the held second caption file of that same family and text scale. */
export function fitOriel(original: LayoutFile, lesson: LayoutFile | null, state: State | null, ui: RunUiFacts): LayoutFile {
  const h = state?.run.overlay;
  if (!state || !lesson || h?.kind !== 'hand' || h.handNo !== FIRST + 1 || h.op !== 1
    || h.banishAsk !== null || state.run.gateTick < h.inputFrom || state.run.pause !== null
    || state.run.end !== null || state.run.frozen || ui.controllerLost || ui.handMode !== 'pick'
    || ui.handLessonBefore != null || (ui.handMoment !== undefined && ui.handMoment?.name !== 'rest')
    || ui.lesson?.device !== 'touch' || !ui.lessonsSeen?.includes(FIRST_CARD)
    || original.screen_id !== HAND_STANDARD.id || original.shape !== 'upright_phone'
    || original.text_scale !== textScales()[0] || original.shape !== lesson.shape
    || lesson.text_scale !== original.text_scale || lesson.screen_id !== screens[0]
    || platesOf(original.elements).length) return original;
  const screen = runScreen(state, ui), due = firstHandLesson(state, ui);
  if (screen.id !== original.screen_id || screen.moment !== HAND_STANDARD.moment
    || due?.moment !== HAND_MOMENTS.second || due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS) return original;
  const units = platesOf(lesson.elements);
  if (units.length !== 1 || units[0].lines.length !== 1) return original;
  const { plate, lines: [line] } = units[0];
  if (!lesson.elements.includes(plate) || !shown(plate) || !valid(plate) || plate.depth || plate.children?.length !== 3
    || !plate.children.includes(line) || plate.children.some(k => !shown(k) || !valid(k) || k.depth
      || k.box![0] < 0 || k.box![1] < 0 || k.box![0] + k.box![2] > plate.box![2] || foot(k) > plate.box![3]
      || k.children?.length || (k !== line && k.part !== 'plate.lesson.stud'))
    || line.text_key !== CARD_TOOLS || line.text !== undefined || !line.scales) return original;
  const need = needOf(line, lesson), words = linesTold(line, lesson, saidBy(line));
  if (!need || !words || words.length !== need.lines || need.lines !== line.lines
    || need.height > line.box![3] || words.some(s => (wordWidth(line, lesson, s) ?? Infinity) > line.box![2])) return original;
  const fitted = structuredClone(plate), label = fitted.children![plate.children.indexOf(line)];
  label.box![1] += (label.box![3] - need.height) / 2;
  label.box![3] = need.height;

  const file = structuredClone(original);
  const ask = ui.handDetail ?? (ui.handFocus && 'tool' in ui.handFocus ? ui.handFocus : null);
  const detail = ask ? file.elements.pop() : null;
  if (file.elements.some(k => k.name.startsWith('detail '))
    || (ask && (!detail?.name.startsWith('detail ') || detail.role !== 'read'))) return original;
  const cards = handCards(file.elements), slots = handCards(lesson.elements);
  const tools = file.elements.filter(k => shown(k) && k.kind === 'tool');
  const [x, y, w] = plate.box!;
  if (cards.length !== 3 || slots.length !== cards.length || h.cards.length !== cards.length
    || [...cards, ...slots].some(r => !valid(r) || r.box![0] !== x || r.box![2] !== w)
    || cards.some((r, i) => !file.elements.includes(r) || !r.children?.filter(shown).every(valid)
      || r.name !== 'card ' + h.cards[i].item
      || h.cards[i].kind !== 'weapon' || !h.cards[i].isNew || h.cards[i].held)
    || tools.length !== inputs.tools.order.length || tools.some(t => !valid(t) || t.off
      || !t.children?.some(k => shown(k) && k.part?.startsWith('badge.count')))) return original;
  const floor = Math.min(...tools.map(t => t.box![1] + Math.min(0, ...(t.children ?? []).filter(shown).map(k => k.box?.[1] ?? 0))));
  const bottom = foot(slots.at(-1)!);
  if (foot(plate) + halo + gap > floor || bottom + halo + gap > y
    || cards[0].box![1] !== slots[0].box![1] || foot(cards.at(-1)!) <= y) return original;
  // Reserve the shortest carried bank for each simple row. Give the
  // remaining span to the last row, preserving every inter-row gutter.
  const short = Math.min(...slots.map(r => r.box![3]));
  let top = slots[0].box![1];
  for (const [i, row] of cards.entries()) {
    const next = slots[i + 1];
    if (!seat(row, top, next ? short : bottom - top, file)) return original;
    top = foot(row) + (next ? next.box![1] - foot(slots[i]) : 0);
    if (i && crown(row) < foot(cards[i - 1]) + gap) return original;
  }
  // Preflight the same readings before offering a hit area. handDetail
  // appends only to the private scratch list; never bind a second page.
  // Only the bound, uniquely trailing read belongs to the current finger.
  // Its words are not obstacles on a different card's opening page.
  const last = original.elements.at(-1);
  let opening = original.elements;
  if (ask) {
    const owner = 'card' in ask ? cards[ask.card]?.name : ask.tool;
    if (!owner || !last || last.role !== 'read' || last.name !== 'detail ' + owner
      || last.name !== detail?.name || original.elements.indexOf(last) !== original.elements.lastIndexOf(last)) return original;
    opening = original.elements.slice(0, original.elements.indexOf(last));
  }
  for (const [card, row] of cards.entries()) {
    const sheet = ask && 'card' in ask && ask.card === card ? detail
      : handDetail([...opening], { file: original, state }, { card });
    const next = cards[card + 1];
    const stop = next ? crown(next) : y;
    if (!sheet || sheet.name !== 'detail ' + row.name || !read(sheet, row, stop - gap, file)) return original;
  }
  file.elements.push(fitted);
  if (ask && detail) {
    if ('tool' in ask) {
      const help = detail.children?.[0];
      if (!help?.box || detail.children?.length !== 1 || !detail.box
        || detail.name !== 'detail ' + ask.tool || !tools.some(t => t.name === ask.tool)) return original;
      const pad = kitInset({}, file);
      help.box = [pad, pad, w - pad * 2, help.box[3]];
      const text = needOf(help, file);
      if (!text || text.height + pad * 2 + gap * 2 > floor - foot(plate)) return original;
      help.lines = text.lines;
      help.box[3] = text.height;
      detail.box = [x, foot(plate) + gap, w, text.height + pad * 2];
    } else if (!cards[ask.card]) return original;
    file.elements.push(detail);
  }
  return file;
}
