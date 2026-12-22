// 037:4,8 and 038:3-5. Private layout function, not a registered binder or
// asset. Only an unpresented second deal or our own standing page can enter.
// The row is the one control; its inset frame stops ABOVE its text. There is
// one unframed backing, not three sheets or another set of press owners.
import type { HandFrame } from '../app/hand-submit';
import styles from '../data/ui/styles.json';
import { settingNumber } from '../data/index';
import { toolTold, type ToolTold } from '../sim/cards/told';
import { bindHud } from './bind';
import { bound } from './bound';
import { firstHandLesson, handLessonPlates } from './binders/first-hand-lesson';
import { captureHandFaces } from './binders/g2/hand-face';
import type { TransitDraw, TransitPage } from './binders/g2/hand-transit';
import { oneOpen, REASON } from './binders/hand-detail';
import { handCards, handRestStrip } from './binders/hand-parts';
import { clerestoryCards, clerestoryLook, MUTATION_TAG, uprightCarrier } from './binders/level_up';
export { clerestoryLook };
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import type { Line } from './card-lines';
import { pctOf } from './chest-extras';
import { compose, type Composed, type Item } from './compose';
import { iconWidth } from './beside';
import { HAND_STANDARD } from './flow';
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

// Integer allocation. Measure every real sentence; no seed-dependent
// table of line breaks or letter widths. Only round UP to a whole point.
function reserve(e: E, size: number, count: number) {
  const s = saidBy(e), measure = lineMeasure('ink_text')!, words = s.split(' ');
  function best(at: number, left: number): number {
    let result = Infinity;
    for (let stop = left === 1 ? words.length : at + 1; stop <= words.length; stop++) {
      const t = words.slice(at, stop).join(' ');
      const w = Math.max(measure(t, size), measure(t, size, stop < words.length));
      result = Math.min(result, Math.max(w, stop === words.length ? 0 : best(stop, left - 1)));
    }
    return result;
  }
  return Math.ceil(best(0, count));
}

function inspection(file: LayoutFile, rows: E[][], top: number, height: number): E {
  const inset = kitInset({}, file), size = floors.text_pt, children: E[] = [];
  let y = 0;
  for (const [i, row] of rows.entries()) {
    const style = i ? 'small' : 'small_gold';
    const spans = row.map(e => width(e, style, size));
    let x = (safe.width - spans.reduce((s, v) => s + v, 0) - (spans.length - 1) * inset) / 2;
    requireFit(row.length && x >= inset, 'read width ' + row[0]?.name);
    const h = half(size * pitch);
    for (const [j, e] of row.entries()) {
      children.push(label(file, e, style, size, [x, y, spans[j], h]));
      x += spans[j] + inset;
    }
    y += h + clear;
  }
  const air = (height - y + clear) / 2;
  requireFit(air >= inset, 'read height');
  for (const e of children) e.box![1] += air;
  return { name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
    box: [safe.x, top, safe.width, height], children };
}
function detail(o: Face) {
  requireFit(o.card.item && o.partner && o.rankWord && o.element && o.body.length === 1, 'detail facts');
  const owner = [named(o.card.item), word(o.rankWord), word(o.element)];
  if (!o.mount) return [owner, [word(o.partner)]];
  return [[...owner, word(o.mount.stageWord)], [word(o.mount.name), word(o.partner)], [word(o.mount.benefit)]];
}

function rect(e: E): Rect {
  const [x, y, width, height] = e.box!;
  return { x, y, width, height };
}

function build(original: LayoutFile, draw: TransitDraw): LayoutFile {
  const { core: c, state, facts: ui, room, view, flashing } = draw;
  const file = room.file, screen = c.screen(), lay = c.layout(), pct = c.store.textSizePct();
  const large = pct === 125;
  const h = state?.run.overlay, m = ui.handMoment;
  requireFit(state && state === c.state() && ui === c.ui() && view === c.view() && flashing === c.flashing()
    && h?.kind === 'hand' && h.handNo === 2 && h.op === 1 && h.level === 3 && state.xp.handsShown === h.handNo
    && (large ? oneOpen(file.elements) && ui.handOpen != null && !!h.cards[ui.handOpen]
      : ui.handOpen === null && !oneOpen(file.elements))
    && ui.handChain?.from === 1 && ui.handChain.to === 1
    && !state.xp.handQueue.length && !state.run.pause && !state.run.frozen && !state.run.end && !h.banishAsk
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    && !c.fixed() && !c.halted() && !c.holding() && !c.asking() && !c.review && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && !ui.handFocus && !ui.handLessonBefore && clerestoryLook(ui)
    && ui.lesson?.device === 'touch' && ui.handMode === 'pick' && c.window().touch && draw.contact !== 'mixed'
    && state.run.gateTick >= h.inputFrom && m?.name === 'rest' && !m.before && m.chosen == null && !m.parts.swap
    && m.parts.tools === 1 && m.parts.cards.length === h.cards.length
    && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall && a.pulse == null), 'not settled');
  const win = c.window();
  const carrier = large ? Object.values(win.insets).every(v => v === 0)
    && lay.family === family && same(layoutWindow(win), lay)
    && lay.widthPx === win.width && lay.heightPx === win.height && lay.pxPerUnit === win.deviceScale
    && lay.scale === 1 && lay.block.width === safe.width * lay.pxPerUnit
    && lay.block.height === safe.height * lay.pxPerUnit : uprightCarrier(win, lay);
  requireFit(carrier && within(lay.block, lay.safe)
    && file.shape === family && file.text_scale === textScales()[large ? 1 : 0] && pctOf(file.text_scale) === pct
    && file === loadedLayout(screen.id, screen.moment, family, pct) && file === room.sibling(screen.moment)
    && same(original, bound(screen.id, file, state, ui, true, room.sibling, view, flashing)), 'wrong carrier');
  const due = firstHandLesson(state, ui);
  requireFit(due?.moment === HAND_MOMENTS.second && same(due.keys, [CARD_TOOLS])
    && ui.lessonsSeen?.includes(FIRST_CARD) && !ui.lessonsSeen.includes(CARD_TOOLS), 'wrong lesson');
  // At large type both plates are authored on the first hand. The live
  // schedule still owns the decision, including which of the two is due.
  const lesson = loadedLayout(screens[0], large ? HAND_MOMENTS.first : due.moment, family, pct);
  const hud = loadedLayout('hud', 'hud_wave', family, pct);
  requireFit(lesson && hud, 'missing held file');
  const units = structuredClone(platesOf(lesson.elements).filter(u => !large || u.lines.some(t => t.text_key === CARD_TOOLS)));
  const { plate, lines } = units[0], lessonWord = lines[0];
  const need = needOf(lessonWord, lesson);
  requireFit(units.length === 1 && lines.length === 1 && plate.children?.includes(lessonWord)
    && !plate.hidden && plate.part === 'plate.lesson' && !lessonWord.hidden && !lessonWord.depth
    && lessonWord.text_key === CARD_TOOLS && need && need.height <= lessonWord.box![3]
    && need.lines === lessonWord.lines && linesTold(lessonWord, lesson, saidBy(lessonWord))?.every(
      t => (wordWidth(lessonWord, lesson, t) ?? Infinity) <= lessonWord.box![2]), 'lesson text');
  // Keep the measured lines centred in their original room. capsOnPlates
  // can then centre their ink without pushing the full box off the plate.
  lessonWord.box![1] += (lessonWord.box![3] - need.height) / 2;
  lessonWord.box![3] = need.height;

  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  requireFit((large ? faces.every(o => o.card.kind === 'weapon' && o.card.isNew && !o.card.held && o.card.rank === 1)
    : clerestoryCards(faces.map(o => o.card)))
    && faces.every((o, i) => !o.told.ready && !o.loan && o.partners.length === 1 && (large || !!o.mount === (i === faces.length - 1))
      && same(o.badges, ['run.card.badge_new', ...(o.mount ? [MUTATION_TAG] : [])]))
    && hosts.length === faces.length, 'outside offer');
  const strip = structuredClone(hud.elements.filter(e => e.role !== 'pause' && (e.pin || e.role || e.style)));
  bindHud(strip, state);
  const on = handRestStrip(strip), slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const bar = on.find(e => e.part === 'bar.xp.track');
  const roots = structuredClone(original.elements), [field, pause, dim] = roots;
  const tools = roots.filter(e => e.kind === 'tool' && !e.hidden), order = inputs.tools.order as (keyof ToolTold)[];
  requireFit(field.bleed && pause.role === 'pause' && pause.state === 'dimmed' && dim.dim === 'play'
    && slots.filter(e => !e.hidden && e.part === 'slot.hud').length === 12
    && slots.every(e => e.hidden || (e.box && e.pin === 'top_left'))
    && bar?.box && bar.pin === 'span_top' && tools.length === order.length
    && tools.every((t, i) => t.name === 'tool ' + order[i]
      && t.children?.some(a => a.part?.startsWith('badge.count') && a.box?.[1] === 0)), 'carrier parts');
  const k = lay.pxPerUnit, origin = blockRect(lay, { x: 0, y: 0, width: 0, height: 0 }).y;
  const hudTop = pinnedRect(lay, rect(bar), 'span_top').y;
  const floor = lay.insetsPx.bottom + rule.inset_plus_pt * k;
  if (large) {
    const ready = toolTold(state, h);
    const shift = (lay.heightPx - Math.max(hudTop, floor) - Math.max(...tools.map(e => end(blockRect(lay, rect(e)))))) / k;
    requireFit(order.every(id => ready[id] === 'ready') && tools.every(e => !e.pin) && shift > 0, 'unavailable tool row');
    for (const t of tools) t.box![1] += shift;
  }
  const counts = Math.min(...tools.map(t => t.box![1]));
  const outer = lay.heightPx - Math.max(...tools.map(e => end(blockRect(lay, rect(e)))));
  requireFit(hudTop === lay.safe.y && hudTop > 0 && outer >= floor
    && Math.abs(outer - Math.max(hudTop, floor)) <= rule.within_pt * k, 'outer margins');
  const heading = key('run.card.title'), plateWidth = width(heading, 'title', q.title_pt) + 2 * p.plate_pad_pt[0];
  const slotFoot = Math.max(...slots.filter(e => !e.hidden).map(e => end(pinnedRect(lay, rect(e), 'top_left'))));
  const ceiling = (slotFoot - origin) / k;
  requireFit(plateWidth <= inputs.heading.plate_max_pt, 'heading width');
  const title = label(file, heading, 'title', q.title_pt,
    [middle - plateWidth / 2, ceiling + (large ? clear : 2 * clear), plateWidth, q.title_pt], 1, 1);
  const level = { ...key('run.hud.level'), vars: { run_level: state.xp.level } };
  const pillWidth = width(level, 'number', p.pill_letters_pt) + 2 * p.pill_pad_pt;
  const pill = { ...label(file, level, 'number', p.pill_letters_pt,
    [middle - pillWidth / 2, foot(title) + (large ? clear : 2 * clear), pillWidth, q.pill_height_pt]), part: 'pill.dark', name: 'head pill' };

  const tags = hosts.flatMap(e => e.children ?? []).filter(e => e.part === 'pill.dark.plain' && e.style === 'badge_gold');
  const fresh = tags.find(e => e.text_key === 'run.card.badge_new')!, mutation = tags.find(e => e.text_key === MUTATION_TAG)!;
  requireFit(fresh.box && mutation.box && mutation.icon === 'icon.horseshoe' && fresh.box[3] === mutation.box[3], 'tags');
  const rise = -fresh.box[1], inset = kitInset({}, file), well = q.icon_pt + 2 * clear;
  requireFit(rise === fresh.box[3] / 2 && !frameIn(COMMITTED, 'floor.parchment')
    && COMMITTED.parts['floor.parchment']?.kind === 'piece', 'rail ground');
  if (large) return lancet(draw, file, faces, hosts, tools, [
    field, pause, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt, box: [...title.box!] }, title, pill,
  ], pill, plate, lessonWord, fresh, mutation, counts);
  const titleH = half(q.name_pt * pitch), descH = half(q.lines * q.description_pt * pitch);
  const gainH = half(q.gain_lines * q.description_pt * pitch);
  const kindY = rise + pad, wellY = kindY + fresh.box[3] + clear, partnerY = wellY + well + clear;
  const nameY = partnerY + p.partner_pt + clear, pipsY = nameY + titleH + clear;
  const frameH = pipsY + p.pip_pt + pad - rise;
  // capsOnPlates centres the multiline gain from its first cap row to its last baseline.
  // Reserve that downward move in points before rounding the shared rail height.
  const unit = lay.pxPerUnit, sizePx = q.description_pt * unit, linePx = sizePx * pitch;
  const rowsPx = Math.round(capsOf(sizePx, styles.styles.ink_text.weight)!) + 1;
  const basePx = lineBase({ unit, sizePx, lineHeight: pitch, rect: { x: 0, y: 0, width: 0, height: linePx } }, 1)!;
  const optical = Math.max(0, (linePx + rowsPx) / 2 - basePx) / unit;
  const railH = Math.max(q.card_height_pt - frameH, Math.ceil(inset * 2 + descH + gainH + p.tag_gap_pt + optical));
  const railY = rise + frameH, total = railY + railH;
  // 037:141, 038:21. The due plate takes the hint's place. Centre
  // from its first capital to the rail foot, not from its brass edge.
  // inkAir gives the span from first cap to last baseline; capsOnPlates
  // centres that span using the painted cap rows rather than fractional caps.
  const air = inkAir(lessonWord, lesson), cap = capsOf(sizeAt(lessonWord, lesson) * k, styles.styles.small_bold.weight);
  requireFit(cap && lessonWord.style === 'small_bold' && need.lines === 2 && plate.box![2] <= safe.width, 'lesson face');
  const span = need.height - air.over - air.under, rowsExtra = (Math.round(cap) + 1 - cap) / k;
  const lead = (plate.box![3] - span + rowsExtra) / 2;
  const gap = (counts - foot(pill) - total - (plate.box![3] - lead + guard)) / 2;
  plate.box![1] = half(foot(pill) + gap - lead);
  const top = foot(plate) + guard;
  requireFit(gap > 0 && top >= ceiling + clear && plate.box![1] >= foot(pill) + guard
    && counts - top - total >= guard, 'lesson gutters');
  const y = foot(pill) + 2 * clear, height = plate.box![1] - clear - y;
  const reads = faces.map(o => inspection(file, detail(o), y, height));
  const told = toolTold(state, h);
  const help = order.map(id => {
    const reason = REASON[told[id]](id);
    return inspection(file, [[key('run.card.help_' + id)], ...(reason ? [[key(reason)]] : [])], y, height);
  });
  const read = ui.handDetail;
  const sheet = !read ? null : 'card' in read ? reads[read.card] : help[tools.findIndex(t => t.name === read.tool)];
  requireFit(!read || sheet, 'detail owner');

  const sides = faces.map((_, i) => [i === 0 ? inset : clear, i === faces.length - 1 ? inset : clear]);
  const widths = faces.map((o, i) => Math.max(floors.finger_pt,
    2 * pad + Math.max(well, width(named(o.card.item!), 'ink_name', q.name_pt),
      width(key(o.kindKey), 'ink_text', p.kind_pt) + (o.mount ? fresh.box![2] + p.tag_gap_pt : 0)),
    sides[i][0] + sides[i][1] + Math.max(reserve(word(o.effect), q.description_pt, q.lines),
      o.mount ? reserve(word(o.mount.gains), q.description_pt, q.gain_lines) : 0)));
  const spare = safe.width - guard * (faces.length - 1) - widths.reduce((a, b) => a + b);
  requireFit(spare >= 0, 'short ' + -spare + ' pt: ' + JSON.stringify(widths));
  widths[widths.length - 1] += spare;
  let x = safe.x;
  const cards = faces.map((o, i): E => {
    const w = widths[i], inside = w - 2 * pad, host = hosts[i], parts: E[] = [];
    const frame = frameIn(COMMITTED, host.part!, host.slice_pt), gold = frameIn(COMMITTED, 'card.frame.gold', host.slice_pt);
    requireFit(frame && gold && Math.max(frame.band, gold.band) + clear <= pad, 'widest frame');
    const cap = structuredClone(o.mount ? mutation : fresh);
    cap.box = [(w - cap.box![2]) / 2, 0, cap.box![2], cap.box![3]];
    const kind = key(o.kindKey), kw = width(kind, 'ink_text', p.kind_pt);
    if (o.mount) parts.push({ ...structuredClone(fresh), box: [pad, kindY, fresh.box![2], fresh.box![3]] });
    parts.push(label(file, kind, 'ink_text', p.kind_pt,
      [o.mount ? w - pad - kw : (w - kw) / 2, kindY, kw, fresh.box![3]]));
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
      label(file, named(o.card.item!), 'ink_name', q.name_pt, [pad, nameY, inside, titleH]));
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
      [a, foot(body) + p.tag_gap_pt, room, gainH], q.gain_lines));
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
  return { ...file, elements: [...elements, plate] };
}

const geometry = (page: Composed) => page.controls.map(t => [t.id, t.enabled, t.unseen, t.hit, t.drawn]);
const right = (r: Rect) => r.x + r.width;
const end = (r: Rect) => r.y + r.height;
const within = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y && right(r) <= right(b) && end(r) <= end(b);
const equal = (r: Rect, b: Rect) => within(r, b) && within(b, r);
const visible = (e: Item): e is Extract<Item, {kind: 'text'}> => e.kind === 'text' && e.alpha > 0 && e.color.alpha > 0;

// A separate fit for one-open portrait type. The card still owns the
// entire tap. The named reading rows have no action and never take focus.
function lancet(draw: TransitDraw, file: LayoutFile, faces: Face[], hosts: E[], tools: E[],
  head: E[], pill: E, plate: E, note: E, fresh: E, mutation: E, counts: number) {
  const { core, facts } = draw, layout = core.layout(), k = layout.pxPerUnit;
  const source = hosts[0].children!, inset = kitInset({}, file), halo = floors.finger_pt / 2 + clear;
  const name = source.find(e => e.style === 'ink_name')!;
  const stat = source.find(e => e.style === 'ink_text' && e.name.endsWith(' stat 1'))!;
  const headSize = sizeAt(name, file), text = sizeAt(stat, file), small = sizeAt(fresh, file);
  requireFit(name.scales && stat.scales && fresh.scales && headSize > text && text > small, 'missing grown type');
  function cell(e: E, style: string, sample: E, box: number[], lines = 1, lead = 1): E {
    const size = sizeAt(sample, file);
    const word = label(file, e, style, size, box, lines, lead);
    word.size = sample.size;
    word.scales = true;
    if (lines > 1) word.valign = 'top';
    requireFit(sizeAt(word, file) === size, 'type growth');
    return word;
  }
  // Only one teaching place. Keep both full lines, and centre the two
  // studs around the same block. The final optical inset is checked on ink.
  const line = sizeAt(note, file), air = kitInset(plate, file);
  note.line_height = 1;
  note.box![3] = line * note.lines!;
  plate.box![1] = foot(pill) + clear;
  plate.box![3] = Math.max(plate.box![3], note.box![3] + 2 * (air + guard - clear - inputs.foot.clear_pt));
  for (const child of plate.children!) child.box![1] = (plate.box![3] - child.box![3]) / 2;
  const room = safe.width - 2 * inset;
  // Use the tallest complete read, not the height of the current read.
  const readLine = small + inputs.foot.clear_pt;
  function inspector(groups: E[][]) {
    const children: E[] = [];
    let y = inset;
    for (const [n, group] of groups.entries()) {
      const style = n ? 'small' : 'small_gold';
      const spans = group.map(e => width(e, style, small) + clear);
      const full = group.length === 1;
      let x = full ? inset : (safe.width - spans.reduce((a, b) => a + b) - inset * (group.length - 1)) / 2;
      requireFit(x >= inset, 'inspector width');
      let lines = 1;
      for (const [i, entry] of group.entries()) {
        if (full && spans[i] > room) lines = 2;
        const w = full ? room : spans[i];
        children.push(cell(entry, style, fresh, [x, y, w, readLine * lines], lines, readLine / small));
        x += w + inset;
      }
      y += readLine * lines + clear;
    }
    return { children, height: y - clear + inset };
  }
  const reads = faces.map(o => inspector(detail(o)));
  const help = inputs.tools.order.map(id => inspector([[key('run.card.help_' + id)]]));
  const high = Math.max(...reads.concat(help).map(r => r.height));
  const sheetTop = foot(plate) + clear, top = sheetTop + high + halo;
  const read = facts.handDetail;
  const selected = !read ? null : 'card' in read ? reads[read.card] : help[tools.findIndex(t => t.name === read.tool)];
  const sheets: E[] = [];
  if (read) {
    requireFit(selected, 'unknown inspector');
    for (const e of selected.children) e.box![1] += (high - selected.height) / 2;
    sheets.push({ name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
      box: [safe.x, sheetTop, safe.width, high], children: selected.children });
  }
  // Each width must admit the picture plus both frame insets, the two
  // badges at full size, and the longest unbroken piece of the name.
  const badge = fresh.box![3], well = q.icon_pt + 2 * clear, rank = settingNumber('rank_cap');
  const stride = p.pip_pt + p.pip_gap_pt, band = Math.max(well, rank * stride - p.pip_gap_pt);
  const widths = faces.map(o => Math.max(band + 2 * pad, o.mount ? mutation.box![2] : 0,
    width(key(o.kindKey), 'small_bold', small) + 3 * clear + fresh.box![2],
    ...nameOf(o.card.item!).split(' ').map(t => Math.ceil(lineMeasure('ink_name')!(t, headSize)) + 2 * clear)));
  const spare = safe.width - guard * (faces.length - 1) - widths.reduce((a, b) => a + b);
  requireFit(spare >= 0, 'name width deficit ' + -spare);
  const headLine = headSize + inputs.foot.clear_pt;
  const frameY = badge + clear + Math.max(2 * headLine, badge + clear + headLine) + clear;
  const artY = frameY + pad, evoY = artY + well + clear, pipsY = evoY + p.partner_pt + clear;
  const height = pipsY + p.pip_pt + pad, bottom = top + height;
  let left = safe.x;
  const cards = faces.map((o, i): E => {
    const host = hosts[i], id = o.card.item!, w = widths[i] + (i === widths.length - 1 ? spare : 0);
    const part = i === facts.handOpen ? 'card.frame.gold' : host.part!;
    const frame = frameIn(COMMITTED, part, host.slice_pt);
    requireFit(frame && frame.band + clear <= pad && w >= floors.finger_pt, 'frame width');
    const tagW = fresh.box![2], kindW = w - tagW - clear;
    const parts: E[] = [
      { name: 'name ground', part: 'floor.parchment', box: [0, 0, w, frameY] },
      { name: 'face', part, slice_pt: host.slice_pt, box: [0, frameY, w, height - frameY] },
      { ...cell(key(o.kindKey), 'small_bold', fresh, [0, 0, kindW, badge]), part: 'pill.dark.plain' },
      { ...structuredClone(fresh), box: [w - tagW, 0, tagW, badge] },
    ];
    let y = badge + clear;
    if (o.mount) {
      const cap = structuredClone(mutation);
      cap.box = [(w - cap.box![2]) / 2, y, cap.box![2], badge];
      parts.push(cap);
      y += badge + clear;
    }
    const n = width(named(id), 'ink_name', headSize) > w - 2 * clear ? 2 : 1;
    const titleH = n * headLine;
    requireFit(y + titleH <= frameY - clear, 'mutation name');
    parts.push(cell(named(id), 'ink_name', name,
      [clear, y + (frameY - clear - y - titleH) / 2, w - 2 * clear, titleH], n, headLine / headSize));
    const pattern = host.children!.find(e => e.name.endsWith(' art'))!;
    function picture(item: string, box: number[]): E {
      const e = { name: item + ' art', picture: pattern.picture, fit: pattern.fit, box };
      showItem(e, item);
      requireFit(e.picture && itemOf(e.picture) === item, 'art ' + item);
      return e;
    }
    const evo = key('run.card.partner_evo'), ew = width(evo, 'badge_gold', small);
    const start = (w - ew - p.partner_gap_pt - p.partner_pt) / 2;
    requireFit(start >= pad, 'evolution width');
    const plateBox = [start, evoY, ew, p.partner_pt];
    parts.push({ name: 'well', part: 'well.art', box: [(w - well) / 2, artY, well, well] },
      picture(id, [(w - q.icon_pt) / 2, artY + clear, q.icon_pt, q.icon_pt]),
      { name: 'evolution', fill: p.shade_fill, box: [...plateBox] },
      cell(evo, 'badge_gold', fresh, plateBox),
      picture(o.partners[0], [start + ew + p.partner_gap_pt, evoY, p.partner_pt, p.partner_pt]));
    for (let j = 0; j < rank; j++) parts.push({ name: 'pip ' + (j + 1), part: 'pips',
      state: j < o.card.rank ? 'star filled' : 'diamond empty',
      box: [(w - rank * stride + p.pip_gap_pt) / 2 + j * stride, pipsY, p.pip_pt, p.pip_pt] });
    const row = { name: 'card ' + id, role: 'row', box: [left, top, w, height], children: parts };
    left += w + guard;
    return row;
  });
  // Keep the live finger clear of the first reading row. The name and
  // effect share a line band, not a tap; a mount gets a full continuation.
  let y = bottom + halo;
  const step = text + inputs.foot.clear_pt, lead = step / text;
  const entries = faces.map((o): E => {
    const owner = named(o.card.item!), effect = word(o.effect), children: E[] = [];
    const h = 2 * step;
    if (o.mount) {
      const gain = word(o.mount.gains), a = width(owner, 'ink_name', text), b = width(gain, 'ink_text', text);
      // Lead with the name beside its attack, as on every other row.
      // Only the mount gain continues below, in the same effect column.
      const span = a + inset, column = room - span;
      requireFit(column >= b, 'mount continuation');
      children.push(cell(owner, 'ink_name', stat, [0, 0, a, h], 2, lead),
        cell(effect, 'ink_text', stat, [span, 0, column, h], 2, lead),
        cell(gain, 'ink_text', stat, [span, h + clear, column, step], 1, lead));
    } else {
      const a = Math.max(...saidBy(owner).split(' ').map(s => Math.ceil(lineMeasure('ink_name')!(s, text))));
      const span = a + inset;
      children.push(cell(owner, 'ink_name', stat, [0, 0, a, h], 2, lead),
        cell(effect, 'ink_text', stat, [span, 0, room - span, h], 2, lead));
    }
    const size = h + (o.mount ? clear + step : 0);
    const entry = { name: 'entry ' + o.card.item, role: 'read', box: [safe.x + inset, y, room, size], children };
    y += size + clear;
    return entry;
  });
  const rail: E = { name: 'reading rail', part: 'floor.parchment', box: [safe.x, bottom, safe.width, counts - bottom] };
  const elements = [...head, ...sheets, rail, ...cards, ...entries, ...tools];
  const due = firstHandLesson(draw.state!, facts);
  requireFit(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'occupied caption');
  const result = { ...file, elements: [...elements, plate] };
  // The kit may move the ink by a pixel. Only the empty foot of the rail
  // follows that measured offset. A second, full composition verifies it.
  const proof = composeProof(result, draw), ink = proof.items.filter(visible);
  const shown = ink.find(t => norm(t.text) === norm(words(CARD_TOOLS)))!;
  const gap = (crownOf(shown) - end(blockRect(layout, rect(pill)))) / k;
  rail.box![3] -= gap;
  requireFit(gap >= guard && y - clear + inset <= foot(rail), 'continuation deficit ' + (y - clear + inset - foot(rail)));
  return result;
}
function crownOf(t: Extract<Item, { kind: 'text' }>) {
  const first = lineBase({ ...t, rect: { ...t.rect, height: t.sizePx * t.lineHeight } }, 1)!;
  return first - (t.lift ?? 0) - capsOf(t.sizePx, t.weight)!;
}

// Geometry only: no submission, no depth marks, no claim about loaded textures.
function composeProof(file: LayoutFile, draw: TransitDraw) {
  const c = draw.core, layout = c.layout();
  return compose(structuredClone(file), layout, { overScene: true, words, nameOf, scroll: {},
    deviceScale: c.window().deviceScale, shut: c.shut, cut: part => COMMITTED.parts[part] !== undefined,
    well: (part, r) => wellOf(COMMITTED, part, r), iconWidth: (part, h) => iconWidth(COMMITTED, part, h) });
}
function preflight(file: LayoutFile, draw: TransitDraw) {
  const c = draw.core, layout = c.layout(), k = layout.pxPerUnit;
  const page = composeProof(file, draw);
  const large = file.text_scale === textScales()[1];
  const rows = handCards(file.elements), ink = page.items.filter(visible);
  const targets = page.controls.filter(t => t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'));
  const size = floors.finger_pt * k;
  requireFit(targets.length === rows.length + inputs.tools.order.length && targets.every((t, i) =>
    !t.unseen && equal(t.hit, t.drawn) && Math.min(t.hit.width, t.hit.height) >= size && within(t.hit, layout.safe)
    && targets.slice(i + 1).every(u => right(t.hit) <= u.hit.x || right(u.hit) <= t.hit.x
      || end(t.hit) <= u.hit.y || end(u.hit) <= t.hit.y)), 'touch geometry');
  const rail = file.elements.find(e => e.name === 'reading rail')!, lower = kitInset({}, file);
  const lesson = platesOf(file.elements)[0];
  const a = ink.filter(i => norm(i.text) === norm(words(CARD_TOOLS)));
  requireFit(rows.length === settingNumber('hand_size') && a[0]?.told?.length === lesson.lines[0].lines
    && page.items.slice(page.items.indexOf(a[0]) + 1).every(i => !i.alpha || end(i.rect) <= a[0].rect.y
      || i.rect.y >= end(a[0].rect) || right(i.rect) <= a[0].rect.x || i.rect.x >= right(a[0].rect)), 'lesson coverage');
  requireFit(a.length === 1 && !a[0].clip && (a[0].fit ?? 1) === 1
    && a[0].sizePx === sizeAt(lesson.lines[0], file) * k
    && norm((a[0].told ?? [a[0].text]).join(' ')) === norm(words(CARD_TOOLS)), 'lesson ink');
  const [lx, ly, lw, lh] = lesson.plate.box!;
  const lessonBounds = blockRect(layout, { x: lx, y: ly, width: lw, height: lh });
  requireFit(within(a[0].rect, lessonBounds) && page.items.some(i => i.kind === 'rect'
    && i.piece?.part === 'plate.lesson' && i.alpha > 0 && !i.clip && equal(i.rect, lessonBounds)), 'lesson bounds');
  for (const t of targets) {
    const room = (r: Rect) => Math.max(lessonBounds.y - end(r), r.y - end(lessonBounds));
    requireFit(room(t.hit) >= guard * k && room(t.drawn) >= guard * k
      && t.over.every(i => !i.alpha || (within(i.rect, layout.safe) && room(i.rect) >= clear * k)), 'lesson focus');
  }
  requireFit(!ink.some(i => norm(i.text) === norm(words('run.card.hint_read_all')))
    && !file.elements.some(e => e.name === 'hint shade'), 'duplicate teaching');
  const sheet = file.elements.find(e => e.name === 'inspection');
  for (const e of sheet?.children ?? []) {
    const [x, y, width, height] = sheet!.box!;
    const r = blockRect(layout, { x, y, width, height });
    const found = ink.filter(v => within(v.rect, r) && norm(v.text) === norm(saidBy(e)));
    requireFit(found.length === 1 && !found[0].clip && (found[0].fit ?? 1) === 1
      && found[0].sizePx === k * sizeAt(e, file)
      && (large ? found[0].lines === e.lines && norm((found[0].told ?? [found[0].text]).join(' ')) === norm(saidBy(e))
        : found[0].lines === 1), 'held ink ' + e.name);
  }
  const teaching = a[0], cap = capsOf(teaching.sizePx, teaching.weight);
  requireFit(cap && !teaching.ends && !teaching.fade, 'teaching ink');
  const bounds = (e: E) => blockRect(layout, rect(e));
  const railBounds = bounds(rail), pill = bounds(file.elements.find(e => e.name === 'head pill')!);
  let upper: number;
  if (large) {
    const top = crownOf(teaching), air = kitInset(lesson.plate, file) * k;
    upper = top - end(pill);
    const last = top + cap + teaching.sizePx * teaching.lineHeight + deepTail(teaching.sizePx, teaching.weight)!;
    requireFit(top >= lessonBounds.y + air && last <= end(lessonBounds) - air && within(lessonBounds, layout.safe)
      && upper >= guard * k && !ink.some(t => norm(t.text) === norm(words('run.card.hint_read_all'))), 'caption ink');
    const entries = file.elements.filter(e => e.name.startsWith('entry '));
    requireFit(entries.length === rows.length && within(railBounds, layout.safe), 'legend owner');
    const room = (floors.finger_pt / 2 + clear) * k;
    const cards = targets.filter(t => t.id.startsWith('card:'));
    if (sheet) requireFit(within(bounds(sheet), layout.safe) && bounds(sheet).y >= end(lessonBounds) + clear * k
      && cards.every(t => end(bounds(sheet)) + room <= t.hit.y), 'finger over sheet');
    for (const [i, entry] of entries.entries()) {
      const area = bounds(entry);
      requireFit(within(area, railBounds) && cards.every(t => end(t.hit) + room <= area.y)
        && (!i || end(bounds(entries[i - 1])) + clear * k <= area.y), 'legend bounds');
      for (const word of entry.children!) {
        const cells = ink.filter(t => within(t.rect, area) && norm(t.text) === norm(saidBy(word)));
        const cell = cells[0];
        requireFit(cells.length === 1 && (cell.fit ?? 1) === 1 && !cell.clip && !cell.ends && !cell.fade
          && cell.sizePx === sizeAt(word, file) * k
          && norm((cell.told ?? [cell.text]).join(' ')) === norm(saidBy(word)), 'legend ink ' + word.name);
      }
    }
  } else {
    requireFit(teaching.valign === 'middle' && teaching.told?.length === 2, 'teaching lines');
    // The first baseline of a centred block has one fewer pitch of room.
    const pitchPx = teaching.sizePx * Math.max(1, teaching.lineHeight);
    const baseline = lineBase({ ...teaching, rect: { ...teaching.rect,
      height: teaching.rect.height - (teaching.told.length - 1) * pitchPx } }, 1);
    requireFit(baseline !== null, 'teaching baseline');
    upper = baseline - cap - (teaching.lift ?? 0) - end(pill);
    requireFit(lessonBounds.y >= end(pill) + clear * k && (!sheet || end(bounds(sheet)) + clear * k <= lessonBounds.y)
      && targets.every(t => t.drawn.y >= end(lessonBounds) + guard * k), 'teaching order');
  }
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
  requireFit(cap && !teaching.clip && (teaching.fit ?? 1) === 1 && upper > 0 && gap > 0
    && Math.abs(upper - gap) <= rule.within_pt * k, 'ink balance ' + upper / k + '/' + gap / k);
  if (large) {
    const frames = [...parts('card.frame.gold'), ...parts('card.frame.default')];
    requireFit(frames.length === rows.length && parts('card.frame.gold').length === 1, 'open frame');
    for (const target of targets) {
      const b = target.hit;
      requireFit(target.enabled && (target.id.startsWith('card:')
        ? frames.some(f => !f.clip && f.rect.x === b.x && f.rect.width === b.width && end(f.rect) === end(b)
          && within(f.rect, b)) && end(b) <= railBounds.y
        : rims.some(f => f.rect.x === b.x && f.rect.width === b.width && f.rect.height === b.width && end(f.rect) === end(b))
          && counts.some(f => f.rect.y === b.y && f.rect.x + f.rect.width / 2 >= b.x && f.rect.x + f.rect.width / 2 < right(b))),
      'paint mismatch ' + target.id);
    }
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
      if (e.style !== 'ink_text' || e.box![1] + y < rail.box![1]) continue;
      const v = found[0], lines = v.told ?? [v.text];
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

// At a size change the old receipt is dead. Only its own standing page
// can attest to the same deal, using the OLD source and edge. This grants
// neither a contact nor a submission on the replacement.
const from100 = Symbol('upright second hand at 100');
type Standing = TransitPage & { [from100]?: (shown: TransitPage, now: TransitDraw['core']) => boolean };

export function clerestory(original: LayoutFile, draw: TransitDraw): Fit {
  const { core, previous, contact, state, room, facts } = draw;
  try {
    const laid = build(original, draw), hand = state?.run.overlay;
    requireFit(state && hand?.kind === 'hand', 'hand gone');
    const proof = preflight(laid, draw);
    const rows = handCards(laid.elements), edge = foot(rows[0]), source = room.file, lay = core.layout();
    const cards = hand.cards.slice();
    const replacing = () => previous && !contact && !facts.handDetail && facts.handOpen === 0
      && source.text_scale === textScales()[1] && (previous as Standing)[from100]?.(previous, core);
    requireFit(!previous || previous.owns?.(previous, core, source, edge) || replacing(), 'unowned page');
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
      && hand.op === 1 && cards.length === hand.cards.length && cards.every((card, i) => card === hand.cards[i]);
    return { laid, defer: false, standing(page, frame) {
      if (!fresh() || !frame.current(source, page) || !same(geometry(proof), geometry(page)) || !same(page.items, proof.items)
        || (previous && !same(geometry(previous.page), geometry(page)) && !replacing())) return null;
      for (const [i, row] of rows.entries()) {
        const [x, y, width, height] = row.box!;
        const t = page.controls.find(a => a.id === 'card:' + i);
        if (!t?.enabled || t.unseen || !equal(t.hit, t.drawn) || !equal(t.drawn, blockRect(lay, { x, y, width, height }))) return null;
      }
      const saved = JSON.stringify(page);
      const owns: NonNullable<TransitPage['owns']> = (shown, now, file, y) => fresh() && shown.page === page && shown.frame === frame
        && now === core && file === source && edge === y && saved === JSON.stringify(page);
      const installed: Standing = { page, frame, owns };
      if (source.text_scale === textScales()[0] && !contact && !facts.handDetail) {
        installed[from100] = (shown, now) => shown === installed
          && source === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, 100)
          && owns(shown, now, source, edge) === true;
      }
      return installed;
    } };
  } catch (e) {
    return { laid: original, reason: e instanceof Error ? e.message : 'unknown drawing',
      defer: !!previous?.owns && (!!contact || !!facts.handDetail), standing: null };
  }
}
