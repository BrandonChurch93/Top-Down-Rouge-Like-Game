// Private first-offer proof, not a registered layout. 037:2,4–8; 038:3–5.
// The live binder supplies the tools, the lesson binder the one plate, and
// captureHandFaces all card facts. The host still owns every press and seal.
// Use the same measurement conventions and transit contract as lay-clerestory.
import type { HandFrame } from '../app/hand-submit';
import styles from '../data/ui/styles.json';
import { settingNumber } from '../data/index';
import { views } from '../data/views';
import { toolTold, type ToolTold } from '../sim/cards/told';
import { bindHud } from './bind';
import { bound, boundHandFrame } from './bound';
import { firstHandLesson, handLessonLaid, handLessonPlates } from './binders/first-hand-lesson';
import { captureHandFaces } from './binders/g2/hand-face';
import type { TransitDraw, TransitPage } from './binders/g2/hand-transit';
import { oneOpen, REASON } from './binders/hand-detail';
import { cardFallShare, entranceTravel, handCards, handRestStrip } from './binders/hand-parts';
import { clerestoryLook, layPaint, MUTATION_TAG, uprightCarrier } from './binders/level_up';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import type { Line } from './card-lines';
import { pctOf } from './chest-extras';
import { compose, type Composed, type Item } from './compose';
import { iconWidth } from './beside';
import { HAND_STANDARD } from './flow';
import type { HandParts } from './hand-moment';
import { lightXp } from './hand-xp';
import { itemOf, showItem } from './item-art';
import { COMMITTED, frameIn, wellOf } from './kit-register';
import q from './lay-clerestory.inputs.json';
import inputs from './lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { linesFallen, linesTold } from './line-break';
import { lineMeasure, needOf, saidBy, wordWidth } from './own-words';
import { inkAir, kitInset } from './sheet-inset';
import { capsOf, deepTail, lineBase } from './strip-words';
import { sizeAt } from './text-size';
import { blockRect, designBox, layoutWindow, pinnedRect, textScales, type Rect } from './window-rule';
import { hasWords, nameOf, words } from './words';

const family = 'upright_phone', safe = designBox(family);
const { picks: p, rule, floors } = inputs;
const clear = rule.rows_clear_pt, focus = styles.focus_ring;
const guard = focus.offset + focus.dark_w + focus.gold_w + clear;
const pad = q.face_in_pt, pitch = p.line_height;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const norm = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const foot = (e: E) => e.box![1] + e.box![3];
const key = (text_key: string): E => ({ name: text_key, text_key });
const word = (l: Line): E => ({ ...key(l.key), vars: { ...l.vars } });
const named = (name_id: string): E => ({ name: name_id + ' name', name_id });
const half = (v: number) => Math.ceil(v * 2) / 2;
const readLine = half(floors.text_pt * pitch);
const middle = safe.x + safe.width / 2;
type Face = ReturnType<typeof captureHandFaces>[number];
type Fit = { laid: LayoutFile; reason?: string; defer: boolean;
  standing: ((page: Composed, frame: HandFrame) => TransitPage | null) | null };

function requireFit(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error(reason);
}
function width(e: E, style: string, size: number) {
  const measure = lineMeasure(style);
  requireFit(measure && saidBy(e) && (!e.text_key || hasWords(e.text_key)), 'unmeasured ' + e.name);
  return Math.ceil(measure(saidBy(e), size));
}

// Neither the compositor nor a browser is allowed to shrink a line.
// Ask both wrappers, including the pair before a hanging space.
function label(file: LayoutFile, e: E, style: string, size: number, box: number[], lines = 1, leading = pitch) {
  const out: E = { ...e, style, size, scales: false, align: 'center', line_height: leading, lines, box };
  const s = saidBy(out), measure = lineMeasure(style), demand = needOf(out, file);
  requireFit(s && (!e.text_key || hasWords(e.text_key)) && size >= floors.text_pt && measure && demand
    && demand.lines <= lines && demand.height <= box[3], 'height ' + e.name);
  for (const row of [linesFallen(out, file, s), linesTold(out, file, s)]) {
    const parts = row ?? [s];
    requireFit(parts.length <= lines && norm(parts.join(' ')) === norm(s)
      && parts.every((t, j) => Math.max(measure(t, size, j < parts.length - 1), wordWidth(out, file, t) ?? Infinity) <= box[2]),
    'width ' + e.name);
  }
  return out;
}


function detail(o: Face) {
  requireFit(o.card.item && o.partner && o.rankWord && o.body.length, 'detail facts');
  const owner = [named(o.card.item), word(o.rankWord), ...(o.element ? [word(o.element)] : [])];
  // The description remains on the face. The remaining lines are the live
  // stat deltas, not a second calculation of the pick.
  const stats = o.body.slice(1).map(line => [word(line)]);
  if (!o.mount) return [owner, ...stats, [word(o.partner)]];
  return [[...owner, word(o.mount.stageWord)], ...stats,
    [word(o.mount.name), word(o.partner)], [word(o.mount.benefit)]];
}
function inspection(file: LayoutFile, rows: E[][], top: number, height: number): E {
  const inset = kitInset({}, file), size = floors.text_pt, children: E[] = [];
  let y = 0;
  for (const [i, row] of rows.entries()) {
    const style = i ? 'small' : 'small_gold';
    const spans = row.map(e => width(e, style, size));
    let x = (safe.width - spans.reduce((s, v) => s + v, 0) - (spans.length - 1) * inset) / 2;
    requireFit(row.length && x >= inset, 'read width ' + row[0]?.name);
    for (const [j, e] of row.entries()) {
      children.push(label(file, e, style, size, [x, y, spans[j], readLine]));
      x += spans[j] + inset;
    }
    y += readLine + p.tag_gap_pt;
  }
  const air = (height - y + p.tag_gap_pt) / 2;
  requireFit(air >= inset, 'read height');
  for (const e of children) e.box![1] += air;
  return { name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
    box: [safe.x, top, safe.width, height], children };
}

function rect(e: E): Rect {
  const [x, y, width, height] = e.box!;
  return { x, y, width, height };
}

// The same block in points occupies different numbers of backing pixels.
// Check its actual window placement, not a particular device density.
type Window = ReturnType<TransitDraw['core']['window']>;
type Layout = ReturnType<TransitDraw['core']['layout']>;
export function firstCarrier(win: Window, lay: Layout) {
  if (win.touch && win.name === null && lay.family === family && lay.scale === 1
      && lay.pxPerUnit === win.deviceScale && Object.values(win.insets).every(n => n === 0)
      && same(layoutWindow(win), lay)) return 'zero';
  return uprightCarrier(win, lay);
}

function build(original: LayoutFile, draw: TransitDraw, opening = false): LayoutFile {
  const { core: c, state, facts: ui, room, view, flashing } = draw;
  const file = room.file, screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const h = state?.run.overlay, m = ui.handMoment;
  requireFit(state && state === c.state() && ui === c.ui() && view === c.view() && flashing === c.flashing()
    && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && h.level === 2 && state.xp.handsShown === h.handNo
    && ui.handOpen === null && !oneOpen(file.elements) && ui.handChain?.from === 1 && ui.handChain.to === 1
    && !state.xp.handQueue.length && !state.run.pause && !state.run.frozen && !state.run.end && !h.banishAsk
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    && !c.fixed() && !c.halted() && !c.holding() && !c.asking() && !c.review && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && !ui.handFocus && !ui.handLessonBefore && clerestoryLook(ui)
    && ui.lesson?.device === 'touch' && ui.handMode === 'pick' && c.window().touch && draw.contact !== 'mixed'
    && m && !m.before && m.chosen == null && !m.parts.swap && m.parts.cards.length === h.cards.length
    && (opening ? m.name === 'entrance' && m.by === null && m.step !== null && m.steps !== null
        && m.step >= 0 && m.step < m.steps && state.run.gateTick <= h.inputFrom
        && !ui.handDetail && !draw.contact && !draw.previous && m.parts.flight == null && !m.parts.slotLit
        && m.parts.cards.every(a => !a.fall && a.pulse == null)
      : state.run.gateTick >= h.inputFrom && m.name === 'rest' && m.parts.tools === 1
        && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall && a.pulse == null)), 'wrong phase');
  const win = c.window(), carrier = firstCarrier(win, lay);
  requireFit(win.name === null && (carrier === 'zero' || (!opening && carrier === 'reference')) && pct === 100 && within(lay.block, lay.safe)
    && file.shape === family && file.text_scale === textScales()[0] && pctOf(file.text_scale) === pct
    && file === loadedLayout(screen.id, screen.moment, family, pct) && file === room.sibling(screen.moment)
    && same(original, bound(screen.id, file, state, ui, true, room.sibling, view, flashing)), 'wrong carrier');
  return columns(original, file, state, ui, win, lay, flashing, opening, c.shut);
}

// The unit-density presenter binds its opening through ordinary upright
// gear. Share only the paint and measurement; it cannot grant a press.
export function unitEntrance(original: LayoutFile, file: LayoutFile, state: NonNullable<TransitDraw['state']>,
  ui: TransitDraw['facts'], win: Window, lay: Layout, flashing: string) {
  const h = state.run.overlay, m = ui.handMoment;
  if (h?.kind !== 'hand' || h.handNo !== 1 || ui.handOpen !== null || oneOpen(file.elements)
      || !clerestoryLook(ui) || m?.name !== 'entrance' || m.step == null || m.steps == null
      || m.step < 0 || m.step >= m.steps || state.run.gateTick > h.inputFrom
      || firstCarrier(win, lay) !== 'zero' || !within(lay.block, lay.safe)) return null;
  try {
    return columns(original, file, state, ui, win, lay, flashing, true);
  } catch {
    return null;
  }
}

function columns(original: LayoutFile, file: LayoutFile, state: NonNullable<TransitDraw['state']>,
  ui: TransitDraw['facts'], win: Window, lay: Layout, flashing: string, opening: boolean, shut?: (id: string) => boolean) {
  const screen = HAND_STANDARD, pct = 100, carrier = firstCarrier(win, lay), m = ui.handMoment!, h = state.run.overlay;
  requireFit(h?.kind === 'hand', 'missing hand');
  const due = firstHandLesson(state, ui);
  requireFit(due?.moment === HAND_MOMENTS.first && same(due.keys, [FIRST_CARD, CARD_TOOLS])
    && same(handLessonLaid(state, ui, screen, family, pct), [FIRST_CARD])
    && !ui.lessonsSeen?.includes(FIRST_CARD) && !ui.lessonsSeen?.includes(CARD_TOOLS), 'wrong lesson');
  const lesson = loadedLayout(screens[0], due.moment, family, pct), hud = loadedLayout('hud', 'hud_wave', family, pct);
  requireFit(lesson && hud, 'missing held file');
  const units = platesOf(original.elements).filter(u => !u.plate.hidden);
  requireFit(units.length === 1 && units[0].lines.length === 1, 'first plate only');
  const { plate, lines: [lessonWord] } = structuredClone(units[0]);
  const need = needOf(lessonWord, lesson);
  requireFit(plate.children?.includes(lessonWord) && plate.part === 'plate.lesson'
    && !lessonWord.hidden && !lessonWord.depth && lessonWord.text_key === FIRST_CARD
    && need?.lines === 1 && need.height <= lessonWord.box![3]
    && (wordWidth(lessonWord, lesson) ?? Infinity) <= lessonWord.box![2], 'lesson text');
  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  // Free play deals different items and orders. Check the facts this face
  // needs, then let the column solver measure the actual offer.
  requireFit(faces.length === settingNumber('hand_size') && hosts.length === faces.length
    && faces.every(o => !!o.card.item && (o.card.kind === 'weapon' || o.card.kind === 'relic')
      && !o.card.held && !o.loan && !o.told.ready
      && o.partners.length === 1 && !!o.partner && !!o.rankWord && o.body.length > 0
      && same(o.badges, [...(o.card.isNew ? ['run.card.badge_new'] : []), ...(o.mount ? [MUTATION_TAG] : [])])), 'outside offer');
  const strip = structuredClone(hud.elements.filter(e => e.role !== 'pause' && (e.pin || e.role || e.style)));
  bindHud(strip, state);
  const on = handRestStrip(strip), slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const bar = on.find(e => e.part === 'bar.xp.track');
  const roots = structuredClone(original.elements), [field, pause, dim] = roots;
  const tools = roots.filter(e => e.kind === 'tool' && (opening || !e.hidden)), order = inputs.tools.order as (keyof ToolTold)[];
  // The ordinary binder has already faded the four tools. Strip only its
  // exact mask on this private copy so the shared solver sees every home.
  if (opening) for (const tool of tools) {
    requireFit((tool.hidden ? 0 : tool.opacity ?? 1) === m.parts.tools, 'foreign tool mask');
    delete tool.hidden;
    delete tool.opacity;
  }
  requireFit(field.bleed && pause.role === 'pause' && pause.state === 'dimmed' && dim.dim === 'play'
    && slots.filter(e => !e.hidden && e.part === 'slot.hud').length === 12
    && slots.every(e => e.hidden || (e.box && e.pin === 'top_left'))
    && bar?.box && bar.pin === 'span_top' && tools.length === order.length
    && tools.every((t, i) => t.name === 'tool ' + order[i]
      && t.children?.some(a => a.part?.startsWith('badge.count') && a.box?.[1] === 0)), 'carrier parts');
  const k = lay.pxPerUnit, origin = blockRect(lay, { x: 0, y: 0, width: 0, height: 0 }).y;
  const hudTop = pinnedRect(lay, rect(bar), 'span_top').y;
  // Tools are block-relative; the XP track is pinned to the safe window.
  // Translate the entire group, including the skip payout and touch owners.
  const bottomTarget = lay.heightPx - Math.max(hudTop, lay.insetsPx.bottom + rule.inset_plus_pt * k);
  const move = (bottomTarget - Math.max(...tools.map(t => end(blockRect(lay, rect(t)))))) / k;
  for (const tool of tools) tool.box![1] += move;
  const counts = Math.min(...tools.map(t => t.box![1]));
  const outer = lay.heightPx - Math.max(...tools.map(e => end(blockRect(lay, rect(e)))));
  const floor = lay.insetsPx.bottom + rule.inset_plus_pt * k;
  requireFit(hudTop === lay.safe.y && hudTop > 0 && outer >= floor
    && Math.abs(outer - Math.max(hudTop, floor)) <= rule.within_pt * k, 'outer margins');
  const heading = key('run.card.title'), plateWidth = width(heading, 'title', q.title_pt) + 2 * p.plate_pad_pt[0];
  const slotFoot = Math.max(...slots.filter(e => !e.hidden).map(e => end(pinnedRect(lay, rect(e), 'top_left'))));
  const ceiling = (slotFoot - origin) / k;
  requireFit(plateWidth <= inputs.heading.plate_max_pt, 'heading width');
  const title = label(file, heading, 'title', q.title_pt,
    [middle - plateWidth / 2, ceiling + 2 * clear, plateWidth, q.title_pt], 1, 1);
  const level = { ...key('run.hud.level'), vars: { run_level: state.xp.level } };
  const pillWidth = width(level, 'number', p.pill_letters_pt) + 2 * p.pill_pad_pt;
  const pill: E = { ...label(file, level, 'number', p.pill_letters_pt,
    [middle - pillWidth / 2, foot(title) + 2 * clear, pillWidth, q.pill_height_pt]), part: 'pill.dark', name: 'head pill' };

  const tags = hosts.flatMap(e => e.children ?? []).filter(e => e.part === 'pill.dark.plain' && e.style === 'badge_gold');
  const fresh = tags.find(e => e.text_key === 'run.card.badge_new')!, mutation = tags.find(e => e.text_key === MUTATION_TAG)!;
  requireFit(fresh.box && mutation.box && mutation.icon === 'icon.horseshoe' && fresh.box[3] === mutation.box[3], 'tags');
  const rise = -fresh.box[1], inset = kitInset({}, file), well = q.icon_pt + 2 * clear;
  requireFit(rise === fresh.box[3] / 2 && !frameIn(COMMITTED, 'floor.parchment')
    && COMMITTED.parts['floor.parchment']?.kind === 'piece', 'rail ground');
  const nameLines = 2, titleH = half(nameLines * q.name_pt * pitch);
  const descH = half(q.lines * q.description_pt * pitch), gainH = half(q.gain_lines * q.description_pt * pitch);
  // A mutation narrowly spans the frame cap. Keep its accompanying New at
  // the head of the well, above the kind, rather than shortening either.
  const tagY = rise + pad, kindY = tagY + fresh.box[3] + p.tag_gap_pt;
  const kindH = half(p.kind_pt * pitch) + clear;
  const wellY = kindY + kindH + p.tag_gap_pt, partnerY = wellY + well + p.tag_gap_pt;
  const nameY = partnerY + p.partner_pt + p.tag_gap_pt, pipsY = nameY + titleH + p.tag_gap_pt;
  const frameH = pipsY + p.pip_pt + pad - rise;
  const railH = Math.max(q.card_height_pt - frameH, inset * 2 + descH + gainH + 2 * p.tag_gap_pt + 2 * clear);
  const railY = rise + frameH, total = railY + railH;
  // FIRST_CARD is the only instruction. Balance to its actual cap line,
  // not the top of the metal plate. Keep the same gaps while inspecting.
  const letter = sizeAt(lessonWord, lesson), style = styles.styles.small_bold;
  const capHeight = capsOf(letter * k, style.weight);
  requireFit(capHeight && lessonWord.style === 'small_bold', 'lesson cap metric');
  const air = lessonWord.box![1] + (lessonWord.box![3] - capHeight / k) / 2;
  // On the inset phone the balanced lower gap cannot hold the longest
  // read. Reserve it above the fingers, inside the centred group, even
  // at rest so opening and closing a read never moves an owner.
  const above = carrier === 'reference', details = faces.map(detail);
  const told = toolTold(state, h);
  const captions = order.map(id => {
    const reason = REASON[told[id]](id);
    return [[key('run.card.help_' + id)], ...(reason ? [[key(reason)]] : [])];
  });
  const lines = Math.max(...details.concat(captions).map(rows => rows.length));
  const high = 2 * inset + lines * readLine + (lines - 1) * p.tag_gap_pt;
  const between = above ? high + 2 * guard : q.hint_to_tag_pt;
  const gap = Math.round(counts - foot(pill) - total - between - plate.box![3] + air) / 2;
  const top = counts - gap - total, bottom = top + total;
  plate.box![1] = top - between - plate.box![3];
  requireFit(plate.box![1] - foot(pill) >= clear && top - foot(plate) >= guard, 'lesson gutters');
  const y = (above ? foot(plate) : bottom) + guard, height = above ? high : counts - guard - y;
  const reads = details.map(rows => inspection(file, rows, y, height));
  const help = captions.map(rows => inspection(file, rows, y, height));
  const read = ui.handDetail;
  const sheet = !read ? null : 'card' in read ? reads[read.card] : help[tools.findIndex(t => t.name === read.tool)];
  requireFit(!read || sheet, 'detail owner');

  const sides = faces.map((_, i) => [i === 0 ? inset : clear, i === faces.length - 1 ? inset : clear]);
  // Solve whole-point columns against the actual two wrappers. A minimum
  // is not enough if a balanced break changes at a wider candidate.
  function fits(o: Face, i: number, w: number) {
    const inside = w - 2 * pad, room = w - sides[i][0] - sides[i][1];
    if (inside < well || w < floors.finger_pt) return false;
    try {
      label(file, named(o.card.item!), 'ink_name', q.name_pt, [0, 0, inside, titleH], nameLines);
      label(file, word(o.effect), 'ink_text', q.description_pt, [0, 0, room, descH], q.lines);
      if (o.mount) label(file, word(o.mount.gains), 'ink_text', q.description_pt, [0, 0, room, gainH], q.gain_lines);
      return true;
    } catch { return false; }
  }
  const min = Math.ceil(well + 2 * pad), budget = safe.width - guard * (faces.length - 1);
  const pool = Array.from({ length: budget - min * faces.length + 1 }, (_, i) => min + i);
  const possible = faces.map((o, i) => pool.filter(w => fits(o, i, w)));
  let widths: number[] = [], cost = Infinity;
  for (const a of possible[0]) for (const b of possible[1]) {
    const last = budget - a - b;
    if (!possible[2].includes(last)) continue;
    const score = a * a + b * b + last * last;
    if (score < cost) { widths = [a, b, last]; cost = score; }
  }
  requireFit(widths.length === faces.length, 'column minima ' + possible.map(v => v[0]).join('/'));
  let x = safe.x;
  const cards = faces.map((o, i): E => {
    const w = widths[i], inside = w - 2 * pad, host = hosts[i], parts: E[] = [];
    const frame = frameIn(COMMITTED, host.part!, host.slice_pt), gold = frameIn(COMMITTED, 'card.frame.gold', host.slice_pt);
    requireFit(frame && gold && Math.max(frame.band, gold.band) + clear <= pad, 'widest frame');
    const cap = structuredClone(o.mount ? mutation : fresh);
    if (!o.card.isNew && !o.mount) {
      const rank = word(o.rankWord!);
      const span = width(rank, 'badge_gold', sizeAt(cap, file)) + 2 * p.pill_pad_pt;
      Object.assign(cap, rank);
      cap.box![2] = span;
    }
    cap.box = [(w - cap.box![2]) / 2, 0, cap.box![2], cap.box![3]];
    const kind = key(o.kindKey), kw = width(kind, 'ink_text', p.kind_pt);
    if (o.mount && o.card.isNew) parts.push({ ...structuredClone(fresh), box: [(w - fresh.box![2]) / 2, tagY, fresh.box![2], fresh.box![3]] });
    parts.push(label(file, kind, 'ink_text', p.kind_pt, [(w - kw) / 2, kindY, kw, kindH]));
    const pattern = host.children!.find(e => e.name.endsWith(' art'))!;
    const icon = (id: string, box: number[]): E => {
      const e = { name: id + ' art', picture: pattern.picture, fit: pattern.fit, box };
      showItem(e, id);
      requireFit(e.picture && itemOf(e.picture) === id, 'picture ' + id);
      return e;
    };
    const evo = key('run.card.partner_evo'), ew = width(evo, 'badge_gold', floors.text_pt);
    const left = (w - ew - p.partner_gap_pt - p.partner_pt) / 2;
    const evoBox = [left, partnerY, ew, p.partner_pt];
    parts.push({ name: 'well', part: 'well.art', box: [(w - well) / 2, wellY, well, well] },
      icon(o.card.item!, [(w - q.icon_pt) / 2, wellY + clear, q.icon_pt, q.icon_pt]),
      { name: 'evolution', fill: p.shade_fill, box: [...evoBox] },
      label(file, evo, 'badge_gold', floors.text_pt, evoBox),
      icon(o.partners[0], [left + ew + p.partner_gap_pt, partnerY, p.partner_pt, p.partner_pt]),
      label(file, named(o.card.item!), 'ink_name', q.name_pt, [pad, nameY, inside, titleH], nameLines));
    const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
    for (let j = 0; j < n; j++) parts.push({ name: 'pip ' + (j + 1), part: 'pips',
      state: j < o.card.rank ? 'star filled' : 'diamond empty',
      box: [(w - stride * n + p.pip_gap_pt) / 2 + j * stride, pipsY, p.pip_pt, p.pip_pt] });
    requireFit(parts.every(e => e.box![0] >= pad && e.box![0] + e.box![2] <= w - pad
      && e.box![1] >= rise + pad && foot(e) <= railY - pad), 'face inset');
    const [a, b] = sides[i], room = w - a - b;
    const body = label(file, word(o.effect), 'ink_text', q.description_pt, [a, railY + inset, room, descH], q.lines);
    const children: E[] = [{ name: 'face', part: host.part, slice_pt: host.slice_pt, box: [0, rise, w, frameH] },
      cap, ...parts, body];
    if (o.mount) children.push(label(file, word(o.mount.gains), 'ink_text', q.description_pt,
      [a, foot(body) + 2 * p.tag_gap_pt, room, gainH], q.gain_lines));
    requireFit(foot(children.at(-1)!) <= total - inset && cap.box[0] >= 0, 'rail bounds');
    const card = { name: 'card ' + o.card.item, role: 'row', box: [x, top, w, total], children };
    x += w + guard;
    return card;
  });
  const elements: E[] = [field, pause, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt, box: [...title.box!] }, title, pill,
    ...(sheet ? [sheet] : []),
    { name: 'reading rail', part: 'floor.parchment', box: [safe.x, top + railY, safe.width, railH] },
    ...cards, ...tools];
  requireFit(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'lesson occluded');
  elements.push(plate);
  const home = { ...file, elements };
  if (!opening) return home;

  // Prove the same unposed layout as rest, but never construct a standing
  // offer or change the moment. Restore the live strip before its one fade.
  preflight(home, win, lay, shut);
  for (const [i, e] of on.entries()) if (e !== strip[i]) {
    const at = elements.indexOf(e);
    requireFit(at >= 0, 'missing centre');
    elements[at] = strip[i];
  }
  lightXp(bar, m.parts.xpPulse, flashing);
  // Only the heading needs a travel limit. These are independent columns,
  // not successive rows that must shorten each other's rises.
  const travel = entranceTravel(elements, title, [], ceiling + clear, safe.x + safe.width, counts, capsOf);
  requireFit(travel, 'no room for heading');
  layPaint(elements, travel, row => row.children!.filter(e => e.part === 'pips'));
  const moving = boundHandFrame(elements, m, { steady: flashing !== views.hitFlashMostPerS.order[0], travel });
  const first = moving[elements.indexOf(cards[0])];
  const rail = moving.find(e => e.name === 'reading rail')!;
  if (first.hidden) rail.hidden = true;
  else if (first.opacity !== undefined) rail.opacity = first.opacity;
  const shade = elements.find(e => e.name === 'head plate')!;
  const light = m.stage.words?.light ?? 0;
  if (!light) shade.hidden = pill.hidden = true;
  else {
    shade.box = [...moving[elements.indexOf(title)].box!];
    shade.opacity = pill.opacity = light;
    const roll = m.parts.roll, old = roll < 0.5;
    if (old) pill.vars = { run_level: h.level - 1 };
    if (roll > 0 && roll < 1) {
      const [, , w, height] = pill.box!, shift = (height - pill.size!) * Math.abs(0.5 - roll);
      const line: E = { ...pill, name: 'head level', valign: old ? 'top' : 'bottom',
        box: [0, old ? shift : 0, w, height - shift] };
      delete line.part;
      delete line.opacity;
      delete pill.text_key;
      delete pill.vars;
      pill.children = [line];
    }
  }
  return { ...file, elements: backReadings(moving, cards, m.parts) };
}

// One sheet behind all columns. Reserve the last rise before it lights,
// and keep the fall's room until the surviving card fades. Following just
// the visible rows would snap the edge each time a row appeared or left.
export function backReadings(paint: E[], rows: E[], { cards }: HandParts): E[] {
  const rail = paint.find(e => e.name === 'reading rail' && e.part === 'floor.parchment');
  if (!rail?.box || rail.hidden || !rows[0]?.box) return paint;
  const travel = Math.max(...cards.map(c => Math.max(1 - c.rise, c.fall)));
  const t = travel * Math.max(...cards.map(c => c.light));
  // H1 and H2 travel the same quarter-height. Ease ahead of their cubic
  // with zero slope at full reach; absorb the final fraction in the gutter.
  const reach = rows[0].box[3] * cardFallShare(t) * (4 - 3 * t);
  const tools = paint.filter(e => e.kind === 'tool' && e.box);
  const room = Math.min(...tools.map(e => e.box![1])) - foot(rail);
  const extra = Math.min(room, reach) - clear;
  if (extra <= 0) return paint;
  const [x, y, width, height] = rail.box;
  return paint.map(e => e === rail ? { ...e, box: [x, y, width, height + extra] } : e);
}

/** Paint only. The ordinary installation remains the opening witnessed by
 * the route; only a new, visibly submitted rest can grant a landing. */
export function naveEntrance(original: LayoutFile, draw: TransitDraw): LayoutFile | null {
  try {
    return build(original, draw, true);
  } catch {
    return null;
  }
}

const geometry = (page: Composed) => page.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
const right = (r: Rect) => r.x + r.width;
const end = (r: Rect) => r.y + r.height;
const within = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y && right(r) <= right(b) && end(r) <= end(b);
const equal = (r: Rect, b: Rect) => within(r, b) && within(b, r);
const visible = (e: Item): e is Extract<Item, {kind: 'text'}> => e.kind === 'text' && e.alpha > 0 && e.color.alpha > 0;

// Geometry only: no submission, no depth marks, no claim about loaded textures.
function preflight(file: LayoutFile, win: Window, layout: Layout, shut?: (id: string) => boolean) {
  const k = layout.pxPerUnit;
  const page = compose(structuredClone(file), layout, { overScene: true, words, nameOf, scroll: {},
    deviceScale: win.deviceScale, shut, cut: part => COMMITTED.parts[part] !== undefined,
    well: (part, r) => wellOf(COMMITTED, part, r), iconWidth: (part, h) => iconWidth(COMMITTED, part, h) });
  const rows = handCards(file.elements), ink = page.items.filter(visible);
  const targets = page.controls.filter(t => t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'));
  const size = floors.finger_pt * k;
  requireFit(targets.length === rows.length + inputs.tools.order.length && targets.every((t, i) =>
    !t.unseen && equal(t.hit, t.drawn) && Math.min(t.hit.width, t.hit.height) >= size && within(t.hit, layout.safe)
    && targets.slice(i + 1).every(u => right(t.hit) <= u.hit.x || right(u.hit) <= t.hit.x
      || end(t.hit) <= u.hit.y || end(u.hit) <= t.hit.y)), 'touch geometry');
  const rail = file.elements.find(e => e.name === 'reading rail')!, lower = kitInset({}, file);
  const lesson = platesOf(file.elements)[0];
  const a = ink.filter(i => norm(i.text) === norm(words(FIRST_CARD)));
  requireFit(rows.length === settingNumber('hand_size') && a.length === 1
    && !ink.some(t => [words(CARD_TOOLS), words('run.card.hint_read_all')].includes(t.text))
    && page.items.slice(page.items.indexOf(a[0]) + 1).every(i => !i.alpha || end(i.rect) <= a[0].rect.y
      || i.rect.y >= end(a[0].rect) || right(i.rect) <= a[0].rect.x || i.rect.x >= right(a[0].rect)), 'lesson coverage');
  requireFit(a.length === 1 && !a[0].clip && (a[0].fit ?? 1) === 1
    && a[0].sizePx === sizeAt(lesson.lines[0], file) * k
    && norm((a[0].told ?? [a[0].text]).join(' ')) === norm(words(FIRST_CARD)), 'lesson ink');
  const [lx, ly, lw, lh] = lesson.plate.box!;
  const lessonBounds = blockRect(layout, { x: lx, y: ly, width: lw, height: lh });
  requireFit(within(a[0].rect, lessonBounds) && page.items.some(i => i.kind === 'rect'
    && i.piece?.part === 'plate.lesson' && i.alpha > 0 && !i.clip && equal(i.rect, lessonBounds)), 'lesson bounds');
  for (const t of targets) {
    const room = (r: Rect) => Math.max(lessonBounds.y - end(r), r.y - end(lessonBounds));
    requireFit(room(t.hit) >= guard * k && room(t.drawn) >= guard * k
      && t.over.every(i => !i.alpha || (within(i.rect, layout.safe) && room(i.rect) >= clear * k)), 'lesson focus');
  }
  const sheet = file.elements.find(e => e.name === 'inspection');
  const hint = a[0];
  for (const e of sheet?.children ?? []) {
    const [x, y, width, height] = sheet!.box!;
    const r = blockRect(layout, { x, y, width, height });
    const found = ink.filter(v => within(v.rect, r) && norm(v.text) === norm(saidBy(e)));
    requireFit(found.length === 1 && !found[0].clip && (found[0].fit ?? 1) === 1
      && !targets.some(t => within(found[0].rect, t.hit))
      && lineMeasure(e.style, found[0].weight)!(saidBy(e), found[0].sizePx) <= found[0].rect.width
      && found[0].sizePx === k * sizeAt(e, file) && found[0].lines === 1, 'held ink ' + e.name);
  }
  const cap = capsOf(hint.sizePx, hint.weight)!;
  const baseline = hint.caps || hint.ink ? Math.round(hint.rect.y + (hint.rect.height + cap) / 2) : lineBase(hint, 1)!;
  const bounds = (e: E) => blockRect(layout, rect(e));
  const railBounds = bounds(rail), pill = bounds(file.elements.find(e => e.name === 'head pill')!);
  const upper = baseline - cap - (hint.lift ?? 0) - end(pill);
  const lit = page.items.filter(i => i.alpha > 0);
  const parts = (part: string) => lit.filter(i => i.kind === 'rect' && i.piece?.part === part);
  const xp = parts('bar.xp.track'), slots = parts('slot.hud');
  const title = ink.find(i => norm(i.text) === norm(words('run.card.title')))!;
  requireFit(xp.length === 1 && !xp[0].clip && within(xp[0].rect, layout.safe)
    && xp[0].rect.y === layout.safe.y && slots.length === 12
    && slots.every(i => !i.clip && within(i.rect, layout.safe) && end(i.rect) + clear * k <= title.rect.y)
    && !title.clip && within(title.rect, layout.safe) && end(title.rect) + clear * k <= pill.y, 'HUD edges');
  const tools = targets.filter(t => t.id.startsWith('run.card.tool_'));
  const counts = [...parts('badge.count'), ...parts('badge.count.wide')];
  const rims = lit.filter(i => i.kind === 'rect' && i.piece?.part.startsWith('button.round.'));
  requireFit(tools.length === inputs.tools.order.length && counts.length === tools.length && rims.length === tools.length
    && counts.concat(rims).every(i => !i.clip && within(i.rect, layout.safe) && i.rect.y >= end(lessonBounds) + clear * k),
  'tool paint');
  const feet = [...counts, ...rims].map(i => end(i.rect));
  for (const t of tools) {
    const tool = file.elements.find(e => e.name === t.name && e.kind === 'tool')!;
    requireFit(equal(t.drawn, bounds(tool)) && t.drawn.y >= end(lessonBounds) + guard * k, 'tool box');
    feet.push(end(t.hit), end(t.drawn), ...t.over.filter(i => i.alpha).map(i => end(i.rect)));
    for (const child of tool.children ?? []) {
      if (child.hidden) continue;
      const b = rect(child);
      const placed = { x: t.drawn.x + b.x * k, y: t.drawn.y + b.y * k, width: b.width * k, height: b.height * k };
      requireFit(within(placed, layout.safe) && placed.y >= end(lessonBounds) + clear * k, 'tool child');
      feet.push(end(placed));
      if (!child.style) continue;
      const match = ink.filter(i => within(i.rect, placed) && norm(i.text) === norm(saidBy(child)));
      requireFit(match.length === 1 && !match[0].clip && !match[0].ends && !match[0].fade
        && (match[0].fit ?? 1) === 1 && match[0].sizePx === k * sizeAt(child, file), 'tool caption ' + child.name);
    }
  }
  const margin = layout.heightPx - Math.max(...feet), top = xp[0].rect.y;
  const inset = layout.insetsPx.bottom + rule.inset_plus_pt * k;
  requireFit(top > 0 && margin > 0 && margin >= inset
    && Math.abs(margin - Math.max(top, inset)) <= rule.within_pt * k, 'composed margins');
  const gap = Math.min(...counts.map(i => i.rect.y)) - end(railBounds);
  requireFit(cap && !hint.clip && (hint.fit ?? 1) === 1 && upper > 0 && gap > 0
    && Math.abs(upper - gap) <= rule.within_pt * k, 'ink balance ' + upper / k + '/' + gap / k);
  if (sheet) {
    const read = bounds(sheet);
    const above = firstCarrier(win, layout) === 'reference';
    const ceiling = above ? end(lessonBounds) : end(railBounds);
    const floor = above ? Math.min(...targets.map(t => t.hit.y)) : Math.min(...counts.map(v => v.rect.y));
    requireFit(within(read, layout.safe) && read.y >= ceiling + guard * k
      && end(read) + guard * k <= floor, 'read clearance');
  }
  const clearPair = (a: Rect, b: Rect) => right(a) + clear*k <= b.x || right(b) + clear*k <= a.x
    || end(a) + clear*k <= b.y || end(b) + clear*k <= a.y;
  for (const [i, v] of ink.entries()) {
    requireFit(!v.clip && !v.ends && !v.fade && (v.fit ?? 1) === 1 && within(v.rect, layout.safe)
      && ink.slice(i + 1).every(t => clearPair(v.rect, t.rect)), 'ink clearance ' + v.text);
  }
  for (const [i, row] of rows.entries()) {
    const t = targets.find(v => v.id === 'card:' + i)!;
    const [x, y, w, h] = row.box!;
    requireFit(t.enabled && equal(t.drawn, t.hit) && equal(t.hit, blockRect(layout, { x, y, width: w, height: h }))
      && (!i || x - rows[i - 1].box![0] - rows[i - 1].box![2] >= guard), 'changed card');
    for (const e of row.children!.filter(part => part.style)) {
      const found = ink.filter(v => within(v.rect, t.drawn) && norm(v.text) === norm(saidBy(e)));
      requireFit(found.length === 1 && !found[0].clip && !found[0].fade && !found[0].ends
        && found[0].sizePx === sizeAt(e, file) * k && (found[0].fit ?? 1) === 1
        && norm((found[0].told ?? [found[0].text]).join(' ')) === norm(saidBy(e)), 'missing ink ' + e.name);
      const v = found[0], lines = v.told ?? [v.text];
      const cx = v.rect.x + v.rect.width / 2, cy = v.rect.y + v.rect.height / 2;
      const owners = targets.filter(u => cx >= u.hit.x && cx < right(u.hit) && cy >= u.hit.y && cy < end(u.hit));
      const extra = v.icon ? iconWidth(COMMITTED, v.icon.piece, v.icon.h) + v.icon.gap : 0;
      requireFit(!e.icon || (v.icon?.piece.part === e.icon && v.icon.alpha > 0 && extra > 0), 'tag icon');
      requireFit(owners.length === 1 && owners[0] === t && lines.every((s, j) =>
        lineMeasure(e.style, v.weight, e.tracking_em)!(s, v.sizePx, j + 1 < lines.length) + extra <= v.rect.width),
      'owner or width ' + e.name);
      if (e.style !== 'ink_text' || e.box![1] + y < rail.box![1]) continue;
      const tail = deepTail(v.sizePx, v.weight)!;
      const depth = (lines.length - 1) * v.sizePx * v.lineHeight;
      const air = inkAir({ ...e, lines: lines.length }, file);
      const first = Math.round((end(v.rect) - air.under * k - depth) / k) * k - (v.lift ?? 0);
      const last = first + depth;
      const measure = lineMeasure(e.style, v.weight, e.tracking_em)!;
      requireFit(tail && lines.length <= e.lines! && same(lines, linesTold(e, file, saidBy(e)))
        && lines.every((s, j) => Math.max(measure(s, v.sizePx), measure(s, v.sizePx, j + 1 < lines.length)) <= v.rect.width)
        && depth + v.sizePx * v.lineHeight <= v.rect.height
        && first - capsOf(v.sizePx, v.weight)! >= railBounds.y + clear * k
        && end(v.rect) <= end(railBounds) - lower * k
        && v.rect.x >= railBounds.x + lower * k && right(v.rect) <= right(railBounds) - lower * k
        && last + tail + k / 2 + clear * k <= end(t.hit), 'rail ink ' + e.name);
    }
  }
  return page;
}
export function nave(original: LayoutFile, draw: TransitDraw): Fit {
  const { core, previous, contact, state, room, facts } = draw;
  try {
    const laid = build(original, draw), hand = state?.run.overlay;
    requireFit(state && hand?.kind === 'hand', 'hand gone');
    const proof = preflight(laid, core.window(), core.layout(), core.shut);
    const rows = handCards(laid.elements), edge = foot(rows[0]), source = room.file, lay = core.layout();
    const cards = hand.cards.slice();
    requireFit(!previous || previous.owns?.(previous, core, source, edge), 'unowned page');
    if (contact) {
      requireFit(previous && contact !== 'mixed' && contact.page === previous.page && contact.frame === previous.frame
        && !contact.taps.other(contact.rest.pointer), 'foreign contact');
      const t = previous.page.controls.find(a => a.id === contact.rest.id), d = facts.handDetail;
      const tap = contact.taps.waiting(contact.rest.pointer);
      requireFit(t && !t.unseen && t.enabled === contact.rest.enabled && (!d || ('card' in d ? t.id === 'card:' + d.card : d.tool === t.name))
        && (!tap || (tap.id === t.id && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
          && tap.x >= t.hit.x && tap.x < t.hit.x + t.hit.width && tap.y >= t.hit.y && tap.y < t.hit.y + t.hit.height)), 'changed target');
    } else requireFit(!facts.handDetail, 'unowned detail');
    const fresh = () => core.layout() === lay && core.state() === state && state.run.overlay === hand
      && core.ui() === facts && facts.handMoment?.name === 'rest' && core.store.textSizePct() === 100
      && hand.handNo === 1 && !state.run.pause && !state.run.frozen && !state.run.end && !hand.banishAsk
      && hand.op === 1 && cards.length === hand.cards.length && cards.every((card, i) => card === hand.cards[i]);
    return { laid, defer: false, standing(page, frame) {
      if (!fresh() || !frame.current(source, page) || !same(geometry(proof), geometry(page)) || !same(page.items, proof.items)
        || (previous && !same(geometry(previous.page), geometry(page)))) return null;
      for (const [i, row] of rows.entries()) {
        const [x, y, width, height] = row.box!;
        const t = page.controls.find(a => a.id === 'card:' + i);
        if (!t?.enabled || t.unseen || !equal(t.hit, t.drawn) || !equal(t.drawn, blockRect(lay, { x, y, width, height }))) return null;
      }
      const saved = JSON.stringify(page);
      return { page, frame, owns: (shown, now, file, y) => fresh() && shown.page === page && shown.frame === frame
        && now === core && file === source && edge === y && saved === JSON.stringify(page) };
    } };
  } catch (e) {
    return { laid: original, reason: e instanceof Error ? e.message : 'unknown drawing',
      defer: !!previous?.owns && (!!contact || !!facts.handDetail), standing: null };
  }
}
