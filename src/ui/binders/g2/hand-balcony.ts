// 037, 038, H6. A stationary keyboard or paired controller hand, not a route or a credit receipt.
// The held PC forms lend their typography, semantic bindings and cut pieces,
// not a set of Y coordinates to translate. Nothing here opens or loads a form.
import type { HandFrame } from '../../../app/hand-submit';
import type { LiftChoice } from '../../../app/lift-choice';
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../../sim/cards/index';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import { bound } from '../../bound';
import type { Line } from '../../card-lines';
import { compose, type Composed, type ComposeOptions } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { itemOf } from '../../item-art';
import { COMMITTED, clearOf, frameIn, lay } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as El, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, saidBy, wordWidth } from '../../own-words';
import { LiveLesson, type BayButtons, type RunUiFacts } from '../../run-moments';
import { inkAir, kitInset } from '../../sheet-inset';
import { capsOf, hangOf, paintedClear, stemRows, TAIL_CLEAR_PX, tailRow, wordInk } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { fullComputerBlock, referenceSize, textScales, unitsPerPt, type WindowLayout } from '../../window-rule';
import { firstHandLesson, handRoom, handRoomPct } from '../first-hand-lesson';
import { handCards, handHeading, handWordsDrop } from '../hand-parts';
import type { Bindings, Keys } from '../remap_keys';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';
import { captureHandFaces } from './hand-face';

type Tool = keyof ToolTold;
type Offer = ReturnType<typeof captureHandFaces>[number];
type Boxed = El & { box: number[] };
interface Frame {
  screen: { id: string; moment: string | null };
  source: LayoutFile | null;
  carried: LayoutFile | null;
  first: LayoutFile | null;
  second: LayoutFile | null;
  base: LayoutFile | null;
  sibling: (moment: string) => LayoutFile | null;
  view?: unknown;
  flashing?: string;
  state: State | null;
  ui: RunUiFacts;
  layout: WindowLayout;
  bindings: Bindings;
  ownKeys: () => Keys;
  capCode: (cap: string) => string | null;
  owner: 'keys' | 'pad' | 'pointer';
  ring: string | null;
  pressed: boolean;
  clear: boolean;
  // The caller owns frame freshness, including pointer capture, window,
  // interruptions, deal and held forms. Never supply a previous answer.
  current: (request: Frame) => boolean;
}

// The ordinary opening has neither input authority nor a selected card.
// Its caller supplies the binder's own fresh body, never a prior page.
const ordinary = Symbol();
type Opening = Pick<Frame, 'screen' | 'source' | 'carried' | 'first' | 'second' | 'base' | 'sibling'
  | 'state' | 'ui' | 'layout'>;
type Cut = Frame | (Opening & { [ordinary]: true; owner: 'pad'; ring: null });
type Finish = (f: Frame, file: LayoutFile) => LayoutFile | null;

const pt = unitsPerPt('computer');
const { width: across, height: high } = referenceSize('computer');
const { picks, tools, rule } = inputs;
const gap = rule.rows_clear_pt * pt;
const { offset, gold_w, dark_w } = styles.focus_ring;
const ring = offset + gold_w + dark_w;
const pad = picks.plate_pad_pt[1] * pt;
const air = picks.tag_gap_pt * pt;
const unavailable = Symbol('unmeasured hand');
function check(ok: unknown): asserts ok {
  if (!ok) throw unavailable;
}
function one<T>(items: T[]): T {
  check(items.length === 1);
  return items[0];
}
function boxed(e: El | undefined): Boxed {
  check(e && e.box?.length === 4 && e.box.every(Number.isFinite) && e.box[2] > 0 && e.box[3] > 0);
  return e as Boxed;
}
const width = (e: Boxed) => e.box[2];
const height = (e: Boxed) => e.box[3];
const end = (e: Boxed) => e.box[0] + width(e);
const foot = (e: Boxed) => e.box[1] + height(e);
const show = (e: El) => !e.hidden && (e.opacity ?? 1) > 0;
const placed = (e: El, x: number, y: number, w: number, h: number): Boxed => boxed({ ...e, box: [x, y, w, h] });
const move = (e: Boxed, x: number, y: number) => placed(e, x, y, width(e), height(e));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const mark = (depth: string, box?: number[]): El => ({ name: depth, depth, box });
const type = ({ style, size, scales, line_height }: El) => ({ style, size, scales, line_height });
const word = (pattern: El, l: Line): El => ({ ...type(pattern), name: l.key, text_key: l.key, vars: { ...l.vars } });
const child = (row: El, match: (k: El) => boolean) => boxed(one((row.children ?? []).filter(k => show(k) && match(k))));

function measure(file: LayoutFile, el: El, text = saidBy(el)) {
  const n = wordWidth(el, file, text);
  check(text && !text.startsWith('[') && n !== null && n > 0 && Number.isFinite(n)
    && sizeAt(el, file) >= inputs.floors.text_pt * pt);
  return n;
}

// Only the game's breaker. Reject a long unbreakable word, do not let the
// painter make it fit by reducing the displayed size.
function prose(file: LayoutFile, pattern: El, room: number) {
  const line = sizeAt(pattern, file) * (pattern.line_height ?? LINE_HEIGHT);
  const el = placed(pattern, 0, 0, room, line);
  const lines = linesTold(el, file, saidBy(el));
  check(lines?.length && lines.every(l => measure(file, el, l) <= room));
  el.lines = lines.length;
  el.box[3] = Math.ceil(line * el.lines);
  check(same(linesTold(el, file, saidBy(el)), lines));
  return el;
}

// plate clear_from is a text inset. A sliced part without it (notably
// Skip's wide badge) still has measured paint; use the actual end cuts.
function paint(e: Boxed) {
  check(e.part);
  const [x, y, width, height] = e.box;
  const rect = { x, y, width, height }, piece = { part: e.part, state: e.state, pt };
  const draw = lay(COMMITTED, piece, rect);
  check(draw.kind === 'whole' || draw.kind === 'slices');
  const raw = clearOf(COMMITTED, piece, rect) ?? (draw.kind === 'slices'
    ? { kind: 'plate' as const, left: draw.cut.left * draw.scale, right: draw.cut.right * draw.scale } : null);
  const trim = paintedClear(draw, rect, raw)?.paint;
  check(trim);
  return { top: y + trim.top, bottom: y + height - trim.foot };
}

function label(f: Frame, action: string, el: Boxed) {
  const slots = f.bindings.keyboard?.[action] ?? f.ownKeys()[action];
  const first = slots?.find(k => k !== null);
  check(first && first === el.text && f.capCode(first) && el.style === 'small_bold'
    && el.part === (first.length === 1 ? 'key.square' : 'key.wide'));
  return first;
}

// A null quick slot means no visible mark. The core resolves defaults,
// remaps, aliases and physical places before lending the four kit pieces.
function buttonsOf(f: Cut, state: State) {
  const { ui, layout, source, first, second, base } = f;
  check(ui.lesson?.device === 'controller' && layout.family === 'computer');
  const room = LiveLesson.geometry(ui.lesson, state, ui);
  check(room?.layout === layout && room.textPct === 150 && room.bayButtons
    && source === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, layout.family, room.textPct)
    && f.sibling(HAND_STANDARD.moment) === source
    && first === loadedLayout('teach_captions', HAND_MOMENTS.first, layout.family, room.textPct)
    && second === loadedLayout('teach_captions', HAND_MOMENTS.second, layout.family, room.textPct)
    && base === loadedLayout('teach_captions', HAND_MOMENTS.first, layout.family, handRoomPct()));
  const buttons = room.bayButtons;
  const hand = state.run.overlay;
  check(hand?.kind === 'hand' && hand.cards.every((_, i) => buttons['quick_pick_' + (i + 1)] === null));
  const parts = tools.order.map(id => buttons[id]?.part);
  check(parts.filter(p => p === 'cap.round').length === 2 && parts.filter(p => p === 'cap.bumper').length === 2);
  if (!(ordinary in f)) {
    check(f.bindings.prompts && Object.entries(buttons).every(([id, cap]) => {
      const slots = f.bindings.controller?.[id];
      return slots === undefined || same(slots, [cap?.text ?? null]);
    }));
  }
  return buttons;
}

function padLegend(file: LayoutFile, id: Tool, buttons: BayButtons, rim: Boxed, icon: Boxed) {
  const button = buttons[id];
  check(button && (button.part === 'cap.round' || button.part === 'cap.bumper') && COMMITTED.parts[button.part]);
  const { text, part } = button;
  const el: El = { name: 'tool ' + id + ' cap ' + text, text, part, style: 'small_bold',
    size: tools.figure_pt * pt, scales: false };
  const advance = measure(file, el), ink = wordInk(text, sizeAt(el, file), styles.styles.small_bold.weight);
  const h = (tools.cap_overlap_pt + tools.cap_drop_pt) * pt;
  const w = part === 'cap.round' ? h : Math.max(h, Math.ceil(advance + 2 * tools.cap_overlap_pt * pt));
  const top = foot(rim) - tools.cap_overlap_pt * pt;
  check(ink && ink.caps <= h && advance + 2 * Math.max(0, -ink.left, -ink.right) <= w
    && w <= width(rim) && foot(icon) <= top);
  return placed(el, (width(rim) - w) / 2, top, w, h);
}

// Enclose every off-axis count, icon, cap and XP plate in its target.
// Preserve rim centres on the normal pitch; charge a longer key to pitch
// before asking for the remaining width beside the entire group.
function dial(f: Cut, file: LayoutFile, state: State, margin: number, padButtons: BayButtons | null) {
  const hand = state.run.overlay;
  check(hand?.kind === 'hand');
  const facts = toolTold(state, hand);
  const row = tools.rows.computer, diameter = row.tool_pt * pt;
  const hosts = file.elements.filter(e => e.kind === 'tool');
  check(hosts.length === tools.order.length);
  const columns = (tools.order as Tool[]).map((id, i) => {
    const host = boxed(hosts[i]);
    check(facts[id] === 'ready' && host.name === 'tool ' + id && host.role === 'secondary'
      && show(host) && !host.off && host.children?.length === 4);
    const [rim, icon, badge, cap] = host.children.map(boxed);
    check(width(rim) === diameter && height(rim) === diameter && rim.part?.startsWith('button.round.')
      && icon.icon && host.children.every(k => show(k) || (!!padButtons && k === cap))
      && !host.children.some(k => k.children));
    if (id === 'skip') {
      check(badge.part === 'badge.count.wide' && badge.text_key === 'run.card.tool_skip_xp'
        && badge.vars?.xp === Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share'))));
    } else check(badge.part === 'badge.count' && badge.text === String(state.charges[id]));
    check(measure(file, badge) + gap * 2 <= width(badge));
    let placedKey: Boxed;
    if (f.owner === 'pad') {
      check(padButtons && cap.part?.startsWith('key.') && cap.name.startsWith(host.name + ' cap '));
      placedKey = padLegend(file, id, padButtons, rim, icon);
    } else {
      const legend = label(f, id, cap);
      const w = measure(file, cap);
      const keyWidth = legend.length > 1 ? Math.ceil(w + 2 * tools.cap_overlap_pt * pt) : height(cap);
      check(keyWidth >= w);
      placedKey = placed(cap, (diameter - keyWidth) / 2, cap.box[1], keyWidth, height(cap));
    }
    const pieces = [rim, icon, badge, placedKey];
    const radius = Math.ceil(Math.max(...pieces.map(p => Math.max(diameter / 2 - p.box[0], end(p) - diameter / 2))));
    const kids = pieces.map(p => move(p, p.box[0] + radius - diameter / 2, p.box[1]));
    check(kids.every(k => k.box[1] >= 0));
    return { host, kids, radius, top: paint(badge).top, bottom: paint(placedKey).bottom };
  });
  const pitch = Math.max(diameter + row.tool_gap_pt * pt, ...columns.slice(1).map((c, i) =>
    c.radius + columns[i].radius + 2 * ring + gap));
  const y = high - margin - Math.max(...columns.map(c => c.bottom));
  const buttons = columns.map(({ host, kids, radius }, i) => {
    const x = (across - (columns.length - 1) * pitch) / 2 + i * pitch;
    const button = placed({ ...host, children: kids }, x - radius, y, 2 * radius, Math.max(...kids.map(foot)));
    check(foot(button) + ring <= high && button.box[0] >= ring && end(button) + ring <= across);
    return button;
  });
  return { buttons, top: y + Math.min(...columns.map(c => c.top)), y };
}

// One horizontal header: large art in its own well, kind then EVO and
// quick key, full name, then rank. All three printed sizes come from the
// undressed form, never the carried binder's emergency smaller type.
function face(f: Cut, file: LayoutFile, row: Boxed, face: Offer, index: number, body: El) {
  const item = face.card.item;
  check(item && face.card.isNew && !face.card.held && face.card.rank === 1 && face.partners.length === 1
    && row.name === 'card ' + item && !row.off && show(row) && row.part && !row.children?.some(k => k.clip));
  const edge = frameIn(COMMITTED, row.part, row.slice_pt);
  check(edge);
  const well = child(row, k => k.part === 'well.art');
  const art = child(row, k => !!k.picture && itemOf(k.picture) === item);
  const partner = child(row, k => !!k.picture && itemOf(k.picture) === face.partners[0]);
  const number = f.owner === 'pad' ? null : child(row, k => k.name.startsWith('key cap '));
  if (number && f.owner !== 'pad') {
    label(f, 'quick_pick_' + (index + 1), number);
    check(measure(file, number) <= width(number));
  }
  const rank = child(row, k => k.name.endsWith(' rank'));
  check(rank.children?.length === settingNumber('rank_cap') && rank.children.every(k => k.part === 'pips' && show(k)));
  const pips = rank.children.map((p, j) => ({ ...p, state: j ? 'diamond empty' : 'star filled' }));
  check(pips[0].depth === HAND_DEPTHS.pip);
  const kind = child(row, k => k.text_key === face.kindKey);
  const tags = face.badges.map(key => child(row, k => k.text_key === key && k.name.startsWith('badge ')));
  check(tags.length && tags.every(k => k.part === 'pill.dark.plain' && height(k) === height(tags[0])));
  const name = child(row, k => k.name.endsWith(' name'));
  const title = { ...type(name), name: item + ' name', name_id: item, lines: 1 };
  const evo = { ...type(kind), name: item + ' EVO', style: body.style, text_key: 'run.card.partner_evo' };
  const w = width(row), inset = Math.max(well.box[0], edge.band + gap);
  const inner = w - inset * 2;
  const labelWidth = Math.ceil(measure(file, evo) + air);
  const tagsWidth = tags.reduce((v, k) => v + width(k) + air, -air);
  check(tagsWidth <= inner && height(well) >= inputs.well.min_pt * pt);
  const rise = height(tags[0]) / 2;
  let x = (w - tagsWidth) / 2;
  const badges = tags.map(k => {
    const result = move(k, x, -rise);
    x = end(result) + air;
    return result;
  });
  const first = rise + gap;
  const left = inset + width(well) + air, room = w - inset - left;
  const h = Math.max(number ? height(number) : 0, height(partner), height(kind));
  const need = width(kind) + (number ? width(number) + gap : 0) + labelWidth + width(partner) + 2 * gap;
  check(room >= need && room >= measure(file, title) && room >= width(rank));
  const header = h + gap + height(name) + gap + height(rank);
  const top = first + (header - height(well)) / 2;
  check(top >= first);
  const capLeft = w - inset - (number ? width(number) : 0);
  const iconLeft = left + width(kind) + (room - need) / 2 + gap;
  const kids: El[] = [...badges,
    move(kind, left, first + (h - height(kind)) / 2),
    move(well, inset, top),
    move(art, inset + art.box[0] - well.box[0], top + art.box[1] - well.box[1]),
    move(partner, iconLeft, first + (h - height(partner)) / 2),
    placed(evo, iconLeft + width(partner) + gap, first, labelWidth, h),
    ...(number ? [move(number, capLeft, first + (h - height(number)) / 2)] : []),
    placed(title, left, first + h + gap, room, height(name)),
    move({ ...rank, children: pips }, left + (room - width(rank)) / 2, first + header - height(rank)),
  ];
  const lines = [face.effect, ...(face.mount ? [face.mount.gains, face.mount.benefit] : [])];
  let y = first + header;
  for (const l of lines) {
    const block = prose(file, word(body, l), inner);
    kids.push(move(block, inset, y + gap));
    y += gap + height(block);
  }
  const tail = edge.band + inputs.foot.clear_pt * pt + gap;
  return { row: { ...row, children: kids }, rise, need: Math.ceil(y + tail), tag: paint(badges[0]).top };
}

// Price every possible reading, not just the one currently in focus. No
// fourth card and no second copy of the description, gain or benefit.
function readings(file: LayoutFile, faces: Offer[], body: El, left: number, span: number) {
  const words = faces.map(o => [o.rankWord, o.element, ...o.body.slice(1), o.mount?.stageWord, o.partner]
    .flatMap(l => l ? [word(body, l)] : []));
  for (const id of tools.order) words.push([word(body, { key: 'run.card.help_' + id, vars: {} })]);
  const h = Math.ceil(sizeAt(body, file) * (body.line_height ?? LINE_HEIGHT));
  const panels = words.map(lines => {
    const labels = lines.map(l => ({ ...l, style: 'small', lines: 1 }));
    const widths = labels.map(l => Math.ceil(measure(file, l)) + 2 * air);
    const spacing = (span - widths.reduce((a, b) => a + b, 0)) / (labels.length + 1);
    check(labels.length && spacing >= air);
    let x = spacing;
    return labels.map((l, i) => {
      const e = placed(l, x, pad + gold_w, widths[i], h);
      x = end(e) + spacing;
      return e;
    });
  });
  const tall = Math.ceil(h + 2 * (pad + gold_w));
  function detail(y: number, index: number, target: Boxed) {
    const card = index < faces.length;
    const rail = placed({ name: 'detail strip', role: 'read', fill: picks.plate_fill }, left, y, span, tall);
    // The focused edge continues in the same gold, aligned exactly with
    // its owner above (card) or below (tool), outside every text line.
    const bar = placed({ name: 'detail of ' + target.name, fill: styles.focus_ring.gold },
      target.box[0] - left, card ? 0 : tall - gold_w, width(target), gold_w);
    check(bar.box[0] >= 0 && end(bar) <= span);
    rail.children = [bar, ...panels[index]];
    return rail;
  }
  return { tall, detail };
}

function caption(held: LayoutFile, key: string, moment: string, scale: number, room: number) {
  check(held.shape === 'computer' && held.text_scale === scale && held.screen_id === 'teach_captions'
    && held.screen.endsWith(', ' + moment) && !('lessonLane' in held));
  const { plate, lines } = one(platesOf(held.elements));
  const original = boxed(plate), line = boxed(one(lines));
  check(held.elements.includes(plate) && show(plate) && plate.role === 'read' && line.text_key === key
    && line.text === undefined && line.depth === undefined && line.style && line.scales && !line.pad
    && plate.children?.length === 3 && plate.children.includes(line)
    && plate.children.every(k => show(k) && !k.control && !k.icon && !k.role && !k.children));
  const [stud, other] = plate.children.filter(k => k.part === 'plate.lesson.stud').map(boxed);
  const before = line.box[0], after = width(original) - end(line);
  const inset = kitInset(plate, held);
  check(stud && other && end(stud) < before && other.box[0] > end(line) && Math.min(before, after) >= inset);
  const w = Math.min(room, Math.max(width(original), Math.ceil(measure(held, line)) + before + after));
  const writing = prose(held, line, w - before - after);
  // capsOnPlates centres a paragraph by its first capital rows through
  // its last baseline. It shifts the whole text box, not just the ink.
  // Give that box just its measured lines and budget the shift on either
  // side; a full-height box would carry the plate's padding past the rim.
  check(line.style === 'small_bold' && writing.valign === undefined);
  const caps = capsOf(sizeAt(writing, held), styles.styles.small_bold.weight);
  check(caps !== null);
  const { over, under } = inkAir(writing, held);
  const shift = writing.lines === 1 ? 0 : (under - over + Math.round(caps) + 1 - caps) / 2;
  const h = Math.ceil(Math.max(height(original), height(writing) + 2 * Math.max(inset, Math.abs(shift))));
  const children = [
    move(stud, stud.box[0], (h - height(stud)) / 2),
    move(other, w - width(original) + other.box[0], (h - height(other)) / 2),
    move(writing, before, (h - height(writing)) / 2),
  ];
  return placed({ ...original, children }, 0, 0, w, h);
}

// An ordinary mixed deal has no room in the centre. Borrow only the
// caption and the two side bays, never Balcony's rail or its card cuts.
export function mixedCaption(file: LayoutFile, held: LayoutFile, base: LayoutFile, first: boolean): El | null {
  try {
    const find = (name: string) => boxed(one(file.elements.filter(e => e.name === name)));
    const gutter = find('experience bar').box[0];
    const rows = handCards(file.elements).map(boxed);
    const buttons = file.elements.filter(e => e.kind === 'tool' && show(e)).map(boxed);
    check(gutter > 0 && rows.length === 3 && buttons.length === tools.order.length
      && buttons.every((e, i) => e.name === 'tool ' + tools.order[i]));
    const scale = textScales().at(-1)!;
    if (first) {
      const right = across - gutter;
      const left = Math.max(end(find('title banner plate')), end(find('title banner counter'))) + gap;
      const plate = caption(held, FIRST_CARD, HAND_MOMENTS.first, scale, right - left);
      // As in Tympanum, keep the native single-line frame and check
      // its actual ink inset. Leave the Text 100 gap above the tags.
      const native = boxed(one(platesOf(held.elements)).plate);
      const line = child(plate, e => e.text_key === FIRST_CARD);
      const ink = inkAir(line, held), inset = (height(native) - height(line)) / 2;
      check(line.lines === 1 && inset >= 0 && inset + Math.min(ink.over, ink.under) >= kitInset(plate, held));
      const y = foot(find('Pause')) + ring + gap;
      const above = placed({ ...plate, children: plate.children!.map(boxed).map(k =>
        move(k, k.box[0], (height(native) - height(k)) / 2)) }, right - width(plate), y, width(plate), height(native));
      const room = handRoom(base);
      check(room && room > 0 && (handRoom({ elements: [...file.elements, above] }) ?? 0) >= room);
      return above;
    }
    const bay = Math.min(...buttons.map(b => b.box[0])) - ring - gap - gutter;
    const below = caption(held, CARD_TOOLS, HAND_MOMENTS.second, scale, bay);
    const top = Math.max(...rows.map(foot)) + ring + gap;
    check(child(below, e => e.text_key === CARD_TOOLS).lines === 2 && top + height(below) <= high - gap);
    return move(below, gutter, top);
  } catch (error) {
    if (error === unavailable) return null;
    throw error;
  }
}

function plan(f: Cut, landing?: Landing, finish?: Finish, mouse = false): LayoutFile {
  const cold = ordinary in f;
  const { source, carried, state, ui, layout, first, second, base } = f;
  const hand = state?.run.overlay, focus = ui.handFocus, moment = ui.handMoment;
  if (cold) check(!focus && !landing);
  else if (mouse) check(f.clear === true && f.owner === 'pointer' && f.ring === null
    && !landing && !finish && f.current(f));
  else check(f.clear === true && (f.owner === 'keys' || (f.owner === 'pad' && finish))
    && (landing ? f.pressed === true : f.pressed === false) && f.current(f));
  check(state && hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1 && hand.cards.length === 3
    && hand.banishAsk === null && !state.run.pause && !state.run.end && !state.run.frozen && state.run.gateTick >= hand.inputFrom
    && !state.xp.handQueue.length && state.xp.handsShown === hand.handNo && state.xp.level === hand.level
    && !ui.controllerLost && ui.handMode === 'pick' && !ui.handDetail && ui.handOpen == null && (focus || cold || finish || mouse)
    && (!ui.handChain || (ui.handChain.from === 1 && ui.handChain.to === 1))
    && (f.owner === 'pad' ? ui.lesson?.device === 'controller'
      : ui.lesson?.device === 'keys' && same(ui.toolKeys, f.bindings.keyboard))
    && moment?.name === 'rest' && moment.before === null && moment.chosen === null && moment.parts.swap === null
    && moment.parts.cards.length === hand.cards.length && moment.parts.tools === 1 && moment.stage.centre === 0
    && moment.stage.words?.light === 1 && moment.parts.roll === 1
    && moment.parts.cards.every(c => c.rise === 1 && c.light === 1 && c.pulse === null && c.fall === 0));
  const screen = runScreen(state, ui), scale = textScales().at(-1)!;
  check(screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    && f.screen.id === screen.id && f.screen.moment === screen.moment
    && source && carried && source.elements !== carried.elements && first && second && base
    && fullComputerBlock(layout) && (layout.scale === 1 || mouse)
    && [source, carried].every(file => file.shape === 'computer' && file.screen_id === screen.id
      && file.screen.endsWith(', ' + screen.moment) && file.text_scale === scale && !('lessonLane' in file)));
  check(same(firstHandLesson(state, ui)?.keys, [FIRST_CARD, CARD_TOOLS])
    && base.shape === source.shape && base.screen_id === first.screen_id && base.screen === first.screen
    && base.text_scale === textScales()[0] && !('lessonLane' in base));
  const clearance = handRoom(base);
  check(clearance && clearance > 0);
  const buttons = f.owner === 'pad' ? buttonsOf(f, state) : null;
  // Rebuild the raw live body, not a copy of a finished ordinary layout.
  // A projected cold input is checked in full against the finished cut below.
  const raw = cold ? carried : bound(screen.id, source, state, ui, true, f.sibling, f.view, f.flashing, 'presenter');
  const projected = !cold && !same(raw, carried);
  if (projected) check(buttons && finish && !focus && !landing);
  const file = structuredClone(raw);
  const rows = handCards(file.elements).map(boxed), templates = handCards(source.elements).map(boxed);
  const faces = captureHandFaces(state);
  check(rows.length === hand.cards.length && templates.length === rows.length && faces.length === rows.length);
  const body = child(templates[0], k => k.name.endsWith(' stat 1'));
  const cardWidth = width(templates[0]), left = templates[0].box[0];
  const span = end(templates[templates.length - 1]) - left;
  const pitch = (span - cardWidth) / (rows.length - 1);
  check(left >= ring && left + span + ring <= across && pitch >= cardWidth + ring * 2 + gap && rows.every((k, i) =>
    file.elements.includes(k) && width(templates[i]) === cardWidth && same(k.box, templates[i].box)
    && k.part === templates[i].part && k.box[0] === left + i * pitch));
  const cards = rows.map((r, i) => face(f, file, r, faces[i], i, body));
  const read = readings(file, faces, body, left, span);
  const start = file.elements.findIndex(e => e.name === 'title banner plate');
  check(start > 0 && rows.every(c => file.elements.indexOf(c) > start));
  const hud = file.elements.slice(0, start);
  const find = (name: string) => boxed(one(hud.filter(e => e.name === name && show(e))));
  const xp = find('experience bar'), pause = find('Pause'), level = find('level');
  const slots = hud.filter(e => /^(weapon|relic) slot \d+$/.test(e.name) && show(e)).map(boxed);
  check(slots.length > 0 && slots.length === source.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).length);
  const lower = Math.max(...slots.map(slot => paint(slot).bottom));
  const title = boxed(one(handHeading(source.elements)));
  const ink = wordInk(saidBy(title), sizeAt(title, source), styles.styles.title.weight);
  check(ink && measure(source, title) <= width(title) && title.style === 'title');
  const x = (across - width(title)) / 2;
  const heading = move({ ...title, depth: HAND_DEPTHS.words }, x, foot(xp) + gap + pad);
  const margin = heading.box[1] + (height(title) - ink.caps) / 2;
  const row = dial(f, file, state, margin, buttons);
  const gutter = xp.box[0], bay = row.buttons[0].box[0] - ring - gap - gutter;
  const firstPlate = caption(first, FIRST_CARD, HAND_MOMENTS.first, scale, bay);
  const secondPlate = caption(second, CARD_TOOLS, HAND_MOMENTS.second, scale, bay);
  const counter = boxed(one(source.elements.filter(k => k.name === 'title banner counter')));
  check(counter.part === 'pill.dark' && level.text_key === 'run.hud.level');
  const value = { ...type(level), name: 'head level', text_key: level.text_key, vars: { run_level: state.xp.level } };
  const wide = Math.max(width(counter), Math.ceil(measure(file, value) + 2 * height(counter)));
  const titlePad = picks.plate_pad_pt[0] * pt;
  const backdrop = placed({ name: 'head plate', fill: picks.plate_fill, radius: picks.plate_radius_pt * pt },
    x - titlePad, heading.box[1] - pad, width(title) + 2 * titlePad, height(title) + 2 * pad);
  check(backdrop.box[0] >= end(find('health bar')) + gap && end(backdrop) + gap <= find('gold plate').box[0]);

  // Price the entire rail first. The HUD and H6 impose a lower bound on
  // tag Y, not a post-centring nudge. Solve for the earliest possible pill
  // foot, then bisect the remaining room once for BOTH inner gaps.
  const rise = cards[0].rise;
  check(cards.every(c => c.rise === rise && c.tag === -rise));
  const tall = Math.max(...cards.map(c => c.need));
  const stack = rise + tall + ring + gap + read.tall;
  const minimum = Math.ceil(Math.max(lower + gap, foot(pause) + ring + gap + height(firstPlate) + clearance) + gap);
  const pillFoot = Math.max(foot(backdrop) + gap + height(counter), 2 * minimum + stack - row.top);
  const pill = placed({ name: 'head pill', part: counter.part, children: [
    placed(value, height(counter) / 2, 0, wide - height(counter), height(counter)),
  ] }, (across - wide) / 2, pillFoot - height(counter), wide, height(counter));
  const edge = paint(pill).bottom;
  const space = (row.top - edge - stack) / 2;
  check(space > ring + gap && edge + space >= minimum - gap);
  const tag = edge + space;
  const choices = cards.map(({ row }, i) => placed(row, left + i * pitch, tag + rise, cardWidth, tall));
  // Before the core reports a reading, size its reserved space using the
  // actual enabled ring. This is measurement only: no focus is assigned.
  // A mouse has no ring. Read the actual hover, including a tool, or
  // reserve the entire band without showing a detail when off the hand.
  const at = choices.findIndex((_, i) => mouse ? focus && 'card' in focus && focus.card === i : f.ring === 'card:' + i);
  const tool = row.buttons.findIndex((b, i) => mouse ? focus && 'tool' in focus && focus.tool === b.name
    : f.ring === 'run.card.tool_' + tools.order[i]);
  const neutral = cold || (mouse && !focus);
  check(neutral || at >= 0 || tool >= 0);
  if (focus) check('card' in focus ? at >= 0 && at === focus.card : tool >= 0 && row.buttons[tool].name === focus.tool);
  const index = at >= 0 ? at : choices.length + tool;
  const rail = [...choices, ...row.buttons], detailY = foot(choices[0]) + ring + gap;
  // No ring on the ordinary draw: measure every owner, retaining only
  // the deepest sample for the common spacing pass. It is never shown.
  const detail = neutral ? rail.map((target, i) => read.detail(detailY, i, target))
    .reduce((a, b) => height(a) >= height(b) ? a : b) : read.detail(detailY, index, rail[index]);
  const above = move(firstPlate, across - gutter - width(firstPlate), tag - clearance - height(firstPlate) - gap);
  const below = move(secondPlate, gutter, Math.max(foot(detail) + gap, high - margin - height(secondPlate)));
  check(above.box[0] > Math.max(end(pill), end(backdrop)) + gap && above.box[1] >= foot(pause) + ring + gap
    && foot(below) <= high - gap && row.y >= foot(detail) + ring + gap);
  const drop = handWordsDrop([...hud, heading], heading, capsOf);
  file.elements = [...hud, backdrop, mark(HAND_DEPTHS.rest, [...heading.box]),
    mark(HAND_DEPTHS.strike, move(heading, x, heading.box[1] - drop).box), mark(HAND_DEPTHS.behindWords),
    heading, mark(HAND_DEPTHS.overWords), pill, ...choices, mark(HAND_DEPTHS.behindPip),
    ...row.buttons, detail, above, below];
  if (projected) check(!cold && finish && same(finish(f, structuredClone(file)), carried));
  check((handRoom(file) ?? 0) >= clearance && (cold || f.current(f))
    && (!buttons || same(buttons, buttonsOf(f, state))));
  return structuredClone(file);
}

/** Detached measurement only; the caller must finish the fixed plate. */
export function openingBalcony(f: Opening): LayoutFile | null {
  try { return plan({ ...f, owner: 'pad', ring: null, [ordinary]: true }); }
  catch (error) {
    if (error === unavailable) return null;
    throw error;
  }
}

/** Use as a new rest proposal before the content key. On null keep the
 * untouched independent carried draw; never promote it during a gesture. */
export function handBalcony(f: Frame, mouse = false): LayoutFile | null {
  try { return plan(f, undefined, undefined, mouse); }
  catch (error) {
    if (error === unavailable) return null;
    throw error;
  }
}

// A prior visible submission can authorize continuation, never entry. Only
// weak identities and values survive a step; no host is copied forward.
interface Landing {
  code: string;
  id: string;
  deal: string;
  owners: WeakSet<object>[];
  targets: string;
  lessons: string;
}
interface Contact {
  lifts: LiftChoice;
  pending: string[];
  page: Composed | null;
  frame: HandFrame | null;
}
type Down = { previous: Composed; id: string };
// Not a caller-supplied grant. The exact immutable contact can speak for
// the current deal only during this rail's synchronous Portal measurement.
const measuring = new WeakMap<Down, Frame>();
export function balconyOwns(down: Down, ui: RunUiFacts) {
  const f = measuring.get(down);
  return !!f && f.ui === ui && f.current(f);
}
const targets = (p: Composed) => JSON.stringify(p.controls.map(({ id, name, hit, drawn, enabled, unseen, over }) =>
  [id, name, hit, drawn, enabled, unseen, over.map(o => o.rect)]));
const lessons = (file: LayoutFile) => JSON.stringify(platesOf(file.elements).map(p => p.plate.box));
const deal = (f: Frame) => JSON.stringify([f.owner, f.state?.run.overlay, f.state?.build, f.state?.charges, f.state?.xp,
  f.ui.lessonsSeen, f.ui.lesson, f.bindings, f.layout, f.flashing]);
function owners(f: Frame, lifts: LiftChoice) {
  const h = f.state?.run.overlay;
  return [lifts, f.source, f.first, f.second, f.base, f.state, f.ui, f.layout, h,
    ...(f.owner === 'pad' ? [f.ui.lesson] : []),
    ...(h?.kind === 'hand' ? h.cards : [])];
}

// Only after Portal or Tympanum has finished sizing the reading. The
// original owner keeps its entire top segment, including either corner.
function frameReading(f: Frame, file: LayoutFile): LayoutFile {
  const focus = f.ui.handFocus, hand = f.state?.run.overlay;
  if (hand?.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1 || f.ui.handMoment?.name !== 'rest'
    || f.ui.handDetail || !focus || !('card' in focus) || f.ring !== 'card:' + focus.card) return file;
  const strip = file.elements.find(e => e.name === 'detail strip' && show(e));
  const card = handCards(file.elements)[focus.card]?.box;
  if (!strip?.box || !strip.children || !card) return file;
  const [left, , w, h] = strip.box;
  const gold = styles.focus_ring.gold;
  const bar = strip.children.find(e => e.fill === gold && show(e) && e.box?.[1] === 0)?.box;
  if (!bar || bar[0] !== card[0] - left || bar[2] !== card[2] || bar[3] !== gold_w) return file;
  const x = bar[0], right = x + bar[2];
  const leftTop = x === 0 ? gold_w : 1, rightTop = right === w ? gold_w : 1;
  if (!((x === 0 || x >= 1) && (right === w || right <= w - 1) && h > gold_w + 1 && w > 2)) return file;
  // Portal and Tympanum already priced each word at its natural width
  // plus padding. Spend the spare room at the ends of the reading, not
  // between its fields. Keep the whole group under its owner's gold bar
  // as far as the inset allows, even when the quick key is for a neighbour.
  const fields = strip.children.filter(e => e.text_key && show(e)).map(boxed);
  let span = fields.reduce((sum, e) => sum + width(e), 0) + (fields.length - 1) * gap;
  // Only the proved keyboard Portal. Repeat the focused face's name at
  // reading size, never the quick key's target. Keep the unlabelled run
  // intact if the additional word cannot clear both returns and the rim.
  const first = fields[0], item = hand.cards[focus.card]?.item;
  const face = handCards(file.elements)[focus.card];
  let owner: Boxed | undefined;
  if (f.owner === 'keys' && f.ui.lesson?.device === 'keys' && file.text_scale === 1.25
    && first?.style === 'small' && item && face?.name === 'card ' + item
    && face.children?.some(k => show(k) && k.name_id === item)) {
    const name = { ...type(first), name: 'detail owner', name_id: item };
    const text = saidBy(name), advance = wordWidth(name, file, text);
    const em = sizeAt(name, file), weight = styles.styles.small.weight;
    const ink = wordInk(text, em, weight), stem = stemRows(em, weight);
    if (advance && advance > 0 && Number.isFinite(advance) && ink && stem && !text.startsWith('[')
      && height(first) === em && em >= inputs.floors.text_pt * pt) {
      const label = placed(name, 0, first.box[1], Math.ceil(advance) + 2 * gap, em);
      const top = strip.box[1], base = Math.round(top + label.box[1] + (em + ink.caps) / 2);
      const last = tailRow(base, hangOf(text, em, weight) ?? 0);
      if (span + width(label) + 3 * gap <= w && linesTold(label, file, text)?.length === 1
        && base - stem >= Math.ceil(top + gold_w) + TAIL_CLEAR_PX
        && last + TAIL_CLEAR_PX < Math.floor(top + h - 1)) {
        owner = label;
        span += width(label) + gap;
      }
    }
  }
  let cursor = Math.max(gap, Math.min((x + right - span) / 2, w - gap - span));
  const parts = owner ? strip.children.flatMap(e => e === first ? [owner!, e] : [e]) : strip.children;
  const children = parts.map(e => {
    if ((!e.text_key && e !== owner) || !show(e) || span + 2 * gap > w) return e;
    const field = boxed(e), next = move(field, cursor, field.box[1]);
    cursor = end(next) + gap;
    return next;
  });
  const edge = (side: string, box: number[]) =>
    children.push({ name: 'reading rim ' + side, fill: gold, opacity: 0.5, box });
  if (x > 0) edge('before', [0, 0, x, 1]);
  if (right < w) edge('after', [right, 0, w - right, 1]);
  edge('left', [0, leftTop, 1, h - leftTop - 1]);
  edge('right', [w - 1, rightTop, 1, h - rightTop - 1]);
  edge('bottom', [0, h - 1, w, 1]);
  return { ...file, elements: file.elements.map(e => e === strip ? { ...strip, children } : e) };
}

/** One instance per game. The seal is installed after kit acceptance. A
 * press must start on the very picture returned from a visible submit. */
export function balconyRail(finish?: (f: Frame, file: LayoutFile) => LayoutFile | null) {
  let epoch = {};
  let shown = new WeakMap<HandFrame, (code: string, id: string, page: Composed) => Landing | null>();
  let active: Landing | null = null;
  let previous = new WeakMap<HandFrame, (page: Composed) => boolean>();
  function clear() {
    epoch = {};
    shown = new WeakMap();
    previous = new WeakMap();
    active = null;
    return null;
  }
  function land(code: string, id: string, page: Composed | null, frame: HandFrame | null) {
    if (active || !page || !frame || !previous.get(frame)?.(page)) return clear();
    const token = shown.get(frame)?.(code, id, page);
    if (!token) return clear();
    shown.delete(frame);
    active = token;
    return token.id;
  }
  function offer(f: Frame, input: Contact, options: ComposeOptions,
    portal?: (down: Down | null) => LayoutFile | null) {
    const { lifts, pending, page, frame } = input;
    const held = active;
    if (!page && (!finish || held || frame || f.pressed || pending.length
      || (portal && (f.ui.handFocus || !f.ring?.startsWith('card:'))))) return clear();
    if (portal && (!finish || f.source?.text_scale !== textScales()[1] || !f.clear
      || f.owner !== 'keys' || !f.current(f))) return clear();
    if (held ? !f.pressed || pending.length !== 1 || pending[0] !== held.code || !lifts.holds(held.code)
        || !page || !frame || !previous.get(frame)?.(page) || held.targets !== targets(page) || held.deal !== deal(f)
        || owners(f, lifts).some((o, i) => !o || !held.owners[i]?.has(o))
      : f.pressed || pending.length) return clear();
    const turn = epoch;
    const down = portal && held && page ? Object.freeze({ previous: page, id: held.id }) : null;
    let laid: LayoutFile;
    try {
      // The reading may move; its owner is not the key's original target.
      // Only a landing witnessed by this rail can separate those two.
      if (down) measuring.set(down, f);
      const next = portal ? portal(down) : plan(f, held ?? undefined, finish);
      if (!next) return clear();
      const fitted = !portal && finish ? finish(f, next) : next;
      if (!fitted) return clear();
      laid = finish && (portal || f.owner === 'pad') ? frameReading(f, fitted) : fitted;
    } catch (error) {
      if (error === unavailable) return clear();
      throw error;
    } finally {
      if (down) measuring.delete(down);
    }
    const plates = lessons(laid);
    const expected = targets(compose(laid, f.layout, options));
    if (held && (plates !== held.lessons || expected !== held.targets)) return clear();
    const source = f.source!, at = deal(f), ids = owners(f, lifts).map(o => new WeakSet<object>([o!]));
    if (epoch !== turn || held !== active || !f.current(f)) return clear();
    return { laid, target: held?.id, protect: guard(turn, held, source, at, ids, plates, expected) };
  }
  // Kept separate from offer: a receipt must not close over the previous
  // picture, the bound hosts or the frame it replaced.
  function guard(turn: object, held: Landing | null, source: LayoutFile, at: string,
    ids: WeakSet<object>[], plates: string, expected: string) {
    return (picture: Composed, raw: HandFrame, live: (p: Composed, frame: HandFrame) => boolean,
      choice: (code: string) => string | null): HandFrame | null => {
      const geometry = targets(picture), saved = JSON.stringify(picture);
      if (turn !== epoch || held !== active || geometry !== expected || !raw.current(source, picture)
        || (held && geometry !== held.targets)) return clear();
      const controls = picture.controls.slice(), items = picture.items.slice();
      let submitted = false;
      const unchanged = (p: Composed) => p === picture && saved === JSON.stringify(p)
        && controls.every((c, i) => p.controls[i] === c) && items.every((item, i) => p.items[i] === item);
      const result: HandFrame = {
        current: (file, p) => turn === epoch && previous.has(result) && held === active && file === source && p === picture
          && raw.current(file, p) && live(p, result) && unchanged(p),
        submit(p, surface) {
          shown.delete(result);
          submitted = false;
          let before = false, rendered = false, after = false;
          raw.submit(p, {
            visible() {
              const ok = surface.visible() && result.current(source, p);
              if (rendered) after = ok; else before = ok;
              return ok;
            },
            render(q) {
              const actual = surface.render(q);
              rendered = q === picture && actual === picture;
              return actual;
            },
          });
          if (!before || !rendered || !after || !result.current(source, p)) { clear(); return; }
          submitted = true;
          if (!held) shown.set(result, (code, id, presented) => {
            const row = controls.filter(c => c.id === id && c.enabled && !c.unseen);
            return row.length === 1 && id.startsWith('card:') && choice(code) === id
              && result.current(source, presented)
              ? { code, id, deal: at, owners: ids, targets: geometry, lessons: plates } : null;
          });
        },
      };
      shown = new WeakMap();
      previous = new WeakMap([[result, (p: Composed) => (!finish || submitted) && unchanged(p)]]);
      return result;
    };
  }
  // Current is necessary but not sufficient for a departing controller
  // press. Only a visibly returned, unchanged gallery frame qualifies.
  function returned(page: Composed, frame: HandFrame) {
    return !!finish && previous.get(frame)?.(page) === true;
  }
  return { offer, land, clear, returned };
}
