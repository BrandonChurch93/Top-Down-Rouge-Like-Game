// Private hand geometry. The phone route owns enrollment and input.
// No alternative form, submission or state change. Decline to the exact input.
import type { CisternDraw } from '../app/hand-cistern';
import type { TransitDraw, TransitPage } from './binders/g2/hand-transit';
import { settingNumber } from '../data/index';
import { views } from '../data/views';
import styles from '../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../sim/cards/index';
import { toolTold, type ToolTold } from '../sim/cards/told';
import { iconWidth } from './beside';
import { bindHud } from './bind';
import { boundHandFrame } from './bound';
import { firstHandLesson, handLessonPlates, handRoom } from './binders/first-hand-lesson';
import { captureHandFaces } from './binders/g2/hand-face';
import { entranceTravel, handCards, handRestStrip, handWordsDrop } from './binders/hand-parts';
import { generatedHudTarget } from './binders/g2/hand-hud';
import type { HandToolInput } from './binders/g2/hand-quote';
import { HAND_DEPTHS } from './hand-moment';
import { clerestoryLook, FOUND, layPaint, laySidewaysPips, MUTATION_TAG } from './binders/level_up';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import type { Line } from './card-lines';
import { HAND_STANDARD } from './flow';
import { lightXp } from './hand-xp';
import { LiveLesson } from './run-moments';
import { itemOf, showItem } from './item-art';
import { COMMITTED, frameIn } from './kit-register';
import plan from './lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { linesTold } from './line-break';
import { lineMeasure, saidBy } from './own-words';
import { kitInset } from './sheet-inset';
import { capsOf, deepTail, lineBase, stemRows } from './strip-words';
import { blockRect, designBox, pinnedRect, touchMin, type Pin, type WindowLayout } from './window-rule';
import { hasWords, words } from './words';
import { buildTransept125, pockets, transept125Window } from './lay-transept125';
import { referenceEarn, referenceGrid, sidewaysCarrier } from './transept-reference';
import { touchLesson } from './lay-transept-lesson';
import { buildLargeSideways, largeSideways } from './lay-transept150';

const family = 'sideways_phone', f = plan.families[family];
const { picks: p, tools: t, floors, rule } = plan;
const [W, H] = f.window_pt, [cw] = f.card_pt;
const clear = rule.rows_clear_pt, step = p.step_min_pt, rise = p.tag_rise_pt;
const focus = styles.focus_ring, guard = focus.offset + focus.gold_w + focus.dark_w + clear;
const order = t.order as (keyof ToolTold)[];
const half = (n: number) => Math.ceil(n * 2) / 2;
const key = (text_key: string): E => ({ name: text_key, text_key });
const named = (name_id: string): E => ({ name: name_id + ' name', name_id });
const fact = (l: Line): E => ({ ...key(l.key), vars: { ...l.vars } });
const normal = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const foot = (e: E) => e.box![1] + e.box![3];
type Face = ReturnType<typeof captureHandFaces>[number];

function need(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error(reason);
}
// Pinned gear follows the safe edges, while the deal follows the centred
// block. Undo blockRect before comparing the two in design points.
function inBlock(lay: WindowLayout, x: number, y: number) {
  const box = designBox(family);
  return { x: box.x + (x - lay.block.x) / lay.pxPerUnit, y: box.y + (y - lay.block.y) / lay.pxPerUnit };
}
function pinned(e: E, lay: WindowLayout) {
  const [x, y, width, height] = e.box!;
  const r = pinnedRect(lay, { x, y, width, height }, e.pin as Pin);
  const end = inBlock(lay, r.x + r.width, r.y + r.height);
  return { l: inBlock(lay, r.x, r.y).x, r: end.x, b: end.y };
}
function text(e: E, style: string, size: number, box: number[], lines = 1, line_height = 1): E {
  return { ...e, box, size, style, lines, line_height, scales: false, align: 'center' };
}
function wide(e: E, style: string, size: number) {
  const measure = lineMeasure(style);
  need(measure && saidBy(e), 'unknown word ' + e.name);
  return half(measure(saidBy(e), size));
}
function rows(e: E, file: LayoutFile) {
  const s = saidBy(e), measure = lineMeasure(e.style), size = e.size!;
  const beside = e.icon ? iconWidth(COMMITTED, { part: e.icon, pt: 1 }, e.icon_h!) + e.gap! : 0;
  const lines = linesTold(e, file, s, beside || undefined) ?? [s];
  need(measure && s && size >= floors.text_pt && (!e.text_key || hasWords(e.text_key))
    && normal(lines.join(' ')) === normal(s) && lines.length <= (e.lines ?? 1)
    && lines.every((v, i) => Math.max(measure(v, size), measure(v, size, i + 1 < lines.length))
      + beside <= e.box![2]), 'unfitted ' + e.name + ': ' + lines.join(' / '));
  return lines.length;
}

// The two unused ends of the safe box are NOT the block margins. A read
// opens opposite its finger, outside every target even with focus. Budget
// every field from its real breaks before offering even the resting picture.
function inspection(file: LayoutFile, fields: E[], x: number, y: number, w: number, bottom: number, k: number): E {
  const pad = kitInset({}, file), inside = w - 2 * pad;
  const size = floors.text_pt, room = bottom - y;
  const sizePx = size * k, line = sizePx * p.line_height;
  // A one-line room at zero yields the painter's whole-point baseline under its top.
  const under = lineBase({ rect: { x: 0, y: 0, width: inside * k, height: line },
    sizePx, lineHeight: p.line_height, unit: k }, 1);
  need(under !== null, 'inspection baseline');
  let at = pad, last = 0;
  const children = fields.map((field, i) => {
    const style = i ? 'small' : 'small_gold';
    const e = text(field, style, size, [pad, at, inside, room],
      Math.floor(room / (size * p.line_height)), p.line_height);
    const n = rows(e, file);
    e.lines = n;
    e.box![3] = half(n * size * p.line_height);
    need(rows(e, file) === n, 'unstable line count');
    // capsOnPlates centres multi-line ink on the supplied middle, translating
    // the whole line box. Reserve both that box and the snapped ink, including
    // the tallest stem and deepest tail, before starting the next field.
    const weight = styles.styles[style].weight;
    const caps = capsOf(sizePx, weight), stem = stemRows(sizePx, weight), tail = deepTail(sizePx, weight);
    need(caps !== null && stem !== null && tail !== null, 'inspection face');
    const height = e.box![3] * k, depth = (n - 1) * line;
    const cap = n === 1 ? caps : Math.round(caps) + 1;
    const shift = n === 1 ? 0 : (line + cap) / 2 - under;
    const snap = (n === 1 ? 1 : k) / 2;
    const base = (height - depth + cap) / 2;
    const head = Math.min(0, shift, base - snap - stem);
    const reach = Math.max(height, height + shift, base + snap + Math.ceil(depth) + Math.ceil(tail));
    // Keep the plan gap between nominal fields and half a point of slack
    // beyond the two-point clear floor between occupied envelopes.
    const free = i ? last + clear * k + k / 2 : pad * k;
    e.box![1] = half(Math.max(at, (free - head) / k));
    last = e.box![1] * k + reach;
    at = foot(e) + p.tag_gap_pt;
    return e;
  });
  const h = half(last / k) + pad;
  need(h <= room && inside > 0, 'inspection height ' + h + '/' + room);
  return { name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
    box: [x, y + (room - h) / 2, w, h], children };
}

function card(file: LayoutFile, o: Face, host: E, x: number, y: number, h: number, bodySize: number,
  keyed?: { cap?: E }): E {
  const id = o.card.item, pad = p.card_pad_pt, inner = cw - 2 * pad;
  need(id && o.card.isNew && !o.card.held && o.card.rank === 1 && !o.told.ready && o.partner
    && o.partners.length && same(o.badges, [o.loan ? FOUND : 'run.card.badge_new', ...(o.mount ? [MUTATION_TAG] : [])]),
  'outside new offer');
  const band = Math.max(...['card.frame.default', 'card.frame.gold'].map(part =>
    frameIn(COMMITTED, part, host.slice_pt)?.band ?? Infinity));
  need(host.part === 'card.frame.default' && pad >= band + clear, 'card band');
  const pattern = host.children!.find(e => e.name.endsWith(' art'))!;
  function picture(item: string, box: number[]): E {
    const e = { name: item + ' art', picture: pattern.picture, fit: pattern.fit, box };
    showItem(e, item);
    need(e.picture && itemOf(e.picture) === item, 'missing art ' + item);
    return e;
  }
  const size = floors.text_pt;
  const tags = o.badges.map(k => {
    const icon = k === MUTATION_TAG ? 'icon.horseshoe' : undefined;
    const extra = icon ? iconWidth(COMMITTED, { part: icon, pt: 1 }, size) + p.tag_gap_pt : 0;
    const w = half(wide(key(k), 'badge_gold', size) + extra + 2 * p.tag_pad_pt);
    return text({ ...key(k), name: 'badge ' + words(k), part: 'pill.dark.plain',
      ...(icon ? { icon, icon_h: size, gap: p.tag_gap_pt } : {}) }, 'badge_gold', size, [0, -rise, w, 2 * rise]);
  });
  let left = (cw + p.tag_gap_pt - tags.reduce((a, e) => a + e.box![2] + p.tag_gap_pt, 0)) / 2;
  need(left >= pad, 'badges over rim');
  for (const tag of tags) { tag.box![0] = left; left += tag.box![2] + p.tag_gap_pt; }
  const kindY = Math.max(rise, band) + step, wellY = kindY + p.kind_pt + step;
  // The picture well alone may give back height (lay-hand.inputs: well, foot).
  const bodyH = half(f.line_lines * bodySize * p.line_height);
  const under = step * 3 + f.name_pt + p.pip_pt + bodyH + band + plan.foot.clear_pt + clear;
  const well = keyed ? Math.min(f.icon_pt, Math.floor((h - wellY - under) * 2) / 2) : f.icon_pt;
  need(well >= plan.well.min_pt, 'keyed well');
  const ix = (cw - well) / 2, art = well - 2 * clear;
  const nameY = wellY + well + step, pipY = nameY + f.name_pt + step, bodyY = pipY + p.pip_pt + step;
  const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
  const evo = key('run.card.partner_evo'), ew = wide(evo, 'badge_gold', size) + 2 * clear;
  const cap = keyed?.cap;
  const start = cap ? Math.max(ix, pad + cap.box![2] + clear) : ix;
  const ex = start + well + p.partner_gap_pt, ey = wellY + p.partner_pt + p.partner_gap_pt;
  const partners = o.partners.map((item, i) =>
    picture(item, [ex + (ew - p.partner_pt) / 2, ey + i * (p.partner_pt + p.partner_gap_pt), p.partner_pt, p.partner_pt]));
  need(ex + ew <= cw - pad && foot(partners.at(-1)!) <= wellY + well, 'partner rail');
  const body = text(fact(o.effect), 'ink_text', bodySize,
    [pad, bodyY, inner, bodyH], f.line_lines, p.line_height);
  need(foot(body) + band + plan.foot.clear_pt + clear <= h, 'insufficient descender room');
  const children: E[] = [
    text(key(o.kindKey), 'ink_tag', p.kind_pt, [pad, kindY, inner, p.kind_pt]),
    { name: 'well', part: 'well.art', box: [start, wellY, well, well] },
    picture(id, [start + clear, wellY + clear, art, art]),
    { name: 'evolution', fill: p.shade_fill, box: [ex, wellY, ew, p.partner_pt] },
    text(evo, 'badge_gold', size, [ex, wellY, ew, p.partner_pt]), ...partners,
    text(named(id), 'ink_name', f.name_pt, [pad, nameY, inner, f.name_pt]),
    ...Array.from({ length: n }, (_, i) => ({ name: 'pip ' + (i + 1), part: 'pips',
      state: i === 0 ? 'star filled' : 'diamond empty',
      box: [(cw - n * stride + p.pip_gap_pt) / 2 + i * stride, pipY, p.pip_pt, p.pip_pt] })),
    body, ...tags,
  ];
  if (cap) children.push({ ...cap, box: [start - clear - cap.box![2], wellY, cap.box![2], cap.box![3]] });
  for (const e of children) if (e.style) rows(e, file);
  return { name: 'card ' + id, role: 'row', part: host.part, slice_pt: host.slice_pt, box: [x, y, cw, h], children };
}

export function foundRefill(c: CisternDraw['core']) {
  const state = c.state(), hand = state?.run.overlay, loan = state?.meta.start.loan;
  return !!state && !!loan && hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 2
    && state.build.banished.includes(loan) && c.store.textSizePct() === 100;
}

function firstAt(c: CisternDraw['core']) {
  const lay = c.layout(), win = c.window(), state = c.state(), hand = state?.run.overlay;
  if (!sidewaysCarrier(c)
      || !state || hand?.kind !== 'hand' || hand.handNo !== 1 || (hand.op !== 1 && !foundRefill(c))
      || state.xp.handsShown !== hand.handNo || hand.level !== hand.handNo + 1 || state.xp.level !== hand.level
      || state.meta.start.modelWay || state.meta.capRow.name !== 'phone'
      || c.review !== null || c.fixed() || c.store.textSizePct() !== 100) return false;
  const ui = c.ui(), live = ui.lesson && LiveLesson.geometry(ui.lesson, state, ui);
  return live?.layout === lay && live.window === win && live.textPct === 100 && ui.lesson?.device === 'touch'
    && ui.toolKeys === undefined && clerestoryLook(ui);
}

export function nativeFirst(c: CisternDraw['core']) {
  return firstAt(c) && c.layout().pxPerUnit === 3;
}

export function transeptWindow(c: CisternDraw['core']) {
  if (transept125Window(c) || largeSideways(c)) return true;
  const lay = c.layout(), win = c.window();
  if (firstAt(c)) return true;
  return lay.family === family && c.store.textSizePct() === 100 && win.touch && lay.pxPerUnit === 3
    && win.deviceScale === 3 && win.width === W * 3 && win.height === H * 3
    && (Object.values(lay.insetsPx).every(v => v === 0)
      || (c.state()?.xp.handsShown === 1 && referenceEarn(c) && clerestoryLook(c.ui())));
}

function build(original: LayoutFile, draw: CisternDraw, retained = false, keyed?: Legends): LayoutFile {
  const { core: c, facts: ui, state, room, contact } = draw;
  const file = room.file, lay = c.layout(), win = c.window(), screen = c.screen();
  const hand = state?.run.overlay, m = ui.handMoment, pct = c.store.textSizePct(), k = lay.pxPerUnit;
  const unit = !keyed && firstAt(c) && !nativeFirst(c);
  const opening = !keyed && m?.name === 'entrance' && (unit || nativeFirst(c));
  need(state && state === c.state() && ui === c.ui() && draw.view === c.view() && draw.flashing === c.flashing()
    && hand?.kind === 'hand' && hand.handNo === 1
    && (hand.op === 1 || (foundRefill(c) && !keyed && m?.name === 'rest'))
    && (opening ? state.run.gateTick <= hand.inputFrom : state.run.gateTick >= hand.inputFrom)
    && !hand.banishAsk && !state.run.pause
    && !state.run.frozen && !state.run.end && !state.xp.handQueue.length
    && !c.fixed() && !c.holding() && !c.halted() && !c.asking() && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && ui.handMode === 'pick'
    && m && m.parts.cards.length === hand.cards.length
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment, 'outside rest');
  if (!keyed) need(!ui.handFocus && !ui.handLessonBefore && ui.lesson?.device === 'touch'
    && !m.before && !m.parts.swap && m.chosen == null && (opening
      ? !contact && !ui.handDetail && m.by === null && m.step !== null && m.steps !== null
        && Number.isInteger(m.step) && Number.isInteger(m.steps) && m.step >= 0 && m.step < m.steps
        && m.parts.flight === null && !m.parts.slotLit && m.parts.cards.every(a => !a.fall && a.pulse === null)
      : m.name === 'rest' && m.parts.tools === 1
        && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall)), 'outside touch hand');
  const inset = !keyed && referenceEarn(c) && clerestoryLook(ui);
  need(win.touch && (unit || nativeFirst(c) || (k === 3 && win.deviceScale === k && W * k === win.width && H * k === win.height
    && (inset || Object.values(lay.insetsPx).every(v => v === 0)))) && lay.family === family && pct === 100
    && file === loadedLayout(screen.id, screen.moment, family, pct) && file === room.sibling(screen.moment)
    && file.shape === family && file.text_scale === 1 && original !== file && original.screen_id === screen.id
    && !('lessonLane' in file), 'outside carrier');
  const due = firstHandLesson(state, ui);
  need(due?.moment === HAND_MOMENTS.first && same(due.keys, [FIRST_CARD, CARD_TOOLS]), 'outside first lesson');
  const lesson = loadedLayout(screens[0], due.moment, family, pct), wave = loadedLayout('hud', 'hud_wave', family, pct);
  need(lesson && wave, 'missing held form');
  const units = structuredClone(platesOf(lesson.elements)), gap = handRoom(lesson);
  const { plate, lines } = units[0], caption = lines[0], studs = plate.children!.filter(e => e.part === 'plate.lesson.stud');
  need(units.length === 1 && !plate.hidden && lines.length === 1 && caption.text_key === FIRST_CARD
    && !caption.hidden && !caption.depth && plate.children!.includes(caption) && studs.length === 2
    && gap !== null && gap >= plan.lesson.clear_pt && same(platesOf(original.elements).map(u =>
      u.lines.map(e => e.text_key)), m.name === 'choice' ? [] : [[FIRST_CARD]]), 'owner mismatch');
  const strip = structuredClone(wave.elements.filter(e => !!e.pin));
  bindHud(strip, state);
  const on = keyed || opening ? strip : handRestStrip(strip), slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const pause = on.find(e => e.role === 'pause')!, xp = on.find(e => e.part === 'bar.xp.track')!;
  const [field, dim] = structuredClone(file.elements.slice(0, 2));
  need(field.bleed && dim.dim === 'play' && pause && xp && slots.filter(e => !e.hidden && e.part === 'slot.hud').length === 12,
    'strip unavailable');
  pause.state = 'dimmed';
  dim.light = m.parts.field;
  const gear = slots.filter(e => !e.hidden).map(e => pinned(e, lay));
  const gearEnd = Math.max(...gear.map(r => r.r)), gearFoot = Math.max(...gear.map(r => r.b));
  const end = inBlock(lay, lay.safe.x + lay.safe.width, lay.safe.y + lay.safe.height);
  const design = designBox(family);
  const floor = Math.min(design.y + design.height, end.y), margin = H - floor;
  const edge = inBlock(lay, lay.safe.x, lay.safe.y).x, far = end.x;
  const L = f.letters_pt, head = key('run.card.title'), ink = capsOf(L, styles.styles.title.weight)!;
  const tw = wide(head, 'title', L) + 2 * p.plate_pad_pt[0];
  need(ink && margin >= pinned(xp, lay).b + clear && tw <= plan.heading.plate_max_pt
    && (W - tw) / 2 >= pinned(on.find(e => e.name === 'health bar')!, lay).r + clear
    && (W + tw) / 2 <= pinned(on.find(e => e.name === 'gold plate')!, lay).l - clear, 'heading guard');
  const title = text(head, 'title', L, [(W - tw) / 2, margin - (L - ink) / 2, tw, L]);
  const level = { ...key('run.hud.level'), vars: { run_level: state.xp.level } };
  const pw = wide(level, 'number', p.pill_letters_pt) + 2 * p.pill_pad_pt;
  const pill = text({ ...level, part: 'pill.dark', name: 'head pill' }, 'number', p.pill_letters_pt,
    [(W - pw) / 2, margin + f.pill_pt[0] - f.margin_pt, pw, f.pill_pt[1] - f.pill_pt[0]]);
  const lane = inset ? touchLesson(lesson, lay, plate, lines, pill, gearEnd, gearFoot, gap) : null;
  let upper: number;
  if (lane) upper = lane.upper;
  else {
    const ph = plate.box![3], pad = caption.box![0], oldW = plate.box![2];
    const w = Math.min(oldW, W - 2 * (gearEnd + guard));
    const y = half(foot(pill) + clear);
    plate.box = [(W - w) / 2, y, w, ph];
    studs[1].box![0] -= oldW - w;
    const ch = half(caption.size! * p.line_height);
    caption.box = [pad, (ph - ch) / 2, w - 2 * pad, ch];
    caption.line_height = p.line_height;
    upper = y + (ph - capsOf(caption.size!, styles.styles.small_bold.weight)!) / 2 - foot(pill);
  }
  for (const e of [title, pill, caption]) rows(e, file);
  // Reserve the touch minimum here so hitRects never has to expand the
  // rendered buttons after the lesson and card lanes have been measured.
  const minimum = touchMin(family);
  const d = Math.max(f.tool_pt, half(Math.max(minimum.width, minimum.height) * win.deviceScale / k));
  const countTop = floor - d - t.count_rise_pt - (keyed?.drop ?? 0);
  const top = Math.max(foot(plate) + gap, gearFoot + clear) + rise;
  const height = Math.floor((countTop - upper - top) * 2) / 2;
  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  need(faces.length === settingNumber('hand_size') && hosts.length === faces.length
    && upper >= guard && height <= f.card_pt[1], 'card lane');
  const dx = cw + f.card_gap_pt, x = (W - faces.length * dx + f.card_gap_pt) / 2;
  // Keep the names and pips aligned even if only one effect wraps.
  let bodySize = f.line_pt;
  while (bodySize > floors.text_pt && faces.some(o => {
    const e = text(fact(o.effect), 'ink_text', bodySize,
      [0, 0, cw - 2 * p.card_pad_pt, height], f.line_lines, p.line_height);
    return (linesTold(e, file, saidBy(e))?.length ?? 1) > f.line_lines;
  })) bodySize--;
  const cards = faces.map((o, i) => card(file, o, hosts[i], x + dx * i, top, height, bodySize,
    keyed && { cap: keyed.quick[i] }));

  // Preserve the circular count anchor. The XP plate extends past its
  // owner's hit; space the last pair for that paint plus a full focus ring.
  const r = d / 2, badge = t.count_pt, side = d * t.icon_share;
  const xpWidth = d + f.tool_gap_pt, riseOfCount = t.count_rise_pt;
  const offset = Math.round((r + Math.sqrt(r ** 2 - (r + riseOfCount - badge / 2) ** 2) - badge / 2) * 10) / 10;
  const stride = Math.ceil(Math.max(xpWidth, offset + badge + guard + xpWidth / 2 - r));
  const told = toolTold(state, hand), amount = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const tools = order.map((id, i): E => {
    const name = 'tool ' + id, skip = id === 'skip';
    const spent = id === 'banish' && told[id] === 'used' && foundRefill(c);
    need((spent || told[id] === 'ready') && file.elements.some(e => e.name === name && e.kind === 'tool'), 'tool not ready');
    const mark = text(skip ? { ...key('run.card.tool_skip_xp'), vars: { xp: amount }, part: 'badge.count.wide' }
      : { name: name + ' count', text: String(state.charges[id]), part: 'badge.count' },
    skip ? 'number_gold' : 'number', t.figure_pt, [skip ? r - xpWidth / 2 : offset, 0, skip ? xpWidth : badge, badge]);
    rows(mark, file);
    return { name, kind: 'tool', role: 'secondary', ...(spent ? { state: 'dimmed' } : {}),
      box: [(W - (order.length - 1) * stride - d) / 2 + i * stride,
      countTop, d, riseOfCount + d], children: [
      { name: name + ' rim', part: 'button.round.' + (skip || spent ? 'iron' : 'gold'), box: [0, riseOfCount, d, d] },
      { name: name + ' icon', icon: 'icon.tool.' + id + (skip || spent ? '.light' : ''), icon_h: side,
        box: [r - side / 2, badge + clear, side, side] },
      mark,
    ] };
  });
  if (keyed) bank(tools, keyed, floor, edge, far);
  const right = W - x + guard;
  // Allow for stripWords centring the boxed control on the held top-right plates.
  const plates = on.filter(e => e.name === 'gold plate' || e.name === 'kills plate');
  need(plates.length === 2 && plates.every(e => e.pin === pause.pin && e.box && !e.hidden), 'pause row');
  const pauseFoot = Math.max(pinned(pause, lay).b,
    ...plates.map(e => pinned(e, lay).b - e.box![3] / 2 + pause.box![3] / 2));
  const rightWing = (fields: E[]) => inspection(file, fields, right, pauseFoot + guard, far - right, floor, k);
  // 037:4 keeps the gain off the resting face. Give the upper pocket's
  // name row the complete sentence before measuring the held sheet.
  function pocketCopy(o: Face): Face {
    if (!o.mount) return o;
    const { gains, name } = o.mount;
    need(saidBy(fact(gains)).includes(saidBy(fact(name))), 'missing mutation name');
    return { ...o, mount: { ...o.mount, name: gains } };
  }
  const sheets = lane ? pockets(file, lay, faces.map(pocketCopy), cards, tools, {
    left: plate.box![0] + plate.box![2] + guard, above: pauseFoot + guard, below: lane.tag - guard,
  }) : faces.map((o, i) => {
    const fields = [named(o.card.item!), ...(unit ? [fact(o.rankWord!)] : []),
      ...(o.element ? [fact(o.element)] : []), ...o.body.map(fact),
      ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.name), fact(o.mount.benefit)] : []), fact(o.partner!)];
    if (i !== faces.length - 1) return rightWing(fields);
    try { return inspection(file, fields, edge, gearFoot + guard, x - guard - edge, floor, k); }
    catch (error) {
      if (!unit) throw error;
      return rightWing(fields);
    }
  }).concat(order.map(id => rightWing([key('run.card.help_' + id)]))).map(e => [e]);
  const detail = ui.handDetail;
  need(contact !== 'mixed' && (!detail || contact), 'mixed contact');
  let sheet: E[] | undefined;
  if (contact) {
    const { rest, frame, page, taps } = contact, tap = taps.waiting(rest.pointer);
    const target = page?.controls.find(e => e.id === rest.id);
    // Only the owning route can carry a rest across a dropped tap or a
    // cosmetic tick. Geometry never reinstates a tap or proves submission.
    need(frame && page && (frame.current(file, page) || retained) && !taps.other(rest.pointer) && target?.enabled
      && rest.enabled && !target.unseen
      && (!detail || ('card' in detail ? target.id === 'card:' + detail.card : target.name === detail.tool))
      && (tap ? tap.id === rest.id && tap.screen === screen.id + '/' + screen.moment
        && tap.x >= target.hit.x && tap.x < target.hit.x + target.hit.width
        && tap.y >= target.hit.y && tap.y < target.hit.y + target.hit.height : retained), 'foreign contact');
    const owners = [...cards, ...tools];
    for (const [i, owner] of owners.entries()) {
      const id = i < cards.length ? 'card:' + i : 'run.card.tool_' + order[i - cards.length];
      const [x, y, width, height] = owner.box!, rect = blockRect(lay, { x, y, width, height });
      const matches = page.controls.filter(a => a.id === id), a = matches[0];
      need(matches.length === 1 && a.enabled && !a.unseen && a.name === owner.name
        && same(a.drawn, rect) && same(a.hit, rect), 'changed target ' + id);
    }
    const at = owners.findIndex(e => e.name === target.name);
    need(at >= 0 && sheets[at], 'missing detail');
    if (detail) sheet = sheets[at];
  }
  // A one-line title takes the centre of its backing in capsOnPlates.
  // Trim both pads equally at the XP boundary, not just the top one.
  const titlePad = Math.min(p.plate_pad_pt[1], margin - pinned(xp, lay).b - clear);
  const elements: E[] = [field, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt,
      box: [(W - tw) / 2, margin - titlePad, tw, ink + 2 * titlePad] }, title, pill,
    ...cards, ...tools, ...(sheet ?? [])];
  need(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'plate collision');
  if (opening) {
    // Budget the whole row and both inspection wings before posing any
    // part. None of this page is an offer, including the equality beat.
    elements.push(plate);
    lightXp(xp, m.parts.xpPulse, draw.flashing);
    const ceiling = title.box![1] - (margin - pinned(xp, lay).b);
    const travel = entranceTravel(elements, title, [cards[0]], ceiling, W, countTop - clear, capsOf);
    need(travel, 'missing entrance room');
    travel.rises = cards.map(() => travel.rises[0]);
    layPaint(elements, travel, row => row.children!.filter(e => e.part === 'pips'));
    const moving = boundHandFrame(elements, m, { steady: draw.flashing !== views.hitFlashMostPerS.order[0], travel });
    // Only the displacement is snapped. Mark controls inert AFTER the
    // parts reader, which identifies a repeated open card by matching rims.
    const room = Math.floor(countTop - clear - top - height);
    for (const row of handCards(moving)) row.box![1] = top + Math.min(room, Math.round(row.box![1] - top));
    for (const e of [...cards, ...tools]) moving[elements.indexOf(e)].state = 'dimmed';

    const shade = elements.find(e => e.name === 'head plate')!;
    const light = m.stage.words?.light ?? 0;
    if (!light) shade.hidden = pill.hidden = true;
    else {
      const [x, y, width, height] = moving[elements.indexOf(title)].box!;
      const h = shade.box![3] * height / L;
      shade.box = [x, y + (height - h) / 2, width, h];
      shade.opacity = pill.opacity = light;
      const roll = m.parts.roll, old = roll < .5;
      if (old) pill.vars = { run_level: hand.level - 1 };
      if (roll > 0 && roll < 1) {
        const [, , width, height] = pill.box!;
        const inset = (height - pill.size!) * Math.abs(.5 - roll);
        const label = { ...pill, name: 'head level', valign: old ? 'top' : 'bottom',
          box: [0, old ? inset : 0, width, height - inset] };
        delete label.part;
        delete label.opacity;
        delete pill.text_key;
        delete pill.vars;
        pill.children = [label];
      }
    }
    return { ...original, elements: moving };
  }
  // Carry the turning fan from the entrance into the touch offer and its
  // choice. The painter takes the angle and fade from the running hand.
  if (!keyed && m.parts.rays === 'turning' && !c.options().reduceMotion && nativeFirst(c)) {
    const mark = (depth: string): E => ({ name: depth, depth });
    title.depth = HAND_DEPTHS.words;
    elements.splice(elements.indexOf(title), 1, mark(HAND_DEPTHS.behindWords), title, mark(HAND_DEPTHS.overWords));
  }
  if (keyed) {
    const at = ui.handFocus;
    if (at) {
      const target = 'card' in at ? at.card : tools.findIndex(tool => tool.name === at.tool) + faces.length;
      need('card' in at ? faces[at.card] : target >= faces.length, 'unknown focus');
      elements.push(reading(file, faces, target, plate.box![2], plate.box![1], foot(pill) + upper, top - rise - guard));
    } else if (m.name === 'rest') elements.push(plate);
    return { ...file, elements: posed(draw, elements, title, pill, cards, countTop) };
  }
  // The touch choice carries this rest from the head plate onward. Keep
  // the still rays and the steady highlight with the letters as they fade.
  if (m.parts.rays === 'still' && c.options().reduceMotion && nativeFirst(c)) {
    const mark = (depth: string): E => ({ name: depth, depth });
    title.depth = HAND_DEPTHS.words;
    elements.splice(elements.indexOf(title), 1, mark(HAND_DEPTHS.behindWords), title, mark(HAND_DEPTHS.overWords));
  }
  if (m.parts.pipBreath != null && !c.options().reduceMotion) laySidewaysPips(elements);
  return { ...file, elements: [...elements, plate] };
}

export function transept(original: LayoutFile, draw: CisternDraw) {
  try { return { laid: build(original, draw), reason: null }; }
  catch (e) { return { laid: original, reason: e instanceof Error ? e.message : 'unknown geometry' }; }
}

// Targeting is not a lesson submission. Keep the offered card boxes,
// replace the instruction and retire every tool except the cancel action.
export function targetTransept(rest: LayoutFile, mode: 'hold' | 'banish') {
  const elements = structuredClone(rest.elements);
  const line = platesOf(elements)[0]?.lines[0];
  if (!line || line.text_key !== FIRST_CARD || elements.some(e => e.name === 'inspection')) return null;
  line.text_key = 'run.card.pick_' + mode;
  delete line.break;
  try { rows(line, rest); } catch { return null; }
  for (const e of elements.filter(e => e.kind === 'tool')) {
    const [rim, icon] = e.children ?? [];
    if (!rim || !icon?.icon) return null;
    if (e.name === 'tool ' + mode) {
      e.state = mode === 'hold' ? 'selected' : 'armed';
      rim.part = 'button.round.lit';
      icon.icon = 'icon.close';
    } else {
      e.off = true;
      rim.part = 'button.round.iron';
      if (!icon.icon.endsWith('.light')) icon.icon += '.light';
    }
  }
  return { ...rest, elements };
}

type Readers = Pick<Extract<HandToolInput, { lastDevice: 'keys' }>, 'ownKeys' | 'capCode'>;
type Legends = { quick: (E | undefined)[]; bank: (E | undefined)[]; drop: number };

// Read all seven rows from THIS keyboard, including the optional second slot.
// The app owns mapping a display glyph back to a physical key (hand-quote).
function legends(draw: CisternDraw, readers: Readers, n: number): Legends {
  const current = draw.core.bindings().keyboard, defaults = readers.ownKeys();
  need(current === draw.facts.toolKeys, 'stale keyboard');
  const taken = new Set<string>();
  function label(row: string, name: string) {
    const slots = current?.[row] === undefined ? defaults[row] : current[row];
    need(Array.isArray(slots) && slots.length, 'missing binding');
    for (const glyph of slots) {
      if (glyph === null) continue;
      const code = typeof glyph === 'string' && readers.capCode(glyph);
      need(typeof code === 'string' && code && !taken.has(code), 'bad binding');
      taken.add(code);
    }
    const value = slots.find(v => v !== null);
    if (value === undefined) return;
    const long = value.length > 1, height = t.cap_drop_pt + t.cap_overlap_pt;
    const e = { name: name + value, part: long ? 'key.wide' : 'key.square', text: value, free: true };
    const measure = wide(e, 'small_bold', t.figure_pt);
    const width = long ? Math.max(height, measure + 2 * t.cap_overlap_pt) : height;
    need(measure > 0 && measure <= width, 'unmeasured key');
    const cap = text(e, 'small_bold', t.figure_pt, [0, 0, width, height]);
    rows(cap, draw.room.file);
    return cap;
  }
  const quick = Array.from({ length: n }, (_, i) => label('quick_pick_' + (i + 1), 'key cap '));
  const bank = order.map(id => label(id, 'tool ' + id + ' cap '));
  return { quick, bank, drop: bank.some(Boolean) ? t.cap_drop_pt : 0 };
}

// Fit the whole painted bank, not just four circles. A wide remap or
// Skip quote widens its host and the common pitch, never its text.
function bank(tools: E[], labels: Legends, floor: number, edge: number, far: number) {
  const d = f.tool_pt, rim = t.count_rise_pt + d;
  const radii = tools.map((tool, i) => {
    const cap = labels.bank[i], children = tool.children!;
    if (cap) {
      cap.box![0] = (d - cap.box![2]) / 2;
      cap.box![1] = rim - t.cap_overlap_pt;
      children.push(cap);
    }
    const icon = children[1].box!;
    icon[1] = (t.count_pt + rim - t.cap_overlap_pt - icon[3]) / 2;
    need(icon[1] > t.count_pt && icon[1] + icon[3] < rim - t.cap_overlap_pt, 'icon collision');
    const radius = half(Math.max(...children.map(e => Math.max(d / 2 - e.box![0], e.box![0] + e.box![2] - d / 2))));
    for (const e of children) e.box![0] += radius - d / 2;
    return radius;
  });
  const pitch = Math.max(d + f.tool_gap_pt, ...radii.slice(1).map((r, i) => r + radii[i] + guard * 2));
  tools.forEach((tool, i) => {
    const r = radii[i], x = W / 2 + (i - (tools.length - 1) / 2) * pitch - r;
    const h = rim + (labels.bank[i] ? labels.drop : 0);
    tool.box = [x, tool.box![1], 2 * r, h];
    need(x >= edge + guard && x + 2 * r <= far - guard && foot(tool) <= floor, 'bank width');
  });
  need(Math.max(...tools.map(foot)) === floor, 'outer margin');
}

// The first visible ink takes the hint's ordinate. Read all fields, not
// a clipped excerpt. One extra line is available above the untouched tags.
function reading(file: LayoutFile, faces: Face[], target: number, w: number, y: number, ink: number, limit: number): E {
  const o = faces[target], pad = p.shade_pad_pt[0], size = floors.text_pt;
  const fields = o ? [fact(o.rankWord!), ...(o.element ? [fact(o.element)] : []),
    ...o.body.map(fact), ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.name), fact(o.mount.benefit)] : []),
    fact(o.partner!)] : [key('run.card.help_' + order[target - faces.length])];
  const h = half(size * p.line_height), gap = p.tag_gap_pt, style = 'small';
  const cap = capsOf(size, styles.styles[style].weight);
  need(cap, 'detail font');
  const first = ink - y - (h - cap) / 2;
  const lanes: E[][] = [[]];
  let used = 0;
  for (const field of fields) {
    const width = wide(field, style, size) + 2 * clear;
    need(width <= w - 2 * pad, 'detail width');
    if (used + width > w - 2 * pad) { lanes.push([]); used = 0; }
    const child = text(field, style, size, [used, first + (lanes.length - 1) * (h + step), width, h], 1, p.line_height);
    rows(child, file);
    lanes.at(-1)!.push(child);
    used += width + gap;
  }
  for (const lane of lanes) {
    const last = lane.at(-1)!.box!, shift = (w - last[0] - last[2]) / 2;
    for (const field of lane) field.box![0] += shift;
  }
  const children = lanes.flat(), height = foot(children.at(-1)!) + clear;
  need(first >= clear && y + height <= limit, 'detail height');
  return { name: 'detail strip', role: 'read', box: [(W - w) / 2, y, w, height],
    fill: p.shade_fill, radius: p.plate_radius_pt, children };
}

// The strip is the actual bound HUD, including the initially hidden centre.
// Never send a posed tree back through handParts or rely on its legacy
// thirteen-slot target. A flight goes from the unpulsed primary art (not
// the EVO partner, which also has an " art" name) to a pinned HUD slot.
function posed(draw: CisternDraw, base: E[], title: E, pill: E, cards: E[], ceiling: number): E[] {
  const frame = draw.facts.handMoment!, parts = frame.parts, lay = draw.core.layout();
  const named = (name: string) => base.find(e => e.name === name)!;
  const mark = (depth: string, box?: number[]): E => ({ name: depth, depth, box });
  const rest = title.box!, drop = handWordsDrop(base, title, capsOf);
  const light = frame.stage.words?.light ?? 0;
  for (const e of [named('head plate'), pill]) {
    if (!light) e.hidden = true;
    else if (light < 1) e.opacity = light;
  }
  title.depth = HAND_DEPTHS.words;
  base.splice(base.indexOf(title), 1, mark(HAND_DEPTHS.rest, [...rest]),
    mark(HAND_DEPTHS.strike, rest.map((v, i) => i === 1 ? v - drop : v)),
    mark(HAND_DEPTHS.behindWords), title, mark(HAND_DEPTHS.overWords));
  base.splice(base.findIndex(e => e.dim === 'play') + 1, 0, mark(HAND_DEPTHS.ring));
  for (const card of cards) {
    const pip = card.children!.find(e => e.part === 'pips' && e.state === 'star filled')!;
    pip.depth = HAND_DEPTHS.pip;
    pip.at_depth = HAND_DEPTHS.behindPip;
  }
  base.splice(base.indexOf(cards.at(-1)!) + 1, 0, mark(HAND_DEPTHS.behindPip));
  const out = boundHandFrame(base, frame, {
    steady: draw.flashing !== views.hitFlashMostPerS.order[0], separateFlight: true,
  });
  if (frame.name === 'rest') return out;
  // H2: limit the amplitude, not the travel time. Bound the entire cubic
  // below the first badge even on frames where it is fading out.
  for (const [i, card] of cards.entries()) {
    const index = base.indexOf(card), moved = out[index], share = parts.cards[i];
    if (moved.hidden) continue;
    const room = ceiling - clear - foot(card);
    need(room > clear, 'no fall room');
    if (share.fall) {
      const y = card.box![1] + room * share.fall ** 3;
      out[index] = { ...moved, box: moved.box!.map((n, j) => j === 1 ? Math.min(y, n) : n) };
    }
    need(foot(out[index]) <= ceiling - clear + Number.EPSILON * H, 'pulse clearance');
  }
  // Preserve the kit, names, opacity and children's ink. No active card
  // or tool survives: "off" instead would change the paint as well.
  const result: E[] = out.map(e => e.role === 'row' || e.kind === 'tool' ? { ...e, role: 'read' } : e);
  const amount = parts.flight;
  if (amount === null && !parts.slotLit) return result;
  const chosen = frame.chosen!, source = cards[chosen], offer = frame.before![chosen];
  const pictures = source.children!.filter(e => e.picture && itemOf(e.picture) === offer.item);
  const target = generatedHudTarget(base, draw.state!, offer);
  need(pictures.length === 1 && target?.pin === 'top_left' && same(target.about, target.to), 'flight anchor');
  const picture = pictures[0], [x, y, width, height] = picture.box!;
  const start = { x: source.box![0] + x, y: source.box![1] + y, width, height };
  const [tx, ty, tw, th] = target.to;
  const a = blockRect(lay, start);
  const b = pinnedRect(lay, { x: tx, y: ty, width: tw, height: th }, target.pin);
  for (const r of [a, b]) need(r.x >= lay.safe.x && r.y >= lay.safe.y && r.x + r.width <= lay.safe.x + lay.safe.width
    && r.y + r.height <= lay.safe.y + lay.safe.height, 'flight outside safe');
  if (parts.slotLit) result.push({ name: picture.name + ' slot lit', pin: target.pin,
    box: target.about, stroke: focus.gold, stroke_w: focus.gold_w });
  else {
    need(amount !== null && amount >= 0 && amount < 1, 'flight share');
    const scale = amount * amount * (3 - 2 * amount) / lay.pxPerUnit;
    result.push({ ...picture, name: picture.name + ' in flight', box: [start.x + (b.x - a.x) * scale,
      start.y + (b.y - a.y) * scale, width + (b.width - a.width) * scale, height + (b.height - a.height) * scale] });
  }
  return result;
}

// Called by the submitting owner only, AFTER visible fitted touch rest.
// Return geometry, never submission, credit, a tap, or a replacement deal.
export function captureTranseptKeys(draw: CisternDraw, shown: TransitPage, readers: Readers) {
  const { core, state, facts, room } = draw, hand = state?.run.overlay;
  const source = room.file, layout = core.layout(), moment = facts.handMoment;
  if (!state || !hand || hand.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1 ||
    layout.pxPerUnit !== 3 || !transeptWindow(core) || referenceGrid(layout) || core.store.textSizePct() !== 100 || core.review !== null ||
    draw.contact !== null || facts.lesson?.device !== 'touch' || facts.handDetail || facts.handFocus ||
    facts.handMode !== 'pick' || moment?.name !== 'rest' || moment.before || moment.chosen !== null ||
    state !== core.state() || facts !== core.ui() || !shown.owns?.(shown, core, source, layout.widthPx) ||
    !shown.frame?.current(source, shown.page)) return null;
  const cards = hand.cards.slice(), k = core.bindings().keyboard;
  const stamp = () => JSON.stringify([layout, hand, state.build.weapons, state.build.relics, state.charges,
    state.meta.seed, state.xp.level, facts.lessonsSeen, facts.handChain, facts.look, core.bindings().keyboard]);
  const initial = stamp();
  return (original: LayoutFile, now: CisternDraw): LayoutFile | null => {
    try {
      const m = facts.handMoment;
      need(now.core === core && now.state === state && now.facts === facts && now.room.file === source
        && now.contact === null && now.flashing === draw.flashing && core.layout() === layout && !core.review
        && state.run.overlay === hand && initial === stamp() && core.bindings().keyboard === k
        && cards.every((card, i) => hand.cards[i] === card) && !facts.handDetail && facts.lesson?.device === 'keys'
        && original.elements !== source.elements && original.screen === source.screen
        && original.shape === source.shape && original.text_scale === source.text_scale
        && m && m.parts.swap === null && m.parts.cards.length === cards.length, 'stale deal');
      if (m.name === 'rest') need(!m.before && !facts.handLessonBefore && m.chosen === null && m.by === null
        && m.parts.tools === 1 && m.parts.flight === null && !m.parts.slotLit &&
        m.parts.cards.every(a => a.light === 1 && a.rise === 1 && a.pulse === null && a.fall === 0), 'stale rest');
      else need(m.name === 'choice' && m.by === 'pick' && m.before?.length === cards.length
        && m.before.every((c, i) => c === cards[i]) && m.chosen !== null && Number.isInteger(m.chosen)
        && cards[m.chosen] && !facts.handFocus && m.step !== null && m.steps !== null
        && Number.isInteger(m.step) && Number.isInteger(m.steps) && m.step >= 0 && m.step < m.steps
        && m.parts.slotLit === core.options().reduceMotion && (!m.parts.slotLit || m.parts.flight === null)
        && m.parts.cards.every((a, i) => a.rise === 1 && (i === m.chosen ? !a.fall : a.pulse === null)), 'foreign choice');
      const laid = build(original, now, false, legends(now, readers, cards.length));
      need(m === facts.handMoment && initial === stamp(), 'changed during binding');
      return laid;
    } catch { return null; }
  };
}

// Called after the route has matched the exact primary-down permit, id,
// pointer and still-installed page. No press can start in this adapter.
export function fittedTransept(original: LayoutFile, draw: TransitDraw) {
  const { core, previous, state, facts, contact, room } = draw;
  const source = room.file, lay = core.layout(), hand = state?.run.overlay;
  try {
    need(state && hand?.kind === 'hand' && contact !== 'mixed', 'no owner');
    const { handNo, op } = hand;
    const cards = hand.cards.slice(), edge = lay.widthPx;
    if (previous) need(previous.owns?.(previous, core, source, edge), 'foreign picture');
    if (contact) need(previous && contact.page === previous.page && contact.frame === previous.frame,
      'unowned rest');
    const compose = transept125Window(core) ? buildTransept125 : largeSideways(core) ? buildLargeSideways : build;
    const laid = compose(original, draw, !!contact);
    const pose = (p: TransitPage['page']) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn]);
    // Unlike credit, a captured grip may outlive a turn of the rays or
    // the pip. Check the deal, the source and every other moment field.
    const stamp = () => {
      const m = facts.handMoment;
      return JSON.stringify([hand.cards, facts.lessonsSeen, facts.lesson, m && {
        ...m, parts: { ...m.parts, raysTurn: null, pipBreath: null },
      }]);
    };
    const epoch = stamp();
    const fresh = () => core.state() === state && state.run.overlay === hand && core.layout() === lay
      && core.ui() === facts && hand.handNo === handNo && hand.op === op && transeptWindow(core)
      && cards.length === hand.cards.length && cards.every((c, i) => hand.cards[i] === c) && stamp() === epoch;
    return { laid, standing(page: TransitPage['page'], frame: NonNullable<TransitPage['frame']>): TransitPage | null {
      if (!fresh() || !frame.current(source, page) || (previous && !same(pose(page), pose(previous.page)))) return null;
      const ids = [...cards.map((_, i) => 'card:' + i), ...order.map(id => 'run.card.tool_' + id)];
      const active = page.controls.filter(t => t.enabled && !t.unseen);
      if (active.length !== ids.length || !ids.every(id => active.some(t => t.id === id && same(t.hit, t.drawn)))) return null;
      const saved = JSON.stringify(page);
      return { page, frame, owns: (shown, c, file, width) => c === core && file === source && edge === width
        && shown.page === page && shown.frame === frame && fresh() && JSON.stringify(page) === saved };
    } };
  } catch {
    return { laid: original, standing: null };
  }
}
