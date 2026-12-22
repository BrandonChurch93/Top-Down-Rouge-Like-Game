// 037:4–5, 038:3, H6. Private carried PC 150, first complete deal only.
// The face and caption measurements follow Balcony, but device, cap models,
// admission and receipt of a landing are independent. No load or activation.
import type { handSignet, SignetInput } from '../../../app/hand-signet';
import type { HandFrame } from '../../../app/hand-submit';
import type { LiftChoice } from '../../../app/lift-choice';
import { settingNumber } from '../../../data/index';
import styles from '../../../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../../sim/cards/index';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import type { State } from '../../../sim/contract/types';
import { bound } from '../../bound';
import { loadedLayout } from '../../layouts';
import { rowsOn, promptsOn } from '../remap_keys';
import type { Line } from '../../card-lines';
import { compose, type Composed } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { itemOf } from '../../item-art';
import { COMMITTED, clearOf, frameIn, lay } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement as El, LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, lineMeasure, saidBy, wordWidth } from '../../own-words';
import { inkAir, kitInset } from '../../sheet-inset';
import { capsOf, paintedClear, wordInk } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { referenceSize, textScales, unitsPerPt } from '../../window-rule';
import { firstHandLesson, handRoom } from '../first-hand-lesson';
import { handCards, handHeading, handWordsDrop } from '../hand-parts';
import type { Keys } from '../remap_keys';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';
import { captureHandFaces } from './hand-face';

type Tool = keyof ToolTold;
type Offer = ReturnType<typeof captureHandFaces>[number];
type Boxed = El & { box: number[] };
type Reading = Parameters<typeof handSignet>[0];
interface Frame extends Reading {
  source: LayoutFile | null;
  first: LayoutFile | null;
  second: LayoutFile | null;
  base: LayoutFile | null;
  input: SignetInput;
  signed: typeof handSignet;
  ownKeys: () => Keys;
  capCode: (cap: string) => string | null;
  ring: string | null;
  current: () => boolean; // live page, bindings, focus, epoch, guards and last device
  lifts: LiftChoice;
  pending: readonly string[]; // all waiting keyboard and pad sources
  confirmSource: string; // padSource(fixedPlaces(bindings.prompts).confirm)
  down: Down | null;
}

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
  const slots = f.input.bindings.keyboard?.[action] ?? f.ownKeys()[action];
  const first = slots?.find(k => k !== null);
  check(first && first === el.text && f.capCode(first) && el.style === 'small_bold'
    && el.part === (first.length === 1 ? 'key.square' : 'key.wide'));
  return first;
}

// Enclose every off-axis count, icon, cap and XP plate in its target.
// The same pitch serves every supported family. Use the entire painted
// envelope, not the centre or the top of a cropped count.
function dial(f: Frame, file: LayoutFile, state: State, margin: number) {
  const hand = state.run.overlay;
  check(hand?.kind === 'hand');
  const facts = toolTold(state, hand);
  const row = tools.rows.computer, diameter = row.tool_pt * pt;
  const model = f.input.template;
  check(model && promptsOn(model.elements) === f.input.bindings.prompts);
  const slots = rowsOn(model.elements).map(({ action, slots }) => ({
    action, model: one(one(slots).children ?? []),
  }));
  const hosts = file.elements.filter(e => e.kind === 'tool');
  check(hosts.length === tools.order.length);
  const columns = (tools.order as Tool[]).map((id, i) => {
    const host = boxed(hosts[i]);
    check(facts[id] === 'ready' && host.name === 'tool ' + id && host.role === 'secondary'
      && show(host) && !host.off && host.children?.length === 4);
    const [rim, icon, badge, cap] = host.children.map(boxed);
    check(width(rim) === diameter && height(rim) === diameter && rim.part?.startsWith('button.round.')
      && icon.icon && host.children.every(show) && !host.children.some(k => k.children));
    // Signet checks physical places. Read the same live legend, not the
    // action's factory button. Shared ground aliases must agree on the art.
    const normal = one(slots.filter(slot => slot.action === id)).model;
    const held = f.input.bindings.controller?.[id];
    const legend = held === undefined ? normal.text : one([...held]);
    check(legend && legend === cap.text);
    const aliases = slots.map(slot => slot.model).filter(m => m.text === legend);
    const original = aliases[0];
    check(original && show(original) && !original.state && !original.children && !original.role
      && aliases.every(m => same({ ...m, name: original.name }, original))
      && same({ ...original, name: cap.name, box: cap.box, size: cap.size, scales: cap.scales }, cap)
      && original.part === cap.part && original.text === cap.text
      && (cap.part === 'cap.round' || cap.part === 'cap.bumper') && cap.style === original.style
      && cap.text && cap.name === host.name + ' cap ' + cap.text && cap.scales === false
      && cap.size === tools.figure_pt * pt && Math.abs(cap.box[1] - foot(rim) + tools.cap_overlap_pt * pt) < .001
      && Math.abs(height(cap) - (tools.cap_overlap_pt + tools.cap_drop_pt) * pt) < .001);
    if (id === 'skip') {
      check(badge.part === 'badge.count.wide' && badge.text_key === 'run.card.tool_skip_xp'
        && badge.vars?.xp === Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share'))));
    } else check(badge.part === 'badge.count' && badge.text === String(state.charges[id]));
    check(measure(file, badge) + gap * 2 <= width(badge));
    check(measure(file, cap) <= width(cap) && Math.abs(cap.box[0] * 2 + width(cap) - diameter) < .001
      && foot(icon) <= cap.box[1] && icon.box[1] >= foot(badge));
    const pieces = [rim, icon, badge, cap];
    const radius = Math.ceil(Math.max(...pieces.map(p => Math.max(diameter / 2 - p.box[0], end(p) - diameter / 2))));
    const kids = pieces.map(p => move(p, p.box[0] + radius - diameter / 2, p.box[1]));
    check(kids.every(k => k.box[1] >= 0));
    return { host, kids, radius, top: paint(badge).top, bottom: paint(cap).bottom };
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
function face(f: Frame, file: LayoutFile, row: Boxed, face: Offer, index: number, body: El) {
  const item = face.card.item;
  check(item && face.card.isNew && !face.card.held && face.card.rank === 1 && face.partners.length === 1
    && row.name === 'card ' + item && !row.off && show(row) && row.part && !row.children?.some(k => k.clip));
  const edge = frameIn(COMMITTED, row.part, row.slice_pt);
  check(edge);
  const well = child(row, k => k.part === 'well.art');
  const art = child(row, k => !!k.picture && itemOf(k.picture) === item);
  const partner = child(row, k => !!k.picture && itemOf(k.picture) === face.partners[0]);
  const number = child(row, k => k.name.startsWith('key cap '));
  const quick = 'quick_pick_' + (index + 1);
  check(!f.input.bindings.controller?.[quick]?.some(k => k !== null));
  label(f, quick, number);
  check(measure(file, number) <= width(number));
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
  const h = Math.max(height(number), height(partner), height(kind));
  const need = width(kind) + width(number) + labelWidth + width(partner) + 3 * gap;
  check(room >= need && room >= measure(file, title) && room >= width(rank));
  const header = h + gap + height(name) + gap + height(rank);
  const top = first + (header - height(well)) / 2;
  check(top >= first);
  const capLeft = w - inset - width(number);
  const iconLeft = left + width(kind) + (room - need) / 2 + gap;
  const kids: El[] = [...badges,
    move(kind, left, first + (h - height(kind)) / 2),
    move(well, inset, top),
    move(art, inset + art.box[0] - well.box[0], top + art.box[1] - well.box[1]),
    move(partner, iconLeft, first + (h - height(partner)) / 2),
    placed(evo, iconLeft + width(partner) + gap, first, labelWidth, h),
    move(number, capLeft, first + (h - height(number)) / 2),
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
  // Disabled or spent tools never enter this opening; their reasons and
  // button states belong to the unchanged independent draw.
  for (const id of tools.order) words.push(['menu.remap.', 'run.card.help_'].map(prefix =>
    word(body, { key: prefix + id, vars: {} })));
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

function plan(f: Frame): LayoutFile {
  const { source, carried, state, ui, layout, first, second, base } = f;
  const hand = state?.run.overlay, focus = ui.handFocus, moment = ui.handMoment;
  check(f.current() && f.held && f.contact === null && f.input.lastDevice === 'pad'
    && !f.input.fingerLast && f.input.template && f.input.bindings.prompts
    && state && hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1 && hand.cards.length === 3
    && hand.banishAsk === null && !state.run.pause && !state.run.end && !state.run.frozen && state.run.gateTick >= hand.inputFrom
    && !state.xp.handQueue.length && state.xp.handsShown === hand.handNo && state.xp.level === hand.level
    && !ui.controllerLost && ui.handMode === 'pick' && !ui.handDetail && ui.handOpen == null && focus
    && (!ui.handChain || (ui.handChain.from === 1 && ui.handChain.to === 1))
    && ui.lesson?.device === 'controller' && ui.toolKeys === f.input.bindings.keyboard
    && moment?.name === 'rest' && moment.before === null && moment.chosen === null && moment.parts.swap === null
    && moment.parts.cards.length === hand.cards.length && moment.parts.tools === 1 && moment.stage.centre === 0
    && moment.stage.words?.light === 1 && moment.parts.roll === 1
    && moment.parts.cards.every(c => c.rise === 1 && c.light === 1 && c.pulse === null && c.fall === 0));
  const screen = runScreen(state, ui), scale = textScales().at(-1)!;
  check(screen.id === HAND_STANDARD.id && screen.moment === HAND_STANDARD.moment
    && f.screen.id === screen.id && f.screen.moment === screen.moment
    && source && carried && source.elements !== carried.elements && first && second && base
    && layout.family === 'computer' && layout.pxPerUnit === 1 && layout.scale === 1
    && layout.widthPx === across && layout.heightPx === high
    && [layout.block, layout.safe].every(r => r.x === 0 && r.y === 0 && r.width === across && r.height === high)
    && Object.values(layout.insetsPx).every(v => v === 0)
    && [source, carried].every(file => file.shape === 'computer' && file.screen_id === screen.id
      && file.screen.endsWith(', ' + screen.moment) && file.text_scale === scale && !('lessonLane' in file)));
  check(same(firstHandLesson(state, ui)?.keys, [FIRST_CARD, CARD_TOOLS])
    && base.shape === source.shape && base.screen_id === first.screen_id && base.screen === first.screen
    && base.text_scale === textScales()[0] && !('lessonLane' in base));
  const pct = scale * 100;
  const list = f.input.template;
  const capMoment = list.screen.slice('Remap keys, '.length);
  check(source === f.room.file && source === loadedLayout(screen.id, HAND_STANDARD.moment!, layout.family, pct)
    && f.room.sibling(HAND_STANDARD.moment!) === source
    && list === loadedLayout('remap_keys', capMoment, layout.family, pct)
    && first === loadedLayout('teach_captions', HAND_MOMENTS.first, layout.family, pct)
    && second === loadedLayout('teach_captions', HAND_MOMENTS.second, layout.family, pct)
    && base === loadedLayout('teach_captions', HAND_MOMENTS.first, layout.family, base.text_scale * 100));
  const clearance = handRoom(base);
  check(clearance && clearance > 0 && same(bound(screen.id, source, state, ui, true, f.room.sibling, f.view, f.flashing), carried));
  // Work only on this call's descendants, including the live HUD and icons.
  const signed = f.signed(f, f.input);
  check(signed !== carried && same(signed.elements.filter(e => e.kind !== 'tool'),
    carried.elements.filter(e => e.kind !== 'tool')));
  const file = structuredClone(signed);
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
  const row = dial(f, file, state, margin);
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
  const tool = 'tool' in focus ? row.buttons.findIndex(e => e.name === focus.tool) : -1;
  const index = 'card' in focus ? focus.card : choices.length + tool;
  check('card' in focus
    ? Number.isInteger(index) && !!choices[index] && f.ring === 'card:' + index
    : tool >= 0 && f.ring === 'run.card.tool_' + tools.order[tool]);
  const detail = read.detail(foot(choices[0]) + ring + gap, index, [...choices, ...row.buttons][index]);
  const above = move(firstPlate, across - gutter - width(firstPlate), tag - clearance - height(firstPlate) - gap);
  const below = move(secondPlate, gutter, Math.max(foot(detail) + gap, high - margin - height(secondPlate)));
  check(above.box[0] > Math.max(end(pill), end(backdrop)) + gap && above.box[1] >= foot(pause) + ring + gap
    && foot(below) <= high - gap && row.y >= foot(detail) + ring + gap
    && end(below) + ring + gap <= row.buttons[0].box[0] + .001);
  const drop = handWordsDrop([...hud, heading], heading, capsOf);
  file.elements = [...hud, backdrop, mark(HAND_DEPTHS.rest, [...heading.box]),
    mark(HAND_DEPTHS.strike, move(heading, x, heading.box[1] - drop).box), mark(HAND_DEPTHS.behindWords),
    heading, mark(HAND_DEPTHS.overWords), pill, ...choices, mark(HAND_DEPTHS.behindPip),
    ...row.buttons, detail, above, below];
  check((handRoom(file) ?? 0) >= clearance && f.current());
  return structuredClone(file);
}

// Continuation requires the exact landing on an already visible, current
// submission. Store no composed page, card or depth-tagged host on the token.
interface Down { readonly id: string; readonly code: string }
const landings = new WeakMap<Down, {
  owners: WeakSet<object>[]; deal: string; geometry: string; lifts: LiftChoice;
}>();
const owners = (f: Frame) => [f.state!, f.state!.run.overlay!, f.source!, f.ui, f.layout, f.input.template!];
const deal = (f: Frame) => JSON.stringify([f.state?.run.overlay, f.state?.build, f.state?.charges, f.state?.xp,
  f.ui.lessonsSeen, f.input.bindings, f.layout]);
const geometry = (p: Composed) => JSON.stringify(p.controls.map(c =>
  [c.id, c.name, c.enabled, c.unseen, c.drawn, c.hit, c.over.map(o => o.rect)]));

/** Before the content key. Null means keep the independent carried result;
 * a caller must cancel a lost landing, never reinterpret its lift. */
export function handPadlint(f: Frame): LayoutFile | null {
  try {
    check(f.current() && f.input && f.core.bindings() === f.input.bindings && f.state && f.input.template);
    const held = f.down;
    const token = held && landings.get(held);
    if (held) check(token && token.lifts === f.lifts && held.code === f.confirmSource
      && f.pending.length === 1 && f.pending[0] === held.code && f.lifts.holds(held.code)
      && token.deal === deal(f) && owners(f).every((o, i) => token.owners[i].has(o)));
    else check(f.pending.length === 0 && !f.lifts.holds(f.confirmSource));
    const file = plan(f);
    const page = compose(file, f.layout, f.options);
    const stock = compose(f.carried, f.layout, f.options);
    const regions = platesOf(file.elements).map(p => boxed(p.plate));
    const top = Math.min(...handCards(file.elements).map(c => boxed(c).box[1]
      + Math.min(...c.children!.map(k => boxed(k).box[1]))));
    for (const item of page.items) {
      if (item.kind !== 'text' || (item.rect.y < top && !regions.some(e =>
        item.rect.y >= e.box[1] && item.rect.y < foot(e) && item.rect.x >= e.box[0] && item.rect.x < end(e)))) continue;
      const lines = item.told ?? [item.text];
      const measureLine = lineMeasure('ink_text', item.weight, item.tracking);
      const normal = (s: string) => s.replace(/\s+/g, ' ').trim();
      check(item.alpha * item.color.alpha > 0 && !item.clip && (item.fit ?? 1) >= 1
        && measureLine && normal(lines.join(' ')) === normal(item.text)
        && lines.every(line => measureLine(line, item.sizePx) <= item.rect.width + .01));
    }
    const order = (p: Composed) => p.controls.map(c => [c.id, c.name, c.enabled, c.unseen]);
    check(same(order(page), order(stock)) && (!token || token.geometry === geometry(page))
      && page.controls.some(c => c.id === f.ring && c.enabled && !c.unseen)
      && (!held || page.controls.some(c => c.id === held.id && c.enabled && !c.unseen)) && f.current());
    return file;
  } catch (error) {
    if (error === unavailable) return null;
    throw error;
  }
}

// A replacement can have the same controls, contents and core credit stamp.
// Keep identity only, not the previous layout or a depth-tagged host.
const presentation = new WeakMap<Frame['core'], object>();
const attempted = new WeakSet<HandFrame>();
const pictures = new WeakSet<Composed>();

/** Sole submit for this attempt, not a probe before an ordinary submit.
 * Null means no down, NOT that nothing drew. Once surface.render is entered
 * there must be no fallback draw for this turn, even on interruption. Only
 * a rejection before render leaves the ordinary path its draw. The caller's
 * current/visible must include outside replacements and context loss. */
export function padlintPresent(f: Frame, page: Composed, frame: HandFrame | null | undefined,
  surface: Parameters<HandFrame['submit']>[1]) {
  // A replay cannot replace the live picture or restore a retired one.
  if ((frame && attempted.has(frame)) || pictures.has(page)) return null;
  const epoch = {};
  presentation.set(f.core, epoch);
  if (!frame || f.down || !f.source) return null;
  const source = f.source;
  const { visible, render } = surface;
  const current = f.current;
  const file = handPadlint(f);
  if (!file || !frame.current(source, page)) return null;
  const stamp = JSON.stringify(page);
  const expected = compose(file, f.layout, f.options);
  // Depth ranges are added by prepareHand, not by the layout selector.
  if (!same(expected.items, page.items) || geometry(expected) !== geometry(page)) return null;
  const live = () => presentation.get(f.core) === epoch && !f.down && f.source === source
    && current === f.current && f.current() && frame.current(source, page)
    && visible === surface.visible && render === surface.render && stamp === JSON.stringify(page);
  const exposed = () => live() && surface.visible() && live();
  attempted.add(frame);
  pictures.add(page);
  if (!exposed()) return null;
  let before = false, entered = false, drawn = false, after = false;
  frame.submit(page, {
    visible() {
      const ok = exposed();
      if (drawn) after = ok; else before = ok;
      return ok;
    },
    render(p) {
      // HandFrame.submit calls render even if its initial visibility failed.
      if (!before || entered || p !== page || !exposed()) return null;
      entered = true;
      const sent = surface.render(p);
      drawn = sent === page;
      return sent;
    },
  });
  if (!before || !drawn || !after || !live()) return null;
  const at = deal(f), ids = owners(f).map(o => new WeakSet<object>([o]));
  let available = true;
  return (code: string, id: string): Down | null => {
    if (!available) return null;
    // Consume before observing the outside surface. A withdrawal, even if
    // followed by restoration, cannot revive this landing.
    available = false;
    if (!exposed() || code !== f.confirmSource || id !== f.ring || !id.startsWith('card:')
      || f.pending.length || f.lifts.holds(code) || at !== deal(f)
      || !page.controls.some(c => c.id === id && c.enabled && !c.unseen)) return null;
    const token = Object.freeze({ id, code });
    landings.set(token, { owners: ids, deal: at, geometry: geometry(page), lifts: f.lifts });
    return token;
  };
}
