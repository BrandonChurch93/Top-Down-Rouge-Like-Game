// Detached 037/038 fit. Reserve both equal intervals BEFORE a finger
// lands. The top one holds the identified read; the bottom one holds
// the intact second lesson. Neither is an endpoint of the equation.
import type { HandFrame } from '../../../app/hand-submit';
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { itemCard } from '../../../sim/cards/hand';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import { bindHud } from '../../bind';
import { bound } from '../../bound';
import type { Line } from '../../card-lines';
import { pctOf } from '../../chest-extras';
import type { Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { itemOf, showItem } from '../../item-art';
import { COMMITTED, frameIn } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { lineMeasure, needOf, saidBy, wordWidth } from '../../own-words';
import { kitInset } from '../../sheet-inset';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { blockRect, designBox, referenceSize, textScales } from '../../window-rule';
import { hasWords } from '../../words';
import { firstHandLesson, handLessonPlates, handRoom, handRoomPct } from '../first-hand-lesson';
import { REASON } from '../hand-detail';
import { handCards, handHeading, handRestStrip } from '../hand-parts';
import { MUTATION_TAG } from '../level_up';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';
import { captureHandFaces } from './hand-face';
import type { TransitDraw, TransitPage } from './hand-transit';

const family = 'upright_phone', safe = designBox(family), ref = referenceSize(family);
const { picks: p, floors, rule } = inputs;
const { dark_w, gold_w, offset } = styles.focus_ring;
const clear = rule.rows_clear_pt, guard = dark_w + gold_w + offset + clear;
const pad = p.card_pad_pt, gap = p.tag_gap_pt, center = safe.x + safe.width / 2;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const norm = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const foot = (e: E) => e.box![1]! + e.box![3]!;
const visible = (e: E) => e.box?.length === 4 && e.box.every(Number.isFinite) && e.box[2]! > 0 && e.box[3]! > 0
  && !e.hidden && !e.clip && (e.opacity ?? 1) === 1;
const key = (text_key: string): E => ({ name: text_key, text_key });
const word = (l: Line): E => ({ ...key(l.key), vars: { ...l.vars } });
const named = (name_id: string): E => ({ name: name_id + ' name', name_id });
const unit = (file: LayoutFile) => sizeAt({ size: floors.text_pt, scales: true }, file);
type Choice = ReturnType<typeof captureHandFaces>[number];

// No fit-to-rectangle. Grow once, then buy every actual line at that
// size. More than three description lines is a private study only.
function block(file: LayoutFile, source: E, style: string, size: number, pitch: number, width: number) {
  const text = saidBy(source), measure = lineMeasure(style);
  if (!text || !measure || (source.text_key && !hasWords(source.text_key))
      || !(width > 0 && size >= unit(file) && pitch >= 1)) return null;
  const e: E = { ...source, style, size, scales: false, align: 'center', lines: 1,
    line_height: pitch, box: [0, 0, width, size * pitch] };
  if (measure(text, size) > width) {
    e.lines = 2;
    const lines = linesTold(e, file, text);
    if (!lines?.length || lines.some(l => measure(l, size) > width) || norm(lines.join(' ')) !== norm(text)) return null;
    e.lines = lines.length;
    e.box![3] = lines.length * size * pitch;
    if (!same(lines, linesTold(e, file, text))) return null;
  }
  return e;
}

// The name on the first line identifies the owner even after a long
// read of a card other than the open one. All seven use the same bay.
function band(file: LayoutFile, rows: E[][], pitch: number, y: number, height: number): E | null {
  const inset = kitInset({}, file), width = safe.width - 2 * inset, size = unit(file);
  const children: E[] = [];
  let top = 0;
  for (const [i, row] of rows.entries()) {
    const style = i === 0 ? 'small_gold' : 'small';
    const pieces: E[] = [];
    let x = 0;
    for (const e of row) {
      const w = row.length === 1 ? width : Math.ceil(lineMeasure(style)!(saidBy(e), size));
      const el = block(file, e, style, size, pitch, w);
      if (!el || (row.length > 1 && el.lines !== 1)) return null;
      el.box![0] = x; el.box![1] = top;
      x += w + inset;
      pieces.push(el);
    }
    const left = (width - x + inset) / 2;
    if (left < 0 || !pieces.length) return null;
    for (const e of pieces) e.box![0]! += inset + left;
    children.push(...pieces);
    top = Math.max(...pieces.map(foot)) + clear;
  }
  const air = (height - top + clear) / 2;
  if (!(air >= p.shade_pad_pt[1]!)) return null;
  for (const e of children) e.box![1]! += air;
  return { name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
    box: [safe.x, y, safe.width, height], children };
}

function details(o: Choice) {
  if (!o.card.item || !o.partner || !o.rankWord || o.told.ready || o.loan || !same(o.effect, o.body[0])) return null;
  const owner = [named(o.card.item), word(o.rankWord)];
  if (o.element) owner.push(word(o.element));
  if (o.mount) {
    if (o.body.length !== 1 || !o.element) return null;
    owner.push(word(o.mount.stageWord));
    return [owner, [word(o.mount.name), word(o.partner)], [word(o.mount.benefit)]];
  }
  return [owner, [word(o.partner)], ...(o.body.length > 1 ? [o.body.slice(1).map(word)] : [])];
}

// Use the actual two tag forms, including their padding, ornament
// and rise. On a mutation, New and the kind share the next line.
function column(file: LayoutFile, host: E, tags: E[], o: Choice, width: number, pitch: number, body: number) {
  const { card, mount, partners } = o;
  const children: E[] = [], inner = width - 2 * pad, size = unit(file);
  const frame = host.part && frameIn(COMMITTED, host.part, host.slice_pt);
  const well = host.children?.find(e => e.part === 'well.art');
  const art = host.children?.find(e => e.name.endsWith(' art'));
  const name = host.children?.find(e => e.style === 'ink_name');
  if (!frame || frame.band + clear > pad || !card.item || partners.length !== 1 || !art?.picture || !art.box
      || !well?.box || !name?.size || !name.line_height || !name.scales || !name.style) return null;
  const badge = (id: string) => structuredClone(tags.find(e => e.text_key === id));
  const fresh = badge('run.card.badge_new'), mutation = mount && badge(MUTATION_TAG);
  if (!fresh?.box || !visible(fresh) || !same(o.badges, [fresh.text_key, ...(mount ? [MUTATION_TAG] : [])])
      || (mount && (!mutation?.box || !visible(mutation) || mutation.icon !== 'icon.horseshoe'))) return null;
  const cap = mutation || fresh;
  const rise = -cap.box![1]!;
  if (!(rise > 0 && rise === cap.box![3]! / 2 && cap.box![2]! <= width)) return null;
  cap.box![0] = (width - cap.box![2]!) / 2;
  children.push(cap);
  const kind = block(file, key(o.kindKey), 'ink_text', size, 1, inner);
  if (!kind || kind.lines !== 1) return null;
  let y = foot(cap) + gap;
  if (mutation) {
    const w = Math.ceil(lineMeasure(kind.style)!(saidBy(kind), size));
    const span = fresh.box[2]! + gap + w;
    if (span > inner) return null;
    fresh.box[0] = (width - span) / 2; fresh.box[1] = y;
    children.push(fresh);
    kind.box = [fresh.box[0] + fresh.box[2]! + gap, y, w, fresh.box[3]!];
  } else kind.box = [pad, y, inner, size];
  children.push(kind);
  y = foot(kind) + clear;
  const side = inputs.well.min_pt, rim = art.box[0]! - well.box[0]!, edge = p.partner_pt;
  const evo = key('run.card.partner_evo');
  const mark = Math.ceil(lineMeasure('badge_gold')!(saidBy(evo), size));
  const beside = side + p.partner_gap_pt + mark <= inner;
  if (!(side <= inner && rim > 0 && 2 * rim < side && edge <= mark && mark + gap + edge <= inner)) return null;
  const left = beside ? pad : (width - side) / 2;
  const image: E = { name: card.item + ' art', picture: art.picture, fit: art.fit,
    box: [left + rim, y + rim, side - 2 * rim, side - 2 * rim] };
  const partner: E = { name: card.item + ' partner', picture: art.picture, fit: art.fit };
  showItem(image, card.item); showItem(partner, partners[0]!);
  if (itemOf(image.picture!) !== card.item || itemOf(partner.picture!) !== partners[0]) return null;
  children.push({ name: card.item + ' well', part: well.part, box: [left, y, side, side] }, image);
  const x = beside ? left + side + p.partner_gap_pt : (width - mark - gap - edge) / 2;
  const base = beside ? y + (side - size - gap - edge) / 2 : y + side + clear;
  if (base < y) return null;
  partner.box = beside ? [x + (mark - edge) / 2, base + size + gap, edge, edge] : [x + mark + gap, base, edge, edge];
  const ground = { name: 'evolution', fill: p.shade_fill, box: [x, base, mark, size] };
  children.push(ground, { ...evo, style: 'badge_gold', size, scales: false, line_height: 1, box: [...ground.box] }, partner);
  y = Math.max(y + side, foot(partner), foot(ground)) + clear;
  const title = block(file, named(card.item), name.style, sizeAt(name, file), name.line_height, inner);
  if (!title) return null;
  title.box![0] = pad; title.box![1] = y; children.push(title);
  y = foot(title) + gap;
  const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt, span = n * stride - p.pip_gap_pt;
  if (span > inner || card.rank !== 1) return null;
  for (let i = 0; i < n; i++) children.push({ name: 'pip ' + (i + 1), part: 'pips',
    state: i === 0 ? 'star filled' : 'diamond empty', box: [(width - span) / 2 + i * stride, y, p.pip_pt, p.pip_pt] });
  y += p.pip_pt + clear;
  const effect = block(file, word(o.effect), 'ink_text', body, pitch, inner);
  if (!effect) return null;
  effect.box![0] = pad; effect.box![1] = y; children.push(effect);
  y = foot(effect);
  if (mount) {
    const gain = block(file, word(mount.gains), 'ink_text', size, pitch, inner);
    if (!gain) return null;
    gain.box![0] = pad; gain.box![1] = y + gap; children.push(gain);
    y = foot(gain);
  }
  const row: E = { name: 'card ' + card.item, role: 'row', part: host.part, slice_pt: host.slice_pt,
    children, box: [0, 0, width, y + pad] };
  return { row, rise };
}

type Refusal = { at: string; geometry?: unknown };
function rowOfChoices(file: LayoutFile, offers: readonly Choice[], top: number, end: number, pitch: number, body: number, why: Refusal) {
  const hosts = handCards(file.elements);
  const tags = hosts.flatMap(h => h.children ?? []).filter(e => e.part === 'pill.dark.plain' && e.style === 'badge_gold');
  const width = safe.width - guard * (offers.length - 1), min = inputs.well.min_pt + 2 * pad;
  const rows: E[] = [];
  let used = 0;
  for (const [i, o] of offers.entries()) {
    const limit = width - used - min * (offers.length - 1 - i);
    let best = Infinity;
    for (let w = min; w <= limit; w++) {
      const result = column(file, hosts[i]!, tags, o, w, pitch, body);
      if (!result) continue;
      const { row, rise } = result;
      const h = end - top - rise;
      best = Math.min(best, foot(row) - h);
      if (h < floors.finger_pt || foot(row) > h) continue;
      row.box = [used + i * guard, top + rise, w, h];
      rows.push(row);
      used += w;
      break;
    }
    if (rows.length !== i + 1) {
      why.geometry = { i, min, limit, width, used, top, end, short: Number.isFinite(best) ? best : 'no column' };
      return null;
    }
  }
  for (const row of rows) row.box![0]! += safe.x + (width - used) / 2;
  return rows;
}

function solve(original: LayoutFile, draw: TransitDraw, why: Refusal): LayoutFile | null {
  const { core: c, room, facts: ui, state, view, flashing, contact } = draw;
  const file = room.file, screen = c.screen(), lay = c.layout(), k = lay.pxPerUnit, pct = c.store.textSizePct();
  const h = state?.run.overlay, m = ui.handMoment, active = ui.handOpen;
  if (!state || h?.kind !== 'hand' || state !== c.state() || ui !== c.ui() || view !== c.view() || flashing !== c.flashing()
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || c.fixed() || c.halted() || c.holding() || c.asking() || c.refused() !== null || c.review !== null
      || c.formRefused() !== null || c.banner() !== null || c.fading() !== null || state.run.pause !== null
      || state.run.frozen || state.run.end !== null || ui.controllerLost || ui.handMode !== 'pick'
      || ui.lesson?.device !== 'touch' || !c.window().touch || contact === 'mixed' || ui.handFocus != null
      || ui.handLessonBefore != null || active == null || !h.cards[active] || ui.handChain?.from !== FIRST
      || ui.handChain.to !== FIRST || state.xp.handQueue.length || h.handNo !== FIRST || h.banishAsk !== null
      || state.run.gateTick < h.inputFrom || m?.name !== 'rest' || m.before != null || m.parts.swap != null
      || m.chosen != null || m.parts.tools !== 1 || m.parts.cards.length !== h.cards.length
      || m.parts.cards.some(a => a.light !== 1 || a.rise !== 1 || a.fall !== 0 || a.pulse != null)
      || h.cards.length !== settingNumber('hand_size') || new Set(h.cards.map(a => a.item)).size !== h.cards.length
      || h.cards.some(a => !a.item || !a.isNew || a.held || !itemCard(state, a.item, a.held, a.guaranteed).isNew)
      || lay.family !== family || k !== ref.pxPerPt || lay.widthPx !== ref.width * k || lay.heightPx !== ref.height * k
      || lay.block.x !== safe.x * k || lay.block.y !== safe.y * k || lay.block.width !== safe.width * k
      || lay.block.height !== safe.height * k || lay.insetsPx.bottom / k + rule.inset_plus_pt > safe.y
      || file.shape !== family || file.text_scale !== textScales()[1] || pct !== pctOf(file.text_scale)
      || file !== loadedLayout(screen.id, screen.moment, family, pct) || file !== room.sibling(screen.moment)
      || !same(original, bound(screen.id, file, state, ui, true, room.sibling, view, flashing))) return null;
  why.at = 'held lessons';
  const due = firstHandLesson(state, ui);
  if (due?.moment !== HAND_MOMENTS.first || !same(due.keys, [FIRST_CARD, CARD_TOOLS])) return null;
  const lesson = loadedLayout(screens[0], due.moment, family, pct);
  const reference = loadedLayout(screens[0], due.moment, family, handRoomPct());
  const hud = loadedLayout('hud', 'hud_wave', family, pct);
  if (!lesson || !reference || !hud) return null;
  const roomAbove = handRoom(reference), units = structuredClone(platesOf(lesson.elements));
  if (!roomAbove || roomAbove < clear || units.length !== due.keys.length) return null;
  for (const [i, { plate, lines }] of units.entries()) {
    const line = lines[0];
    if (!line || lines.length !== 1 || !visible(plate) || !visible(line) || plate.role !== 'read'
        || plate.part !== 'plate.lesson' || line.text_key !== due.keys[i] || line.style !== 'small_bold'
        || line.text !== undefined || line.depth || !line.scales || !plate.children?.includes(line)) return null;
    const text = saidBy(line), need = needOf(line, lesson), rows = linesTold(line, lesson, text) ?? [text];
    if (!need || need.height > line.box![3]! || need.lines !== rows.length || norm(rows.join(' ')) !== norm(text)
        || rows.some(s => (wordWidth(line, lesson, s) ?? Infinity) > line.box![2]!)) return null;
  }
  const first = units[0]!.plate, second = units[1]!.plate, hint = units[0]!.lines[0]!;
  const cap = capsOf(sizeAt(hint, file), styles.styles.small_bold.weight);
  if (!cap || (hint.lines ?? 1) !== 1) return null;
  const inset = hint.box![1]! + (hint.box![3]! - cap) / 2;
  why.at = 'bound field, Pause, dim, strip and tools';
  const strip = structuredClone(hud.elements.filter(e => e.role !== 'pause' && (e.pin || e.role || e.style)));
  bindHud(strip, state);
  const on = handRestStrip(strip), slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const bar = on.find(e => e.part === 'bar.xp.track');
  const roots = structuredClone(original.elements), [field] = roots;
  const pauses = roots.filter(e => e.role === 'pause'), shades = roots.filter(e => e.dim === 'play');
  const [pause] = pauses, [dim] = shades;
  const full = [0, 0, ref.width, ref.height];
  const heading = handHeading(roots)[0], tools = roots.filter(e => e.kind === 'tool' && !e.hidden);
  const order = inputs.tools.order as (keyof ToolTold)[];
  if (!field?.bleed || field.dim || !same(field.box, full)
      || pauses.length !== 1 || !pause || pause !== roots[1] || !visible(pause) || pause.state !== 'dimmed'
      || shades.length !== 1 || !dim?.bleed || dim !== roots[2] || !same(dim.box, full)
      || !bar?.box || !slots.length || !heading?.size || heading.style !== 'title'
      || heading.text_key !== 'run.card.title' || heading.size !== handHeading(file.elements)[0]?.size
      || tools.length !== order.length || tools.some((t, i) => !visible(t) || t.name !== 'tool ' + order[i]
        || !t.children?.some(a => a.part?.startsWith('badge.count') && a.box?.[1] === 0))) return null;
  why.at = 'heading and pill';
  const counts = Math.min(...tools.map(t => t.box![1]!));
  if (Math.abs(ref.height - Math.max(...tools.map(foot)) - bar.box[1]!) > rule.within_pt) return null;
  const wide = Math.ceil(lineMeasure(heading.style)!(saidBy(heading), heading.size)) + 2 * p.plate_pad_pt[0]!;
  if (wide > inputs.heading.plate_max_pt) return null;
  heading.box = [center - wide / 2, Math.max(...slots.map(foot)) + clear, wide, heading.size];
  const shade = { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt, box: [...heading.box] };
  const level = { ...key('run.hud.level'), vars: { run_level: state.xp.level } };
  const w = Math.ceil(lineMeasure('number')!(saidBy(level), unit(file))) + 2 * p.pill_pad_pt * file.text_scale;
  if (!(w < safe.width)) return null;
  const pill: E = { ...level, name: 'head pill', part: 'pill.dark', style: 'number', size: p.pill_letters_pt, scales: true,
    box: [center - w / 2, foot(heading) + clear, w, unit(file) + 2 * p.shade_pad_pt[1]!] };
  const interval = second.box![3]! + 2 * guard;
  // On the carrier's half-point grid err toward the pill by < half a
  // point, leaving the actual cap baseline's pixel rounding in tolerance.
  first.box![1] = Math.floor((foot(pill) + interval - inset) * 2) / 2;
  second.box![1] = counts - interval + guard;
  const y = foot(pill) + clear, height = first.box![1] - clear - y;
  const pattern = handCards(file.elements)[0]?.children?.find(e => e.text_key === 'run.card.partner_evolve');
  if (!pattern?.line_height || !pattern.scales) return null;
  const pitch = pattern.line_height, offers = captureHandFaces(state);
  const readings = offers.map(o => {
    const rows = details(o);
    return rows && band(file, rows, pitch, y, height);
  });
  const told = toolTold(state, h);
  const helpers = order.map(id => {
    const reason = REASON[told[id]](id);
    return band(file, [[key('run.card.help_' + id)], ...(reason ? [[key(reason)]] : [])], pitch, y, height);
  });
  why.at = 'inspection';
  if ([...readings, ...helpers].some(e => !e)) {
    why.geometry = { y, height, pitch, fits: [...readings, ...helpers].map(Boolean) };
    return null;
  }
  const read = ui.handDetail;
  const selected = read && 'tool' in read ? helpers[tools.findIndex(e => e.name === read.tool)] : readings[read?.card ?? active];
  if (!selected) return null;
  const top = foot(first) + Math.max(roomAbove, guard);
  why.at = 'choice row';
  const cards = rowOfChoices(file, offers, top, counts - interval, pitch, sizeAt(pattern, file), why);
  if (!cards) return null;
  why.at = 'lesson clearance';
  const elements = [field, pause, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    shade, heading, pill, selected, ...cards, ...tools];
  if (handLessonPlates(due, { elements }, { elements: [first, second] }).length !== units.length) {
    why.geometry = { first: first.box, second: second.box, cards: cards.map(e => e.box), counts };
    return null;
  }
  return { ...file, elements: [...elements, first, second] };
}

type Offer = { laid: LayoutFile; refusal?: Refusal; defer: boolean; standing: ((page: Composed, frame: HandFrame) => TransitPage | null) | null };
const targets = (p: Composed) => p.controls.map(t => [t.id, t.enabled, t.unseen, t.drawn, t.hit]);

// A geometry receipt is NOT a lesson receipt. Use only for the same
// displayed page in this deal. Never promote a press from a stock page.
function continuous(draw: TransitDraw, edge: number) {
  const { previous, core, room, contact, facts } = draw;
  if (!previous) return !contact && !facts.handDetail;
  if (!previous.owns?.(previous, core, room.file, edge) || contact === 'mixed') return false;
  if (!contact) return !facts.handDetail;
  const { rest, taps, page, frame } = contact;
  if (!frame || frame !== previous.frame || !page || page !== previous.page || taps.other(rest.pointer)) return false;
  const t = page.controls.find(a => a.id === rest.id), detail = facts.handDetail;
  if (!t || t.unseen || rest.enabled !== t.enabled ||
      (detail && ('card' in detail ? rest.id !== 'card:' + detail.card : t.name !== detail.tool))) return false;
  const tap = taps.waiting(rest.pointer);
  return !tap || (tap.id === rest.id && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
    && tap.x >= t.hit.x && tap.x < t.hit.x + t.hit.width && tap.y >= t.hit.y && tap.y < t.hit.y + t.hit.height);
}

/** After bound, before key and prepareHand. Pass previous=null only
 * before the first interactive page. On defer disarm before replacing;
 * never resubmit a retained page. Call standing on the presented page. */
export function gable(original: LayoutFile, draw: TransitDraw): Offer {
  const { core, state, room, previous, contact } = draw;
  const refusal: Refusal = { at: 'live draw' };
  const fallback = { laid: original, refusal, standing: null, defer: !!previous?.owns && (!!contact || !!draw.facts.handDetail) };
  try {
    const laid = solve(original, draw, refusal), hand = state?.run.overlay;
    if (!laid || !state || hand?.kind !== 'hand') return fallback;
    refusal.at = 'continuity';
    const edge = foot(handCards(laid.elements)[0]!);
    if (!continuous(draw, edge)) return fallback;
    const lay = core.layout(), cards = hand.cards.slice(), op = hand.op, source = room.file;
    const geometry = handCards(laid.elements).map(e => {
      const [x, y, width, height] = e.box!;
      return blockRect(lay, { x, y, width, height });
    });
    const fits = (page: Composed) => geometry.every((r, i) => {
      const t = page.controls.find(a => a.id === 'card:' + i);
      return !!t && !t.unseen && t.drawn.x === r.x && t.drawn.y === r.y
        && t.drawn.width === r.width && t.drawn.height === r.height;
    });
    if (previous && !fits(previous.page)) return fallback;
    const fresh = () => core.state() === state && core.layout() === lay && state.run.overlay === hand && hand.op === op
      && cards.length === hand.cards.length && cards.every((a, i) => a === hand.cards[i]);
    return { laid, defer: false, standing(page, frame) {
      if (!fresh() || !fits(page) || !frame.current(source, page)
          || (previous && !same(targets(previous.page), targets(page)))) return null;
      const saved = JSON.stringify(page);
      return Object.freeze({ page, frame, owns: (shown: TransitPage, now: TransitDraw['core'], file: LayoutFile, y: number) =>
        shown.page === page && shown.frame === frame && core === now && source === file && y === edge && fresh()
        && saved === JSON.stringify(page) });
    } };
  } catch (error) {
    refusal.at += error instanceof Error ? ': ' + error.message : ': exception';
    return fallback;
  }
}
