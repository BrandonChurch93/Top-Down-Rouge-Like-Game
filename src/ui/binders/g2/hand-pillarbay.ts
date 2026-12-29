// iPad, carried one-open hand only. Prepare at rest after the deal has
// been bound. The page's real held-card fact selects a finished interior,
// never another control. Do not also lay handDetail's card sheet.
// No change to the first caption, to its outstanding clearance or to credit.
import { settingNumber } from '../../../data/index';
import { cardTold } from '../../../sim/cards/told';
import type { HandCard, State } from '../../../sim/contract/types';
import { factsOf } from '../../../sim/weapons/recipes';
import { iconWidth } from '../../beside';
import { bodyLines, partnerItems, partnerLine, type Line } from '../../card-lines';
import { pctOf } from '../../chest-extras';
import { iconPart } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { itemOf, showItem } from '../../item-art';
import { COMMITTED } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { bayPlan } from '../../lay-tablet-bay';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, lineMeasure, saidBy } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { kitInset } from '../../sheet-inset';
import { sizeAt } from '../../text-size';
import { designBox, textScales } from '../../window-rule';
import { hasWords, nameOf, words } from '../../words';
import { firstHandLesson, handLessonPlan, handRoomPct, HAND_SCREEN } from '../first-hand-lesson';
import { PANE } from '../hand-detail';
import { handCards, handWhole } from '../hand-parts';
import { FOUND, tagsOf } from '../level_up';
import { FIRST, FIRST_CARD, screens } from '../teach_captions';

type Part = LayoutElement & { box: [number, number, number, number] };
type Draw = (frame: LayoutFile, state: State, ui: RunUiFacts) => LayoutFile | null;
const { floors, picks } = inputs;
const gap = picks.tag_gap_pt;
const visible = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) > 0;
const placed = (e: LayoutElement): e is Part => visible(e) && e.box?.length === 4 &&
  e.box.every(Number.isFinite) && e.box[2]! > 0 && e.box[3]! > 0;
const foot = (e: Part) => e.box[1] + e.box[3];
const edge = (e: Part) => e.box[0] + e.box[2];
const width = (e: Part) => e.box[2];
const height = (e: Part) => e.box[3];
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const key = (key: string, vars: Line['vars'] = {}): Line => ({ key, vars });
const halfUp = (n: number) => Math.ceil(n * 2) / 2;

function one(parts: Part[], tail: string) {
  const matches = parts.filter(p => p.name.endsWith(tail));
  return matches.length === 1 ? matches[0] : undefined;
}

// A relic or a weapon with no mount gain hides the stage foot. Another
// row may still need its horseshoe. Borrow only the three style fields
// from the matching held form, never the hidden line or its example stage.
const stageFoot = (e: LayoutElement) => e.text_key === 'run.card.mutation_line';
function heldMark(file: LayoutFile, pane: Part, rows: LayoutElement[], state: State, ui: RunUiFacts) {
  const hand = state.run.overlay, due = firstHandLesson(state, ui);
  if (hand?.kind !== 'hand' || hand.handNo !== FIRST || due?.keys[0] !== FIRST_CARD || state.run.frozen) return null;
  const open = hand.cards[ui.handOpen!];
  if (!open?.item?.trim() || (open.kind !== 'relic' &&
      (open.kind !== 'weapon' || cardTold(state, open).mount !== null))) return null;
  const pct = pctOf(file.text_scale);
  const source = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, file.shape, pct);
  const lesson = loadedLayout(screens[0], due.moment, file.shape, pct);
  const base = loadedLayout(screens[0], due.moment, file.shape, handRoomPct());
  if (!source || !lesson || !base || source === file || source.screen !== file.screen ||
      source.screen_id !== file.screen_id || source.shape !== file.shape || source.text_scale !== file.text_scale) return null;
  const template = handWhole(source.elements)?.whole, originals = handCards(source.elements);
  const bay = file.elements.some(e => e.name === 'head pill') && bayPlan(source, state, ui);
  const { by } = bay || handLessonPlan(due, source, lesson, base);
  const matches = (a: LayoutElement, b: LayoutElement) => placed(a) && placed(b) && !a.pin && !b.pin &&
    a.role === b.role && a.box[0] === b.box[0] && a.box[1] + by === b.box[1] &&
    width(a) === width(b) && height(a) === height(b);
  if (!template || !source.elements.includes(template) || !matches(template, pane) || template.state !== pane.state ||
      originals.length !== rows.length || !originals.every((row, i) => matches(row, rows[i]!))) return null;
  const styles = template.children?.filter(stageFoot), hidden = pane.children?.filter(stageFoot);
  if (styles?.length !== 1 || hidden?.length !== 1) return null;
  const mark = styles[0]!, old = hidden[0]!;
  if (!placed(mark) || mark.role || mark.control || mark.pin || mark.clip || mark.children || mark.depth ||
      mark.box[0] < 0 || mark.box[1] < 0 || edge(mark) > width(pane) || foot(mark) > height(pane) ||
      !mark.icon || !COMMITTED.parts[iconPart(mark.icon)] || !mark.icon_h || !(mark.icon_h > 0 && mark.icon_h <= height(mark)) ||
      mark.gap === undefined || !(mark.gap >= 0 && mark.gap < width(mark)) ||
      old.hidden !== true || old.name !== mark.name || old.control || old.role || old.children || old.clip || old.pin ||
      old.icon !== mark.icon || old.icon_h !== mark.icon_h || old.gap !== mark.gap ||
      old.box?.length !== mark.box.length || !mark.box.every((n, i) => old.box![i] === n)) return null;
  return { icon: mark.icon, icon_h: mark.icon_h, gap: mark.gap };
}

// Do not inherit a previous offer's fitted share, words, picture or variables.
// Use the row's rank type for stats and the pane's foot type for annotations.
function label(file: LayoutFile, pattern: Part, name: string, line: Line, room: number, tight = false): Part | null {
  if (!hasWords(line.key) || !pattern.size || !pattern.style || !(room > 0)) return null;
  const size = sizeAt(pattern, file);
  const measure = lineMeasure(pattern.style);
  const text = words(line.key, line.vars);
  if (!measure || !text || size < sizeAt({ size: floors.text_pt, scales: true }, file)) return null;
  const leading = pattern.line_height ?? LINE_HEIGHT;
  const span = tight ? Math.ceil(measure(text, size)) + gap : room;
  if (span > room) return null;
  const el: Part = {
    name, text_key: line.key, vars: { ...line.vars }, style: pattern.style, align: 'center',
    size, scales: false, line_height: leading, lines: 1, box: [0, 0, span, halfUp(leading * size)],
  };
  if (measure(text, size) <= span) return el;
  el.lines = 2;
  const rows = linesTold(el, file, text);
  if (!rows?.length || plain(rows.join(' ')) !== plain(text) || rows.some(r => measure(r, size) > span)) return null;
  el.lines = rows.length;
  el.box[3] = halfUp(rows.length * size * leading);
  const final = linesTold(el, file, text);
  return final && final.length === rows.length && final.every((r, i) => r === rows[i]) ? el : null;
}

// The head retains the dealt badges, well and icon. Name above a single
// centred line of element, rank change and pips. The pulse still belongs to
// the left selector, not to a second depth mark in the preview.
function interior(file: LayoutFile, state: State, card: HandCard, row: Part, pane: Part, patterns: Part[],
  fallback: () => ReturnType<typeof heldMark>) {
  const { kind, item, isNew, rank } = card;
  if (item === null || (kind !== 'weapon' && kind !== 'relic') || row.name !== 'card ' + item) return null;
  // The fitted New badge replaces a second reading on the deal. Keep the
  // matching rank as a type sample for this private copy of the held pane.
  const children = structuredClone(row.children ?? []), hand = state.run.overlay;
  if (isNew && rank === 1 && !card.held && item !== state.meta.start.loan &&
      hand?.kind === 'hand' && hand.handNo === FIRST && hand.op === FIRST) {
    const ranks = children.filter(e => e.name.endsWith(' rank words'));
    const sample = ranks.length === 1 ? ranks[0] : undefined;
    const badges = children.filter(e => placed(e) && e.text_key === 'run.card.badge_new');
    if (sample?.hidden === true && sample.text_key === 'run.card.rank_new' &&
        sample.text === undefined && !sample.children && !sample.icon && !sample.part &&
        !sample.control && !sample.pin && !sample.clip && !sample.role &&
        badges.length === 1 && badges[0]?.part && words(sample.text_key) === words('run.card.badge_new')) {
      delete sample.hidden;
    }
  }
  const source = children.filter(placed);
  const title = one(source, ' name'), art = one(source, ' art'), well = one(source, ' well');
  const change = one(source, ' rank words'), pips = one(source, ' rank'), element = one(source, ' kind');
  const tags = source.filter(e => e.name.startsWith('badge '));
  const rule = one(patterns, ' foot rule');
  const note = patterns.find(e => e.text_key?.startsWith('run.card.partner_'));
  const portrait = patterns.find(e => e.picture && / picture \d+$/.test(e.name));
  if (!title || !well || !art?.picture || itemOf(art.picture) !== item || !pips || !change ||
      !note || !rule?.fill || !title.size || saidBy(title) !== nameOf(item) || !tags.length ||
      !Number.isInteger(rank) || rank < 1 || rank > settingNumber('rank_cap') || isNew !== (rank === 1) ||
      source.some(p => p.role || p.control || p.clip || (p.children?.length && p !== pips)) ||
      art.box[0] < well.box[0] || art.box[1] < well.box[1] || edge(art) > edge(well) || foot(art) > foot(well)) return null;
  const told = cardTold(state, card);
  const fresh = isNew ? item === state.meta.start.loan ? FOUND : 'run.card.badge_new' : null;
  const keys = tagsOf('run.card.badge_' + kind, fresh, told, card.held);
  if (keys.length !== tags.length || tags.some((tag, i) => tag.text_key !== keys[i] || tag.box[0] < 0 ||
      saidBy(tag) !== words(keys[i]!) || !tag.part || !tag.size || tag.box[1] !== -height(tag) / 2 ||
      edge(tag) > width(pane) || (i > 0 && edge(tags[i - 1]!) > tag.box[0]))) return null;
  const rankWord = isNew ? key('run.card.rank_new') : key('run.card.rank_change', { from: rank - 1, to: rank });
  if (saidBy(change) !== words(rankWord.key, rankWord.vars)) return null;
  if (kind === 'weapon') {
    const affinity = factsOf(item)?.element;
    if (!affinity || !element || element.text_key !== 'card.element.' + affinity.toLowerCase()) return null;
  } else if (element) return null;
  const marks = pips.children?.filter(placed);
  if (!marks || marks.length !== settingNumber('rank_cap') ||
      marks.some((p, i) => p.part !== 'pips' || !p.state?.includes(i < rank ? 'filled' : 'empty') ||
        p.box[0] < 0 || p.box[1] < 0 || edge(p) > width(pips) || foot(p) > height(pips) ||
        p.role || p.control || p.children?.length || (i && edge(marks[i - 1]!) > p.box[0]))) return null;
  for (const pip of marks) { delete pip.depth; delete pip.at_depth; }
  // As on the generated hand, distinguish the gained pip even in stills.
  marks[rank - 1]!.state = 'star filled';

  const pad = Math.ceil(kitInset(pane, file)), air = kitInset({}, file);
  const inner = width(pane) - pad * 2;
  const beside = inner - width(well) - air;
  const rankLine = label(file, change, 'bay rank change', rankWord, beside, true);
  if (!rankLine || beside <= 0) return null;
  const info = element ? [element, rankLine, pips] : [rankLine, pips];
  const lineWidth = info.reduce((w, p) => w + width(p), 0) + (info.length - 1) * air;
  const lineHeight = Math.max(...info.map(height));
  const titleSize = sizeAt(title, file), titleWidth = lineMeasure(title.style);
  // A carried weapon's rise can be wider than the space beside its art.
  // Keep the whole line together below the well and charge its full height.
  const under = kind === 'weapon' && !isNew && lineWidth > beside;
  if (lineWidth > (under ? inner : beside) || !titleWidth || titleWidth(saidBy(title), titleSize) > beside) return null;
  title.align = 'center';
  title.size = titleSize;
  title.scales = false;
  title.lines = 1;
  title.box[2] = beside;
  title.box[3] = Math.max(height(title), halfUp(titleSize * (title.line_height ?? LINE_HEIGHT)));
  const stack = height(title) + (under ? 0 : air + lineHeight);
  const head = Math.max(height(well), stack);
  art.box[0] += pad - well.box[0];
  art.box[1] += (head - height(well)) / 2 - well.box[1];
  well.box[0] = pad;
  well.box[1] = (head - height(well)) / 2;
  title.box[0] = edge(well) + air;
  title.box[1] = (head - stack) / 2;
  const lineTop = (under ? head : foot(title)) + air;
  let x = under ? pad + (inner - lineWidth) / 2 : title.box[0] + (beside - lineWidth) / 2;
  for (const p of info) {
    p.box[0] = x;
    p.box[1] = lineTop + (lineHeight - height(p)) / 2;
    x = edge(p) + air;
  }
  const parts: Part[] = [well, art, title, ...info];
  let y = under ? lineTop + lineHeight : head;
  function divide(name: string) {
    const stroke = structuredClone(rule!);
    stroke.name = name;
    stroke.box = [pad, y + ((parts[parts.length - 1]?.lines ?? 1) > 1 ? air : gap), inner, height(stroke)];
    parts.push(stroke);
    y = foot(stroke);
  }
  function below(el: Part) {
    const last = parts[parts.length - 1]!;
    el.box[0] = pad;
    el.box[1] = y + ((last.lines ?? 1) > 1 ? air : gap);
    parts.push(el);
    y = foot(el);
  }
  const body = bodyLines(kind, item, rank, state.meta.level.land);
  if (!body.length) return null;
  divide('bay head rule');
  for (const [i, line] of body.entries()) {
    const el = label(file, change, 'bay body ' + i, line, inner);
    if (!el || (isNew && i === 0 && (el.lines ?? 1) > 2)) return null;
    below(el);
  }
  // Same stage-card convention as hand-detail.saysOf: stage word, name
  // and actual gain. No second "Your mount gains {stage}" with the same name.
  if (told.mount) {
    const { id, stage } = told.mount;
    const prefix = 'card.mutation.' + id;
    const mount = patterns.find(stageFoot) ?? fallback();
    if (!mount?.icon || !mount.icon_h || mount.gap === undefined) return null;
    divide('bay stage rule');
    for (const line of [key('card.mutation.stage', { n: stage }), key(prefix + '.name'), key(prefix + '.line')]) {
      const pattern = line.key === prefix + '.name' ? { ...note, style: title.style } : note;
      const el = label(file, pattern, 'bay ' + line.key, line, inner);
      if (!el) return null;
      if (line.key === 'card.mutation.stage') {
        el.icon = mount.icon;
        el.icon_h = mount.icon_h;
        el.gap = mount.gap;
      }
      below(el);
    }
  }
  const partner = partnerLine(kind, item, state.build);
  if (partner) {
    const ids = partnerItems(kind, item, state.build);
    if (!portrait || !ids.length) return null;
    const evo = label(file, note, 'bay evo', key('run.card.partner_evo'), inner, true);
    if (!evo) return null;
    const icons = ids.map(id => {
      const icon = structuredClone(portrait);
      icon.name = 'bay partner ' + id;
      showItem(icon, id);
      return icon;
    });
    const lead = width(evo) + gap + icons.length * (width(portrait) + gap);
    const line = label(file, note, 'bay partner', partner, inner - lead, true) ??
      label(file, note, 'bay partner', partner, inner - lead);
    if (!line) return null;
    const group = [evo, ...icons, line], tall = Math.max(...group.map(height));
    x = pad + (inner - lead - width(line)) / 2;
    y += air;
    for (const p of group) {
      p.box[0] = x;
      p.box[1] = y + (tall - height(p)) / 2;
      parts.push(p);
      x = edge(p) + gap;
    }
    y += tall;
  }
  const start = Math.max(pad, Math.max(...tags.map(foot)) + air);
  const room = height(pane) - pad - start;
  if (y > room) return null;
  for (const p of parts) {
    p.box[1] += start + (room - y) / 2;
    if (!placed(p) || p.box[0] < pad || p.box[1] < start || edge(p) > width(pane) - pad ||
        foot(p) > height(pane) - pad || p.role || p.control || p.clip) return null;
    const text = saidBy(p);
    if (text) {
      const measure = lineMeasure(p.style, undefined, p.tracking_em);
      const lines = linesTold(p, file, text) ?? [text];
      const taken = p.icon ? iconWidth(COMMITTED, { part: iconPart(p.icon), pt: 1 }, p.icon_h!) + p.gap! : 0;
      if (!measure || lines.length > (p.lines ?? 1) || (p.icon_h ?? 0) > height(p) ||
          sizeAt(p, file) < sizeAt({ size: floors.text_pt, scales: true }, file) ||
          lines.some(r => measure(r, sizeAt(p, file)) + taken > width(p))) return null;
    }
  }
  return [...parts, ...tags];
}

function identity(state: State, ui: RunUiFacts) {
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand' || hand.banishAsk !== null || state.run.pause !== null || state.run.end !== null ||
      state.run.gateTick < hand.inputFrom || ui.controllerLost || ui.handMode !== 'pick' || ui.handFocus != null ||
      ui.handMoment?.name !== 'rest' || ui.handMoment.before != null || ui.handOpen == null ||
      !Number.isInteger(ui.handOpen) || !hand.cards[ui.handOpen]) return null;
  return JSON.stringify([hand, ui.handOpen, state.meta.level.land, state.meta.start.loan,
    state.charges, state.build, ui.handMoment, ui.lesson, ui.lessonsSeen]);
}

/**
 * Supply the actual bound frame BEFORE a held sheet, with its actual open
 * pane, at rest. Re-prepare after any change to the offer, frame or open row.
 * The caller retains the stock route for a declined host or a tool caption.
 * Release returns the supplied rest frame itself. No state or UI writes.
 */
export function preparePillarBay(file: LayoutFile | null, state: State, ui: RunUiFacts): Draw | null {
  if (!file || file.screen_id !== HAND_SCREEN || file.shape !== 'ipad' ||
      file.text_scale !== Math.max(...textScales()) || ui.handDetail != null) return null;
  const hand = state.run.overlay, stamp = identity(state, ui);
  if (stamp === null || hand?.kind !== 'hand' || hand.cards.length !== settingNumber('hand_size') ||
      new Set(hand.cards.map(card => card.item)).size !== hand.cards.length) return null;
  const whole = handWhole(file.elements), rows = handCards(file.elements);
  if (!whole || whole.whole.name !== PANE || whole.whole.off || whole.row !== rows[ui.handOpen!] ||
      whole.whole.control !== 'card:' + ui.handOpen ||
      file.elements.filter(e => e.name === PANE).length !== 1 ||
      file.elements.some(e => e.name.startsWith('detail '))) return null;
  const pane = whole.whole, index = file.elements.indexOf(pane);
  const safe = designBox(file.shape);
  if (!placed(pane) || index < 0 || rows.length !== hand.cards.length || pane.clip || pane.box[1] < safe.y ||
      rows.filter(r => r.state === pane.state).length !== 1 ||
      edge(pane) > safe.x + safe.width || foot(pane) > safe.y + safe.height) return null;
  const patterns = (pane.children ?? []).filter(placed);
  const current = one(patterns, ' name'), selected = hand.cards[ui.handOpen!]!.item;
  const art = one(patterns, ' art');
  if (!current || !selected || saidBy(current) !== nameOf(selected) || !art?.picture ||
      itemOf(art.picture) !== selected || patterns.some(p => p.role || p.control || p.clip)) return null;
  const offers: Part[][] = [];
  const fallback = () => heldMark(file, pane, rows, state, ui);
  for (const [i, row] of rows.entries()) {
    if (!placed(row) || !file.elements.includes(row) || row.off || row.clip || row.box[0] < safe.x ||
        (row.control !== undefined && row.control !== 'card:' + i) ||
        width(row) !== width(pane) || height(row) < floors.finger_pt ||
        edge(row) + floors.finger_pt / 2 > pane.box[0] + kitInset(pane, file) ||
        row.box[1] < pane.box[1] || foot(row) > foot(pane) || (i && row.box[1] < foot(rows[i - 1] as Part))) return null;
    const made = interior(file, state, hand.cards[i]!, row, pane, patterns, fallback);
    if (!made || made.some(e => e.name.startsWith('badge ') &&
        (e.box[1] + pane.box[1] < safe.y || e.box[0] + pane.box[0] < edge(row) + floors.finger_pt / 2))) return null;
    offers.push(made);
  }
  const host = JSON.stringify(file);
  return (frame, now, facts) => {
    if (identity(now, facts) !== stamp || JSON.stringify(frame) !== host) return null;
    const held = facts.handDetail;
    if (!held) return frame;
    if (!('card' in held) || !Number.isInteger(held.card) || !offers[held.card]) return null;
    const elements = frame.elements.slice();
    elements[index] = { ...elements[index]!, children: structuredClone(offers[held.card]!) };
    return { ...frame, elements };
  };
}
