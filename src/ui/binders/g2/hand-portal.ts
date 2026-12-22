// 037:4-8, 038:2-5, 059, H6. A stationary first-deal proposal; no loading,
// focus, press, lesson accounting, simulation or retained layout. Solve both
// fixed gaps together. The held Text 100 teaching copy supplies the normal
// card width as well as the binding clearance, NOT the enlarged old sample.
import type { handQuay } from '../../../app/hand-quay';
import type { capCode, ownKeys } from '../../../app/inputs/keyboard';
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../../sim/cards/index';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import { bound } from '../../bound';
import type { Line } from '../../card-lines';
import { compose, type Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { itemOf } from '../../item-art';
import { COMMITTED, clearOf, frameIn, lay } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement as El, LayoutFile, loadedLayout } from '../../layouts';
import { linesTold } from '../../line-break';
import { saidBy, wordWidth } from '../../own-words';
import { capsOf, deepTail, hangOf, paintedClear, stemRows, TAIL_CLEAR_PX, tailRow, wordInk } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { referenceSize, textScales, unitsPerPt } from '../../window-rule';
import { firstHandLesson, handRoom, handRoomPct } from '../first-hand-lesson';
import { handCards, handHeading, handWordsDrop } from '../hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';
import { balconyOwns } from './hand-balcony';
import { captureHandFaces } from './hand-face';

type Offer = ReturnType<typeof captureHandFaces>[number];
type Box = El & { box: [number, number, number, number] };
type Reading = Parameters<typeof handQuay>[0] & {
  // A held key/button supplies its own landing too. If an interaction
  // began on another layout this proposal must not replace that layout.
  down: { previous: Composed; id: string } | null;
  ownKeys: typeof ownKeys;
  capCode: typeof capCode;
};
const { rule, tools, picks, floors } = inputs;
const pt = unitsPerPt('computer'), gap = rule.rows_clear_pt * pt;
const { width: W, height: H } = referenceSize('computer');
const { offset, gold_w, dark_w, gold } = styles.focus_ring;
const ring = offset + gold_w + dark_w;
const noRoom = Symbol('no safe portal');
function requireFit(ok: unknown): asserts ok { if (!ok) throw noRoom; }
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const visible = (k: El) => !k.hidden && (k.opacity ?? 1) > 0;
function box(k: El | undefined): Box {
  requireFit(k && k.box?.length === 4 && k.box.every(Number.isFinite) && k.box[2]! > 0 && k.box[3]! > 0);
  return k as Box;
}
function only(list: El[], match: (k: El) => boolean) {
  const got = list.filter(k => visible(k) && match(k));
  requireFit(got.length === 1);
  return box(got[0]);
}
const w = (k: Box) => k.box[2], h = (k: Box) => k.box[3];
const end = (k: Box) => k.box[0] + w(k), foot = (k: Box) => k.box[1] + h(k);
const put = (k: El, x: number, y: number, a: number, b: number) => box({ ...k, box: [x, y, a, b] });
const move = (k: Box, x: number, y: number) => put(k, x, y, w(k), h(k));
const font = ({ style, size, scales, line_height }: El) => ({ style, size, scales, line_height });
const label = (model: El, line: Line, style = model.style): El =>
  ({ ...font(model), name: line.key, text_key: line.key, vars: { ...line.vars }, style });
function width(file: LayoutFile, k: El, text = saidBy(k)) {
  const n = wordWidth(k, file, text);
  requireFit(n && n > 0 && Number.isFinite(n) && sizeAt(k, file) >= floors.text_pt * pt);
  return n;
}
// Search actual break widths, not letter counts. The compositor gets the
// unchanged text and the same box and must reproduce that break.
function balanced(file: LayoutFile, el: El, room: number) {
  const text = saidBy(el), pitch = sizeAt(el, file) * (el.line_height ?? 1);
  const candidates = [room];
  if (width(file, el) > room) {
    for (let j = 1; j < text.length; j++) if (text[j] === ' ') {
      const n = Math.ceil(Math.max(width(file, el, text.slice(0, j)), width(file, el, text.slice(j + 1))));
      if (n <= room) candidates.push(n);
    }
  }
  for (const a of candidates.sort((a, b) => a - b)) {
    const k = put({ ...el, lines: 2, align: 'center' }, 0, 0, a, 2 * pitch);
    const lines = linesTold(k, file, text);
    if (!lines?.length || lines.length > 2 || lines.some(t => width(file, k, t) > a)) continue;
    k.lines = lines.length;
    k.box[3] = pitch * k.lines;
    if (same(lines, linesTold(k, file, text))) return k;
  }
  throw noRoom;
}
function paint(k: Box) {
  requireFit(k.part);
  const [x, y, width, height] = k.box, r = { x, y, width, height };
  const p = { part: k.part, state: k.state, pt }, drawing = lay(COMMITTED, p, r);
  const cut = clearOf(COMMITTED, p, r) ?? (drawing.kind === 'slices'
    ? { kind: 'plate' as const, left: drawing.cut.left * drawing.scale, right: drawing.cut.right * drawing.scale }
    : { kind: 'piece' as const });
  const trim = paintedClear(drawing, r, cut)?.paint;
  requireFit(trim);
  return { top: y + trim.top, bottom: y + height - trim.foot };
}
function legend(f: Reading, key: string, k: Box) {
  const code = (f.core.bindings().keyboard?.[key] ?? f.ownKeys()[key])?.find(v => v !== null);
  requireFit(code && f.capCode(code) && code === k.text && k.part === (code.length > 1 ? 'key.wide' : 'key.square'));
  return code;
}

// Give every control the entire painted assembly. In particular the XP
// badge is wider than the last circle. Increase pitch for remapped legends.
function bank(f: Reading, file: LayoutFile, margin: number) {
  const hosts = file.elements.filter(e => e.kind === 'tool');
  const spec = tools.rows.computer, diameter = spec.tool_pt * pt;
  const state = f.state, hand = state?.run.overlay;
  requireFit(state && hand?.kind === 'hand' && hosts.length === tools.order.length);
  const status = toolTold(state, hand);
  const parts = (tools.order as (keyof ToolTold)[]).map((id, i) => {
    const host = box(hosts[i]);
    requireFit(host.name === 'tool ' + id && visible(host) && !host.off && status[id] === 'ready'
      && host.children?.length === 4 && host.children.every(visible));
    const rim = box(host.children[0]), icon = box(host.children[1]);
    const price = box(host.children[2]), cap = box(host.children[3]);
    if (id === 'skip') requireFit(price.part === 'badge.count.wide' && price.text_key === 'run.card.tool_skip_xp'
      && price.vars?.xp === Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share'))));
    else requireFit(price.part === 'badge.count' && price.text === String(state.charges[id]));
    requireFit(rim.part?.startsWith('button.round.') && w(rim) === diameter && h(rim) === diameter && icon.icon
      && width(file, price) + 2 * gap <= w(price));
    const text = legend(f, id, cap);
    const span = text.length > 1 ? Math.ceil(width(file, cap) + 2 * tools.cap_overlap_pt * pt) : h(cap);
    requireFit(span >= width(file, cap));
    const key = put(cap, (diameter - span) / 2, cap.box[1], span, h(cap));
    const pieces = [rim, icon, price, key];
    const radius = Math.ceil(Math.max(...pieces.map(c => Math.max(diameter / 2 - c.box[0], end(c) - diameter / 2))));
    const children = pieces.map(c => move(c, c.box[0] + radius - diameter / 2, c.box[1]));
    return { host, children, radius, base: paint(key).bottom, start: paint(price).top };
  });
  const pitch = Math.max(diameter + spec.tool_gap_pt * pt,
    ...parts.slice(1).map((p, i) => p.radius + parts[i]!.radius + 2 * ring + gap));
  const y = H - margin - Math.max(...parts.map(p => p.base));
  const buttons = parts.map(({ host, children, radius }, i) => {
    const x = W / 2 + pitch * (i - (parts.length - 1) / 2);
    const k = put({ ...host, children }, x - radius, y, 2 * radius, Math.max(...children.map(foot)));
    requireFit(k.box[0] >= ring && end(k) + ring <= W && foot(k) + ring <= H);
    return k;
  });
  return { buttons, top: y + Math.min(...parts.map(p => p.start)), y };
}

// A two-column head above the full-width effect. No part of the quick
// key covers the art. The partner and its EVO word travel together.
function choice(f: Reading, file: LayoutFile, row: Box, offer: Offer, body: El, span: number, index: number) {
  const item = offer.card.item, kids = row.children;
  requireFit(item && offer.card.isNew && offer.card.rank === FIRST && !offer.card.held && !offer.loan
    && offer.partner && offer.partners.length === 1 && row.name === 'card ' + item && !row.off
    && kids && row.part && !kids.some(k => k.clip));
  const edge = frameIn(COMMITTED, row.part, row.slice_pt);
  requireFit(edge);
  const well = only(kids, k => k.part === 'well.art');
  const art = only(kids, k => !!k.picture && itemOf(k.picture) === item);
  const mate = only(kids, k => !!k.picture && itemOf(k.picture) === offer.partners[0]);
  const cap = only(kids, k => k.name.startsWith('key cap '));
  legend(f, 'quick_pick_' + (index + 1), cap);
  requireFit(width(file, cap) <= w(cap) && h(well) >= inputs.well.min_pt * pt);
  const badges = offer.badges.map(key => only(kids, k => k.text_key === key && k.name.startsWith('badge ')));
  requireFit(badges.length && badges.every(k => k.part === 'ribbon.card' && h(k) === h(badges[0]!)));
  const rise = h(badges[0]!) / 2;
  const inset = Math.max(edge.band + gap, well.box[0]);
  const room = span - 2 * inset, air = picks.tag_gap_pt * pt;
  const belt = badges.reduce((s, k) => s + w(k) + air, -air);
  requireFit(belt <= room);
  let tx = (span - belt) / 2;
  const tags = badges.map(k => {
    const tag = move(k, tx, -rise);
    tx = end(tag) + air;
    requireFit(paint(tag).top === -rise);
    return tag;
  });
  const kind = only(kids, k => k.text_key === offer.kindKey);
  const kindWord = { ...font(kind), name: kind.name, text_key: kind.text_key, style: body.style, line_height: 1 };
  const evo = label(body, { key: 'run.card.partner_evo', vars: {} });
  const line = sizeAt(body, file) * body.line_height!;
  const side = Math.max(w(mate), w(cap), Math.ceil(width(file, evo)) + gap);
  const left = Math.max(w(well) + gap + side, width(file, kindWord) + gap + w(cap));
  const right = room - left - gap;
  const title = only(kids, k => k.name.endsWith(' name'));
  const name = balanced(file, { ...font(title), name: title.name, name_id: item }, right);
  const rank = only(kids, k => k.name.endsWith(' rank'));
  requireFit(w(rank) <= right && rank.children?.length === settingNumber('rank_cap')
    && rank.children.every(k => visible(k) && k.part === 'pips') && rank.children[0]?.depth === HAND_DEPTHS.pip);
  const pips = rank.children.map((k, i) => ({ ...k, state: i ? 'diamond empty' : 'star filled' }));
  const y = rise + gap, kindH = sizeAt(kindWord, file);
  const head = Math.max(kindH + gap + h(well), h(name) + gap + h(rank), h(cap) + h(mate) + line + 2 * gap);
  const mid = inset + left + gap + right / 2, sideX = inset + left - side / 2;
  const wellY = y + head - h(well), mateY = y + head - line - gap - h(mate);
  const effect = balanced(file, label(body, offer.effect), room);
  const first = y + head + gap;
  const children = [...tags, put(kindWord, inset, y, left - gap - w(cap), kindH),
    move(cap, inset + left - w(cap), y),
    move(well, inset, wellY), move(art, inset + art.box[0] - well.box[0], wellY + art.box[1] - well.box[1]),
    move(mate, sideX - w(mate) / 2, mateY), put(evo, sideX - side / 2, y + head - line, side, line),
    move(name, mid - w(name) / 2, y + (head - h(rank) - gap - h(name)) / 2),
    move({ ...rank, children: pips }, mid - w(rank) / 2, y + head - h(rank)),
    move(effect, (span - w(effect)) / 2, first)];
  const need = first + h(effect) + edge.band + inputs.foot.clear_pt * pt;
  return { row: { ...row, children }, rise, need };
}

// Three permanent captions on a single common band. The gains and full
// evolution requirements never depend on focus. Price *all* readings first;
// changing the owner changes only the last line and its gold edge.
function captions(file: LayoutFile, faces: Offer[], body: El, x: number, span: number, bottom: number) {
  const pitch = span / faces.length, em = sizeAt(body, file), line = em * body.line_height!;
  const tall = line + 2 * gap + gold_w, stripY = bottom - tall;
  // The painter centres capitals, not the full ink. Keep the pitch and
  // lift each one-em positioning box by half a deep tail. The band
  // can borrow the existing air below the ring, never the ring itself.
  const weight = styles.styles.small.weight;
  const caps = capsOf(em, weight), stem = stemRows(em, weight), tail = deepTail(em, weight);
  requireFit(caps && stem && tail);
  const inset = (line - em - tail) / 2;
  requireFit(inset >= -gap && em <= line);
  // Count whole clear rows at the actual snapped baseline. Check every
  // owner before focus, including punctuation deeper than a letter.
  const check = (k: Box, y: number, top: number, limit: number) => {
    const base = Math.round(y + k.box[1] + (em + caps) / 2);
    const last = tailRow(base, Math.max(tail, hangOf(saidBy(k), em, weight) ?? 0));
    requireFit(base - stem >= Math.ceil(top) + TAIL_CLEAR_PX && last + TAIL_CLEAR_PX < Math.floor(limit));
    return last + 1;
  };
  const ink = (l: Line) => label(body, l, 'small');
  const lanes = faces.map(o => [o.mount?.gains, o.partner].flatMap(l => l ? [ink(l)] : []));
  const rows = Math.max(...lanes.map(a => a.length));
  const bandY = stripY - rows * line;
  const children = lanes.flatMap((lane, i) => {
    let top = bandY - gap;
    return lane.map((k, j) => {
      requireFit(width(file, k) <= pitch - 2 * gap);
      const row = put(k, i * pitch + gap, ((rows - lane.length) / 2 + j) * line + inset, pitch - 2 * gap, em);
      top = check(row, bandY, top, stripY);
      return row;
    });
  });
  const band = put({ name: 'choice captions', role: 'read', fill: picks.plate_fill, children },
    x, bandY, span, line * rows);
  const reads = faces.map(o => [o.rankWord, o.element, ...o.body.slice(1), o.mount?.stageWord, o.mount?.benefit]
    .flatMap(l => l ? [ink(l)] : []));
  for (const id of tools.order) reads.push([ink({ key: 'run.card.help_' + id, vars: {} })]);
  const panels = reads.map((words, at) => {
    const card = at < faces.length;
    const top = card ? gold_w : 0, limit = tall - (card ? 1 : gold_w);
    const widths = words.map(k => Math.ceil(width(file, k)) + 2 * gap);
    const space = (span - widths.reduce((a, b) => a + b, 0)) / (words.length + 1);
    requireFit(words.length && space >= gap);
    // Balcony packs these boxes with one gap. Spend spare width on
    // readable field separation only when the whole group still fits.
    const extra = 2 * (picks.tag_gap_pt * pt - gap);
    const pad = words.length > 1 && extra > 0 && space >= gap + extra ? extra : 0;
    const between = space - pad * words.length / (words.length + 1);
    let start = between;
    return words.map((k, i) => {
      const out = put(k, start, top + gap + inset, widths[i]! + pad, em);
      requireFit(out.box[1] >= top && foot(out) <= limit);
      check(out, stripY, stripY + top, stripY + limit);
      start = end(out) + between;
      return out;
    });
  });
  function detail(at: number, targets: Box[]) {
    const target = targets[at], card = at < faces.length;
    const kids: El[] = [];
    if (target) {
      const bar = put({ name: 'detail of ' + target.name, fill: gold }, target.box[0] - x,
        card ? 0 : tall - gold_w, w(target), gold_w);
      requireFit(bar.box[0] >= 0 && end(bar) <= span);
      kids.push(bar, ...panels[at]!);
    }
    return put({ name: 'detail strip', role: 'read', fill: picks.shade_fill, children: kids }, x, stripY, span, tall);
  }
  return { band, detail };
}

function solve(f: Reading, held: typeof loadedLayout) {
  const { core, state, screen, ui, layout, room, options, carried, view, flashing, contact, down } = f;
  const hand = state?.run.overlay, frame = ui.handMoment, source = room.file, pct = core.store.textSizePct();
  requireFit(f.held && state && hand?.kind === 'hand' && hand.handNo === FIRST && hand.op === FIRST
    && hand.cards.length === 3 && !hand.banishAsk && !state.xp.handQueue.length && !state.run.frozen
    && state.xp.handsShown === hand.handNo && state.xp.level === hand.level
    && !state.run.end && !state.run.pause && state.run.gateTick >= hand.inputFrom && !ui.controllerLost
    && ui.handMode === 'pick' && ui.handOpen == null && frame?.name === 'rest' && !frame.before
    && !frame.parts.swap && frame.parts.tools === 1 && frame.parts.roll === 1 && frame.stage.centre === 0
    && frame.chosen === null && frame.stage.words?.light === 1
    && frame.parts.cards.length === hand.cards.length && frame.parts.cards.every(c => c.light === 1 && c.rise === 1 && !c.fall && c.pulse === null)
    && (!ui.handChain || ui.handChain.from === FIRST && ui.handChain.to === FIRST)
    && ui.lesson && ui.lesson.device !== 'controller' && same(firstHandLesson(state, ui)?.keys, [FIRST_CARD, CARD_TOOLS])
    && core.state() === state && core.ui() === ui && core.layout() === layout && core.view() === view && core.flashing() === flashing
    && !core.fixed() && !core.holding() && !core.halted() && !core.asking() && !core.fading() && !core.banner()
    && core.refused() === null && core.formRefused() === null && core.screen().id === screen.id
    && core.screen().moment === screen.moment && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    && layout.family === 'computer' && layout.pxPerUnit === 1 && layout.scale === 1
    && layout.widthPx === W && layout.heightPx === H && Object.values(layout.insetsPx).every(n => !n)
    && [layout.block, layout.safe].every(r => r.x === 0 && r.y === 0 && r.width === W && r.height === H)
    && source.shape === layout.family && source.screen_id === screen.id && source.screen.endsWith(', ' + screen.moment)
    && source.text_scale === textScales()[1] && source.text_scale === pct / 100 && !('lessonLane' in source)
    && source.elements !== carried.elements && room.sibling(screen.moment) === source
    && options.overScene && options.shut === core.shut && options.cut && options.well && options.iconWidth
    && options.deviceScale === core.window().deviceScale && options.scroll
    && same(ui.toolKeys, core.bindings().keyboard) && !(contact && down) && (!ui.handDetail || contact));
  function teacher(moment: string, n: number) {
    const file = held(screens[0], moment, 'computer', n);
    requireFit(file && file.screen_id === screens[0] && file.shape === 'computer' && file.text_scale === n / 100
      && file.screen.endsWith(', ' + moment) && !('lessonLane' in file));
    return file;
  }
  const first = teacher(HAND_MOMENTS.first, pct), normal = teacher(HAND_MOMENTS.first, handRoomPct());
  const second = teacher(HAND_MOMENTS.second, pct);
  const due = platesOf(first.elements), clearance = handRoom(normal);
  const samples = handCards(normal.elements).map(box);
  requireFit(clearance && clearance > 0 && samples.length === hand.cards.length && !platesOf(second.elements).length
    && due.length === 2 && same(due.flatMap(p => p.lines.map(k => k.text_key)), [FIRST_CARD, CARD_TOOLS]));
  const cardW = w(samples[0]!);
  requireFit(samples.every(k => w(k) === cardW));
  const lessons = due.map(({ plate, lines }) => {
    const k = box(plate), text = box(lines[0]);
    requireFit(first.elements.includes(k) && visible(k) && k.part === 'plate.lesson' && k.role === 'read'
      && k.box[0] === (W - w(k)) / 2 && lines.length === 1 && visible(text) && !text.depth && !text.text
      && width(first, text) <= w(text) && end(text) <= w(k) && foot(text) <= h(k));
    return structuredClone(k);
  });
  const above = lessons[0]!, below = lessons[1]!;
  const file = bound(screen.id, source, state, ui, true, room.sibling, view, flashing);
  requireFit(same(file, carried));
  const cut = file.elements.findIndex(k => k.name === 'title banner plate');
  requireFit(cut > 0);
  const hud = file.elements.slice(0, cut);
  const find = (name: string) => only(hud, k => k.name === name);
  const xp = find('experience bar'), level = find('level');
  const slots = hud.filter(k => visible(k) && /^(weapon|relic) slot \d+$/.test(k.name)).map(box);
  requireFit(slots.length && slots.every(k => end(k) + gap <= above.box[0] || k.box[0] >= end(above) + gap
    || foot(k) + gap <= above.box[1]));
  const title = box(handHeading(source.elements)[0]);
  const ink = wordInk(saidBy(title), sizeAt(title, file), styles.styles.title.weight);
  requireFit(ink && width(file, title) <= w(title));
  const [px, py] = picks.plate_pad_pt;
  const heading = move({ ...title, depth: HAND_DEPTHS.words }, (W - w(title)) / 2, foot(xp) + gap + py! * pt);
  const backdrop = put({ name: 'head plate', fill: picks.plate_fill, radius: picks.plate_radius_pt * pt },
    heading.box[0] - px! * pt, heading.box[1] - py! * pt, w(title) + 2 * px! * pt, h(title) + 2 * py! * pt);
  requireFit(backdrop.box[0] >= end(find('health bar')) + gap && end(backdrop) + gap <= find('gold plate').box[0]);
  const margin = heading.box[1] + (h(title) - ink.caps) / 2;
  const row = bank(f, file, margin);
  requireFit(row.y - ring >= foot(below) + gap);
  const faces = captureHandFaces(state), cards = handCards(file.elements).map(box);
  requireFit(cards.length === faces.length && cards.length === samples.length && cards.every(k => file.elements.includes(k)));
  const body = only(handCards(source.elements)[0]?.children ?? [], k => k.name.endsWith(' stat 1'));
  const fixed = cards.map((k, i) => choice(f, file, k, faces[i]!, body, cardW, i));
  const span = W - 2 * xp.box[0], pitch = span / cards.length;
  const rail = captions(file, faces, body, xp.box[0], span, below.box[1] - gap);
  const rise = fixed[0]!.rise;
  requireFit(fixed.every(k => k.rise === rise) && pitch >= cardW + 2 * ring + gap);
  const tag = Math.max(foot(above) + clearance, ...slots.map(k => paint(k).bottom + gap));
  // Budget bottom-up from the fixed charge instruction. Explicitly protect
  // the focus stroke; the upper and lower gaps INCLUDE their instruction.
  const band = rail.band;
  const tall = band.box[1] - gap - ring - tag - rise;
  requireFit(fixed.every(k => k.need <= tall));
  const choices = fixed.map(({ row: k }, i) =>
    put(k, xp.box[0] + pitch * (i + .5) - cardW / 2, tag + rise, cardW, tall));
  const targets = [...choices, ...row.buttons];
  const demand = ui.handDetail ?? ui.handFocus;
  const at = !demand ? -1 : 'card' in demand ? demand.card : targets.findIndex(k => k.name === demand.tool);
  requireFit(!demand || Number.isInteger(at) && targets[at] && ('card' in demand ? at < choices.length : at >= choices.length));
  const detail = rail.detail(at, targets);
  const lower = row.top - foot(detail);
  const counter = only(source.elements, k => k.name === 'title banner counter');
  requireFit(counter.part === 'pill.dark' && level.text_key === 'run.hud.level');
  const value = { ...font(level), name: 'head level', text_key: level.text_key, vars: { run_level: state.xp.level } };
  const wide = Math.max(w(counter), Math.ceil(width(file, value) + 2 * h(counter)));
  const model = put({ name: 'head pill', part: counter.part,
    children: [put(value, h(counter) / 2, 0, wide - h(counter), h(counter))] }, (W - wide) / 2, 0, wide, h(counter));
  const pill = move(model, model.box[0], tag - lower - paint(model).bottom);
  requireFit(pill.box[1] >= foot(backdrop) + gap && foot(pill) + gap <= above.box[1]
    && Math.abs(tag - paint(pill).bottom - lower) <= rule.within_pt * pt);
  const mark = (depth: string, box?: number[]): El => ({ name: depth, depth, box });
  const drop = handWordsDrop([...hud, heading], heading, capsOf);
  file.elements = [...hud, backdrop, mark(HAND_DEPTHS.rest, [...heading.box]),
    mark(HAND_DEPTHS.strike, move(heading, heading.box[0], heading.box[1] - drop).box),
    mark(HAND_DEPTHS.behindWords), heading, mark(HAND_DEPTHS.overWords), pill, ...choices,
    mark(HAND_DEPTHS.behindPip), ...row.buttons, ...lessons, band, detail];
  requireFit((handRoom(file) ?? 0) >= clearance);
  if (contact || down) {
    const previous = contact?.previous ?? down?.previous;
    const controls = compose(file, layout, options).controls;
    const shape = (list: Composed['controls']) => list.map(c =>
      [c.id, c.name, c.enabled, c.unseen, c.hit, c.drawn, c.over.map(o => o.rect)]);
    requireFit(previous && same(shape(previous.controls), shape(controls)));
    const id = contact?.rest.id ?? down?.id;
    const active = controls.find(c => c.enabled && !c.unseen && c.id === id);
    requireFit(active && (!(down || ui.handDetail) || active.name === targets[at]?.name
      || (down && ui.lesson.device === 'keys' && ui.handFocus && active.id.startsWith('card:')
        && balconyOwns(down, ui))));
    if (contact) {
      const { tap, rest } = contact, r = active.hit;
      requireFit(tap && rest.enabled && tap.id === id && tap.pointer === rest.pointer && tap.screen === screen.id + '/' + screen.moment
        && tap.x >= r.x && tap.x < r.x + r.width && tap.y >= r.y && tap.y < r.y + r.height);
    }
  }
  return structuredClone(file);
}

/** Only before the first landing or on matching landings. On null retain
 * the independent carried path. Compute content key before prepareHand;
 * only its fresh, kit-held, visibly submitted picture can earn credit. */
export function handPortal(f: Reading, held: typeof loadedLayout): LayoutFile | null {
  try { return solve(f, held); }
  catch (e) { if (e === noRoom) return null; throw e; }
}
