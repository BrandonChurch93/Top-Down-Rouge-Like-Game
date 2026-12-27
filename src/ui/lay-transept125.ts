// First and second earned landscape hands. Private 125% geometry only. The existing
// caller owns enrollment, entry, the previous-page permit and release.
// No alternative form, submission or state change. Decline to the exact input.
import type { CisternDraw } from '../app/hand-cistern';
import type { State } from '../sim/contract/index';
import { LiveLesson, type RunUiFacts } from './run-moments';
import { oneOpen } from './binders/hand-detail';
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
import { linesTold } from './line-break';
import { lineMeasure, saidBy } from './own-words';
import { kitInset } from './sheet-inset';
import { capsOf, deepTail, inkRow, lineBase, stemRows } from './strip-words';
import { blockRect, designBox, layoutWindow, pinnedRect, referenceInsets, type Pin, type WindowLayout } from './window-rule';
import { hasWords, words } from './words';
import { referenceEarn, referenceGrid } from './transept-reference';
import { spentPublication } from './transept-publication';
import { touchLesson } from './lay-transept-lesson';

const family = 'sideways_phone', f = plan.families[family];
const { picks: p, tools: t, floors, rule } = plan;
const [W, H] = f.window_pt, [cw] = f.card_pt;
const scale = 1.25, clear = rule.rows_clear_pt, step = p.step_min_pt;
const rise = Math.ceil(p.tag_rise_pt * scale * 2) / 2;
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

// Measure the actual breaks before committing any grip. A lower pocket may
// share its first row with a heading or continue another pocket in plain ink.
function inspection(file: LayoutFile, fields: E[], x: number, y: number, w: number, bottom: number, k: number,
    join?: { heading?: E }): E {
  const pad = kitInset({}, file), inside = w - 2 * pad;
  const size = floors.text_pt * file.text_scale, room = bottom - y;
  const sizePx = size * k, line = sizePx * p.line_height;
  // A one-line room at zero yields the painter's whole-point baseline under its top.
  const under = lineBase({ rect: { x: 0, y: 0, width: inside * k, height: line },
    sizePx, lineHeight: p.line_height, unit: k }, 1);
  need(under !== null, 'inspection baseline');
  const heading = join?.heading;
  const prefix = heading ? wide(heading, 'small_gold', size) + clear : 0;
  let at = pad, last = 0;
  const children = fields.map((field, i) => {
    const style = i || join ? 'small' : 'small_gold';
    const indent = !i && heading ? prefix + p.tag_gap_pt : 0;
    need(indent < inside, 'inspection span');
    const e = text(field, style, size, [pad + indent, at, inside - indent, room],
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
  if (heading) {
    const first = children[0].box!, pitch = half(line / k);
    const gold = styles.styles.small_gold, plain = styles.styles.small;
    need(gold.font === plain.font && gold.weight === plain.weight && pitch <= first[3], 'heading face');
    const label = text(heading, 'small_gold', size,
      [pad, first[1] + (first[3] - pitch) / 2, prefix, pitch], 1, p.line_height);
    rows(label, file);
    children.unshift(label);
  }
  const h = half(last / k) + pad;
  need(h <= room && inside > 0, 'inspection height ' + h + '/' + room);
  return { name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
    box: [x, y + (room - h) / 2, w, h], children };
}

function card(file: LayoutFile, o: Face, host: E, x: number, y: number, h: number, open: boolean, k: number,
    cw: number, showFacts: boolean): E {
  const id = o.card.item, pad = p.card_pad_pt, inner = cw - 2 * pad;
  need(id && o.card.isNew && !o.card.held && o.card.rank === 1 && !o.told.ready && o.partner
    && o.partners.length && same(o.badges, ['run.card.badge_new', ...(o.mount ? [MUTATION_TAG] : [])]),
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
  // Keep 196 across. The art and type share a head, the five pips
  // stay together. Only a two-line name needs its element below the well.
  const well = plan.well.min_pt, art = well - 2 * clear;
  const bank = pad + well + p.partner_gap_pt, span = cw - bank - pad;
  const top = Math.max(rise, band) + step;
  const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
  const track = n * stride - p.pip_gap_pt;
  const evo = key('run.card.partner_evo'), ew = wide(evo, 'badge_gold', size) + 2 * clear;
  const ex = cw - pad - p.partner_pt - p.partner_gap_pt - ew;
  const kind = text(key(o.kindKey), 'ink_tag', size, [bank, top, ex - bank - clear, p.partner_pt]);
  need(o.partners.length === 1 && size <= p.partner_pt, 'evolution rail');
  const nameRows = wide(named(id), 'ink_name', f.name_pt) > span ? 2 : 1;
  const pitch = f.name_pt + clear, ny = top + p.partner_pt + step;
  const name = text(named(id), 'ink_name', f.name_pt,
    [bank, ny, span, nameRows * pitch], nameRows, pitch / f.name_pt);
  const grade = o.element && fact(o.element), under = nameRows > 1;
  const gw = grade ? wide(grade, 'ink_text', size) : 0;
  const used = track + (grade && !under ? p.partner_gap_pt + gw : 0);
  // capsOnPlates moves a multiline rectangle down to centre its ink.
  // Keep the full step after both the laid field and its snapped ink,
  // plus a positive gutter even after the translated rectangle's leading.
  function extent(e: E, weight: number) {
    const sizePx = e.size! * k, lineHeight = e.line_height!, line = sizePx * lineHeight;
    const under = lineBase({ rect: { x: 0, y: 0, width: e.box![2] * k, height: line },
      sizePx, lineHeight, unit: k }, 1);
    const caps = capsOf(sizePx, weight), tail = deepTail(sizePx, weight);
    need(under !== null && caps !== null && tail !== null, 'card face');
    const single = e.lines === 1, cap = Math.round(caps) + 1;
    const shift = single ? 0 : (line + cap) / 2 - under;
    const depth = (e.lines! - 1) * line;
    const ink = foot(e) + ((depth + (single ? caps + 1 : cap + k) - e.box![3] * k) / 2
      + Math.ceil(tail)) / k;
    const box = foot(e) + Math.max(0, shift) / k;
    // At the foot allow a whole point's snap even for a single line,
    // and include the translation again for the conservative frame check.
    const low = box + Math.max(0, ((depth + cap + k - e.box![3] * k) / 2 + Math.ceil(tail)) / k);
    return { next: Math.max(Math.max(foot(e), ink) + step, box + step - 1 / k), low };
  }
  const px = bank + (span - used) / 2, py = extent(name, styles.styles.ink_name.weight).next;
  need(used <= span && (!under || gw <= well), 'grade and rank');
  const children: E[] = [
    kind, { name: 'well', part: 'well.art', box: [pad, top, well, well] },
    picture(id, [pad + clear, top + clear, art, art]),
    { name: 'evolution', fill: p.shade_fill, box: [ex, top, ew, p.partner_pt] },
    text(evo, 'badge_gold', size, [ex, top, ew, p.partner_pt]),
    picture(o.partners[0], [cw - pad - p.partner_pt, top, p.partner_pt, p.partner_pt]),
    name,
    ...Array.from({ length: n }, (_, i) => ({ name: 'pip ' + (i + 1), part: 'pips',
      state: i === 0 ? 'star filled' : 'diamond empty',
      box: [px + i * stride, py, p.pip_pt, p.pip_pt] })),
  ];
  const element = grade && text(grade, 'ink_text', size, under
    ? [pad, top + well + step, well, size] : [px + track + p.partner_gap_pt, py, gw, size]);
  if (element) children.push(element);
  // The measured effect may wrap to three lines, never be abbreviated.
  // The gain follows as its own fact, not a substitute for the benefit.
  let pen = Math.max(...children.map(foot)) + step, low = 0;
  function paragraph(field: Line, z: number, max: number) {
    const word = text(fact(field), 'ink_text', z, [pad, pen, inner, half(max * z * p.line_height)], max, p.line_height);
    word.lines = rows(word, file);
    // Use the actual line pitch; rounding every block up to a half
    // point would spend the clearance twice on a three-plus-two card.
    word.box![3] = word.lines * (z * p.line_height);
    children.push(word);
    const reach = extent(word, styles.styles.ink_text.weight);
    pen = reach.next;
    low = reach.low;
    return word;
  }
  paragraph(o.effect, f.line_pt * scale, f.line_lines + 1);
  const gain = o.mount && paragraph(o.mount.gains, size, f.line_lines);
  need(low + band + plan.foot.clear_pt <= h, 'card foot ' + id + ': ' + low + '/' + h);
  children.push(...tags);
  for (const e of children) if (e.style) rows(e, file);
  // Gold identifies the open choice unless inspecting; its stock iron ground is not for dark ink.
  const floor = COMMITTED.parts[host.part]?.floor;
  need(floor === 'floor.parchment' && COMMITTED.parts[floor], 'card ground');
  return { name: 'card ' + id, role: 'row', part: open ? 'card.frame.gold' : host.part,
    floor, slice_pt: host.slice_pt, box: [x, y, cw, h],
    // Reserve and check both rows even at rest so a read cannot move the effect or pips.
    children: showFacts ? children : children.filter(e => e !== element && e !== gain) };
}

// Real and explicitly sized windows have no name. The showcase reference
// is the only named counterpart. Check physical insets as well as the box:
// own margins can hide a different bottom inset. Entry still belongs to
// the route; checking rest here would prevent it from observing entrance.
function firstInset(c: CisternDraw['core']) {
  const state = c.state(), h = state?.run.overlay, win = c.window(), lay = c.layout();
  if (!state || h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 1 || h.level !== 2
      || state.xp.level !== h.level || state.xp.handsShown !== 1 || state.meta.capRow.name !== 'phone'
      || c.ui().lesson?.device !== 'touch' || (win.name !== null && win.name !== 'phoneSideways')) return false;
  const sides = referenceInsets(family), box = designBox(family), k = lay.pxPerUnit;
  return lay.widthPx === win.width && lay.heightPx === win.height && lay.scale === 1
    && (['top', 'bottom', 'left', 'right'] as const).every(s =>
      win.insets[s] === sides[s] && lay.insetsPx[s] === k * sides[s])
    && (['x', 'y', 'width', 'height'] as const).every(a =>
      lay.safe[a] === k * box[a] && lay.block[a] === lay.safe[a]);
}

export function transept125Window(c: CisternDraw['core']) {
  const lay = c.layout(), win = c.window();
  return lay.family === family && c.store.textSizePct() === 125
    && !c.fixed() && !c.review && c.state()?.meta.start.firstRun === true && !c.state()?.meta.start.modelWay
    && same(c.ui().look, {}) && c.ui().toolKeys === undefined && win.touch && lay.pxPerUnit === 3
    && win.deviceScale === 3 && win.width === W * 3 && win.height === H * 3
    && ((win.name === null && Object.values(lay.insetsPx).every(v => v === 0)) || firstInset(c)
      || (c.state()?.xp.handsShown === 2 && referenceEarn(c)));
}

export function buildTransept125(original: LayoutFile, draw: CisternDraw, retained = false): LayoutFile {
  const { core: c, facts: ui, state, room, contact } = draw;
  const file = room.file, lay = c.layout(), win = c.window(), screen = c.screen();
  const hand = state?.run.overlay, m = ui.handMoment, pct = c.store.textSizePct(), k = lay.pxPerUnit;
  need(state && state === c.state() && ui === c.ui() && draw.view === c.view() && draw.flashing === c.flashing()
    && hand?.kind === 'hand' && (hand.handNo === 1 || hand.handNo === 2)
    && hand.op === 1 && state.run.gateTick >= hand.inputFrom && !hand.banishAsk && !state.run.pause
    && !state.run.frozen && !state.run.end && !state.xp.handQueue.length && !ui.handFocus && !ui.handLessonBefore
    && !c.fixed() && !c.holding() && !c.halted() && !c.asking() && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && ui.handMode === 'pick' && ui.lesson?.device === 'touch'
    && m?.name === 'rest' && !m.before && !m.parts.swap && m.chosen == null && m.parts.tools === 1
    && m.parts.cards.length === hand.cards.length && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall)
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment, 'outside rest');
  const inset = firstInset(c) || (hand.handNo === 2 && referenceEarn(c));
  need(transept125Window(c) && win.touch && k === 3 && win.deviceScale === k && W * k === win.width && H * k === win.height
    && (inset || Object.values(lay.insetsPx).every(v => v === 0)) && lay.family === family && pct === 125
    && file === loadedLayout(screen.id, screen.moment, family, pct) && file === room.sibling(screen.moment)
    && file.shape === family && file.text_scale === scale && original !== file && original.screen_id === screen.id
    && oneOpen(file.elements) && ui.handOpen != null && !!hand.cards[ui.handOpen]
    && !('lessonLane' in file), 'outside carrier');
  const wave = loadedLayout('hud', 'hud_wave', family, pct);
  need(wave && wave.text_scale === scale, 'missing held HUD');
  const due = firstHandLesson(state, ui);
  let lessonPlate: E | null = null;
  let lane: Lane125;
  if (hand.handNo === 2) {
    lane = spentLane(file, original, state, ui, lay, inset, due);
  } else {
    ({ lane, plate: lessonPlate } = firstLane125(file, original, lay, due, inset));
  }
  const { elements, cards, tools, sheets, hosts } = table125(file, state, ui, lay, wave, lane, inset);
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
    if (detail) {
      sheet = sheets[at];
      // Only the validated sheet owner gets gold. Tools follow all cards.
      for (const [i, row] of cards.entries()) row.part = i === at ? 'card.frame.gold' : hosts[i].part;
    }
  }
  if (sheet) elements.push(...sheet);
  if (lessonPlate) {
    need(due && handLessonPlates(due, { elements }, { elements: [lessonPlate] }).length === 1, 'plate collision');
    elements.push(lessonPlate);
  }
  return { ...file, elements };
}

type Lane125 = (title: E, pill: E, gearEnd: number, gearFoot: number, far: number) =>
  { upper: number; tag: number; rail: number; hint?: E[] };

function spentLane(file: LayoutFile, original: LayoutFile, state: State, ui: RunUiFacts, lay: WindowLayout,
    inset: boolean, due: ReturnType<typeof firstHandLesson>): Lane125 {
  const hand = state.run.overlay;
  // The pair was printed on the first hand. With both lessons spent
  // the next deal needs neither a plate nor a reserved empty row. At unit
  // density qualify the family by its faces, not the native route's deal.
  need(hand?.kind === 'hand' && hand.handNo === 2 && hand.level === 3 && state.xp.level === 3 && state.xp.handsShown === 2
    && state.meta.capRow.name === 'phone' && ui.handChain?.from === 1 && ui.handChain.to === 1
    && (lay.pxPerUnit === 1
      ? hand.cards.every(c => c.kind === 'weapon' && c.item && c.isNew && !c.held && c.rank === 1)
        && new Set(hand.cards.map(c => c.item)).size === settingNumber('hand_size')
      : clerestoryCards(hand.cards))
    && Number.isInteger(ui.handOpen)
    && ui.lessonsSeen?.includes(FIRST_CARD) && ui.lessonsSeen.includes(CARD_TOOLS)
    && due === null && !platesOf(original.elements).length, 'outside second earn');
  if (inset) spentPublication(lay);
  return (title, pill, gearEnd, gearFoot) => {
    // On the ordinary phone and the reference inset, balance from the
    // reminder even while a held reading borrows its room. The uncut
    // native deal still measures from the tags.
    if (inset || lay.pxPerUnit === 1) return spentHint(file, lay, title, pill, gearEnd, gearFoot);
    const tag = half(Math.max(gearFoot + clear, foot(pill) + guard));
    pill.box![1] += tag - guard - foot(pill);
    need(pill.box![0] >= gearEnd + clear, 'level over gear');
    for (const e of [title, pill]) rows(e, file);
    return { upper: guard, tag, rail: 0 };
  };
}

function spentHint(file: LayoutFile, lay: WindowLayout, title: E, pill: E, gearEnd: number, gearFoot: number) {
  const k = lay.pxPerUnit, size = (f.hint_pt[1] - f.hint_pt[0]) * scale;
  const word = key('run.card.hint_read_all'), weight = styles.styles.small_bold.weight;
  const caps = capsOf(size * k, weight), stems = stemRows(size * k, weight), tail = deepTail(size * k, weight);
  need(caps && stems && tail && size >= floors.text_pt * scale, 'hint face');
  // Snap the pill foot before adding the guard. The single centred line
  // on a plain fill has no kit face to lift it for a tail.
  const floor = Math.ceil(foot(pill) * k) / k;
  pill.box![1] = floor - pill.box![3];
  const mid = floor + guard + (stems - caps / 2) / k;
  const w = wide(word, 'small_bold', size) + 2 * p.shade_pad_pt[0] * scale;
  const h = size + 2 * p.shade_pad_pt[1] * scale, y = mid - h / 2;
  // Both rows end on the same column; the lower one runs beside the shade.
  const x = Math.max((W - w) / 2, gearEnd + clear);
  const shade: E = { name: 'hint shade', box: [x, y, w, h], fill: p.shade_fill, radius: h / 2 };
  const line = text({ ...word, name: 'hint' }, 'small_bold', size, [x, mid - size / 2, w, size]);
  for (const e of [title, pill, line]) rows(e, file);
  const base = inkRow({ x: x * k, y: line.box![1] * k, width: w * k, height: size * k }, caps, 0, 1);
  const upper = (base - stems) / k - floor;
  const tag = half(Math.max(gearFoot + clear, foot(shade) + clear));
  need(pill.box![0] >= gearEnd + clear && foot(title) < pill.box![1]
    && x + w <= (lay.safe.x + lay.safe.width) / k && y > floor
    && base - stems >= y * k && base + Math.ceil(tail) <= foot(shade) * k, 'hint room');
  return { upper, tag, rail: foot(shade), hint: [shade, line] };
}

// The inset block leaves no useful column beside a card. Use the ends of
// the count row, not the system insets; include overhanging paint in the
// exclusion and test words against the entire owner's hit, not its centre.
export function pockets(file: LayoutFile, lay: WindowLayout, faces: Face[], cards: E[], tools: E[],
    wing?: { left: number; above: number; below: number }): E[][] {
  const k = lay.pxPerUnit, start = lay.safe.x / k, end = start + lay.safe.width / k;
  const top = Math.max(...cards.map(foot)) + guard, bottom = (lay.safe.y + lay.safe.height) / k;
  let lo = end, hi = start;
  for (const tool of tools) {
    const [x, , w] = tool.box!;
    lo = Math.min(lo, x);
    hi = Math.max(hi, x + w);
    for (const child of tool.children!) {
      const [dx, , width] = child.box!;
      lo = Math.min(lo, x + dx);
      hi = Math.max(hi, x + dx + width);
    }
  }
  const west = { x: start, w: lo - guard - start }, east = { x: hi + guard, w: end - hi - guard };
  need(top < bottom && Math.min(west.w, east.w) > 2 * kitInset({}, file), 'no lower pockets');
  function forHit(owner: E) {
    const [x, y, width, height] = owner.box!;
    const near = x + width / 2 < (start + end) / 2 ? west : east;
    const far = near === west ? east : west;
    function put(side: typeof west, body: E[], join?: { heading?: E }) {
      need(body.length, 'empty pocket');
      const plate = inspection(file, body, side.x, top, side.w, bottom, k, join);
      for (const line of plate.children!) {
        const [dx, dy, w] = line.box!, left = side.x + dx;
        const separation = Math.max(left - (x + width), x - (left + w), plate.box![1] + dy - (y + height));
        need(separation >= floors.finger_pt / 2, 'obscured detail');
      }
      return plate;
    }
    return { near, far, put };
  }
  const readings = faces.map((o, i) => {
    const { near, far, put } = forHit(cards[i]);
    const name = named(o.card.item!), partner = fact(o.partner!), extra = o.body.slice(1).map(fact);
    if (wing) {
      // The short lesson and the spent deal leave a third room beside
      // the pill. Keep the benefit opposite the finger, at full width.
      const upper = (fields: E[], heading?: E) => inspection(file, fields, wing.left, wing.above,
        end - wing.left, wing.below, k, heading ? { heading } : undefined);
      need(same(o.body[0], o.effect), 'unidentified attack');
      if (file.text_scale === 1 && o.element) extra.unshift(fact(o.element));
      if (!o.mount) return [upper([name]), put(near, [partner]), ...(extra.length ? [put(far, extra)] : [])];
      if (file.text_scale === 1) {
        const heading = o.element ? extra.shift() : undefined;
        return [upper([fact(o.mount.stageWord), fact(o.mount.name), ...extra], heading), put(near, [partner], { heading: name }),
          put(far, [fact(o.mount.benefit)], {})];
      }
      return [upper([fact(o.mount.stageWord), ...extra], name), put(near, [partner]),
        put(far, [fact(o.mount.benefit)], {})];
    }
    if (!o.mount) {
      const result = [put(near, [partner], { heading: name })];
      if (extra.length) result.push(put(far, extra, {}));
      return result;
    }
    // Keep stage and benefit together. When the benefit needs two lines,
    // give it a side label instead of spending a third line on the stage.
    const stage = fact(o.mount.stageWord), effect = fact(o.mount.benefit);
    if (wide(effect, 'small', floors.text_pt * scale) > far.w - 2 * kitInset({}, file)) {
      return [put(far, [name, ...extra, partner]), put(near, [effect], { heading: stage })];
    }
    return [put(far, [stage, effect], { heading: name }), put(near, [...extra, partner], {})];
  });
  for (const [i, id] of order.entries()) {
    const { far, put } = forHit(tools[i]);
    readings.push([put(far, [key('run.card.help_' + id)], { heading: key('menu.remap.' + id) })]);
  }
  return readings;
}

function table125(file: LayoutFile, state: State, ui: RunUiFacts, lay: WindowLayout, wave: LayoutFile,
    lane: Lane125, inset: boolean, ordinary = false, entranceFlash?: string, project?: typeof boundHandFrame,
    opening?: { plate: E; due: ReturnType<typeof firstHandLesson> }) {
  const hand = state.run.overlay, m = ui.handMoment, k = lay.pxPerUnit;
  need(hand?.kind === 'hand' && (m?.name === 'rest' || (ordinary && m == null)
    || (hand.handNo === (ordinary ? 1 : 2) && m?.name === 'entrance' && entranceFlash !== undefined)), 'outside hand');
  if (ordinary) need(hand.handNo === 1 && hand.op === 1 && k === 1 && lay.family === family
    && lay.widthPx === W && lay.heightPx === H && file.text_scale === scale
    && (ui.handMode === 'pick' || ui.handMode === 'hold' || ui.handMode === 'banish'), 'ordinary hand');
  const strip = structuredClone(wave.elements.filter(e => !!e.pin));
  bindHud(strip, state);
  const on = m?.name === 'entrance' ? strip : handRestStrip(strip);
  const slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const pause = on.find(e => e.role === 'pause')!, xp = on.find(e => e.part === 'bar.xp.track')!;
  const [field, dim] = structuredClone(file.elements.slice(0, 2));
  need(field.bleed && dim.dim === 'play' && pause && xp && slots.filter(e => !e.hidden && e.part === 'slot.hud').length === 12,
    'strip unavailable');
  pause.state = 'dimmed';
  dim.light = m?.parts.field ?? settingNumber('level_up_field_light');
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
  const ps = p.pill_letters_pt * scale;
  const pw = wide(level, 'number', ps) + 2 * p.pill_pad_pt * scale;
  const pill = text({ ...level, part: 'pill.dark', name: 'head pill' }, 'number', ps,
    [(W - pw) / 2, margin + f.pill_pt[0] - f.margin_pt, pw, (f.pill_pt[1] - f.pill_pt[0]) * scale]);
  const { upper, tag, rail, hint = [] } = lane(title, pill, gearEnd, gearFoot, far);
  const countTop = floor - f.tool_pt - t.count_rise_pt;
  const top = tag + rise;
  const height = Math.floor((countTop - upper - top) * 2) / 2;
  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  need(faces.length === settingNumber('hand_size') && hosts.length === faces.length
    && upper >= guard && height > 0, 'card lane');
  // The two full-size lesson lines take the former top strip of the
  // card. Spend the otherwise empty wings, preserving all focus gutters.
  const width = inset ? Math.floor((far - edge - guard * (faces.length + 1)) / faces.length) : cw;
  const dx = width + (inset ? guard : f.card_gap_pt), x = (W - (faces.length - 1) * dx - width) / 2;
  // The ordinary first deal follows the spent deal (037:4): the open rim
  // is not a request to read. Leave the separate native first hand alone.
  const detail = ui.handDetail;
  const cards = faces.map((o, i) => card(file, o, hosts[i], x + dx * i, top, height, i === ui.handOpen, k, width,
    (!ordinary && hand.handNo === 1) || (!!detail && 'card' in detail && detail.card === i)));

  // Preserve the circular count anchor. The XP plate extends past its
  // owner's hit; space the last pair for that paint plus a full focus ring.
  const d = f.tool_pt, r = d / 2, badge = t.count_pt, side = d * t.icon_share;
  const spentInset = inset && hand.handNo === 2;
  const xpWidth = spentInset ? d : d + f.tool_gap_pt, riseOfCount = t.count_rise_pt;
  const offset = Math.round((r + Math.sqrt(r ** 2 - (r + riseOfCount - badge / 2) ** 2) - badge / 2) * 10) / 10;
  const stride = spentInset ? half(Math.max(d, offset + badge) + guard)
    : Math.ceil(Math.max(xpWidth, offset + badge + guard + xpWidth / 2 - r));
  const told = toolTold(state, hand), amount = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  if (ordinary) need(Number.isSafeInteger(amount) && amount >= 0, 'skip quote');
  const tools = order.map((id, i): E => {
    const name = 'tool ' + id, skip = id === 'skip';
    need(told[id] === 'ready' && file.elements.some(e => e.name === name && e.kind === 'tool'), 'tool not ready');
    const cancel = ordinary && ui.handMode === id;
    const off = ordinary && ui.handMode !== 'pick' && !cancel;
    const iron = skip || off;
    const mark = text(skip ? { ...key('run.card.tool_skip_xp'), vars: { xp: amount }, part: 'badge.count.wide' }
      : { name: name + ' count', text: String(state.charges[id]), part: 'badge.count' },
    skip ? 'number_gold' : 'number', t.figure_pt, [skip ? r - xpWidth / 2 : offset, 0, skip ? xpWidth : badge, badge]);
    if (ordinary && skip) mark.name = name + ' xp';
    if (spentInset && skip) need(wide(mark, 'number_gold', t.figure_pt) + 2 * kitInset({}, file) <= xpWidth,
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
  const right = W - x + guard;
  // Allow for stripWords centring the boxed control on the held top-right plates.
  const plates = on.filter(e => e.name === 'gold plate' || e.name === 'kills plate');
  need(plates.length === 2 && plates.every(e => e.pin === pause.pin && e.box && !e.hidden), 'pause row');
  const pauseFoot = Math.max(pinned(pause, lay).b,
    ...plates.map(e => pinned(e, lay).b - e.box![3] / 2 + pause.box![3] / 2));
  const rightWing = (fields: E[]) => inspection(file, fields, right, Math.max(pauseFoot, rail) + guard, far - right, floor, k);
  for (const o of faces) {
    need(same(o.body[0], o.effect) && (!o.mount || saidBy(fact(o.mount.gains)).includes(saidBy(fact(o.mount.name)))),
      'unidentified gain');
  }
  const wing = spentInset ? { left: pill.box![0] + pill.box![2] + guard,
    above: pauseFoot + guard, below: tag - guard } : undefined;
  const sheets = inset ? pockets(file, lay, faces, cards, tools, wing) : faces.map((o, i) => {
    const fields = [named(o.card.item!), ...o.body.slice(1).map(fact),
      ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.benefit)] : []), fact(o.partner!)];
    return [i === faces.length - 1 ? inspection(file, fields, edge, gearFoot + guard, x - guard - edge, floor, k)
      : rightWing(fields)];
  }).concat(order.map(id => [rightWing([key('menu.remap.' + id), key('run.card.help_' + id)])]));
  // A one-line title takes the centre of its backing in capsOnPlates.
  // Trim both pads equally at the XP boundary, not just the top one.
  const titlePad = Math.min(p.plate_pad_pt[1], margin - pinned(xp, lay).b - clear);
  const elements: E[] = [field, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt,
      box: [(W - tw) / 2, margin - titlePad, tw, ink + 2 * titlePad] }, title, pill,
    ...(ui.handDetail ? [] : hint), ...cards, ...tools];
  if (m?.name === 'entrance') {
    if (ordinary) {
      // Measure against the complete resting row, not just the lit
      // cards. Only rest publishes a top-level plate for carriedCredit.
      need(opening && handLessonPlates(opening.due, { elements }, { elements: [opening.plate] }).length === 1,
        'plate collision');
      const preview = { name: 'entrance lesson', children: [opening.plate] };
      hint.push(preview);
      elements.push(preview);
    }
    // Measure the entire table, including the unshown inspections, before
    // borrowing its lanes. Leave the submitted deal and its owners alone.
    lightXp(xp, m.parts.xpPulse, entranceFlash);
    const ceiling = title.box![1] - (margin - pinned(xp, lay).b);
    const travel = entranceTravel(elements, title, [cards[0]], ceiling, W, countTop - clear, capsOf);
    need(travel, 'missing entrance room');
    travel.rises = cards.map(() => travel.rises[0]);
    layPaint(elements, travel, row => row.children!.filter(e => e.part === 'pips'));
    need(project, 'missing entrance projection');
    const posed = project(elements, m, { steady: entranceFlash !== views.hitFlashMostPerS.order[0], travel });
    // Round only the remaining trip, not the half-point resting lane.
    for (const row of handCards(posed)) row.box![1] = top + Math.round((row.box![1] - top) * k) / k;

    // The heading moves independently of the HUD. Centre its backing on
    // the eased box; roll the number inside the stationary pill.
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
    for (const part of hint) {
      if (!m.parts.tools) part.hidden = true;
      else part.opacity = m.parts.tools;
    }
    // Cover the row and tools at full light. A disabled skin would halve
    // the children's scheduled light. Only rest uncovers these controls.
    posed.push({ name: 'entrance cover', dim: 'panel', light: 1 });
    return { elements: posed, cards, tools, sheets, hosts };
  }
  return { elements, cards, tools, sheets, hosts };
}

function firstLane125(file: LayoutFile, original: LayoutFile, lay: WindowLayout,
    due: ReturnType<typeof firstHandLesson>, inset: boolean) {
  const pct = 125;
  need(due?.moment === HAND_MOMENTS.first && same(due.keys, [FIRST_CARD, CARD_TOOLS]), 'outside first lesson');
  const lesson = loadedLayout(screens[0], due.moment, family, pct);
  need(lesson, 'missing held form');
  const base = lay.pxPerUnit === 1 ? handRoomFile(due.moment, family)
    : loadedLayout(screens[0], due.moment, family, handRoomPct());
  need(base && lesson.text_scale === scale, 'missing lesson clearance');
  const units = structuredClone(platesOf(lesson.elements)), gap = handRoom(base);
  const { plate, lines } = units[0], caption = lines[0], studs = plate.children!.filter(e => e.part === 'plate.lesson.stud');
  need(units.length === 1 && !plate.hidden && same(lines.map(l => l.text_key), due.keys)
    && lines.every(l => !l.hidden && !l.depth && !l.text && plate.children!.includes(l)) && studs.length === 2
    && gap !== null && gap >= plan.lesson.clear_pt && !platesOf(lay.pxPerUnit === 1 ? file.elements : original.elements).length, 'owner mismatch');
  const lane: Lane125 = (title, pill, gearEnd, gearFoot, far) => {
    if (inset) {
      const result = touchLesson(lesson, lay, plate, lines, pill, gearEnd, gearFoot, gap);
      for (const e of [title, pill, ...lines]) rows(e, file);
      return result;
    }
    // Use the generated joint-lane hint typography, not a second caption
    // host or a generated form load. Both children remain direct references
    // of the same clone. Keep the studs and spend the excess at the join.
    const hint = (f.hint_pt[1] - f.hint_pt[0]) * scale;
    const ph = half(hint + 2 * p.shade_pad_pt[1] * scale), captionPad = caption.box![0];
    const widths = lines.map(l => wide(l, l.style!, hint));
    const w = widths[0] + widths[1] + 2 * captionPad + p.tag_gap_pt;
    const left = Math.max((W - w) / 2, gearEnd + guard);
    const y = half(foot(pill) + clear + plan.foot.clear_pt);
    need(left + w <= far && hint >= floors.text_pt * scale, 'caption width');
    plate.box = [left, y, w, ph];
    for (const [i, stud] of studs.entries()) {
      const b = stud.box!;
      b[1] = (ph - b[3]) / 2;
      if (i) b[0] = w - studs[0].box![0] - b[2];
      need(studs[0].box![0] + b[2] + clear <= captionPad, 'stud guard');
    }
    const spare = captionPad - studs[0].box![0] - Math.max(...studs.map(s => s.box![2])) - clear;
    const shift = Math.min(spare, Math.max(0, (half(hint) - p.tag_gap_pt) / 2));
    let next = captionPad - shift;
    for (const [i, line] of lines.entries()) {
      line.size = hint;
      line.scales = false;
      line.line_height = 1;
      line.box = [next, (ph - hint) / 2, widths[i], hint];
      next += widths[i] + p.tag_gap_pt + 2 * shift;
    }
    for (const e of [title, pill, ...lines]) rows(e, file);
    const upper = y + (ph - capsOf(hint, styles.styles.small_bold.weight)!) / 2 - foot(pill);
    return { upper, tag: Math.max(foot(plate) + gap, gearFoot + clear), rail: foot(plate) };
  };
  return { lane, plate };
}

// The ordinary 1x presenter reuses the scripted first lane. The bound file
// still owns the question, its named item, its two actions and their shade.
function inspect125({ elements, cards, tools, sheets, hosts }: ReturnType<typeof table125>,
    detail: RunUiFacts['handDetail']) {
  if (detail) {
    const at = 'card' in detail ? detail.card : [...cards, ...tools].findIndex(e => e.name === detail.tool);
    need(('card' in detail ? !!cards[at] : at >= cards.length) && sheets[at], 'detail owner');
    for (const [i, row] of cards.entries()) row.part = i === at ? 'card.frame.gold' : hosts[i].part;
    elements.push(...sheets[at]);
  }
  return elements;
}

function firstTable125(file: LayoutFile, state: State, ui: RunUiFacts, lay: WindowLayout,
    wave: LayoutFile, ordinary: LayoutFile): E[] {
  const hand = state.run.overlay, due = firstHandLesson(state, ui);
  need(hand?.kind === 'hand' && lay.pxPerUnit === 1 && due, 'first lane');
  const { lane, plate } = firstLane125(file, ordinary, lay, due, false);
  const elements = inspect125(table125(file, state, ui, lay, wave, lane, false, true), ui.handDetail);
  need(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'plate collision');
  const mode = hand.banishAsk !== null ? 'banish' : ui.handMode;
  if (mode === 'pick') elements.push(plate);
  else {
    need(mode === 'banish' || mode === 'hold', 'pick step');
    const [x, y, w, h] = plate.box!, size = plate.children!.find(e => e.text_key === FIRST_CARD)!.size!;
    const label = text(key(mode === 'banish' ? 'run.card.pick_banish' : 'run.card.pick_hold'),
      'small_bold', size, [x, y + (h - size) / 2, w, size]);
    need(wide(label, 'small_bold', size) + 2 * p.shade_pad_pt[0] * scale <= w, 'pick width');
    rows(label, file);
    elements.push({ name: 'hint shade', box: [x, y, w, h], fill: p.shade_fill, radius: h / 2 }, label);
  }
  if (hand.banishAsk !== null) {
    const at = ordinary.elements.map(e => e.dim).lastIndexOf('panel');
    need(at >= 0 && ordinary.elements.length - at === 6, 'missing bound question');
    elements.push(...structuredClone(ordinary.elements.slice(at)));
  }
  return elements;
}

export function ordinaryTransept125(source: LayoutFile, ordinary: LayoutFile, state: State,
    ui: RunUiFacts, route: 'live' | 'driven', project: typeof boundHandFrame, flashing?: string): LayoutFile {
  try {
    const h = state.run.overlay, m = ui.handMoment, mode = ui.handMode, i = ui.handOpen;
    if (route === 'live' && h?.kind === 'hand' && ((h.handNo === 1 && m?.name === 'entrance')
        || (h.handNo === 2 && (m?.name === 'entrance' || m?.name === 'rest')))) {
      const entering = m.name === 'entrance';
      const share = (n: number) => Number.isFinite(n) && n >= 0 && n <= 1;
      if (h.op !== 1 || h.banishAsk !== null || state.xp.handQueue.length || state.run.pause || state.run.end
          || state.run.frozen || !state.meta.start.firstRun || state.meta.start.modelWay || ui.controllerLost
          || ui.handFocus || ui.handLessonBefore || mode !== 'pick'
          || ui.lesson?.device !== 'touch' || ui.toolKeys !== undefined || !clerestoryLook(ui) || !ui.look
          || m.before !== null || m.chosen !== null || m.by !== null
          || m.parts.swap !== null || m.parts.flight !== null || m.parts.slotLit !== false || m.parts.cards.length !== h.cards.length
          || m.parts.cards.some(c => c.fall !== 0 || c.pulse !== null || !share(c.light) || !share(c.rise))
          || ![m.parts.field, m.parts.roll, m.parts.tools, m.stage.centre].every(share)
          || (m.parts.xpPulse !== null && (!share(m.parts.xpPulse) || m.parts.xpPulse === 1))
          || (m.stage.words !== null && (!share(m.stage.words.light) || !share(m.stage.words.fall)))
          || !views.hitFlashMostPerS.order.some(value => value === flashing)) return ordinary;
      if (entering) {
        if (ui.handDetail || i !== 0 || m.step === null || m.steps === null
            || !Number.isInteger(m.step) || !Number.isInteger(m.steps) || m.step < 0 || m.step >= m.steps) return ordinary;
      } else if (i == null || !h.cards[i] || !(state.run.gateTick >= h.inputFrom) || m.step !== null || m.steps !== null
          || m.parts.tools !== 1 || m.parts.roll !== 1 || m.parts.xpPulse !== null || m.stage.centre !== 0
          || m.stage.words?.light !== 1 || m.stage.words.fall !== 1
          || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1)) return ordinary;
      const detail = ui.handDetail;
      if (detail && (Reflect.ownKeys(detail).length !== 1 || ('card' in detail
        ? !Object.hasOwn(detail, 'card') || !Number.isInteger(detail.card) || !h.cards[detail.card]
        : !Object.hasOwn(detail, 'tool') || !order.some(id => detail.tool === 'tool ' + id)))) return ordinary;
      const geometry = LiveLesson.geometry(ui.lesson, state, ui);
      if (geometry?.textPct !== 125) return ordinary;
      const { layout: lay, window: win } = geometry, inset = referenceGrid(lay), sides = referenceInsets(family);
      const { id, moment } = runScreen(state, ui);
      // Only borrow the native lanes during the entrance. The native
      // presenter still owns admission, contact and submission at rest.
      const k = win.deviceScale;
      if (k !== 1 && !(entering && k === 3)) return ordinary;
      if (!win.touch || win.width !== W * k || win.height !== H * k
          || lay.family !== family || lay.pxPerUnit !== k || !same(lay, layoutWindow(win))
          || (win.name !== null && !(inset && win.name === 'phoneSideways'))
          || (['top', 'right', 'bottom', 'left'] as const).some(s => win.insets[s] !== (inset ? sides[s] : 0))
          || id !== HAND_STANDARD.id || moment !== HAND_STANDARD.moment || 'lessonLane' in source
          || source !== loadedLayout(id, moment, family, 125) || !oneOpen(source.elements)) return ordinary;
      const wave = loadedLayout('hud', 'hud_wave', family, 125);
      if (!wave || wave.text_scale !== scale) return ordinary;
      if (h.handNo === 1) {
        if (k !== 1 || inset || win.name !== null || h.level !== 2 || state.xp.level !== h.level
            || state.xp.handsShown !== 1 || state.meta.capRow.name !== 'phone'
            || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || h.cards.length !== 3
            || h.cards.some(c => !c.isNew || c.held || !c.item || c.rank !== 1)) return ordinary;
        const due = firstHandLesson(state, ui);
        const { lane, plate } = firstLane125(source, ordinary, lay, due, false);
        const table = table125(source, state, ui, lay, wave, lane, false, true, flashing, project, { plate, due });
        return { ...ordinary, elements: table.elements };
      }
      const lane = spentLane(source, ordinary, state, ui, lay, inset, firstHandLesson(state, ui));
      const table = table125(source, state, ui, lay, wave, lane, inset, false, entering ? flashing : undefined, project);
      return { ...ordinary, elements: entering ? table.elements : inspect125(table, detail) };
    }
    if (h?.kind !== 'hand' || h.handNo !== 1 || h.op !== 1 || h.level !== 2 || state.xp.level !== h.level
        || state.xp.handsShown !== 1 || state.xp.handQueue.length || state.run.pause || state.run.end || state.run.frozen
        || ui.controllerLost || ui.handFocus || ui.handLessonBefore || ui.lesson?.device !== 'touch'
        || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || state.meta.capRow.name !== 'phone'
        || i == null || !Number.isInteger(i) || !h.cards[i] || h.cards.length !== 3
        || h.cards.some(c => !c.isNew || c.held || !c.item || c.rank !== 1)
        || (route === 'driven' ? m != null : m?.name !== 'rest')
        || (m && (m.before || m.chosen != null || m.parts.swap || m.parts.flight != null || m.parts.slotLit
          || m.parts.tools !== 1 || m.parts.cards.length !== h.cards.length
          || !m.parts.cards.every(c => c.light === 1 && c.rise === 1 && !c.fall && c.pulse === null)))) return ordinary;
    const geometry = LiveLesson.geometry(ui.lesson, state, ui);
    if (geometry?.textPct !== 125) return ordinary;
    const { window: win, layout: lay } = geometry, ask = h.banishAsk, { id, moment } = runScreen(state, ui);
    if (!win.touch || win.name !== null || win.deviceScale !== 1 || win.width !== W || win.height !== H
        || Object.values(win.insets).some(Boolean) || lay.family !== family || !same(lay, layoutWindow(win))
        || (ask === null ? state.run.gateTick < h.inputFrom : mode !== 'banish' || ask !== i)
        || id !== (ask === null ? HAND_STANDARD.id : 'banish_confirm')
        || !moment || moment !== (ask !== null ? 'banish_new' : mode === 'pick' ? HAND_STANDARD.moment : 'hand_pick_' + mode)
        || source !== loadedLayout(id, formMoment(id, moment, family, 125), family, 125)) return ordinary;
    const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, 125);
    const wave = loadedLayout('hud', 'hud_wave', family, 125);
    if (!file || !wave || !oneOpen(file.elements)) return ordinary;
    const elements = firstTable125(file, state, ui, lay, wave, ordinary);
    return { ...ordinary, elements };
  } catch {
    // Missing held inputs or unfit ink: never return a partial hand.
    return ordinary;
  }
}
