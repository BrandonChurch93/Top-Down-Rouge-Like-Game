// Private settled geometry. The phone route owns enrollment and input.
// No alternative form, submission or state change. Decline to the exact input.
import type { CisternDraw } from '../app/hand-cistern';
import type { TransitDraw, TransitPage } from './binders/g2/hand-transit';
import { settingNumber } from '../data/index';
import styles from '../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../sim/cards/index';
import { toolTold, type ToolTold } from '../sim/cards/told';
import { iconWidth } from './beside';
import { bindHud } from './bind';
import { firstHandLesson, handLessonPlates, handRoom } from './binders/first-hand-lesson';
import { captureHandFaces } from './binders/g2/hand-face';
import { handCards, handRestStrip } from './binders/hand-parts';
import { MUTATION_TAG } from './binders/level_up';
import { FIRST_CARD, CARD_TOOLS, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import type { Line } from './card-lines';
import { HAND_STANDARD } from './flow';
import { itemOf, showItem } from './item-art';
import { COMMITTED, frameIn } from './kit-register';
import plan from './lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { linesTold } from './line-break';
import { lineMeasure, saidBy } from './own-words';
import { kitInset } from './sheet-inset';
import { capsOf, deepTail, lineBase, stemRows } from './strip-words';
import { blockRect, pinnedRect, type Pin, type WindowLayout } from './window-rule';
import { hasWords, words } from './words';
import { buildTransept125, transept125Window } from './lay-transept125';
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

function card(file: LayoutFile, o: Face, host: E, x: number, y: number, h: number): E {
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
  const well = f.icon_pt, ix = (cw - well) / 2, art = well - 2 * clear;
  const nameY = wellY + well + step, pipY = nameY + f.name_pt + step, bodyY = pipY + p.pip_pt + step;
  const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
  const evo = key('run.card.partner_evo'), ew = wide(evo, 'badge_gold', size) + 2 * clear;
  const ex = ix + well + p.partner_gap_pt, ey = wellY + p.partner_pt + p.partner_gap_pt;
  const partners = o.partners.map((item, i) =>
    picture(item, [ex + (ew - p.partner_pt) / 2, ey + i * (p.partner_pt + p.partner_gap_pt), p.partner_pt, p.partner_pt]));
  need(ex + ew <= cw - pad && foot(partners.at(-1)!) <= wellY + well, 'partner rail');
  const body = text(fact(o.effect), 'ink_text', f.line_pt,
    [pad, bodyY, inner, half(f.line_lines * f.line_pt * p.line_height)], f.line_lines, p.line_height);
  need(foot(body) + band + plan.foot.clear_pt + clear <= h, 'insufficient descender room');
  const children: E[] = [
    text(key(o.kindKey), 'ink_tag', p.kind_pt, [pad, kindY, inner, p.kind_pt]),
    { name: 'well', part: 'well.art', box: [ix, wellY, well, well] },
    picture(id, [ix + clear, wellY + clear, art, art]),
    { name: 'evolution', fill: p.shade_fill, box: [ex, wellY, ew, p.partner_pt] },
    text(evo, 'badge_gold', size, [ex, wellY, ew, p.partner_pt]), ...partners,
    text(named(id), 'ink_name', f.name_pt, [pad, nameY, inner, f.name_pt]),
    ...Array.from({ length: n }, (_, i) => ({ name: 'pip ' + (i + 1), part: 'pips',
      state: i === 0 ? 'star filled' : 'diamond empty',
      box: [(cw - n * stride + p.pip_gap_pt) / 2 + i * stride, pipY, p.pip_pt, p.pip_pt] })),
    body, ...tags,
  ];
  for (const e of children) if (e.style) rows(e, file);
  return { name: 'card ' + id, role: 'row', part: host.part, slice_pt: host.slice_pt, box: [x, y, cw, h], children };
}

export function transeptWindow(c: CisternDraw['core']) {
  if (transept125Window(c) || largeSideways(c)) return true;
  const lay = c.layout(), win = c.window();
  return lay.family === family && c.store.textSizePct() === 100 && win.touch && lay.pxPerUnit === 3
    && win.deviceScale === 3 && win.width === W * 3 && win.height === H * 3
    && Object.values(lay.insetsPx).every(v => v === 0);
}

function build(original: LayoutFile, draw: CisternDraw, retained = false): LayoutFile {
  const { core: c, facts: ui, state, room, contact } = draw;
  const file = room.file, lay = c.layout(), win = c.window(), screen = c.screen();
  const hand = state?.run.overlay, m = ui.handMoment, pct = c.store.textSizePct(), k = lay.pxPerUnit;
  need(state && state === c.state() && ui === c.ui() && draw.view === c.view() && draw.flashing === c.flashing()
    && hand?.kind === 'hand' && hand.handNo === 1
    && hand.op === 1 && state.run.gateTick >= hand.inputFrom && !hand.banishAsk && !state.run.pause
    && !state.run.frozen && !state.run.end && !state.xp.handQueue.length && !ui.handFocus && !ui.handLessonBefore
    && !c.fixed() && !c.holding() && !c.halted() && !c.asking() && !c.refused() && !c.formRefused()
    && !c.banner() && !c.fading() && !ui.controllerLost && ui.handMode === 'pick' && ui.lesson?.device === 'touch'
    && m?.name === 'rest' && !m.before && !m.parts.swap && m.chosen == null && m.parts.tools === 1
    && m.parts.cards.length === hand.cards.length && m.parts.cards.every(a => a.light === 1 && a.rise === 1 && !a.fall)
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment, 'outside rest');
  need(win.touch && k === 3 && win.deviceScale === k && W * k === win.width && H * k === win.height
    && Object.values(lay.insetsPx).every(v => v === 0) && lay.family === family && pct === 100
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
      u.lines.map(e => e.text_key)), [[FIRST_CARD]]), 'owner mismatch');
  const strip = structuredClone(wave.elements.filter(e => !!e.pin));
  bindHud(strip, state);
  const on = handRestStrip(strip), slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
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
  const pw = wide(level, 'number', p.pill_letters_pt) + 2 * p.pill_pad_pt;
  const pill = text({ ...level, part: 'pill.dark', name: 'head pill' }, 'number', p.pill_letters_pt,
    [(W - pw) / 2, margin + f.pill_pt[0] - f.margin_pt, pw, f.pill_pt[1] - f.pill_pt[0]]);
  const ph = plate.box![3], inset = caption.box![0], oldW = plate.box![2];
  const w = Math.min(oldW, W - 2 * (gearEnd + guard));
  const y = half(foot(pill) + clear);
  plate.box = [(W - w) / 2, y, w, ph];
  studs[1].box![0] -= oldW - w;
  const ch = half(caption.size! * p.line_height);
  caption.box = [inset, (ph - ch) / 2, w - 2 * inset, ch];
  caption.line_height = p.line_height;
  for (const e of [title, pill, caption]) rows(e, file);
  const upper = y + (ph - capsOf(caption.size!, styles.styles.small_bold.weight)!) / 2 - foot(pill);
  const countTop = floor - f.tool_pt - t.count_rise_pt;
  const top = Math.max(foot(plate) + gap, gearFoot + clear) + rise;
  const height = Math.floor((countTop - upper - top) * 2) / 2;
  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  need(faces.length === settingNumber('hand_size') && hosts.length === faces.length
    && upper >= guard && height <= f.card_pt[1], 'card lane');
  const dx = cw + f.card_gap_pt, x = (W - faces.length * dx + f.card_gap_pt) / 2;
  const cards = faces.map((o, i) => card(file, o, hosts[i], x + dx * i, top, height));

  // Preserve the circular count anchor. The XP plate extends past its
  // owner's hit; space the last pair for that paint plus a full focus ring.
  const d = f.tool_pt, r = d / 2, badge = t.count_pt, side = d * t.icon_share;
  const xpWidth = d + f.tool_gap_pt, riseOfCount = t.count_rise_pt;
  const offset = Math.round((r + Math.sqrt(r ** 2 - (r + riseOfCount - badge / 2) ** 2) - badge / 2) * 10) / 10;
  const stride = Math.ceil(Math.max(xpWidth, offset + badge + guard + xpWidth / 2 - r));
  const told = toolTold(state, hand), amount = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const tools = order.map((id, i): E => {
    const name = 'tool ' + id, skip = id === 'skip';
    need(told[id] === 'ready' && file.elements.some(e => e.name === name && e.kind === 'tool'), 'tool not ready');
    const mark = text(skip ? { ...key('run.card.tool_skip_xp'), vars: { xp: amount }, part: 'badge.count.wide' }
      : { name: name + ' count', text: String(state.charges[id]), part: 'badge.count' },
    skip ? 'number_gold' : 'number', t.figure_pt, [skip ? r - xpWidth / 2 : offset, 0, skip ? xpWidth : badge, badge]);
    rows(mark, file);
    return { name, kind: 'tool', role: 'secondary', box: [(W - (order.length - 1) * stride - d) / 2 + i * stride,
      countTop, d, riseOfCount + d], children: [
      { name: name + ' rim', part: 'button.round.' + (skip ? 'iron' : 'gold'), box: [0, riseOfCount, d, d] },
      { name: name + ' icon', icon: 'icon.tool.' + id + (skip ? '.light' : ''), icon_h: side,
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
  const rightWing = (fields: E[]) => inspection(file, fields, right, pauseFoot + guard, far - right, floor, k);
  const sheets = faces.map((o, i) => {
    const fields = [named(o.card.item!), ...(o.element ? [fact(o.element)] : []), ...o.body.map(fact),
      ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.name), fact(o.mount.benefit)] : []), fact(o.partner!)];
    return i === faces.length - 1 ? inspection(file, fields, edge, gearFoot + guard, x - guard - edge, floor, k)
      : rightWing(fields);
  }).concat(order.map(id => rightWing([key('run.card.help_' + id)])));
  const detail = ui.handDetail;
  need(contact !== 'mixed' && (!detail || contact), 'mixed contact');
  let sheet: E | undefined;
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
    ...cards, ...tools, ...(sheet ? [sheet] : [])];
  need(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'plate collision');
  return { ...file, elements: [...elements, plate] };
}

export function transept(original: LayoutFile, draw: CisternDraw) {
  try { return { laid: build(original, draw), reason: null }; }
  catch (e) { return { laid: original, reason: e instanceof Error ? e.message : 'unknown geometry' }; }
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
