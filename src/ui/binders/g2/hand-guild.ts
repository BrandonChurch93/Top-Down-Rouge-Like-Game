// O2673 (2). Fit the second PC deal; the armed opening keeps stock geometry. The original binder
// already made the HUD, current item art, tags, bindings, and round tools.
// Reserve all readings before moving anything; never bind the hand again.
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../../sim/cards/index';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import type { Line } from '../../card-lines';
import { formMoment, HAND_STANDARD, runScreen } from '../../flow';
import { HAND_DEPTHS, RANK_WORDS } from '../../hand-moment';
import { itemOf } from '../../item-art';
import { COMMITTED, clearOf, frameIn, lay } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as El, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, saidBy, wordWidth } from '../../own-words';
import { LiveLesson, type BayButtons, type RunUiFacts } from '../../run-moments';
import { kitInset } from '../../sheet-inset';
import { capsOf, paintedClear, tailOf, tailRow, wordInk } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { fullComputerBlock, referenceSize, textScales, unitsPerPt, type WindowLayout } from '../../window-rule';
import { nameOf } from '../../words';
import { firstHandLesson, handLessonPlates } from '../first-hand-lesson';
import { handCards, handHeading, handWordsDrop } from '../hand-parts';
import type { Bindings, Keys } from '../remap_keys';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';
import { captureHandFaces } from './hand-face';
import { densePickBlock, fullPickBlock } from './hand-pick-block';
import type { WindowSpec } from '../../../core/window';

interface Request {
  source: LayoutFile;
  carried: LayoutFile;
  lesson: LayoutFile | null;
  state: State;
  ui: RunUiFacts;
  layout: WindowLayout;
  bindings: Bindings;
  ownKeys: () => Keys;
  capCode: (cap: string) => string | null;
  // Owner verifies identities, held forms, freshness and uninterrupted
  // input. Under contact accept only the existing fitted target geometry;
  // never promote a stock landing or adopt on a mixed/stale frame.
  current: (request: Request) => boolean;
}
const ordinary = Symbol();
type Table = Request | (Pick<Request, 'source' | 'carried' | 'state' | 'ui' | 'lesson' | 'layout'> & { [ordinary]: true });
type Offer = ReturnType<typeof captureHandFaces>[number];
type Part = El & { box: number[] };
const pt = unitsPerPt('computer');
const { width, height } = referenceSize('computer');
const { tools, picks, rule } = inputs;
const gap = pt * rule.rows_clear_pt, air = picks.tag_gap_pt * pt;
const lead = inputs.foot.clear_pt * pt;
const { dark_w, gold_w, offset } = styles.focus_ring;
const ring = dark_w + gold_w + offset;
const miss = Symbol();
function need(test: unknown): asserts test {
  if (!test) throw miss;
}
function single<T>(list: T[]) {
  need(list.length === 1);
  return list[0]!;
}
function part(el: El | undefined) {
  need(el?.box && el.box.length === 4 && el.box.every(Number.isFinite) && el.box[2] > 0 && el.box[3] > 0);
  return el as Part;
}
const visible = (e: El) => !e.hidden && (e.opacity ?? 1) > 0;
const right = (e: Part) => e.box[0] + e.box[2];
const bottom = (e: Part) => e.box[1] + e.box[3];
const place = (e: El, x: number, y: number, w: number, h: number) => part({ ...e, box: [x, y, w, h] });
const move = (e: Part, x: number, y: number) => place(e, x, y, e.box[2], e.box[3]);
const child = (e: El, match: (k: El) => boolean) => part(single((e.children ?? []).filter(k => visible(k) && match(k))));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function measure(file: LayoutFile, e: El, text = saidBy(e)) {
  const n = wordWidth(e, file, text);
  need(n && n > 0 && Number.isFinite(n) && text && !text.startsWith('[')
    && sizeAt(e, file) >= inputs.floors.text_pt * pt);
  return n;
}
function paint(e: Part) {
  need(e.part);
  const [x, y, width, height] = e.box;
  const rect = { x, y, width, height }, p = { part: e.part, state: e.state, pt };
  const drawn = lay(COMMITTED, p, rect);
  need(drawn.kind === 'whole' || drawn.kind === 'slices');
  const clear = clearOf(COMMITTED, p, rect) ?? (drawn.kind === 'slices'
    ? { kind: 'plate' as const, left: drawn.cut.left * drawn.scale, right: drawn.cut.right * drawn.scale } : { kind: 'piece' as const });
  const trim = paintedClear(drawn, rect, clear)?.paint;
  need(trim);
  return { top: y + trim.top, foot: bottom(e) - trim.foot };
}
function keyOf(f: Table, action: string, cap: Part) {
  // Keep the ordinary binder's actual caps, never a guessed binding.
  if (ordinary in f) {
    const slots = f.ui.toolKeys?.[action];
    need(cap.text && cap.style === 'small_bold' && (!slots || slots.find(k => k !== null) === cap.text)
      && cap.part === (cap.text.length === 1 ? 'key.square' : 'key.wide'));
    return cap.text;
  }
  const key = (f.bindings.keyboard?.[action] ?? f.ownKeys()[action])?.find(k => k !== null);
  need(key && key === cap.text && f.capCode(key) && cap.style === 'small_bold'
    && cap.part === (key.length === 1 ? 'key.square' : 'key.wide'));
  return key;
}
function word(model: El, line: Line, style = model.style): El {
  const { size, scales, line_height } = model;
  return { name: line.key, text_key: line.key, vars: { ...line.vars }, style, size, scales, line_height };
}
const lineHeight = (e: El, file: LayoutFile) => sizeAt(e, file) * (e.line_height ?? LINE_HEIGHT);

// The quick key shares the top edge with the state tags. This recovers the
// full width below the well for the new effect and the complete mount gain.
function choice(f: Table, row: Part, face: Offer, index: number, body: Part) {
  const file = f.carried, id = face.card.item;
  need(id && face.card.kind === 'weapon' && face.card.isNew && face.card.rank === 1 && !face.card.held
    && face.body.length === 1 && face.partners.length === 1 && face.partner && face.element
    && row.name === 'card ' + id && row.part && !row.off && visible(row) && !row.children?.some(k => k.clip));
  const edge = frameIn(COMMITTED, row.part, row.slice_pt);
  need(edge);
  const well = child(row, e => e.part === 'well.art');
  const icon = child(row, e => !!e.picture && itemOf(e.picture) === id);
  const partner = child(row, e => !!e.picture && itemOf(e.picture) === face.partners[0]);
  const cap = child(row, e => e.name.startsWith('key cap '));
  keyOf(f, 'quick_pick_' + (index + 1), cap);
  const name = child(row, e => e.name.endsWith(' name'));
  need(saidBy(name) === nameOf(id) && name.style === 'ink_name' && name.scales
    && name.box[3] >= lineHeight(name, file));
  const rank = child(row, e => e.name.endsWith(' rank'));
  need(rank.children?.length === settingNumber('rank_cap') && rank.children.every(e => visible(e) && e.part === 'pips')
    && rank.children[0].depth === HAND_DEPTHS.pip && rank.children[0].at_depth === HAND_DEPTHS.behindPip);
  const pips = rank.children.map((p, i) => ({ ...p, state: i ? 'diamond empty' : 'star filled' }));
  const tags = face.badges.map(k => child(row, e => e.name.startsWith('badge ') && e.text_key === k));
  need(tags.length && tags.every(e => e.part === 'pill.dark.plain' && e.box[3] === tags[0].box[3]
    && measure(file, e) + (e.icon_h ?? 0) + (e.gap ?? 0) <= e.box[2]));
  const kind = child(row, e => e.text_key === face.kindKey);
  const effect = child(row, e => e.text_key === face.effect.key);
  need(measure(file, cap) <= cap.box[2] && saidBy(effect) === saidBy(word(body, face.effect))
    && sizeAt(effect, file) === sizeAt(body, file) && well.box[3] >= inputs.well.min_pt * pt);
  const rise = tags[0].box[3] / 2, w = row.box[2], inset = Math.max(well.box[0], edge.band + gap);
  const inner = w - 2 * inset;
  const group = [...tags, cap];
  const total = group.reduce((n, e) => n + e.box[2] + air, -air);
  need(total <= inner && cap.box[3] <= rise * 2);
  let x = (w - total) / 2;
  const kids: Part[] = group.map(e => {
    const placed = move(e, x, -e.box[3] / 2);
    x = right(placed) + air;
    return placed;
  });
  const grade = word(body, { key: kind.text_key!, vars: {} });
  const evo = word(body, { key: 'run.card.partner_evo', vars: {} });
  const top = rise + lead, left = inset + well.box[2] + air, room = w - inset - left;
  const high = Math.max(partner.box[3], Math.ceil(lineHeight(body, file)));
  const label = Math.ceil(measure(file, grade)), marker = Math.ceil(measure(file, evo));
  const start = left + (room - label - marker - partner.box[2] - 2 * air) / 2;
  need(start >= left && room >= measure(file, name) && rank.box[2] <= room);
  const y = top + high + lead, pipY = y + name.box[3] + lead;
  const end = pipY + rank.box[3], wellY = (top + end - well.box[3]) / 2;
  need(wellY >= top);
  const title = place({ ...name, lines: 1 }, left, y, room, name.box[3]);
  const marks = move({ ...rank, children: pips }, left + (room - rank.box[2]) / 2, pipY);
  kids.push(place(grade, start, top, label, high), move(well, inset, wellY),
    move(icon, inset + icon.box[0] - well.box[0], wellY + icon.box[1] - well.box[1]),
    move(partner, start + label + air, top + (high - partner.box[3]) / 2),
    place(evo, start + label + air * 2 + partner.box[2], top, marker, high),
    title, marks);
  let foot = end;
  for (const line of [face.effect, ...(!(ordinary in f) && face.mount ? [face.mount.gains, face.mount.benefit] : [])]) {
    const text = place(word(body, line), inset, foot + lead, inner, lineHeight(body, file));
    const value = saidBy(text), lines = linesTold(text, file, value);
    need(lines?.length && lines.every(s => measure(file, text, s) <= inner));
    if (ordinary in f) need(lines.length <= 2);
    text.lines = lines.length;
    text.box[3] = Math.ceil(lineHeight(text, file) * lines.length);
    need(same(linesTold(text, file, value), lines));
    kids.push(text);
    foot = bottom(text);
  }
  return { row: { ...row, children: kids }, title, marks, high, rise, tag: paint(kids[0]).top, need: Math.ceil(foot + edge.band + lead) };
}

// One baseline in two bays, the original tool order. Include every pixel
// of the count/XP and key in the target, even when it overhangs the rim.
function controls(f: Table, file: LayoutFile, plate: Part, margin: number, left: number) {
  const h = f.state.run.overlay;
  need(h?.kind === 'hand');
  const facts = toolTold(f.state, h), spec = tools.rows.computer;
  const hosts = file.elements.filter(e => e.kind === 'tool');
  need(hosts.length === tools.order.length && hosts.length === 4);
  const data = (tools.order as (keyof ToolTold)[]).map((id, i) => {
    const host = part(hosts[i]);
    need(visible(host) && !host.off && host.role === 'secondary' && host.name === 'tool ' + id
      && host.text_key === 'run.card.tool_' + id && facts[id] === 'ready'
      && host.children?.length === 4 && host.children.every(k => visible(k) && !k.children));
    const [rim, icon, count, key] = host.children.map(part);
    const d = pt * spec.tool_pt;
    need(rim.part?.startsWith('button.round.') && rim.box[2] === d && rim.box[3] === d && icon.icon);
    if (id === 'skip') need(count.part === 'badge.count.wide' && count.text_key === 'run.card.tool_skip_xp'
      && count.vars?.xp === Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share'))));
    else need(count.part === 'badge.count' && count.text === String(f.state.charges[id])
      && host.vars?.charges === f.state.charges[id]);
    const code = keyOf(f, id, key), n = measure(file, key);
    const w = code.length === 1 ? key.box[2] : Math.ceil(n + 2 * pt * tools.cap_overlap_pt);
    need(w >= n && measure(file, count) + 2 * gap <= count.box[2]);
    const cap = place(key, (d - w) / 2, key.box[1], w, key.box[3]);
    const pieces = [rim, icon, count, cap];
    const radius = Math.ceil(Math.max(...pieces.map(e => Math.max(d / 2 - e.box[0], right(e) - d / 2))));
    const children = pieces.map(e => move(e, radius + e.box[0] - d / 2, e.box[1]));
    return { host, radius, children, top: paint(count).top, low: paint(cap).foot };
  });
  const y = height - margin - Math.max(...data.map(c => c.low));
  const buttons = data.map(({ host, radius, children }, i) => {
    const side = i < data.length / 2, a = side ? left : right(plate), b = side ? plate.box[0] : width - left;
    const pitch = Math.max(diameterPitch, radius + data[i ^ 1].radius + 2 * ring + gap);
    const x = (a + b + (i % 2 ? pitch : -pitch)) / 2;
    const e = place({ ...host, children }, x - radius, y, radius * 2, Math.ceil(Math.max(...children.map(bottom))));
    need(children.every(k => k.box[0] >= 0 && k.box[1] >= 0 && right(k) <= e.box[2]));
    need(e.box[0] >= a + gap + ring && right(e) + gap + ring <= b && bottom(e) + ring <= height);
    return e;
  });
  return { buttons, top: y + Math.min(...data.map(c => c.top)) };
}
const diameterPitch = pt * (tools.rows.computer.tool_pt + tools.rows.computer.tool_gap_pt);

function readings(file: LayoutFile, body: Part, faces: Offer[], span: number) {
  const demands = faces.map(o => [o.rankWord, o.element, ...o.body.slice(1), o.mount?.stageWord, o.partner]
    .flatMap(l => l ? [word(body, l, 'small')] : []));
  for (const id of tools.order) demands.push([word(body, { key: 'run.card.help_' + id, vars: {} }, 'small')]);
  const h = Math.ceil(lineHeight(body, file)), pad = gold_w + picks.shade_pad_pt[1] * pt;
  const panels = demands.map(lines => {
    const widths = lines.map(e => Math.ceil(measure(file, e)) + 2 * air);
    const space = (span - widths.reduce((a, b) => a + b, 0)) / (lines.length + 1);
    need(lines.length && space >= air);
    let x = space;
    return lines.map((e, i) => {
      const label = place(e, x, pad, widths[i], h);
      x = right(label) + space;
      return label;
    });
  });
  return { panels, tall: Math.ceil(h + 2 * pad) };
}

// Reserve every choice and tool before consulting focus. The carried
// badges and partner art stay on the card; the full mount lives here once.
function ordinaryReadings(file: LayoutFile, body: Part, faces: Offer[], span: number) {
  const h = Math.ceil(lineHeight(body, file)), pad = gold_w + picks.shade_pad_pt[1] * pt;
  const groups = faces.map(o => {
    need(o.rankWord && o.element && o.partner);
    const rows = [[o.rankWord, o.element, o.partner]];
    if (o.mount) rows.push([o.mount.stageWord, o.mount.gains], [o.mount.benefit]);
    return rows;
  });
  for (const id of tools.order) groups.push([[
    { key: 'menu.remap.' + id, vars: {} }, { key: 'run.card.help_' + id, vars: {} },
  ]]);
  const pitch = h + gap, tall = Math.ceil(Math.max(...groups.map(g => g.length)) * pitch - gap + 2 * pad);
  const panels = groups.map((rows, panel) => rows.flatMap((lines, j) => {
    const y = (tall - rows.length * pitch + gap) / 2 + j * pitch;
    function arrange(labels: El[]) {
      const widths = labels.map(e => Math.ceil(measure(file, e)) + 2 * air);
      const space = (span - widths.reduce((a, b) => a + b, 0)) / (labels.length + 1);
      need(space >= air);
      let x = space;
      return labels.map((e, i) => {
        const label = place(e, x, y, widths[i], h);
        need(linesTold(label, file, saidBy(label))?.length === 1);
        x = right(label) + space;
        return label;
      });
    }
    const labels = lines.map(l => word(body, l, 'small'));
    // Name the card on its first row only. Never trade a reading for the name.
    const item = faces[panel]?.card.item;
    if (j === 0 && item) {
      const { size, scales, line_height } = body;
      const owner = { name: 'detail owner', name_id: item, style: 'small', size, scales, line_height };
      try { return arrange([owner, ...labels]); }
      catch (e) { if (e !== miss) throw e; }
    }
    return arrange(labels);
  }));
  return { panels, tall };
}

// Only an explicit staged request can go back from an ordinary projection
// to its input. Each exact file owns its own detached layout, not the ride,
// a rendered page or a callback. Two current pictures may coexist.
type Origin = {
  raw: LayoutFile;
  owners: WeakSet<object>;
  cards: WeakSet<object>[];
  inputFrom: number;
  cost: number;
  xp: number;
};
const origins = new WeakMap<LayoutFile, Origin>();

// Compare the actual whole plain layout to a fresh ordinary fit. Only
// the explicit staged request pays for this; never read a replacement getter.
function matches(expected: unknown, actual: unknown): boolean {
  if (Object.is(expected, actual)) return true;
  if (!expected || !actual || typeof expected !== 'object' || typeof actual !== 'object'
      || Object.getPrototypeOf(expected) !== Object.getPrototypeOf(actual)) return false;
  const keys = Reflect.ownKeys(expected);
  return keys.length === Reflect.ownKeys(actual).length && keys.every(k => {
    const a = Object.getOwnPropertyDescriptor(expected, k), b = Object.getOwnPropertyDescriptor(actual, k);
    return !!a && !!b && 'value' in a && 'value' in b && matches(a.value, b.value);
  });
}

// Arming a tool leaves the fitted opening. The stock binder has already
// read the rank for any separate detail, but only retires duplicate New
// at reference size. On a smaller full PC block the same design bounds
// apply. Change only the line under the name, never the reading or pips.
function armedOpening(source: LayoutFile, file: LayoutFile, state: State, ui: RunUiFacts): LayoutFile | null {
  const hand = state.run.overlay, mode = ui.handMode;
  if ((mode !== 'hold' && mode !== 'banish') || source.shape !== 'computer' || source.elements === file.elements
      || ui.lesson?.device !== 'keys' || ui.controllerLost
      || ui.handMoment?.name !== 'rest' || ui.handOpen != null || state.run.pause || state.run.end || state.run.frozen
      || hand?.kind !== 'hand' || hand.op !== 1 || hand.cards.length !== 3
      || state.run.gateTick < hand.inputFrom || state.xp.handQueue.length) return null;
  // Banish binds a fresh hand below the panel at every text size.
  // Only the live new-card form owns that underlay, not a carried question.
  const ask = hand.banishAsk;
  if (ask === null) {
    if (source.screen_id !== HAND_STANDARD.id || source.text_scale !== 1.5) return null;
  } else if (source.screen_id !== 'banish_confirm' || mode !== 'banish' || !Number.isInteger(ask)
      || !hand.cards[ask]?.isNew || !hand.cards[ask]?.item) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live || source.text_scale !== live.textPct / 100 || live.window.touch || live.window.deviceScale !== 1
      || !fullComputerBlock(live.layout) || live.layout.scale >= 1) return null;
  const moment = ask === null ? 'hand_pick_' + mode : formMoment(source.screen_id, 'banish_new', source.shape, live.textPct);
  if (source !== loadedLayout(source.screen_id, moment, source.shape, live.textPct)) return null;
  const end = ask === null ? file.elements.length : file.elements.findIndex(e => e.dim === 'panel');
  if (end <= 0) return null;
  const rows = handCards(file.elements.slice(0, end));
  if (rows.length !== hand.cards.length) return null;
  const elements = file.elements.slice();
  for (const [i, row] of rows.entries()) {
    const card = hand.cards[i], at = elements.indexOf(row);
    if (!card?.item || !card.isNew || card.held || card.item === state.meta.start.loan
        || row.name !== 'card ' + card.item || at < 0 || !visible(row) || !row.box || !row.children || row.clip || row.pin) continue;
    const tags = row.children.filter(e => visible(e) && e.text_key === 'run.card.badge_new');
    const lines = row.children.filter(e => visible(e) && e.text_key === 'run.card.rank_new' && RANK_WORDS.test(e.name));
    const tag = tags[0], line = lines[0];
    if (tags.length !== 1 || !tag?.box || tag.icon || tag.clip || tag.pin || tag.text !== undefined
        || (tag.part !== 'pill.dark.plain' && tag.part !== 'ribbon.card')
        || lines.length !== 1 || !line || line.text !== undefined || line.children || line.control || line.part || line.icon
        || saidBy(tag) !== saidBy(line)) continue;
    const [x, y, w, h] = tag.box, span = wordWidth(tag, source);
    if (!(span && span > 0 && span <= w && y < 0 && y + h > 0 && row.box[0] + x >= 0
        && row.box[0] + x + w <= width && row.box[1] + y >= 0 && row.box[1] + y + h <= height)) continue;
    elements[at] = { ...row, children: row.children.map(k => k === line ? { ...k, hidden: true } : k) };
  }
  return elements.some((e, i) => e !== file.elements[i]) ? { ...file, elements } : null;
}

// TOOLS is owed independently of FIRST, whether or not the first hand
// earned its own word. The due key and actual submission remain decisive.
export function ordinaryGuild(source: LayoutFile, carried: LayoutFile, state: State, ui: RunUiFacts, secondPad = false): LayoutFile | null {
  const hand = state.run.overlay;
  if (hand?.kind === 'hand' && hand.handNo === FIRST) return armedOpening(source, carried, state, ui);
  if (source.shape !== 'computer' || source.text_scale !== 1.5 || source.screen_id !== HAND_STANDARD.id
      || hand?.kind !== 'hand' || hand.handNo !== FIRST + 1 || hand.op !== 1 || ui.handMoment?.name !== 'rest'
      || !ui.lesson || !ui.lessonsSeen || ui.lessonsSeen.includes(CARD_TOOLS)) return null;
  const room = LiveLesson.geometry(ui.lesson, state);
  if (!room || room.textPct !== 150 || (room.layout.scale !== 1 && room.window.touch) ||
      source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, source.shape, room.textPct)) return null;
  const lesson = loadedLayout('teach_captions', HAND_MOMENTS.second, source.shape, room.textPct);
  try {
    const file = fit({ [ordinary]: true, source, carried, state, ui, lesson, layout: room.layout });
    if (secondPad && hand.level === 3 && !ui.handDetail && ui.lesson.device === 'controller'
        && ui.lessonsSeen.includes(FIRST_CARD)) {
      const live = LiveLesson.geometry(ui.lesson, state, ui);
      if (live?.heldXbox && live.layout === room.layout && live.textPct === 150 && live.bayButtons)
        heldLegends(file, live.bayButtons);
    }
    if (lesson && ui.lesson.device === 'keys' && ui.lessonsSeen.includes(FIRST_CARD)) {
      const owners = new WeakSet<object>([source, state, ui, ui.lesson, ui.handMoment, hand, hand.cards, room.layout, lesson]);
      origins.set(file, { raw: structuredClone(carried), owners, cards: hand.cards.map(c => new WeakSet<object>([c])),
        inputFrom: hand.inputFrom, cost: hand.cost, xp: state.xp.current });
    }
    return file;
  }
  catch (e) {
    if (e === miss) return null;
    throw e;
  }
}

// The small deal keeps the stock targets and moving rows. Include dark
// siblings in the proof so the quick slots never change places mid-fade.
export function padLegends(file: LayoutFile, buttons: BayButtons) {
  const elements = file.elements.map(e => e.kind === 'tool' || e.role === 'row'
    ? { ...e, children: e.children?.slice() } : e);
  const copy = { ...file, elements };
  const rows = elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  return heldLegends(copy, buttons, rows) ? copy : null;
}

// Only detached hosts. Keep the existing targets, detail marks and
// lesson plate even when a legend cannot be proved.
function heldLegends(file: LayoutFile, buttons: BayButtons, cards = handCards(file.elements)) {
  try {
    need(cards.length === 3);
    const digits = cards.map((card, i) => {
      need(buttons['quick_pick_' + (i + 1)] === null);
      return child(card, k => k.name.startsWith('key cap '));
    });
    const hosts = file.elements.filter(e => e.kind === 'tool').map(part);
    need(hosts.length === tools.order.length);
    const caps = hosts.map((host, i) => {
      const id = tools.order[i], button = buttons[id];
      need(host.name === 'tool ' + id && host.children?.length === 4 && button
        && (button.part === 'cap.round' || button.part === 'cap.bumper') && COMMITTED.parts[button.part]);
      const [rim, icon, , key] = host.children.map(part);
      need(key.part?.startsWith('key.') && key.name.startsWith(host.name + ' cap '));
      // Balcony's cap metrics, centred on the already translated rim.
      const { text, part: art } = button;
      const el: El = { name: host.name + ' cap ' + text, text, part: art, style: 'small_bold',
        size: tools.figure_pt * pt, scales: false };
      const advance = measure(file, el), ink = wordInk(text, sizeAt(el, file), styles.styles.small_bold.weight);
      const h = (tools.cap_overlap_pt + tools.cap_drop_pt) * pt;
      const w = art === 'cap.round' ? h : Math.max(h, Math.ceil(advance + 2 * tools.cap_overlap_pt * pt));
      const top = bottom(rim) - tools.cap_overlap_pt * pt;
      need(ink && ink.caps <= h && advance + 2 * Math.max(0, -ink.left, -ink.right) <= w
        && w <= rim.box[2] && bottom(icon) <= top);
      const cap = place(el, rim.box[0] + (rim.box[2] - w) / 2, top, w, h);
      need(cap.box[0] >= 0 && top >= 0 && right(cap) <= host.box[2] && bottom(cap) <= host.box[3]);
      return cap;
    });
    need(caps.filter(c => c.part === 'cap.round').length === 2);
    cards.forEach((card, i) => { card.children = card.children!.filter(k => k !== digits[i]); });
    hosts.forEach((host, i) => { host.children![3] = caps[i]; });
    return true;
  } catch (e) {
    if (e !== miss) throw e;
    return false;
  }
}

function fit(f: Table, carried = f.carried, keyboard?: WindowSpec) {
  const h = f.state.run.overlay, frame = f.ui.handMoment;
  need(h?.kind === 'hand' && f.state.run.gateTick >= h.inputFrom
    && frame?.name === 'rest' && frame.before === null && frame.chosen === null && frame.parts.swap === null
    && frame.parts.roll === 1 && frame.parts.tools === 1 && frame.stage.centre === 0 && frame.stage.words?.light === 1
    && frame.parts.cards.length === h.cards.length && frame.parts.cards.every(c => c.rise === 1 && c.light === 1 && !c.fall && c.pulse === null));
  return arrange(f, carried, keyboard);
}

// This is an ordinary reading, not a staged landing. No origin is issued.
export function guildReturnRest(source: LayoutFile, carried: LayoutFile, state: State, ui: RunUiFacts, layout: WindowLayout) {
  if (ui.lesson?.device !== 'keys' || !ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS)
      || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'computer', 150)) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (live?.textPct !== 150 || live.layout !== layout || !densePickBlock(layout, live.window)) return null;
  const lesson = loadedLayout('teach_captions', HAND_MOMENTS.second, 'computer', 150);
  try {
    return fit({ [ordinary]: true, source, carried, state, ui, layout, lesson }, carried, live.window);
  } catch (e) {
    if (e !== miss) throw e;
    return null;
  }
}

// Measure only the moving layer. The actual rest and its receipts still
// require fit above. Never lend an origin, lesson plate or HUD to motion.
export function guildMotionLayer(source: LayoutFile, carried: LayoutFile, state: State, ui: RunUiFacts, layout: WindowLayout) {
  const frame = ui.handMoment;
  if (ui.lesson?.device !== 'keys' || ui.handDetail || ui.handFocus || ui.handOpen != null
      || !ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS)
      || !(frame?.name === 'entrance' || (frame?.name === 'choice' && frame.by === 'pick'))
      || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'computer', 150)) return null;
  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (live?.textPct !== 150 || live.layout !== layout || !fullPickBlock(layout, live.window)) return null;
  const lesson = loadedLayout('teach_captions', HAND_MOMENTS.second, 'computer', 150);
  try {
    const { elements } = arrange({ [ordinary]: true, source, carried, state, ui, layout, lesson }, carried, live.window);
    const start = elements.findIndex(e => e.name === 'head plate');
    if (start <= 0 || elements.at(-1)?.part !== 'plate.lesson') return null;
    return elements.slice(start, -1);
  } catch (e) {
    if (e !== miss) throw e;
    return null;
  }
}

function arrange(f: Table, carried: LayoutFile, keyboard?: WindowSpec) {
  const { state, ui, source, lesson, layout } = f;
  const h = state.run.overlay, due = firstHandLesson(state, ui);
  const screen = runScreen(state, ui);
  need((ordinary in f || f.current(f)) && h?.kind === 'hand' && h.handNo === FIRST + 1 && h.op === 1 && h.cards.length === 3
    && h.banishAsk === null && !state.run.end && !state.run.pause && !state.run.frozen
    && state.xp.handsShown === h.handNo && state.xp.level === h.level && !state.xp.handQueue.length
    && ui.handMode === 'pick' && !ui.controllerLost && ui.handOpen == null && (ordinary in f || ui.lesson?.device === 'keys')
    && (!ui.handChain || (ui.handChain.from === 1 && ui.handChain.to === 1))
    && (ordinary in f || (same(ui.toolKeys, f.bindings.keyboard) && ui.lessonsSeen?.includes(FIRST_CARD)))
    && due?.moment === HAND_MOMENTS.second && same(due.keys, [CARD_TOOLS])
    && screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    // Face shares the ordinary keys vocabulary. A scaled ordinary draw
    // cannot authorize a staged keyboard landing or a controller reading.
    && (fullComputerBlock(layout) || (keyboard && densePickBlock(layout, keyboard)))
    && (layout.scale === 1 || (ordinary in f && ui.lesson?.device === 'keys'))
    && source.elements !== carried.elements && !platesOf(carried.elements).length
    && [source, carried].every(file => file.screen_id === screen.id && file.screen.endsWith(', ' + screen.moment))
    && lesson && lesson.screen_id === 'teach_captions' && lesson.screen.endsWith(', ' + due.moment)
    && [source, carried, lesson].every(file => file.shape === layout.family && file.text_scale === textScales().at(-1)
      && !('lessonLane' in file)));
  const owned = single(platesOf(lesson.elements)), plate = part(owned.plate), line = part(single(owned.lines));
  need(lesson.elements.includes(plate) && visible(plate) && plate.role === 'read' && plate.children?.length === 3
    && plate.children.includes(line) && plate.children.every(k => visible(k) && !k.children && !k.role && !k.control && !k.icon)
    && line.text_key === CARD_TOOLS && line.text === undefined && line.depth === undefined && line.scales && !line.pad
    && line.style === 'small_bold' && line.box[1] >= 0 && bottom(line) <= plate.box[3]
    && measure(lesson, line) <= line.box[2] && lineHeight(line, lesson) <= line.box[3]
    && Math.min(line.box[0], plate.box[2] - right(line)) >= kitInset(plate, lesson)
    && plate.box[0] === width - right(plate) && bottom(plate) + gap <= height);
  const studs = plate.children.filter(k => k.part === 'plate.lesson.stud').map(part);
  need(studs.length === 2 && right(studs[0]) + gap <= line.box[0] && right(line) + gap <= studs[1].box[0]);
  const file = structuredClone(carried), list = file.elements;
  const start = list.findIndex(e => e.name === 'title banner plate');
  need(start > 0);
  const hud = list.slice(0, start), xp = part(single(hud.filter(e => e.name === 'experience bar')));
  const slots = hud.filter(e => /^(weapon|relic) slot \d+$/.test(e.name) && visible(e)).map(part);
  need(slots.length && slots.length === source.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).length);
  const title = part(single(handHeading(list))), pad = picks.plate_pad_pt[1] * pt;
  const ink = wordInk(saidBy(title), sizeAt(title, file), styles.styles.title.weight);
  need(ink && title.style === 'title' && title.depth === HAND_DEPTHS.words && measure(file, title) <= title.box[2]);
  const heading = move(title, (width - title.box[2]) / 2, bottom(xp) + gap + pad);
  const margin = heading.box[1] + (heading.box[3] - ink.caps) / 2;
  const side = picks.plate_pad_pt[0] * pt;
  const shade = place({ name: 'head plate', fill: picks.plate_fill, radius: picks.plate_radius_pt * pt },
    heading.box[0] - side, heading.box[1] - pad, heading.box[2] + side * 2, heading.box[3] + pad * 2);
  const find = (name: string) => part(single(hud.filter(e => e.name === name && visible(e))));
  need(right(find('health bar')) + gap <= shade.box[0] && right(shade) + gap <= find('gold plate').box[0]);
  const rows = handCards(list).map(part), templates = handCards(source.elements).map(part);
  const faces = captureHandFaces(state);
  need(rows.length === h.cards.length && faces.length === rows.length && templates.length === rows.length
    && rows.every((r, i) => list.includes(r) && same(r.box, templates[i].box) && r.part === templates[i].part
      && (!i || right(rows[i - 1]) + ring * 2 + gap <= r.box[0])));
  const left = rows[0].box[0], span = right(rows.at(-1)!) - left;
  need(left >= ring && left + span + ring <= width);
  const body = child(templates[0], k => k.name.endsWith(' stat 1'));
  const choices = rows.map((r, i) => choice(f, r, faces[i], i, body));
  const read = (ordinary in f ? ordinaryReadings : readings)(file, body, faces, span);
  const bar = controls(f, file, plate, margin, left);
  const level = part(single(hud.filter(e => e.name === 'level')));
  const counter = part(single(list.filter(e => e.name === 'title banner counter')));
  need(counter.part === 'pill.dark' && counter.hidden && level.vars?.run_level === state.xp.level);
  const value = word(level, { key: level.text_key!, vars: { run_level: state.xp.level } });
  const high = counter.box[3], wide = Math.max(counter.box[2], Math.ceil(measure(file, value) + 2 * high));
  const base = place({ name: 'head pill', part: counter.part, children: [place(value, high / 2, 0, wide - high, high)] },
    (width - wide) / 2, 0, wide, high);
  const tall = Math.max(...choices.map(c => c.need)), rise = choices[0].rise;
  need(choices.every(c => c.rise === rise && c.tag === -rise));
  // Solve the two inner gaps against the painted pill foot and count
  // tops. The anchored lesson is a separate ceiling, never a shift.
  const stack = rise + tall + ring + gap + read.tall;
  const pillEdge = paint(base).foot;
  const tag = Math.max(Math.ceil(Math.max(...slots.map(e => paint(e).foot)) + gap),
    (bottom(shade) + gap + pillEdge + bar.top - stack) / 2);
  const space = bar.top - tag - stack;
  const pill = move(base, base.box[0], tag - space - pillEdge);
  // At the measured PC150 pitch the deepest letter can reach four rows
  // into the diamonds. Use the same two baselines across the whole deal.
  // Move only detached children, never the anchors that priced this stack.
  if (ordinary in f && choices.every(({ title, marks, high }) =>
    high === 43 && sizeAt(title, file) === 57 && title.box[3] === 57 && marks.box[3] === 30
    && marks.children?.every(k => k.box?.[1] === 0 && k.box[3] === 30))) {
    const weight = styles.styles.ink_name.weight;
    const caps = capsOf(57, weight);
    if (caps !== null && choices.some(({ title, marks }) => {
      const tail = tailOf(saidBy(title), 57, weight);
      const base = Math.round(tag + rise + title.box[1] + (title.box[3] + caps) / 2);
      const first = Math.floor(tag + rise + marks.box[1]);
      return tail !== null && first - tailRow(base, tail) - 1 < 2;
    })) {
      for (const { title, marks } of choices) {
        title.box[1] -= 4;
        marks.box[1] += 2;
      }
    }
  }
  const cards = choices.map(({ row }) => place(row, row.box[0], tag + rise, row.box[2], tall));
  const stripY = bottom(cards[0]) + ring + gap;
  need(space >= ring + gap && stripY + read.tall + gap <= plate.box[1]
    && pill.box[1] >= bottom(shade) && right(pill) + gap <= find('Pause').box[0]);
  const demand = ui.handDetail ?? ui.handFocus;
  const details: El[] = [];
  if (demand) {
    const i = 'card' in demand ? demand.card : bar.buttons.findIndex(b => b.name === demand.tool);
    const target = 'card' in demand ? cards[i] : bar.buttons[i];
    need(target && Number.isInteger(i));
    const mark = place({ name: 'detail of ' + target.name, fill: styles.focus_ring.gold },
      target.box[0] - left, 'card' in demand ? 0 : read.tall - gold_w, target.box[2], gold_w);
    need(mark.box[0] >= 0 && right(mark) <= span);
    details.push(place({ name: 'detail strip', role: 'read', fill: picks.plate_fill,
      children: [mark, ...read.panels['card' in demand ? i : i + cards.length]] }, left, stripY, span, read.tall));
  }
  const drop = handWordsDrop([...hud, heading], heading, capsOf);
  const depth = (name: string, box?: number[]): El => ({ name, depth: name, box });
  file.elements = [...hud, shade, depth(HAND_DEPTHS.rest, [...heading.box]),
    depth(HAND_DEPTHS.strike, move(heading, heading.box[0], heading.box[1] - drop).box),
    depth(HAND_DEPTHS.behindWords), heading, depth(HAND_DEPTHS.overWords), pill, ...cards,
    depth(HAND_DEPTHS.behindPip), ...bar.buttons, ...details];
  need(single(handLessonPlates(due, file, lesson)).plate === plate && (ordinary in f || f.current(f)));
  file.elements.push(structuredClone(plate));
  return file;
}

/** Before key/prepareHand. Null means keep the independent original;
 * the page owner alone can decide to defer an interrupted re-layout. */
export function guildHand(f: Request): LayoutFile | null {
  try {
    const { state, ui, source, layout, lesson, carried } = f;
    const origin = origins.get(carried);
    if (!origin) return fit(f);
    const hand = state.run.overlay;
    need(f.current(f) && hand?.kind === 'hand' && ui.lesson && ui.handMoment && lesson);
    const held = () => {
      if (f.carried !== carried || f.state !== state || f.ui !== ui || f.source !== source || f.layout !== layout
          || f.lesson !== lesson || state.run.overlay !== hand || !ui.lesson || !ui.handMoment) return false;
      const room = LiveLesson.geometry(ui.lesson, state);
      return room?.layout === layout && room.textPct === 150
        && [source, state, ui, ui.lesson, ui.handMoment, hand, hand.cards, layout, lesson].every(k => origin.owners.has(k))
        && hand.inputFrom === origin.inputFrom && hand.cost === origin.cost && state.xp.current === origin.xp
        && hand.cards.length === origin.cards.length && hand.cards.every((card, i) => origin.cards[i].has(card))
        && loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, source.shape, room.textPct) === source
        && loadedLayout('teach_captions', HAND_MOMENTS.second, source.shape, room.textPct) === lesson;
    };
    need(held());
    const fresh = fit({ [ordinary]: true, source, carried: origin.raw, state, ui, lesson, layout });
    need(matches(fresh, carried));
    // Keep the original request for both current checks and use the
    // unprojected carrier for all staged guards. Never register the result.
    const staged = fit(f, origin.raw);
    need(held() && matches(fresh, carried));
    return staged;
  }
  catch (e) {
    if (e === miss) return null;
    throw e;
  }
}
