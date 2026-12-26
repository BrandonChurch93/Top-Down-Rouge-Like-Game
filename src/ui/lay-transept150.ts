// Large sideways earned deals. The route owns the standing frame
// and all contact permits, as for the smaller carriers.
import type { CisternDraw } from '../app/hand-cistern';
import type { State } from '../sim/contract/index';
import { LiveLesson, type RunUiFacts } from './run-moments';
import { oneOpen } from './binders/hand-detail';
import { sizeAt } from './text-size';
import { applyPublication } from './transept-publication';
import { referenceEarn, referenceGrid } from './transept-reference';
import { touchLesson } from './lay-transept-lesson';
import { settingNumber } from '../data/index';
import { views } from '../data/views';
import styles from '../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../sim/cards/index';
import { toolTold, type ToolTold } from '../sim/cards/told';
import { iconWidth } from './beside';
import { bindHud } from './bind';
import { firstHandLesson, handLessonPlates, handRoom, handRoomFile, handRoomPct } from './binders/first-hand-lesson';
import { captureHandFaces } from './binders/g2/hand-face';
import { entranceTravel, handCards, handRestStrip } from './binders/hand-parts';
import type { boundHandFrame } from './bound';
import { clerestoryCards, clerestoryLook, layPaint, MUTATION_TAG } from './binders/level_up';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import type { Line } from './card-lines';
import { formMoment, HAND_STANDARD, runScreen } from './flow';
import { lightXp } from './hand-xp';
import { itemOf, showItem } from './item-art';
import { COMMITTED, frameIn } from './kit-register';
import plan from './lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { linesFallen, linesTold } from './line-break';
import { lineMeasure, saidBy } from './own-words';
import { kitInset } from './sheet-inset';
import { capsOf, deepTail, lineBase, stemRows } from './strip-words';
import { blockRect, layoutWindow, pinnedRect, referenceInsets, type Pin, type WindowLayout } from './window-rule';
import { hasWords, words } from './words';

const family = 'sideways_phone', f = plan.families[family];
const { picks: p, tools: t, floors, rule } = plan;
const [W, H] = f.window_pt, scale = 1.5;
const clear = rule.rows_clear_pt, rise = p.tag_rise_pt * scale;
const focus = styles.focus_ring, guard = focus.offset + focus.gold_w + focus.dark_w + clear;
// Use the full safe width, less one complete focus envelope at
// each end and between choices. Leave the rounding spare in the gutters.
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
function pinned(e: E, lay: WindowLayout) {
  const [x, y, width, height] = e.box!;
  const r = pinnedRect(lay, { x, y, width, height }, e.pin as Pin);
  return { l: r.x / lay.pxPerUnit, r: (r.x + r.width) / lay.pxPerUnit, b: (r.y + r.height) / lay.pxPerUnit };
}
function text(e: E, style: string, size: number, box: number[], lines = 1, line_height = 1): E {
  return { ...e, box, size, style, lines, line_height, scales: false, align: 'center' };
}
function wide(e: E, style: string, size: number) {
  const measure = lineMeasure(style);
  need(measure && saidBy(e), 'unknown word ' + e.name);
  return half(measure(saidBy(e), size));
}
// Lower bound for two whole lines, never an instruction to break the
// text here. Check the actual breaker AND the natural fold with rows().
function pairWidth(e: E, style: string, size: number) {
  const measure = lineMeasure(style), s = saidBy(e);
  need(measure && s, 'unmeasured pair');
  let best = measure(s, size);
  for (let i = 1; i < s.length; i++) if (s[i] === ' ') {
    const a = s.slice(0, i), b = s.slice(i + 1);
    best = Math.min(best, Math.max(measure(a, size), measure(a, size, true), measure(b, size)));
  }
  return half(best);
}
function rows(e: E, file: LayoutFile) {
  const s = saidBy(e), measure = lineMeasure(e.style), size = sizeAt(e, file);
  const beside = e.icon ? iconWidth(COMMITTED, { part: e.icon, pt: 1 }, e.icon_h!) + e.gap! : 0;
  const lines = linesTold(e, file, s, beside || undefined) ?? [s];
  need(measure && s && size >= floors.text_pt && (!e.text_key || hasWords(e.text_key)), 'unknown ' + e.name);
  const fallen = linesFallen(e, file, s) ?? [s];
  for (const wrap of [lines, fallen]) {
    need(normal(wrap.join(' ')) === normal(s) && wrap.length <= (e.lines ?? 1)
      && wrap.every((v, i) => Math.max(measure(v, size), measure(v, size, i + 1 < wrap.length))
        + beside <= e.box![2]), 'unfitted ' + e.name + ': ' + wrap.join(' / '));
  }
  return Math.max(lines.length, fallen.length);
}

// Noninteractive pockets. The full first line, tags, icon and rank stay
// on the face even during an inspection. Never cover a neighbour or move
// a control. Check every possible read before accepting the first frame.
function pocket(file: LayoutFile, groups: E[][], box: number[], single?: number, limit = 2): E {
  const [x, y, w, h] = box, pad = kitInset({}, file), room = w - 2 * pad;
  const size = floors.text_pt * scale, step = half(size * p.line_height);
  const gap = p.tag_gap_pt, children: E[] = [];
  let at = pad;
  for (const group of groups) {
    const widths = group.map(e => wide(e, 'small', size) + clear);
    const sum = widths.reduce((a, b) => a + b, 0) + (group.length - 1) * gap;
    const lines = sum <= room ? 1 : limit;
    need(group.length === 1 || lines === 1, 'unfitted group');
    const one = lines === 1 && single !== undefined;
    const tall = one ? single : lines * step;
    let left = group.length === 1 ? pad : (w - sum) / 2;
    group.forEach((e, i) => {
      const width = group.length === 1 ? room : widths[i];
      const cell = text(e, i ? 'small' : 'small_gold', size, [left, at, width, tall], lines, one ? 1 : p.line_height);
      rows(cell, file);
      children.push(cell);
      left += width + gap;
    });
    at += tall + gap;
  }
  const height = at - gap + pad;
  need(height <= h && children.length, 'pocket overflow ' + height + '/' + h);
  return { name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
    box: [x, y + (h - height) / 2, w, height], children };
}

function card(file: LayoutFile, o: Face, host: E, x: number, y: number, cw: number, h: number, open: boolean, k: number,
    second = false, stacked = false, banded = false, inspecting = false): E {
  const id = o.card.item, pad = p.card_pad_pt;
  need(id && o.card.isNew && !o.card.held && o.card.rank === 1 && !o.told.ready && o.partner
    && !o.loan && o.partners.length === 1 && o.body.length && same(o.badges, ['run.card.badge_new', ...(o.mount ? [MUTATION_TAG] : [])]),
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
  const size = floors.text_pt * scale;
  const tags = o.badges.map(k => {
    const icon = k === MUTATION_TAG ? 'icon.horseshoe' : undefined;
    const extra = icon ? iconWidth(COMMITTED, { part: icon, pt: 1 }, size) + p.tag_gap_pt : 0;
    const w = half(wide(key(k), 'badge_gold', size) + extra + 2 * p.tag_pad_pt * scale);
    return text({ ...key(k), name: 'badge ' + words(k), part: 'pill.dark.plain',
      ...(icon ? { icon, icon_h: size, gap: p.tag_gap_pt } : {}) }, 'badge_gold', size, [0, -rise, w, 2 * rise]);
  });
  let left = (cw + p.tag_gap_pt - tags.reduce((a, e) => a + e.box![2] + p.tag_gap_pt, 0)) / 2;
  need(left >= pad, 'badges over rim');
  for (const tag of tags) { tag.box![0] = left; left += tag.box![2] + p.tag_gap_pt; }
  if (second || stacked) {
    // The art and the three header rows share the same vertical span.
    // The complete text width below belongs to the attack, then the gain.
    const insetDeal = stacked || banded;
    const side = stacked ? clear + plan.foot.clear_pt : banded ? p.tag_gap_pt : pad;
    const step = p.step_min_pt, inner = cw - 2 * side;
    const well = plan.well.min_pt, art = well - 2 * clear, top = Math.max(band, rise) + step;
    const bank = pad + well + p.partner_gap_pt, span = cw - pad - bank;
    const evo = key('run.card.partner_evo'), ew = wide(evo, 'badge_gold', size) + 2 * clear;
    const ex = cw - pad - p.partner_pt - p.partner_gap_pt - ew;
    const head = Math.max(size, p.partner_pt), partnerY = top + (head - p.partner_pt) / 2;
    const ny = top + head + step;
    // The first relic can take two name rows at full size (037:8).
    const wrapName = stacked && wide(named(id), 'ink_name', f.name_pt) > span;
    const name = text(named(id), 'ink_name', f.name_pt, [bank, ny, span,
      wrapName ? half(2 * f.name_pt * p.line_height) : f.name_pt], wrapName ? 2 : 1, wrapName ? p.line_height : 1);
    const children: E[] = [
      text(key(o.kindKey), 'ink_tag', size, [bank, top, ex - bank - clear, head]),
      { name: 'well', part: 'well.art', box: [pad, top, well, well] },
      picture(id, [pad + clear, top + clear, art, art]),
      { name: 'evolution', fill: p.shade_fill, box: [ex, top, ew, head] },
      text(evo, 'badge_gold', size, [ex, top, ew, head]),
      picture(o.partners[0], [cw - pad - p.partner_pt, partnerY, p.partner_pt, p.partner_pt]), name,
    ];
    const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
    const grade = o.element && fact(o.element), gw = grade ? wide(grade, 'ink_text', size) : 0;
    const track = n * stride - p.pip_gap_pt, used = track + (grade ? p.partner_gap_pt + gw : 0);
    need(used <= span && art > 0 && same(o.body[0], o.effect), 'rank, art or attack');
    const px = bank + (span - used) / 2, py = foot(name) + step + plan.foot.clear_pt;
    for (let i = 0; i < n; i++) children.push({ name: 'pip ' + (i + 1), part: 'pips',
      state: i === 0 ? 'star filled' : 'diamond empty',
      box: [px + i * stride, py, p.pip_pt, p.pip_pt] });
    const element = grade && text(grade, 'ink_text', size, [px + track + p.partner_gap_pt, py, gw, size]);
    // Reserve and check the held element even at rest. A finger changes
    // neither the pip positions nor the start of the attack.
    if (element) {
      rows(element, file);
      if (inspecting) children.push(element);
    }
    let bottom = Math.max(...children.map(foot), element ? foot(element) : 0);
    // Both inset deals need the full dark band for two-line attacks.
    // The name, rank, art and tags keep the entire frame inset.
    if (insetDeal) {
      bottom += clear;
      children.push({ name: 'attack ground', fill: p.shade_fill, box: [0, bottom, cw, h - band - bottom] });
    }
    function paragraph(l: Line, z: number, limit: number, visible = true) {
      const style = insetDeal ? 'small' : 'ink_text';
      const lead = p.line_height, pitch = z * lead, weight = styles.styles[style].weight;
      const e = text(fact(l), style, z, [side, 0, inner, limit * pitch], limit, lead);
      const count = rows(e, file), b = e.box!;
      e.lines = count;
      b[3] = count * pitch;
      need(rows(e, file) === count, 'unstable paragraph');
      const sizePx = z * k, line = pitch * k, depth = (count - 1) * line;
      const under = lineBase({ rect: { x: 0, y: 0, width: inner * k, height: line },
        sizePx, lineHeight: lead, unit: k }, 1);
      const caps = capsOf(sizePx, weight), stem = stemRows(sizePx, weight), tail = deepTail(sizePx, weight);
      need(under !== null && caps !== null && stem !== null && tail !== null, 'paragraph metrics');
      const cap = count === 1 ? caps : Math.round(caps) + 1;
      const shift = count === 1 ? 0 : (line + cap) / 2 - under;
      const base = (line + cap) / 2, snap = k / 2;
      const high = Math.min(0, shift, base - snap - stem);
      const low = Math.max(b[3] * k, base + snap + Math.ceil(depth) + Math.ceil(tail)) + Math.max(0, shift);
      b[1] = bottom + Math.max(step, clear) - high / k;
      bottom = b[1] + low / k;
      if (visible) children.push(e);
    }
    paragraph(o.effect, f.line_pt * scale, insetDeal ? f.line_lines : f.line_lines + 1);
    // Reserve the uncut gain even when only the attack is showing.
    if (second && o.mount && !banded) paragraph(o.mount.gains, size, f.line_lines, inspecting);
    need(bottom + band + plan.foot.clear_pt <= h, 'card foot ' + id + ': ' + bottom + '/' + h);
    children.push(...tags);
    for (const e of children) if (e.style) rows(e, file);
    const floor = COMMITTED.parts[host.part]?.floor;
    need(floor === 'floor.parchment' && COMMITTED.parts[floor], 'card ground');
    return { name: 'card ' + id, role: 'row', part: open ? 'card.frame.gold' : host.part, floor,
      slice_pt: host.slice_pt, box: [x, y, cw, h], children };
  }
  // Read down the art column (kind, well, EVO and portrait), then
  // down the adjacent type column (name, new rank, literal effect).
  const well = f.icon_pt, art = well - 2 * clear, column = well + plan.foot.clear_pt;
  const kindY = rise + clear, wellY = kindY + size + p.partner_gap_pt;
  const ix = pad + (column - well) / 2, ey = wellY + well + p.partner_gap_pt;
  const evo = key('run.card.partner_evo'), ew = wide(evo, 'badge_gold', size) + 2 * clear;
  const ex = pad + (column - ew - p.partner_gap_pt - p.partner_pt) / 2;
  need(ex >= pad && ey + size + pad <= h, 'art column');
  const tx = pad + column + clear, width = cw - tx - pad;
  const nameY = half(kindY + size), pipY = nameY + f.name_pt + clear + plan.foot.clear_pt;
  const bodyY = pipY + p.pip_pt + clear + .5;
  const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
  const lines = f.line_lines + 1, bodySize = f.line_pt * scale;
  const body = text(fact(o.effect), open ? 'small' : 'ink_text', bodySize,
    [tx, bodyY, width, half(lines * bodySize * p.line_height)], lines, p.line_height);
  const px = bodySize * k, caps = capsOf(px, styles.styles.ink_text.weight);
  const tail = deepTail(px, styles.styles.ink_text.weight);
  need(caps && tail, 'body metrics');
  const low = bodyY + body.box![3] / 2 + ((lines - 1) * px * p.line_height
    + Math.round(caps) + 1 + k + 2 * Math.ceil(tail)) / (2 * k);
  // capsOnPlates also translates the multiline box to centre its ink.
  // Reserve a full leading beyond the deeper of the box and tail.
  const leading = half(bodySize * (p.line_height - 1));
  need(Math.max(foot(body), low) + leading + band + plan.foot.clear_pt <= h, 'body foot');
  const children: E[] = [
    text(key(o.kindKey), open ? 'small_gold' : 'ink_tag', size, [pad, kindY, column, size]),
    { name: 'well', part: 'well.art', box: [ix, wellY, well, well] },
    picture(id, [ix + clear, wellY + clear, art, art]),
    { name: 'evolution', fill: p.shade_fill, box: [ex, ey, ew, size] },
    text(evo, 'badge_gold', size, [ex, ey, ew, size]),
    picture(o.partners[0], [ex + ew + p.partner_gap_pt, ey, p.partner_pt, p.partner_pt]),
    text(named(id), open ? 'small_gold' : 'ink_name', f.name_pt, [tx, nameY, width, f.name_pt]),
    ...Array.from({ length: n }, (_, i) => ({ name: 'pip ' + (i + 1), part: 'pips',
      state: i === 0 ? 'star filled' : 'diamond empty',
      box: [tx + (width - n * stride + p.pip_gap_pt) / 2 + i * stride, pipY, p.pip_pt, p.pip_pt] })),
    body, ...tags,
  ];
  for (const e of children) if (e.style) rows(e, file);
  return { name: 'card ' + id, role: 'row', part: open ? 'card.frame.gold' : host.part,
    slice_pt: host.slice_pt, box: [x, y, cw, h], children };
}

export function largeSideways(c: CisternDraw['core']) {
  const win = c.window(), lay = c.layout();
  if (c.store.textSizePct() === 150 && c.state()?.xp.handsShown === 1
      && referenceEarn(c) && clerestoryLook(c.ui())) return true;
  const deal = c.state()?.run.overlay;
  if (c.store.textSizePct() === 150 && deal?.kind === 'hand' && deal.handNo === 2
      && referenceEarn(c) && clerestoryLook(c.ui()) && clerestoryCards(deal.cards)) return true;
  return c.store.textSizePct() === 150 && win.name === null && win.touch && lay.family === family
    && win.deviceScale === 3 && lay.pxPerUnit === 3 && win.width === W * 3 && win.height === H * 3
    && [win.insets, lay.insetsPx].every(a => a.top === 0 && a.left === 0 && a.right === 0 && a.bottom === 0);
}

export function buildLargeSideways(original: LayoutFile, draw: CisternDraw, retained = false): LayoutFile {
  const { core: c, facts: ui, state, room } = draw;
  const file = room.file, lay = c.layout(), screen = c.screen();
  const hand = state?.run.overlay, m = ui.handMoment, pct = c.store.textSizePct();
  need(state && state === c.state() && ui === c.ui() && draw.view === c.view() && draw.flashing === c.flashing()
    && hand?.kind === 'hand' && (hand.handNo === 1 || hand.handNo === 2)
    && hand.op === 1 && state.run.gateTick >= hand.inputFrom && !hand.banishAsk && !state.run.pause
    && !state.run.frozen && !state.run.end && !state.xp.handQueue.length && !ui.handFocus && !ui.handLessonBefore
    && !c.fixed() && !c.holding() && !c.halted() && !c.asking() && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && ui.handMode === 'pick' && ui.lesson?.device === 'touch'
    && m?.name === 'rest' && !m.before && !m.parts.swap && m.chosen == null && m.parts.tools === 1
    && m.parts.cards.length === hand.cards.length && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall)
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment, 'outside rest');
  need(largeSideways(c) && clerestoryLook(ui) && oneOpen(file.elements)
    && ui.handOpen != null && !!hand.cards[ui.handOpen]
    && file === loadedLayout(screen.id, screen.moment, family, pct) && file === room.sibling(screen.moment)
    && file.shape === family && file.text_scale === scale && original !== file && original.screen_id === screen.id
    && !('lessonLane' in file), 'outside carrier');
  return table150(original, file, state, ui, lay, draw, retained);
}

// The presenter installs the opening before the touch route can own a
// fitted rest. The initial open rim is neither a read nor a contact permit.
export function ordinaryTransept150(source: LayoutFile, ordinary: LayoutFile, state: State, ui: RunUiFacts, project: typeof boundHandFrame, flashing?: string): LayoutFile {
  const h = state.run.overlay, m = ui.handMoment, mode = ui.handMode, i = ui.handOpen;
  if (h?.kind !== 'hand' || (h.handNo !== 1 && h.handNo !== 2) || h.op !== 1
      || h.level !== h.handNo + 1 || state.xp.level !== h.level || state.xp.handsShown !== h.handNo
      || state.xp.handQueue.length || state.run.pause || state.run.end || state.run.frozen
      || ui.controllerLost || ui.handFocus || ui.handLessonBefore || ui.lesson?.device !== 'touch'
      || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || state.meta.capRow.name !== 'phone'
      || i == null || !Number.isInteger(i) || !h.cards[i] || h.cards.length !== settingNumber('hand_size')
      || !['pick', 'hold', 'banish'].includes(mode) || !m || m.before || m.chosen != null
      || m.parts.swap || m.parts.flight != null || m.parts.slotLit || m.parts.cards.length !== h.cards.length) return ordinary;
  const entering = m.name === 'entrance';
  if (entering) {
    if ((h.handNo === 2 && !clerestoryLook(ui)) || h.banishAsk !== null || mode !== 'pick' || i !== 0 || ui.handDetail
        || !state.meta.start.firstRun || state.meta.start.modelWay || m.by !== null || m.parts.swap !== null
        || m.step === null || m.steps === null || !Number.isInteger(m.step) || !Number.isInteger(m.steps)
        || m.step < 0 || m.step >= m.steps || m.parts.cards.some(c => c.fall !== 0 || c.pulse !== null)
        || !views.hitFlashMostPerS.order.some(value => value === flashing)) return ordinary;
  } else if (m.name !== 'rest' || m.parts.tools !== 1
      || !m.parts.cards.every(c => c.light === 1 && c.rise === 1 && !c.fall && c.pulse === null)) return ordinary;
  const geometry = LiveLesson.geometry(ui.lesson, state, ui);
  if (geometry?.textPct !== 150) return ordinary;
  const { window: win, layout: lay } = geometry, ask = h.banishAsk, { id, moment } = runScreen(state, ui);
  // At native scale borrow only the second deal's lanes, never its
  // authority at rest. Match physical insets as well as the resulting grid.
  const k = win.deviceScale;
  if (k !== 1 && !(entering && h.handNo === 2 && k === 3)) return ordinary;
  if (k === 3 && referenceGrid(lay)) {
    const sides = referenceInsets(family);
    if ((win.name !== null && win.name !== 'phoneSideways')
        || (['top', 'right', 'bottom', 'left'] as const).some(s => win.insets[s] !== sides[s])) return ordinary;
  } else if (win.name !== null || Object.values(win.insets).some(Boolean)) return ordinary;
  if (!win.touch || win.width !== W * k || win.height !== H * k
      || lay.family !== family || lay.pxPerUnit !== k || !same(lay, layoutWindow(win))
      || (ask === null ? !entering && state.run.gateTick < h.inputFrom : mode !== 'banish' || ask !== i)
      || id !== (ask === null ? HAND_STANDARD.id : 'banish_confirm')
      || !moment || moment !== (ask !== null ? 'banish_new' : mode === 'pick' ? HAND_STANDARD.moment : 'hand_pick_' + mode)
      || source !== loadedLayout(id, formMoment(id, moment, family, 150), family, 150)) return ordinary;
  const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, 150);
  if (!file || file.text_scale !== scale || !oneOpen(file.elements)) return ordinary;
  try {
    return table150(ordinary, file, state, ui, lay, undefined, false, entering ? flashing : undefined, project);
  } catch {
    // Unavailable lesson, unfit deal or missing bound question: never mix two layouts.
    return ordinary;
  }
}

function table150(original: LayoutFile, file: LayoutFile, state: State, ui: RunUiFacts, lay: WindowLayout,
    draw?: CisternDraw, retained = false, entranceFlash?: string, project?: typeof boundHandFrame): LayoutFile {
  const hand = state.run.overlay, m = ui.handMoment, k = lay.pxPerUnit, pct = 150;
  need(hand?.kind === 'hand' && m && (m.name === 'rest' || (!draw && entranceFlash !== undefined && m.name === 'entrance'))
    && ui.handOpen != null && hand.cards[ui.handOpen], 'outside earned deal');
  const second = hand.handNo === 2, teaching = second ? CARD_TOOLS : FIRST_CARD;
  const stacked = !second && referenceGrid(lay);
  const banded = second && referenceGrid(lay);
  if (second) need(hand.level === 3 && state.xp.level === 3 && state.xp.handsShown === 2
    && state.meta.capRow.name === 'phone' && state.meta.start.firstRun && !state.meta.start.modelWay
    && ui.handChain?.from === 1 && ui.handChain.to === 1 && !draw?.core.review && ui.toolKeys === undefined
    && clerestoryCards(hand.cards), 'outside second earn');
  const due = firstHandLesson(state, ui);
  need(due && due.moment === (second ? HAND_MOMENTS.second : HAND_MOMENTS.first)
    && same(due.keys, second ? [CARD_TOOLS] : [FIRST_CARD, CARD_TOOLS]), 'outside earned lesson');
  const lesson = loadedLayout(screens[0], due.moment, family, pct), wave = loadedLayout('hud', 'hud_wave', family, pct);
  const base = draw ? loadedLayout(screens[0], due.moment, family, handRoomPct()) : handRoomFile(due.moment, family);
  need(lesson && wave && base, 'missing held form');
  const units = structuredClone(platesOf(lesson.elements)), gap = handRoom(base);
  const { plate, lines } = units[0], caption = lines[0], studs = plate.children!.filter(e => e.part === 'plate.lesson.stud');
  need(units.length === 1 && !plate.hidden && lines.length === 1 && caption.text_key === teaching
    && !caption.hidden && !caption.depth && plate.children!.includes(caption) && studs.length === 2
    && gap !== null && gap >= plan.lesson.clear_pt && !!ui.lessonsSeen?.includes(FIRST_CARD) === second
    && !ui.lessonsSeen?.includes(CARD_TOOLS) && (draw ? platesOf(original.elements).every(u => u.plate.hidden)
      : !platesOf(file.elements).length),
  'owner mismatch');
  const strip = structuredClone(wave.elements.filter(e => !!e.pin));
  bindHud(strip, state);
  const on = m.name === 'entrance' ? strip : handRestStrip(strip);
  const slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const pause = on.find(e => e.role === 'pause')!, xp = on.find(e => e.part === 'bar.xp.track')!;
  const [field, dim] = structuredClone(file.elements.slice(0, 2));
  need(field.bleed && dim.dim === 'play' && pause && xp && slots.filter(e => !e.hidden && e.part === 'slot.hud').length === 12,
    'strip unavailable');
  pause.state = 'dimmed';
  dim.light = m.parts.field;
  const gear = slots.filter(e => !e.hidden).map(e => pinned(e, lay));
  const gearEnd = Math.max(...gear.map(r => r.r)), gearFoot = Math.max(...gear.map(r => r.b));
  const floor = (lay.safe.y + lay.safe.height) / k, margin = H - floor;
  const edge = lay.safe.x / k, far = edge + lay.safe.width / k;
  const L = f.letters_pt, head = key('run.card.title'), ink = capsOf(L, styles.styles.title.weight)!;
  const tw = wide(head, 'title', L) + 2 * p.plate_pad_pt[0];
  need(ink && margin >= pinned(xp, lay).b + clear && tw <= plan.heading.plate_max_pt
    && (W - tw) / 2 >= pinned(on.find(e => e.name === 'health bar')!, lay).r + clear
    && (W + tw) / 2 <= pinned(on.find(e => e.name === 'gold plate')!, lay).l - clear, 'heading guard');
  const title = text(head, 'title', L, [(W - tw) / 2, margin - (L - ink) / 2, tw, L]);
  const level = { ...key('run.hud.level'), vars: { run_level: state.xp.level } };
  const pw = wide(level, 'number', p.pill_letters_pt * scale) + 2 * p.pill_pad_pt * scale;
  // The soft plate is already trimmed against XP. Follow its actual
  // lower edge with two clears rather than reserving the unused pad
  // again. Keep the lesson gap intact and let the card grow upwards.
  const titlePad = Math.min(p.plate_pad_pt[1], margin - pinned(xp, lay).b - clear);
  const pillTop = half(margin + ink + titlePad + 2 * clear);
  const pill = text({ ...level, part: 'pill.dark', name: 'head pill' }, 'number', p.pill_letters_pt * scale,
    [(W - pw) / 2, pillTop, pw, (f.pill_pt[1] - f.pill_pt[0]) * scale]);
  // The second form centres two sentences in a narrow column. Its
  // column offset is not a rim: keep both studs and the native two
  // lines on the inset window; the uncut carrier fits a single line.
  const note = sizeAt(caption, lesson), ch = banded ? 2 * note : half(note * p.line_height);
  const ph = banded ? ch + 2 * p.shade_pad_pt[1] : second || stacked ? ch + 2 * clear : plate.box![3];
  const oldW = plate.box![2];
  const inset = second || stacked ? studs[0].box![0] + studs[0].box![2] + clear : caption.box![0];
  const w = (banded ? pairWidth : wide)(caption, 'small_bold', note) + 2 * (inset + clear);
  const plateLeft = second ? Math.max(gearEnd + guard, (W - w) / 2) : (W - w) / 2;
  need(note === 24 && (second ? plateLeft + w <= far : w <= Math.min(oldW, W - 2 * (gearEnd + guard))), 'plate width');
  // Reserve the full held-name row between the title and lesson even at
  // rest. Use exact points here: rounding up each lane spends the last
  // fraction needed by the three-line attack and the two lower reads.
  const readTop = margin + ink + titlePad + clear;
  // A single line needs no interline leading. Keep one extra
  // clear in the box, plus both kit insets and the full group gap.
  // Multiline reads retain their full pitch. The gold frame needs the
  // recovered height even while a different weapon is open.
  const step = floors.text_pt * scale + clear;
  const readFoot = second ? readTop + 2 * kitInset({}, file) + step : 0;
  const y = banded ? half(readFoot + clear) : second ? Math.max(foot(pill), readFoot) + clear : half(foot(pill) + clear);
  plate.box = [plateLeft, y, w, ph];
  studs[1].box![0] -= oldW - w;
  if (second) {
    for (const stud of studs) stud.box![1] = (ph - stud.box![3]) / 2;
    need(ch <= ph && studs[0].box![0] + studs[0].box![2] + clear <= inset
      && studs[1].box![0] >= w - inset + clear, 'lesson studs');
    if (banded) need(caption.lines === 2 && y >= foot(pill) + clear, 'second caption');
    else {
      delete caption.break;
      caption.lines = 1;
    }
  }
  caption.box = [inset, (ph - ch) / 2, w - 2 * inset, ch];
  caption.line_height = banded ? 1 : p.line_height;
  for (const e of [title, pill, caption]) rows(e, file);
  let upper = stacked ? touchLesson(lesson, lay, plate, lines, pill, gearEnd, gearFoot, gap).upper
    : y + (ph - capsOf(note, styles.styles.small_bold.weight)!) / 2 - foot(pill);
  if (banded) {
    // capsOnPlates centres first capital to last baseline, then the
    // painter snaps the baseline to a whole point. Balance actual ink.
    const weight = styles.styles.small_bold.weight, caps = capsOf(note * k, weight), stem = stemRows(note * k, weight);
    need(caps && stem && rows(caption, file) === 2, 'lesson ink');
    const first = Math.round(y + (ph - note + (Math.round(caps) + 1) / k) / 2);
    upper = first - stem / k - foot(pill);
    applyPublication(lesson, lay, plate, lines);
  }
  const countTop = floor - f.tool_pt - t.count_rise_pt;
  const top = Math.max(foot(plate) + gap, gearFoot + clear) + rise;
  const pocketDepth = 2 * (kitInset({}, file) + half(floors.text_pt * scale * p.line_height));
  const height = banded ? countTop - upper - top : stacked ? Math.min(countTop - upper, floor - guard - pocketDepth) - top : second
    ? Math.min(countTop - upper, floor - guard - 2 * (step + kitInset({}, file)) - p.tag_gap_pt) - top
    : Math.floor((countTop - upper - top) * 2) / 2;
  if (second) need(countTop - top - height <= upper + 1, 'unbalanced card lane');
  const insetDeal = stacked || banded;
  if (insetDeal) need(Math.abs(countTop - top - height - upper) <= rule.within_pt
    && top - rise >= foot(plate) + gap && top - rise >= gearFoot + clear, 'unbalanced inset lane');
  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  need(faces.length === settingNumber('hand_size') && hosts.length === faces.length
    && upper >= guard && height <= f.card_pt[1], 'card lane');
  const cw = Math.floor((far - edge - guard * (faces.length + 1)) / faces.length);
  const x = edge + guard, dx = (far - guard - x - cw) / (faces.length - 1);
  need(dx - cw >= guard && height >= floors.finger_pt, 'focus room');
  const gain = second && faces[2].mount;
  if (second) need(gain && !faces[0].mount && !faces[1].mount
    && saidBy(fact(gain.gains)).includes(saidBy(fact(gain.name))), 'not the earned mount');
  const extra = gain ? Math.max(0, Math.ceil(wide(fact(gain.gains), 'ink_text', floors.text_pt * scale)
    + 2 * p.card_pad_pt + clear - cw)) : 0;
  const widths = faces.map((_, i) => cw + (i === 2 ? extra : -extra / 2));
  if (insetDeal) {
    // Keep the two widest descriptions intact, giving the remainder
    // to the short relic on the first deal and the censer on the next.
    const side = stacked ? clear + plan.foot.clear_pt : p.tag_gap_pt;
    const spare = stacked ? 2 : 0;
    let remaining = far - x - faces.length * guard;
    for (const [i, o] of faces.entries()) if (i !== spare) {
      widths[i] = pairWidth(fact(o.effect), 'small', f.line_pt * scale) + 2 * side;
      remaining -= widths[i];
    }
    widths[spare] = remaining;
  }
  let next = x;
  const detail = ui.handDetail;
  const cards = faces.map((o, i) => {
    const width = widths[i], left = insetDeal ? next : x + (dx - extra / 2) * i;
    next = left + width + guard;
    if (second || stacked) need(width >= floors.finger_pt, 'choice width');
    return card(file, o, hosts[i], left, top, width, height, i === ui.handOpen, k, second, stacked, banded,
      !!detail && 'card' in detail && detail.card === i);
  });
  if (insetDeal) need(next === far, 'unspent choice lane');

  // Keep all four tools centred. Only the uncut second deal needs
  // to fit the XP payout inside its own hit for a two-line benefit.
  const d = f.tool_pt, r = d / 2, badge = t.count_pt, side = d * t.icon_share;
  const xpWidth = second && !banded ? d : d + f.tool_gap_pt, riseOfCount = t.count_rise_pt;
  const offset = Math.round((r + Math.sqrt(r ** 2 - (r + riseOfCount - badge / 2) ** 2) - badge / 2) * 10) / 10;
  const stride = second && !banded ? half(Math.max(d, offset + badge) + guard)
    : Math.ceil(Math.max(xpWidth, offset + badge + guard + xpWidth / 2 - r));
  const told = toolTold(state, hand), amount = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const tools = order.map((id, i): E => {
    const name = 'tool ' + id, skip = id === 'skip';
    need(told[id] === 'ready' && file.elements.some(e => e.name === name && e.kind === 'tool'), 'tool not ready');
    const cancel = !draw && ui.handMode === id, off = !draw && ui.handMode !== 'pick' && !cancel;
    const iron = skip || off;
    const mark = text(skip ? { ...key('run.card.tool_skip_xp'), vars: { xp: amount }, part: 'badge.count.wide' }
      : { name: name + ' count', text: String(state.charges[id]), part: 'badge.count' },
    skip ? 'number_gold' : 'number', t.figure_pt, [skip ? r - xpWidth / 2 : offset, 0, skip ? xpWidth : badge, badge]);
    if (!draw && skip) mark.name = name + ' xp';
    if (second && skip) need(wide(mark, 'number_gold', t.figure_pt) + 2 * kitInset({}, file) <= xpWidth,
      'skip payout inset');
    rows(mark, file);
    return { name, kind: 'tool', role: 'secondary', box: [(W - (order.length - 1) * stride - d) / 2 + i * stride,
      countTop, d, riseOfCount + d],
      ...(off ? { off: true } : cancel ? { state: id === 'hold' ? 'selected' : 'armed' } : {}),
      children: [
      { name: name + ' rim', part: 'button.round.' + (iron ? 'iron' : cancel ? 'lit' : 'gold'), box: [0, riseOfCount, d, d] },
      { name: name + ' icon', icon: 'icon.tool.' + id + (iron ? '.light' : ''), icon_h: side,
        box: [r - side / 2, badge + clear, side, side] },
      mark,
    ] };
  });
  // Allow for stripWords centring the boxed control on the held top-right plates.
  const plates = on.filter(e => e.name === 'gold plate' || e.name === 'kills plate');
  need(plates.length === 2 && plates.every(e => e.pin === pause.pin && e.box && !e.hidden), 'pause row');
  const pauseFoot = Math.max(pinned(pause, lay).b,
    ...plates.map(e => pinned(e, lay).b - e.box![3] / 2 + pause.box![3] / 2));
  // The upper pocket is above all grips. Spend the spare space to
  // either side of the tool row for the two longer fields. The gold
  // rim names the open card; a held card names itself independently.
  // The stud and the inspection backing are both passive. Keep a full
  // focus envelope above the cards and below Pause and the card feet.
  const right = plate.box![0] + w + (stacked ? clear : guard), above = pauseFoot + guard, below = top + height + guard;
  if (second || stacked) need(plate.box![1] >= pauseFoot + clear && readTop >= pinned(on.find(e => e.name === 'health bar')!, lay).b + clear,
    'lesson and read below HUD');
  const start = banded ? gearEnd + guard : plateLeft;
  const headRoom = second ? [start, readTop, pill.box![0] - guard - start, y - clear - readTop]
    : [right, above, far - right, top - rise - guard - above];
  const leftRoom = [edge, below, tools[0].box![0] - guard - edge, floor - below];
  const after = tools.at(-1)!.box![0] + r + xpWidth / 2 + guard;
  const rightRoom = [after, below, far - after, floor - below];
  // The two short fields flank the pill. The passive backings stay
  // inside the lesson's outer right edge and clear of the lit slots.
  const shoulder = [right, above, far - right, top - rise - guard - above];
  const restHeight = plate.box![1] - readTop - plan.foot.clear_pt;
  const nameLeft = gearEnd + clear, stageLeft = pill.box![0] + pill.box![2] + clear;
  const nameRoom = [nameLeft, readTop, pill.box![0] - clear - nameLeft, restHeight];
  const stageRoom = [stageLeft, readTop, plate.box![0] + w - clear - stageLeft, restHeight];
  const sheets = faces.map(o => {
    if (insetDeal) {
      // Keep all detail, including the gain, with its own hold only.
      // The partner may take both rows without displacing the stage.
      const single = floors.text_pt * scale;
      const read = [pocket(file, [[named(o.card.item!)]], nameRoom, single),
        pocket(file, [[fact(o.partner!)]], leftRoom)];
      const extra = o.body.slice(1).map(l => [fact(l)]);
      if (o.mount) {
        need(saidBy(fact(o.mount.gains)).includes(saidBy(fact(o.mount.name))), 'unidentified gain');
        read.push(pocket(file, [[fact(o.mount.stageWord)]], stageRoom, single),
          pocket(file, [[fact(o.mount.gains)]], rightRoom));
        extra.push([fact(o.mount.benefit)]);
      }
      if (extra.length) read.push(pocket(file, extra, shoulder, undefined, banded ? 3 : 2));
      return read;
    }
    // Charges spans the right wing. Put the held name beside the level
    // pill and keep the mount stage with its name above the partner.
    if (second) {
      const title = [[named(o.card.item!)]], partner = [[fact(o.partner!)]];
      const extra = o.body.slice(1).map(l => [fact(l)]);
      if (o.mount) {
        partner.unshift([fact(o.mount.stageWord), fact(o.mount.name)]);
        extra.push([fact(o.mount.benefit)]);
      }
      return [pocket(file, title, headRoom, step), pocket(file, partner, rightRoom, step),
        ...(extra.length ? [pocket(file, extra, leftRoom)] : [])];
    }
    const first = [named(o.card.item!), ...(o.element ? [fact(o.element)] : [])];
    const heading = [first], extra = o.body.slice(1).map(l => [fact(l)]), partner = [[fact(o.partner!)]];
    if (o.mount) {
      heading.push([fact(o.mount.stageWord), fact(o.mount.name)]);
      // Pair the two short lines. The benefit may need both rows on the left.
      partner.unshift([fact(o.mount.gains)]);
      extra.push([fact(o.mount.benefit)]);
    }
    return [pocket(file, heading, headRoom), pocket(file, partner, rightRoom, o.mount ? step : undefined),
      ...(extra.length ? [pocket(file, extra, leftRoom)] : [])];
  }).concat(order.map((id, i) => [pocket(file, [[key('run.card.help_' + id)]],
    banded ? shoulder : second ? (i < order.length / 2 ? rightRoom : leftRoom) : headRoom)]));
  const contact = draw?.contact;
  need(contact !== 'mixed' && (!draw || !detail || contact), 'mixed contact');
  // 037:4. The open rim, even after a tap, is not a request for detail.
  // Focus uses the ordinary pane. Only a held read owns these pockets.
  let sheet: E[] = [];
  if (!draw && detail) {
    const at = 'card' in detail ? detail.card : [...cards, ...tools].findIndex(e => e.name === detail.tool);
    need(('card' in detail ? !!cards[at] : at >= cards.length) && sheets[at], 'detail owner');
    for (const [i, row] of cards.entries()) row.part = i === at ? 'card.frame.gold' : hosts[i].part;
    sheet = sheets[at];
  }
  if (draw && contact) {
    const screen = draw.core.screen();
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
  const elements: E[] = [field, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt,
      box: [(W - tw) / 2, margin - titlePad, tw, ink + 2 * titlePad] }, title, pill,
    ...cards, ...tools, ...sheet];
  need(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'plate collision');
  if (draw) return { ...file, elements: [...elements, plate] };
  if (ui.handMode !== 'pick') {
    // Keep the instruction on its own frame, even under the modal.
    // Otherwise the panel can capture the baseline of a floating line.
    caption.text_key = ui.handMode === 'banish' ? 'run.card.pick_banish' : 'run.card.pick_hold';
    delete caption.break;
    rows(caption, file);
  }
  elements.push(plate);
  if (m.name === 'entrance') {
    lightXp(xp, m.parts.xpPulse, entranceFlash);
    // One horizontal row: each card has the SAME free lane down to the
    // tool counts. The title's clearance is measured at its capitals.
    const ceiling = title.box![1] - (margin - pinned(xp, lay).b);
    const travel = entranceTravel(elements, title, [cards[0]], ceiling, W, countTop - clear, capsOf);
    need(travel && !stacked, 'missing entrance room');
    travel.rises = cards.map(() => travel.rises[0]);
    layPaint(elements, travel, row => row.children!.filter(e => e.part === 'pips'));
    need(project, 'missing entrance projection');
    const posed = project(elements, m, { steady: entranceFlash !== views.hitFlashMostPerS.order[0], travel });
    // Quantise travel, not the resting boxes. A fraction of a pixel
    // left on the final beat must not move a target on unlock.
    for (const row of handCards(posed)) row.box![1] = top + Math.round((row.box![1] - top) * k) / k;

    // This table has a flat shade and pill, not children of the title.
    // Follow the already eased title with its shade; never roll the HUD.
    const shade = elements.find(e => e.name === 'head plate')!;
    const light = m.stage.words?.light ?? 0;
    if (!light) shade.hidden = pill.hidden = true;
    else {
      const [x, y, width, height] = posed[elements.indexOf(title)].box!;
      const h = shade.box![3] * height / L;
      shade.box = [x, y + (height - h) / 2, width, h];
      shade.opacity = pill.opacity = light;
      const roll = m.parts.roll, old = roll < .5;
      if (old) pill.vars = { run_level: hand.level - 1 };
      if (roll > 0 && roll < 1) {
        // Anchor the outgoing line to the top and the incoming line to
        // the bottom, moving inside the leading of the stationary pill.
        const [, , width, height] = pill.box!, air = height - pill.size!;
        const inset = air * Math.abs(.5 - roll);
        const label = { ...pill, name: 'head level', valign: old ? 'top' : 'bottom',
          box: [0, old ? inset : 0, width, height - inset] };
        delete label.part;
        delete label.opacity;
        delete pill.text_key;
        delete pill.vars;
        pill.children = [label];
      }
    }
    return { ...original, elements: posed };
  }
  if (hand.banishAsk !== null) {
    const at = original.elements.map(e => e.dim).lastIndexOf('panel');
    need(at >= 0 && original.elements.length - at === 6, 'missing bound question');
    // The stock panel is centred in the lane left of the former rail.
    // Move its contents and both grips together, never the screen shade.
    const [shade, frame, ...contents] = structuredClone(original.elements.slice(at));
    need(frame.part === 'panel.frame' && frame.box, 'missing question frame');
    const left = (W - frame.box[2]) / 2, shift = left - frame.box[0];
    need(left >= gearEnd + guard && left + frame.box[2] <= far, 'question crosses gear');
    for (const item of [frame, ...contents]) {
      need(item.box && !item.pin, 'unplaced question part');
      item.box[0] += shift;
    }
    elements.push(shade, frame, ...contents);
  }
  return { ...original, elements };
}
